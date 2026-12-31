import type { ReactNode } from 'react';
import type { Move } from './clock';

/** The stage every scene shares: a name and a line on top, boxes in the middle, counts at the bottom. */
export const STAGE = { h: 268, top: 62, box: 150 } as const;
export const MID = STAGE.top + STAGE.box / 2;

export type Anchor = 'start' | 'middle' | 'end';
export const TONE = { ink: 'var(--ink)', bad: 'var(--bad)', ok: 'var(--ok)' } as const;
export type ToneName = keyof typeof TONE;

export const isTight = (w: number) => w < 520;

export const Head = ({ x, anchor, name, sub }: { x: number; anchor: Anchor; name: string; sub: string }) => (
  <>
    <text className="story-name" x={x} y={16} textAnchor={anchor}>
      {name}
    </text>
    <text className="story-sub" x={x} y={36} textAnchor={anchor}>
      {sub}
    </text>
  </>
);

export const Note = ({ x, y, anchor = 'middle', tone, children }: { x: number; y: number; anchor?: Anchor; tone?: 'bad' | 'ok' | 'ink'; children: ReactNode }) => (
  <text className="story-sub" x={x} y={y} textAnchor={anchor} style={tone && { fill: tone === 'ink' ? 'var(--ink)' : tone === 'bad' ? 'var(--badt)' : 'var(--okt)' }}>
    {children}
  </text>
);

export function Box({ x, w, y = STAGE.top, h = STAGE.box, tone, empty }: { x: number; w: number; y?: number; h?: number; tone?: ToneName; empty?: boolean }) {
  return (
    <rect
      x={x}
      y={y}
      width={w}
      height={h}
      rx={6}
      fill={empty ? 'none' : 'var(--lift)'}
      stroke={empty ? 'var(--mid)' : tone ? TONE[tone] : 'none'}
      strokeWidth={empty ? 1 : 2}
      strokeDasharray={empty ? '4 5' : undefined}
    />
  );
}

/** A page of writing. With `lines` it is big enough to show some. */
export const Page = ({ x, y, s, fill, lines, opacity }: { x: number; y: number; s: number; fill: string; lines?: boolean; opacity?: number }) => (
  <g opacity={opacity}>
    <rect x={x - s * 0.4} y={y - s / 2} width={s * 0.8} height={s} rx={s * 0.1} fill={fill} />
    {lines && [0, 1, 2, 3].map((i) => <rect key={i} x={x - s * 0.27} y={y - s * 0.32 + i * s * 0.18} width={s * (i === 3 ? 0.3 : 0.54)} height={s * 0.07} fill="var(--lift)" />)}
  </g>
);

export function Count({ x, anchor, n, before, after, tone }: { x: number; anchor: Anchor; n: ReactNode; before?: string; after?: string; tone?: 'bad' | 'ok' }) {
  return (
    <text className="story-count" x={x} y={STAGE.h - 14} textAnchor={anchor} style={tone && { fill: tone === 'bad' ? 'var(--badt)' : 'var(--okt)' }}>
      {before && <tspan className="story-sub">{before} </tspan>}
      {n}
      {after && <tspan className="story-sub"> {after}</tspan>}
    </text>
  );
}

/** One thing on its way between two points. */
export function Traveller<P extends string>({ now, at }: { now: { m: Move<P>; k: number; fade: number }; at: Record<P, { x: number; y: number }> }) {
  const { m, k, fade } = now;
  const a = at[m.from];
  const b = at[m.to];
  const x = a.x + (b.x - a.x) * k;
  const y = a.y + (b.y - a.y) * k;
  const fill = TONE[m.tone ?? 'ink'];
  return (
    <g opacity={fade}>
      {m.page ? <Page x={x} y={y} s={20} fill={fill} /> : <circle cx={x} cy={y} r={7} fill={fill} />}
      {m.tag && (
        <text className="story-sub" x={x} y={y - 16} textAnchor="middle" style={{ fill: 'var(--ink)' }}>
          {m.tag}
        </text>
      )}
    </g>
  );
}
