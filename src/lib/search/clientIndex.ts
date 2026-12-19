/**
 * Slim client search index (spec §5.1, Cmd+K). The generated file ships only display fields per
 * term plus the resolved symptom map; the BM25F postings, IDF and lengths are rebuilt in the
 * browser at load (a few ms for 384 short entries) instead of being shipped, which keeps the
 * gzipped index small. Ranks with the same engine as the Worker over term, aliases and one-liner.
 */
import type { DomainSlug, VoiceId } from '../../data/types';
import { buildBm25, fieldText, type FieldSpec } from './bm25';
import { hydrateIndex } from './engine';
import { stemmedSeq } from './text';

/** Aliases kept per term in the client index ("short aka"); the server index keeps all of them. */
export const CLIENT_AKA_MAX = 4;

/** Serialized form written to src/generated/searchIndex.ts. */
export interface ClientIndex {
  /** Domain and voice dictionaries referenced by position from each entry. */
  domains: DomainSlug[];
  voices: VoiceId[];
  /** [slug, term, domain index, voice index, aka (≤ CLIENT_AKA_MAX), short] in catalog order. */
  entries: Array<[string, string, number, number, string[], string]>;
  /** Symptom map resolved to entry positions: [phrase, docs]. */
  synonyms: Array<[string, number[]]>;
}

export interface ClientEntry {
  slug: string;
  term: string;
  domain: DomainSlug;
  voiceId: VoiceId;
  aka: string[];
  short: string;
}

export const CLIENT_FIELDS: readonly FieldSpec<ClientEntry>[] = [
  { name: 'term', weight: 4.0, text: (e) => fieldText.term(e.term, e.slug) },
  { name: 'aka', weight: 3.0, text: (e) => fieldText.aka(e.aka) },
  { name: 'short', weight: 1.5, text: (e) => e.short },
];

export function decodeClientEntries(index: ClientIndex): ClientEntry[] {
  return index.entries.map(([slug, term, d, v, aka, short]) => ({ slug, term, domain: index.domains[d], voiceId: index.voices[v], aka, short }));
}

/** Rebuild the searchable BM25F index from the slim serialized form. */
export function hydrateClientIndex(index: ClientIndex) {
  const entries = decodeClientEntries(index);
  const synonyms = index.synonyms.map(([phrase, docs]) => ({ seq: stemmedSeq(phrase).join(' '), phrase, docs }));
  return { ...hydrateIndex({ ...buildBm25(entries, CLIENT_FIELDS), synonyms }), entries };
}
