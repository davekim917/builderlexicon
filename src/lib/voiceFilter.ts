/**
 * Domain × Voice filter model (v3 spec §1.4). Pure and client-safe: it works over any list of
 * `{ d, v }` entries (the compact search index in the browser, TERMS on the server), so the
 * zero-dead-end transition rules and URL parsing are one implementation everywhere. The page has no
 * voice picker: a voice only arrives through a shared ?voice= link, and the visitor can clear it.
 */
import { isDomainId } from '../data/domains';
import { isVoiceId } from '../data/voices';
import type { DomainSlug, VoiceId } from '../data/types';

export type DomainChoice = 'all' | DomainSlug;
export type VoiceChoice = 'all' | VoiceId;

export interface VoiceMatrix {
  total: number;
  byDomain: ReadonlyMap<DomainSlug, number>;
  byVoice: ReadonlyMap<VoiceId, number>;
  /** key `${domain}|${voice}` → live intersection count */
  cell: ReadonlyMap<string, number>;
}

export function buildVoiceMatrix(entries: ReadonlyArray<{ d: DomainSlug; v: VoiceId }>): VoiceMatrix {
  const byDomain = new Map<DomainSlug, number>();
  const byVoice = new Map<VoiceId, number>();
  const cell = new Map<string, number>();
  for (const { d, v } of entries) {
    byDomain.set(d, (byDomain.get(d) ?? 0) + 1);
    byVoice.set(v, (byVoice.get(v) ?? 0) + 1);
    const k = `${d}|${v}`;
    cell.set(k, (cell.get(k) ?? 0) + 1);
  }
  return { total: entries.length, byDomain, byVoice, cell };
}

/** Terms matching domain AND voice ('all' = no constraint on that axis). */
export function countFor(m: VoiceMatrix, domain: DomainChoice, voice: VoiceChoice): number {
  if (domain === 'all' && voice === 'all') return m.total;
  if (domain === 'all') return m.byVoice.get(voice as VoiceId) ?? 0;
  if (voice === 'all') return m.byDomain.get(domain) ?? 0;
  return m.cell.get(`${domain}|${voice}`) ?? 0;
}

export interface FilterState {
  domain: DomainChoice;
  voice: VoiceChoice;
}

/**
 * Topic picked: keep the voice when the new domain has ≥ 1 of its terms,
 * otherwise reset it to All voices — the newer explicit intent wins, never a 0-result grid.
 */
export function applyDomainChange(m: VoiceMatrix, state: FilterState, domain: DomainChoice): FilterState & { voiceReset: boolean } {
  const voiceReset = state.voice !== 'all' && domain !== 'all' && countFor(m, domain, state.voice) === 0;
  return { domain, voice: voiceReset ? 'all' : state.voice, voiceReset };
}

/** Validate untrusted filter input (URL params): unknown values drop, a 0-result pair drops the voice. */
export function normalizeFilters(m: VoiceMatrix, domain: string | null | undefined, voice: string | null | undefined, fixedDomain?: DomainSlug): FilterState {
  const d: DomainChoice = fixedDomain ?? (isDomainId(domain) ? domain : 'all');
  const v: VoiceChoice = isVoiceId(voice) ? voice : 'all';
  return { domain: d, voice: v !== 'all' && countFor(m, d, v) === 0 ? 'all' : v };
}

/** `?domain=&voice=` query string for shareable links ('' when unfiltered). The domain is omitted on /domains/:slug. */
export function filterQuery(state: { domain: DomainChoice | 'saved'; voice: VoiceChoice }, includeDomain = true): string {
  const p = new URLSearchParams();
  if (includeDomain && state.domain !== 'all' && state.domain !== 'saved') p.set('domain', state.domain);
  if (state.voice !== 'all') p.set('voice', state.voice);
  const s = p.toString();
  return s ? `?${s}` : '';
}
