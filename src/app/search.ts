/**
 * 0ms client search for the catalog grid and the Cmd+K palette. Runs the same BM25F engine as
 * the Worker, over the slim prebuilt index in src/generated/searchIndex.ts (no network; BM25 is rebuilt
 * from it once at load — see src/lib/search/clientIndex.ts).
 */
import { SEARCH_INDEX } from '../generated/searchIndex';
import { hydrateClientIndex, type ClientEntry } from '../lib/search/clientIndex';
import { namesFor, searchIndex } from '../lib/search/engine';
import type { DomainSlug, VoiceId } from '../data/types';

const INDEX = hydrateClientIndex(SEARCH_INDEX);
const NAMES = namesFor(INDEX.entries);

export type ClientHit = ClientEntry;

/** Ranked entries for `query`, optionally filtered by domain and voice. Empty query → []. */
export function clientSearch(query: string, opts: { domain?: DomainSlug; voiceId?: VoiceId } = {}): ClientHit[] {
  if (!query.trim()) return [];
  const filter =
    opts.domain || opts.voiceId
      ? (doc: number) => (!opts.domain || INDEX.entries[doc].domain === opts.domain) && (!opts.voiceId || INDEX.entries[doc].voiceId === opts.voiceId)
      : undefined;
  return searchIndex(INDEX, query, { filter, names: NAMES }).map((h) => INDEX.entries[h.doc]);
}
