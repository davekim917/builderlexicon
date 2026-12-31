// @vitest-environment jsdom
import { readFileSync } from 'node:fs';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { App, type Route } from '../src/app/App';
import { ENTRIES } from '../src/app/catalog';
import { useHearts } from '../src/app/hooks';
import { breakSql } from '../src/components/demos/archetypes/SqlTableDiff';
import { END, PEOPLE, REFILLED, STEPS, askOf, now } from '../src/components/demos/scenes/stampede';
import * as early from '../src/components/demos/scenes/check-early';
import * as inject from '../src/components/demos/scenes/injection';
import * as nplus from '../src/components/demos/scenes/n-plus-one';
import * as pay from '../src/components/demos/scenes/pay-once';
import { leadAt } from '../src/app/leads';
import { BRAND } from '../src/config/brand';
import { DOMAINS } from '../src/data/domains';
import { TERMS, getTerm } from '../src/data/terms';
import { CARD_PHRASES } from '../src/data/cardPhrases';
import { toTermRecord } from '../src/lib/lexicon';
import { TILES } from '../src/data/tiles';
import { sentence, topicTiles } from '../src/lib/termTiles';
import { undash } from '../src/lib/prose';
import { handle } from '../src/router';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const ORIGIN = 'https://builderlexicon.com';
const MODEL_HOST = /"MATCH_MODEL": "([^/"]+)\//.exec(readFileSync('wrangler.jsonc', 'utf8'))![1];

let root: Root | null = null;
let host: HTMLElement | null = null;
async function open(route: Route, url = '/') {
  window.history.replaceState(null, '', url);
  host = document.createElement('div');
  document.body.appendChild(host);
  root = createRoot(host);
  const seed = route.kind === 'term' ? [toTermRecord(getTerm(route.slug)!)] : undefined;
  await act(async () => root!.render(<App route={route} origin={ORIGIN} seed={seed} tiles={route.kind === 'domain' ? topicTiles(route.domain) : undefined} />));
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
    const scrolled = vi.fn();
    Element.prototype.scrollIntoView = function () { scrolled(this.id); };
    await key(field(), 'ArrowDown');
    expect(field().getAttribute('aria-activedescendant')).toBe(options()[0].id);
    expect(scrolled).toHaveBeenLastCalledWith(options()[0].id);
    await key(field(), 'ArrowUp');
    await key(field(), 'ArrowUp');
    expect(field().getAttribute('aria-activedescendant')).toBe(options().at(-1)!.id);
    expect(options().at(-1)!.getAttribute('href')).toBe('/?ask=drift#ask');
    await key(field(), 'Escape');
    expect(options()).toEqual([]);
    // Closing the list drops the choice, so Enter searches for the text again.
    await act(async () => void field().dispatchEvent(new MouseEvent('pointerdown', { bubbles: true })));
    expect(options().length).toBeGreaterThan(0);
    expect(field().getAttribute('aria-activedescendant')).toBeNull();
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

  it('undo adds back what was removed and keeps what another tab saved since', async () => {
    const elsewhere = (slugs: string[]) =>
      act(async () => {
        localStorage.setItem(BRAND.heartsStorageKey, JSON.stringify(slugs));
        window.dispatchEvent(new StorageEvent('storage', { key: BRAND.heartsStorageKey }));
      });
    localStorage.setItem(BRAND.heartsStorageKey, JSON.stringify(['fanout-join', 'data-leakage']));
    await open({ kind: 'saved' });
    await until(() => listed().length === 2);
    await click($$<HTMLButtonElement>('.saved-act button').find((b) => b.textContent === 'Remove all')!);
    await elsewhere(['idempotency']);
    await click($('.toast button'));
    expect([...stored()].sort()).toEqual(['data-leakage', 'fanout-join', 'idempotency']);
    await click($('main li[data-slug="idempotency"] .save'));
    await elsewhere(['idempotency']);
    await click($('.toast button'));
    expect(stored()).toEqual(['idempotency']);
  });

  it('will not copy a prompt while a saved term has failed to load, and can once it has', async () => {
    let down = true;
    vi.stubGlobal('fetch', async (url: string) => (down && url.includes('bloom-filter') ? new Response('', { status: 503 }) : handle(new Request(`${ORIGIN}${url}`))));
    localStorage.setItem(BRAND.heartsStorageKey, JSON.stringify(['bloom-filter-negative-lookup']));
    await open({ kind: 'saved' });
    await until(() => $('.ask-err'));
    const copy = () => $<HTMLButtonElement>('.saved-act button')!;
    expect(copy().disabled).toBe(true);
    down = false;
    await click($('.ask-err button'));
    await until(() => !copy().disabled);
    expect($('.saved-bar pre')!.textContent).toContain('`bloom-filter-negative-lookup`');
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
    expect($$('.topics [aria-current="page"]').map((a) => a.textContent)).toEqual(['Fanout join']);
  });

  it('gives the page back its scrolling when the window grows past the width that has a topics panel', async () => {
    let grow = () => {};
    const wide = { matches: false, addEventListener: (_: string, f: () => void) => void (grow = f), removeEventListener: () => {} };
    vi.stubGlobal('matchMedia', (q: string) => (q.includes('min-width') ? wide : { matches: false }));
    await open({ kind: 'domain', domain: 'data-engineering' });
    await click($('.topics-open'));
    expect(document.documentElement.style.overflow).toBe('hidden');
    wide.matches = true;
    await act(async () => grow());
    expect(document.documentElement.style.overflow).toBe('');
  });

  // Contract change: a topic's page is a grid of drawings and shows all of them. Lists still come 60 at a time.
  it('a topic shows every term at once; a long list shows 60 and adds the rest on request', async () => {
    await open({ kind: 'domain', domain: 'data-engineering' });
    expect(listed()).toHaveLength(76);
    await close();
    await open({ kind: 'letter', letter: 'M' });
    const all = ENTRIES.filter((e) => /^[^a-z]*m/i.test(e.t)).length;
    expect(all).toBeGreaterThan(60);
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

describe('small drawings', () => {
  it('every term has one of its own, made only of the shapes and classes the page styles', () => {
    const all = Object.values(TILES).flatMap((t) => Object.entries(t));
    expect(all.map(([slug]) => slug).sort()).toEqual(ENTRIES.map((e) => e.s).sort());
    expect(new Set(all.map(([, art]) => art)).size).toBe(all.length);
    const shape = /^(?:<(?:path d="[MLHVCSQTAZmlhvcsqtaz0-9 .,-]+"|circle(?: c?[xyr]="[0-9.]+"){3}|rect(?: (?:x|y|width|height|rx)="[0-9.]+"){4,5})(?: class="(?:m|d|f|g|o|k|w|wm)")?\/>)+$/;
    expect(all.filter(([, art]) => !shape.test(art)).map(([slug]) => slug)).toEqual([]);
  });

  it('what people say under a drawing is one of that term’s own search phrases, and no two terms share one', () => {
    for (const t of TERMS) expect(t.triggerPhrases, t.slug).toContain(CARD_PHRASES[t.slug]);
    expect(new Set(Object.values(CARD_PHRASES)).size).toBe(TERMS.length);
  });

  it('no text a reader sees has a thin arrow in it', () => {
    const text = (v: unknown, key = ''): string[] => (typeof v === 'string' ? (key === 'sqlSnippet' ? [] : [v]) : v && typeof v === 'object' ? Object.entries(v).flatMap(([k, x]) => text(x, k)) : []);
    expect(TERMS.filter((t) => text(t).some((s) => /[←-↙⟵-⟿➔-➾]/.test(s))).map((t) => t.slug)).toEqual([]);
  });

  it('a topic’s page shows each with its name and what people say under it', async () => {
    await open({ kind: 'domain', domain: 'systems-design-infra' });
    expect($$('main .tile-art')).toHaveLength(ENTRIES.filter((e) => e.d === 'systems-design-infra').length);
    expect($('li[data-slug="shift-left"] a')!.textContent).toBe('Shift leftWe keep finding bugs right before release');
  });

  it.each([
    ['database spikes when cdn cache expires', 'Database spikes when CDN cache expires'],
    ['our a/b tests and apis fail', 'Our A/B tests and APIs fail'],
    ['i think the llm is wrong', 'I think the LLM is wrong'],
  ])('writes "%s" as a sentence', (typed, shown) => {
    expect(sentence(typed)).toBe(shown);
  });
});

describe('the other story demos', () => {
  const ends = <T,>(steps: readonly { at: number }[], end: number, now: (t: number) => T) => steps.map((_, i) => now((steps[i + 1]?.at ?? end) - 1));

  it('pay once: the retry charges again until the payment has a number', () => {
    const at = ends(pay.STEPS, pay.END, pay.now);
    expect(at.map((n) => n.charges)).toEqual([1, 1, 2, 1]);
    expect(at.map((n) => n.app)).toEqual(['Paid', 'No reply', 'Paid', 'Paid']);
  });

  it('N+1: thirteen trips for twelve names, then two', () => {
    const at = ends(nplus.STEPS, nplus.END, nplus.now);
    expect([at[0].trips, at[2].trips, at[3].trips]).toEqual([1, 13, 2]);
    expect([at[0].named, at[2].named, at[3].named]).toEqual([0, 12, 12]);
  });

  it('prompt injection: the invoices leave once, and never past the lock', () => {
    const at = ends(inject.STEPS, inject.END, inject.now);
    expect(at.map((n) => n.sent)).toEqual([0, 0, 3, 0]);
    expect(at.map((n) => n.lock)).toEqual(['none', 'none', 'none', 'shut']);
    expect(at[3].summary).toBe(true);
  });

  it('shift left: the same mistake costs three steps late and one early', () => {
    const at = ends(early.STEPS, early.END, early.now);
    expect(at.map((n) => n.redone)).toEqual([0, 0, 3, 1]);
    expect(at.map((n) => n.check)).toEqual([2.5, 2.5, 2.5, 0.5]);
    expect(at.map((n) => n.released)).toEqual([true, false, true, true]);
  });
});

describe('the demo of the day', () => {
  it('changes at midnight UTC, takes every demo in turn, and starts over', () => {
    const day = (d: string) => leadAt(Date.parse(d));
    expect(day('2027-01-05T00:00:00Z')).toBe(day('2027-01-05T23:59:59Z'));
    const turn = Array.from({ length: 5 }, (_, i) => day(`2027-01-0${i + 1}T12:00:00Z`));
    expect(new Set(turn).size).toBe(5);
    expect(day('2027-01-06T12:00:00Z')).toBe(turn[0]);
  });

  it('opens the homepage with the demo the server picked, and links to the others', async () => {
    await open({ kind: 'home', lead: 'shift-left' });
    expect($('#lead a')!.getAttribute('href')).toBe('/terms/shift-left');
    expect($('.lead svg[role="img"]')!.getAttribute('aria-label')).toContain('check moved left');
    expect($$('.lead-more a').map((a) => a.textContent)).toEqual(['Cache stampede', 'Prompt injection', 'Idempotency key', 'N+1 queries']);
  });
});

describe('the cache stampede demo', () => {
  it('tells the story its captions tell: idle, empty, everyone at the database, then one request for all', () => {
    const atEndOf = STEPS.map((_, i) => now((STEPS[i + 1]?.at ?? END) - 1));
    expect(atEndOf.map((n) => n.asked)).toEqual([0, 0, 48, 1]);
    expect(atEndOf.map((n) => n.served)).toEqual([48, 48, 0, 48]);
    expect(atEndOf.map((n) => n.copy > 0)).toEqual([true, false, false, true]);
  });

  it('keeps everyone but the first person waiting at the cache until the new copy is there', () => {
    const others = Array.from({ length: PEOPLE - 1 }, (_, i) => askOf(i + 1, REFILLED - 1)?.where);
    expect(others).toEqual(Array(47).fill('at-cache'));
  });

  it('does not play for someone who asked for less motion: a step opens on how it ends', async () => {
    vi.stubGlobal('matchMedia', () => ({ matches: true }));
    await open({ kind: 'term', slug: 'cache-stampede-singleflight' });
    const counts = () => $$('.story-count').map((d) => d.textContent);
    await click($$('.story-steps button')[2]);
    expect(counts()).toEqual(['0 got the page', 'asked 48 times']);
    await click($$('.story-steps button')[3]);
    expect(counts()).toEqual(['48 got the page', 'asked 1 time']);
    expect($('.story-say [data-on]')!.textContent).toContain('Let the first request through');
    expect($('.story-play')!.getAttribute('aria-label')).toBe('Play');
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
