import { useEffect, useRef, useState } from 'react';

type Row = readonly [order: string, sku: string, total: number];
const ROWS: readonly Row[] = [
  ['O-1', 'A', 100],
  ['O-1', 'B', 100],
  ['O-1', 'C', 100],
  ['O-2', 'D', 60],
];
const HEAD = 46;
const num = (v: number) => (Math.round(v * 10) / 10).toString();

/** The fanout join at native pixels. t = 0 is the plain join, t = 1 the one that counts items first. */
function drawing(t: number, w: number): { h: number; svg: string } {
  const row = w > 480 ? 32 : 30;
  const mix = (a: number, b: number) => a + (b - a) * t;
  const early = Math.max(0, 1 - t * 2.2);
  const late = Math.max(0, t * 2.2 - 1.2);
  const tone = `color-mix(in srgb, var(--bad) ${Math.round((1 - t) * 100)}%, var(--ok))`;
  // A stays, B and C fold into it, D moves up under it.
  const slot = [0, mix(1, 0), mix(2, 0), mix(3, 1)];
  const y = (s: number) => HEAD + row * s + row / 2;
  const txt = (x: number, ty: number, s: string | number, c = '', o = 1, end = false) =>
    `<text x="${num(x)}" y="${num(ty)}" class="${c}"${o < 1 ? ` opacity="${o.toFixed(2)}"` : ''}${end ? ' text-anchor="end"' : ''}>${s}</text>`;
  const rule = (x: number, ry: number, rw: number, o = 1, c = 'rl') => `<path d="M${num(x)} ${num(ry)}H${num(x + rw)}" class="${c}"${o < 1 ? ` opacity="${o.toFixed(2)}"` : ''}/>`;
  const gone = (i: number) => (i === 1 || i === 2 ? early : 1);

  const left = Math.min(200, w * 0.4);
  const gap = Math.max(44, w * 0.17);
  const x = left + gap;
  const right = w - x;
  const end = HEAD + row * (slot[3] + 1);

  const orders =
    txt(0, 13, 'orders', 'h') + txt(0, 37, 'order_id', 'c') + txt(left / 2, 37, 'order_total', 'c') + rule(0, HEAD, left, 1, 'hl') +
    [['O-1', 100], ['O-2', 60]].map(([id, v], i) => txt(0, y(i) + 5, id) + txt(left / 2, y(i) + 5, v) + rule(0, HEAD + row * (i + 1), left)).join('') +
    txt(0, HEAD + row * 2 + 26, 'line_items has', 'c') + txt(0, HEAD + row * 2 + 44, 'three rows for O-1', 'c');

  const result =
    txt(x, 13, 'result', 'h') + txt(x, 37, 'order_id', 'c') + txt(x + right * 0.38, 37, 'sku', 'c', early) + txt(x + right * 0.38, 37, 'items', 'c', late) + txt(w, 37, 'order_total', 'c', 1, true) +
    rule(x, HEAD, right, 1, 'hl') +
    ROWS.map(([id, sku, total], i) => {
      const cy = y(slot[i]);
      const hot = i < 3;
      const counted = i === 0 ? 3 : i === 3 ? 1 : null;
      return (
        (hot ? `<rect x="${num(x)}" y="${num(cy - row / 2 + 1)}" width="${num(right)}" height="${row - 2}" fill="var(--bad)" opacity="${(0.16 * (1 - t) * (i ? gone(i) : 1)).toFixed(3)}"/>` : '') +
        txt(x + 6, cy + 5, id, '', gone(i)) + txt(x + right * 0.38, cy + 5, sku, '', early) + (counted === null ? '' : txt(x + right * 0.38, cy + 5, counted, '', late)) +
        `<text x="${num(w - 6)}" y="${num(cy + 5)}" text-anchor="end" opacity="${gone(i).toFixed(2)}" class="v" style="fill:${hot && t < 0.5 ? 'var(--badt)' : 'var(--ink)'}">${total}</text>` +
        rule(x, cy + row / 2, right, gone(i))
      );
    }).join('') +
    rule(x, end, right, 1, 'hl') + txt(x + 6, end + 28, 'sum', 'c') +
    `<text x="${num(w - 6)}" y="${num(end + 33)}" text-anchor="end" class="sum" style="fill:${t < 0.5 ? 'var(--badt)' : 'var(--okt)'}">${t < 0.5 ? '$360' : '$160'}</text>`;

  const wires = ROWS.map((_, i) => {
    const [x1, y1, x2, y2] = [left + 6, y(i < 3 ? 0 : 1), x - 8, y(slot[i])];
    const m = (x1 + x2) / 2;
    const stroke = i < 3 ? tone : 'var(--mid)';
    const o = gone(i) < 1 ? ` opacity="${gone(i).toFixed(2)}"` : '';
    return `<path d="M${num(x1)} ${num(y1)}C${num(m)} ${num(y1)} ${num(m)} ${num(y2)} ${num(x2)} ${num(y2)}" class="ln" style="stroke:${stroke}"${o}/><circle cx="${num(x2)}" cy="${num(y2)}" r="3" style="fill:${stroke}"${o}/>`;
  }).reverse().join('');

  return { h: HEAD + row * 4 + 44, svg: orders + result + wires };
}

const STATES = [
  { label: 'Naive LEFT JOIN', value: '$360', note: 'O-1 is counted three times', tone: 'bad' },
  { label: 'Pre-aggregate first', value: '$160', note: 'One row per order', tone: 'ok' },
] as const;

const ease = (x: number) => (x < 0.5 ? 8 * x ** 4 : 1 - (-2 * x + 2) ** 4 / 2);

/** The homepage's running example: a join that counts one order three times, then the version that does not. */
export function FanoutLive() {
  const box = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(536);
  const [goal, setGoal] = useState<0 | 1>(0);
  const [t, setT] = useState(0);
  // Starts still on the server and for reduced motion; the effect below turns it on.
  const [playing, setPlaying] = useState(false);
  const [seen, setSeen] = useState(true);
  const tRef = useRef(0);

  useEffect(() => {
    const el = box.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const size = new ResizeObserver(() => setWidth(Math.max(280, Math.round(el.clientWidth))));
    size.observe(el);
    const view = new IntersectionObserver(([e]) => setSeen(e.isIntersecting));
    view.observe(el);
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) setPlaying(true);
    return () => {
      size.disconnect();
      view.disconnect();
    };
  }, []);

  useEffect(() => {
    const from = tRef.current;
    if (from === goal) return;
    if (typeof window.matchMedia !== 'function' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      tRef.current = goal;
      setT(goal);
      return;
    }
    const start = performance.now();
    const ms = 620 * Math.abs(goal - from);
    let raf = requestAnimationFrame(function step(now) {
      const x = Math.min(1, Math.max(0, (now - start) / ms));
      tRef.current = from + (goal - from) * ease(x);
      setT(tRef.current);
      if (x < 1) raf = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(raf);
  }, [goal]);

  useEffect(() => {
    if (!playing || !seen) return;
    const id = window.setTimeout(() => setGoal(goal ? 0 : 1), goal ? 3600 : 3200);
    return () => window.clearTimeout(id);
  }, [playing, seen, goal]);

  const d = drawing(t, width);
  return (
    <section className="live" aria-label="Live example: Fanout Join">
      <h2>
        Live example: <a href="/terms/fanout-join">Fanout Join</a>
      </h2>
      <p>A one-to-many join repeats the parent row, so the total comes out too high.</p>
      <div className="live-stage" ref={box}>
        <svg viewBox={`0 0 ${width} ${d.h}`} height={d.h} aria-hidden="true" dangerouslySetInnerHTML={{ __html: d.svg }} />
      </div>
      <div className="live-head">
        <span>Reported revenue</span>
        <button type="button" onClick={() => setPlaying((p) => !p)}>
          <svg width="9" height="10" viewBox="0 0 10 10" aria-hidden="true">
            <path d={playing ? 'M1 0h3v10H1zM6 0h3v10H6z' : 'M1 0l9 5-9 5z'} fill="currentColor" />
          </svg>
          {playing ? 'Pause' : 'Play'}
        </button>
      </div>
      <div className="pair">
        {STATES.map((s, i) => (
          <button
            key={s.label}
            type="button"
            data-tone={s.tone}
            aria-pressed={goal === i}
            onClick={() => {
              setPlaying(false);
              setGoal(i as 0 | 1);
            }}
          >
            <span>{s.label}</span>
            <b>{s.value}</b>
            <small>{s.note}</small>
          </button>
        ))}
      </div>
    </section>
  );
}
