/**
 * Full term records in the browser. The page bundle ships only the compact index; a full record
 * (definition, demo config, notes, prompt rule) arrives either seeded in the SSR bootstrap
 * (/terms/:slug, ?studio=) or from GET /api/terms/<slug>.json when a term is opened or hearted.
 * Loads are de-duplicated and cached for the page view; failures are kept and surfaced, never swallowed.
 */
import { useCallback, useEffect, useSyncExternalStore } from 'react';
import type { TermRecord } from '../data/types';

const cache = new Map<string, TermRecord>();
const inflight = new Map<string, Promise<TermRecord>>();
const errors = new Map<string, string>();
const listeners = new Set<() => void>();
let version = 0;

function emit() {
  version++;
  for (const l of listeners) l();
}
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};
const getVersion = () => version;

/** Seed records that arrived with the page (idempotent; safe during render — data is immutable). */
export function seedTerms(terms: readonly TermRecord[] | undefined) {
  for (const t of terms ?? []) if (!cache.has(t.slug)) cache.set(t.slug, t);
}

export function cachedTerm(slug: string): TermRecord | undefined {
  return cache.get(slug);
}

/** Map the /api/terms/<slug>.json payload onto the TermRecord contract; throws on a malformed body. */
export function termFromApi(slug: string, body: unknown): TermRecord {
  const b = body as Partial<TermRecord> & { demoConfig?: TermRecord['demoConfig'] };
  if (!b || b.slug !== slug || typeof b.term !== 'string' || !b.demoConfig?.archetype || typeof b.originNote !== 'string' || !Array.isArray(b.antiPatterns)) {
    throw new Error(`malformed term payload for ${slug}`);
  }
  return {
    slug: b.slug,
    term: b.term,
    aka: b.aka ?? [],
    domain: b.domain!,
    short: b.short ?? '',
    definition: b.definition ?? '',
    originNote: b.originNote,
    demoConfig: b.demoConfig,
    typicalValues: b.typicalValues ?? [],
    implementationNotes: b.implementationNotes ?? [],
    antiPatterns: b.antiPatterns,
    triggerPhrases: b.triggerPhrases ?? [],
    companionTerms: b.companionTerms ?? [],
    relatedTerms: b.relatedTerms ?? [],
    promptRule: b.promptRule,
    promptAvoid: b.promptAvoid,
  };
}

/** Browsers keep term responses for up to a day; raise this when a field the parser needs changes, so an old copy is never read. */
const RECORD_SHAPE = 2;

export function loadTerm(slug: string): Promise<TermRecord> {
  const hit = cache.get(slug);
  if (hit) return Promise.resolve(hit);
  const pending = inflight.get(slug);
  if (pending) return pending;
  const p = fetch(`/api/terms/${encodeURIComponent(slug)}.json?shape=${RECORD_SHAPE}`, { headers: { Accept: 'application/json' } })
    .then(async (res) => {
      if (!res.ok) throw new Error(`GET /api/terms/${slug}.json → ${res.status}`);
      return termFromApi(slug, await res.json());
    })
    .then(
      (t) => {
        cache.set(slug, t);
        errors.delete(slug);
        inflight.delete(slug);
        emit();
        return t;
      },
      (e: unknown) => {
        const msg = e instanceof Error ? e.message : String(e);
        console.error(`[builderlexicon] could not load term ${slug}`, e);
        errors.set(slug, msg);
        inflight.delete(slug);
        emit();
        throw e;
      },
    );
  inflight.set(slug, p);
  return p;
}

/** Warm the cache (hover/focus on a card). Errors are recorded by loadTerm and shown when opened. */
export function prefetchTerm(slug: string) {
  if (!cache.has(slug) && !inflight.has(slug) && !errors.has(slug)) loadTerm(slug).catch(() => undefined);
}

export interface TermsState {
  /** Loaded records, in the order requested (missing ones omitted). */
  terms: TermRecord[];
  /** Slugs still loading. */
  pending: string[];
  /** Slugs that failed to load. */
  failed: string[];
  retry: () => void;
}

/** Full records for `slugs`, loading any that are missing. Re-renders as loads settle. */
export function useFullTerms(slugs: readonly string[]): TermsState {
  useSyncExternalStore(subscribe, getVersion, getVersion);
  const key = slugs.join('|');
  useEffect(() => {
    for (const s of slugs) if (!cache.has(s) && !errors.has(s)) loadTerm(s).catch(() => undefined);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- keyed by the joined slug list
  }, [key]);
  const retry = useCallback(() => {
    for (const s of key ? key.split('|') : []) {
      if (errors.delete(s)) loadTerm(s).catch(() => undefined);
    }
    emit();
  }, [key]);
  const terms: TermRecord[] = [];
  const pending: string[] = [];
  const failed: string[] = [];
  for (const s of slugs) {
    const t = cache.get(s);
    if (t) terms.push(t);
    else if (errors.has(s)) failed.push(s);
    else pending.push(s);
  }
  return { terms, pending, failed, retry };
}

/** One full record (or null slug → nothing). */
export function useFullTerm(slug: string | null): { term?: TermRecord; loading: boolean; error?: string; retry: () => void } {
  const state = useFullTerms(slug ? [slug] : []);
  return { term: state.terms[0], loading: state.pending.length > 0, error: slug ? errors.get(slug) : undefined, retry: state.retry };
}
