/**
 * Runtime BM25F scorer over a precompiled index (src/generated/*). Shared by the Worker
 * (search_terms, reframe_request, REST) and the client Cmd+K palette, so both rank identically.
 * Everything heavy (tokenizing documents, IDF, lengths) happened at build time.
 */
import type { Bm25Index as SerializedIndex } from './bm25';
import { STOPWORDS, containsPhrase, damerauLevenshtein, indexTokens, normalize, stem, stemmedSeq, wordTokens } from './text';

export interface DocHit {
  doc: number;
  score: number;
  /** Field names that matched, in field order. */
  fields: string[];
  /** Matched via the synonym / symptom map. */
  synonym: boolean;
  /** Matched via edit-distance typo fallback. */
  fuzzy?: boolean;
}

export interface NameEntry {
  slug: string;
  term: string;
  aka: string;
  /** Precomputed hyphen-to-space forms for multi-word substring boosts without per-query regexes. */
  termSpaced?: string;
  akaSpaced?: string;
  /** Individual normalized aliases for exact-alias boosts. */
  akaList?: readonly string[];
  /** Leading or parenthetical acronym token of the canonical term (e.g. "mer", "rrf", "cdc"). */
  acronyms?: readonly string[];
}

export interface SearchOptions {
  /** Expand the last query word as a prefix (typing in a search box). Default true. */
  prefixLast?: boolean;
  /** Restrict to these doc indices. */
  filter?: (doc: number) => boolean;
  /** Names/aliases per doc (normalized), for exact and phrase boosts. */
  names?: ReadonlyArray<NameEntry>;
}

export const BM25_K1 = 1.2;
export const BM25_B = 0.75;

function letterMask(s: string): number {
  let m = 0;
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i) - 97;
    if (c >= 0 && c < 26) m |= 1 << c;
  }
  return m;
}

function popcountSmall(x: number): number {
  let n = 0;
  let v = x;
  while (v) {
    v &= v - 1;
    n++;
  }
  return n;
}

/** A serialized index plus load-time derived lookups (sorted vocabulary, split synonym phrases). */
export type Bm25Index = SerializedIndex & {
  vocab: string[];
  synSeqs: string[][];
  /** Deduplicated non-stopword stems per synonym phrase for bag-of-words symptom matching. */
  synContent: string[][];
  /** Vocabulary bucketed by token length with precomputed letter bitmasks for fast exact edit-distance prefiltering. */
  vocabByLen: Map<number, Array<{ tok: string; mask: number }>>;
  synBySeqTok: Map<string, number[]>;
  synByContentTok: Map<string, number[]>;
  /** All stems known across postings and synonym phrases (never rewritten by OOV typo correction). */
  knownTokens: Set<string>;
};

/** Derive load-time lookups once per isolate (vocab is not serialized: JS orders integer-like keys first). */
export function hydrateIndex<T extends SerializedIndex>(
  index: T,
): T & {
  vocab: string[];
  synSeqs: string[][];
  synContent: string[][];
  vocabByLen: Map<number, Array<{ tok: string; mask: number }>>;
  synBySeqTok: Map<string, number[]>;
  synByContentTok: Map<string, number[]>;
  knownTokens: Set<string>;
} {
  const vocab = Object.keys(index.postings).sort();
  const knownTokens = new Set<string>(vocab);
  const vocabByLen = new Map<number, Array<{ tok: string; mask: number }>>();
  for (const v of vocab) {
    if (v.length < 3) continue;
    let bucket = vocabByLen.get(v.length);
    if (!bucket) {
      bucket = [];
      vocabByLen.set(v.length, bucket);
    }
    bucket.push({ tok: v, mask: letterMask(v) });
  }
  const synSeqs = index.synonyms.map((s) => s.seq.split(' '));
  const synContent = index.synonyms.map((s) => [...new Set(indexTokens(s.phrase))]);
  const synBySeqTok = new Map<string, number[]>();
  const synByContentTok = new Map<string, number[]>();
  for (let i = 0; i < synSeqs.length; i++) {
    for (const tok of synSeqs[i]) knownTokens.add(tok);
    for (const tok of synContent[i]) knownTokens.add(tok);
    const firstSeq = synSeqs[i][0];
    if (firstSeq) {
      let arr = synBySeqTok.get(firstSeq);
      if (!arr) synBySeqTok.set(firstSeq, (arr = []));
      arr.push(i);
    }
    const content = synContent[i];
    if (content.length >= 2) {
      const firstC = content[0];
      let arr = synByContentTok.get(firstC);
      if (!arr) synByContentTok.set(firstC, (arr = []));
      arr.push(i);
    }
  }
  return {
    ...index,
    vocab,
    synSeqs,
    synContent,
    vocabByLen,
    synBySeqTok,
    synByContentTok,
    knownTokens,
  };
}

const SYNONYM_BOOST = 8;
const MAX_PREFIX_EXPANSIONS = 24;
const MAX_FUZZY_EXPANSIONS = 6;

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
  const candidateIdx = new Set<number>();
  for (let k = 0; k < seq.length; k++) {
    const list = index.synBySeqTok.get(seq[k]);
    if (list) for (let j = 0; j < list.length; j++) candidateIdx.add(list[j]);
  }
  for (const i of [...candidateIdx].sort((a, b) => a - b)) {
    if (!containsPhrase(seq, index.synSeqs[i])) continue;
    const s = index.synonyms[i];
    for (const d of s.docs) if (!out.has(d)) out.set(d, s.phrase);
  }
  return out;
}

/**
 * Scored synonym matches for ranked search: exact contiguous phrase match gets full boost;
 * multi-word symptom phrases whose non-stopword stems all appear in the query get a token-set boost.
 * Priority order within `s.docs` applies a gentle decay so primary targets rank ahead of secondary ones
 * consistently across both server and client indexes.
 */
function synonymScores(index: Bm25Index, seq: readonly string[], queryStems: ReadonlySet<string>): Map<number, number> {
  const out = new Map<number, number>();
  const candidateIdx = new Set<number>();
  for (let k = 0; k < seq.length; k++) {
    const list = index.synBySeqTok.get(seq[k]);
    if (list) for (let j = 0; j < list.length; j++) candidateIdx.add(list[j]);
  }
  for (const tok of queryStems) {
    const list = index.synByContentTok.get(tok);
    if (list) for (let j = 0; j < list.length; j++) candidateIdx.add(list[j]);
  }
  for (const i of candidateIdx) {
    const s = index.synonyms[i];
    const synSeq = index.synSeqs[i];
    let strength = 0;
    if (containsPhrase(seq, synSeq)) {
      strength = synSeq.length > 1 ? 2.0 : 1.0;
    } else {
      const content = index.synContent[i];
      if (content.length >= 2 && content.every((t) => queryStems.has(t))) {
        strength = 1.6;
      }
    }
    if (!strength) continue;
    s.docs.forEach((d, pos) => {
      const boost = SYNONYM_BOOST * strength * Math.max(0.95, 1 - pos * 0.01);
      const prev = out.get(d) ?? 0;
      if (boost > prev) out.set(d, boost);
    });
  }
  return out;
}

/** Fast bounded Damerau-Levenshtein lookup over the sorted vocabulary for a misspelled token. */
function fuzzyExpand(index: Bm25Index, word: string, maxDist: number): Array<{ tok: string; dist: number }> {
  const st = stem(word);
  const targets = st === word ? [{ tok: word, mask: letterMask(word) }] : [
    { tok: st, mask: letterMask(st) },
    { tok: word, mask: letterMask(word) },
  ];
  const best: Array<{ tok: string; dist: number; idf: number }> = [];

  const minLen = Math.max(3, Math.min(...targets.map((t) => t.tok.length)) - maxDist);
  const maxLen = Math.max(...targets.map((t) => t.tok.length)) + maxDist;
  for (let len = minLen; len <= maxLen; len++) {
    const bucket = index.vocabByLen.get(len);
    if (!bucket) continue;
    for (let vi = 0; vi < bucket.length; vi++) {
      const { tok: v, mask: vMask } = bucket[vi];
      let d = maxDist + 1;
      for (let ti = 0; ti < targets.length; ti++) {
        const { tok: t, mask: tMask } = targets[ti];
        if (Math.abs(len - t.length) > maxDist) continue;
        // Exact lower bound: each edit changes at most 1 distinct letter bit on either side.
        if (popcountSmall(tMask & ~vMask) > maxDist || popcountSmall(vMask & ~tMask) > maxDist) continue;
        const cand = damerauLevenshtein(t, v, maxDist);
        if (cand < d) d = cand;
      }
      if (d <= maxDist) {
        best.push({ tok: v, dist: d, idf: index.idf[v] ?? 0 });
      }
    }
  }
  if (!best.length) return [];
  best.sort((a, b) => a.dist - b.dist || b.idf - a.idf || (a.tok < b.tok ? -1 : 1));
  const minDist = best[0].dist;
  return best
    .filter((b) => b.dist === minDist)
    .slice(0, MAX_FUZZY_EXPANSIONS)
    .map(({ tok, dist }) => ({ tok, dist }));
}

/**
 * Conservative single-token OOV typo correction for grounding/reframing queries.
 * Only corrects words >= 5 chars that have zero postings in the vocabulary, preferring
 * edit distance 1 (or distance 2 on words >= 8 chars with matching initial letter) so
 * everyday off-domain words never falsely snap to domain terms.
 */
export function correctOovToken(index: Bm25Index, word: string): string | null {
  if (word.length < 5 || !/^[a-z]+$/.test(word) || STOPWORDS.has(word)) return null;
  const st = stem(word);
  if (index.knownTokens.has(st) || index.knownTokens.has(word)) return null;
  const maxDist = word.length >= 8 ? 2 : 1;
  const hits = fuzzyExpand(index, word, maxDist);
  if (!hits.length) return null;
  const top = hits[0];
  if (top.tok.length < 5) return null;
  if (top.dist === 1) return top.tok;
  if (top.dist === 2 && word.length >= 8 && top.tok.length >= 6 && word[0] === top.tok[0]) return top.tok;
  return null;
}

// postings / idf are plain objects keyed by user-supplied tokens: "constructor" must not hit Object.prototype.
const hasOwn = (o: object, k: string) => Object.prototype.hasOwnProperty.call(o, k);

export interface Bm25Acc {
  score: number;
  fieldMask: number;
  wordMask: number;
  extraWords: Set<number> | null;
  titleWordMask: number;
  identityWordMask: number;
  extraIdentityWords: Set<number> | null;
  fuzzy: boolean;
}

/** Score `queryTokens` (already stemmed) with BM25F. Uses 30-bit word masks to avoid per-doc Set allocations. */
export function bm25f(
  index: Bm25Index,
  queryTokens: ReadonlyArray<{ tok: string; weight: number; word?: number; fuzzy?: boolean }>,
  filter?: (doc: number) => boolean,
) {
  const acc = new Map<number, Bm25Acc>();
  for (let qi = 0; qi < queryTokens.length; qi++) {
    const { tok, weight, word, fuzzy } = queryTokens[qi];
    if (!hasOwn(index.postings, tok)) continue;
    const p = index.postings[tok];
    const idf = hasOwn(index.idf, tok) ? index.idf[tok] : 0;
    const wIdx = word ?? qi;
    const wordBit = wIdx < 30 ? 1 << wIdx : 0;
    const titleBit = word !== undefined && word < 30 ? 1 << word : 0;
    let i = 0;
    while (i < p.length) {
      const doc = p[i];
      let tfw = 0;
      let mask = 0;
      const docLens = index.docLen[doc];
      while (i < p.length && p[i] === doc) {
        const f = p[i + 1];
        const tf = p[i + 2];
        const len = docLens[f];
        tfw += (index.weights[f] * tf) / (1 - BM25_B + (BM25_B * len) / (index.avgLen[f] || 1));
        mask |= 1 << f;
        i += 3;
      }
      if (filter && !filter(doc)) continue;
      const s = (idf * (tfw * (BM25_K1 + 1))) / (tfw + BM25_K1);
      let cur = acc.get(doc);
      if (!cur) {
        cur = {
          score: 0,
          fieldMask: 0,
          wordMask: 0,
          extraWords: null,
          titleWordMask: 0,
          identityWordMask: 0,
          extraIdentityWords: null,
          fuzzy: false,
        };
        acc.set(doc, cur);
      }
      cur.score += s * weight;
      cur.fieldMask |= mask;
      if (wordBit) cur.wordMask |= wordBit;
      else {
        if (!cur.extraWords) cur.extraWords = new Set<number>();
        cur.extraWords.add(wIdx);
      }
      if (mask & 1) cur.titleWordMask |= titleBit;
      if (mask & 3) {
        if (wordBit) cur.identityWordMask |= wordBit;
        else {
          if (!cur.extraIdentityWords) cur.extraIdentityWords = new Set<number>();
          cur.extraIdentityWords.add(wIdx);
        }
      }
      if (fuzzy) cur.fuzzy = true;
    }
  }
  return acc;
}

export function bm25MatchedCount(entry: Bm25Acc | undefined): number {
  if (!entry) return 0;
  return popcountSmall(entry.wordMask) + (entry.extraWords ? entry.extraWords.size : 0);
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
 * word (the one being typed) also expands as a prefix ("fano" → fanout), with reduced weight
 * when an exact token already exists so acronyms like "MER" or "RAG" never lose to "merge"/"ragged".
 * Unmatched query words (typos) fall back to bounded Damerau-Levenshtein over the vocabulary.
 * Exact slug/name/alias matches and multi-word name/alias phrases get large boosts; symptom-map
 * phrases add a priority-weighted boost. Ties break on catalog order.
 */
export function searchIndex(index: Bm25Index, query: string, opts: SearchOptions = {}): DocHit[] {
  const q = parseQuery(query);
  if (!q.normalized || !q.words.length) return [];

  const qTokens: Array<{ tok: string; weight: number; word: number; fuzzy?: boolean }> = [];
  const queryStems = new Set<string>();
  let usedFuzzy = false;

  q.words.forEach((w, wi) => {
    const st = stem(w);
    const hasExact = hasOwn(index.postings, st);
    let matchedWord = false;
    if (hasExact) {
      qTokens.push({ tok: st, weight: 1, word: wi });
      queryStems.add(st);
      matchedWord = true;
    }
    const isLast = wi === q.words.length - 1 && opts.prefixLast !== false && w.length >= 2;
    if (isLast) {
      // Lower prefix weight when the exact token already exists so "mer" doesn't lose to "merge".
      const prefixWeight = hasExact ? 0.2 : 0.8;
      let i = lowerBound(index.vocab, w);
      let n = 0;
      while (i < index.vocab.length && index.vocab[i].startsWith(w) && n < MAX_PREFIX_EXPANSIONS) {
        if (index.vocab[i] !== st) {
          qTokens.push({ tok: index.vocab[i], weight: prefixWeight, word: wi });
          matchedWord = true;
        }
        i++;
        n++;
      }
    }
    // Per-word edit-distance fallback on short queries (≤ 3 words) when a word (len >= 4) had 0 postings.
    if (!matchedWord && w.length >= 4 && q.words.length <= 3) {
      const maxDist = w.length >= 7 ? 2 : 1;
      const fuzzy = fuzzyExpand(index, w, maxDist);
      for (const f of fuzzy) {
        qTokens.push({ tok: f.tok, weight: f.dist === 1 ? 0.75 : 0.45, word: wi, fuzzy: true });
        queryStems.add(f.tok);
        usedFuzzy = true;
      }
    }
  });

  // Zero-hit rescue when nothing matched at all (covers 3-char typos and longer typo-only queries).
  if (!qTokens.length) {
    q.words.forEach((w, wi) => {
      if (w.length < 3) return;
      const fuzzy = fuzzyExpand(index, w, w.length >= 7 ? 2 : 1);
      for (const f of fuzzy) {
        qTokens.push({ tok: f.tok, weight: 0.7, word: wi, fuzzy: true });
        queryStems.add(f.tok);
        usedFuzzy = true;
      }
    });
  }

  const scored = bm25f(index, qTokens, opts.filter);
  const distinctQueryWords = new Set(q.words.map(stem)).size;
  const fullTitleMask = distinctQueryWords >= 2 && q.words.length <= 30 ? (1 << q.words.length) - 1 : 0;

  const syn = synonymScores(index, q.seq, queryStems);
  const slugQ = q.normalized.replace(/\s+/g, '-');
  const phraseQ = q.normalized.replace(/-/g, ' ');
  const multiWord = q.words.length > 1;
  const singleWord = q.words.length === 1;
  const invWordCount = 1 / q.words.length;
  const hits: DocHit[] = [];

  const pushHit = (doc: number, s: Bm25Acc | undefined, synBoost: number | undefined) => {
    let score = s?.score ?? 0;
    const name = opts.names?.[doc];
    if (name) {
      if (name.slug === slugQ || name.term === q.normalized) score += 100;
      else if (singleWord && name.acronyms?.includes(q.normalized)) score += name.akaList?.includes(q.normalized) ? 98 : 95;
      else if (name.akaList?.includes(q.normalized)) score += 80;
      else if (multiWord && (name.termSpaced ?? name.term.replace(/-/g, ' ')).includes(phraseQ)) score += 30;
      else if (multiWord && (name.akaSpaced ?? name.aka.replace(/-/g, ' ')).includes(phraseQ)) score += 24;
      else if (fullTitleMask && s && (s.titleWordMask & fullTitleMask) === fullTitleMask) score += 16;
    }
    if (synBoost) score += synBoost;
    const coverage = synBoost ? 1 : bm25MatchedCount(s) * invWordCount;
    score *= 0.5 + 0.5 * coverage;
    if (score <= 0) return;
    const mask = s?.fieldMask ?? 0;
    const fields: string[] = [];
    for (let fi = 0; fi < index.fields.length; fi++) if ((mask >> fi) & 1) fields.push(index.fields[fi]);
    hits.push({
      doc,
      score: Math.round(score * 100) / 100,
      fields,
      synonym: Boolean(synBoost),
      ...(usedFuzzy && s?.fuzzy ? { fuzzy: true } : {}),
    });
  };

  for (const [doc, s] of scored) pushHit(doc, s, syn.get(doc));
  for (const [doc, synBoost] of syn) {
    if (scored.has(doc)) continue;
    if (opts.filter && !opts.filter(doc)) continue;
    pushHit(doc, undefined, synBoost);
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
  const labels = [
    ...new Set([
      ...(hit.synonym ? ['symptom map'] : []),
      ...(hit.fuzzy ? ['typo correction'] : []),
      ...hit.fields.map((f) => FIELD_LABEL[f] ?? f),
    ]),
  ];
  return labels.length ? `Matched ${labels.slice(0, 3).join(', ')}` : 'Matched';
}

/** Names table for exact/phrase boosts, computed once per index. */
export function namesFor(entries: ReadonlyArray<{ slug: string; term: string; aka: readonly string[] }>): NameEntry[] {
  return entries.map((e) => {
    const term = normalize(e.term);
    const akaList = e.aka.map((a) => normalize(a)).filter(Boolean);
    const acronyms: string[] = [];
    const lead = term.split(/[\s(:-]+/)[0];
    if (lead && lead.length >= 2 && lead.length <= 6) acronyms.push(lead);
    const paren = e.term.match(/\(([A-Za-z0-9/\-]{2,8})\)/g);
    if (paren) {
      for (const m of paren) {
        const inner = normalize(m.slice(1, -1));
        if (inner && !acronyms.includes(inner)) acronyms.push(inner);
      }
    }
    const aka = akaList.join(' ; ');
    return { slug: e.slug, term, aka, termSpaced: term.replace(/-/g, ' '), akaSpaced: aka.replace(/-/g, ' '), akaList, acronyms };
  });
}
