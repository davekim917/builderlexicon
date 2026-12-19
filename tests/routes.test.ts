import { handle } from '../src/router';
import { CATALOG } from '../src/data/catalog';
import worker from '../src/worker';

const ORIGIN = 'https://datalexicon.dev';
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
    ['/SKILL.md', 'text/markdown'],
    ['/cli/datalexicon.mjs', 'text/javascript'],
  ])('GET %s → 200, CORS *, edge cache', async (path, type) => {
    const res = await get(path);
    expect(res.status).toBe(200);
    expect(res.headers.get('content-type')).toContain(type);
    expect(res.headers.get('access-control-allow-origin')).toBe('*');
    expect(res.headers.get('cache-control')).toBe(CACHE);
  });

  // v2 contract: 12 domains. Batch 2 completes Domains 1–3 (32 each); the other 9 keep their migrated v1 counts.
  it('domains.json lists 12 domains with counts and canonical voices', async () => {
    const body = await (await get('/api/domains.json')).json();
    expect(body.count).toBe(12);
    expect(body.domains.map((d: { termCount: number }) => d.termCount)).toEqual([32, 32, 32, 32, 32, 32, 32, 32, 32, 32, 32, 32]);
    expect(body.domains[0]).toMatchObject({ id: 'data-engineering', slug: 'data-engineering', accent: '#B45309', url: `${ORIGIN}/domains/data-engineering` });
    expect(body.domains[2]).toMatchObject({ id: 'analytics-engineering', accent: '#1D4ED8', canonicalVoices: [{ id: 'tristan-handy-dbt' }] });
  });

  it('terms.json supports full catalog, ?domain=, ?q= and rejects bad params', async () => {
    const all = await (await get('/api/terms.json')).json();
    // v2 contract: version 2.0.0, catalog order = domain order, pagination fields.
    expect(all).toMatchObject({ version: '2.0.0', count: 50, total: 384, offset: 0, limit: 50, hasMore: true });
    expect(all.terms[0].url).toBe(`${ORIGIN}/terms/idempotency`);
    const ml = await (await get('/api/terms.json?domain=machine-learning-deep-learning')).json();
    expect(ml.count).toBe(32);
    expect(ml.terms.every((t: { domain: string }) => t.domain === 'machine-learning-deep-learning')).toBe(true);
    const q = await (await get('/api/terms.json?q=lookahead')).json();
    expect(q.terms[0].slug).toBe('data-leakage');
    const text = await (await get('/api/terms.json?format=text&domain=data-engineering')).text();
    expect(text.trim().split('\n')).toHaveLength(33); // Batch 2: data-engineering holds 32 terms (+ header)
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

  it('/skill.md → 301 /SKILL.md; SKILL.md frontmatter name is datalexicon and links use the request origin', async () => {
    const r = await get('/skill.md');
    expect(r.status).toBe(301);
    expect(r.headers.get('location')).toBe('/SKILL.md');
    const md = await (await get('/SKILL.md')).text();
    expect(md).toMatch(/^---\nname: datalexicon\n/);
    expect(md).toContain(`${ORIGIN}/mcp`);
  });

  it('/cli/datalexicon.mjs is a node script bound to the serving origin', async () => {
    const js = await (await get('/cli/datalexicon.mjs')).text();
    expect(js.startsWith('#!/usr/bin/env node')).toBe(true);
    expect(js).toContain(`const DEFAULT_ORIGIN = '${ORIGIN}';`);
    expect(js).not.toContain('__DATALEXICON_');
  });

  it('/ renders SSR HTML with a DefinedTermSet of all 384 terms, hydration data, and no consulting block', async () => {
    const res = await get('/');
    expect(res.status).toBe(200);
    expect(res.headers.get('content-type')).toContain('text/html');
    const html = await res.text();
    const [set] = jsonLd(html);
    expect(set['@type']).toBe('DefinedTermSet');
    expect(set.hasDefinedTerm).toHaveLength(384);
    expect(html).toContain('family=JetBrains+Mono');
    expect(html).toContain('Plus+Jakarta+Sans');
    expect(html).toContain('<h1 id="hero-title">Every data &amp; AI term, shown live.</h1>');
    expect(html).toContain('id="__DATALEXICON__"');
    expect(html).toMatch(/<script type="module" src="\/assets\/app\.js\?v=/);
    expect(html).not.toContain('data-testid="consulting-block"');
    // v2 contract (Batch 1 guardrail): top nav and homepage carry zero sales links; the author byline is plain text.
    const outsideFooter = html.replace(/<footer[\s\S]*?<\/footer>/, '');
    expect(outsideFooter).not.toContain('cal.com/');
    expect(outsideFooter).not.toContain('davekim.dev/work');
    // Public byline is Dave Kim on every surface (header pill, footer badge, meta author, JSON-LD creator).
    expect(outsideFooter).toMatch(/<span class="author-pill">by (<!-- -->)?Dave Kim</);
    expect(html).toContain('<meta name="author" content="Dave Kim">');
    expect(set.creator).toEqual({ '@type': 'Person', name: 'Dave Kim' });
    expect(html).not.toContain('David');
    const footer = html.match(/<footer[\s\S]*?<\/footer>/)![0];
    expect(footer).toMatch(/Built by (<!-- -->)?Dave Kim/);
    expect(footer).toContain('data-testid="footer-badge"');
    expect(footer).toContain('href="https://davekim.dev/work"');
    // Batch 2: the home grid previews ≤ 6 cards per domain (PREVIEW_PER_DOMAIN): 6 × 3 complete domains + 22 across the other 9.
    expect((html.match(/class="term-card"/g) ?? []).length).toBe(72);
  });

  it('/?studio=<slug> server-renders the Studio drawer open', async () => {
    const html = await (await get('/?studio=scd-type-2')).text();
    expect(html).toContain('role="dialog"');
    expect(html).toContain('id="studio-title"');
    expect(html).toContain(`<link rel="canonical" href="${ORIGIN}/terms/scd-type-2">`);
    expect(html).not.toContain('data-testid="consulting-block"');
    expect(await (await get('/?studio=nope')).text()).not.toContain('role="dialog"');
  });

  it('/terms/:slug renders the full term page with DefinedTerm JSON-LD, live demo and end-of-term consulting block', async () => {
    const html = await (await get('/terms/fanout-join')).text();
    const [term] = jsonLd(html);
    expect(term).toMatchObject({ '@type': 'DefinedTerm', name: 'Fanout Join', termCode: 'fanout-join', url: `${ORIGIN}/terms/fanout-join` });
    expect(term.inDefinedTermSet['@type']).toBe('DefinedTermSet');
    expect(html).toContain('What you’re seeing:');
    expect(html).toContain('Common agent anti-patterns');
    const consult = html.indexOf('data-testid="consulting-block"');
    const footer = html.indexOf('<footer');
    expect(consult).toBeGreaterThan(0);
    expect(consult).toBeLessThan(footer);
    const block = html.slice(consult, footer);
    expect(block).toContain('href="https://davekim.dev/work"');
    expect(block).toContain('href="https://cal.com/davekim/ai-readiness-intro-call"');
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

  it('serves the inlined client bundle (503 from the stub, never an empty 200) and misc files', async () => {
    const { IS_STUB } = await import('../src/generated/clientBundle');
    const js = await get('/assets/app.js');
    expect(js.status).toBe(IS_STUB ? 503 : 200);
    expect((await get('/robots.txt')).status).toBe(200);
    expect(await (await get('/sitemap.xml')).text()).toContain(`${ORIGIN}/terms/walk-forward-validation`);
    expect((await get('/nope')).status).toBe(404);
    expect((await get('/api/nope')).status).toBe(404);
    expect((await get('/api/terms.json', { method: 'POST' })).status).toBe(405);
    const pre = await get('/api/terms.json', { method: 'OPTIONS' });
    expect(pre.status).toBe(204);
    expect(pre.headers.get('access-control-allow-origin')).toBe('*');
  });

  it('terms.json paginates and filters by voice; rejects bad limit/offset/voice', async () => {
    const p1 = await (await get('/api/terms.json?limit=10&offset=0')).json();
    const p4 = await (await get('/api/terms.json?limit=10&offset=380')).json();
    expect([p1.count, p1.total, p1.hasMore]).toEqual([10, 384, true]);
    expect([p4.count, p4.hasMore]).toEqual([4, false]);
    expect(new Set([...p1.terms, ...p4.terms].map((t: { slug: string }) => t.slug)).size).toBe(14);
    const v = await (await get('/api/terms.json?voice=rob-hyndman')).json();
    expect(v.terms).toHaveLength(35);
    expect(v.terms.map((t: { slug: string }) => t.slug)).toEqual(expect.arrayContaining(['prediction-interval', 'walk-forward-validation']));
    expect(v.terms[0].voiceLineage.voiceId).toBe('rob-hyndman');
    const qv = await (await get('/api/terms.json?q=forecast&voice=kohavi-pearl')).json();
    expect(qv.terms.every((t: { voiceLineage: { voiceId: string } }) => t.voiceLineage.voiceId === 'kohavi-pearl')).toBe(true);
    for (const bad of ['limit=0', 'limit=201', 'limit=abc', 'offset=-1', 'voice=nobody']) expect((await get(`/api/terms.json?${bad}`)).status, bad).toBe(400);
  });

  it('/domains/:slug server-renders the domain page with a DefinedTermSet of its terms; unknown domains 404', async () => {
    const res = await get('/domains/analytics-engineering');
    expect(res.status).toBe(200);
    expect(res.headers.get('content-type')).toContain('text/html');
    const html = await res.text();
    const [set, crumbs] = jsonLd(html);
    expect(set).toMatchObject({ '@type': 'DefinedTermSet', url: `${ORIGIN}/domains/analytics-engineering`, isPartOf: { '@id': `${ORIGIN}/#lexicon` } });
    expect(set.hasDefinedTerm.map((t: { termCode: string }) => t.termCode)).toEqual(CATALOG.filter((e) => e.domain === 'analytics-engineering').map((e) => e.slug)); // Batch 2: all 32 catalog rows, in order
    expect(crumbs['@type']).toBe('BreadcrumbList');
    expect(html).toContain('<h1 id="domain-title">');
    expect(html).toContain('Tristan Handy / dbt Labs');
    expect((html.match(/class="term-card"/g) ?? []).length).toBe(32);
    expect(html).toContain(`<link rel="canonical" href="${ORIGIN}/domains/analytics-engineering">`);
    expect(html).not.toContain('data-testid="consulting-block"');
    expect((await get('/domains/nope')).status).toBe(404);
    expect((await get('/domains/Data-Engineering')).headers.get('location')).toBe('/domains/data-engineering');
  });

  it('sitemap lists /, all 12 domain pages and every term page', async () => {
    const xml = await (await get('/sitemap.xml')).text();
    const locs = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
    expect(locs).toHaveLength(1 + 12 + 384);
    expect(locs[0]).toBe(`${ORIGIN}/`);
    expect(locs.filter((l) => l.includes('/domains/'))).toHaveLength(12);
    expect(locs).toContain(`${ORIGIN}/terms/fanout-join`);
  });

  it('term pages render the voice lineage and the archetype demo inside the instrument well', async () => {
    const html = await (await get('/terms/scd-type-2')).text();
    expect(html).toContain('Ralph Kimball · Dimensional Modeling');
    expect(html).toContain('class="instrument-well"');
    expect(html).toContain('data-archetype="sql-table-diff"');
    expect(html).toMatch(/class="well-reset[^"]*"/);
    const crumbs = jsonLd(html).find((j) => j['@type'] === 'BreadcrumbList');
    expect(crumbs.itemListElement[1].item).toBe(`${ORIGIN}/domains/data-modeling-architecture`);
  });

  it('redirects www.datalexicon.dev to https://datalexicon.dev and uses production canonicals on workers.dev', async () => {
    const www = await handle(new Request('https://www.datalexicon.dev/terms/table-grain?ref=nav'));
    expect(www.status).toBe(301);
    expect(www.headers.get('Location')).toBe('https://datalexicon.dev/terms/table-grain?ref=nav');
    const previewHtml = await (await handle(new Request('https://datalexicon.davekim.workers.dev/'))).text();
    expect(previewHtml).toContain('href="https://datalexicon.dev/"');
    expect(previewHtml).not.toContain('datalexicon.davekim.workers.dev');
    const robots = await (await handle(new Request('https://datalexicon.davekim.workers.dev/robots.txt'))).text();
    expect(robots).toContain('Sitemap: https://datalexicon.dev/sitemap.xml');
  });

  it('worker default export strips bodies from HEAD and has no named exports (workerd entrypoint rule)', async () => {
    const mod = await import('../src/worker');
    expect(Object.keys(mod)).toEqual(['default']);
    const head = await worker.fetch(new Request(`${ORIGIN}/api/domains.json`, { method: 'HEAD' }));
    expect(head.status).toBe(200);
    expect(await head.text()).toBe('');
  });
});
