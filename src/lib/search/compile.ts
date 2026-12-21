/**
 * Build-time compiler for the BM25F inverted index, phrase tables and synonym map. Pure and
 * deterministic: scripts/build-index.ts serializes its output into src/generated/, and
 * tests/search-index.test.ts recompiles to prove the generated files are fresh.
 */
import type { DemoArchetypeId, LexiconTerm } from '../../data/types';
import { BRAND } from '../../config/brand';
import type { SynonymEntry } from '../../data/synonyms';
import { isCatalogSlug } from '../../data/catalog';
import { buildBm25, fieldText, type Bm25Index, type CompiledSynonym, type FieldSpec } from './bm25';
import { CLIENT_AKA_MAX, CLIENT_SHORT_MAX, packClientIndex, type ClientIndex, type PackedClientIndex } from './clientIndex';
import { stemmedSeq } from './text';

export { BM25_B, BM25_K1 } from './engine';
export type { Bm25Index, CompiledSynonym, FieldSpec } from './bm25';
export type { ClientIndex, PackedClientIndex } from './clientIndex';

/** Spec §5.2 field weights. */
export const SERVER_FIELDS: readonly FieldSpec<LexiconTerm>[] = [
  { name: 'term', weight: 4.0, text: (t) => fieldText.term(t.term, t.slug) },
  { name: 'aka', weight: 3.0, text: (t) => fieldText.aka(t.aka) },
  { name: 'trigger', weight: 3.0, text: (t) => t.triggerPhrases.join(' ; ') },
  { name: 'short', weight: 1.5, text: (t) => t.short },
  { name: 'definition', weight: 1.5, text: (t) => t.definition },
  { name: 'anti', weight: 1.5, text: (t) => t.antiPatterns.join(' ; ') },
  { name: 'voice', weight: 1.2, text: (t) => [t.voiceLineage.primaryVoice, t.voiceLineage.secondaryVoice ?? ''].join(' ') },
];

export interface ServerIndex extends Bm25Index {
  slugs: string[];
  /** [doc, kind (0 = trigger phrase, 1 = alias/name), stemmed seq joined by spaces, original phrase] */
  phrases: Array<[number, 0 | 1, string, string]>;
}

/** Resolve the symptom map to live doc positions. Throws on targets outside the §6 catalog. */
function compileSynonyms(terms: readonly LexiconTerm[], synonyms: readonly SynonymEntry[]): CompiledSynonym[] {
  const slugIdx = new Map(terms.map((t, i) => [t.slug, i]));
  const out: CompiledSynonym[] = [];
  for (const s of synonyms) {
    for (const slug of s.slugs) if (!isCatalogSlug(slug)) throw new Error(`[build-index] synonym "${s.phrases[0]}" targets "${slug}", which is not in the spec §6 catalog`);
    const docs = s.slugs.map((slug) => slugIdx.get(slug)).filter((x): x is number => x !== undefined);
    if (!docs.length) continue; // every target is a planned (not yet live) term
    for (const phrase of s.phrases) out.push({ seq: stemmedSeq(phrase).join(' '), phrase, docs });
  }
  return out;
}

export function compileServerIndex(terms: readonly LexiconTerm[], synonyms: readonly SynonymEntry[]): ServerIndex {
  const phrases: ServerIndex['phrases'] = [];
  terms.forEach((t, d) => {
    for (const p of t.triggerPhrases) phrases.push([d, 0, stemmedSeq(p).join(' '), p]);
    for (const p of [t.term, ...t.aka, t.slug, t.slug.replace(/-/g, ' ')]) phrases.push([d, 1, stemmedSeq(p).join(' '), p]);
  });
  return { ...buildBm25(terms, SERVER_FIELDS), synonyms: compileSynonyms(terms, synonyms), slugs: terms.map((t) => t.slug), phrases };
}

/** Compact client index `{ s, t, a, d, v, sh }` + resolved symptom map (BM25 is rebuilt in the browser). Throws on an over-long one-liner. */
export function compileClientIndex(terms: readonly LexiconTerm[], synonyms: readonly SynonymEntry[]): ClientIndex {
  const tooLong = terms.filter((t) => t.short.length > CLIENT_SHORT_MAX);
  if (tooLong.length) throw new Error(`[build-index] short > ${CLIENT_SHORT_MAX} chars (client index budget): ${tooLong.map((t) => `${t.slug} (${t.short.length})`).join(', ')}`);
  return {
    version: BRAND.version,
    count: terms.length,
    entries: terms.map((t) => ({ s: t.slug, t: t.term, a: t.aka.slice(0, CLIENT_AKA_MAX), d: t.domain, v: t.voiceLineage.voiceId, sh: t.short })),
    syn: compileSynonyms(terms, synonyms).map((s) => [s.phrase, s.docs]),
  };
}

/** Wire form of `compileClientIndex` (what src/generated/searchIndex.ts and /api/search-index.json carry). */
export function compilePackedClientIndex(terms: readonly LexiconTerm[], synonyms: readonly SynonymEntry[]): PackedClientIndex {
  return packClientIndex(compileClientIndex(terms, synonyms));
}

/**
 * Card sidecar: each entry's demo archetype (same order as the client index), so cards keep their
 * instrument badge without widening the public `{ s, t, a, d, v, sh }` schema.
 */
export function compileCardArchetypes(terms: readonly LexiconTerm[]): DemoArchetypeId[] {
  return terms.map((t) => t.demoConfig.archetype);
}

/** Synonym targets that are planned in the catalog but not live yet (reported by the build). */
export function pendingSynonymTargets(terms: readonly LexiconTerm[], synonyms: readonly SynonymEntry[]): string[] {
  const live = new Set(terms.map((t) => t.slug));
  return [...new Set(synonyms.flatMap((s) => s.slugs).filter((s) => !live.has(s)))].sort();
}
