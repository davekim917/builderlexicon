import { useMemo, useState } from 'react';
import { Demo, Controls, Slider, Readouts, Readout, seeded } from './kit';

const TASKS = 10;

export function model(p: number, k: number) {
  return { passAt: 1 - Math.pow(1 - p, k), passHat: Math.pow(p, k) };
}

/** Simulated runs: TASKS × k Bernoulli(p) draws from a fixed seed, so the grid is stable as you drag. */
export function simulate(p: number, k: number) {
  const r = seeded(17);
  const draws = Array.from({ length: TASKS }, () => Array.from({ length: 10 }, () => r()));
  return draws.map((row) => row.slice(0, k).map((u) => u < p));
}

export default function PassKCalculator() {
  const [p, setP] = useState(0.8);
  const [k, setK] = useState(5);
  const m = model(p, k);
  const grid = useMemo(() => simulate(p, k), [p, k]);
  const anyPass = grid.filter((row) => row.some(Boolean)).length;
  const allPass = grid.filter((row) => row.every(Boolean)).length;
  return (
    <Demo
      caption={
        <>
          A {Math.round(p * 100)}% single-run agent scores <b>Pass@{k} = {(m.passAt * 100).toFixed(2)}%</b> (at least one of {k} tries works — the cherry-picked demo) but only{' '}
          <b>Pass^{k} = {(m.passHat * 100).toFixed(1)}%</b> (all {k} work — what an autonomous agent needs in production).
        </>
      }
    >
      <Controls>
        <Slider label="Single-run success rate p" min={0.5} max={0.99} step={0.01} value={p} onChange={setP} format={(v) => `${Math.round(v * 100)}%`} />
        <Slider label="Trials k" min={1} max={10} value={k} onChange={setK} />
      </Controls>
      <div className="run-grid" role="table" aria-label={`Simulated runs: ${anyPass} of ${TASKS} tasks pass at least once, ${allPass} pass every time`}>
        {grid.map((row, i) => (
          <div key={i} className="run-row" role="row">
            <span className="mono tiny muted" role="rowheader">case {String(i + 1).padStart(2, '0')}</span>
            <span className="run-cells">
              {row.map((ok, j) => (
                <span key={j} className="run-cell" data-ok={ok} role="cell" aria-label={ok ? 'pass' : 'fail'} />
              ))}
            </span>
            <span className="mono tiny" data-tone={row.every(Boolean) ? 'ok' : 'bad'}>
              {row.every(Boolean) ? 'all ✓' : row.some(Boolean) ? 'flaky' : 'fail'}
            </span>
          </div>
        ))}
      </div>
      <Readouts>
        <Readout label={`Pass@${k}`} value={`${(m.passAt * 100).toFixed(2)}%`} tone="warn" sub="demo optimism" />
        <Readout label={`Pass^${k}`} value={`${(m.passHat * 100).toFixed(1)}%`} tone={m.passHat < 0.8 ? 'bad' : 'ok'} sub="production reliability" />
        <Readout label="Simulated cases" value={`${allPass}/${TASKS} all-pass`} sub={`${anyPass}/${TASKS} any-pass`} />
      </Readouts>
    </Demo>
  );
}
