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

/** Ranked entries for `query`. Empty query → []. */
export function clientSearch(query: string): CompactEntry[] {
  if (!query.trim()) return [];
  const { index, names } = getClientRuntime();
  return searchIndex(index, query, { names }).map((h) => index.entries[h.doc]);
}
