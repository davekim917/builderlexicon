import type { CSSProperties, ReactNode } from 'react';
import { getDomain } from '../../data/domains';
import type { DomainId } from '../../data/types';
import { useCopy } from '../hooks';

export function domainStyle(domain: DomainId): CSSProperties {
  const d = getDomain(domain)!;
  // Raw tokens only; styles.css maps them to --accent/--accent-tint per theme (inline --accent would
  // beat the dark-theme override).
  return { '--a-l': d.accent, '--t-l': d.tint, '--a-d': d.accentDark } as CSSProperties;
}

export function DomainPill({ domain, short = false }: { domain: DomainId; short?: boolean }) {
  const d = getDomain(domain)!;
  return (
    <span className="domain-pill" style={domainStyle(domain)}>
      <span className="dot" aria-hidden="true" />
      {short ? d.shortName : d.name}
    </span>
  );
}

export function HeartIcon({ filled }: { filled: boolean }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" className="heart-icon" data-filled={filled}>
      <path
        d="M12 20.5s-7.5-4.6-9.3-9.4C1.6 8 3.6 4.5 7.1 4.5c2 0 3.5 1.1 4.9 2.8 1.4-1.7 2.9-2.8 4.9-2.8 3.5 0 5.5 3.5 4.4 6.6-1.8 4.8-9.3 9.4-9.3 9.4z"
        fill={filled ? 'currentColor' : 'none'}
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function HeartButton({ active, onToggle, label }: { active: boolean; onToggle: () => void; label: string }) {
  return (
    <button
      type="button"
      className="icon-btn heart-btn press"
      aria-pressed={active}
      aria-label={active ? `Remove ${label} from saved` : `Save ${label}`}
      title={active ? 'Saved' : 'Save to prompt'}
      onClick={(e) => {
        e.stopPropagation();
        onToggle();
      }}
    >
      <HeartIcon filled={active} />
    </button>
  );
}

/** Copy button whose label morphs (blurred crossfade) between idle and copied states. */
export function CopyButton({
  text,
  label,
  copiedLabel = 'Copied',
  className = 'btn btn-primary',
  ariaLabel,
  disabled = false,
}: {
  text: string | (() => string);
  label: ReactNode;
  copiedLabel?: string;
  className?: string;
  ariaLabel?: string;
  /** e.g. while saved terms are still loading — never copy a partial prompt. */
  disabled?: boolean;
}) {
  const { state, copy } = useCopy();
  return (
    <button
      type="button"
      className={`${className} press copy-btn`}
      data-state={state}
      aria-label={ariaLabel}
      disabled={disabled}
      onClick={() => copy(typeof text === 'function' ? text() : text)}
    >
      <span className="morph">
        <span className="morph-a" aria-hidden={state !== 'idle'}>
          {label}
        </span>
        <span className="morph-b" aria-hidden={state === 'idle'}>
          {state === 'failed' ? 'Copy failed — select text' : `✓ ${copiedLabel}`}
        </span>
      </span>
      <span className="sr-only" aria-live="polite">
        {state === 'copied' ? 'Copied to clipboard' : state === 'failed' ? 'Copy failed' : ''}
      </span>
    </button>
  );
}

export function GridMark() {
  return (
    <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true" className="grid-mark">
      {[0, 1, 2].map((r) =>
        [0, 1, 2].map((c) => (
          <rect
            key={`${r}${c}`}
            x={1 + c * 7}
            y={1 + r * 7}
            width="6"
            height="6"
            rx="1.2"
            fill={r === 1 && c === 1 ? 'var(--ink)' : 'none'}
            stroke="var(--ink)"
            strokeWidth="1.3"
          />
        )),
      )}
    </svg>
  );
}

export function Kbd({ children }: { children: ReactNode }) {
  return <kbd className="kbd">{children}</kbd>;
}
