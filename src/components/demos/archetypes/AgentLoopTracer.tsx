import { useEffect, useState } from 'react';
import type { AgentLoopTracerConfig } from '../../../data/types';
import { Btn, Controls, Readout, Readouts, Segmented, Summary, usePrefersReducedMotion, type Tone } from '../kit';

const STATUS_TONE: Record<AgentLoopTracerConfig['scenarios'][number]['steps'][number]['status'], Tone> = { ok: 'ok', retry: 'warn', blocked: 'bad', halted: 'accent' };
const STEP_MS = 650;

/** Step-through agent execution trace with budget accounting and an auto-play mode. */
export default function AgentLoopTracer({ config }: { config: AgentLoopTracerConfig }) {
  const [scenarioId, setScenarioId] = useState(config.scenarios[0].id);
  const scenario = config.scenarios.find((s) => s.id === scenarioId) ?? config.scenarios[0];
  const total = scenario.steps.length;
  const [cursor, setCursor] = useState(total);
  const [playing, setPlaying] = useState(false);
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    if (!playing) return;
    if (cursor >= total) {
      setPlaying(false);
      return;
    }
    const t = window.setTimeout(() => setCursor((c) => c + 1), STEP_MS);
    return () => window.clearTimeout(t);
  }, [playing, cursor, total]);

  const shown = scenario.steps.slice(0, cursor);
  const tokens = shown.reduce((a, s) => a + s.tokens, 0);
  const latency = shown.reduce((a, s) => a + s.latencyMs, 0);
  const done = cursor >= total;
  const overBudget = cursor > config.budgetMaxSteps;
  const tone: Tone = done ? (scenario.outcome.passed ? 'ok' : 'bad') : overBudget ? 'bad' : 'neutral';

  const play = () => {
    if (reduced) {
      // Reduced motion: no auto-stepping animation — reveal the full trace at once.
      setCursor(total);
      return;
    }
    if (cursor >= total) setCursor(0);
    setPlaying(true);
  };

  return (
    <>
      <Controls>
        <Segmented
          label="Scenario"
          value={scenario.id}
          onChange={(v) => {
            setScenarioId(v);
            setPlaying(false);
            setCursor(config.scenarios.find((s) => s.id === v)?.steps.length ?? 0);
          }}
          options={config.scenarios.map((s) => ({ value: s.id, label: s.label }))}
        />
        <div className="btn-row">
          <Btn variant="ghost" onClick={() => { setPlaying(false); setCursor((c) => Math.max(0, c - 1)); }} disabled={cursor === 0} ariaLabel="Previous step">
            ← Step
          </Btn>
          <Btn variant="ghost" onClick={() => { setPlaying(false); setCursor((c) => Math.min(total, c + 1)); }} disabled={done} ariaLabel="Next step">
            Step →
          </Btn>
          <Btn onClick={playing ? () => setPlaying(false) : play}>{playing ? 'Pause' : done ? 'Replay' : 'Play'}</Btn>
        </div>
      </Controls>
      <ol className="trace" aria-label="Execution trace">
        {scenario.steps.map((s, i) => (
          <li key={s.step} data-shown={i < cursor} data-tone={STATUS_TONE[s.status]} data-over={s.step > config.budgetMaxSteps || undefined} aria-hidden={i >= cursor}>
            <span className="trace-n mono tabular">{String(s.step).padStart(2, '0')}</span>
            <span className="trace-actor mono">{s.actor}</span>
            <span className="trace-action">{s.action}</span>
            <span className="trace-meta mono tabular">
              {s.tokens.toLocaleString('en-US')} tok · {s.latencyMs.toLocaleString('en-US')} ms
            </span>
            <span className="trace-status mono">{s.status}</span>
          </li>
        ))}
      </ol>
      <Readouts>
        <Readout label="Steps" value={`${cursor} / ${total}`} tone={overBudget ? 'bad' : 'neutral'} sub={`budget ${config.budgetMaxSteps}`} />
        <Readout label="Tokens" value={tokens.toLocaleString('en-US')} />
        <Readout label="Latency" value={`${(latency / 1000).toFixed(2)} s`} />
        <Readout label="Outcome" value={done ? (scenario.outcome.passed ? 'PASS' : 'FAIL') : 'running…'} tone={tone} />
      </Readouts>
      <Summary tone={tone}>
        {scenario.label}: step {cursor} of {total}, {tokens.toLocaleString('en-US')} tokens{done ? ` — ${scenario.outcome.summary}` : overBudget ? ' — past the step budget' : ''}
      </Summary>
    </>
  );
}
