import type { CompactEntry } from './catalog';

/** Titles that start with a digit sort last ("~" is after "z"), so A to Z opens on A. */
const sortKey = (e: CompactEntry) => e.t.toLowerCase().replace(/^[^a-z0-9]+/, '').replace(/^(?=\d)/, '~');
/** Plain code-unit order: the server and every browser locale must agree or hydration breaks. */
export const byTitle = (a: CompactEntry, b: CompactEntry) => {
  const x = sortKey(a);
  const y = sortKey(b);
  return x < y ? -1 : x > y ? 1 : 0;
};
/** First letter a term is filed under; titles that start with a digit go under "#". */
export const letterOf = (e: CompactEntry) => {
  const c = sortKey(e)[0] ?? '#';
  return c >= 'a' && c <= 'z' ? c.toUpperCase() : '#';
};
export const LETTERS = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ#'];
