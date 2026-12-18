import { useState } from 'react';
import { Demo, Controls, Toggle, Readouts, Readout, Panel, Badge, fmtUsd } from './kit';

// Sample Q4 ledger (in $): gross order value, then the adjustments each consumer may or may not apply.
const GROSS = 1_510_000;
const ADJ = { canceled: 60_000, tax: 30_000, refunds: 40_000 } as const;
type Adj = keyof typeof ADJ;

export const CONSUMERS = [
  { id: 'bi', name: 'BI Dashboard', applies: ['canceled', 'tax'] as Adj[], drift: 'forgot refunds' },
  { id: 'ai', name: 'AI Analyst', applies: [] as Adj[], drift: 'raw SUM(total) on staging' },
  { id: 'csv', name: 'Finance CSV', applies: ['canceled', 'tax', 'refunds'] as Adj[], drift: 'hand-built, correct' },
] as const;

const GOVERNED: Adj[] = ['canceled', 'tax', 'refunds'];

export function model(semanticLayer: boolean) {
  const values = CONSUMERS.map((c) => {
    const applies = semanticLayer ? GOVERNED : c.applies;
    const value = GROSS - applies.reduce((a, k) => a + ADJ[k], 0);
    return { ...c, applies, value };
  });
  const nums = values.map((v) => v.value);
  const spread = Math.max(...nums) - Math.min(...nums);
  return { values, spread, distinct: new Set(nums).size, governed: GROSS - GOVERNED.reduce((a, k) => a + ADJ[k], 0) };
}

const fmtM = (n: number) => `$${(n / 1e6).toFixed(2)}M`;

export default function SemanticConsistency() {
  const [on, setOn] = useState(false);
  const m = model(on);
  return (
    <Demo
      caption={
        on ? (
          <>All three consumers compile <code>net_revenue</code> from one governed YAML definition (excludes canceled orders, tax and refunds), so every answer locks to <b>{fmtM(m.governed)}</b>.</>
        ) : (
          <>
            Each consumer wrote its own SQL for “What was Q4 Net Revenue?”, so the same question returns <b>{m.distinct} different numbers</b> — a{' '}
            <b>{fmtUsd(m.spread)}</b> spread from filter drift on refunds, tax and canceled orders.
          </>
        )
      }
    >
      <Controls>
        <Toggle label={`Semantic layer: ${on ? 'ON' : 'OFF'}`} checked={on} onChange={setOn} hint="route every consumer through one metric definition" />
      </Controls>
      <div className="demo-cols3">
        {m.values.map((v) => (
          <Panel key={v.id} title={v.name} tone={on || v.value === m.governed ? 'ok' : 'bad'}>
            <div className="big-num tabular mono">{fmtM(v.value)}</div>
            <div className="small muted">{on ? 'metric: net_revenue (governed)' : v.drift}</div>
            <div className="tag-row">
              {(['canceled', 'tax', 'refunds'] as Adj[]).map((k) => (
                <Badge key={k} tone={v.applies.includes(k) ? 'ok' : 'bad'}>
                  {v.applies.includes(k) ? '−' : '+'} {k}
                </Badge>
              ))}
            </div>
          </Panel>
        ))}
      </div>
      <Readouts>
        <Readout label="Distinct answers" value={m.distinct} tone={m.distinct > 1 ? 'bad' : 'ok'} />
        <Readout label="Spread" value={fmtUsd(m.spread)} tone={m.spread ? 'bad' : 'ok'} />
      </Readouts>
    </Demo>
  );
}
