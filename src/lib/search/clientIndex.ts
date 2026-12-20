/**
 * Compact client search index schema and browser-side BM25F hydrator.
 *
 * The Worker embeds and serves `SEARCH_INDEX` at /api/search-index.json (< 120 KiB gzip budget; see
 * BUDGET.indexGz in scripts/ci-guards.mjs). The browser rebuilds the BM25F inverted index from this slim
 * entry list once at load (< 15 ms), keeping wire payload small while sharing the exact same
 * BM25F scorer (engine.ts) as MCP search_terms.
 */
import type { DomainSlug, VoiceId } from '../../data/types';
import { getVoice } from '../../data/voices';
import { buildBm25, fieldText, type FieldSpec } from './bm25';
import { hydrateIndex } from './engine';
import { stemmedSeq } from './text';

/**
 * Aliases kept per term in the client index. Equal to the schema's aka maximum (8) so Cmd+K and
 * server/MCP search match on the same aliases; a smaller cap silently hides later aliases from Cmd+K.
 */
export const CLIENT_AKA_MAX = 8;
/** `sh` (one-liner) hard cap; build-index fails loud above it. */
export const CLIENT_SHORT_MAX = 125;
/** Exact public key set of one entry (CI guards this). */
export const COMPACT_ENTRY_KEYS = ['s', 't', 'a', 'd', 'v', 'sh'] as const;

export interface CompactEntry {
  /** slug */
  s: string;
  /** display term */
  t: string;
  /** aka aliases (≤ CLIENT_AKA_MAX) */
  a: string[];
  /** domain id */
  d: DomainSlug;
  /** canonical voice id */
  v: VoiceId;
  /** short one-liner (≤ CLIENT_SHORT_MAX chars) */
  sh: string;
}

/** Serialized form written to src/generated/searchIndex.ts and served at /api/search-index.json. */
export interface ClientIndex {
  version: string;
  count: number;
  /** Catalog order (domain order, then authoring order). */
  entries: CompactEntry[];
  /** Symptom map resolved to entry positions: [phrase, docs]. */
  syn: Array<[string, number[]]>;
}

export const CLIENT_FIELDS: readonly FieldSpec<CompactEntry>[] = [
  { name: 'term', weight: 4.0, text: (e) => fieldText.term(e.t, e.s) },
  { name: 'aka', weight: 3.0, text: (e) => fieldText.aka(e.a) },
  { name: 'short', weight: 1.5, text: (e) => e.sh },
  { name: 'voice', weight: 1.2, text: (e) => getVoice(e.v)?.practitioners ?? '' },
];

/** Rebuild the searchable BM25F index from the compact serialized form. */
export function hydrateClientIndex(index: ClientIndex) {
  const synonyms = index.syn.map(([phrase, docs]) => ({ seq: stemmedSeq(phrase).join(' '), phrase, docs }));
  return { ...hydrateIndex({ ...buildBm25(index.entries, CLIENT_FIELDS), synonyms }), entries: index.entries };
}
