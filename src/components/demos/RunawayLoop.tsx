import { useEffect, useRef, useState } from 'react';
import { Demo, Controls, Toggle, Slider, Btn, Readouts, Readout } from './kit';

const TOKENS_PER_STEP = 1_800;
const SECONDS_PER_STEP = 1.2;
const PLATFORM_KILL = 25; // with no budget, the run only ends when the platform kills it

export function model(breaker: boolean, maxSteps: number, repeatLimit: number) {
  // Every call to the API returns the same 403. With the breaker on, halt after `repeatLimit`
  // identical failures and spend one more step escalating with a structured diagnostic.
  const steps = breaker ? Math.min(maxSteps, repeatLimit + 1) : PLATFORM_KILL;
  const outcome = breaker ? (steps === repeatLimit + 1 ? 'escalated' : 'budget-exhausted') : 'killed';
  return {
    steps,
    tokens: steps * TOKENS_PER_STEP,
    seconds: steps * SECONDS_PER_STEP,
    outcome,
    log: Array.from({ length: steps }, (_, i) =>
      breaker && outcome === 'escalated' && i === steps - 1 ? 'HALT: 403 repeated ×' + repeatLimit + ' → escalate with diagnostic' : `call get_invoices(account=42) → 403 Forbidden`,
    ),
  };
}

export default function RunawayLoop() {
  const [breaker, setBreaker] = useState(false);
  const [maxSteps, setMaxSteps] = useState(10);
  const [repeat, setRepeat] = useState(2);
  const [shown, setShown] = useState(0);
  const timer = useRef<number | undefined>(undefined);
  const m = model(breaker, maxSteps, repeat);
  useEffect(() => () => window.clearInterval(timer.current), []);
  const reset = () => {
    window.clearInterval(timer.current);
    setShown(0);
  };
  const run = () => {
    reset();
    setShown(1);
    timer.current = window.setInterval(() => {
      setShown((s) => {
        if (s >= m.steps) {
          window.clearInterval(timer.current);
          return s;
        }
        return s + 1;
      });
    }, 70);
  };
  const done = shown >= m.steps;
  return (
    <Demo
      caption={
        shown === 0 ? (
          <>An agent calls an API that keeps returning 403. Press “Simulate failing API” with the circuit breaker {breaker ? 'ON' : 'OFF'}.</>
        ) : !done ? (
          <>Step {shown}: same call, same 403…</>
        ) : breaker && m.outcome === 'escalated' ? (
          <>The breaker saw {repeat} identical failures and <b>halted at step {m.steps}</b>, returning partial progress and the exact blocker after {m.tokens.toLocaleString('en-US')} tokens.</>
        ) : breaker ? (
          <>The step budget stopped the run at <b>{m.steps} steps</b> before the repeat detector fired — lower the repeat-error limit to fail faster.</>
        ) : (
          <>With no budget or breaker the agent retried the identical failing call <b>{m.steps} times</b>, burning {m.tokens.toLocaleString('en-US')} tokens and {Math.round(m.seconds)} s before the platform killed it — with no diagnosis.</>
        )
      }
    >
      <Controls>
        <Toggle label={`Circuit breaker: ${breaker ? 'ON' : 'OFF'}`} checked={breaker} onChange={(v) => { setBreaker(v); reset(); }} />
        <Slider label="Max steps" min={5} max={30} value={maxSteps} onChange={(v) => { setMaxSteps(v); reset(); }} />
        <Slider label="Repeat-error limit" min={2} max={5} value={repeat} onChange={(v) => { setRepeat(v); reset(); }} />
        <Btn onClick={run}>▶ Simulate failing API</Btn>
      </Controls>
      <ol className="loop-log mono tiny" aria-label="Agent steps">
        {m.log.slice(0, shown).map((l, i) => (
          <li key={i} data-halt={l.startsWith('HALT')}>
            <span className="tabular muted">{String(i + 1).padStart(2, '0')}</span> {l}
          </li>
        ))}
      </ol>
      <Readouts>
        <Readout label="Steps" value={shown ? Math.min(shown, m.steps) : '—'} tone={!done ? 'neutral' : breaker ? 'ok' : 'bad'} />
        <Readout label="Tokens burned" value={shown ? (Math.min(shown, m.steps) * TOKENS_PER_STEP).toLocaleString('en-US') : '—'} tone={!done ? 'neutral' : breaker ? 'ok' : 'bad'} />
        <Readout label="Outcome" value={!done ? (shown ? 'running' : '—') : m.outcome === 'escalated' ? 'halted + escalated' : m.outcome === 'killed' ? 'killed, no diagnosis' : 'budget stop'} tone={!done ? 'neutral' : breaker ? 'ok' : 'bad'} />
      </Readouts>
    </Demo>
  );
}
