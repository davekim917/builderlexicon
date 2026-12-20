// @vitest-environment jsdom
import { act, useRef, type CSSProperties } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { pillScrollTarget, stepScrollTarget, stripFade, usePillStrip } from '../src/app/pillStrip';
import { FilterBar } from '../src/app/components/Lexicon';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

// Pure geometry for the narrow-viewport domain strip; the hook applies these to measured values.
describe('domain pill strip geometry', () => {
  it('fades only the edges that hide pills', () => {
    expect(stripFade(0, 390, 390)).toBe('none'); // fits: no fade
    expect(stripFade(0, 390, 1800)).toBe('end');
    expect(stripFade(700, 390, 1800)).toBe('both');
    expect(stripFade(1410, 390, 1800)).toBe('start'); // scrolled to the end
    expect(stripFade(1409.5, 390, 1800)).toBe('start'); // sub-pixel scroll position counts as the end
  });

  it('centres a clipped active pill, clamps to the scroll range, and leaves a visible pill alone', () => {
    // Last pill (Product Mgmt at x=1650, 130px wide) on a 390px strip that is scrolled to the start.
    expect(pillScrollTarget(1650, 130, 0, 390, 1800)).toBe(1410); // centring would overshoot → clamp to max
    expect(pillScrollTarget(800, 100, 0, 390, 1800)).toBe(655); // 800 − (390 − 100) / 2
    expect(pillScrollTarget(20, 60, 300, 390, 1800)).toBe(0); // clipped on the left → clamp to 0
    expect(pillScrollTarget(100, 80, 0, 390, 1800)).toBeNull(); // already fully visible
    expect(pillScrollTarget(1650, 130, 0, 1800, 1800)).toBeNull(); // strip does not overflow
  });

  it('treats a pill reaching into a fading edge as clipped, but not an edge that does not fade', () => {
    // Right edge at 370 sits inside the 28px end fade (362–390): visible without the inset, clipped with it.
    expect(pillScrollTarget(300, 70, 0, 390, 1800)).toBeNull();
    expect(pillScrollTarget(300, 70, 0, 390, 1800, 28)).toBe(140); // 300 − (390 − 70) / 2
    // Left edge at 710 sits inside the start fade (700–728) of a strip scrolled to the middle.
    expect(pillScrollTarget(710, 60, 700, 390, 1800, 28)).toBe(545); // 710 − (390 − 60) / 2
    // At scrollLeft 0 the start edge does not fade, so the first pill needs no scroll.
    expect(pillScrollTarget(4, 50, 0, 390, 1800, 28)).toBeNull();
  });

  it('steps a strip width less both fades, clamped to the scroll range', () => {
    expect(stepScrollTarget(1, 0, 390, 1800, 28)).toBe(334); // 390 − 2 × 28
    expect(stepScrollTarget(-1, 700, 390, 1800, 28)).toBe(366);
    expect(stepScrollTarget(1, 1300, 390, 1800, 28)).toBe(1410); // clamp to the end
    expect(stepScrollTarget(-1, 100, 390, 1800, 28)).toBe(0); // clamp to the start
    expect(stepScrollTarget(1, 0, 40, 400, 28)).toBe(20); // fades wider than the strip: half-strip step
  });
});

// jsdom has no layout: the strip and pills report the geometry their data-* attributes declare.
const num = (el: Element, key: string) => Number((el as HTMLElement).dataset?.[key] ?? 0);
beforeAll(() => {
  vi.spyOn(Element.prototype, 'clientWidth', 'get').mockImplementation(function (this: Element) {
    return num(this, 'cw');
  });
  vi.spyOn(Element.prototype, 'scrollWidth', 'get').mockImplementation(function (this: Element) {
    return num(this, 'sw');
  });
  vi.spyOn(HTMLElement.prototype, 'offsetLeft', 'get').mockImplementation(function (this: HTMLElement) {
    return num(this, 'left');
  });
  vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockImplementation(function (this: HTMLElement) {
    return num(this, 'width');
  });
});
afterAll(() => vi.restoreAllMocks());

class FakeResizeObserver {
  static instances: FakeResizeObserver[] = [];
  observed: Element[] = [];
  disconnected = false;
  constructor(private readonly cb: ResizeObserverCallback) {
    FakeResizeObserver.instances.push(this);
  }
  observe(el: Element) {
    this.observed.push(el);
  }
  unobserve() {}
  disconnect() {
    this.disconnected = true;
  }
  fire() {
    return act(async () => this.cb([], this as unknown as ResizeObserver));
  }
}
const lastRO = () => FakeResizeObserver.instances.at(-1)!;

function stubReducedMotion(reduce: boolean) {
  window.matchMedia = ((query: string) => ({
    matches: reduce && query.includes('prefers-reduced-motion: reduce'),
    media: query,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
  })) as unknown as typeof window.matchMedia;
}

let root: Root | null = null;
let host: HTMLElement | null = null;
async function render(node: React.ReactNode) {
  host = document.createElement('div');
  document.body.appendChild(host);
  root = createRoot(host);
  await act(async () => root!.render(node));
}
beforeEach(() => {
  FakeResizeObserver.instances = [];
  vi.stubGlobal('ResizeObserver', FakeResizeObserver);
  stubReducedMotion(true);
});
afterEach(async () => {
  if (root) await act(async () => root!.unmount());
  host?.remove();
  root = null;
  host = null;
  vi.unstubAllGlobals();
});

// Pill layout on a 1800px-wide strip: All at the start, a mid pill, Product Mgmt at the end.
const PILLS = [
  { key: 'all', left: 4, width: 50 },
  { key: 'mid', left: 800, width: 100 },
  { key: 'pm', left: 1650, width: 130 },
];
let strip: ReturnType<typeof usePillStrip>;
function Strip({ active, cw, current = false }: { active: string; cw: number; current?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  strip = usePillStrip(ref, active);
  return (
    <div ref={ref} className="pills" data-cw={cw} data-sw={1800} style={{ '--fade': '28px' } as CSSProperties}>
      {PILLS.map((p) =>
        current ? (
          <a key={p.key} href={`#${p.key}`} aria-current={p.key === active ? 'page' : undefined} data-left={p.left} data-width={p.width} />
        ) : (
          <button key={p.key} type="button" aria-pressed={p.key === active} data-left={p.left} data-width={p.width} />
        ),
      )}
    </div>
  );
}
const stripEl = () => document.querySelector<HTMLElement>('.pills')!;

describe('usePillStrip', () => {
  it('scrolls an aria-pressed active pill into view on mount and syncs the fade in the same pass', async () => {
    await render(<Strip active="pm" cw={390} />);
    expect(stripEl().scrollLeft).toBe(1410);
    expect(stripEl().dataset.fade).toBe('start');
    expect(strip.fade).toBe('start');
  });

  it('finds an aria-current="page" active pill (domain pages) and re-reveals when activeKey changes', async () => {
    await render(<Strip active="all" cw={390} current />);
    expect(stripEl().scrollLeft).toBe(0); // All is already visible
    expect(strip.fade).toBe('end');
    await act(async () => root!.render(<Strip active="mid" cw={390} current />));
    expect(stripEl().scrollLeft).toBe(655);
    expect(strip.fade).toBe('both');
  });

  it('keeps the fade current on scroll and observes the strip for resizes', async () => {
    await render(<Strip active="all" cw={390} />);
    expect(lastRO().observed).toEqual([stripEl()]);
    stripEl().scrollLeft = 700;
    await act(async () => stripEl().dispatchEvent(new Event('scroll')));
    expect(stripEl().dataset.fade).toBe('both');
    expect(strip.fade).toBe('both');
  });

  it('scrolls a keyboard-focused (:focus-visible) pill clear of the edge fades (browsers leave partly visible pills in place)', async () => {
    await render(<Strip active="all" cw={390} />);
    const pills = Array.from(stripEl().children) as HTMLElement[];
    await act(async () => pills[1].focus()); // mid pill (800–900) is off-screen right
    expect(pills[1].matches(':focus-visible')).toBe(true); // jsdom: programmatic focus is focus-visible
    expect(stripEl().scrollLeft).toBe(655);
    expect(strip.fade).toBe('both');
    await act(async () => pills[0].focus()); // All (4–54) is now behind the start edge
    expect(stripEl().scrollLeft).toBe(0);
    expect(strip.fade).toBe('end');
  });

  // A mousedown focuses the pill before mouseup; scrolling then would slide it out from under the
  // pointer and the browser would drop the click.
  function stubFocusVisible(impl: () => boolean) {
    const matches = HTMLElement.prototype.matches;
    const spy = vi.spyOn(HTMLElement.prototype, 'matches').mockImplementation(function (this: HTMLElement, selector: string) {
      return selector === ':focus-visible' ? impl() : matches.call(this, selector);
    });
    onTestFinished(() => spy.mockRestore());
  }

  it('does not scroll on pointer focus (not :focus-visible), so a mid-press click is not dropped', async () => {
    stubFocusVisible(() => false);
    await render(<Strip active="all" cw={390} />);
    const pills = Array.from(stripEl().children) as HTMLElement[];
    await act(async () => pills[1].focus()); // mid pill under the end fade / off-screen right
    expect(document.activeElement).toBe(pills[1]);
    expect(stripEl().scrollLeft).toBe(0);
    expect(strip.fade).toBe('end');
  });

  it('still reveals a focused pill on engines that cannot parse :focus-visible', async () => {
    stubFocusVisible(() => {
      throw new SyntaxError("':focus-visible' is not a valid selector");
    });
    await render(<Strip active="all" cw={390} />);
    const pills = Array.from(stripEl().children) as HTMLElement[];
    await act(async () => pills[1].focus());
    expect(stripEl().scrollLeft).toBe(655);
  });

  it('re-centres the active pill when a resize makes the strip start overflowing, and only then', async () => {
    await render(<Strip active="pm" cw={1800} />); // wide desktop: everything fits
    expect(stripEl().scrollLeft).toBe(0);
    expect(strip.fade).toBe('none');

    stripEl().dataset.cw = '390'; // resized below the breakpoint
    await lastRO().fire();
    expect(stripEl().scrollLeft).toBe(1410);
    expect(strip.fade).toBe('start');

    // Already overflowing: a further resize must not yank the strip back to the active pill.
    stripEl().scrollLeft = 0;
    await act(async () => stripEl().dispatchEvent(new Event('scroll')));
    stripEl().dataset.cw = '400';
    await lastRO().fire();
    expect(stripEl().scrollLeft).toBe(0);
    expect(strip.fade).toBe('end');
  });

  it('disconnects the observer and stops listening on unmount', async () => {
    await render(<Strip active="all" cw={390} />);
    const el = stripEl();
    const ro = lastRO();
    await act(async () => root!.unmount());
    root = null;
    expect(ro.disconnected).toBe(true);
    el.scrollLeft = 700;
    el.dispatchEvent(new Event('scroll'));
    expect(el.dataset.fade).toBe('end'); // unchanged: the scroll listener is gone
  });

  it('works without ResizeObserver', async () => {
    vi.stubGlobal('ResizeObserver', undefined);
    await render(<Strip active="pm" cw={390} />);
    expect(stripEl().scrollLeft).toBe(1410);
    expect(strip.fade).toBe('start');
  });

  it('steps instantly under reduced motion and syncs the fade in the same pass', async () => {
    await render(<Strip active="all" cw={390} />);
    await act(async () => strip.step(1));
    expect(stripEl().scrollLeft).toBe(334);
    expect(strip.fade).toBe('both');
    await act(async () => strip.step(-1));
    expect(stripEl().scrollLeft).toBe(0);
    expect(strip.fade).toBe('end');
  });

  it('steps with a smooth scrollTo when motion is allowed', async () => {
    stubReducedMotion(false);
    await render(<Strip active="all" cw={390} />);
    const scrollTo = vi.fn();
    (stripEl() as HTMLElement & { scrollTo: typeof scrollTo }).scrollTo = scrollTo;
    await act(async () => strip.step(1));
    expect(scrollTo).toHaveBeenCalledWith({ left: 334, behavior: 'smooth' });
  });
});

describe('FilterBar prev/next scroll buttons', () => {
  const noop = () => undefined;
  const bar = <FilterBar query="" onQuery={noop} filter="all" onFilter={noop} voice="all" onVoice={noop} savedCount={0} resultCount={0} isMac={false} onOpenPalette={noop} />;
  const prev = () => document.querySelector<HTMLButtonElement>('button[aria-label="Scroll domains left"]');
  const next = () => document.querySelector<HTMLButtonElement>('button[aria-label="Scroll domains right"]');

  it('renders one button per hidden edge, out of the tab order, and steps the strip', async () => {
    await render(bar);
    expect([prev(), next()]).toEqual([null, null]); // strip fits (no layout yet): no buttons

    const pills = document.querySelector<HTMLElement>('.pills-wrap > .pills[role="toolbar"]')!;
    pills.style.setProperty('--fade', '28px');
    Object.assign(pills.dataset, { cw: '390', sw: '1800' });
    await lastRO().fire();
    expect(prev()).toBeNull();
    expect(next()!.type).toBe('button');
    expect(next()!.tabIndex).toBe(-1);

    await act(async () => next()!.click());
    expect(pills.scrollLeft).toBe(334);
    expect(prev()).not.toBeNull();
    expect(next()).not.toBeNull();

    await act(async () => prev()!.click());
    expect(pills.scrollLeft).toBe(0);
    expect(prev()).toBeNull();
  });
});
