// @vitest-environment jsdom
import { readFileSync } from 'node:fs';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { App, type Route } from '../src/app/App';
import { ENTRIES } from '../src/app/catalog';
import { useHearts } from '../src/app/hooks';
import { breakSql } from '../src/components/demos/archetypes/SqlTableDiff';
import { END, STAGE, layout, place, readout, slots } from '../src/components/demos/scenes/stampede';
import { BRAND } from '../src/config/brand';
import { DOMAINS } from '../src/data/domains';
import { TERMS, getTerm } from '../src/data/terms';
import { cardData } from '../src/lib/cards';
import { toTermRecord } from '../src/lib/lexicon';
import { TERM_TILES } from '../src/lib/tiles';
import { undash } from '../src/lib/prose';
import { handle } from '../src/router';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const ORIGIN = 'https://builderlexicon.com';
const MODEL_HOST = /"MATCH_MODEL": "([^/"]+)\//.exec(readFileSync('wrangler.jsonc', 'utf8'))![1];

let root: Root | null = null;
let host: HTMLElement | null = null;
async function open(route: Route, url = '/', says?: Record<string, string>) {
  window.history.replaceState(null, '', url);
  host = document.createElement('div');
  document.body.appendChild(host);
  root = createRoot(host);
  const seed = route.kind === 'term' ? [toTermRecord(getTerm(route.slug)!)] : undefined;
  await act(async () => root!.render(<App route={route} origin={ORIGIN} seed={seed} says={says} />));
}
async function close() {
  if (root) await act(async () => root!.unmount());
  host?.remove();
  root = null;
  host = null;
}
const $ = <T extends HTMLElement>(s: string) => document.querySelector<T>(s);
const $$ = <T extends HTMLElement>(s: string) => [...document.querySelectorAll<T>(s)];
const click = (el: HTMLElement | null) => act(async () => el!.click());
const type = (el: HTMLInputElement | HTMLTextAreaElement, value: string) =>
  act(async () => {
    Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el), 'value')!.set!.call(el, value);
    el.dispatchEvent(new Event('input', { bubbles: true }));
  });
const key = (el: HTMLElement, k: string, init: KeyboardEventInit = {}) => act(async () => void el.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true, ...init })));
async function until(ok: () => unknown) {
  for (let i = 0; i < 40 && !ok(); i++) await act(async () => void (await new Promise((r) => setTimeout(r, 5))));
  expect(ok()).toBeTruthy();
}
const listed = () => $$('main li[data-slug]').map((c) => c.dataset.slug!);

beforeEach(() => {
  vi.stubGlobal('fetch', (input: string, init?: RequestInit) => handle(new Request(`${ORIGIN}${input}`, init)));
});
afterEach(async () => {
  await close();
  localStorage.clear();
  sessionStorage.clear();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('the plain-words box', () => {
  const picked = { request: 'x', recommendedTerms: [{ slug: 'fanout-join', term: 'Fanout Join', domain: 'analytics-engineering', antiPatternsToAvoid: [], why: 'Orders repeat once per item.' }], reframedPromptScaffold: 'p', matchedBy: 'model' };
  const example = () => $<HTMLButtonElement>('.ask-act p button');

  it('sends the text once, shows why each term fits, and says how the answer was found even when it is empty', async () => {
    const answers = [picked, { ...picked, matchedBy: 'keywords', fallback: 'visitor_limit', recommendedTerms: [] }];
    const sent: Array<[string, unknown]> = [];
    vi.stubGlobal('fetch', async (url: string, init?: RequestInit) => {
      if (url !== '/api/match.json') return handle(new Request(`${ORIGIN}${url}`, init));
      sent.push([url, JSON.parse(init!.body as string)]);
      return Response.json(answers.shift());
    });
    await open({ kind: 'home' });
    await click(example());
    await until(() => $('.answer li'));
    expect($('.answer')!.textContent).toContain('Orders repeat once per item.');
    expect($('.answer')!.textContent).toContain('An AI model picked these');
    expect($<HTMLAnchorElement>('.answer h3 a')!.getAttribute('href')).toBe('/terms/fanout-join');
    expect(sent).toEqual([['/api/match.json', { request: example()!.textContent, sentTo: MODEL_HOST }]]);
    await click(example());
    await until(() => $('.answer h2')?.textContent === 'No term clearly fits');
    expect($('.answer')!.textContent).toContain('reached its AI matching limit');
    expect($('.answer a[href="#connect"]')).not.toBeNull();
  });

  it('names the company that may get the text, the same one the page sends to and the model runs on', async () => {
    await open({ kind: 'home' });
    const company = { openai: 'OpenAI', '@cf': 'Cloudflare' }[MODEL_HOST];
    expect(document.getElementById($('#ask-text')!.getAttribute('aria-describedby')!)!.textContent).toContain(`We may send your text to ${company}`);
  });

  it('shows only the latest answer when replies arrive out of order', async () => {
    const replies: Array<(r: Response) => void> = [];
    vi.stubGlobal('fetch', (url: string) => (url === '/api/match.json' ? new Promise<Response>((r) => replies.push(r)) : Promise.reject(new Error('offline'))));
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    await open({ kind: 'home' });
    await click(example());
    await act(async () => $<HTMLFormElement>('.ask')!.requestSubmit());
    const named = (term: string) => Response.json({ ...picked, recommendedTerms: [{ ...picked.recommendedTerms[0], term }] });
    await act(async () => replies.at(-1)!(named('Newer')));
    await act(async () => replies[0](named('Older')));
    await until(() => $('.answer h3'));
    expect($('.answer h3')!.textContent).toBe('Newer');
  });

  it('does not send while a word is still being composed, nor text too short to mean anything', async () => {
    const calls = vi.fn();
    vi.stubGlobal('fetch', async (url: string) => (url === '/api/match.json' && calls(), Response.json({ cards: {} })));
    await open({ kind: 'home' });
    const box = $<HTMLTextAreaElement>('#ask-text')!;
    await type(box, 'revenue doubled');
    await key(box, 'Enter', { isComposing: true });
    await type(box, 'hm');
    await key(box, 'Enter');
    expect(calls).not.toHaveBeenCalled();
    expect($('.ask-err')!.textContent).toContain('Describe what you are building');
  });

  it('fills in text carried over from search without sending it', async () => {
    const calls = vi.fn();
    vi.stubGlobal('fetch', async (url: string) => (url === '/api/match.json' && calls(), Response.json({ cards: {} })));
    await open({ kind: 'home' }, '/?ask=numbers%20too%20high');
    expect($<HTMLTextAreaElement>('#ask-text')!.value).toBe('numbers too high');
    expect(calls).not.toHaveBeenCalled();
  });
});

describe('agent setup', () => {
  it('starts on Claude Code and switches agents by keyboard', async () => {
    await open({ kind: 'home' });
    const command = () => $('.cmd code')!.textContent;
    expect(command()).toBe(`claude mcp add --transport http builderlexicon ${ORIGIN}/mcp`);
    const tabs = $$<HTMLButtonElement>('.connect [role="tab"]');
    expect(tabs.map((t) => t.tabIndex)).toEqual([0, -1, -1, -1]);
    await key(tabs[0], 'ArrowRight');
    expect(document.activeElement).toBe(tabs[1]);
    expect(command()).toBe(`codex mcp add builderlexicon --url ${ORIGIN}/mcp`);
    await key(tabs[1], 'ArrowLeft');
    await key(tabs[0], 'ArrowLeft');
    expect(command()).toBe(`${ORIGIN}/mcp`);
  });
});

describe('search in the header', () => {
  const field = () => $<HTMLInputElement>('.find input')!;
  const options = () => $$<HTMLAnchorElement>('.find-list [role="option"]');

  it('finds a name however it is spaced or misspelled', async () => {
    await open({ kind: 'saved' });
    for (const q of ['fanout', 'fan out join', 'fanuot']) {
      await type(field(), q);
      expect(options()[0].getAttribute('href'), q).toBe('/terms/fanout-join');
    }
    await type(field(), 'fan out');
    expect(options().slice(0, 7).map((a) => a.getAttribute('href'))).toContain('/terms/fanout-join');
  });

  it('is on every page, opens with "/" and moves through the list by keyboard', async () => {
    for (const route of [{ kind: 'home' }, { kind: 'term', slug: 'fanout-join' }, { kind: 'domain', domain: 'data-engineering' }, { kind: 'letter', letter: 'C' }] as Route[]) {
      await open(route);
      expect(field(), route.kind).not.toBeNull();
      await close();
    }
    await open({ kind: 'saved' });
    await key(document.body, '/');
    expect(document.activeElement).toBe(field());
    await type(field(), 'drift');
    await key(field(), 'ArrowDown');
    expect(field().getAttribute('aria-activedescendant')).toBe(options()[0].id);
    await key(field(), 'ArrowUp');
    await key(field(), 'ArrowUp');
    expect(field().getAttribute('aria-activedescendant')).toBe(options().at(-1)!.id);
    expect(options().at(-1)!.getAttribute('href')).toBe('/?ask=drift#ask');
    await key(field(), 'Escape');
    expect(options()).toEqual([]);
  });

  it('the results page reads ?q=, keeps relevance order, and hands a miss to the plain-words box', async () => {
    await open({ kind: 'search' }, '/?q=fanout');
    expect(listed()[0]).toBe('fanout-join');
    expect(field().value).toBe('fanout');
    expect($('h1')!.textContent).toMatch(/^\d+ terms for “fanout”$/);
    await close();
    await open({ kind: 'search' }, '/?q=qqzzxx');
    expect(listed()).toEqual([]);
    expect($('h1')!.textContent).toBe('No term matches “qqzzxx”');
    expect($('main a[href="/?ask=qqzzxx#ask"]')).not.toBeNull();
  });
});

describe('saved terms', () => {
  const stored = () => JSON.parse(localStorage.getItem(BRAND.heartsStorageKey) ?? '[]');

  it('saving from a list counts it in the header and says where it went', async () => {
    await open({ kind: 'domain', domain: 'analytics-engineering' });
    expect($('.nav-saved')!.textContent).toBe('Saved');
    await click($('main li[data-slug] .save'));
    expect(stored()).toEqual([listed()[0]]);
    expect($('.nav-saved')!.textContent).toBe('Saved1');
    expect($<HTMLAnchorElement>('.toast a')!.getAttribute('href')).toBe('/saved');
  });

  it('the saved page lists them newest first, builds one prompt from all of them, and can undo a removal', async () => {
    localStorage.setItem(BRAND.heartsStorageKey, JSON.stringify(['idempotency', 'fanout-join']));
    await open({ kind: 'saved' });
    await until(() => listed().length === 2);
    expect(listed()).toEqual(['fanout-join', 'idempotency']);
    await until(() => $('.saved-bar pre')!.textContent!.includes('`idempotency`'));
    expect($('.saved-bar pre')!.textContent).toContain('`fanout-join`');
    await click($('main li[data-slug] .save'));
    expect(listed()).toEqual(['idempotency']);
    await click($('.toast button'));
    expect([...listed()].sort()).toEqual(['fanout-join', 'idempotency']);
    await click($$<HTMLButtonElement>('.saved-act button').find((b) => b.textContent === 'Remove all')!);
    expect(stored()).toEqual([]);
    expect($('.empty')!.textContent).toContain('Nothing saved yet');
    await click($('.toast button'));
    expect(listed()).toHaveLength(2);
  });

  it('keeps a saved term after it is merged into another entry or renamed, without listing the target twice', async () => {
    localStorage.setItem(BRAND.heartsStorageKey, JSON.stringify(['dual-write-inconsistency', 'optical-label-typography-lock', 'kinetic-ontology-action-writeback', 'ontology-action-types-writeback', 'not-a-term']));
    const Saved = () => <output>{useHearts().join(' ')}</output>;
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);
    await act(async () => root!.render(<Saved />));
    await act(async () => void window.dispatchEvent(new StorageEvent('storage', { key: BRAND.heartsStorageKey })));
    expect(host.textContent).toBe('outbox-pattern product-label-compositing ontology-action-types-writeback');
  });
});

describe('topics', () => {
  it('lists every topic exactly once under its discipline, and unfolds the terms beside the one being read', async () => {
    await open({ kind: 'term', slug: 'fanout-join' });
    expect($$('.topics section > h2').map((h) => h.textContent)).toEqual(['AI, Agents & ML', 'Software, Systems & Security', 'Product & Design', 'Data & Analytics', 'Finance & Quant']);
    expect($$<HTMLAnchorElement>('.topics a[title]').map((a) => a.getAttribute('href')!.replace('/domains/', '')).sort()).toEqual(DOMAINS.map((d) => d.id).sort());
    expect($$('.kin a')).toHaveLength(ENTRIES.filter((e) => e.d === 'analytics-engineering').length);
    expect($$('.topics [aria-current="page"]').map((a) => a.textContent)).toEqual(['Fanout Join']);
  });

  it('a long topic shows 60 terms and adds the rest on request', async () => {
    await open({ kind: 'domain', domain: 'data-engineering' });
    const all = TERMS.filter((t) => t.domain === 'data-engineering').length;
    expect(listed()).toHaveLength(60);
    await click($('.more'));
    expect(listed()).toHaveLength(all);
    expect($('.more')).toBeNull();
  });
});

describe('a term', () => {
  it('says where it comes from without naming a practitioner tag', async () => {
    await open({ kind: 'term', slug: 'null-propagation-three-valued' });
    expect($('.lineage-section')!.textContent).toMatch(/^Where it comes fromRelational theory gave SQL a third truth value/);
    expect(document.body.textContent).not.toContain('Tristan Handy');
  });
});

describe('card drawings', () => {
  it('every term has a phrase of its own and one or two finished results, the failure before its fix', () => {
    for (const t of TERMS) {
      const c = cardData(t);
      expect(t.triggerPhrases, t.slug).toContain(c.say);
      expect(c.s.length, t.slug).toBeGreaterThan(0);
      expect(c.s.length, t.slug).toBeLessThanOrEqual(2);
      expect(JSON.stringify(c), t.slug).not.toMatch(/NaN|undefined|Infinity/);
    }
    // This demo's second state also fails; the card has to skip ahead to the one that works.
    expect(cardData(getTerm('scd-type-2')!).s.map((s) => [s.v, s.t])).toEqual([['$2,000', 'bad'], ['$1,000', 'ok']]);
  });
});

describe('small drawings', () => {
  it('a drawn topic shows one for every term, each different, with what people say under it', async () => {
    const slugs = ENTRIES.filter((e) => e.d === 'systems-design-infra').map((e) => e.s);
    expect(Object.keys(TERM_TILES).sort()).toEqual([...slugs].sort());
    expect(new Set(Object.values(TERM_TILES)).size).toBe(slugs.length);
    await open({ kind: 'domain', domain: 'systems-design-infra' }, '/', { 'cache-stampede-singleflight': 'database spikes when cdn cache expires' });
    expect($$('main .tile-art')).toHaveLength(slugs.length);
    expect($('li[data-slug="cache-stampede-singleflight"] a span')!.textContent).toBe('Database spikes when CDN cache expires');
  });
});

describe('the cache stampede demo', () => {
  it('sends the database exactly as many queries as the entry says, and serves everyone only when protected', () => {
    const demo = getTerm('cache-stampede-singleflight')!.demoConfig;
    if (demo.archetype !== 'dag-pipeline-flow') throw new Error('the entry changed its demo');
    const says = demo.scenarios.map((s) => Number.parseInt(s.summaryMetric.value.replace(',', ''), 10));
    expect(says).toEqual([5000, 40, 1]);
    const end = (['none', 'server', 'lease'] as const).map((m) => readout(m, END));
    expect(end.map((r) => r.queries)).toEqual(says);
    expect(end.map((r) => r.served)).toEqual([0, 5000, 5000]);
    expect(end.map((r) => r.cache)).toEqual(['expired', 'fresh', 'fresh']);
  });

  it('draws every one of the 5,000 requests, inside the stage', () => {
    const l = layout(560);
    const out: string[] = [];
    let drawn = 0;
    place('none', END, l, (p) => {
      drawn++;
      if (!(p.x >= 0 && p.x <= l.w && p.y > 0 && p.y < STAGE.pool)) out.push(`${p.x},${p.y}`);
    });
    expect(out).toEqual([]);
    expect(drawn + slots('none', END).filter(Boolean).length).toBe(5000);
  });

  it('does not play for someone who asked for less motion: each choice shows its result straight away', async () => {
    vi.stubGlobal('matchMedia', () => ({ matches: true }));
    await open({ kind: 'term', slug: 'cache-stampede-singleflight' });
    const read = () => $$('.scene-read dd').map((d) => d.textContent);
    expect(read()).toEqual(['5,000', '0 of 5,000']);
    await click($$('.scene-modes button')[2]);
    expect(read()).toEqual(['1', '5,000 of 5,000']);
    expect($('.scene-play')!.getAttribute('aria-label')).toBe('Play again');
  });
});

describe('text on the page', () => {
  it('breaks one long line of SQL at its own clauses, never inside parentheses', () => {
    expect(breakSql('SELECT o.id, (SELECT MAX(x) FROM y WHERE z) FROM orders o LEFT JOIN items i USING (id) WHERE o.ok; -- total = 3')).toBe(
      'SELECT o.id, (SELECT MAX(x) FROM y WHERE z)\nFROM orders o\nLEFT JOIN items i USING (id)\nWHERE o.ok;\n-- total = 3',
    );
    expect(breakSql('SELECT 1 FROM t')).toBe('SELECT 1 FROM t');
  });

  it('turns dashes into plain punctuation', () => {
    expect(undash('One row — decide it first')).toBe('One row: decide it first');
    expect(undash('Rows — all of them — repeat')).toBe('Rows, all of them, repeat');
    expect(undash('Ratio 1:2 — wrong')).toBe('Ratio 1:2 — wrong'.replace(' — ', ', '));
  });
});
