/**
 * BuilderLexicon request router: SSR pages, REST API, SKILL.md, CLI, and the remote MCP server.
 * Links are built from the request origin; *.workers.dev previews link to the production origin instead.
 * (Kept separate from src/worker.ts because workerd treats every named export of the entry module
 * as an entrypoint.)
 */
import { BRAND, originUrls } from './config/brand';
import { DOMAINS, DOMAINS_BY_DISCIPLINE, getDomain, isDomainId } from './data/domains';
import type { DomainSlug, LexiconTerm } from './data/types';
import { ENTRIES } from './app/catalog';
import { LETTERS, byTitle, letterOf } from './app/order';
import { TOPIC_PICKS } from './app/topicPicks';
import { cardData } from './lib/cards';
import { CARDS_MAX, type CardData } from './lib/cardTypes';
import { getPackedSearchIndex } from './generated/searchIndex';
import { TERMS, getTerm, promptAvoid, resolveSlug } from './data/terms';
import {
  MAX_CONCEPTS,
  MAX_CONCEPT_CHARS,
  MIN_CONCEPT_CHARS,
  buildCliScript,
  buildSkillMd,
  closestSlugs,
  definedTermJsonLd,
  toTermRecord,
  definedTermSetJsonLd,
  SYNTHESIS_LABELS,
  detectSynthesisMode,
  domainTermSetJsonLd,
  domainsToApi,
  groundPrompt,
  parseOptionalBooleanString,
  searchPage,
  splitConceptString,
  termToApi,
  termToFullApi,
  termsAsText,
  validateConceptList,
} from './lib/lexicon';
import { SITE_MATCH_TIMEOUT_MS, chatModelAsk, failureForLog, isAllowanceUsedUp, isHostedModel, matchRequest, matchedPrompt, type AiBinding } from './lib/siteMatcher';
import { handleMcp } from './mcp/server';
import type { UsageDataset } from './mcp/usage';
import { renderPage } from './ssr/document';
import { BUNDLE_HASH, IS_STUB } from './generated/clientBundle';

export interface WorkerEnv {
  ASSETS?: { fetch(request: Request): Promise<Response> };
  /** The AI binding and the model the website box uses. Without both, the box matches on keywords. */
  AI?: AiBinding;
  MATCH_MODEL?: string;
  /** The AI Gateway that holds the key and the spending cap for a provider's model. */
  MATCH_GATEWAY?: string;
  /** Limits on the website box, the only route that runs a model: one per visitor, one per Cloudflare location. */
  MATCH_LIMITER?: RateLimiter;
  MATCH_LIMITER_ALL?: RateLimiter;
  /** Anonymous /mcp usage counts. Without it, requests work and nothing is counted. */
  MCP_USAGE?: UsageDataset;
}
interface RateLimiter {
  limit(options: { key: string }): Promise<{ success: boolean }>;
}

type KeepAlive = (work: Promise<unknown>) => void;

export type MatchFallback = 'unavailable' | 'visitor_limit' | 'busy' | 'failed';

/** /api/terms.json pagination (spec §5.2: default 50). */
export const TERMS_PAGE_DEFAULT = 50;
export const TERMS_PAGE_MAX = 200;

export const CACHE_PUBLIC = 'public, max-age=300, stale-while-revalidate=86400';
const CACHE_IMMUTABLE = 'public, max-age=31536000, immutable';
/** HTML references hashed assets; keep it short-lived so a deploy never pairs old markup with new JS for long. */
const CACHE_HTML = 'public, max-age=60, must-revalidate';

const CORS: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, HEAD, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Accept',
};

const SECURITY: Record<string, string> = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
};

function respond(body: string | null, init: { status?: number; type?: string; cache?: string; cors?: boolean; headers?: Record<string, string> } = {}) {
  const headers: Record<string, string> = { ...SECURITY, ...(init.headers ?? {}) };
  if (init.type) headers['Content-Type'] = init.type;
  headers['Cache-Control'] = init.cache ?? CACHE_PUBLIC;
  if (init.cors) Object.assign(headers, CORS);
  return new Response(body, { status: init.status ?? 200, headers });
}

const json = (data: unknown, status = 200) => respond(JSON.stringify(data, null, 2), { status, type: 'application/json; charset=utf-8', cors: true });

const GROUND_BODY_MAX_BYTES = 8192;

function redirect(location: string, status = 301, cache = CACHE_PUBLIC) {
  return new Response(null, { status, headers: { Location: location, 'Cache-Control': cache, ...CORS } });
}

/** Decodes a path segment; a malformed escape stays raw so it resolves to a 404 instead of throwing. */
function decodeSegment(segment: string): string {
  try {
    return decodeURIComponent(segment);
  } catch {
    return segment;
  }
}

async function readUtf8BodyWithinLimit(request: Request, maxBytes: number): Promise<string | null> {
  const contentLen = request.headers.get('content-length');
  if (contentLen !== null) {
    const parsed = Number(contentLen);
    if (Number.isFinite(parsed) && parsed > maxBytes) return null;
  }
  if (!request.body) {
    const raw = await request.text();
    return new TextEncoder().encode(raw).byteLength > maxBytes ? null : raw;
  }
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (!value) continue;
      total += value.byteLength;
      if (total > maxBytes) {
        await reader.cancel().catch(() => undefined);
        return null;
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }
  const merged = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    merged.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return new TextDecoder('utf-8').decode(merged);
}

/**
 * Page HTML depends only on (origin, route), so cache renders per isolate to keep SSR well
 * under the Workers free-tier CPU budget. Bounded; oldest entry evicted first.
 */
const PAGE_CACHE_MAX = 128;
const pageCache = new Map<string, string>();
function memoPage(key: string, render: () => string): string {
  const hit = pageCache.get(key);
  if (hit !== undefined) return hit;
  const html = render();
  if (pageCache.size >= PAGE_CACHE_MAX) pageCache.delete(pageCache.keys().next().value as string);
  pageCache.set(key, html);
  return html;
}

/** GET /api/search-index.json body: the compact client index, serialized once per isolate (no pretty-printing). */
let searchIndexBody: string | undefined;

/** Drawings sent with the page: enough for the first screens. The rest load as they come near. */
const CARDS_IN_PAGE = 9;
const cardsFor = (slugs: readonly string[]): Record<string, CardData> => Object.fromEntries(slugs.map((s) => [s, cardData(getTerm(s) as LexiconTerm)]));
const firstCards = (match: (e: (typeof ENTRIES)[number]) => boolean) => cardsFor(ENTRIES.filter(match).sort(byTitle).slice(0, CARDS_IN_PAGE).map((e) => e.s));

function homeHtml(origin: string) {
  const u = originUrls(origin);
  const lead = DOMAINS_BY_DISCIPLINE.flatMap((d) => TOPIC_PICKS[d.id]).slice(0, CARDS_IN_PAGE);
  return renderPage(
    { route: { kind: 'home' }, origin, cards: cardsFor(lead) },
    { title: `${BRAND.name}: ${BRAND.tagline}`, description: BRAND.description, canonical: `${u.origin}/`, jsonLd: [definedTermSetJsonLd(origin)] },
  );
}

/** Search results and saved terms depend on the visitor's browser, so the server sends one page for everyone. */
function browserPageHtml(origin: string, kind: 'search' | 'saved') {
  const u = originUrls(origin);
  return renderPage(
    { route: { kind }, origin },
    { title: `${kind === 'saved' ? 'Saved terms' : 'Search'} | ${BRAND.name}`, description: BRAND.description, canonical: kind === 'saved' ? `${u.origin}/saved` : `${u.origin}/`, jsonLd: [], noindex: true },
  );
}

function letterHtml(origin: string, letter: string, path: string) {
  const u = originUrls(origin);
  const name = letter === '#' ? 'a number' : letter;
  return renderPage(
    { route: { kind: 'letter', letter }, origin, cards: firstCards((e) => letterOf(e) === letter) },
    { title: `Terms starting with ${name} | ${BRAND.name}`, description: `Every ${BRAND.name} term that starts with ${name}, each with a live demo.`, canonical: `${u.origin}${path}`, jsonLd: [] },
  );
}

function termHtml(origin: string, slug: string) {
  const t = getTerm(slug)!;
  const u = originUrls(origin);
  const domain = DOMAINS.find((d) => d.id === t.domain)!;
  return renderPage(
    { route: { kind: 'term', slug }, origin, seed: [toTermRecord(t)] },
    {
      title: `${t.term} | ${BRAND.name}`,
      description: `${t.definition} Live demo, typical values and agent anti-patterns.`,
      canonical: u.term(slug),
      jsonLd: [
        definedTermJsonLd(t, origin),
        {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: BRAND.name, item: `${u.origin}/` },
            { '@type': 'ListItem', position: 2, name: domain.name, item: `${u.origin}/domains/${domain.id}` },
            { '@type': 'ListItem', position: 3, name: t.term, item: u.term(slug) },
          ],
        },
      ],
    },
  );
}

function domainHtml(origin: string, id: string) {
  const d = getDomain(id)!;
  const u = originUrls(origin);
  return renderPage(
    { route: { kind: 'domain', domain: d.id }, origin, cards: firstCards((e) => e.d === d.id) },
    {
      title: `${d.name} | ${BRAND.name}`,
      description: `${d.description} Live demos, typical values and agent anti-patterns for every term.`,
      canonical: `${u.origin}/domains/${d.id}`,
      jsonLd: [
        domainTermSetJsonLd(d, origin),
        {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: BRAND.name, item: `${u.origin}/` },
            { '@type': 'ListItem', position: 2, name: d.name, item: `${u.origin}/domains/${d.id}` },
          ],
        },
      ],
    },
  );
}

function notFoundHtml(origin: string, path: string, suggestions: string[]) {
  const links = suggestions.map((s) => `<li><a href="/terms/${s}">${getTerm(s)!.term}</a></li>`).join('');
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Not found | ${BRAND.name}</title><meta name="robots" content="noindex"><link rel="stylesheet" href="/assets/app.css?v=${BUNDLE_HASH}"></head><body><main class="lost"><h1>No page at ${path.replace(/[<>&"]/g, '')}</h1>${links ? `<p>Did you mean:</p><ul>${links}</ul>` : ''}<p><a href="/">Back to ${BRAND.name}</a> · <a href="${originUrls(origin).termsJson}">/api/terms.json</a></p></main></body></html>`;
}

const FAVICON = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 22 22"><rect width="22" height="22" rx="5" fill="#16181A"/>${[0, 1, 2]
  .flatMap((r) => [0, 1, 2].map((c) => `<rect x="${2.5 + c * 6}" y="${2.5 + r * 6}" width="5" height="5" rx="1" fill="${r === 1 && c === 1 ? '#ECEEEF' : 'none'}" stroke="#ECEEEF" stroke-width="1.1"/>`))
  .join('')}</svg>`;

function sitemap(origin: string) {
  const u = originUrls(origin);
  const urls = [`${u.origin}/`, ...DOMAINS.map((d) => `${u.origin}/domains/${d.id}`), ...TERMS.map((t) => u.term(t.slug))];
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((l) => `  <url><loc>${l}</loc></url>`).join('\n')}\n</urlset>\n`;
}

function llmsTxt(origin: string) {
  const u = originUrls(origin);
  return `# ${BRAND.name}\n\n> ${BRAND.description}\n\n- [SKILL.md](${u.skill}): slim agent skill — when to trigger, how to connect, the domain index and the ground -> rewrite -> audit loop\n- [Terms JSON](${u.termsJson}): the live catalog (?q=, ?domain=, ?limit=, ?offset=, ?format=text)\n- [Domains JSON](${u.domainsJson}): every domain with its term count\n- [MCP](${u.mcp}): Streamable HTTP MCP server — tools (list_domains, search_terms, get_term, get_terms, ground_prompt, audit_spec) and prompts (ground-and-rewrite, audit-and-harden)\n`;
}

async function staticAssetResponse(request: Request, env: WorkerEnv | undefined, type: string, version: string | null): Promise<Response> {
  if (IS_STUB) {
    // Fail loud: never serve an empty bundle as if it were the app.
    return respond('client bundle not built — run `npm run build`', { status: 503, type: 'text/plain; charset=utf-8', cache: 'no-store' });
  }
  if (!env?.ASSETS) {
    return respond('static ASSETS binding unavailable', { status: 503, type: 'text/plain; charset=utf-8', cache: 'no-store' });
  }
  const assetRes = await env.ASSETS.fetch(request);
  if (!assetRes.ok) return assetRes;
  const headers = new Headers(assetRes.headers);
  for (const [k, v] of Object.entries({ ...SECURITY, ...CORS })) headers.set(k, v);
  headers.set('Content-Type', type);
  // Only the exact current hash is immutable; any other ?v= gets a short cache so a stale page
  // never pins mismatched code at the edge.
  headers.set('Cache-Control', version === BUNDLE_HASH ? CACHE_IMMUTABLE : 'public, max-age=60');
  return new Response(assetRes.body, { status: assetRes.status, headers });
}

/** One visitor can hold a whole IPv6 /64, so those addresses share a limit. */
export function limiterKey(ip: string | null): string {
  if (!ip?.includes(':')) return ip ?? 'unknown';
  const [head, tail] = ip.split('::').map((part) => part.split(':').filter(Boolean));
  const groups = tail ? [...head, ...Array(Math.max(0, 8 - head.length - tail.length)).fill('0'), ...tail] : head;
  return `${groups.slice(0, 4).join(':')}::/64`;
}

/**
 * The website box: a model names the concepts and picks from the index. When it cannot run, the answer comes from
 * keywords and says so. No CORS headers: this route is for our own page, and each call uses up the model allowance.
 */
async function matchResponse(request: Request, env: WorkerEnv | undefined, origin: string, keepAlive?: KeepAlive): Promise<Response> {
  const json = (data: unknown, status = 200, headers: Record<string, string> = {}) => respond(JSON.stringify(data), { status, type: 'application/json; charset=utf-8', cache: 'no-store', headers });
  if (request.method.toUpperCase() !== 'POST') return json({ error: 'method_not_allowed' }, 405, { Allow: 'POST' });
  const from = request.headers.get('origin');
  if (from && from !== new URL(request.url).origin) return json({ error: 'forbidden', message: 'Use the MCP server or /api/ground.json from other sites.' }, 403);
  const raw = await readUtf8BodyWithinLimit(request, GROUND_BODY_MAX_BYTES);
  if (raw === null) return json({ error: 'payload_too_large', message: `Request body must be at most ${GROUND_BODY_MAX_BYTES} bytes.` }, 413);
  let text: unknown;
  let sentTo: unknown;
  try {
    ({ request: text, sentTo } = (JSON.parse(raw) ?? {}) as { request?: unknown; sentTo?: unknown });
  } catch {
    return json({ error: 'invalid_json', message: 'Expected JSON body: { "request": "..." }' }, 400);
  }
  if (typeof text !== 'string' || text.trim().length < 5 || text.length > 2000) return json({ error: 'invalid_request', message: '"request" must be a string between 5 and 2000 characters.' }, 400);

  const label = (domains: DomainSlug[]) => {
    const synthesisMode = detectSynthesisMode(domains);
    return { synthesisMode, synthesisLabel: SYNTHESIS_LABELS[synthesisMode] };
  };
  const byKeywords = (fallback: MatchFallback) => {
    const g = groundPrompt(text, { maxTerms: 6, origin });
    return json({ ...g, ...label(g.detectedDomains), matchedBy: 'keywords', fallback });
  };
  // Fail closed: the limiters are the only check on bursts, so without both of them the box stays on keywords.
  if (!env?.AI || !env.MATCH_MODEL || !env.MATCH_LIMITER || !env.MATCH_LIMITER_ALL) return byKeywords('unavailable');
  if (!isHostedModel(env.MATCH_MODEL) && !env.MATCH_GATEWAY) return byKeywords('unavailable');
  // The page names who may get the text. A tab opened before the provider changed names the old one, so its text stays here.
  if (sentTo !== env.MATCH_MODEL.split('/')[0]) return byKeywords('unavailable');
  try {
    if (!(await env.MATCH_LIMITER.limit({ key: limiterKey(request.headers.get('cf-connecting-ip')) })).success) return byKeywords('visitor_limit');
    if (!(await env.MATCH_LIMITER_ALL.limit({ key: 'all' })).success) return byKeywords('busy');
    // A visitor who leaves or asks again also ends the wait, which saves the second call.
    const picks = await matchRequest(text, chatModelAsk(env.AI, env.MATCH_MODEL, { gateway: env.MATCH_GATEWAY, keepAlive }), AbortSignal.any([request.signal, AbortSignal.timeout(SITE_MATCH_TIMEOUT_MS)]));
    const domains = [...new Set(picks.map((p) => p.term.domain))];
    return json({
      request: text,
      detectedDomains: domains,
      recommendedTerms: picks.map(({ term, why }) => ({ slug: term.slug, term: term.term, domain: term.domain, why, antiPatternsToAvoid: [promptAvoid(term)], url: originUrls(origin).term(term.slug) })),
      reframedPromptScaffold: matchedPrompt(text, picks, origin),
      ...label(domains),
      matchedBy: 'model',
    });
  } catch (err) {
    if (!request.signal.aborted) console.error('[builderlexicon] website matcher failed, answered from keywords:', failureForLog(err));
    return byKeywords(isAllowanceUsedUp(err) ? 'busy' : 'failed');
  }
}

export async function handle(request: Request, env?: WorkerEnv, ctx?: { waitUntil: KeepAlive }): Promise<Response> {
  const url = new URL(request.url);
  const host = url.hostname.toLowerCase();
  const path = url.pathname;
  const method = request.method.toUpperCase();
  const isGround = path === '/api/ground.json' || path === '/api/ground';
  if (method === 'OPTIONS' && path !== '/mcp' && path !== '/mcp/') {
    return new Response(null, {
      status: 204,
      headers: {
        ...CORS,
        'Access-Control-Max-Age': '86400',
        ...(isGround ? { 'Cache-Control': 'no-store' } : {}),
      },
    });
  }
  if (host === 'www.builderlexicon.com' || (BRAND.legacyDomains as readonly string[]).includes(host)) {
    const status = method === 'GET' || method === 'HEAD' ? 301 : 308;
    return redirect(BRAND.productionOrigin + path + url.search, status, isGround ? 'no-store' : CACHE_PUBLIC);
  }
  // Plain-HTTP requests to the production host still get https links and canonicals.
  const origin = host.endsWith('.workers.dev') || host === BRAND.domain ? BRAND.productionOrigin : url.origin;

  if (path === '/mcp' || path === '/mcp/') return handleMcp(request, origin, env?.MCP_USAGE);

  if (isGround) {
    const noStoreJson = (data: unknown, status = 200) =>
      respond(method === 'HEAD' ? null : JSON.stringify(data, null, 2), { status, type: 'application/json; charset=utf-8', cache: 'no-store', cors: true });
    if (method !== 'POST' && method !== 'GET' && method !== 'HEAD') {
      return respond(JSON.stringify({ error: 'method_not_allowed' }), { status: 405, type: 'application/json', cache: 'no-store', cors: true, headers: { Allow: 'GET, HEAD, POST, OPTIONS' } });
    }
    let rawRequest = '';
    let maxTerms: number | undefined;
    let concepts: string[] | undefined;
    let includeCompanions: boolean | undefined;
    const conceptErrMsg = `"concepts" must provide up to ${MAX_CONCEPTS} strings (${MIN_CONCEPT_CHARS}-${MAX_CONCEPT_CHARS} characters each).`;
    if (method === 'POST') {
      const rawBody = await readUtf8BodyWithinLimit(request, GROUND_BODY_MAX_BYTES);
      if (rawBody === null) {
        return noStoreJson({ error: 'payload_too_large', message: `Request body must be at most ${GROUND_BODY_MAX_BYTES} bytes.` }, 413);
      }
      let body: unknown;
      try {
        body = JSON.parse(rawBody);
      } catch {
        return noStoreJson({ error: 'invalid_json', message: 'Expected JSON body: { "request": "...", "concepts"?: [...], "maxTerms"?: 6 }' }, 400);
      }
      if (!body || typeof body !== 'object' || Array.isArray(body)) {
        return noStoreJson({ error: 'invalid_body', message: 'Expected a JSON object with a "request" string.' }, 400);
      }
      const obj = body as Record<string, unknown>;
      if (typeof obj.request !== 'string') return noStoreJson({ error: 'invalid_request', message: '"request" must be a string (5-2000 characters).' }, 400);
      rawRequest = obj.request;
      if (obj.maxTerms !== undefined) {
        if (typeof obj.maxTerms !== 'number' || !Number.isInteger(obj.maxTerms) || obj.maxTerms < 3 || obj.maxTerms > 12) {
          return noStoreJson({ error: 'invalid_max_terms', message: '"maxTerms" must be an integer between 3 and 12.' }, 400);
        }
        maxTerms = obj.maxTerms;
      }
      if (obj.concepts !== undefined) {
        if (!Array.isArray(obj.concepts)) {
          return noStoreJson({ error: 'invalid_concepts', message: conceptErrMsg }, 400);
        }
        const checked = validateConceptList(obj.concepts);
        if (!checked) {
          return noStoreJson({ error: 'invalid_concepts', message: conceptErrMsg }, 400);
        }
        concepts = checked;
      }
      if (obj.includeCompanions !== undefined) {
        if (typeof obj.includeCompanions !== 'boolean') {
          return noStoreJson({ error: 'invalid_include_companions', message: '"includeCompanions" must be a boolean.' }, 400);
        }
        includeCompanions = obj.includeCompanions;
      }
    } else {
      rawRequest = url.searchParams.get('q') ?? url.searchParams.get('request') ?? '';
      const maxRaw = url.searchParams.get('maxTerms');
      if (maxRaw !== null) {
        const parsed = Number(maxRaw);
        if (!Number.isInteger(parsed) || parsed < 3 || parsed > 12) {
          return noStoreJson({ error: 'invalid_max_terms', message: '"maxTerms" must be an integer between 3 and 12.' }, 400);
        }
        maxTerms = parsed;
      }
      const repeatedConcepts = url.searchParams.getAll('concept');
      const csvConcepts = url.searchParams.get('concepts');
      if (repeatedConcepts.length || csvConcepts !== null) {
        const rawList = [...repeatedConcepts, ...(csvConcepts !== null ? splitConceptString(csvConcepts) : [])];
        const checked = validateConceptList(rawList);
        if (!checked) {
          return noStoreJson({ error: 'invalid_concepts', message: conceptErrMsg }, 400);
        }
        concepts = checked;
      }
      const parsedComp = parseOptionalBooleanString(url.searchParams.get('includeCompanions'));
      if (parsedComp === null) {
        return noStoreJson({ error: 'invalid_include_companions', message: '"includeCompanions" must be "true" or "false".' }, 400);
      }
      includeCompanions = parsedComp;
    }
    const trimmed = rawRequest.trim();
    if (trimmed.length < 5 || rawRequest.length > 2000) {
      return noStoreJson({ error: 'invalid_request', message: '"request" must be between 5 and 2000 characters.' }, 400);
    }
    const res = groundPrompt(rawRequest, { maxTerms, concepts, includeCompanions, origin });
    const synthesisMode = detectSynthesisMode(res.detectedDomains);
    return noStoreJson({ ...res, synthesisMode, synthesisLabel: SYNTHESIS_LABELS[synthesisMode] });
  }

  if (path === '/api/match.json') return matchResponse(request, env, origin, ctx && ((work) => ctx.waitUntil(work)));

  if (method !== 'GET' && method !== 'HEAD') return respond(JSON.stringify({ error: 'method_not_allowed' }), { status: 405, type: 'application/json', cors: true, headers: { Allow: 'GET, HEAD, OPTIONS' } });

  // ── pages ──
  if (path === '/') {
    // Links shared before topics and terms had their own pages.
    const studio = url.searchParams.get('studio');
    const studioSlug = studio ? resolveSlug(studio) : undefined;
    if (studioSlug) return redirect(`/terms/${studioSlug}`, 302);
    const topic = url.searchParams.get('domain');
    if (topic && isDomainId(topic)) return redirect(`/domains/${topic}`, 302);
    const html = url.searchParams.get('q')?.trim()
      ? memoPage(`${origin}|search`, () => browserPageHtml(origin, 'search'))
      : memoPage(`${origin}|home`, () => homeHtml(origin));
    return respond(html, { type: 'text/html; charset=utf-8', cache: CACHE_HTML });
  }
  if (path === '/saved') return respond(memoPage(`${origin}|saved`, () => browserPageHtml(origin, 'saved')), { type: 'text/html; charset=utf-8', cache: CACHE_HTML });
  const letterMatch = path.match(/^\/letters\/(0-9|[a-z])$/);
  if (letterMatch) {
    const letter = letterMatch[1] === '0-9' ? '#' : letterMatch[1].toUpperCase();
    if (LETTERS.includes(letter)) return respond(memoPage(`${origin}|letter|${letter}`, () => letterHtml(origin, letter, path)), { type: 'text/html; charset=utf-8', cache: CACHE_HTML });
  }
  if (/^\/(terms|domains)\/?$/.test(path)) return redirect('/#terms', 302, 'no-store');
  const termMatch = path.match(/^\/terms\/([^/]+?)(\/)?$/);
  if (termMatch) {
    const raw = decodeSegment(termMatch[1]);
    const slug = resolveSlug(raw);
    if (!slug) return respond(notFoundHtml(origin, path, closestSlugs(raw)), { status: 404, type: 'text/html; charset=utf-8', cache: CACHE_HTML });
    if (slug !== raw || termMatch[2]) return redirect(`/terms/${slug}`);
    return respond(memoPage(`${origin}|term|${slug}`, () => termHtml(origin, slug)), { type: 'text/html; charset=utf-8', cache: CACHE_HTML });
  }

  const domainMatch = path.match(/^\/domains\/([^/]+?)(\/)?$/);
  if (domainMatch) {
    const raw = decodeSegment(domainMatch[1]);
    const id = raw.toLowerCase();
    if (!isDomainId(id)) return respond(notFoundHtml(origin, path, []), { status: 404, type: 'text/html; charset=utf-8', cache: CACHE_HTML });
    if (id !== raw || domainMatch[2]) return redirect(`/domains/${id}`);
    return respond(memoPage(`${origin}|domain|${id}`, () => domainHtml(origin, id)), { type: 'text/html; charset=utf-8', cache: CACHE_HTML });
  }

  // ── API ──
  if (path === '/api/domains.json') {
    const domains = domainsToApi(origin);
    return json({ version: BRAND.version, count: domains.length, domains });
  }
  if (path === '/api/search-index.json') {
    if (env?.ASSETS) {
      const assetRes = await env.ASSETS.fetch(request);
      if (assetRes.ok) {
        const headers = new Headers(assetRes.headers);
        for (const [k, v] of Object.entries({ ...SECURITY, ...CORS })) headers.set(k, v);
        headers.set('Content-Type', 'application/json; charset=utf-8');
        headers.set('Cache-Control', CACHE_PUBLIC);
        return new Response(assetRes.body, { status: assetRes.status, headers });
      }
    }
    searchIndexBody ??= JSON.stringify(getPackedSearchIndex());
    return respond(searchIndexBody, { type: 'application/json; charset=utf-8', cors: true });
  }
  if (path === '/api/terms.json' || path === '/api/terms' || path === '/api/terms/') {
    const p = url.searchParams;
    const domain = p.get('domain');
    const q = p.get('q') ?? '';
    const format = p.get('format');
    const limitRaw = p.get('limit');
    const offsetRaw = p.get('offset');
    if (domain && !isDomainId(domain)) return json({ error: 'invalid_domain', domain, allowed: DOMAINS.map((d) => d.id) }, 400);
    // Refused, not ignored: a caller filtering by practitioner would otherwise get the whole catalog back.
    if (p.has('voice')) return json({ error: 'unsupported_filter', filter: 'voice', message: 'Terms are no longer tagged with a practitioner. Filter with ?domain= or search with ?q=.' }, 400);
    if (format && format !== 'text' && format !== 'json') return json({ error: 'invalid_format', format, allowed: ['json', 'text'] }, 400);
    const limit = limitRaw === null ? TERMS_PAGE_DEFAULT : Number(limitRaw);
    const offset = offsetRaw === null ? 0 : Number(offsetRaw);
    if (!Number.isInteger(limit) || limit < 1 || limit > TERMS_PAGE_MAX) return json({ error: 'invalid_limit', limit: limitRaw, allowed: `integer 1–${TERMS_PAGE_MAX}` }, 400);
    if (!Number.isInteger(offset) || offset < 0) return json({ error: 'invalid_offset', offset: offsetRaw, allowed: 'integer ≥ 0' }, 400);
    const page = searchPage(q, { domain: domain && isDomainId(domain) ? domain : undefined, limit, offset });
    const terms = page.hits.map((h) => h.term);
    if (format === 'text') {
      // termsAsText ends with '\n', so the continuation hint lands as its own final line.
      const footer = page.hasMore ? `# Showing ${offset + 1}-${offset + terms.length} of ${page.totalMatches} (pass ?offset=${offset + terms.length}&limit=${limit})\n` : '';
      return respond(termsAsText(terms, origin) + footer, { type: 'text/plain; charset=utf-8', cors: true });
    }
    return json({
      version: BRAND.version,
      count: terms.length,
      total: page.totalMatches,
      offset,
      limit,
      hasMore: page.hasMore,
      ...(q.trim() ? { query: q } : {}),
      ...(domain ? { domain } : {}),
      terms: terms.map((t) => termToApi(t, origin)),
    });
  }
  if (path === '/api/cards.json') {
    const slugs = [...new Set((url.searchParams.get('s') ?? '').split(',').filter(Boolean))];
    if (!slugs.length || slugs.length > CARDS_MAX) return json({ error: 'invalid_slugs', message: `Pass ?s= with 1 to ${CARDS_MAX} comma-separated term slugs.` }, 400);
    const missing = slugs.filter((x) => !getTerm(x));
    const cards = cardsFor(slugs.filter((x) => getTerm(x)));
    return respond(JSON.stringify({ cards, ...(missing.length ? { missing } : {}) }), { type: 'application/json; charset=utf-8', cors: true });
  }
  const apiTerm = path.match(/^\/api\/terms\/([^/]+)\.json$/);
  if (apiTerm) {
    const raw = decodeSegment(apiTerm[1]);
    const slug = resolveSlug(raw);
    if (!slug) return json({ error: 'not_found', slug: raw, suggestions: closestSlugs(raw, 3) }, 404);
    return json({ ...termToFullApi(getTerm(slug)!, origin), ...(slug !== raw ? { resolvedFrom: raw } : {}) });
  }

  // ── agent surfaces ──
  if (path === '/SKILL.md') return respond(buildSkillMd(origin), { type: 'text/markdown; charset=utf-8', cors: true });
  if (path === '/skill.md') return redirect('/SKILL.md');
  if (path === `/cli/${BRAND.cliFile}`) return respond(buildCliScript(origin), { type: 'text/javascript; charset=utf-8', cors: true });
  if (path === '/llms.txt') return respond(llmsTxt(origin), { type: 'text/plain; charset=utf-8', cors: true });

  // ── static ──
  if (path === '/assets/app.js') return staticAssetResponse(request, env, 'text/javascript; charset=utf-8', url.searchParams.get('v'));
  if (path === '/assets/app.css') return staticAssetResponse(request, env, 'text/css; charset=utf-8', url.searchParams.get('v'));
  if (path === '/favicon.svg' || path === '/favicon.ico') return respond(FAVICON, { type: 'image/svg+xml', cache: CACHE_IMMUTABLE });
  if (path === '/robots.txt') return respond(`User-agent: *\nAllow: /\nSitemap: ${origin}/sitemap.xml\n`, { type: 'text/plain; charset=utf-8' });
  if (path === '/sitemap.xml') return respond(sitemap(origin), { type: 'application/xml; charset=utf-8' });

  if (path.startsWith('/api/')) return json({ error: 'not_found', path }, 404);
  return respond(notFoundHtml(origin, path, []), { status: 404, type: 'text/html; charset=utf-8', cache: CACHE_HTML });
}
