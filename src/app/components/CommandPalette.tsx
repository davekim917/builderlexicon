import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { getDomain } from '../../data/domains';
import { getVoice } from '../../data/voices';
import { ARCHETYPE_LABELS } from '../../components/demos/labels';
import { wordTokens } from '../../lib/search/text';
import { ENTRIES, archetypeOf } from '../catalog';
import { clientSearch, type ClientHit } from '../search';
import { Kbd, domainStyle } from './ui';

const MAX_RESULTS = 8;

/**
 * Curated pre-typing suggestions spanning core domains (instead of raw catalog order)
 * so Cmd+K immediately surfaces high-signal terms across analytics, modeling, stats, LLMs & agents.
 */
export const CURATED_SUGGESTION_SLUGS = [
  'fanout-join',
  'mer-marketing-efficiency-ratio',
  'scd-type-2',
  'semantic-layer',
  'statistical-power-mde',
  'rag-chunking-hybrid-search',
  'agent-loop-budget',
  'cohort-retention',
] as const;

const ENTRY_BY_SLUG = new Map(ENTRIES.map((e) => [e.s, e]));
const SUGGESTED: readonly ClientHit[] = (() => {
  const curated = CURATED_SUGGESTION_SLUGS.map((s) => ENTRY_BY_SLUG.get(s)).filter((e): e is ClientHit => Boolean(e));
  return curated.length ? curated : ENTRIES.slice(0, MAX_RESULTS);
})();

const escapeRegex = (s: string) => s.replace(/[.*+?^$()|[\]\\]/g, '\\$&');

/**
 * Highlight matched query tokens (whole word or prefix) inside `text` with `<mark className="search-mark">`.
 * Pure and safe: never uses dangerouslySetInnerHTML.
 */
export function highlightMatches(text: string, query: string): ReactNode {
  const terms = [...new Set(wordTokens(query).filter((w) => w.length >= 2))].sort((a, b) => b.length - a.length);
  if (!terms.length) return text;
  const re = new RegExp(`(${terms.map(escapeRegex).join('|')})`, 'gi');
  const parts = text.split(re);
  if (parts.length === 1) return text;
  return parts.map((part, i) =>
    i % 2 === 1 ? (
      <mark key={i} className="search-mark">
        {part}
      </mark>
    ) : (
      part
    ),
  );
}

/** Return the first alias that matches any query token when the display title itself doesn't contain it. */
function matchedAlias(hit: ClientHit, query: string): string | null {
  const terms = wordTokens(query).filter((w) => w.length >= 2);
  if (!terms.length || !hit.a.length) return null;
  const titleLower = hit.t.toLowerCase();
  if (terms.every((t) => titleLower.includes(t))) return null;
  return hit.a.find((alias) => terms.some((t) => alias.toLowerCase().includes(t))) ?? null;
}

/**
 * Cmd+K quick search: a 0ms modal combobox over the prebuilt client index. Arrow keys move the
 * active option, Enter opens it, Esc closes. No open/close animation (keyboard-initiated).
 */
export function CommandPalette({ open, onClose, onPick }: { open: boolean; onClose: () => void; onPick: (slug: string) => void }) {
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);
  const listId = useId();

  useEffect(() => {
    if (!open) return;
    returnFocus.current = document.activeElement as HTMLElement | null;
    setQuery('');
    setActive(0);
    inputRef.current?.focus();
    return () => {
      const el = returnFocus.current;
      if (el && document.contains(el)) el.focus({ preventScroll: true });
    };
  }, [open]);

  if (!open) return null;
  const trimmed = query.trim();
  const results = trimmed ? clientSearch(query).slice(0, MAX_RESULTS) : SUGGESTED;
  const clamped = Math.min(active, Math.max(0, results.length - 1));
  const pick = (slug: string) => {
    onClose();
    onPick(slug);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((a) => (results.length ? (Math.min(a, results.length - 1) + 1) % results.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((a) => (results.length ? (Math.min(a, results.length - 1) - 1 + results.length) % results.length : 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const r = results[clamped];
      if (r) pick(r.s);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      onClose();
    } else if (e.key === 'Tab') {
      e.preventDefault(); // focus stays in the palette
    }
  };

  return (
    <div className="palette-root" data-testid="command-palette">
      <div className="palette-backdrop" onClick={onClose} aria-hidden="true" />
      <div className="palette" role="dialog" aria-modal="true" aria-label="Search terms" onKeyDown={onKeyDown}>
        <div className="palette-input">
          <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" strokeWidth="2" />
            <path d="M20 20l-3.5-3.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
          <input
            ref={inputRef}
            type="text"
            role="combobox"
            aria-expanded="true"
            aria-controls={listId}
            aria-activedescendant={results.length ? `${listId}-${clamped}` : undefined}
            aria-autocomplete="list"
            placeholder="Search terms, aliases or symptoms…"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActive(0);
            }}
            autoComplete="off"
            spellCheck={false}
          />
          <Kbd>Esc</Kbd>
        </div>
        <ul id={listId} role="listbox" className="palette-list" aria-label={trimmed ? `${results.length} results` : 'Suggested terms'}>
          {results.map((r, i) => {
            const alias = trimmed ? matchedAlias(r, trimmed) : null;
            return (
              <li
                key={r.s}
                id={`${listId}-${i}`}
                role="option"
                aria-selected={i === clamped}
                className="palette-item"
                style={domainStyle(r.d)}
                onMouseMove={() => setActive(i)}
                onClick={() => pick(r.s)}
              >
                <span className="dot" aria-hidden="true" />
                <span className="palette-term">{trimmed ? highlightMatches(r.t, trimmed) : r.t}</span>
                <span className="palette-meta mono tiny">
                  {getDomain(r.d)?.shortName} · {getVoice(r.v)?.label} · {ARCHETYPE_LABELS[archetypeOf(r.s)!]}
                </span>
                <span className="palette-short small muted">
                  {alias && (
                    <span className="palette-aka mono tiny">
                      aka {highlightMatches(alias, trimmed)} ·{' '}
                    </span>
                  )}
                  {trimmed ? highlightMatches(r.sh, trimmed) : r.sh}
                </span>
              </li>
            );
          })}
          {!results.length && <li className="palette-empty small muted">No terms match “{query}”. Try a symptom like “double count” or “agent loops”.</li>}
        </ul>
        <p className="palette-foot tiny muted mono" aria-hidden="true">
          ↑↓ navigate · ↵ open · esc close
        </p>
      </div>
      <span className="sr-only" aria-live="polite">
        {trimmed ? `${results.length} results` : ''}
      </span>
    </div>
  );
}
