// @vitest-environment jsdom
import { act, useState } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { DOMAIN_IDS } from '../src/data/domains';
import { VOICE_IDS } from '../src/data/voices';
import { TERMS } from '../src/data/terms';
import { MATRIX } from '../src/app/catalog';
import { App } from '../src/app/App';
import { TermDetail } from '../src/app/components/TermDetail';
import { VoiceFilter } from '../src/app/components/VoiceFilter';
import { applyDomainChange, applyVoicePick, buildVoiceMatrix, countFor, filterQuery, normalizeFilters, voiceMenu, type DomainChoice, type VoiceChoice } from '../src/lib/voiceFilter';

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

const key = (k: string, target: Element = document.activeElement!) =>
  act(async () => {
    target.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true }));
  });
const click = (el: Element | null) =>
  act(async () => {
    if (!el) throw new Error('element not found');
    (el as HTMLElement).click();
  });
const focusedVoice = () => (document.activeElement as HTMLElement | null)?.dataset.voice;
const $ = (sel: string) => document.querySelector<HTMLElement>(sel);
const $$ = (sel: string) => Array.from(document.querySelectorAll<HTMLElement>(sel));

describe('Domain × Voice rules (v3 spec §1.4) — pure model', () => {
  const globalMatrix = buildVoiceMatrix(TERMS.map((t) => ({ d: t.domain, v: t.voiceLineage.voiceId })));

  it('the browser matrix (compact index) equals the server catalog counts', () => {
    for (const d of ['all', ...DOMAIN_IDS] as DomainChoice[]) for (const v of ['all', ...VOICE_IDS] as VoiceChoice[]) expect(countFor(MATRIX, d, v), `${d}×${v}`).toBe(countFor(globalMatrix, d, v));
  });

  it('no Domain × Voice transition can land on 0 results (all 13 × 16 starting states, every pill and every voice)', () => {
    const domains = ['all', ...DOMAIN_IDS] as DomainChoice[];
    const voices = ['all', ...VOICE_IDS] as VoiceChoice[];
    for (const d of domains)
      for (const v of voices) {
        const start = normalizeFilters(MATRIX, d, v);
        for (const nd of domains) {
          const next = applyDomainChange(MATRIX, start, nd);
          expect(countFor(MATRIX, next.domain, next.voice), `${d}/${v} → pill ${nd}`).toBeGreaterThan(0);
        }
        for (const nv of voices) {
          const next = applyVoicePick(MATRIX, start, nv);
          expect(countFor(MATRIX, next.domain, next.voice), `${d}/${v} → voice ${nv}`).toBeGreaterThan(0);
        }
      }
  });

  it('a new domain keeps an intersecting voice and resets a non-intersecting one (newer intent wins)', () => {
    expect(applyDomainChange(MATRIX, { domain: 'all', voice: 'joe-reis' }, 'data-governance-contracts-quality')).toEqual({ domain: 'data-governance-contracts-quality', voice: 'joe-reis', voiceReset: false });
    expect(applyDomainChange(MATRIX, { domain: 'all', voice: 'chad-sanderson' }, 'forecasting-time-series')).toEqual({ domain: 'forecasting-time-series', voice: 'all', voiceReset: true });
    expect(applyDomainChange(MATRIX, { domain: 'forecasting-time-series', voice: 'rob-hyndman' }, 'all')).toEqual({ domain: 'all', voice: 'rob-hyndman', voiceReset: false });
  });

  it('picking a voice outside the active domain switches to All domains with the 1-line notice', () => {
    expect(applyVoicePick(MATRIX, { domain: 'data-engineering', voice: 'all' }, 'joe-reis')).toEqual({ domain: 'data-engineering', voice: 'joe-reis', notice: null });
    expect(applyVoicePick(MATRIX, { domain: 'data-engineering', voice: 'all' }, 'rob-hyndman')).toEqual({
      domain: 'all',
      voice: 'rob-hyndman',
      notice: 'Showing all 67 Rob Hyndman terms across all domains',
    });
  });

  it('menus: All domains lists 16 groups / 24 voices with global counts; a domain pins only its voices with intersection counts', () => {
    const all = voiceMenu(MATRIX, 'all');
    // Contract change (v3 PR 2): Domains 1–3 add 129 terms (Joe Reis +45, Kleppmann +21, Kimball · Inmon · Linstedt +15, Tristan Handy +48).
    // Contract change (v3 PR 3): Domains 4–6 add 94 terms (Joe Reis +18, Kleppmann +1, Chad Sanderson +9, Kohavi · Pearl +38, Rob Hyndman +28).
    // Contract change (v3 PR 4): Domains 7–9 add 139 terms; Tristan Handy +1 (semantic-layer-grounded-text-to-sql in AI Engineering).
    // Contract change (PR A): +product-management domain (18 terms, 2 voices): Chad Sanderson +1 (data-product-management).
    // Contract change (PR B): frontend, backend, systems add 54 terms under seven new voices plus Martin Kleppmann (+6).
    expect(all.allCount).toBe(897);
    expect(all.primary.map((g) => g.domain)).toEqual(DOMAIN_IDS);
    expect(all.primary.flatMap((g) => g.options.map((o) => [o.voice.id, o.count])).slice(0, 4)).toEqual([
      ['joe-reis', 109],
      ['martin-kleppmann', 45],
      ['kimball-inmon-linstedt', 35],
      ['tristan-handy-dbt', 83],
    ]);
    expect(all.primary.flatMap((g) => g.options)).toHaveLength(24);
    expect(all.other).toEqual([]);

    const de = voiceMenu(MATRIX, 'data-engineering');
    expect(de.allCount).toBe(80);
    expect(de.primary).toHaveLength(1);
    expect(de.primary[0].label).toBe('Voices in Data Engineering');
    expect(de.primary[0].options.map((o) => [o.voice.id, o.count, o.switchesDomain])).toEqual([
      ['joe-reis', 48, false],
      ['martin-kleppmann', 32, false],
    ]);
    const other = de.other.flatMap((g) => g.options);
    expect(other).toHaveLength(22); // 24 voices minus the 2 pinned in Data Engineering
    expect(other.every((o) => o.switchesDomain)).toBe(true);
    expect(other.find((o) => o.voice.id === 'rob-hyndman')!.count).toBe(67); // global count in the secondary section

    // A pinned domain lists its home voices first, then guest voices with terms there.
    const pm = voiceMenu(MATRIX, 'product-management');
    expect(pm.primary[0].options.map((o) => [o.voice.id, o.count])).toEqual([
      ['rachitsky-saarinen', 9],
      ['torres-singer', 6],
      ['chad-sanderson', 1],
      ['brian-balfour-reforge', 2],
    ]);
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

describe('<VoiceFilter> desktop popover: keyboard & selection', () => {
  beforeEach(() => stubMatchMedia(false));

  function Harness({ domain = 'all' as DomainChoice, initial = 'all' as VoiceChoice, onPick = (_v: VoiceChoice, _s: boolean) => undefined }) {
    const [voice, setVoice] = useState<VoiceChoice>(initial);
    return (
      <VoiceFilter
        matrix={MATRIX}
        domain={domain}
        voice={voice}
        onPick={(v, s) => {
          onPick(v, s);
          setVoice(v);
        }}
      />
    );
  }

  it('trigger reads "All voices" + total; ArrowDown opens in 0ms and focuses the active option', async () => {
    await render(<Harness />);
    const trigger = $('.vf-trigger')!;
    expect(trigger.textContent).toBe('All voices') /* polish: unfiltered trigger no longer quotes the catalog total */;
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    trigger.focus();
    await key('ArrowDown', trigger);
    const pop = $('.vf-pop')!;
    expect(pop.dataset.instant).toBe('true');
    expect(pop.dataset.state).toBe('open');
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    expect($('[role="listbox"][aria-label="Filter by practitioner voice"]')).not.toBeNull();
    expect(focusedVoice()).toBe('all');
  });

  it('ArrowUp/Down skip group headers, Home/End jump, Enter selects and returns focus to the trigger', async () => {
    const onPick = vi.fn();
    await render(<Harness onPick={onPick} />);
    const trigger = $('.vf-trigger')!;
    trigger.focus();
    await key('ArrowDown', trigger);
    await key('ArrowDown');
    expect(focusedVoice()).toBe('joe-reis'); // the "Data Engineering" header is not focusable
    await key('ArrowDown');
    await key('ArrowDown');
    expect(focusedVoice()).toBe('kimball-inmon-linstedt'); // across the "Data Modeling" header
    await key('ArrowUp');
    expect(focusedVoice()).toBe('martin-kleppmann');
    await key('End');
    expect(focusedVoice()).toBe('charity-majors'); // last voice in taxonomy order (Systems & Infra)
    await key('Home');
    expect(focusedVoice()).toBe('all');
    await key('End');
    await key('Enter');
    expect(onPick).toHaveBeenCalledWith('charity-majors', false);
    expect($('.vf-pop')).toBeNull(); // keyboard close is instant
    expect(document.activeElement).toBe(trigger);
    expect(trigger.textContent).toBe('Voice: Charity Majors3');
  });

  it('Escape closes in 0ms and restores focus to the trigger without selecting', async () => {
    const onPick = vi.fn();
    await render(<Harness onPick={onPick} initial="rob-hyndman" />);
    const trigger = $('.vf-trigger')!;
    trigger.focus();
    // Enter/Space on a button arrive as a click with detail 0 (keyboard activation).
    await act(async () => trigger.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 0 })));
    expect($('.vf-pop')!.dataset.instant).toBe('true');
    expect(focusedVoice()).toBe('rob-hyndman'); // focus lands on the active option
    await key('Escape');
    expect($('.vf-pop')).toBeNull();
    expect(document.activeElement).toBe(trigger);
    expect(onPick).not.toHaveBeenCalled();
  });

  it('with a domain active, pins its voices first (intersection counts) and flags "Other domains" picks as domain switches', async () => {
    const onPick = vi.fn();
    await render(<Harness domain="forecasting-time-series" onPick={onPick} />);
    await click($('.vf-trigger'));
    const [primary, other] = $$('[role="listbox"]');
    expect(primary.getAttribute('aria-label')).toBe('Filter by practitioner voice');
    expect(Array.from(primary.querySelectorAll<HTMLElement>('[role="option"]')).map((o) => [o.dataset.voice, o.querySelector('.vf-count')!.textContent])).toEqual([
      ['all', '60 terms'],
      ['rob-hyndman', '60 terms'],
    ]);
    expect(primary.querySelector('.vf-group-head')!.textContent).toBe('Voices in Forecasting & Time Series');
    expect($('.vf-section-head')!.textContent).toBe('Other domains (switches to all domains)');
    expect(other.querySelectorAll('[role="option"]')).toHaveLength(23);
    expect(other.contains($('.vf-divider'))).toBe(false); // divider and heading sit outside the listboxes
    await click(other.querySelector('[data-voice="chad-sanderson"]'));
    expect(onPick).toHaveBeenCalledWith('chad-sanderson', true);
  });

  it('each option shows the name and its plain-English descriptor; the × chip clears the voice', async () => {
    const onPick = vi.fn();
    await render(<Harness initial="joe-reis" onPick={onPick} />);
    expect($('.vf')!.dataset.active).toBe('true');
    await click($('.vf-trigger'));
    const joe = $('[role="option"][data-voice="joe-reis"]')!;
    expect(joe.querySelector('.vf-name')!.textContent).toBe('Joe Reis');
    expect(joe.querySelector('.vf-desc')!.textContent).toBe('Data lifecycle & pipelines');
    expect(joe.getAttribute('aria-selected')).toBe('true');
    await click($('.vf-clear'));
    expect(onPick).toHaveBeenLastCalledWith('all', false);
    expect($('.vf-clear')).toBeNull();
  });
});

describe('<VoiceFilter> mobile bottom sheet', () => {
  beforeEach(() => stubMatchMedia(true));

  it('portals a modal sheet to <body>; "Other domains" stays collapsed behind "Show all 24 voices"', async () => {
    const onPick = vi.fn();
    const box = await render(<VoiceFilter matrix={MATRIX} domain="data-engineering" voice="all" onPick={onPick} />);
    await click($('.vf-trigger'));
    const sheet = $('.vf-sheet')!;
    expect(box.contains(sheet)).toBe(false);
    expect(sheet.getAttribute('role')).toBe('dialog');
    expect(sheet.getAttribute('aria-modal')).toBe('true');
    expect($('.vf-handle')).not.toBeNull();
    expect($$('[role="listbox"]')).toHaveLength(1);
    const disclosure = $('.vf-disclosure')!;
    expect(disclosure.textContent).toBe('Show all 24 voices');
    await click(disclosure);
    expect($$('[role="listbox"]')).toHaveLength(2);
    await click($('[role="option"][data-voice="andrew-ng"]'));
    expect(onPick).toHaveBeenCalledWith('andrew-ng', true);
  });
});

describe('catalog integration (App home route)', () => {
  beforeEach(() => stubMatchMedia(false));
  const cards = () => $$('.term-card').length;
  const pill = (label: string) => $$('.pill').find((p) => p.textContent!.startsWith(label))!;

  it('renders 36 cards, "Show more terms" adds 36, and any filter change resets to page 1', async () => {
    await render(<App route={{ kind: 'home' }} origin="https://builderlexicon.com" />);
    expect(cards()).toBe(36);
    expect($('[data-testid="showing-count"]')!.textContent).toBe('Showing 36');
    await click($$('.show-more button').find((b) => b.textContent!.startsWith('Show more terms'))!);
    expect(cards()).toBe(72);
    expect($('[data-testid="showing-count"]')!.textContent).toBe('Showing 72');
    await click(pill('ML & DL'));
    expect(cards()).toBe(36); // v3 PR 4: 75 ML & DL terms → first 36-card page (reset from 72)
    expect($('[data-testid="showing-count"]')!.textContent).toBe('Showing 36');
    await click(pill('All'));
    expect(cards()).toBe(36);
  });

  it('clicking a Domain pill with no terms for the active voice resets the voice (never 0 results) and syncs the URL', async () => {
    await render(<App route={{ kind: 'home', voice: 'chad-sanderson' }} origin="https://builderlexicon.com" />);
    expect($('.vf-trigger')!.textContent).toBe('Voice: Chad Sanderson24'); // Contract change (PR A): +product-management domain (18 terms, 2 voices)
    await click(pill('Governance'));
    expect($('.vf-trigger')!.textContent).toBe('Voice: Chad Sanderson22'); // 22 intersect → kept
    expect(window.location.search).toBe('?domain=data-governance-contracts-quality&voice=chad-sanderson');
    await click(pill('Forecasting'));
    expect($('.vf-trigger')!.textContent).toBe('All voices') /* polish: unfiltered trigger no longer quotes the domain total */;
    expect(cards()).toBe(36); // 60 forecasting terms → first 36-card page
    expect(window.location.search).toBe('?domain=forecasting-time-series');
  });

  it('a voice from "Other domains" switches to All domains, applies the voice and shows the inline status line', async () => {
    await render(<App route={{ kind: 'home', domain: 'data-engineering' }} origin="https://builderlexicon.com" />);
    await click($('.vf-trigger'));
    await click($('[role="option"][data-voice="rob-hyndman"]'));
    expect(pill('All').getAttribute('aria-pressed')).toBe('true');
    expect($('.result-count')!.textContent).toBe('67 terms · Showing all 67 Rob Hyndman terms across all domains');
    expect(cards()).toBe(36); // 63 terms → first 36-card page
    expect(window.location.search).toBe('?voice=rob-hyndman');
    // The status line describes that pick only; a new search clears it.
    const input = $('input[type="search"]') as HTMLInputElement;
    await act(async () => {
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(input, 'seasonal');
      input.dispatchEvent(new Event('input', { bubbles: true }));
    });
    expect($('.result-count')!.textContent).not.toContain('Showing all');
  });

  it('on load, drops invalid or 0-result filter params from the address bar and keeps unrelated params', async () => {
    window.history.replaceState(null, '', '/?domain=forecasting-time-series&voice=chad-sanderson&utm_source=x');
    // The router already normalized the pair (voice dropped) into the SSR props.
    await render(<App route={{ kind: 'home', domain: 'forecasting-time-series' }} origin="https://builderlexicon.com" />);
    expect(window.location.search).toBe('?domain=forecasting-time-series&utm_source=x');
  });

  it('shows "Reset filters" only when ≥ 2 filters are active, and it clears them all', async () => {
    await render(<App route={{ kind: 'home', domain: 'data-engineering' }} origin="https://builderlexicon.com" />);
    expect($('.reset-filters')).toBeNull(); // one filter
    await click($('.vf-trigger'));
    await click($('[role="option"][data-voice="joe-reis"]'));
    expect(cards()).toBe(36); // Joe Reis × Data Engineering = 48: first page of 36
    expect($('[data-testid="showing-count"]')!.textContent).toBe('Showing 36');
    expect($('.reset-filters')).not.toBeNull(); // domain + voice
    await click($('.reset-filters'));
    expect($('.reset-filters')).toBeNull();
    expect($('.vf-trigger')!.textContent).toBe('All voices') /* polish: unfiltered trigger no longer quotes the catalog total */;
    expect(pill('All').getAttribute('aria-pressed')).toBe('true');
    expect(cards()).toBe(36);
    expect(window.location.search).toBe('');
  });
});

describe('<TermDetail> lineage rendering', () => {
  const sampleTerm = TERMS.find((t) => t.slug === 'subagent-isolation')!;

  it('omits secondaryVoice when its practitioner is already named in primaryVoice, and renders it when distinct', async () => {
    const dupTerm = {
      ...sampleTerm,
      voiceLineage: {
        ...sampleTerm.voiceLineage,
        primaryVoice: 'Thariq Shihipar / Lance Martin · Context Engineering',
        secondaryVoice: 'Lance Martin · Context Engineering',
      },
    };
    await render(<TermDetail term={dupTerm} origin="https://builderlexicon.com" hearted={false} onToggleHeart={() => undefined} variant="page" headingId="td-dup" />);
    expect($('.lineage')!.textContent).toBe('Lineage Thariq Shihipar / Lance Martin · Context Engineering');

    if (root) await act(async () => root!.unmount());
    host?.remove();
    root = null;
    host = null;

    const cleanTerm = {
      ...sampleTerm,
      voiceLineage: {
        ...sampleTerm.voiceLineage,
        primaryVoice: 'Thariq Shihipar · Harness Engineering',
        secondaryVoice: 'Lance Martin · Context Engineering',
      },
    };
    await render(<TermDetail term={cleanTerm} origin="https://builderlexicon.com" hearted={false} onToggleHeart={() => undefined} variant="page" headingId="td-clean" />);
    expect($('.lineage')!.textContent).toBe('Lineage Thariq Shihipar · Harness Engineering · Lance Martin · Context Engineering');
  });
});
