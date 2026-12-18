import { forwardRef } from 'react';
import { DOMAINS } from '../../data/domains';
import { TERMS } from '../../data/terms';
import type { DomainId, Term } from '../../data/types';
import { DomainPill, HeartButton, HeartIcon, Kbd, domainStyle } from './ui';

export type Filter = 'all' | 'saved' | DomainId;

interface FilterBarProps {
  query: string;
  onQuery: (q: string) => void;
  filter: Filter;
  onFilter: (f: Filter) => void;
  savedCount: number;
  resultCount: number;
  isMac: boolean;
}

export const FilterBar = forwardRef<HTMLInputElement, FilterBarProps>(function FilterBar(
  { query, onQuery, filter, onFilter, savedCount, resultCount, isMac },
  ref,
) {
  const counts = new Map(DOMAINS.map((d) => [d.id, TERMS.filter((t) => t.domain === d.id).length]));
  return (
    <div className="filter-bar" role="search">
      <div className="wrap filter-inner">
        <label className="search-box">
          <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" strokeWidth="2" />
            <path d="M20 20l-3.5-3.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
          <span className="sr-only">Search terms</span>
          <input
            ref={ref}
            type="search"
            value={query}
            placeholder="Search terms, aliases, symptoms… (e.g. double count)"
            onChange={(e) => onQuery(e.target.value)}
            autoComplete="off"
            spellCheck={false}
            aria-describedby="search-count"
          />
          <span className="search-hint" aria-hidden="true">
            {query ? <span className="mono tabular">{resultCount}</span> : (
              <>
                <Kbd>/</Kbd>
                <Kbd>{isMac ? '⌘K' : 'Ctrl K'}</Kbd>
              </>
            )}
          </span>
          <span id="search-count" className="sr-only" aria-live="polite">
            {query ? `${resultCount} terms match` : ''}
          </span>
        </label>
        <div className="pills" role="toolbar" aria-label="Filter by domain">
          <button type="button" className="pill press" aria-pressed={filter === 'all'} onClick={() => onFilter('all')}>
            All <span className="tabular">({TERMS.length})</span>
          </button>
          {DOMAINS.map((d) => (
            <button
              type="button"
              key={d.id}
              className="pill press"
              style={domainStyle(d.id)}
              aria-pressed={filter === d.id}
              onClick={() => onFilter(filter === d.id ? 'all' : d.id)}
            >
              <span className="dot" aria-hidden="true" />
              {d.shortName} <span className="tabular muted">{counts.get(d.id)}</span>
            </button>
          ))}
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

export function TermCard({ term, hearted, onToggleHeart, onOpen }: { term: Term; hearted: boolean; onToggleHeart: () => void; onOpen: (slug: string, trigger: HTMLElement, viaKeyboard?: boolean) => void }) {
  return (
    <article className="term-card" style={domainStyle(term.domain)} data-slug={term.slug}>
      <div className="card-top">
        <DomainPill domain={term.domain} short />
        <HeartButton active={hearted} onToggle={onToggleHeart} label={term.term} />
      </div>
      <h3 className="card-title">
        <a
          href={`/terms/${term.slug}`}
          className="card-title-link"
          onClick={(e) => {
            if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
            e.preventDefault();
            onOpen(term.slug, e.currentTarget, e.detail === 0);
          }}
        >
          {term.term}
        </a>
      </h3>
      <p className="card-slug mono">{term.slug}</p>
      <p className="card-short">{term.short}</p>
      <div className="card-foot">
        <DemoBadge label={term.demoLabel} />
        <a
          href={`/terms/${term.slug}`}
          className="see-live press"
          data-card-link
          aria-label={`See ${term.term} live`}
          onClick={(e) => {
            if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
            e.preventDefault();
            // detail === 0 → activated from the keyboard (Enter): open in 0ms.
            onOpen(term.slug, e.currentTarget, e.detail === 0);
          }}
        >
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
  terms: Term[];
  grouped: boolean;
  hearts: string[];
  onToggleHeart: (slug: string) => void;
  onOpen: (slug: string, trigger: HTMLElement, viaKeyboard?: boolean) => void;
  emptyMessage: string;
}) {
  if (!terms.length) {
    return (
      <div className="empty wrap">
        <p>{emptyMessage}</p>
      </div>
    );
  }
  const card = (t: Term) => <TermCard key={t.slug} term={t} hearted={hearts.includes(t.slug)} onToggleHeart={() => onToggleHeart(t.slug)} onOpen={onOpen} />;
  if (!grouped) return <div className="grid wrap">{terms.map(card)}</div>;
  return (
    <div className="wrap">
      {DOMAINS.map((d) => {
        const inDomain = terms.filter((t) => t.domain === d.id);
        if (!inDomain.length) return null;
        return (
          <section key={d.id} className="domain-group" aria-labelledby={`dg-${d.id}`} style={domainStyle(d.id)}>
            <header className="domain-head">
              <h2 id={`dg-${d.id}`}>
                <span className="dot" aria-hidden="true" />
                {d.name}
              </h2>
              <p className="muted">{d.description}</p>
            </header>
            <div className="grid">{inDomain.map(card)}</div>
          </section>
        );
      })}
    </div>
  );
}
