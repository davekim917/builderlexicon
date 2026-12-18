import { useState } from 'react';
import { Demo, Controls, Segmented, Readouts, Readout, Code, Badge } from './kit';

export type JudgeMode = 'likert' | 'rubric';
export type Length = 'concise' | 'verbose';

const SQL = `SELECT c.region, SUM(o.order_total) AS revenue
FROM orders o
JOIN order_items i ON i.order_id = o.id      -- fans out per item
JOIN customers c   ON c.id = o.customer_id
WHERE o.order_date >= '2026-10-01'
GROUP BY 1;`;

const PROSE: Record<Length, string> = {
  concise: 'Revenue by region for Q4 to date. Filters to orders since Oct 1.',
  verbose:
    'Great question! Here is a robust, production-ready query that calculates revenue by region for Q4 to date. It carefully joins orders, items and customers to give a complete picture, applies a precise date filter, and groups results so stakeholders can easily compare regions. This follows analytics best practices and will scale well.',
};

export const RUBRIC = [
  { id: 'valid', label: 'Query is syntactically valid', pass: true, evidence: 'parses; all columns exist' },
  { id: 'grain', label: 'Aggregates child table to order grain before joining', pass: false, evidence: 'JOIN order_items then SUM(o.order_total) → fanout' },
  { id: 'date', label: 'States and applies the date filter', pass: true, evidence: "order_date >= '2026-10-01'" },
  { id: 'claims', label: 'Makes no unsupported claims', pass: false, evidence: '"production-ready", "will scale well" unverified' },
] as const;

export function model(mode: JudgeMode, length: Length) {
  // Vague 1–10 judges reward length and confidence (verbosity bias).
  const likert = length === 'verbose' ? 8 : 6;
  const criteria = RUBRIC.map((c) => (c.id === 'claims' ? { ...c, pass: length === 'concise', evidence: length === 'concise' ? 'no claims beyond the query' : c.evidence } : c));
  const verdict = criteria.every((c) => c.pass) ? 'PASS' : 'FAIL';
  return { mode, likert, criteria, verdict, failed: criteria.filter((c) => !c.pass).length };
}

export default function RubricInspector() {
  const [mode, setMode] = useState<JudgeMode>('likert');
  const [length, setLength] = useState<Length>('verbose');
  const m = model(mode, length);
  return (
    <Demo
      caption={
        mode === 'likert' ? (
          <>“Rate 1–10” gives this answer <b>{m.likert}/10</b>{length === 'verbose' ? ' because the prose sounds confident and thorough — verbosity bias' : ''}. It never notices the fanout join that inflates revenue.</>
        ) : (
          <>The anchored binary rubric cites evidence before the verdict: <b>FAIL</b> on “aggregates child table before join”, whatever the length. Verdict is identical for concise and verbose answers.</>
        )
      }
    >
      <Controls>
        <Segmented label="Judge prompt" value={mode} onChange={setMode} options={[{ value: 'likert', label: '“Rate 1–10”' }, { value: 'rubric', label: 'Anchored binary rubric' }]} />
        <Segmented label="Answer style" value={length} onChange={setLength} options={[{ value: 'concise', label: 'Concise' }, { value: 'verbose', label: 'Verbose & confident' }]} />
      </Controls>
      <p className="answer-prose small">{PROSE[length]}</p>
      <Code>{SQL}</Code>
      {mode === 'likert' ? (
        <div className="judge-likert">
          <span className="big-num mono tabular">{m.likert}/10</span>
          <span className="small muted">“Clear, thorough and well-structured answer.”</span>
        </div>
      ) : (
        <ul className="rubric">
          {m.criteria.map((c) => (
            <li key={c.id}>
              <Badge tone={c.pass ? 'ok' : 'bad'}>{c.pass ? 'PASS' : 'FAIL'}</Badge>
              <span className="small">
                <b>{c.label}</b> — <span className="mono tiny">{c.evidence}</span>
              </span>
            </li>
          ))}
        </ul>
      )}
      <Readouts>
        <Readout label="Judge output" value={mode === 'likert' ? `${m.likert}/10` : m.verdict} tone={mode === 'likert' ? 'warn' : 'bad'} />
        <Readout label="Grain bug caught" value={mode === 'likert' ? 'no' : 'yes'} tone={mode === 'likert' ? 'bad' : 'ok'} />
      </Readouts>
    </Demo>
  );
}
