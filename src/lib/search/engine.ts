/**
 * Runtime BM25F scorer over a precompiled index (src/generated/*). Shared by the Worker
 * (search_terms, reframe_request, REST) and the client Cmd+K palette, so both rank identically.
 * Everything heavy (tokenizing documents, IDF, lengths) happened at build time.
 */
import type { Bm25Index as SerializedIndex } from './bm25';
import { STOPWORDS, containsPhrase, normalize, stem, stemmedSeq, wordTokens } from './text';

export interface DocHit {
  doc: number;
  score: number;
  /** Field names that matched, in field order. */
  fields: string[];
  /** Matched via the synonym / symptom map. */
  synonym: boolean;
}

export interface SearchOptions {
  /** Expand the last query word as a prefix (typing in a search box). Default true. */
  prefixLast?: boolean;
  /** Restrict to these doc indices. */
  filter?: (doc: number) => boolean;
  /** Names/aliases per doc (normalized), for exact and phrase boosts. */
  names?: ReadonlyArray<{ slug: string; term: string; aka: string }>;
}

export const BM25_K1 = 1.2;
export const BM25_B = 0.75;

/** A serialized index plus load-time derived lookups (sorted vocabulary, split synonym phrases). */
export type Bm25Index = SerializedIndex & { vocab: string[]; synSeqs: string[][] };

/** Derive load-time lookups once per isolate (vocab is not serialized: JS orders integer-like keys first). */
export function hydrateIndex<T extends SerializedIndex>(index: T): T & { vocab: string[]; synSeqs: string[][] } {
  return { ...index, vocab: Object.keys(index.postings).sort(), synSeqs: index.synonyms.map((s) => s.seq.split(' ')) };
}

const SYNONYM_BOOST = 6;
const MAX_PREFIX_EXPANSIONS = 24;

/** Lower bound in the sorted vocabulary (binary search). */
function lowerBound(vocab: readonly string[], key: string): number {
  let lo = 0;
  let hi = vocab.length;
  while (lo < hi) {
    const mid = (lo + hi) >>> 1;
    if (vocab[mid] < key) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}

/** Synonym entries whose phrase appears in the stemmed query sequence → doc → matched phrase. */
export function synonymHits(index: Bm25Index, seq: readonly string[]): Map<number, string> {
  const out = new Map<number, string>();
  index.synonyms.forEach((s, i) => {
    if (!containsPhrase(seq, index.synSeqs[i])) return;
    for (const d of s.docs) if (!out.has(d)) out.set(d, s.phrase);
  });
  return out;
}

/** Score `queryTokens` (already stemmed) with BM25F. Returns per-doc score and the fields hit. */
export function bm25f(index: Bm25Index, queryTokens: ReadonlyArray<{ tok: string; weight: number }>, filter?: (doc: number) => boolean) {
  const acc = new Map<number, { score: number; fieldMask: number; matched: Set<number> }>();
  queryTokens.forEach(({ tok, weight }, qi) => {
    const p = index.postings[tok];
    if (!p) return;
    const idf = index.idf[tok] ?? 0;
    let i = 0;
    while (i < p.length) {
      const doc = p[i];
      let tfw = 0;
      let mask = 0;
      while (i < p.length && p[i] === doc) {
        const f = p[i + 1];
        const tf = p[i + 2];
        const len = index.docLen[doc][f];
        tfw += (index.weights[f] * tf) / (1 - BM25_B + (BM25_B * len) / (index.avgLen[f] || 1));
        mask |= 1 << f;
        i += 3;
      }
      if (filter && !filter(doc)) continue;
      const s = (idf * (tfw * (BM25_K1 + 1))) / (tfw + BM25_K1);
      const cur = acc.get(doc) ?? { score: 0, fieldMask: 0, matched: new Set<number>() };
      cur.score += s * weight;
      cur.fieldMask |= mask;
      cur.matched.add(qi);
      acc.set(doc, cur);
    }
  });
  return acc;
}

export interface ParsedQuery {
  normalized: string;
  /** Distinct query words after stopword removal (falls back to all words). */
  words: string[];
  seq: string[];
}

export function parseQuery(query: string): ParsedQuery {
  const normalized = normalize(query);
  const raw = wordTokens(query);
  const meaningful = raw.filter((t) => !STOPWORDS.has(t));
  return { normalized, words: meaningful.length ? meaningful : raw, seq: stemmedSeq(query) };
}

/**
 * Ranked search over the index. Each query word matches whole stemmed tokens; only the last
 * word (the one being typed) also expands as a prefix ("fano" → fanout), so "late" never hits
 * "later". Exact slug/name and multi-word name/alias phrases get large boosts; symptom-map
 * phrases add a fixed boost. Documents matching more query words rank higher. Ties break on
 * catalog order.
 */
export function searchIndex(index: Bm25Index, query: string, opts: SearchOptions = {}): DocHit[] {
  const q = parseQuery(query);
  if (!q.normalized || !q.words.length) return [];
  const qTokens: Array<{ tok: string; weight: number; word: number }> = [];
  q.words.forEach((w, wi) => {
    const st = stem(w);
    if (index.postings[st]) qTokens.push({ tok: st, weight: 1, word: wi });
    const isLast = wi === q.words.length - 1 && opts.prefixLast !== false && w.length >= 2;
    if (isLast) {
      let i = lowerBound(index.vocab, w);
      let n = 0;
      while (i < index.vocab.length && index.vocab[i].startsWith(w) && n < MAX_PREFIX_EXPANSIONS) {
        if (index.vocab[i] !== st) qTokens.push({ tok: index.vocab[i], weight: 0.8, word: wi });
        i++;
        n++;
      }
    }
  });
  const scored = bm25f(index, qTokens, opts.filter);
  // Coverage counts query *words*, not expanded tokens.
  const wordsMatched = new Map<number, Set<number>>();
  for (const [doc, v] of scored) wordsMatched.set(doc, new Set([...v.matched].map((qi) => qTokens[qi].word)));

  const syn = synonymHits(index, q.seq);
  const docs = new Set<number>([...scored.keys(), ...[...syn.keys()].filter((d) => !opts.filter || opts.filter(d))]);
  const slugQ = q.normalized.replace(/\s+/g, '-');
  const phraseQ = q.normalized.replace(/-/g, ' ');
  const hits: DocHit[] = [];
  for (const doc of docs) {
    const s = scored.get(doc);
    let score = s?.score ?? 0;
    const name = opts.names?.[doc];
    if (name) {
      if (name.slug === slugQ || name.term === q.normalized) score += 100;
      else if (q.words.length > 1 && name.term.replace(/-/g, ' ').includes(phraseQ)) score += 30;
      else if (q.words.length > 1 && name.aka.replace(/-/g, ' ').includes(phraseQ)) score += 24;
    }
    const synPhrase = syn.get(doc);
    if (synPhrase) score += SYNONYM_BOOST * (synPhrase.includes(' ') ? 2 : 1);
    const coverage = syn.has(doc) ? 1 : (wordsMatched.get(doc)?.size ?? 0) / q.words.length;
    score *= 0.5 + 0.5 * coverage;
    if (score <= 0) continue;
    const fields = index.fields.filter((_, fi) => ((s?.fieldMask ?? 0) >> fi) & 1);
    hits.push({ doc, score: Math.round(score * 100) / 100, fields, synonym: syn.has(doc) });
  }
  hits.sort((a, b) => b.score - a.score || a.doc - b.doc);
  return hits;
}

const FIELD_LABEL: Record<string, string> = {
  term: 'name',
  aka: 'alias',
  trigger: 'symptom phrase',
  short: 'definition',
  definition: 'definition',
  anti: 'anti-pattern',
  voice: 'voice lineage',
};

export function matchReason(hit: DocHit): string {
  const labels = [...new Set([...(hit.synonym ? ['symptom map'] : []), ...hit.fields.map((f) => FIELD_LABEL[f] ?? f)])];
  return labels.length ? `Matched ${labels.slice(0, 3).join(', ')}` : 'Matched';
}

/** Names table for exact/phrase boosts, computed once per index. */
export function namesFor(entries: ReadonlyArray<{ slug: string; term: string; aka: readonly string[] }>) {
  return entries.map((e) => ({ slug: e.slug, term: normalize(e.term), aka: normalize(e.aka.join(' ; ')) }));
}
