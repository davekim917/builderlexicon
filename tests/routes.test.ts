import { handle } from '../src/router';
import worker from '../src/worker';

const ORIGIN = 'https://datalexicon-preview.example.workers.dev';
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
    ['/api/terms.json?domain=ml-forecasting', 'application/json'],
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

  it('domains.json lists 5 domains with counts', async () => {
    const body = await (await get('/api/domains.json')).json();
    expect(body.count).toBe(5);
    expect(body.domains.map((d: { termCount: number }) => d.termCount)).toEqual([7, 7, 7, 7, 7]);
    expect(body.domains[0]).toMatchObject({ id: 'analytics-engineering', slug: 'analytics-engineering', accent: '#1D4ED8' });
  });

  it('terms.json supports full catalog, ?domain=, ?q= and rejects bad params', async () => {
    const all = await (await get('/api/terms.json')).json();
    expect(all).toMatchObject({ version: '1.0.0', count: 35 });
    expect(all.terms[0].url).toBe(`${ORIGIN}/terms/table-grain`);
    const ml = await (await get('/api/terms.json?domain=ml-forecasting')).json();
    expect(ml.count).toBe(7);
    expect(ml.terms.every((t: { domain: string }) => t.domain === 'ml-forecasting')).toBe(true);
    const q = await (await get('/api/terms.json?q=lookahead')).json();
    expect(q.terms[0].slug).toBe('data-leakage');
    const text = await (await get('/api/terms.json?format=text&domain=data-engineering')).text();
    expect(text.trim().split('\n')).toHaveLength(8);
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

  it('/ renders SSR HTML with a DefinedTermSet of all 35 terms, hydration data, and no consulting block', async () => {
    const res = await get('/');
    expect(res.status).toBe(200);
    expect(res.headers.get('content-type')).toContain('text/html');
    const html = await res.text();
    const [set] = jsonLd(html);
    expect(set['@type']).toBe('DefinedTermSet');
    expect(set.hasDefinedTerm).toHaveLength(35);
    expect(html).toContain('family=JetBrains+Mono');
    expect(html).toContain('Plus+Jakarta+Sans');
    expect(html).toContain('<h1 id="hero-title">Every data &amp; AI term, shown live.</h1>');
    expect(html).toContain('id="__DATALEXICON__"');
    expect(html).toMatch(/<script type="module" src="\/assets\/app\.js\?v=/);
    expect(html).not.toContain('data-testid="consulting-block"');
    // Homepage: no sales CTAs outside the footer — only the header author pill links to davekim.dev/work.
    const outsideFooter = html.replace(/<footer[\s\S]*?<\/footer>/, '');
    expect(outsideFooter).not.toContain('cal.com/');
    expect(outsideFooter.match(/davekim\.dev\/work/g) ?? []).toHaveLength(1);
    expect(outsideFooter).toMatch(/class="author-pill[^"]*"[^>]*>by (<!-- -->)?David Kim</);
    expect((html.match(/class="term-card"/g) ?? []).length).toBe(35);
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

  it('worker default export strips bodies from HEAD and has no named exports (workerd entrypoint rule)', async () => {
    const mod = await import('../src/worker');
    expect(Object.keys(mod)).toEqual(['default']);
    const head = await worker.fetch(new Request(`${ORIGIN}/api/domains.json`, { method: 'HEAD' }));
    expect(head.status).toBe(200);
    expect(await head.text()).toBe('');
  });
});
