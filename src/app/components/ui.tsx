import { useEffect, useState, type ReactNode } from 'react';
import { restoreHearts, toggleHeart, useCopy, useHearts } from '../hooks';
import { notify } from '../toast';

export function BookmarkIcon({ filled }: { filled: boolean }) {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" className="bookmark" data-filled={filled}>
      <path d="M4 2.5h8v11l-4-3-4 3z" fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
    </svg>
  );
}

/** Saves a term. The message that follows says where saved terms live. */
export function SaveButton({ slug, term, compact = false }: { slug: string; term: string; compact?: boolean }) {
  const saved = useHearts().includes(slug);
  return (
    <button
      type="button"
      className={compact ? 'save save-compact' : 'btn btn-line save'}
      aria-pressed={saved}
      aria-label={saved ? `Remove ${term} from saved terms` : `Save ${term}`}
      title={saved ? 'Remove from saved terms' : 'Save this term'}
      onClick={() => {
        const now = toggleHeart(slug);
        notify(now ? { text: `Saved ${term}.`, href: '/saved', link: 'See saved terms' } : { text: `Removed ${term}.`, undo: () => restoreHearts([slug]) });
      }}
    >
      <BookmarkIcon filled={saved} />
      {!compact && <span>{saved ? 'Saved' : 'Save'}</span>}
    </button>
  );
}

export function CopyButton({
  text,
  label,
  className = 'btn',
  ariaLabel,
  disabled = false,
}: {
  text: string | (() => string);
  label: ReactNode;
  className?: string;
  ariaLabel?: string;
  /** e.g. while saved terms are still loading: never copy a partial prompt. */
  disabled?: boolean;
}) {
  const { state, copy } = useCopy();
  return (
    <button type="button" className={`${className} copy-btn`} data-state={state} aria-label={state === 'idle' ? ariaLabel : undefined} disabled={disabled} onClick={() => copy(typeof text === 'function' ? text() : text)}>
      {state === 'copied' ? 'Copied' : state === 'failed' ? 'Copy failed, select the text' : label}
      <span className="vh" aria-live="polite">
        {state === 'copied' ? 'Copied to clipboard' : state === 'failed' ? 'Copy failed' : ''}
      </span>
    </button>
  );
}

export function GridMark() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true" className="grid-mark">
      {[0, 1, 2].flatMap((r) => [0, 1, 2].map((c) => <rect key={`${r}${c}`} x={1 + c * 6} y={1 + r * 6} width="4" height="4" rx=".8" className={r === 1 && c === 1 ? 'on' : undefined} />))}
    </svg>
  );
}

/** True after the first client render, for text that depends on the visitor's browser. */
export function useMounted(): boolean {
  const [on, setOn] = useState(false);
  useEffect(() => setOn(true), []);
  return on;
}
