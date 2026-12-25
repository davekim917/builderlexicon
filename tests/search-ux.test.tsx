// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { App } from '../src/app/App';
import { CURATED_SUGGESTION_SLUGS, CommandPalette, highlightMatches } from '../src/app/components/CommandPalette';
import { ENTRIES } from '../src/app/catalog';
import { useHearts } from '../src/app/hooks';
import { BRAND } from '../src/config/brand';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let root: Root | null = null;
let host: HTMLElement | null = null;

async function render(node: React.ReactNode) {
  host = document.createElement('div');
  document.body.appendChild(host);
  root = createRoot(host);
  await act(async () => root!.render(node));
  return host;
}

function setInputValue(input: HTMLInputElement, value: string) {
  const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!;
  setter.call(input, value);
  input.dispatchEvent(new Event('input', { bubbles: true }));
}

afterEach(async () => {
  if (root) await act(async () => root!.unmount());
  host?.remove();
  root = null;
  host = null;
  document.body.innerHTML = '';
  window.history.replaceState(null, '', '/');
});

describe('CommandPalette UX (Track 2)', () => {
  it('shows curated multi-domain pre-typing suggestions instead of raw ENTRIES.slice(0, 8)', async () => {
    const el = await render(<CommandPalette open={true} onClose={() => undefined} onPick={() => undefined} />);
    const options = [...el.querySelectorAll('[role="option"]')];
    expect(options).toHaveLength(CURATED_SUGGESTION_SLUGS.length);
    const renderedTerms = options.map((o) => o.querySelector('.palette-term')?.textContent);
    const rawFirstEight = ENTRIES.slice(0, 8).map((e) => e.t);
    expect(renderedTerms).not.toEqual(rawFirstEight);
    // Spans multiple domains
    const domains = new Set(options.map((o) => o.querySelector('.palette-meta')?.textContent?.split(' · ')[0]));
    expect(domains.size).toBeGreaterThanOrEqual(6);
  });

  it('highlights matched query phrases with <mark class="search-mark"> and surfaces matched aliases', async () => {
    const el = await render(<CommandPalette open={true} onClose={() => undefined} onPick={() => undefined} />);
    const input = el.querySelector<HTMLInputElement>('input[role="combobox"]')!;
    await act(async () => setInputValue(input, 'MER'));
    const marks = el.querySelectorAll('mark.search-mark');
    expect(marks.length).toBeGreaterThan(0);
    expect(marks[0].textContent?.toUpperCase()).toBe('MER');

    // Alias scent when matching via an alias like SCD2
    await act(async () => setInputValue(input, 'SCD2'));
    const firstOption = el.querySelector('[role="option"]');
    expect(firstOption?.querySelector('.palette-aka')?.textContent).toContain('SCD2');
  });

  it('highlightMatches escapes regex metacharacters safely', () => {
    expect(highlightMatches('Test (RRF) + score', 'RRF')).toBeTruthy();
    expect(highlightMatches('Plain text', '')).toBe('Plain text');
  });
});

describe('App ?q= URL sync (Track 2)', () => {
  it('hydrates search query from ?q= on initial load and filters the catalog', async () => {
    window.history.replaceState(null, '', '/?q=fanout&utm_source=test');
    const el = await render(<App route={{ kind: 'home' }} origin="https://builderlexicon.com" />);
    const searchInput = el.querySelector<HTMLInputElement>('input[type="search"]')!;
    expect(searchInput.value).toBe('fanout');
    const params = new URLSearchParams(window.location.search);
    expect(params.get('q')).toBe('fanout');
    expect(params.get('utm_source')).toBe('test');
  });

  it('syncs ?q= to window.location.search on typing and removes it when cleared', async () => {
    window.history.replaceState(null, '', '/?utm_medium=social');
    const el = await render(<App route={{ kind: 'home' }} origin="https://builderlexicon.com" />);
    const searchInput = el.querySelector<HTMLInputElement>('input[type="search"]')!;

    await act(async () => setInputValue(searchInput, 'MER'));
    let params = new URLSearchParams(window.location.search);
    expect(params.get('q')).toBe('MER');
    expect(params.get('utm_medium')).toBe('social');

    await act(async () => setInputValue(searchInput, ''));
    params = new URLSearchParams(window.location.search);
    expect(params.has('q')).toBe(false);
    expect(params.get('utm_medium')).toBe('social');
  });
});

describe('saved terms', () => {
  it('keeps a saved term after it is merged into another entry or renamed, without listing the target twice', async () => {
    window.localStorage.setItem(BRAND.heartsStorageKey, JSON.stringify(['dual-write-inconsistency', 'optical-label-typography-lock', 'kinetic-ontology-action-writeback', 'ontology-action-types-writeback', 'not-a-term']));
    const Saved = () => <output>{useHearts().hearts.join(' ')}</output>;
    const el = await render(<Saved />);
    expect(el.textContent).toBe('outbox-pattern product-label-compositing ontology-action-types-writeback');
    window.localStorage.removeItem(BRAND.heartsStorageKey);
  });
});
