/**
 * The browser's catalog: the compact search index (src/generated/searchIndex.ts, decoded from the
 * packed form GET /api/search-index.json serves) plus the card archetype sidecar. SSR renders from the same module so
 * hydration matches. Nothing here imports src/data/terms — full records load per slug (termStore).
 */
import { CARD_ARCHETYPES, SEARCH_INDEX } from '../generated/searchIndex';
import { DOMAIN_IDS } from '../data/domains';
import type { DemoArchetypeId, DomainSlug } from '../data/types';
import type { CompactEntry } from '../lib/search/clientIndex';
import { buildVoiceMatrix } from '../lib/voiceFilter';

export type { CompactEntry };

export const ENTRIES: readonly CompactEntry[] = SEARCH_INDEX.entries;
export const TOTAL_TERMS = ENTRIES.length;
export const MATRIX = buildVoiceMatrix(ENTRIES);

const bySlug = new Map(ENTRIES.map((e, i) => [e.s, i]));

export function getEntry(slug: string): CompactEntry | undefined {
  const i = bySlug.get(slug);
  return i === undefined ? undefined : ENTRIES[i];
}

export function archetypeOf(slug: string): DemoArchetypeId | undefined {
  const i = bySlug.get(slug);
  return i === undefined ? undefined : CARD_ARCHETYPES[i];
}

export function domainCount(domain: DomainSlug): number {
  return MATRIX.byDomain.get(domain) ?? 0;
}

/**
 * Unfiltered browse order: round-robin across every domain (1st term of each domain, then the
 * 2nd, …), so the first page is a cross-section of every domain rather than one domain's list.
 */
export const BROWSE_ORDER: readonly CompactEntry[] = (() => {
  const queues = DOMAIN_IDS.map((d) => ENTRIES.filter((e) => e.d === d));
  const out: CompactEntry[] = [];
  for (let i = 0; out.length < ENTRIES.length; i++) for (const q of queues) if (q[i]) out.push(q[i]);
  return out;
})();
