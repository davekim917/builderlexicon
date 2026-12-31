/**
 * 0ms client search for the header search and its results page. Runs the same BM25F engine as
 * the Worker over the compact index (src/app/catalog.ts); hydrated lazily on first clientSearch()
 * so Worker cold starts never rebuild the browser BM25 index.
 */
import { SEARCH_INDEX } from '../generated/searchIndex';
import { hydrateClientIndex, type CompactEntry } from '../lib/search/clientIndex';
import { namesFor, searchIndex } from '../lib/search/engine';

let cachedIndex: ReturnType<typeof hydrateClientIndex> | undefined;
let cachedNames: ReturnType<typeof namesFor> | undefined;

function getClientRuntime() {
  if (!cachedIndex) {
    cachedIndex = hydrateClientIndex(SEARCH_INDEX);
    cachedNames = namesFor(cachedIndex.entries.map((e) => ({ slug: e.s, term: e.t, aka: e.a })));
  }
  return { index: cachedIndex, names: cachedNames! };
}

const flat = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');

/**
 * Ranked entries for `query`; empty query → []. Names that start with the text come first, spaces and hyphens aside and
 * shortest name leading, so "fan out" and "idempot" open on Fanout Join and Idempotency.
 */
export function clientSearch(query: string): CompactEntry[] {
  if (!query.trim()) return [];
  const { index, names } = getClientRuntime();
  const ranked = searchIndex(index, query, { names }).map((h) => index.entries[h.doc]);
  const q = flat(query);
  // Three letters are usually an acronym, which the ranking already puts first.
  if (q.length < 4) return ranked;
  const lead = index.entries.filter((e) => flat(e.t).startsWith(q)).sort((a, b) => a.t.length - b.t.length);
  const alias = ranked.filter((e) => e.a.some((n) => flat(n).startsWith(q)));
  // An exact name or alias already leads the ranking and stays there.
  const exact = ranked.slice(0, 1).filter((e) => [e.t, ...e.a].some((n) => flat(n) === q));
  return [...new Set([...exact, ...lead, ...alias, ...ranked])];
}
