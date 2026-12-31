import { Story } from './Story';
import { END, PEOPLE, SLOTS, STEPS, askOf, hasPage, now, place } from './stampede';

const H = 268;
const TOP = 62;
const BOX = 150;

function shape(w: number) {
  const tight = w < 520;
  const pitch = tight ? 12.5 : 17;
  const people = pitch * 6;
  const cw = tight ? 62 : 132;
  const dw = tight ? 74 : 148;
  const cx = Math.round((people + (w - dw)) / 2 - cw / 2);
  return { tight, pitch, people, r: tight ? 4.2 : 5.6, dot: tight ? 2.9 : 3.8, gap: tight ? 7.4 : 10, cx, cw, dx: w - dw, dw };
}
type Shape = ReturnType<typeof shape>;

const seat = (i: number, s: Shape) => ({ x: (i % 6) * s.pitch + s.pitch / 2, y: TOP + BOX / 2 + (Math.floor(i / 6) - 3.5) * (BOX / 8) });
/** A crowd standing in front of a box, nearest first. */
const crowd = (n: number, right: number, s: Shape) => ({ x: right - 8 - (n % 5) * s.gap, y: TOP + BOX / 2 + (Math.floor(n / 5) - 4.5) * s.gap });
const slotY = (n: number) => TOP + 14 + n * ((BOX - 28) / SLOTS) + (BOX - 28) / SLOTS / 2;

function at(i: number, t: number, s: Shape) {
  const ask = askOf(i, t);
  if (!ask) return undefined;
  const home = seat(i, s);
  const cache = crowd(place(i), s.cx, s);
  const n = place(i);
  const db = n < SLOTS ? { x: s.dx + 10, y: slotY(n) } : crowd(n - SLOTS, s.dx, s);
  const door = { x: s.cx + s.cw / 2, y: TOP + BOX / 2 };
  const mix = (a: { x: number; y: number }, b: { x: number; y: number }) => ({ x: a.x + (b.x - a.x) * ask.k, y: a.y + (b.y - a.y) * ask.k });
  switch (ask.where) {
    case 'to-cache':
      return { ...mix(home, cache), tone: 'var(--ink)' };
    case 'at-cache':
      return { ...cache, tone: 'var(--ink)' };
    case 'to-db':
      return { ...mix(cache, db), tone: 'var(--ink)' };
    case 'queued':
    case 'in-db':
      return { ...db, tone: t < STEPS[3].at ? 'var(--bad)' : 'var(--ink)', hide: ask.where === 'in-db' };
    case 'from-db':
      return { ...mix(db, door), tone: 'var(--ok)', page: true };
    case 'home':
      return { ...mix(door, home), tone: t < STEPS[3].at ? 'var(--ink)' : 'var(--ok)', page: true };
  }
}

/** A ready-made page, the thing everyone is asking for. */
const Page = ({ x, y, s, fill, lines }: { x: number; y: number; s: number; fill: string; lines?: boolean }) => (
  <>
    <rect x={x - s * 0.4} y={y - s / 2} width={s * 0.8} height={s} rx={s * 0.1} fill={fill} />
    {lines && [0, 1, 2, 3].map((i) => <rect key={i} x={x - s * 0.27} y={y - s * 0.32 + i * s * 0.18} width={s * (i === 3 ? 0.3 : 0.54)} height={s * 0.07} fill="var(--lift)" />)}
  </>
);

function Frame({ t, w }: { t: number; w: number }) {
  const s = shape(w);
  const n = now(t);
  const fixing = t >= STEPS[3].at;
  const stuck = n.asked > SLOTS;
  const midC = s.cx + s.cw / 2;
  const barX = s.dx + 10;
  const barW = s.dw - 20;
  return (
    <>
      <g className="story-name">
        <text x={0} y={16}>{PEOPLE} people</text>
        <text x={midC} y={16} textAnchor="middle">Cache</text>
        <text x={w} y={16} textAnchor="end">Database</text>
      </g>
      <g className="story-sub">
        <text x={0} y={36}>{s.tight ? 'want a page' : 'want the same page'}</text>
        <text x={midC} y={36} textAnchor="middle">{n.copy ? (s.tight ? 'has a copy' : 'has a copy ready') : s.tight ? 'has none' : 'has no copy'}</text>
        <text x={w} y={36} textAnchor="end">{s.tight ? 'builds it' : 'builds the page, slowly'}</text>
      </g>

      <rect x={s.cx} y={TOP} width={s.cw} height={BOX} rx={6} fill="var(--lift)" fillOpacity={n.copy ? 1 : 0} stroke={n.copy ? 'none' : 'var(--mid)'} strokeDasharray="4 5" />
      {n.copy > 0 ? (
        <>
          <Page x={midC} y={TOP + BOX / 2 - 8} s={s.tight ? 46 : 64} fill={fixing ? 'var(--ok)' : 'var(--ink)'} lines />
          {!fixing && (
            <>
              <rect x={s.cx + 10} y={TOP + BOX - 18} width={s.cw - 20} height={5} rx={2.5} fill="var(--edge)" />
              <rect x={s.cx + 10} y={TOP + BOX - 18} width={(s.cw - 20) * n.copy} height={5} rx={2.5} fill="var(--ink)" />
            </>
          )}
        </>
      ) : (
        <text className="story-sub" x={midC} y={TOP + BOX / 2 + 5} textAnchor="middle">empty</text>
      )}

      <rect x={s.dx} y={TOP} width={s.dw} height={BOX} rx={6} fill="var(--lift)" stroke={stuck ? 'var(--bad)' : 'none'} strokeWidth={2} />
      {Array.from({ length: SLOTS }, (_, i) => {
        const k = n.building[i];
        return (
          <g key={i}>
            <rect x={barX} y={slotY(i) - 5} width={barW} height={10} rx={5} fill="var(--edge)" />
            {k !== undefined && (k < 1 || !fixing) && <rect x={barX} y={slotY(i) - 5} width={Math.max(10, barW * k)} height={10} rx={5} fill={stuck ? 'var(--bad)' : 'var(--ink)'} />}
          </g>
        );
      })}

      {Array.from({ length: PEOPLE }, (_, i) => {
        const p = seat(i, s);
        const has = hasPage(i, t);
        return <circle key={i} cx={p.x} cy={p.y} r={s.r} fill={has ? (fixing ? 'var(--ok)' : 'var(--ink)') : 'none'} stroke={has ? 'none' : 'var(--mid)'} strokeWidth={1.5} />;
      })}
      {Array.from({ length: PEOPLE }, (_, i) => {
        const p = at(i, t, s);
        if (!p || ('hide' in p && p.hide)) return null;
        return 'page' in p ? <Page key={i} x={p.x} y={p.y} s={s.dot * 3.2} fill={p.tone} /> : <circle key={i} cx={p.x} cy={p.y} r={s.dot} fill={p.tone} />;
      })}

      <g className="story-count">
        <text x={0} y={H - 14} style={{ fill: fixing && n.served ? 'var(--okt)' : undefined }}>
          {n.served}
          <tspan className="story-sub"> {s.tight ? 'got it' : 'got the page'}</tspan>
        </text>
        <text x={w} y={H - 14} textAnchor="end" style={{ fill: stuck ? 'var(--badt)' : undefined }}>
          <tspan className="story-sub">asked </tspan>
          {n.asked}
          <tspan className="story-sub"> {n.asked === 1 ? 'time' : 'times'}</tspan>
        </text>
      </g>
    </>
  );
}

export function CacheStampede() {
  return (
    <Story
      steps={STEPS}
      end={END}
      height={H}
      about={`${PEOPLE} people ask for the same page. While the cache has a copy the database is idle. When the copy expires, all ${PEOPLE} requests reach the database at once and none is answered. With the fix the database is asked once and everyone gets the page.`}
    >
      {(t, w) => <Frame t={t} w={w} />}
    </Story>
  );
}
