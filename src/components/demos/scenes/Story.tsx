import { useEffect, useRef, useState, type ReactNode } from 'react';
import { stepAt, type Step } from './clock';

const calm = () => typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
/** Width drawn before the page is measured, on the server included. */
const GUESS = 640;

/**
 * Plays a demo as a short story: the steps, one sentence on what is happening now, the drawing, and play and scrub.
 * The drawing gets the clock and its width in pixels and nothing else, so any moment can be shown as a still.
 */
export function Story({ steps, end, height, about, children }: { steps: readonly Step[]; end: number; height: number; about: string; children: (t: number, width: number) => ReactNode }) {
  const [t, setT] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [width, setWidth] = useState(GUESS);
  const stage = useRef<HTMLDivElement>(null);
  const clock = useRef(0);
  const go = (v: number) => {
    clock.current = v;
    setT(v);
  };

  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const measure = () => el.clientWidth && setWidth(el.clientWidth);
    measure();
    const size = typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(measure);
    size?.observe(el);
    let view: IntersectionObserver | undefined;
    if (!calm() && typeof IntersectionObserver !== 'undefined') {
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
      size?.disconnect();
      view?.disconnect();
    };
  }, []);

  useEffect(() => {
    if (!playing) return;
    let last: number | undefined;
    let raf = requestAnimationFrame(function step(now) {
      // A tab that slept resumes where it was.
      const next = Math.min(end, clock.current + Math.min(64, now - (last ?? now)));
      last = now;
      go(next);
      if (next >= end) setPlaying(false);
      else raf = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(raf);
  }, [playing, end]);

  const i = stepAt(steps, t);
  const until = (n: number) => steps[n + 1]?.at ?? end;
  const over = t >= end;
  return (
    <div className="story">
      <ol className="story-steps">
        {steps.map((s, n) => (
          <li key={s.label}>
            <button
              type="button"
              aria-current={n === i ? 'step' : undefined}
              onClick={() => {
                // With motion turned down, a step opens on how it ends.
                go(calm() ? until(n) - 1 : s.at);
                setPlaying(!calm());
              }}
            >
              <span>{n + 1}</span> {s.label}
            </button>
          </li>
        ))}
      </ol>
      {/* Every sentence takes the same space, so the drawing never jumps. */}
      <div className="story-say">
        {steps.map((s, n) => (
          <p key={s.label} aria-hidden={n !== i} data-on={n === i || undefined}>
            {s.say} {s.point && <b>{s.point}</b>}
          </p>
        ))}
      </div>
      <div className="story-stage" ref={stage} style={{ height }}>
        <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} role="img" aria-label={about}>
          {children(t, width)}
        </svg>
      </div>
      <div className="story-bar">
        <button
          type="button"
          className="story-play"
          aria-label={playing ? 'Pause' : over ? 'Play again' : 'Play'}
          onClick={() => {
            if (over) go(0);
            setPlaying((p) => !p);
          }}
        >
          <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
            <path d={playing ? 'M2 1h3.5v12H2zM8.5 1H12v12H8.5z' : 'M2.5 1l10 6-10 6z'} fill="currentColor" />
          </svg>
        </button>
        <input
          type="range"
          min={0}
          max={end}
          step={50}
          value={Math.round(t)}
          aria-label="Move through the story"
          aria-valuetext={`Step ${i + 1} of ${steps.length}: ${steps[i].label}`}
          style={{ ['--at' as string]: `${(t / end) * 100}%` }}
          onChange={(e) => {
            setPlaying(false);
            go(Number(e.target.value));
          }}
        />
      </div>
    </div>
  );
}
