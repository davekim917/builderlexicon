/**
 * Worker-only replacement for src/generated/searchIndex.ts (aliased in scripts/build-worker.mjs).
 * The Worker already bundles TERMS and SYNONYMS, so deriving the compact client index and card
 * archetypes on demand avoids duplicating ~296 KiB raw (~91 KiB gz) inside dist/worker.js
 * without pulling build-time catalog metadata (src/data/catalog.ts) into the runtime bundle.
 */
import { BRAND } from '../config/brand';
import { TERMS } from '../data/terms';
import { SYNONYMS } from '../data/synonyms';
import type { DemoArchetypeId } from '../data/types';
import { CLIENT_AKA_MAX, packClientIndex, type ClientIndex, type PackedClientIndex } from './search/clientIndex';

const slugIdx = new Map(TERMS.map((t, i) => [t.slug, i]));
const syn: Array<[string, number[]]> = [];
for (const s of SYNONYMS) {
  const docs = s.slugs.map((slug) => slugIdx.get(slug)).filter((x): x is number => x !== undefined);
  if (!docs.length) continue;
  for (const phrase of s.phrases) syn.push([phrase, docs]);
}

export const SEARCH_INDEX: ClientIndex = {
  version: BRAND.version,
  count: TERMS.length,
  entries: TERMS.map((t) => ({
    s: t.slug,
    t: t.term,
    a: t.aka.slice(0, CLIENT_AKA_MAX),
    d: t.domain,
    v: t.voiceLineage.voiceId,
    sh: t.short,
  })),
  syn,
};

export const CARD_ARCHETYPES: DemoArchetypeId[] = TERMS.map((t) => t.demoConfig.archetype);

let packed: PackedClientIndex | undefined;
/** Wire form for /api/search-index.json, packed on first request rather than at cold start. */
export function getPackedSearchIndex(): PackedClientIndex {
  return (packed ??= packClientIndex(SEARCH_INDEX));
}
