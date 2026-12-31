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
 * Ranked entries for `query`; empty query → []. Names that match once spaces and hyphens are ignored come first, so
 * "fan out" finds Fanout Join.
 */
export function clientSearch(query: string): CompactEntry[] {
  if (!query.trim()) return [];
  const { index, names } = getClientRuntime();
  const ranked = searchIndex(index, query, { names }).map((h) => index.entries[h.doc]);
  const q = flat(query);
  if (q.length < 4) return ranked;
  const starts = (e: CompactEntry) => [e.t, ...e.a].some((n) => flat(n).startsWith(q));
  const first = [...ranked.filter(starts), ...index.entries.filter((e) => starts(e) && !ranked.includes(e))];
  return first.length ? [...new Set([...first, ...ranked])] : ranked;
}
