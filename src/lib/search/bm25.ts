/**
 * BM25F index builder shared by the build-time compiler (src/lib/search/compile.ts, server index)
 * and the browser (src/lib/search/clientIndex.ts, which rebuilds the client index from the slim
 * entry list at load). Pure and catalog-free so the client bundle can import it.
 */
import { indexTokens } from './text';

export interface FieldSpec<T> {
  name: string;
  weight: number;
  text: (doc: T) => string;
}

/** Field text shared by server and client so both tokenize names and aliases identically. */
export const fieldText = {
  term: (term: string, slug: string) => `${term} ${slug.replace(/-/g, ' ')}`,
  aka: (aka: readonly string[]) => aka.join(' ; '),
};

export interface CompiledSynonym {
  /** Stemmed phrase tokens joined by single spaces. */
  seq: string;
  phrase: string;
  /** Doc indices of live target terms, in priority order. */
  docs: number[];
}

export interface Bm25Core {
  fields: string[];
  weights: number[];
  N: number;
  avgLen: number[];
  /** docLen[doc][field] */
  docLen: number[][];
  idf: Record<string, number>;
  /** token → flattened [doc, field, tf, doc, field, tf, …] sorted by doc then field. */
  postings: Record<string, number[]>;
}

export interface Bm25Index extends Bm25Core {
  synonyms: CompiledSynonym[];
}

const r4 = (n: number) => Math.round(n * 1e4) / 1e4;

export function buildBm25<T>(docs: readonly T[], fields: readonly FieldSpec<T>[]): Bm25Core {
  const N = docs.length;
  const docLen: number[][] = [];
  const postingMap = new Map<string, number[]>();
  const df = new Map<string, number>();
  docs.forEach((t, d) => {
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
  return { fields: fields.map((f) => f.name), weights: fields.map((f) => f.weight), N, avgLen, docLen, idf, postings };
}
