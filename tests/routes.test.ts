import { gzipSync } from 'node:zlib';
import { handle } from '../src/router';
import { CATALOG } from '../src/data/catalog';
import { DOMAINS } from '../src/data/domains';
import { toTermRecord } from '../src/lib/lexicon';
import { TERMS, getTerm, promptAvoid, promptRule } from '../src/data/terms';
import { PACKED_SEARCH_INDEX } from '../src/generated/searchIndex';
import { unpackClientIndex } from '../src/lib/search/clientIndex';
import { termFromApi } from '../src/app/termStore';
import worker from '../src/worker';

const ORIGIN = 'https://builderlexicon.com';
const get = (path: string, init?: RequestInit) => handle(new Request(`${ORIGIN}${path}`, init));
const CACHE = 'public, max-age=300, stale-while-revalidate=86400';

function jsonLd(html: string) {
  return [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)].map((m) => JSON.parse(m[1]));
}

describe('HTTP routes', () => {
  it.each([
    ['/api/domains.json', 'application/json'],
    ['/api/terms.json', 'application/json'],
    ['/api/terms.json?q=double%20count', 'application/json'],
    ['/api/terms.json?domain=machine-learning-deep-learning', 'application/json'],
    ['/api/terms.json?format=text', 'text/plain'],
    ['/api/terms/fanout-join.json', 'application/json'],
    ['/api/search-index.json', 'application/json'],
    ['/api/terms?limit=50&offset=0', 'application/json'],
    ['/SKILL.md', 'text/markdown'],
    ['/cli/builderlexicon.mjs', 'text/javascript'],
  ])('GET %s → 200, CORS *, edge cache', async (path, type) => {
    const res = await get(path);
    expect(res.status).toBe(200);
    expect(res.headers.get('content-type')).toContain(type);
    expect(res.headers.get('access-control-allow-origin')).toBe('*');
    expect(res.headers.get('cache-control')).toBe(CACHE);
  });

  // Contract change (v3 PR 3): Domains 4–6 grow to 60 / 70 / 60.
  // Contract change (v3 PR 4): Domains 7–9 grow to 75 / 80 / 80; Domains 10–12 stay at 32.
  // Contract change (PR A + PR B): product-management appended 13th; frontend, backend, systems ship at 18 terms each.
  it('domains.json lists 25 domains with counts', async () => {
    const body = await (await get('/api/domains.json')).json();
    expect(body.count).toBe(25);
    expect(body.domains.map((d: { termCount: number }) => d.termCount)).toEqual([76, 70, 75, 58, 75, 57, 74, 80, 75, 58, 54, 61, 53, 56, 52, 54, 32, 34, 33, 37, 31, 33, 28, 34, 34]);
    expect(body.domains[0]).toMatchObject({ id: 'data-engineering', slug: 'data-engineering', accent: '#B45309', url: `${ORIGIN}/domains/data-engineering` });
    expect(body.domains[2]).toMatchObject({ id: 'analytics-engineering', accent: '#1D4ED8' });
    expect(JSON.stringify(body)).not.toContain('Tristan Handy');
  });

  it('terms.json supports full catalog, ?domain=, ?q= and rejects bad params', async () => {
    const all = await (await get('/api/terms.json')).json();
    // v2 contract: version 2.0.0, catalog order = domain order, pagination fields.
    expect(all).toMatchObject({ version: '2.0.0', count: 50, total: 1324, offset: 0, limit: 50, hasMore: true });
    expect(all.terms[0].url).toBe(`${ORIGIN}/terms/idempotency`);
    const ml = await (await get('/api/terms.json?domain=machine-learning-deep-learning')).json();
    expect([ml.count, ml.total, ml.hasMore]).toEqual([50, 74, true]); // 74 ML & DL terms → default limit 50 truncates
    expect(ml.terms.every((t: { domain: string }) => t.domain === 'machine-learning-deep-learning')).toBe(true);
    const q = await (await get('/api/terms.json?q=lookahead')).json();
    expect(q.terms[0].slug).toBe('data-leakage');
    // data-engineering holds more than one page of terms; text output follows the same pagination (default limit 50) + a header line.
    // v3 PR 3: truncated text pages end with a single continuation footer line (header + 50 rows + footer).
    const text = await (await get('/api/terms.json?format=text&domain=data-engineering')).text();
    const textLines = text.trim().split('\n');
    expect(textLines).toHaveLength(52);
    expect(textLines.at(-1)).toBe('# Showing 1-50 of 76 (pass ?offset=50&limit=50)');
    const textPage2 = await (await get('/api/terms.json?format=text&domain=data-engineering&offset=20&limit=30')).text();
    expect(textPage2.trim().split('\n').at(-1)).toBe('# Showing 21-50 of 76 (pass ?offset=50&limit=30)');
    const textLast = await (await get('/api/terms.json?format=text&domain=data-engineering&offset=50&limit=50')).text();
    expect(textLast).not.toContain('# Showing');
    expect(textLast.trim().split('\n')).toHaveLength(27);
    const textAll = await (await get('/api/terms.json?format=text&domain=data-engineering&limit=200')).text();
    expect(textAll.trim().split('\n')).toHaveLength(77);
    expect((await get('/api/terms.json?domain=nope')).status).toBe(400);
    expect((await get('/api/terms.json?format=xml')).status).toBe(400);
  });

  it('terms/:slug.json returns the full record, resolves aliases, 404s with suggestions', async () => {
    const t = await (await get('/api/terms/fanout-join.json')).json();
    for (const k of ['slug', 'term', 'aka', 'domain', 'short', 'definition', 'implementationNotes', 'typicalValues', 'antiPatterns', 'relatedTerms', 'triggerPhrases', 'companionTerms', 'url']) expect(t).toHaveProperty(k);
    expect((await (await get('/api/terms/hybrid-search.json')).json()).slug).toBe('rag-chunking-hybrid-search');
    const miss = await get('/api/terms/fanout-joinn.json');
    expect(miss.status).toBe(404);
    expect((await miss.json()).suggestions[0]).toBe('fanout-join');
  });

  it('/skill.md → 301 /SKILL.md; SKILL.md frontmatter name is builderlexicon and links use the request origin', async () => {
    const r = await get('/skill.md');
    expect(r.status).toBe(301);
    expect(r.headers.get('location')).toBe('/SKILL.md');
    const md = await (await get('/SKILL.md')).text();
    expect(md).toMatch(/^---\nname: builderlexicon\n/);
    expect(md).toContain(`${ORIGIN}/mcp`);
  });

  it('/cli/builderlexicon.mjs is a node script bound to the serving origin', async () => {
    const js = await (await get('/cli/builderlexicon.mjs')).text();
    expect(js.startsWith('#!/usr/bin/env node')).toBe(true);
    expect(js).toContain(`const DEFAULT_ORIGIN = '${ORIGIN}';`);
    expect(js).not.toContain('__BUILDERLEXICON_');
  });

  it('/ renders SSR HTML with a DefinedTermSet of all 1324 terms, hydration data, and no consulting block, no header byline', async () => {
    const res = await get('/');
    expect(res.status).toBe(200);
    expect(res.headers.get('content-type')).toContain('text/html');
    const html = await res.text();
    const [set] = jsonLd(html);
    expect(set['@type']).toBe('DefinedTermSet');
    expect(set.hasDefinedTerm).toHaveLength(1324);
    // Contract change (redesign): the site serves its own fonts, and the page asks no third party for anything.
    expect(html).toContain('href="/fonts/special-gothic.woff2"');
    expect(html).not.toMatch(/<(link|script)[^>]+(href|src)="https?:\/\/(?!builderlexicon\.com)/);
    expect(html).toMatch(/<h1 id="tagline"><span>Builder terms, shown live\. <\/span><span>For you and your agent\.<\/span><\/h1>/);
    expect(html).toContain('id="__BUILDERLEXICON__"');
    expect(html).toMatch(/<script type="module" src="\/assets\/app\.js\?v=/);
    expect(html).not.toContain('data-testid="consulting-block"');
    // Product-first cleanup: zero sales links anywhere on the page, footer included.
    expect(html).not.toContain('cal.com/');
    expect(html).not.toContain('davekim.dev/work');
    // No header byline: no author pill and no "by Dave Kim" text in the body. The public name stays in metadata only.
    expect(html).not.toContain('author-pill');
    const body = html.slice(html.indexOf('<body'));
    expect(body).not.toMatch(/by (<!-- -->)?Dave Kim/);
    expect(html).toContain('<meta name="author" content="Dave Kim">');
    expect(set.creator).toEqual({ '@type': 'Person', name: 'Dave Kim', url: 'https://davekim.dev/' });
    expect(html).not.toContain('David');
    const footer = html.match(/<footer[\s\S]*?<\/footer>/)![0];
    // Footer credit is exactly "Built by Dave", only "Dave" linked, homepage URL, same tab, no arrow.
    expect(footer).toMatch(/<p data-testid="footer-badge">Built by(<!-- -->)? <a href="https:\/\/davekim\.dev">Dave<\/a><\/p>/);
    expect(footer).not.toContain('target="_blank"');
    expect(footer).not.toContain('→');
    expect(html).not.toMatch(/see it live/i);
    // Contract change (redesign): the homepage lists the topics, each with how many terms it holds, and no terms.
    const topics = [...html.matchAll(/<li><a href="\/domains\/([^"]+)"><svg class="tile-art"[\s\S]*?<span>(\d+)(?:<!-- -->)? terms/g)].map((m) => [m[1], Number(m[2])]);
    expect(Object.fromEntries(topics)).toEqual(Object.fromEntries(DOMAINS.map((d) => [d.id, CATALOG.filter((e) => e.domain === d.id).length])));
    expect(topics).toHaveLength(25);
  });

  it('links shared before topics and terms had their own pages still lead to them', async () => {
    const to = async (path: string) => [(await get(path)).status, (await get(path)).headers.get('location')];
    expect(await to('/?studio=scd-type-2')).toEqual([302, '/terms/scd-type-2']);
    expect(await to('/?domain=data-engineering&voice=joe-reis')).toEqual([302, '/domains/data-engineering']);
    // Contract change: a search inside one topic searches everything. A person filter is gone with the name tags.
    expect(await to('/?domain=data-engineering&q=late%20events')).toEqual([200, null]);
    expect(await (await get('/?domain=data-engineering&q=late%20events')).text()).toContain('"route":{"kind":"search"}');
    expect(await to('/domains/data-engineering?q=late%20events')).toEqual([302, '/?q=late%20events']);
    expect(await (await get('/')).text()).toContain('id="lexicon"');
    for (const p of ['/?studio=nope', '/?domain=nope&voice=nobody', '/?voice=joe-reis']) expect(await (await get(p)).text(), p).toContain('"route":{"kind":"home","lead":');
  });

  it('a topic ships its own drawings, with what people say about each term, and no other topic’s', async () => {
    const drawn = await (await get('/domains/systems-design-infra')).text();
    for (const d of DOMAINS) {
      const page = await (await get(`/domains/${d.id}`)).text();
      expect((page.match(/class="tile-art"/g) ?? []).length, d.id).toBe(CATALOG.filter((e) => e.domain === d.id).length);
    }
    expect(drawn).toContain('<span>Database spikes when cache expires</span>');
    expect(drawn).not.toContain('"idempotency":{"art"');
  });

  it('no demo writes a thin arrow of its own, outside code', async () => {
    const one = new Map(TERMS.map((t) => [t.demoConfig.archetype, t.slug]));
    expect(one.size).toBe(14);
    for (const slug of one.values()) {
      const page = (await (await get(`/terms/${slug}`)).text()).replace(/<(script|pre|code|style)[\s\S]*?<\/\1>/g, '');
      expect(page.match(/.{30}[←-↙⟵-⟿➔-➾].{30}/)?.[0], slug).toBeUndefined();
    }
  });

  it('/credits thanks someone for every topic, links each work once per topic, and claims no endorsement', async () => {
    const page = await (await get('/credits')).text();
    const main = page.slice(page.indexOf('<main'), page.indexOf('</main>'));
    for (const d of DOMAINS) {
      const from = main.indexOf(`<section id="${d.id}"`);
      expect(from, d.id).toBeGreaterThan(-1);
      const links = [...main.slice(from, main.indexOf('</section>', from)).matchAll(/<li><a href="(https:[^"]+)">/g)].map((m) => m[1]);
      expect(links.length, d.id).toBeGreaterThanOrEqual(3);
      expect(new Set(links).size, d.id).toBe(links.length);
    }
    expect(main).toMatch(/Nobody listed here took part in (<!-- -->)?BuilderLexicon(<!-- -->)? or endorses it/);
    expect(await (await get('/')).text()).toContain('<a href="/credits">');
    expect(await (await get('/terms/fanout-join')).text()).not.toContain('Kleppmann","url"');
  });

  it('/letters/:letter lists only that letter A to Z, and numbers live under 0-9', async () => {
    const names = async (path: string) => [...(await (await get(path)).text()).matchAll(/data-slug="([^"]+)"/g)].map((m) => getTerm(m[1])!.term);
    const f = await names('/letters/f');
    expect(f.length).toBeGreaterThan(5);
    expect(f.filter((t) => !/^[^a-z0-9]*f/i.test(t))).toEqual([]);
    expect(f.map((t) => t.toLowerCase())).toEqual(f.map((t) => t.toLowerCase()).sort());
    expect((await names('/letters/0-9')).every((t) => /^[^a-z0-9]*\d/i.test(t))).toBe(true);
    expect((await get('/letters/zz')).status).toBe(404);
  });

  it('search and saved pages carry no visitor data from the server and stay out of search engines', async () => {
    const [a, b] = [await (await get('/?q=fanout')).text(), await (await get('/?q=something+private')).text()];
    expect(a).toBe(b);
    expect(a).toContain('"route":{"kind":"search"}');
    for (const html of [a, await (await get('/saved')).text()]) expect(html).toContain('<meta name="robots" content="noindex">');
    expect(await (await get('/')).text()).not.toContain('noindex');
  });

  it('/terms/:slug renders the full term page with DefinedTerm JSON-LD, live demo and no block after the entry', async () => {
    const html = await (await get('/terms/fanout-join')).text();
    const [term] = jsonLd(html);
    expect(term).toMatchObject({ '@type': 'DefinedTerm', name: 'Fanout join', termCode: 'fanout-join', url: `${ORIGIN}/terms/fanout-join` });
    expect(term.inDefinedTermSet['@type']).toBe('DefinedTermSet');
    // Link previews need an absolute image URL; crawlers do not resolve relative ones.
    expect(html).toContain(`<meta property="og:image" content="${ORIGIN}/og.png">`);
    expect(html).toContain('<meta name="twitter:card" content="summary_large_image">');
    expect(html).toContain('What you’re seeing:');
    expect(html).toContain('What agents get wrong');
    expect(html).not.toContain('data-testid="consulting-block"');
    // Contract change (redesign): related terms follow the entry, as links into the lexicon and nothing else.
    const tail = html.slice(html.indexOf('</article>'), html.indexOf('<footer'));
    const links = [...tail.matchAll(/<a href="([^"]+)"/g)].map((m) => m[1]);
    expect(links.length).toBeGreaterThan(0);
    expect(links.filter((l) => !l.startsWith('/terms/'))).toEqual([]);
    expect(html).not.toMatch(/see it live/i);
  });

  it('term aliases and trailing slashes 301 to the canonical page; unknown terms 404 with suggestions', async () => {
    const r = await get('/terms/tool-use-guardrails');
    expect(r.status).toBe(301);
    expect(r.headers.get('location')).toBe('/terms/deterministic-guardrails');
    expect((await get('/terms/fanout-join/')).headers.get('location')).toBe('/terms/fanout-join');
    const miss = await get('/terms/fanout-jion');
    expect(miss.status).toBe(404);
    expect(await miss.text()).toContain('href="/terms/fanout-join"');
  });

  it('serves client bundle via Workers Static Assets (503 from the stub, never an empty 200) and misc files', async () => {
    const { BUNDLE_HASH, IS_STUB } = await import('../src/generated/clientBundle');
    const fakeAssets = { fetch: async () => new Response('/* app.js */', { status: 200 }) };
    const js = await handle(new Request(`${ORIGIN}/assets/app.js?v=${BUNDLE_HASH}`), { ASSETS: fakeAssets });
    expect(js.status).toBe(IS_STUB ? 503 : 200);
    if (!IS_STUB) expect(js.headers.get('cache-control')).toContain('immutable');
    const noBinding = await get('/assets/app.js');
    expect(noBinding.status).toBe(503);
    expect((await get('/robots.txt')).status).toBe(200);
    expect(await (await get('/sitemap.xml')).text()).toContain(`${ORIGIN}/terms/walk-forward-validation`);
    expect((await get('/nope')).status).toBe(404);
    const http = await (await handle(new Request('http://builderlexicon.com/terms/fanout-join'))).text();
    expect(http).toContain('<link rel="canonical" href="https://builderlexicon.com/terms/fanout-join">');
    // Truncated percent-escape: bad input, so not found rather than a server error.
    for (const p of ['/terms/%E0%A4%A', '/domains/%E0%A4%A', '/api/terms/%E0%A4%A.json']) expect((await get(p)).status, p).toBe(404);
    for (const p of ['/terms', '/terms/', '/domains']) expect((await get(p)).headers.get('location'), p).toBe('/#terms');
    expect((await get('/api/nope')).status).toBe(404);
    expect((await get('/api/terms.json', { method: 'POST' })).status).toBe(405);
    const pre = await get('/api/terms.json', { method: 'OPTIONS' });
    expect(pre.status).toBe(204);
    expect(pre.headers.get('access-control-allow-origin')).toBe('*');
  });

  it('terms.json paginates; rejects bad limit/offset and the removed practitioner filter', async () => {
    const p1 = await (await get('/api/terms.json?limit=10&offset=0')).json();
    const p4 = await (await get('/api/terms.json?limit=10&offset=1321')).json();
    expect([p1.count, p1.total, p1.hasMore]).toEqual([10, 1324, true]);
    expect([p4.count, p4.hasMore]).toEqual([3, false]);
    expect(new Set([...p1.terms, ...p4.terms].map((t: { slug: string }) => t.slug)).size).toBe(13);
    // Contract change: ?voice= is refused rather than ignored, which would return the whole catalog as if filtered.
    const removed = await get('/api/terms.json?voice=rob-hyndman');
    expect(removed.status).toBe(400);
    expect(await removed.json()).toMatchObject({ error: 'unsupported_filter', filter: 'voice' });
    for (const bad of ['limit=0', 'limit=201', 'limit=abc', 'offset=-1', 'voice=']) expect((await get(`/api/terms.json?${bad}`)).status, bad).toBe(400);
  });

  it('/domains/:slug server-renders the domain page with a DefinedTermSet of its terms; unknown domains 404', async () => {
    const res = await get('/domains/analytics-engineering');
    expect(res.status).toBe(200);
    expect(res.headers.get('content-type')).toContain('text/html');
    const html = await res.text();
    const [set, crumbs] = jsonLd(html);
    expect(set).toMatchObject({ '@type': 'DefinedTermSet', url: `${ORIGIN}/domains/analytics-engineering`, isPartOf: { '@id': `${ORIGIN}/#lexicon` } });
    expect(set.hasDefinedTerm.map((t: { termCode: string }) => t.termCode)).toEqual(CATALOG.filter((e) => e.domain === 'analytics-engineering').map((e) => e.slug)); // v3 PR 2: all 80 catalog rows, in order
    expect(crumbs['@type']).toBe('BreadcrumbList');
    expect(html).toContain('<h1>Analytics Engineering</h1>');
    // Contract change: a topic no longer credits one person for all of its terms.
    expect(html).not.toContain('Tristan Handy');
    // Contract change: a topic is a grid of drawings now, and all of it is server-rendered.
    expect((html.match(/<li data-slug=/g) ?? []).length).toBe(75);
    expect(html).toContain(`<link rel="canonical" href="${ORIGIN}/domains/analytics-engineering">`);
    expect(html).not.toContain('data-testid="consulting-block"');
    expect((await get('/domains/nope')).status).toBe(404);
    expect((await get('/domains/Data-Engineering')).headers.get('location')).toBe('/domains/data-engineering');
  });

  it('sitemap lists /, all 25 domain pages and every term page', async () => {
    const xml = await (await get('/sitemap.xml')).text();
    const locs = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
    expect(locs).toHaveLength(1 + 25 + 1324 + 1);
    expect(locs).toContain(`${ORIGIN}/credits`);
    expect(locs[0]).toBe(`${ORIGIN}/`);
    expect(locs.filter((l) => l.includes('/domains/'))).toHaveLength(25);
    expect(locs).toContain(`${ORIGIN}/terms/fanout-join`);
  });

  it('term pages render the origin note, no practitioner tag, and the archetype demo inside the instrument well', async () => {
    const html = await (await get('/terms/scd-type-2')).text();
    expect(html).toContain('Where it comes from');
    expect(html).not.toContain('Ralph Kimball · Dimensional Modeling'); // neither on the page nor in its embedded data
    expect(html).toContain('class="instrument-well"');
    expect(html).toContain('data-archetype="sql-table-diff"');
    expect(html).toMatch(/class="well-reset[^"]*"/);
    const crumbs = jsonLd(html).find((j) => j['@type'] === 'BreadcrumbList');
    expect(crumbs.itemListElement[1].item).toBe(`${ORIGIN}/domains/data-modeling-architecture`);
  });

  it('redirects www.builderlexicon.com and legacy datalexicon.dev hosts in 1 hop to https://builderlexicon.com and uses production canonicals on workers.dev', async () => {
    for (const [from, to] of [
      ['https://www.builderlexicon.com/SKILL.md', 'https://builderlexicon.com/SKILL.md'],
      ['https://datalexicon.dev/', 'https://builderlexicon.com/'],
      ['https://datalexicon.dev/terms/mer?q=foo', 'https://builderlexicon.com/terms/mer?q=foo'],
      ['https://www.datalexicon.dev/terms/table-grain?ref=nav', 'https://builderlexicon.com/terms/table-grain?ref=nav'],
    ]) {
      const res = await handle(new Request(from));
      expect(res.status, from).toBe(301);
      expect(res.headers.get('Location'), from).toBe(to);
    }
    const mcp = await handle(new Request('https://builderlexicon.com/mcp', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/list' }) }));
    expect(mcp.status).toBe(200);
    const previewHtml = await (await handle(new Request('https://builderlexicon.davekim.workers.dev/'))).text();
    expect(previewHtml).toContain('href="https://builderlexicon.com/"');
    expect(previewHtml).not.toContain('builderlexicon.davekim.workers.dev');
    const robots = await (await handle(new Request('https://builderlexicon.davekim.workers.dev/robots.txt'))).text();
    expect(robots).toContain('Sitemap: https://builderlexicon.com/sitemap.xml');
  });

  it('worker default export strips bodies from HEAD and has no named exports (workerd entrypoint rule)', async () => {
    const mod = await import('../src/worker');
    expect(Object.keys(mod)).toEqual(['default']);
    const head = await worker.fetch(new Request(`${ORIGIN}/api/domains.json`, { method: 'HEAD' }));
    expect(head.status).toBe(200);
    expect(await head.text()).toBe('');
  });

  // Compact search index served in packed wire format 2 (decoding to {s,t,a,d,v,sh}); gzip budget
  // matches ci-guards BUDGET.indexGz (185 KiB) across the 25-domain catalog.
  it('/api/search-index.json serves the packed compact index unpretty, decoding to {s,t,a,d,v,sh}, under 185 KiB gzip', async () => {
    const body = await (await get('/api/search-index.json')).text();
    expect(body).toBe(JSON.stringify(PACKED_SEARCH_INDEX));
    const idx = unpackClientIndex(JSON.parse(body));
    expect(idx.count).toBe(1324);
    // Contract change (v3 PR 2): every alias ships (cap = schema max 8), so Cmd+K matches the server's aliases.
    expect(idx.entries[0]).toEqual({ s: 'idempotency', t: TERMS[0].term, a: TERMS[0].aka, d: 'data-engineering', v: TERMS[0].voiceLineage.voiceId, sh: TERMS[0].short });
    expect(idx.entries[0].a).toHaveLength(7);
    expect(gzipSync(body).length).toBeLessThan(185 * 1024);
  });

  it('/api/terms (no .json) is the same paginated listing as /api/terms.json', async () => {
    const a = await (await get('/api/terms?limit=50&offset=50')).json();
    const b = await (await get('/api/terms.json?limit=50&offset=50')).json();
    expect(a).toEqual(b);
    expect([a.count, a.offset, a.total, a.hasMore]).toEqual([50, 50, 1324, true]);
  });

  it('/api/terms/:slug.json carries the full record the browser drawer and Prompt Builder need', async () => {
    const body = await (await get('/api/terms/scd-type-2.json')).json();
    const t = getTerm('scd-type-2')!;
    expect(body.demoConfig).toEqual(t.demoConfig);
    expect(termFromApi('scd-type-2', body)).toEqual({ ...toTermRecord(t), promptRule: promptRule(t), promptAvoid: promptAvoid(t) });
    expect(() => termFromApi('fanout-join', body)).toThrow(/malformed/);
  });

  it('homepage SSR stays far under 150 KB gzip: cards from the compact index, slim DefinedTermSet nodes, no full records', async () => {
    const html = await (await get('/')).text();
    expect(gzipSync(html).length).toBeLessThan(150 * 1024);
    const [set] = jsonLd(html);
    expect(Object.keys(set.hasDefinedTerm[0]).sort()).toEqual(['@id', '@type', 'name', 'termCode', 'url']);
    expect(html).not.toContain(TERMS[0].definition);
    expect(html).not.toContain('"seed"');
    // Term pages keep the full DefinedTerm description.
    const [term] = jsonLd(await (await get('/terms/fanout-join')).text());
    expect(term.description).toBe(getTerm('fanout-join')!.definition);
  });
});
