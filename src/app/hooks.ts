import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { BRAND } from '../config/brand';
import { SLUG_ALIASES } from '../data/slugAliases';
import { getEntry } from './catalog';

/** Used only when localStorage is unavailable (private mode, quota, sandboxed iframe). */
let memoryHearts: string[] | null = null;

function readHearts(): string[] {
  if (memoryHearts) return memoryHearts;
  try {
    const raw = window.localStorage.getItem(BRAND.heartsStorageKey);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    // A saved term may since have been merged into another or renamed.
    const slugs = parsed.filter((s): s is string => typeof s === 'string').map((s) => SLUG_ALIASES[s] ?? s);
    return [...new Set(slugs)].filter((s) => Boolean(getEntry(s)));
  } catch {
    return [];
  }
}

const NONE: readonly string[] = [];
let hearts: readonly string[] = NONE;
let started = false;
const heartListeners = new Set<() => void>();

function syncHearts() {
  hearts = readHearts();
  heartListeners.forEach((l) => l());
}

function subscribeHearts(listener: () => void) {
  heartListeners.add(listener);
  if (!started) {
    started = true;
    // Another tab saved or removed a term.
    window.addEventListener('storage', (e) => e.key === BRAND.heartsStorageKey && syncHearts());
    // Back to a page the browser kept in memory: another page may have changed the list since.
    window.addEventListener('pageshow', (e) => e.persisted && syncHearts());
  }
  if (heartListeners.size === 1) queueMicrotask(syncHearts);
  return () => {
    heartListeners.delete(listener);
  };
}

export function setHearts(next: readonly string[]) {
  try {
    window.localStorage.setItem(BRAND.heartsStorageKey, JSON.stringify(next));
    memoryHearts = null;
  } catch (e) {
    // Keep working for this page view; surface the failure instead of silently losing saved terms.
    console.error('[builderlexicon] localStorage unavailable — saved terms will not persist across reloads', e);
    memoryHearts = [...next];
  }
  syncHearts();
}

/** Saves or removes a term; returns whether it is saved now. */
export function toggleHeart(slug: string): boolean {
  const cur = readHearts();
  const saved = !cur.includes(slug);
  setHearts(saved ? [...cur, slug] : cur.filter((s) => s !== slug));
  return saved;
}

/** Undo for a removal. Another tab may have changed the list since, so this adds to it and never replaces it. */
export function restoreHearts(slugs: readonly string[]) {
  setHearts([...new Set([...readHearts(), ...slugs])]);
}

/**
 * Saved slugs, newest last, kept in localStorage (`builderlexicon:hearted:v1`). Empty on the server and for the first
 * client render so hydration matches; the stored list follows right after.
 */
export function useHearts(): readonly string[] {
  return useSyncExternalStore(subscribeHearts, () => hearts, () => NONE);
}

export type CopyState = 'idle' | 'copied' | 'failed';

async function writeClipboard(text: string): Promise<void> {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return;
    } catch {
      /* fall through to the legacy path (e.g. iframe without clipboard permission) */
    }
  }
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.setAttribute('readonly', '');
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  const ok = document.execCommand('copy');
  document.body.removeChild(ta);
  if (!ok) throw new Error('clipboard unavailable');
}

/** Copy with a short-lived visible state; failures are surfaced, never swallowed. */
export function useCopy(resetMs = 1600) {
  const [state, setState] = useState<CopyState>('idle');
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const copy = useCallback(
    async (text: string) => {
      window.clearTimeout(timer.current);
      try {
        await writeClipboard(text);
        setState('copied');
      } catch (e) {
        console.error('[builderlexicon] copy failed', e);
        setState('failed');
      }
      timer.current = window.setTimeout(() => setState('idle'), resetMs);
    },
    [resetMs],
  );
  return { state, copy };
}

/** Locks page scroll while `active`, without moving the scroll position. */
export function useScrollLock(active: boolean) {
  useEffect(() => {
    if (!active) return;
    const el = document.documentElement;
    const prev = el.style.overflow;
    const sbw = window.innerWidth - el.clientWidth;
    el.style.overflow = 'hidden';
    if (sbw > 0) el.style.paddingRight = `${sbw}px`;
    return () => {
      el.style.overflow = prev;
      el.style.paddingRight = '';
    };
  }, [active]);
}
