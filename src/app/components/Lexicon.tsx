import { forwardRef, useState } from 'react';
import { DOMAINS, getDomain } from '../../data/domains';
import { TERMS, termsInDomain } from '../../data/terms';
import { VOICES } from '../../data/voices';
import type { DomainSlug, LexiconTerm, VoiceId } from '../../data/types';
import { ARCHETYPE_LABELS } from '../../components/demos/labels';
import { DomainPill, HeartButton, HeartIcon, Kbd, domainStyle } from './ui';

export type Filter = 'all' | 'saved' | DomainSlug;
export type VoiceFilter = 'all' | VoiceId;

/** Cards per domain in the grouped "All" view; the rest live on /domains/:slug. */
export const PREVIEW_PER_DOMAIN = 6;
/** Flat (search / filtered) view renders in pages of this size ("Show more"). */
export const PAGE_SIZE = 48;

interface FilterBarProps {
  query: string;
  onQuery: (q: string) => void;
  filter: Filter;
  onFilter: (f: Filter) => void;
  voice: VoiceFilter;
  onVoice: (v: VoiceFilter) => void;
  savedCount: number;
  resultCount: number;
  isMac: boolean;
  onOpenPalette: () => void;
  /** On /domains/:slug the domain pills navigate between domain pages instead of filtering in place. */
  domainPage?: DomainSlug;
}

const VOICE_COUNTS = new Map(VOICES.map((v) => [v.id, TERMS.filter((t) => t.voiceLineage.voiceId === v.id).length]));

export const FilterBar = forwardRef<HTMLInputElement, FilterBarProps>(function FilterBar(
  { query, onQuery, filter, onFilter, voice, onVoice, savedCount, resultCount, isMac, onOpenPalette, domainPage },
  ref,
) {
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
              placeholder="Filter terms, aliases, symptoms… (e.g. double count)"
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
          <label className="voice-filter">
            <span className="voice-label">Voice</span>
            <select value={voice} onChange={(e) => onVoice(e.target.value as VoiceFilter)} aria-label="Filter by practitioner voice">
              <option value="all">All voices</option>
              {VOICES.map((v) => (
                <option key={v.id} value={v.id} disabled={!VOICE_COUNTS.get(v.id)}>
                  {v.label} ({VOICE_COUNTS.get(v.id)})
                </option>
              ))}
            </select>
          </label>
        </div>
        <div className="pills" role="toolbar" aria-label="Filter by domain">
          {domainPage ? (
            <a className="pill press" href="/">
              All <span className="tabular">({TERMS.length})</span>
            </a>
          ) : (
            <button type="button" className="pill press" aria-pressed={filter === 'all'} onClick={() => onFilter('all')}>
              All <span className="tabular">({TERMS.length})</span>
            </button>
          )}
          {DOMAINS.map((d) => {
            const label = (
              <>
                <span className="dot" aria-hidden="true" />
                {d.shortName} <span className="tabular muted">({termsInDomain(d.id).length})</span>
              </>
            );
            return domainPage ? (
              <a key={d.id} className="pill press" style={domainStyle(d.id)} href={`/domains/${d.id}`} aria-current={d.id === domainPage ? 'page' : undefined} title={d.name}>
                {label}
              </a>
            ) : (
              <button type="button" key={d.id} className="pill press" style={domainStyle(d.id)} aria-pressed={filter === d.id} onClick={() => onFilter(filter === d.id ? 'all' : d.id)} title={d.name}>
                {label}
              </button>
            );
          })}
          <button type="button" className="pill press pill-saved" aria-pressed={filter === 'saved'} onClick={() => onFilter(filter === 'saved' ? 'all' : 'saved')}>
            <HeartIcon filled={savedCount > 0} /> Saved <span className="tabular">({savedCount})</span>
          </button>
        </div>
      </div>
    </div>
  );
});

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

export function TermCard({ term, hearted, onToggleHeart, onOpen }: { term: LexiconTerm; hearted: boolean; onToggleHeart: () => void; onOpen: OpenFn }) {
  const open = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    // detail === 0 → activated from the keyboard (Enter): open in 0ms.
    onOpen(term.slug, e.currentTarget, e.detail === 0);
  };
  return (
    <article className="term-card" style={domainStyle(term.domain)} data-slug={term.slug}>
      <div className="card-top">
        <DomainPill domain={term.domain} short />
        <HeartButton active={hearted} onToggle={onToggleHeart} label={term.term} />
      </div>
      <h3 className="card-title">
        <a href={`/terms/${term.slug}`} className="card-title-link" onClick={open}>
          {term.term}
        </a>
      </h3>
      <p className="card-slug mono">{term.slug}</p>
      <p className="card-short">{term.short}</p>
      <p className="card-voice mono">{term.voiceLineage.primaryVoice}</p>
      <div className="card-foot">
        <DemoBadge label={ARCHETYPE_LABELS[term.demoConfig.archetype]} />
        <a href={`/terms/${term.slug}`} className="see-live press" data-card-link aria-label={`See ${term.term} live`} onClick={open}>
          See it live <span aria-hidden="true">→</span>
        </a>
      </div>
    </article>
  );
}

export function TermGrid({
  terms,
  grouped,
  hearts,
  onToggleHeart,
  onOpen,
  emptyMessage,
}: {
  terms: readonly LexiconTerm[];
  grouped: boolean;
  hearts: string[];
  onToggleHeart: (slug: string) => void;
  onOpen: OpenFn;
  emptyMessage: string;
}) {
  const [shown, setShown] = useState(PAGE_SIZE);
  if (!terms.length) {
    return (
      <div className="empty wrap">
        <p>{emptyMessage}</p>
      </div>
    );
  }
  const card = (t: LexiconTerm) => <TermCard key={t.slug} term={t} hearted={hearts.includes(t.slug)} onToggleHeart={() => onToggleHeart(t.slug)} onOpen={onOpen} />;
  if (!grouped) {
    const visible = terms.slice(0, shown);
    return (
      <div className="wrap">
        <div className="grid">{visible.map(card)}</div>
        {terms.length > visible.length && (
          <div className="show-more">
            <button type="button" className="btn btn-ghost press" onClick={() => setShown((n) => n + PAGE_SIZE)}>
              Show more <span className="mono tabular">({terms.length - visible.length} left)</span>
            </button>
          </div>
        )}
      </div>
    );
  }
  return (
    <div className="wrap">
      {DOMAINS.map((d) => {
        const inDomain = terms.filter((t) => t.domain === d.id);
        if (!inDomain.length) return null;
        return (
          <section key={d.id} className="domain-group" aria-labelledby={`dg-${d.id}`} style={domainStyle(d.id)}>
            <header className="domain-head">
              <h2 id={`dg-${d.id}`}>
                <a href={`/domains/${d.id}`} className="domain-link">
                  <span className="dot" aria-hidden="true" />
                  {d.name}
                </a>
              </h2>
              <p className="muted">{d.description}</p>
            </header>
            <div className="grid">{inDomain.slice(0, PREVIEW_PER_DOMAIN).map(card)}</div>
            {inDomain.length > PREVIEW_PER_DOMAIN && (
              <p className="domain-more">
                <a href={`/domains/${d.id}`}>
                  All {inDomain.length} {d.name} terms →
                </a>
              </p>
            )}
          </section>
        );
      })}
    </div>
  );
}

export function domainName(id: DomainSlug) {
  return getDomain(id)?.name ?? id;
}
