import { useCallback, useEffect, useState, type RefObject } from 'react';

/**
 * Domain pill strip: below the wrap breakpoint (styles.css) the pills become one horizontally
 * scrolling row, which keeps the sticky filter bar one row tall however many domains ship.
 * These helpers keep the strip legible: edge fades show which side has hidden pills, the active
 * pill is scrolled clear of the fades so a deep-linked domain is never hidden, and prev/next
 * buttons (fine-pointer only, styles.css) give mouse users a way to reach the hidden pills.
 */

export type StripFade = 'none' | 'start' | 'end' | 'both';

/** Which edges hide pills (1px tolerance absorbs sub-pixel scroll positions). */
export function stripFade(scrollLeft: number, clientWidth: number, scrollWidth: number): StripFade {
  if (scrollWidth - clientWidth <= 1) return 'none';
  const atStart = scrollLeft <= 1;
  const atEnd = scrollLeft + clientWidth >= scrollWidth - 1;
  if (atStart) return 'end';
  if (atEnd) return 'start';
  return 'both';
}

/**
 * scrollLeft that brings a pill fully into view, centring it when it was clipped; null when it is
 * already fully visible (or the strip does not overflow), so a visible pill never makes the row jump.
 * `fadePx` is the width of each edge fade: a pill that reaches into a fading edge counts as clipped.
 */
export function pillScrollTarget(itemLeft: number, itemWidth: number, scrollLeft: number, clientWidth: number, scrollWidth: number, fadePx = 0): number | null {
  if (scrollWidth - clientWidth <= 1) return null;
  const fade = stripFade(scrollLeft, clientWidth, scrollWidth);
  const insetStart = fade === 'start' || fade === 'both' ? fadePx : 0;
  const insetEnd = fade === 'end' || fade === 'both' ? fadePx : 0;
  if (itemLeft >= scrollLeft + insetStart && itemLeft + itemWidth <= scrollLeft + clientWidth - insetEnd) return null;
  const centred = itemLeft - (clientWidth - itemWidth) / 2;
  return Math.round(Math.min(Math.max(0, centred), scrollWidth - clientWidth));
}

/**
 * scrollLeft for one prev (-1) / next (+1) button step: a strip width less both fades, so the pill
 * that sat under the leading fade lands just clear of the trailing one. Clamped to the scroll range.
 */
export function stepScrollTarget(dir: -1 | 1, scrollLeft: number, clientWidth: number, scrollWidth: number, fadePx = 0): number {
  const distance = Math.max(clientWidth - 2 * fadePx, clientWidth / 2);
  return Math.round(Math.min(Math.max(0, scrollLeft + dir * distance), Math.max(0, scrollWidth - clientWidth)));
}

const ACTIVE = '[aria-pressed="true"], [aria-current="page"]';

const overflows = (el: HTMLElement) => el.scrollWidth - el.clientWidth > 1;

/** The strip's `--fade` width (styles.css). Unset above the scroll breakpoint, where no fade renders. */
function fadeWidth(el: HTMLElement): number {
  const px = parseFloat(getComputedStyle(el).getPropertyValue('--fade'));
  return Number.isFinite(px) ? px : 0;
}

function prefersReducedMotion(): boolean {
  return typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** `:focus-visible`, or true on engines that cannot parse it (revealing is the safe default for keyboard users). */
function isFocusVisible(el: HTMLElement): boolean {
  try {
    return el.matches(':focus-visible');
  } catch {
    return true;
  }
}

/** Horizontal position and width of `pill` in `strip`'s scroll-content coordinates. */
function pillBoxInStrip(pill: HTMLElement, strip: HTMLElement): { left: number; width: number } {
  const stripRect = strip.getBoundingClientRect();
  const pillRect = pill.getBoundingClientRect();
  if (stripRect.width > 0 && pillRect.width > 0) {
    return { left: pillRect.left - stripRect.left - strip.clientLeft + strip.scrollLeft, width: pillRect.width };
  }
  // Fallback for layout-less test environments (jsdom) where getBoundingClientRect() returns zeros.
  let left = 0;
  let cur: HTMLElement | null = pill;
  while (cur && cur !== strip) {
    left += cur.offsetLeft;
    const parent = cur.offsetParent as HTMLElement | null;
    if (!parent || (parent !== strip && !strip.contains(parent))) break;
    cur = parent;
  }
  return { left, width: pill.offsetWidth };
}

/**
 * Keeps `data-fade` (and the returned `fade`) current on the strip, scrolls the active pill into view
 * when `activeKey` changes or the strip starts overflowing, scrolls a focused pill clear of the fades, and
 * returns `step` for prev/next buttons.
 */
export function usePillStrip(ref: RefObject<HTMLElement | null>, activeKey: string) {
  const [fade, setFade] = useState<StripFade>('none');

  const sync = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    const next = stripFade(el.scrollLeft, el.clientWidth, el.scrollWidth);
    el.dataset.fade = next;
    setFade(next);
  }, [ref]);

  /** Scrolls `pill` clear of the edge fades (no-op when it already is). */
  const reveal = useCallback(
    (pill: HTMLElement | null | undefined) => {
      const el = ref.current;
      const target = pill && el?.contains(pill) ? pill.closest<HTMLElement>('a, button') : null;
      if (!el || !target || !el.contains(target)) return;
      // Horizontal only: Element.scrollIntoView would also scroll the page to the filter bar.
      const { left: itemLeft, width: itemWidth } = pillBoxInStrip(target, el);
      const left = pillScrollTarget(itemLeft, itemWidth, el.scrollLeft, el.clientWidth, el.scrollWidth, fadeWidth(el));
      if (left === null) return;
      el.scrollLeft = left;
      sync(); // no frame with a stale fade while the scroll event is still queued
    },
    [ref, sync],
  );
  const revealActive = useCallback(() => reveal(ref.current?.querySelector<HTMLElement>(ACTIVE)), [ref, reveal]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let wasOverflowing = overflows(el);
    sync();
    const onResize = () => {
      const nowOverflowing = overflows(el);
      // Crossing into the strip layout (resizing below the breakpoint, rotating a tablet) can push
      // the active pill off-screen without activeKey changing.
      if (nowOverflowing && !wasOverflowing) revealActive();
      wasOverflowing = nowOverflowing;
      sync();
    };
    // Browsers leave a partly visible element where it is when it takes focus (Chrome ignores
    // scroll-padding for that case), so a Tabbed-to pill could sit under a fade with its ring masked.
    // Keyboard focus only: a mousedown focuses the pill before mouseup, and scrolling then would move
    // it out from under the pointer and drop the click. Clicked pills are revealed by the activeKey effect.
    const onFocusIn = (e: FocusEvent) => {
      const target = e.target instanceof HTMLElement ? e.target.closest<HTMLElement>('a, button') : null;
      if (!target || !el.contains(target) || !isFocusVisible(target)) return;
      reveal(target);
    };
    el.addEventListener('scroll', sync, { passive: true });
    el.addEventListener('focusin', onFocusIn);
    const ro = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(onResize);
    ro?.observe(el);
    return () => {
      el.removeEventListener('scroll', sync);
      el.removeEventListener('focusin', onFocusIn);
      ro?.disconnect();
    };
  }, [ref, sync, reveal, revealActive]);

  useEffect(() => {
    revealActive();
  }, [revealActive, activeKey]);

  const step = useCallback(
    (dir: -1 | 1) => {
      const el = ref.current;
      if (!el) return;
      const left = stepScrollTarget(dir, el.scrollLeft, el.clientWidth, el.scrollWidth, fadeWidth(el));
      if (!prefersReducedMotion() && typeof el.scrollTo === 'function') {
        el.scrollTo({ left, behavior: 'smooth' }); // scroll events keep the fade current as it glides
        return;
      }
      el.scrollLeft = left;
      sync();
    },
    [ref, sync],
  );

  return { fade, step };
}
