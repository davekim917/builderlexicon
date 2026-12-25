import { useCallback, useEffect, useRef, useState } from 'react';
import { BRAND } from '../config/brand';
import { SLUG_ALIASES } from '../data/slugAliases';
import { getEntry } from './catalog';

const HEART_EVENT = 'builderlexicon:hearts';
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

/**
 * Hearted slugs persisted to localStorage (`builderlexicon:hearted:v1`). Starts empty on both
 * server and client so hydration matches, then loads after mount and stays in sync across
 * components (custom event) and tabs (storage event).
 */
export function useHearts() {
  const [hearts, setHearts] = useState<string[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setHearts(readHearts());
    setLoaded(true);
    const sync = () => setHearts(readHearts());
    const onStorage = (e: StorageEvent) => {
      if (e.key === BRAND.heartsStorageKey) sync();
    };
    window.addEventListener(HEART_EVENT, sync);
    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener(HEART_EVENT, sync);
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  const write = useCallback((next: string[]) => {
    try {
      window.localStorage.setItem(BRAND.heartsStorageKey, JSON.stringify(next));
      memoryHearts = null;
    } catch (e) {
      // Keep working for this page view; surface the failure instead of silently losing hearts.
      console.error('[builderlexicon] localStorage unavailable — saved terms will not persist across reloads', e);
      memoryHearts = next;
    }
    setHearts(next);
    window.dispatchEvent(new Event(HEART_EVENT));
  }, []);

  const toggle = useCallback(
    (slug: string) => {
      const cur = readHearts();
      write(cur.includes(slug) ? cur.filter((s) => s !== slug) : [...cur, slug]);
    },
    [write],
  );
  const remove = useCallback((slug: string) => write(readHearts().filter((s) => s !== slug)), [write]);
  const clear = useCallback(() => write([]), [write]);

  return { hearts, loaded, toggle, remove, clear, has: (slug: string) => hearts.includes(slug) };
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

export function useMediaQuery(query: string, serverDefault = false): boolean {
  const [matches, setMatches] = useState(serverDefault);
  useEffect(() => {
    const mql = window.matchMedia(query);
    const on = () => setMatches(mql.matches);
    on();
    mql.addEventListener('change', on);
    return () => mql.removeEventListener('change', on);
  }, [query]);
  return matches;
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
