/**
 * Shared primitives for the 14 parameterized demo archetypes (src/components/demos/archetypes).
 * Controls are native inputs/buttons (keyboard + screen-reader friendly, ≥ 44px touch targets,
 * ≥ 28px range thumbs); every numeric readout uses tabular figures.
 */
import { Children, useEffect, useId, useRef, useState, type ReactNode, type RefObject } from 'react';
import { undash } from '../../lib/prose';
export { seeded } from './engines/math';

// ───────────── formatting ─────────────
export const fmtInt = (n: number) => Math.round(n).toLocaleString('en-US');
export const fmtUsd = (n: number, digits = 0) =>
  `${n < 0 ? '−' : ''}$${Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits })}`;
export const fmtPct = (n: number, digits = 1) => `${(n * 100).toFixed(digits)}%`;
/** A slider's setting: no trailing zeros. */
export const fmtSetting = (n: number) => n.toLocaleString('en-US', { maximumFractionDigits: 3 });
export const fmtNum = (n: number, digits = 2) => n.toFixed(digits);
export const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));

export type Tone = 'ok' | 'warn' | 'bad' | 'neutral' | 'accent';

// ───────────── layout ─────────────
/** Live, number-bearing summary of the current demo state (announced politely to screen readers). */
export function Summary({ children, tone = 'neutral' }: { children: ReactNode; tone?: Tone }) {
  return (
    <p className="demo-summary" data-tone={tone} aria-live="polite">
      {Children.map(children, (c) => (typeof c !== 'string' ? c : c.startsWith(' — ') ? `. ${undash(c.slice(3))}` : undash(c)))}
    </p>
  );
}

/** True when the user asked for reduced motion. Guarded for SSR and jsdom (no matchMedia). */
export function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mql = window.matchMedia('(prefers-reduced-motion: reduce)');
    const on = () => setReduced(mql.matches);
    on();
    mql.addEventListener?.('change', on);
    return () => mql.removeEventListener?.('change', on);
  }, []);
  return reduced;
}

export function Controls({ children }: { children: ReactNode }) {
  return <div className="demo-controls">{children}</div>;
}

export function Panel({ title, children, tone, className = '' }: { title?: ReactNode; children: ReactNode; tone?: Tone; className?: string }) {
  return (
    <div className={`demo-panel ${className}`} data-tone={tone}>
      {title && <div className="demo-panel-title mono">{title}</div>}
      {children}
    </div>
  );
}

export function Readouts({ children }: { children: ReactNode }) {
  return <div className="readouts">{children}</div>;
}

export function Readout({ label, value, tone = 'neutral', sub }: { label: ReactNode; value: ReactNode; tone?: Tone; sub?: ReactNode }) {
  return (
    <div className="readout" data-tone={tone}>
      <div className="readout-label">{label}</div>
      <div className="readout-value tabular mono">{value}</div>
      {sub !== undefined && <div className="readout-sub tabular">{sub}</div>}
    </div>
  );
}

// ───────────── controls ─────────────
export function Slider({
  label,
  value,
  min,
  max,
  step = 1,
  onChange,
  format = (v) => String(v),
  ariaValueText,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (v: number) => void;
  format?: (v: number) => string;
  ariaValueText?: string;
}) {
  const id = useId();
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <div className="ctl ctl-slider">
      <div className="ctl-head">
        <label htmlFor={id}>{label}</label>
        <output htmlFor={id} className="tabular mono">
          {format(value)}
        </output>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        aria-valuetext={ariaValueText ?? format(value)}
        onChange={(e) => onChange(Number(e.target.value))}
        style={{ '--fill': `${pct}%` } as React.CSSProperties}
      />
    </div>
  );
}

export function Segmented<T extends string | number>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: readonly { value: T; label: ReactNode }[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <div className="ctl ctl-seg">
      <div className="ctl-head">
        <span>{label}</span>
      </div>
      <div className="seg-group" role="radiogroup" aria-label={label}>
        {options.map((o) => (
          <button key={String(o.value)} type="button" role="radio" aria-checked={o.value === value} className="seg-btn press" onClick={() => onChange(o.value)}>
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}

export function Toggle({ label, checked, onChange, hint }: { label: ReactNode; checked: boolean; onChange: (v: boolean) => void; hint?: ReactNode }) {
  return (
    <button type="button" role="switch" aria-checked={checked} className="ctl ctl-toggle press" onClick={() => onChange(!checked)}>
      <span className="switch" aria-hidden="true">
        <span className="knob" />
      </span>
      <span className="toggle-label">
        {label}
        {hint && <span className="toggle-hint">{hint}</span>}
      </span>
    </button>
  );
}

export function Btn({ children, onClick, variant = 'solid', disabled, ariaLabel }: { children: ReactNode; onClick: () => void; variant?: 'solid' | 'ghost'; disabled?: boolean; ariaLabel?: string }) {
  return (
    <button type="button" className={`demo-btn press ${variant}`} onClick={onClick} disabled={disabled} aria-label={ariaLabel}>
      {children}
    </button>
  );
}

// ───────────── visual atoms ─────────────
/** Horizontal meter; width is drawn with scaleX so updates stay on the compositor. */
export function Meter({ value, max = 1, tone = 'accent', label, right }: { value: number; max?: number; tone?: Tone; label?: ReactNode; right?: ReactNode }) {
  const f = clamp(max === 0 ? 0 : value / max, 0, 1);
  return (
    <div className="meter" data-tone={tone}>
      {(label || right) && (
        <div className="meter-head">
          <span>{label}</span>
          <span className="tabular mono">{right}</span>
        </div>
      )}
      <div className="meter-track">
        <div className="meter-fill" style={{ transform: `scaleX(${f})` }} />
      </div>
    </div>
  );
}

export function Badge({ tone = 'neutral', children }: { tone?: Tone; children: ReactNode }) {
  return (
    <span className="demo-badge-pill mono" data-tone={tone}>
      {children}
    </span>
  );
}

/** SQL / code block. Lines prefixed "+ " or "- " render as diff lines; "! " marks a warning line. */
export function Code({ children, label }: { children: string; label?: string }) {
  const lines = children.replace(/^\n/, '').replace(/\s+$/, '').split('\n');
  return (
    <pre className="demo-code mono" aria-label={label ?? 'SQL'}>
      {lines.map((l, i) => {
        const kind = l.startsWith('+ ') ? 'add' : l.startsWith('- ') ? 'del' : l.startsWith('! ') ? 'warn' : '';
        return (
          <span key={i} className="code-line" data-kind={kind || undefined}>
            {kind ? l.slice(2) : l}
            {'\n'}
          </span>
        );
      })}
    </pre>
  );
}

/** Lets a long name break after an underscore, dot, slash or comma, so a wide table still fits a phone. */
function breakable(s: string): ReactNode {
  const parts = s.split(/(?<=[_./,:@-])(?=\S)/);
  return parts.length === 1 ? s : parts.flatMap((p, i) => (i ? [<wbr key={i} />, p] : [p]));
}

export function Table({ head, rows, highlightCols = [], rowTone }: { head: string[]; rows: (string | number)[][]; highlightCols?: number[]; rowTone?: (i: number) => Tone | undefined }) {
  return (
    <div className="demo-table-wrap">
      <table className="demo-table mono">
        <thead>
          <tr>
            {head.map((h, i) => (
              <th key={h} data-key={highlightCols.includes(i) || undefined} scope="col">
                {breakable(h)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} data-tone={rowTone?.(i)}>
              {r.map((c, j) => (
                <td key={j} data-key={highlightCols.includes(j) || undefined} data-short={String(c).length <= 14 || undefined} className="tabular">
                  {typeof c === 'string' ? breakable(c) : c}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/**
 * The width a chart has to draw in, in real pixels. Charts lay themselves out for it, so their text stays the size it
 * was set at on a phone instead of shrinking with a fixed viewBox.
 */
export function useChartWidth(): [RefObject<HTMLDivElement | null>, number] {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(720);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const watch = new ResizeObserver(() => el.clientWidth && setWidth(Math.min(1000, Math.max(260, Math.round(el.clientWidth)))));
    watch.observe(el);
    return () => watch.disconnect();
  }, []);
  return [ref, width];
}

/** Rough width of a label at 12.5px, for choosing where it breaks. */
export const labelWidth = (s: string) => s.length * 6.7;
/** Break a label at spaces, underscores and hyphens to fit `px`; a single long word keeps its own line. */
export function wrapLabel(s: string, px: number, maxLines = 3): string[] {
  const lines: string[] = [];
  let line = '';
  for (const part of s.split(/(?<=[\s_/-])/)) {
    if (line && labelWidth((line + part).trimEnd()) > px) {
      lines.push(line.trimEnd());
      line = part;
    } else line += part;
  }
  lines.push(line.trimEnd());
  if (lines.length <= maxLines) return lines;
  return [...lines.slice(0, maxLines - 1), `${lines[maxLines - 1]}…`];
}

/** Responsive SVG canvas with a fixed viewBox. */
export function Svg({ w, h, children, label }: { w: number; h: number; children: ReactNode; label: string }) {
  return (
    <svg className="demo-svg" viewBox={`0 0 ${w} ${h}`} role="img" aria-label={label} preserveAspectRatio="xMidYMid meet">
      {children}
    </svg>
  );
}

/** Builds an SVG path from points. */
export const linePath = (pts: readonly (readonly [number, number])[]) => pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
