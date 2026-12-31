/**
 * The browser's catalog: the compact search index (src/generated/searchIndex.ts, decoded from the
 * packed form GET /api/search-index.json serves). SSR renders from the same module so
 * hydration matches. Nothing here imports src/data/terms — full records load per slug (termStore).
 */
import { SEARCH_INDEX } from '../generated/searchIndex';
import { plainText } from '../lib/prose';
import type { CompactEntry } from '../lib/search/clientIndex';

export type { CompactEntry };

export const ENTRIES: readonly CompactEntry[] = SEARCH_INDEX.entries.map((e) => (/[`—]/.test(e.t + e.sh) ? { ...e, t: plainText(e.t), sh: plainText(e.sh) } : e));

const bySlug = new Map(ENTRIES.map((e, i) => [e.s, i]));

export function getEntry(slug: string): CompactEntry | undefined {
  const i = bySlug.get(slug);
  return i === undefined ? undefined : ENTRIES[i];
}
