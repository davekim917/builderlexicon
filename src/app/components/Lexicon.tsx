import { forwardRef, useEffect, useMemo, useRef, useState } from 'react';
import { domainsByDiscipline, getDomain } from '../../data/domains';
import { getVoice } from '../../data/voices';
import type { DomainSlug, VoiceId } from '../../data/types';
import type { DomainChoice, VoiceChoice } from '../../lib/voiceFilter';
import { ARCHETYPE_LABELS } from '../../components/demos/labels';
import { getCardCtaLabel } from '../../components/demos/cardCta';
import { MATRIX, archetypeOf, type CompactEntry } from '../catalog';
import { prefetchTerm } from '../termStore';
import { DomainPill, HeartButton, Kbd, domainStyle } from './ui';

export type Filter = 'all' | 'saved' | DomainSlug;
export type VoiceFilter = 'all' | VoiceId;

/** Initial DOM budget for the whole lexicon and the "Show more terms" step, SSR and client alike. */
export const PAGE_SIZE = 36;

/** Topics grouped by discipline (every domain, discipline browse order). */
const DISCIPLINE_GROUPS = domainsByDiscipline();

interface SearchBarProps {
  query: string;
  onQuery: (q: string) => void;
  voice: VoiceFilter;
  onVoice: (v: VoiceChoice, switchesDomain: boolean) => void;
  resultCount: number;
  isMac: boolean;
  onOpenPalette: () => void;
}

export const SearchBar = forwardRef<HTMLInputElement, SearchBarProps>(function SearchBar({ query, onQuery, voice, onVoice, resultCount, isMac, onOpenPalette }, ref) {
  return (
    <div className="filter-top" role="search">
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
        <button type="button" className="pill press active-source-chip" onClick={() => onVoice('all', false)} aria-label={`Clear source filter ${getVoice(voice)?.label ?? voice}`}>
          Source: {getVoice(voice)?.label ?? voice} ×
        </button>
      )}
    </div>
  );
});

interface TopicIndexProps {
  filter: Filter;
  onFilter: (f: Filter) => void;
  voice: VoiceFilter;
  savedCount: number;
  /** On /domains/:slug the topics navigate between domain pages instead of filtering in place. */
  domainPage?: DomainSlug;
}

/**
 * Topics as a plain list: a rail beside the terms on wide screens, one "Topics" row that opens the
 * same list below 960px. Every topic is a real link, so the list works before JavaScript loads.
 */
export function TopicIndex({ filter, onFilter, voice, savedCount, domainPage }: TopicIndexProps) {
  const [open, setOpen] = useState(false);
  const urlVoice = voice !== 'all' ? `?voice=${voice}` : '';
  const active = domainPage ?? filter;
  const railRef = useRef<HTMLElement>(null);
  // On short screens the rail scrolls by itself: bring the current topic into it without moving the page.
  useEffect(() => {
    const rail = railRef.current;
    const link = rail?.querySelector<HTMLElement>('[aria-current]');
    if (!rail || !link || rail.scrollHeight <= rail.clientHeight) return;
    const top = link.getBoundingClientRect().top - rail.getBoundingClientRect().top;
    if (top < 0 || top + link.offsetHeight > rail.clientHeight) rail.scrollTop += top - rail.clientHeight / 2;
  }, [active]);
  const pick = (f: Filter) => (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (domainPage || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    setOpen(false);
    onFilter(f);
  };
  const current = active === 'all' ? 'All terms' : active === 'saved' ? 'Saved' : getDomain(active)!.name;
  return (
    <nav ref={railRef} className="topic-index" aria-label="Topics" data-open={open}>
      <button type="button" className="topic-toggle press" aria-expanded={open} aria-controls="topic-list" onClick={() => setOpen((o) => !o)}>
        <span>
          Topic: <strong>{current}</strong>
        </span>
        <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true">
          <path d={open ? 'M6 15l6-6 6 6' : 'M6 9l6 6 6-6'} fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      <div id="topic-list" className="topic-list">
        <ul className="topic-group">
          <li>
            <a href={`/${urlVoice}`} className="topic-link" aria-current={active === 'all' ? 'true' : undefined} onClick={pick('all')}>
              All terms
            </a>
          </li>
          {!domainPage && (
            <li>
              <button type="button" className="topic-link" aria-pressed={filter === 'saved'} onClick={() => { setOpen(false); onFilter(filter === 'saved' ? 'all' : 'saved'); }}>
                Saved <span className="tabular">({savedCount})</span>
              </button>
            </li>
          )}
        </ul>
        {DISCIPLINE_GROUPS.map((g) => (
          <section key={g.discipline.id} className="topic-section" aria-labelledby={`topics-${g.discipline.id}`}>
            <h3 id={`topics-${g.discipline.id}`} className="topic-heading">
              {g.discipline.label}
            </h3>
            <ul className="topic-group">
              {g.domains.map((d) => (
                <li key={d.id}>
                  <a
                    href={`/domains/${d.id}${urlVoice && MATRIX.cell.get(`${d.id}|${voice}`) ? urlVoice : ''}`}
                    className="topic-link"
                    aria-current={active === d.id ? (domainPage ? 'page' : 'true') : undefined}
                    title={d.name}
                    onClick={pick(d.id)}
                  >
                    {d.shortName}
                  </a>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </nav>
  );
}

type OpenFn = (slug: string, trigger: HTMLElement, viaKeyboard?: boolean) => void;

/** Domain the voice menu scopes to (the Saved view uses global counts). */
export function menuDomain(filter: Filter, domainPage?: DomainSlug): DomainChoice {
  if (domainPage) return domainPage;
  return filter === 'all' || filter === 'saved' ? 'all' : filter;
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

/** Titles that start with a digit sort last ("~" is after "z"), so the index opens on A. */
const sortKey = (e: CompactEntry) => e.t.toLowerCase().replace(/^[^a-z0-9]+/, '').replace(/^(?=\d)/, '~');
/** Plain code-unit order: the server and every browser locale must agree or hydration breaks. */
const byTitle = (a: CompactEntry, b: CompactEntry) => {
  const x = sortKey(a);
  const y = sortKey(b);
  return x < y ? -1 : x > y ? 1 : 0;
};
/** Index letter of a term; titles that start with a digit are filed under "#". */
export const letterOf = (e: CompactEntry) => {
  const c = sortKey(e)[0] ?? '#';
  return c >= 'a' && c <= 'z' ? c.toUpperCase() : '#';
};

/**
 * Card grid, A to Z, PAGE_SIZE at a time. The whole lexicon also gets a letter bar; one topic is short
 * enough without it. Search results keep their relevance order. Callers key it by the active filters,
 * so any filter change resets it to page 1.
 */
export function TermGrid({
  entries,
  hearts,
  onToggleHeart,
  onOpen,
  emptyMessage,
  ranked,
  singleDomain,
}: {
  entries: readonly CompactEntry[];
  hearts: string[];
  onToggleHeart: (slug: string) => void;
  onOpen: OpenFn;
  emptyMessage: string;
  /** Entries are search results: keep their order, no letters. */
  ranked: boolean;
  singleDomain: boolean;
}) {
  const [shown, setShown] = useState(PAGE_SIZE);
  const [letter, setLetter] = useState<string | null>(null);
  const sorted = useMemo(() => (ranked ? entries : [...entries].sort(byTitle)), [entries, ranked]);
  const letters = useMemo(() => [...new Set(sorted.map(letterOf))], [sorted]);
  if (!entries.length) {
    return (
      <div className="empty">
        <p>{emptyMessage}</p>
      </div>
    );
  }
  const list = letter ? sorted.filter((e) => letterOf(e) === letter) : sorted;
  const visible = list.slice(0, shown);
  const jump = (l: string | null) => {
    setLetter(l);
    setShown(PAGE_SIZE);
  };
  return (
    <>
      {!ranked && !singleDomain && sorted.length > PAGE_SIZE && (
        <div className="letter-bar" role="group" aria-label="Terms by first letter">
          <button type="button" className="letter" aria-pressed={letter === null} onClick={() => jump(null)}>
            All
          </button>
          {letters.map((l) => (
            <button key={l} type="button" className="letter" aria-pressed={letter === l} aria-label={l === '#' ? 'Numbers' : l} onClick={() => jump(l)}>
              {l}
            </button>
          ))}
        </div>
      )}
      <div className="grid">
        {visible.map((e) => (
          <TermCard key={e.s} entry={e} hearted={hearts.includes(e.s)} onToggleHeart={() => onToggleHeart(e.s)} onOpen={onOpen} />
        ))}
      </div>
      <div className="show-more">
        <p className="show-more-count small muted tabular" data-testid="showing-count">
          Showing {visible.length}
        </p>
        {list.length > visible.length && (
          <button type="button" className="btn btn-ghost press" onClick={() => setShown((n) => n + PAGE_SIZE)}>
            Show more terms <span className="mono tabular">(+{Math.min(PAGE_SIZE, list.length - visible.length)})</span>
          </button>
        )}
      </div>
    </>
  );
}

export function domainName(id: DomainSlug) {
  return getDomain(id)?.name ?? id;
}
