import { useState } from 'react';
import { Demo, Controls, Toggle, Readouts, Readout, Badge } from './kit';

export const MUTATIONS = [
  { id: 'rename', label: 'Rename price_cents → price', breaking: true, reason: 'column removed from contract; consumers select price_cents', hits: ['fct_orders', 'revenue_dashboard', 'ai_analyst'] },
  { id: 'type', label: 'Change zip_code STRING → INT', breaking: true, reason: 'type narrowing drops leading zeros (02139 → 2139)', hits: ['shipping_model', 'geo_dashboard'] },
  { id: 'add', label: 'Add nullable column gift_note', breaking: false, reason: 'additive + nullable: existing queries unaffected', hits: [] as string[] },
  { id: 'nulls', label: 'Send 12% NULL user_id', breaking: true, reason: 'violates not_null(user_id) — joins silently drop 12% of orders', hits: ['fct_orders', 'retention_model', 'ai_analyst'] },
] as const;

export const CONSUMERS = ['fct_orders', 'revenue_dashboard', 'shipping_model', 'geo_dashboard', 'retention_model', 'ai_analyst'];

export function model(active: Record<string, boolean>) {
  const on = MUTATIONS.filter((m) => active[m.id]);
  const breaking = on.filter((m) => m.breaking);
  const affected = new Set<string>(breaking.flatMap((m) => m.hits));
  return { on, breaking, affected, blocked: breaking.length > 0 };
}

export default function ContractGate() {
  const [active, setActive] = useState<Record<string, boolean>>({ rename: false, type: false, add: false, nulls: false });
  const m = model(active);
  return (
    <Demo
      caption={
        !m.on.length ? (
          <>No producer changes staged. Toggle mutations to run them through the contract validator in CI.</>
        ) : m.blocked ? (
          <>
            CI is <b>BLOCKED</b>: {m.breaking.length} breaking change{m.breaking.length > 1 ? 's' : ''} would hit <b>{m.affected.size} downstream consumer{m.affected.size > 1 ? 's' : ''}</b>. Ship it as a new
            versioned field with a 30–90 day deprecation window instead.
          </>
        ) : (
          <>Adding a nullable column is backward-compatible — the contract passes and no consumer changes behavior.</>
        )
      }
    >
      <Controls>
        {MUTATIONS.map((mu) => (
          <Toggle key={mu.id} label={mu.label} checked={active[mu.id]} onChange={(v) => setActive((a) => ({ ...a, [mu.id]: v }))} />
        ))}
      </Controls>
      <ul className="verdicts">
        {MUTATIONS.map((mu) => (
          <li key={mu.id} data-on={active[mu.id]}>
            <Badge tone={!active[mu.id] ? 'neutral' : mu.breaking ? 'bad' : 'ok'}>{!active[mu.id] ? 'not staged' : mu.breaking ? 'BREAKING · blocked in CI' : 'BACKWARD-COMPATIBLE · allowed'}</Badge>
            <span className="small">
              <b>{mu.label}</b> — {mu.reason}
            </span>
          </li>
        ))}
      </ul>
      <div className="consumer-row" aria-label="Downstream consumers">
        {CONSUMERS.map((c) => (
          <span key={c} className="node mono small" data-tone={m.affected.has(c) ? 'bad' : 'ok'}>
            {c}
          </span>
        ))}
      </div>
      <Readouts>
        <Readout label="CI contract check" value={m.blocked ? 'BLOCKED' : 'PASS'} tone={m.blocked ? 'bad' : 'ok'} />
        <Readout label="Consumers at risk" value={m.affected.size} tone={m.affected.size ? 'bad' : 'ok'} />
      </Readouts>
    </Demo>
  );
}
