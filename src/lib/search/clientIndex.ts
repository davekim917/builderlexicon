/**
 * Compact client search index (v3 spec §4.1): one `{ s, t, a, d, v, sh }` entry per live term plus
 * the resolved symptom map. It is the browser's only catalog source (cards, filters, voice counts,
 * Cmd+K) and is served verbatim at GET /api/search-index.json. BM25F postings, IDF and lengths are
 * rebuilt in the browser at load (a few ms) instead of being shipped. Full term records (definition,
 * demo config, notes) are fetched per slug from /api/terms/<slug>.json only when a term is opened.
 */
import type { DomainSlug, VoiceId } from '../../data/types';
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
];

/** Rebuild the searchable BM25F index from the compact serialized form. */
export function hydrateClientIndex(index: ClientIndex) {
  const synonyms = index.syn.map(([phrase, docs]) => ({ seq: stemmedSeq(phrase).join(' '), phrase, docs }));
  return { ...hydrateIndex({ ...buildBm25(index.entries, CLIENT_FIELDS), synonyms }), entries: index.entries };
}
