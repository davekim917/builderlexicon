import { useEffect, useRef, useState } from 'react';
import { Demo, Controls, Segmented, Btn, Readouts, Readout, fmtUsd } from './kit';

export type Mutation = 'none' | 'rename' | 'refund' | 'dupjoin';

type Q = { q: string; expected: number; kind: 'usd' | 'int' | 'pct'; got: Record<Mutation, number | 'error'> };
export const SUITE: Q[] = [
  { q: 'Q3 net revenue', expected: 142_800, kind: 'usd', got: { none: 142_800, rename: 'error', refund: 168_400, dupjoin: 231_336 } },
  { q: 'Orders last week', expected: 1_284, kind: 'int', got: { none: 1_284, rename: 1_284, refund: 1_284, dupjoin: 2_080 } },
  { q: 'Average order value, Q3', expected: 111.21, kind: 'usd', got: { none: 111.21, rename: 'error', refund: 131.15, dupjoin: 111.21 } },
  { q: 'Active customers, September', expected: 3_912, kind: 'int', got: { none: 3_912, rename: 3_912, refund: 3_912, dupjoin: 3_912 } },
  { q: 'Refund rate, Q3', expected: 0.061, kind: 'pct', got: { none: 0.061, rename: 0.061, refund: 0, dupjoin: 0.061 } },
];
const TOLERANCE = 0.0001; // 0.01%

export function model(mutation: Mutation) {
  const results = SUITE.map((s) => {
    const got = s.got[mutation];
    if (got === 'error') return { ...s, got, pass: false, drift: null as number | null, parses: false };
    const drift = s.expected === 0 ? (got === 0 ? 0 : 1) : (got - s.expected) / s.expected;
    return { ...s, got, pass: Math.abs(drift) <= TOLERANCE, drift, parses: true };
  });
  return { results, passed: results.filter((r) => r.pass).length, parsed: results.filter((r) => r.parses).length };
}

const fmtVal = (v: number, k: Q['kind']) => (k === 'usd' ? fmtUsd(v, v < 1000 ? 2 : 0) : k === 'pct' ? `${(v * 100).toFixed(1)}%` : v.toLocaleString('en-US'));

const MUT_LABEL: Record<Mutation, string> = { none: 'No change', rename: 'Rename column', refund: 'Change refund filter', dupjoin: 'Add duplicate join' };

export default function GoldenSuite() {
  const [mutation, setMutation] = useState<Mutation>('none');
  const [shown, setShown] = useState(-1); // -1 = not run for this mutation
  const timer = useRef<number | undefined>(undefined);
  const m = model(mutation);
  useEffect(() => () => window.clearInterval(timer.current), []);
  const run = () => {
    window.clearInterval(timer.current);
    setShown(1);
    timer.current = window.setInterval(() => {
      setShown((s) => {
        if (s >= SUITE.length) {
          window.clearInterval(timer.current);
          return s;
        }
        return s + 1;
      });
    }, 160);
  };
  const done = shown >= SUITE.length;
  const firstFail = m.results.find((r) => !r.pass);
  return (
    <Demo
      caption={
        shown < 0 ? (
          <>Schema change staged: <b>{MUT_LABEL[mutation]}</b>. Press “Run golden suite” to compare every answer with its verified expected result.</>
        ) : !done ? (
          <>Running {Math.min(shown, SUITE.length)}/{SUITE.length} golden queries against expected results…</>
        ) : m.passed === SUITE.length ? (
          <>All {SUITE.length} golden queries return their verified values within 0.01% — safe to ship.</>
        ) : (
          <>
            <b>{SUITE.length - m.passed} of {SUITE.length}</b> golden queries drifted. {firstFail && firstFail.drift !== null ? <>“{firstFail.q}”: expected {fmtVal(firstFail.expected, firstFail.kind)}, got {fmtVal(firstFail.got as number, firstFail.kind)} ({firstFail.drift > 0 ? '+' : ''}{(firstFail.drift * 100).toFixed(1)}%). </> : firstFail ? <>“{firstFail.q}” no longer runs. </> : null}
            A parse-only check would have reported {m.parsed}/{SUITE.length} green.
          </>
        )
      }
    >
      <Controls>
        <Segmented
          label="Simulated schema change"
          value={mutation}
          onChange={(v) => {
            window.clearInterval(timer.current);
            setMutation(v);
            setShown(-1);
          }}
          options={(Object.keys(MUT_LABEL) as Mutation[]).map((k) => ({ value: k, label: MUT_LABEL[k] }))}
        />
        <Btn onClick={run}>▶ Run golden suite</Btn>
      </Controls>
      <ol className="suite">
        {m.results.map((r, i) => {
          const visible = i < shown;
          return (
            <li key={r.q} data-state={!visible ? 'pending' : r.pass ? 'pass' : 'fail'}>
              <span className="suite-q">{r.q}</span>
              <span className="suite-r mono tabular small">
                {!visible ? '—' : r.got === 'error' ? 'ERROR column not found · FAIL' : `Expected ${fmtVal(r.expected, r.kind)} · Got ${fmtVal(r.got, r.kind)}${r.pass ? ' · PASS' : ` · ${r.drift! > 0 ? '+' : ''}${(r.drift! * 100).toFixed(1)}% FAIL`}`}
              </span>
            </li>
          );
        })}
      </ol>
      <Readouts>
        <Readout label="Result-equivalence" value={done ? `${m.passed}/${SUITE.length}` : '—'} tone={!done ? 'neutral' : m.passed === SUITE.length ? 'ok' : 'bad'} />
        <Readout label="“SQL parses” check" value={done ? `${m.parsed}/${SUITE.length}` : '—'} tone={!done ? 'neutral' : 'warn'} sub="misleading green" />
      </Readouts>
    </Demo>
  );
}
