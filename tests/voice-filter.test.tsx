// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { DOMAIN_IDS } from '../src/data/domains';
import { VOICE_IDS } from '../src/data/voices';
import { TERMS } from '../src/data/terms';
import { MATRIX } from '../src/app/catalog';
import { BRAND } from '../src/config/brand';
import { App } from '../src/app/App';
import { applyDomainChange, buildVoiceMatrix, countFor, filterQuery, normalizeFilters, type DomainChoice, type VoiceChoice } from '../src/lib/voiceFilter';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

/** jsdom has no matchMedia; `mobile` decides what (max-width: 767px) reports. */
function stubMatchMedia(mobile: boolean) {
  window.matchMedia = ((query: string) => ({
    matches: query.includes('max-width: 767px') ? mobile : false,
    media: query,
    onchange: null,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
    addListener: () => undefined,
    removeListener: () => undefined,
    dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia;
}

let root: Root | null = null;
let host: HTMLElement | null = null;
async function render(node: React.ReactNode) {
  host = document.createElement('div');
  document.body.appendChild(host);
  root = createRoot(host);
  await act(async () => root!.render(node));
  return host;
}
afterEach(async () => {
  if (root) await act(async () => root!.unmount());
  host?.remove();
  root = null;
  host = null;
  document.body.innerHTML = '';
  window.history.replaceState(null, '', '/');
});

const click = (el: Element | null) =>
  act(async () => {
    if (!el) throw new Error('element not found');
    (el as HTMLElement).click();
  });
const $ = (sel: string) => document.querySelector<HTMLElement>(sel);
const $$ = (sel: string) => Array.from(document.querySelectorAll<HTMLElement>(sel));

describe('Domain × Voice rules (v3 spec §1.4) — pure model', () => {
  const globalMatrix = buildVoiceMatrix(TERMS.map((t) => ({ d: t.domain, v: t.voiceLineage.voiceId })));

  it('the browser matrix (compact index) equals the server catalog counts', () => {
    for (const d of ['all', ...DOMAIN_IDS] as DomainChoice[]) for (const v of ['all', ...VOICE_IDS] as VoiceChoice[]) expect(countFor(MATRIX, d, v), `${d}×${v}`).toBe(countFor(globalMatrix, d, v));
  });

  it('no Domain × Voice transition can land on 0 results (all 13 × 16 starting states, every topic)', () => {
    const domains = ['all', ...DOMAIN_IDS] as DomainChoice[];
    const voices = ['all', ...VOICE_IDS] as VoiceChoice[];
    for (const d of domains)
      for (const v of voices) {
        const start = normalizeFilters(MATRIX, d, v);
        for (const nd of domains) {
          const next = applyDomainChange(MATRIX, start, nd);
          expect(countFor(MATRIX, next.domain, next.voice), `${d}/${v} → topic ${nd}`).toBeGreaterThan(0);
        }
      }
  });

  it('a new domain keeps an intersecting voice and resets a non-intersecting one (newer intent wins)', () => {
    expect(applyDomainChange(MATRIX, { domain: 'all', voice: 'joe-reis' }, 'data-governance-contracts-quality')).toEqual({ domain: 'data-governance-contracts-quality', voice: 'joe-reis', voiceReset: false });
    expect(applyDomainChange(MATRIX, { domain: 'all', voice: 'chad-sanderson' }, 'forecasting-time-series')).toEqual({ domain: 'forecasting-time-series', voice: 'all', voiceReset: true });
    expect(applyDomainChange(MATRIX, { domain: 'forecasting-time-series', voice: 'rob-hyndman' }, 'all')).toEqual({ domain: 'all', voice: 'rob-hyndman', voiceReset: false });
  });

  it('URL params: unknown values drop, a 0-result pair drops the voice, the domain is omitted on domain pages', () => {
    expect(normalizeFilters(MATRIX, 'nope', 'nobody')).toEqual({ domain: 'all', voice: 'all' });
    expect(normalizeFilters(MATRIX, 'forecasting-time-series', 'chad-sanderson')).toEqual({ domain: 'forecasting-time-series', voice: 'all' });
    expect(normalizeFilters(MATRIX, null, 'chad-sanderson', 'data-governance-contracts-quality')).toEqual({ domain: 'data-governance-contracts-quality', voice: 'chad-sanderson' });
    expect(filterQuery({ domain: 'data-engineering', voice: 'joe-reis' })).toBe('?domain=data-engineering&voice=joe-reis');
    expect(filterQuery({ domain: 'data-engineering', voice: 'joe-reis' }, false)).toBe('?voice=joe-reis');
    expect(filterQuery({ domain: 'saved', voice: 'all' })).toBe('');
  });
});

describe('catalog integration (App home route)', () => {
  beforeEach(() => stubMatchMedia(false));
  const cards = () => $$('.term-card').length;
  const topic = (label: string) => $$('.topic-link').find((p) => p.textContent!.startsWith(label))!;
  const titles = () => $$('.card-title').map((t) => t.textContent!);

  it('renders 36 cards, "Show more terms" adds 36, and any filter change resets to page 1', async () => {
    await render(<App route={{ kind: 'home' }} origin="https://builderlexicon.com" />);
    expect(cards()).toBe(36);
    expect($('[data-testid="showing-count"]')!.textContent).toBe('Showing 36');
    await click($$('.show-more button').find((b) => b.textContent!.startsWith('Show more terms'))!);
    expect(cards()).toBe(72);
    expect($('[data-testid="showing-count"]')!.textContent).toBe('Showing 72');
    await click(topic('ML & DL'));
    expect(cards()).toBe(36); // v3 PR 4: 75 ML & DL terms → first 36-card page (reset from 72)
    expect($('[data-testid="showing-count"]')!.textContent).toBe('Showing 36');
    await click(topic('All'));
    expect(cards()).toBe(36);
  });

  it('lists cards A to Z with digits last, and a letter shows only its terms until another topic is picked', async () => {
    await render(<App route={{ kind: 'home' }} origin="https://builderlexicon.com" />);
    expect(titles()[0]).toBe('A/A Testing & Randomization Audit');
    expect(titles().slice(1, 4)).toEqual(['A/B Test (Randomized Controlled Experiment)', 'ABC–XYZ SKU Inventory Classification', 'Accessibility in Motion (Vestibular Triggers & Reduced-Motion)']);
    const words = titles().map((t) => t.toLowerCase());
    expect(words).toEqual([...words].sort());
    const letters = $$('.letter').map((b) => b.textContent);
    expect([letters[0], letters[1], letters.at(-1)]).toEqual(['All', 'A', '#']);
    await click($$('.letter').find((b) => b.textContent === 'F')!);
    expect(titles().length).toBeGreaterThan(1);
    expect(titles().filter((t) => !/^f/i.test(t))).toEqual([]);
    await click(topic('Forecasting'));
    expect($('.letter-bar')).toBeNull();
    expect(titles()[0]).toMatch(/^A/);
  });

  it('offers no letter bar for saved terms, where removing a heart could strand the chosen letter', async () => {
    window.localStorage.setItem(BRAND.heartsStorageKey, JSON.stringify(TERMS.slice(0, 40).map((t) => t.slug)));
    onTestFinished(() => window.localStorage.removeItem(BRAND.heartsStorageKey));
    await render(<App route={{ kind: 'home' }} origin="https://builderlexicon.com" />);
    expect($('.letter-bar')).not.toBeNull();
    await click(topic('Saved'));
    expect($('[data-testid="result-bar"]')!.textContent).toContain('40 terms');
    expect($('.letter-bar')).toBeNull();
  });

  it('keeps search results in relevance order, without the letter bar', async () => {
    window.history.replaceState(null, '', '/?q=fanout');
    await render(<App route={{ kind: 'home' }} origin="https://builderlexicon.com" />);
    expect($('.letter-bar')).toBeNull();
    expect($$('.term-card')[0].dataset.slug).toBe('fanout-join');
    expect(titles()).not.toEqual([...titles()].sort((a, b) => a.localeCompare(b)));
  });

  it('hides the top-level voice picker in default domain browse, and shows a dismissible Source chip for legacy ?voice= deep links', async () => {
    await render(<App route={{ kind: 'home' }} origin="https://builderlexicon.com" />);
    expect($('.vf-trigger')).toBeNull();
    expect($('.card-voice')).toBeNull();

    if (root) await act(async () => root!.unmount());
    host?.remove();
    root = null;
    host = null;

    await render(<App route={{ kind: 'home', voice: 'chad-sanderson' }} origin="https://builderlexicon.com" />);
    expect($('.active-source-chip')!.textContent).toContain('Chad Sanderson');
    await click(topic('Governance'));
    expect($('.active-source-chip')!.textContent).toContain('Chad Sanderson'); // intersects → kept
    expect(window.location.search).toBe('?domain=data-governance-contracts-quality&voice=chad-sanderson');
    await click(topic('Forecasting'));
    expect($('.active-source-chip')).toBeNull(); // non-intersecting voice auto-cleared
    expect(cards()).toBe(36);
    expect(window.location.search).toBe('?domain=forecasting-time-series');
  });

  it('on load, drops invalid or 0-result filter params from the address bar and keeps unrelated params', async () => {
    window.history.replaceState(null, '', '/?domain=forecasting-time-series&voice=chad-sanderson&utm_source=x');
    // The router already normalized the pair (voice dropped) into the SSR props.
    await render(<App route={{ kind: 'home', domain: 'forecasting-time-series' }} origin="https://builderlexicon.com" />);
    expect(window.location.search).toBe('?domain=forecasting-time-series&utm_source=x');
  });

  it('shows "Reset filters" when >= 2 filters are active and clears domain, source chip, and search', async () => {
    await render(<App route={{ kind: 'home', domain: 'data-engineering', voice: 'joe-reis' }} origin="https://builderlexicon.com" />);
    expect($('.reset-filters')).not.toBeNull();
    await click($('.reset-filters'));
    expect($('.reset-filters')).toBeNull();
    expect($('.active-source-chip')).toBeNull();
    expect(topic('All').getAttribute('aria-current')).toBe('true');
    expect(cards()).toBe(36);
    expect(window.location.search).toBe('');
  });
});
