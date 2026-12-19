/**
 * 0ms client search for the catalog grid and the Cmd+K palette. Runs the same BM25F engine as
 * the Worker over the compact index (src/app/catalog.ts); hydrated lazily on first clientSearch()
 * so Worker cold starts never rebuild the browser BM25 index.
 */
import { SEARCH_INDEX } from '../generated/searchIndex';
import { hydrateClientIndex, type CompactEntry } from '../lib/search/clientIndex';
import { namesFor, searchIndex } from '../lib/search/engine';
import type { DomainSlug, VoiceId } from '../data/types';

let cachedIndex: ReturnType<typeof hydrateClientIndex> | undefined;
let cachedNames: ReturnType<typeof namesFor> | undefined;

function getClientRuntime() {
  if (!cachedIndex) {
    cachedIndex = hydrateClientIndex(SEARCH_INDEX);
    cachedNames = namesFor(cachedIndex.entries.map((e) => ({ slug: e.s, term: e.t, aka: e.a })));
  }
  return { index: cachedIndex, names: cachedNames! };
}

export type ClientHit = CompactEntry;

/** Ranked entries for `query`, optionally filtered by domain and voice. Empty query → []. */
export function clientSearch(query: string, opts: { domain?: DomainSlug; voiceId?: VoiceId } = {}): ClientHit[] {
  if (!query.trim()) return [];
  const { index, names } = getClientRuntime();
  const filter =
    opts.domain || opts.voiceId
      ? (doc: number) => (!opts.domain || index.entries[doc].d === opts.domain) && (!opts.voiceId || index.entries[doc].v === opts.voiceId)
      : undefined;
  return searchIndex(index, query, { filter, names }).map((h) => index.entries[h.doc]);
}
