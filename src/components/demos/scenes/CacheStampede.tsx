import { useEffect, useMemo, useRef, useState } from 'react';
import { CONNECTIONS, END, REQUESTS, SERVERS, STAGE, START, layout, place, readout, slotBox, slots, type Mode, type Tone } from './stampede';

/** Real milliseconds per millisecond on the clock: slow enough to follow 5,000 requests arriving in 0.6 s. */
const SLOW = 5.6;

export const MODES: readonly { id: Mode; label: string; queries: number; after: string }[] = [
  {
    id: 'none',
    label: 'No protection',
    queries: REQUESTS,
    after: `Every request finds the cache empty and asks the database. ${CONNECTIONS} queries run at once and slow each other down, so none has finished. The other ${(REQUESTS - CONNECTIONS).toLocaleString('en-US')} wait.`,
  },
  { id: 'server', label: 'One per server', queries: SERVERS, after: 'The first request on each server asks the database. The others on that server wait about 0.8 s and share its answer.' },
  { id: 'lease', label: 'One in total', queries: 1, after: 'One request refreshes the feed in the background. Everyone else gets the old copy straight away, about 0.8 s out of date.' },
];

const CACHE = { fresh: 'has the feed', expired: 'feed expired', stale: 'serves the old copy' } as const;
const fmt = (n: number) => n.toLocaleString('en-US');
const calm = () => typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function paint(canvas: HTMLCanvasElement, mode: Mode, t: number, l: ReturnType<typeof layout>) {
  const g = canvas.getContext('2d');
  if (!g) return;
  const dpr = Math.min(3, window.devicePixelRatio || 1);
  const [w, h] = [Math.round(l.w * dpr), Math.round(STAGE.h * dpr)];
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w;
    canvas.height = h;
  }
  const css = getComputedStyle(canvas);
  const color = (v: string) => css.getPropertyValue(v).trim();
  const tones: Record<Tone, string> = { ink: color('--ink'), bad: color('--bad'), ok: color('--ok') };
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  g.clearRect(0, 0, l.w, STAGE.h);

  g.fillStyle = color('--edge');
  for (let i = 0; i < SERVERS; i++) g.fillRect((i * l.w) / SERVERS + 1, 0, l.w / SERVERS - 2, 8);

  // The cache is a floor: full while it can answer, an empty outline that requests fall through while it cannot.
  const { cache } = readout(mode, t);
  if (cache === 'expired') {
    g.strokeStyle = color('--mid');
    g.lineWidth = 1;
    g.setLineDash([3, 4]);
    g.strokeRect(0.5, STAGE.line + 0.5, l.w - 1, STAGE.cacheH - 1);
    g.setLineDash([]);
  } else {
    g.fillStyle = cache === 'fresh' ? tones.ink : color('--edge');
    g.fillRect(0, STAGE.line, l.w, STAGE.cacheH);
  }

  slots(mode, t).forEach((s, i) => {
    const b = slotBox(i, l.w);
    g.fillStyle = color('--lift');
    g.fillRect(b.x, b.y, b.w, b.h);
    if (!s) return;
    g.globalAlpha = s.tone === 'ink' ? 0.35 : 0.45;
    g.fillStyle = tones[s.tone];
    g.fillRect(b.x, b.y, b.w, b.h);
    g.globalAlpha = 1;
    g.fillRect(b.x, b.y, b.w * s.done, b.h);
  });

  const size = Math.max(1.3, l.pitch * 0.78);
  place(mode, t, l, (p) => {
    g.globalAlpha = p.a;
    g.fillStyle = tones[p.tone];
    if (p.big) {
      g.beginPath();
      g.arc(p.x, p.y, 3.4, 0, 7);
      g.fill();
    } else g.fillRect(p.x, p.y, size, size);
  });
  g.globalAlpha = 1;
}

/** 5,000 requests, a cache key that expires, and what reaches the database. Plays once when it comes into view. */
export function CacheStampede() {
  const [mode, setMode] = useState<Mode>('none');
  const [t, setT] = useState<number>(START);
  const [playing, setPlaying] = useState(false);
  const [width, setWidth] = useState(0);
  const [theme, setTheme] = useState(0);
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const clock = useRef<number>(START);
  const go = (v: number) => {
    clock.current = v;
    setT(v);
  };

  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const measure = () => setWidth(el.clientWidth);
    measure();
    const watch = new MutationObserver(() => setTheme((n) => n + 1));
    watch.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    const size = typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(measure);
    size?.observe(el);
    let view: IntersectionObserver | undefined;
    if (calm()) go(END);
    else if (typeof IntersectionObserver !== 'undefined') {
      view = new IntersectionObserver(
        ([e]) => {
          if (!e.isIntersecting) return;
          setPlaying(true);
          view?.disconnect();
        },
        { threshold: 0.6 },
      );
      view.observe(el);
    }
    return () => {
      watch.disconnect();
      size?.disconnect();
      view?.disconnect();
    };
  }, []);

  useEffect(() => {
    if (!playing) return;
    let last: number | undefined;
    let raf = requestAnimationFrame(function step(now) {
      // A tab that slept resumes where it was.
      const dt = Math.min(64, now - (last ?? now));
      last = now;
      const next = Math.min(END, clock.current + dt / SLOW);
      go(next);
      if (next >= END) setPlaying(false);
      else raf = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(raf);
  }, [playing]);

  const shape = useMemo(() => (width > 0 ? layout(width) : undefined), [width]);
  useEffect(() => {
    if (canvas.current && shape) paint(canvas.current, mode, t, shape);
  }, [mode, t, shape, theme]);

  const now = readout(mode, t);
  const over = t >= END;
  const m = MODES.find((x) => x.id === mode)!;
  const pick = (id: Mode) => {
    setMode(id);
    if (calm()) return go(END);
    go(-90);
    setPlaying(true);
  };

  return (
    <div className="scene">
      <div className="scene-modes" role="group" aria-label="How the cache is protected">
        {MODES.map((x) => (
          <button key={x.id} type="button" aria-pressed={mode === x.id} onClick={() => pick(x.id)}>
            <b>{x.label}</b>
            <span>
              {fmt(x.queries)} {x.queries === 1 ? 'query' : 'queries'}
            </span>
          </button>
        ))}
      </div>
      <div className="scene-stage" style={{ height: STAGE.h }}>
        <div className="scene-labels" aria-hidden="true">
          <p style={{ top: -5 }}>
            <b>{SERVERS} servers</b>
            <span>each dot is one request</span>
          </p>
          <p style={{ top: STAGE.line - 6 }}>
            <b>Cache</b>
            <span>{CACHE[now.cache]}</span>
          </p>
          {now.waiting > 0 && (
            <p style={{ top: STAGE.pool - 66 }} data-tone="bad">
              <b>{fmt(now.waiting)} waiting</b>
              <span>for a connection</span>
            </p>
          )}
          <p style={{ top: STAGE.pool - 5 }}>
            <b>Database</b>
            <span>{CONNECTIONS} connections</span>
          </p>
        </div>
        <div className="scene-view" ref={stage}>
          <canvas ref={canvas} role="img" aria-label={`${fmt(REQUESTS)} requests arrive as the cached feed expires. ${m.label}: ${m.after}`} />
        </div>
      </div>
      <div className="scene-bar">
        <button
          type="button"
          className="scene-play"
          aria-label={playing ? 'Pause' : over ? 'Play again' : 'Play'}
          onClick={() => {
            if (over) go(START);
            setPlaying((p) => !p);
          }}
        >
          <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
            <path d={playing ? 'M2 1h3.5v12H2zM8.5 1H12v12H8.5z' : 'M2.5 1l10 6-10 6z'} fill="currentColor" />
          </svg>
        </button>
        <input
          type="range"
          min={START}
          max={END}
          step={5}
          value={Math.round(t)}
          aria-label="Time since the cached feed expired"
          aria-valuetext={`${(t / 1000).toFixed(2)} seconds`}
          style={{ ['--at' as string]: `${((t - START) / (END - START)) * 100}%` }}
          onChange={(e) => {
            setPlaying(false);
            go(Number(e.target.value));
          }}
        />
        <span aria-hidden="true">{t < 0 ? 'before expiry' : `${(t / 1000).toFixed(2)} s after`}</span>
      </div>
      <dl className="scene-read">
        <div data-tone={mode === 'none' && now.queries > CONNECTIONS ? 'bad' : undefined}>
          <dt>Database queries</dt>
          <dd>{fmt(now.queries)}</dd>
        </div>
        <div data-tone={now.served ? 'ok' : undefined}>
          <dt>People who got their feed</dt>
          <dd>
            {fmt(now.served)} <small>of {fmt(REQUESTS)}</small>
          </dd>
        </div>
      </dl>
      <p className="scene-say">{m.after}</p>
    </div>
  );
}
