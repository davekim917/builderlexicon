/**
 * Build-time compiler for the BM25F inverted index, phrase tables and synonym map. Pure and
 * deterministic: scripts/build-index.ts serializes its output into src/generated/, and
 * tests/search-index.test.ts recompiles to prove the generated files are fresh.
 */
import type { LexiconTerm } from '../../data/types';
import type { SynonymEntry } from '../../data/synonyms';
import { isCatalogSlug } from '../../data/catalog';
import { indexTokens, stemmedSeq } from './text';

export { BM25_B, BM25_K1 } from './engine';

export interface FieldSpec {
  name: string;
  weight: number;
  text: (t: LexiconTerm) => string;
}

/** Spec §5.2 field weights. */
export const SERVER_FIELDS: readonly FieldSpec[] = [
  { name: 'term', weight: 4.0, text: (t) => `${t.term} ${t.slug.replace(/-/g, ' ')}` },
  { name: 'aka', weight: 3.0, text: (t) => t.aka.join(' ; ') },
  { name: 'trigger', weight: 3.0, text: (t) => t.triggerPhrases.join(' ; ') },
  { name: 'short', weight: 1.5, text: (t) => t.short },
  { name: 'definition', weight: 1.5, text: (t) => t.definition },
  { name: 'anti', weight: 1.5, text: (t) => t.antiPatterns.join(' ; ') },
  { name: 'voice', weight: 1.2, text: (t) => [t.voiceLineage.primaryVoice, t.voiceLineage.secondaryVoice ?? ''].join(' ') },
];

/** Light client index: names, aliases, symptom phrases and the one-liner (no long prose). */
export const CLIENT_FIELDS: readonly FieldSpec[] = SERVER_FIELDS.filter((f) => ['term', 'aka', 'trigger', 'short'].includes(f.name));

export interface CompiledSynonym {
  /** Stemmed phrase tokens joined by single spaces. */
  seq: string;
  phrase: string;
  /** Doc indices of live target terms, in priority order. */
  docs: number[];
}

export interface Bm25Index {
  fields: string[];
  weights: number[];
  N: number;
  avgLen: number[];
  /** docLen[doc][field] */
  docLen: number[][];
  idf: Record<string, number>;
  /** token → flattened [doc, field, tf, doc, field, tf, …] sorted by doc then field. */
  postings: Record<string, number[]>;
  synonyms: CompiledSynonym[];
}

export interface ServerIndex extends Bm25Index {
  slugs: string[];
  /** [doc, kind (0 = trigger phrase, 1 = alias/name), stemmed seq joined by spaces, original phrase] */
  phrases: Array<[number, 0 | 1, string, string]>;
}

export interface ClientEntry {
  slug: string;
  term: string;
  domain: string;
  aka: string[];
  short: string;
  voiceId: string;
  archetype: string;
}

export interface ClientIndex extends Bm25Index {
  entries: ClientEntry[];
}

const r4 = (n: number) => Math.round(n * 1e4) / 1e4;

function compileBm25(terms: readonly LexiconTerm[], fields: readonly FieldSpec[], synonyms: readonly SynonymEntry[]): Bm25Index {
  const N = terms.length;
  const docLen: number[][] = [];
  const postingMap = new Map<string, number[]>();
  const df = new Map<string, number>();
  terms.forEach((t, d) => {
    const lens: number[] = [];
    const seenInDoc = new Set<string>();
    fields.forEach((f, fi) => {
      const toks = indexTokens(f.text(t));
      lens.push(toks.length);
      const tf = new Map<string, number>();
      for (const tok of toks) tf.set(tok, (tf.get(tok) ?? 0) + 1);
      for (const [tok, n] of [...tf.entries()].sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))) {
        if (!postingMap.has(tok)) postingMap.set(tok, []);
        postingMap.get(tok)!.push(d, fi, n);
        seenInDoc.add(tok);
      }
    });
    for (const tok of seenInDoc) df.set(tok, (df.get(tok) ?? 0) + 1);
    docLen.push(lens);
  });
  const vocab = [...postingMap.keys()].sort(); // not serialized: derived at load (see engine.ts hydrateIndex)
  const postings: Record<string, number[]> = {};
  const idf: Record<string, number> = {};
  for (const tok of vocab) {
    postings[tok] = postingMap.get(tok)!;
    const n = df.get(tok)!;
    idf[tok] = r4(Math.log(1 + (N - n + 0.5) / (n + 0.5)));
  }
  const avgLen = fields.map((_, fi) => r4(docLen.reduce((a, l) => a + l[fi], 0) / Math.max(1, N)));
  const slugIdx = new Map(terms.map((t, i) => [t.slug, i]));
  const compiledSyn: CompiledSynonym[] = [];
  for (const s of synonyms) {
    for (const slug of s.slugs) if (!isCatalogSlug(slug)) throw new Error(`[build-index] synonym "${s.phrases[0]}" targets "${slug}", which is not in the spec §6 catalog`);
    const docs = s.slugs.map((slug) => slugIdx.get(slug)).filter((x): x is number => x !== undefined);
    if (!docs.length) continue; // every target is a planned (not yet live) term
    for (const phrase of s.phrases) compiledSyn.push({ seq: stemmedSeq(phrase).join(' '), phrase, docs });
  }
  return { fields: fields.map((f) => f.name), weights: fields.map((f) => f.weight), N, avgLen, docLen, idf, postings, synonyms: compiledSyn };
}

export function compileServerIndex(terms: readonly LexiconTerm[], synonyms: readonly SynonymEntry[]): ServerIndex {
  const base = compileBm25(terms, SERVER_FIELDS, synonyms);
  const phrases: ServerIndex['phrases'] = [];
  terms.forEach((t, d) => {
    for (const p of t.triggerPhrases) phrases.push([d, 0, stemmedSeq(p).join(' '), p]);
    for (const p of [t.term, ...t.aka, t.slug, t.slug.replace(/-/g, ' ')]) phrases.push([d, 1, stemmedSeq(p).join(' '), p]);
  });
  return { ...base, slugs: terms.map((t) => t.slug), phrases };
}

export function compileClientIndex(terms: readonly LexiconTerm[], synonyms: readonly SynonymEntry[]): ClientIndex {
  return {
    ...compileBm25(terms, CLIENT_FIELDS, synonyms),
    entries: terms.map((t) => ({ slug: t.slug, term: t.term, domain: t.domain, aka: t.aka, short: t.short, voiceId: t.voiceLineage.voiceId, archetype: t.demoConfig.archetype })),
  };
}

/** Synonym targets that are planned in the catalog but not live yet (reported by the build). */
export function pendingSynonymTargets(terms: readonly LexiconTerm[], synonyms: readonly SynonymEntry[]): string[] {
  const live = new Set(terms.map((t) => t.slug));
  return [...new Set(synonyms.flatMap((s) => s.slugs).filter((s) => !live.has(s)))].sort();
}
