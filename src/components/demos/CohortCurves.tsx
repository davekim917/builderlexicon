import { useState } from 'react';
import { Demo, Controls, Slider, Segmented, Readouts, Readout, Svg, linePath } from './kit';

export type View = 'blended' | 'cohort';
const COHORTS = 9;
const BASE_SIGNUPS = 1_000;
const GROWTH = 1.18; // acquisition grows 18% month over month

/** Retention r(t): 100% at t=0, then an initial drop, then exponential decay toward a floor. */
export function retention(t: number, initialDrop: number, floor: number) {
  if (t === 0) return 1;
  const r1 = Math.max(floor, 1 - initialDrop);
  return floor + (r1 - floor) * Math.pow(0.62, t - 1);
}

export function model(initialDrop: number, floor: number) {
  const sizes = Array.from({ length: COHORTS }, (_, c) => BASE_SIGNUPS * Math.pow(GROWTH, c));
  const blended = Array.from({ length: COHORTS }, (_, m) => sizes.slice(0, m + 1).reduce((a, s, c) => a + s * retention(m - c, initialDrop, floor), 0));
  const curve = Array.from({ length: COHORTS }, (_, t) => retention(t, initialDrop, floor));
  return { sizes, blended, curve, m6: curve[6], blendedGrowth: blended[COHORTS - 1] / blended[0] - 1 };
}

export default function CohortCurves() {
  const [drop, setDrop] = useState(0.55);
  const [floor, setFloor] = useState(0.02);
  const [view, setView] = useState<View>('blended');
  const m = model(drop, floor);
  const W = 480, H = 170, P = 28;
  const maxB = Math.max(...m.blended);
  const xs = (i: number) => P + (i / (COHORTS - 1)) * (W - P - 10);
  return (
    <Demo
      caption={
        view === 'blended' ? (
          <>
            Blended active users grew <b>{Math.round(m.blendedGrowth * 100)}%</b> in {COHORTS - 1} months — looks great — because acquisition grows 18%/month. It hides that every cohort keeps only{' '}
            <b>{(m.m6 * 100).toFixed(0)}%</b> by month 6{floor < 0.05 ? ' and is bleeding toward zero' : ''}.
          </>
        ) : floor >= 0.15 ? (
          <>Each cohort’s curve <b>flattens at ~{Math.round(floor * 100)}%</b>: a retained core that keeps coming back — the signature of product-market fit.</>
        ) : (
          <>Cohort curves expose the truth: after a {Math.round(drop * 100)}% month-1 drop, retention decays toward <b>{Math.round(floor * 100)}%</b>. Raise the long-term floor to see a curve that flattens.</>
        )
      }
    >
      <Controls>
        <Slider label="Initial drop (month 1)" min={0.2} max={0.8} step={0.05} value={drop} onChange={setDrop} format={(v) => `${Math.round(v * 100)}%`} />
        <Slider label="Long-term floor" min={0} max={0.45} step={0.01} value={floor} onChange={setFloor} format={(v) => `${Math.round(v * 100)}%`} />
        <Segmented label="View" value={view} onChange={setView} options={[{ value: 'blended', label: 'Blended actives' }, { value: 'cohort', label: 'Cohort curves' }]} />
      </Controls>
      {view === 'blended' ? (
        <Svg w={W} h={H} label="Blended active users over time">
          <line x1={P} x2={W - 10} y1={H - P} y2={H - P} className="axis" />
          <path d={linePath(m.blended.map((v, i) => [xs(i), H - P - (v / maxB) * (H - P - 14)]))} className="series accent" />
          {m.blended.map((v, i) => (
            <circle key={i} cx={xs(i)} cy={H - P - (v / maxB) * (H - P - 14)} r={3} className="pt accent" />
          ))}
          <text x={P} y={H - 8} className="axis-label">M0</text>
          <text x={W - 10} y={H - 8} textAnchor="end" className="axis-label">{`M${COHORTS - 1}`}</text>
        </Svg>
      ) : (
        <div className="heat" role="table" aria-label="Cohort retention triangle">
          {m.sizes.slice(0, 6).map((_, c) => (
            <div key={c} className="heat-row" role="row">
              <span className="mono small heat-label" role="rowheader">C{c + 1}</span>
              {Array.from({ length: 6 }, (_, t) => {
                const complete = c + t < 6; // incomplete rightmost periods are excluded
                const v = m.curve[t];
                return (
                  <span key={t} role="cell" className="heat-cell mono tabular" data-empty={!complete} style={complete ? ({ '--v': v } as React.CSSProperties) : undefined}>
                    {complete ? `${Math.round(v * 100)}` : ''}
                  </span>
                );
              })}
            </div>
          ))}
        </div>
      )}
      <Readouts>
        <Readout label="Month-6 retention" value={`${(m.m6 * 100).toFixed(1)}%`} tone={m.m6 < 0.1 ? 'bad' : m.m6 < 0.2 ? 'warn' : 'ok'} />
        <Readout label="Blended actives growth" value={`+${Math.round(m.blendedGrowth * 100)}%`} tone="neutral" sub="driven by acquisition" />
      </Readouts>
    </Demo>
  );
}
