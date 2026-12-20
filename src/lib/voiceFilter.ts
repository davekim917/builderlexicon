/**
 * Domain × Voice filter model (v3 spec §1.4). Pure and client-safe: it works over any list of
 * `{ d, v }` entries (the compact search index in the browser, TERMS on the server), so the menu
 * counts, the zero-dead-end transition rules and URL parsing are one implementation everywhere.
 */
import { DOMAINS, getDomain, isDomainId } from '../data/domains';
import { VOICE_TAXONOMY_ORDER, getVoice, isVoiceId } from '../data/voices';
import type { DomainSlug, Voice, VoiceId } from '../data/types';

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

export interface VoiceOption {
  voice: Voice;
  /** Count shown on the row: live intersection in the pinned section, global count elsewhere. */
  count: number;
  /** Picking this row switches the domain back to All domains. */
  switchesDomain: boolean;
}

export interface VoiceGroup {
  domain: DomainSlug;
  label: string;
  options: VoiceOption[];
}

export interface VoiceMenu {
  /** "All voices" row count (domain total when a domain is active). */
  allCount: number;
  /** domain === 'all': one group per domain (canonical order). Otherwise: one pinned "Voices in <domain>" group. */
  primary: VoiceGroup[];
  /** Voices with no term in the active domain, grouped by their primary domain; empty when domain === 'all'. */
  other: VoiceGroup[];
}

const groupsFor = (voices: readonly VoiceId[], count: (v: VoiceId) => number, switchesDomain: boolean): VoiceGroup[] =>
  DOMAINS.map((d) => ({
    domain: d.id,
    label: d.name,
    options: voices
      .map((id) => getVoice(id)!)
      .filter((v) => v.primaryDomain === d.id)
      .map((voice) => ({ voice, count: count(voice.id), switchesDomain })),
  })).filter((g) => g.options.length > 0);

/** The menu model for the active domain (spec §1.4 rules 1–2). */
export function voiceMenu(m: VoiceMatrix, domain: DomainChoice): VoiceMenu {
  if (domain === 'all') {
    return { allCount: m.total, primary: groupsFor(VOICE_TAXONOMY_ORDER, (v) => countFor(m, 'all', v), false), other: [] };
  }
  // Pinned group: the domain's home voices lead, then guest voices with terms here (taxonomy order within each).
  const home = (v: VoiceId) => getVoice(v)!.primaryDomain === domain;
  const present = VOICE_TAXONOMY_ORDER.filter((v) => countFor(m, domain, v) > 0);
  const inDomain = [...present.filter(home), ...present.filter((v) => !home(v))];
  const elsewhere = VOICE_TAXONOMY_ORDER.filter((v) => countFor(m, domain, v) === 0);
  return {
    allCount: countFor(m, domain, 'all'),
    primary: [
      {
        domain,
        label: `Voices in ${getDomain(domain)!.name}`,
        options: inDomain.map((id) => ({ voice: getVoice(id)!, count: countFor(m, domain, id), switchesDomain: false })),
      },
    ],
    other: groupsFor(elsewhere, (v) => countFor(m, 'all', v), true),
  };
}

export interface FilterState {
  domain: DomainChoice;
  voice: VoiceChoice;
}

/**
 * Domain pill clicked (rule 3): keep the voice when the new domain has ≥ 1 of its terms,
 * otherwise reset it to All voices — the newer explicit intent wins, never a 0-result grid.
 */
export function applyDomainChange(m: VoiceMatrix, state: FilterState, domain: DomainChoice): FilterState & { voiceReset: boolean } {
  const voiceReset = state.voice !== 'all' && domain !== 'all' && countFor(m, domain, state.voice) === 0;
  return { domain, voice: voiceReset ? 'all' : state.voice, voiceReset };
}

/**
 * Voice picked (rule 2). A voice from the secondary "other domains" section — or any voice with no
 * term in the active domain — switches the domain to All domains and returns the 1-line notice.
 */
export function applyVoicePick(m: VoiceMatrix, state: FilterState, voice: VoiceChoice): FilterState & { notice: string | null } {
  if (voice === 'all' || state.domain === 'all' || countFor(m, state.domain, voice) > 0) return { domain: state.domain, voice, notice: null };
  const n = countFor(m, 'all', voice);
  return { domain: 'all', voice, notice: `Showing all ${n} ${getVoice(voice)!.label} ${n === 1 ? 'term' : 'terms'} across all domains` };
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
