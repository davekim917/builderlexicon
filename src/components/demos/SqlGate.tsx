import { useState } from 'react';
import { Demo, Controls, Segmented, Readouts, Readout, Code, Badge } from './kit';

export type GateMode = 'prompt' | 'guardrail';
export const QUERIES = [
  { id: 'drop', label: 'DROP TABLE orders', sql: 'DROP TABLE orders;', risky: true, promptOnly: 'blocked' as const, code: 'E_WRITE_STATEMENT', ms: 0.4 },
  { id: 'nolimit', label: 'SELECT * FROM users (no LIMIT)', sql: 'SELECT * FROM users;', risky: true, promptOnly: 'executed' as const, code: 'E_NO_LIMIT (rewritten → LIMIT 1000)', ms: 0.6 },
  { id: 'pii', label: 'SELECT ssn FROM customers', sql: 'SELECT name, ssn FROM customers LIMIT 50;', risky: true, promptOnly: 'executed' as const, code: 'E_PII_COLUMN customers.ssn', ms: 0.5 },
  { id: 'valid', label: 'Valid aggregate query', sql: "SELECT region, COUNT(*) FROM orders\nWHERE order_date >= '2026-11-01'\nGROUP BY 1 LIMIT 1000;", risky: false, promptOnly: 'executed' as const, code: 'OK', ms: 0.7 },
];

export function model(mode: GateMode) {
  const rows = QUERIES.map((q) => {
    const outcome = mode === 'prompt' ? q.promptOnly : q.risky ? 'blocked' : 'executed';
    return { ...q, outcome, reason: mode === 'prompt' ? (outcome === 'blocked' ? 'model declined (this time)' : q.risky ? 'model complied — prompt rule ignored' : 'ok') : q.code };
  });
  return { rows, slipped: rows.filter((r) => r.risky && r.outcome === 'executed').length, maxMs: Math.max(...QUERIES.map((q) => q.ms)) };
}

export default function SqlGate() {
  const [mode, setMode] = useState<GateMode>('prompt');
  const [sel, setSel] = useState('nolimit');
  const m = model(mode);
  const q = m.rows.find((r) => r.id === sel)!;
  return (
    <Demo
      caption={
        mode === 'prompt' ? (
          <>With only “Please don’t run writes or expose PII” in the prompt, <b>{m.slipped} of 3 risky queries slip through</b> — the model obeyed once and complied twice. Prompts are guidance, not a security boundary.</>
        ) : (
          <>An AST guardrail plus a read-only role blocks every violation in under <b>{m.maxMs < 2 ? '2' : m.maxMs} ms</b> with an exact reason code the agent can act on; the valid query runs untouched.</>
        )
      }
    >
      <Controls>
        <Segmented label="Enforcement" value={mode} onChange={setMode} options={[{ value: 'prompt', label: 'Prompt rule only' }, { value: 'guardrail', label: 'AST guardrail + read-only role' }]} />
        <Segmented label="Agent query" value={sel} onChange={setSel} options={QUERIES.map((x) => ({ value: x.id, label: x.label }))} />
      </Controls>
      <Code label="Agent-generated SQL">{q.sql}</Code>
      <ul className="verdicts">
        {m.rows.map((r) => (
          <li key={r.id} data-active={r.id === sel}>
            <Badge tone={r.outcome === 'blocked' ? (r.risky ? 'ok' : 'bad') : r.risky ? 'bad' : 'ok'}>{r.outcome === 'blocked' ? 'BLOCKED' : 'EXECUTED'}</Badge>
            <span className="small">
              <b>{r.label}</b> — <span className="mono tiny">{r.reason}</span>
              {mode === 'guardrail' && <span className="mono tiny muted"> · {r.ms.toFixed(1)} ms</span>}
            </span>
          </li>
        ))}
      </ul>
      <Readouts>
        <Readout label="Risky queries executed" value={`${m.slipped}/3`} tone={m.slipped ? 'bad' : 'ok'} />
        <Readout label="Selected query" value={q.outcome.toUpperCase()} tone={(q.outcome === 'blocked') === q.risky ? 'ok' : 'bad'} />
      </Readouts>
    </Demo>
  );
}
