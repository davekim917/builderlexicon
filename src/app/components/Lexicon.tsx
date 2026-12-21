import { forwardRef, useRef, useState } from 'react';
import { domainsByDiscipline, getDomain } from '../../data/domains';
import { getVoice } from '../../data/voices';
import type { DomainSlug, VoiceId } from '../../data/types';
import { ARCHETYPE_LABELS } from '../../components/demos/labels';
import { getCardCtaLabel } from '../../components/demos/cardCta';
import type { DomainChoice, VoiceChoice } from '../../lib/voiceFilter';
import { MATRIX, archetypeOf, type CompactEntry } from '../catalog';
import { prefetchTerm } from '../termStore';
import { usePillStrip } from '../pillStrip';
import { DomainPill, HeartButton, HeartIcon, Kbd, domainStyle } from './ui';

export type Filter = 'all' | 'saved' | DomainSlug;
export type VoiceFilter = 'all' | VoiceId;

/** Initial DOM budget (v3 spec §4.1: 24–36 cards) and the "Show more terms" step, SSR and client alike. */
export const PAGE_SIZE = 36;

/** Filter-bar domain pills grouped by discipline (every domain, discipline browse order). */
const DISCIPLINE_GROUPS = domainsByDiscipline();

interface FilterBarProps {
  query: string;
  onQuery: (q: string) => void;
  filter: Filter;
  onFilter: (f: Filter) => void;
  voice: VoiceFilter;
  /** `switchesDomain` = picked from the "Other domains" section. */
  onVoice: (v: VoiceChoice, switchesDomain: boolean) => void;
  savedCount: number;
  resultCount: number;
  isMac: boolean;
  onOpenPalette: () => void;
  /** On /domains/:slug the domain pills navigate between domain pages instead of filtering in place. */
  domainPage?: DomainSlug;
}

export const FilterBar = forwardRef<HTMLInputElement, FilterBarProps>(function FilterBar(
  { query, onQuery, filter, onFilter, voice, onVoice, savedCount, resultCount, isMac, onOpenPalette, domainPage },
  ref,
) {
  const urlVoice = voice !== 'all' ? `?voice=${voice}` : '';
  const pillsRef = useRef<HTMLDivElement>(null);
  const strip = usePillStrip(pillsRef, domainPage ?? filter);
  return (
    <div className="filter-bar" role="search">
      <div className="wrap filter-inner">
        <div className="filter-top">
          <label className="search-box">
            <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" strokeWidth="2" />
              <path d="M20 20l-3.5-3.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
            <span className="sr-only">Filter terms</span>
            <input
              ref={ref}
              type="search"
              value={query}
              placeholder="Filter terms, aliases, symptoms…"
              onChange={(e) => onQuery(e.target.value)}
              autoComplete="off"
              spellCheck={false}
              aria-describedby="search-count"
            />
            <span className="search-hint">
              {query ? (
                <span className="mono tabular" aria-hidden="true">
                  {resultCount}
                </span>
              ) : (
                <button type="button" className="kbd-btn press" onClick={onOpenPalette} aria-label="Open quick search">
                  <Kbd>{isMac ? '⌘K' : 'Ctrl K'}</Kbd>
                </button>
              )}
            </span>
            <span id="search-count" className="sr-only" aria-live="polite">
              {query ? `${resultCount} terms match` : ''}
            </span>
          </label>
          {voice !== 'all' && (
            <button
              type="button"
              className="pill press active-source-chip"
              onClick={() => onVoice('all', false)}
              aria-label={`Clear source filter ${getVoice(voice)?.label ?? voice}`}
            >
              Source: {getVoice(voice)?.label ?? voice} ×
            </button>
          )}
        </div>
        <div className="pills-wrap">
          {/* Mouse affordance for the overflowing strip (CSS shows it on fine pointers only); keyboard
              users Tab through the pills, so the buttons stay out of the tab order. */}
          {(strip.fade === 'start' || strip.fade === 'both') && (
            <button type="button" className="pills-nav pills-nav-prev" aria-label="Scroll domains left" tabIndex={-1} onClick={() => strip.step(-1)}>
              <Chevron dir="left" />
            </button>
          )}
          {(strip.fade === 'end' || strip.fade === 'both') && (
            <button type="button" className="pills-nav pills-nav-next" aria-label="Scroll domains right" tabIndex={-1} onClick={() => strip.step(1)}>
              <Chevron dir="right" />
            </button>
          )}
          <div className="pills" role="toolbar" aria-label="Filter by domain" ref={pillsRef}>
            {domainPage ? (
              <a className="pill press" href={`/${urlVoice}`}>
                All
              </a>
            ) : (
              <button type="button" className="pill press" aria-pressed={filter === 'all'} onClick={() => onFilter('all')}>
                All
              </button>
            )}
            {DISCIPLINE_GROUPS.map((g) => (
              <div key={g.discipline.id} role="group" aria-label={g.discipline.label} className="pill-group">
                {g.domains.map((d, i) => {
                  const label = (
                    <>
                      <span className="dot" aria-hidden="true" />
                      {d.shortName}
                    </>
                  );
                  const pill = domainPage ? (
                    <a key={d.id} className="pill press" style={domainStyle(d.id)} href={`/domains/${d.id}${urlVoice && MATRIX.cell.get(`${d.id}|${voice}`) ? urlVoice : ''}`} aria-current={d.id === domainPage ? 'page' : undefined} title={d.name}>
                      {label}
                    </a>
                  ) : (
                    <button type="button" key={d.id} className="pill press" style={domainStyle(d.id)} aria-pressed={filter === d.id} onClick={() => onFilter(filter === d.id ? 'all' : d.id)} title={d.name}>
                      {label}
                    </button>
                  );
                  // The heading travels with its first pill so a wrapped row never strands it.
                  return i === 0 ? (
                    <span key={d.id} className="pill-group-head">
                      <span className="pill-group-label" aria-hidden="true">
                        {g.discipline.shortLabel}
                      </span>
                      {pill}
                    </span>
                  ) : (
                    pill
                  );
                })}
              </div>
            ))}
            <button type="button" className="pill press pill-saved" aria-pressed={filter === 'saved'} onClick={() => onFilter(filter === 'saved' ? 'all' : 'saved')}>
              <HeartIcon filled={savedCount > 0} /> Saved <span className="tabular">({savedCount})</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
});

function Chevron({ dir }: { dir: 'left' | 'right' }) {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true">
      <path d={dir === 'left' ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7'} fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function DemoBadge({ label }: { label: string }) {
  return (
    <span className="demo-badge mono">
      <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
        <rect x="1" y="6" width="12" height="2" rx="1" fill="currentColor" opacity=".35" />
        <circle cx="9" cy="7" r="3" fill="var(--card)" stroke="currentColor" strokeWidth="1.5" />
      </svg>
      {label}
    </span>
  );
}

type OpenFn = (slug: string, trigger: HTMLElement, viaKeyboard?: boolean) => void;

/** Domain the voice menu scopes to (the Saved view uses global counts). */
export function menuDomain(filter: Filter, domainPage?: DomainSlug): DomainChoice {
  if (domainPage) return domainPage;
  return filter === 'all' || filter === 'saved' ? 'all' : filter;
}

/** Card from the compact index entry — identical markup on the server and in the browser. */
export function TermCard({ entry, hearted, onToggleHeart, onOpen }: { entry: CompactEntry; hearted: boolean; onToggleHeart: () => void; onOpen: OpenFn }) {
  const open = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    // detail === 0 → activated from the keyboard (Enter): open in 0ms.
    onOpen(entry.s, e.currentTarget, e.detail === 0);
  };
  const warm = () => prefetchTerm(entry.s);
  const archetype = archetypeOf(entry.s);
  const cta = getCardCtaLabel(archetype);
  return (
    <article className="term-card" style={domainStyle(entry.d)} data-slug={entry.s}>
      <div className="card-top">
        <DomainPill domain={entry.d} short />
        <HeartButton active={hearted} onToggle={onToggleHeart} label={entry.t} />
      </div>
      <h3 className="card-title">
        <a href={`/terms/${entry.s}`} className="card-title-link" onClick={open} onPointerEnter={warm} onFocus={warm}>
          {entry.t}
        </a>
      </h3>
      <p className="card-slug mono">{entry.s}</p>
      <p className="card-short">{entry.sh}</p>
      <div className="card-foot">
        {archetype && <DemoBadge label={ARCHETYPE_LABELS[archetype]} />}
        <a
          href={`/terms/${entry.s}`}
          className="card-cta press"
          data-card-link
          aria-label={`${cta}: ${entry.t}`}
          onClick={open}
          onPointerEnter={warm}
          onFocus={warm}
        >
          <span className="card-cta-label">{cta}</span>
          <svg className="card-cta-chevron" width="12" height="12" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            <path d="m9 18 6-6-6-6" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </a>
      </div>
    </article>
  );
}

/**
 * Paginated card grid: the first PAGE_SIZE cards render (server and initial client render), then
 * "Show more terms" adds PAGE_SIZE at a time. Callers key it by the active filters, so any filter
 * change resets it to page 1.
 */
export function TermGrid({
  entries,
  hearts,
  onToggleHeart,
  onOpen,
  emptyMessage,
}: {
  entries: readonly CompactEntry[];
  hearts: string[];
  onToggleHeart: (slug: string) => void;
  onOpen: OpenFn;
  emptyMessage: string;
}) {
  const [shown, setShown] = useState(PAGE_SIZE);
  if (!entries.length) {
    return (
      <div className="empty wrap">
        <p>{emptyMessage}</p>
      </div>
    );
  }
  const visible = entries.slice(0, shown);
  return (
    <div className="wrap">
      <div className="grid">
        {visible.map((e) => (
          <TermCard key={e.s} entry={e} hearted={hearts.includes(e.s)} onToggleHeart={() => onToggleHeart(e.s)} onOpen={onOpen} />
        ))}
      </div>
      <div className="show-more">
        <p className="show-more-count small muted tabular" data-testid="showing-count">
          Showing {visible.length}
        </p>
        {entries.length > visible.length && (
          <button type="button" className="btn btn-ghost press" onClick={() => setShown((n) => n + PAGE_SIZE)}>
            Show more terms <span className="mono tabular">(+{Math.min(PAGE_SIZE, entries.length - visible.length)})</span>
          </button>
        )}
      </div>
    </div>
  );
}

export function domainName(id: DomainSlug) {
  return getDomain(id)?.name ?? id;
}
