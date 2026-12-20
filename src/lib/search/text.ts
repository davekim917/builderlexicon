/**
 * Tokenizer shared by the build-time index compiler (scripts/build-index.ts), the Worker search
 * engine and the client Cmd+K search — one definition so build-time postings and runtime query
 * tokens always agree.
 */

export const STOPWORDS = new Set(
  (
    'a an the and or but of to in on for with by from at as is are was were be been being it its this that these those ' +
    'we our us you your i me my they them their he she his her not no so if then than into onto over under about ' +
    'can could should would will just also very more most some any all each every per via how what which who when where why ' +
    'do does did done make makes made build builds building want need get gets use using used help please let lets'
  ).split(' '),
);

/** Lower-case, strip punctuation (keeps / _ - inside tokens), collapse whitespace. */
export function normalize(text: string): string {
  return text
    .toLowerCase()
    .replace(/[’']/g, '')
    .replace(/[^a-z0-9/_\-^@%+.\s]/g, ' ')
    .replace(/(^|\s)[-.]+|[-.]+(?=\s|$)/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Tiny deterministic suffix stemmer — enough to match cancel/cancels/canceled, forecast/forecasting. */
export function stem(token: string): string {
  let t = token;
  let strippedIng = false;
  let strippedEd = false;
  if (t.length > 5 && t.endsWith('ing')) {
    const base = t.slice(0, -3);
    if (/[aeiouy]/.test(base)) {
      t = base;
      strippedIng = true;
    }
  } else if (t.length > 5 && t.endsWith('ied')) {
    t = t.slice(0, -3) + 'y';
  } else if (t.length > 4 && t.endsWith('ed') && !t.endsWith('eed') && t !== 'cuped') {
    const base = t.slice(0, -2);
    if (/[aeiouy]/.test(base)) {
      t = base;
      strippedEd = true;
    }
  } else if (t.length > 4 && t.endsWith('ies')) {
    t = t.slice(0, -3) + 'y';
  } else if (t.length > 3 && t.endsWith('es') && /(ss|x|ch|sh)es$/.test(t) && t !== 'caches') {
    t = t.slice(0, -2);
  } else if (t.length > 3 && t.endsWith('s') && !t.endsWith('ss') && !t.endsWith('us') && !t.endsWith('is')) {
    t = t.slice(0, -1);
  }

  let undoubled = false;
  if (strippedIng || strippedEd) {
    if (t.length >= 4 && /([gn])\1$/.test(t)) {
      t = t.slice(0, -1);
      undoubled = true;
    } else if (t.length > 5 && /(?:ell|troll)$/.test(t)) {
      t = t.slice(0, -1);
      undoubled = true;
    }
    if (
      !undoubled &&
      t !== 'sync' &&
      (/(?:[^eo]at|creat|ideat|bl|pl|iz|dg|rg|uc|rc|nc|cach|renam|delet|degrad|ignor|rout|pars)$/.test(t) ||
        /^[^aeiouy]*[aeiouy][bcdfghjklmnpqrstvz]$/.test(t))
    ) {
      t += 'e';
    }
  }
  if (t === 'dedupe') return 'dedup';
  return t;
}

export function tokens(text: string): string[] {
  return normalize(text).split(/[\s-]+/).filter(Boolean);
}

/** Word tokens for indexing: split on any non-alphanumeric (so "fanout-join" → fanout, join). */
export function wordTokens(text: string): string[] {
  return normalize(text).split(/[^a-z0-9]+/).filter(Boolean);
}

/** Stemmed, stopword-free index terms. */
export function indexTokens(text: string): string[] {
  return wordTokens(text)
    .filter((t) => t.length > 1 && !STOPWORDS.has(t))
    .map(stem);
}

/** Stemmed token sequence (stopwords kept) for phrase matching. */
export function stemmedSeq(text: string): string[] {
  return tokens(text).map(stem);
}

/** True when `phrase` appears as a contiguous token sequence inside `haystack`. */
export function containsPhrase(haystack: readonly string[], phrase: readonly string[]): boolean {
  if (!phrase.length || phrase.length > haystack.length) return false;
  outer: for (let i = 0; i <= haystack.length - phrase.length; i++) {
    for (let j = 0; j < phrase.length; j++) if (haystack[i + j] !== phrase[j]) continue outer;
    return true;
  }
  return false;
}

export function levenshtein(a: string, b: string): number {
  const dp = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let prev = dp[0];
    dp[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const tmp = dp[j];
      dp[j] = Math.min(dp[j] + 1, dp[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = tmp;
    }
  }
  return dp[b.length];
}

/**
 * Optimal String Alignment (restricted Damerau-Levenshtein) distance with optional `maxDist` early exit.
 * Treats adjacent transpositions (e.g. "fanuot" ↔ "fanout", "chrun" ↔ "churn") as 1 edit.
 */
let dlBufSize = 64;
let dlPrevPrev = new Int32Array(dlBufSize);
let dlPrev = new Int32Array(dlBufSize);
let dlCurr = new Int32Array(dlBufSize);

export function damerauLevenshtein(a: string, b: string, maxDist = Infinity): number {
  const al = a.length;
  const bl = b.length;
  if (Math.abs(al - bl) > maxDist) return maxDist + 1;
  if (a === b) return 0;
  if (al === 0) return bl;
  if (bl === 0) return al;

  if (bl + 1 > dlBufSize) {
    dlBufSize = Math.max(64, bl + 1);
    dlPrevPrev = new Int32Array(dlBufSize);
    dlPrev = new Int32Array(dlBufSize);
    dlCurr = new Int32Array(dlBufSize);
  }
  let prevPrev = dlPrevPrev;
  let prev = dlPrev;
  let curr = dlCurr;
  for (let j = 0; j <= bl; j++) prev[j] = j;

  for (let i = 1; i <= al; i++) {
    curr[0] = i;
    let rowMin = i;
    const ai = a.charCodeAt(i - 1);
    for (let j = 1; j <= bl; j++) {
      const bj = b.charCodeAt(j - 1);
      const cost = ai === bj ? 0 : 1;
      let v = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);
      if (i > 1 && j > 1 && ai === b.charCodeAt(j - 2) && a.charCodeAt(i - 2) === bj) {
        const trans = prevPrev[j - 2] + 1;
        if (trans < v) v = trans;
      }
      curr[j] = v;
      if (v < rowMin) rowMin = v;
    }
    if (rowMin > maxDist) return maxDist + 1;
    const tmp = prevPrev;
    prevPrev = prev;
    prev = curr;
    curr = tmp;
  }
  return prev[bl];
}
