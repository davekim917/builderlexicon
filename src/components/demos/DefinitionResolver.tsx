import { useState } from 'react';
import { Demo, Controls, Segmented, Toggle, Panel, Code, Readouts, Readout } from './kit';

export type MetricKey = 'active' | 'margin' | 'churn';

// Illustrative sample values for a demo company — not benchmarks.
export const METRICS: Record<MetricKey, { prompt: string; unit: 'int' | 'pct'; defs: { label: string; formula: string; value: number }[]; canonical: { name: string; owner: string; formula: string; grain: string; exclusions: string[]; valid_dimensions: string[]; value: number } }> = {
  active: {
    prompt: '"Active users"',
    unit: 'int',
    defs: [
      { label: 'Analyst', formula: 'COUNT(DISTINCT user_id) WHERE logged_in, last 30d', value: 48_200 },
      { label: 'Agent', formula: 'COUNT(DISTINCT user_id) any event, last 30d', value: 61_900 },
      { label: 'Product', formula: 'users completing core action, last 28d', value: 31_400 },
    ],
    canonical: { name: 'active_users_28d', owner: 'product-analytics', formula: 'COUNT(DISTINCT user_id) WHERE event = core_action', grain: 'one row per user per day', exclusions: ['internal accounts', 'bots / synthetic traffic'], valid_dimensions: ['plan', 'platform', 'signup_cohort'], value: 31_400 },
  },
  margin: {
    prompt: '"Gross margin"',
    unit: 'pct',
    defs: [
      { label: 'Analyst', formula: '(revenue − cogs) / revenue', value: 0.62 },
      { label: 'Agent', formula: '(revenue − cogs − shipping) / revenue', value: 0.545 },
      { label: 'Finance', formula: '(net_revenue − landed_cogs) / net_revenue', value: 0.518 },
    ],
    canonical: { name: 'gross_margin_pct', owner: 'finance', formula: '(net_revenue − landed_cogs) / net_revenue', grain: 'one row per order', exclusions: ['canceled orders', 'tax', 'refunds'], valid_dimensions: ['channel', 'category', 'month'], value: 0.518 },
  },
  churn: {
    prompt: '"Churn rate"',
    unit: 'pct',
    defs: [
      { label: 'Analyst', formula: 'canceled / customers at start of month', value: 0.031 },
      { label: 'Agent', formula: 'not active 30d / all customers', value: 0.114 },
      { label: 'CS team', formula: 'canceled / customers at end of month', value: 0.028 },
    ],
    canonical: { name: 'logo_churn_rate_monthly', owner: 'revenue-ops', formula: 'canceled_in_month / paying_customers_at_month_start', grain: 'one row per customer per month', exclusions: ['trials', 'internal accounts'], valid_dimensions: ['plan', 'segment', 'region'], value: 0.031 },
  },
};

export function model(metric: MetricKey, registry: boolean) {
  const m = METRICS[metric];
  const values = registry ? [m.canonical.value] : m.defs.map((d) => d.value);
  const spread = Math.max(...values) - Math.min(...values);
  const relSpread = spread / Math.min(...values);
  return { ...m, values, spread, relSpread, definitions: registry ? 1 : m.defs.length };
}

const fmt = (v: number, unit: 'int' | 'pct') => (unit === 'pct' ? `${(v * 100).toFixed(1)}%` : v.toLocaleString('en-US'));

export default function DefinitionResolver() {
  const [metric, setMetric] = useState<MetricKey>('active');
  const [registry, setRegistry] = useState(false);
  const m = model(metric, registry);
  const c = m.canonical;
  return (
    <Demo
      caption={
        registry ? (
          <>
            The registry pins {m.prompt} to <code>{c.name}</code>, owned by <b>{c.owner}</b>, with explicit exclusions — every human and agent now reports{' '}
            <b>{fmt(c.value, m.unit)}</b>.
          </>
        ) : (
          <>
            Three reasonable people (or one agent guessing) define {m.prompt} three ways: answers range from <b>{fmt(Math.min(...m.values), m.unit)}</b> to{' '}
            <b>{fmt(Math.max(...m.values), m.unit)}</b> — a {Math.round(m.relSpread * 100)}% disagreement before anyone writes a chart.
          </>
        )
      }
    >
      <Controls>
        <Segmented
          label="Ambiguous prompt"
          value={metric}
          onChange={setMetric}
          options={[
            { value: 'active', label: 'Active users' },
            { value: 'margin', label: 'Gross margin' },
            { value: 'churn', label: 'Churn rate' },
          ]}
        />
        <Toggle label="Apply registry contract" checked={registry} onChange={setRegistry} />
      </Controls>
      {registry ? (
        <Panel title={`metrics/${c.name}.yml`} tone="ok">
          <Code>{`name: ${c.name}\nowner: ${c.owner}\nformula: ${c.formula}\ngrain: ${c.grain}\nexclusions: [${c.exclusions.join(', ')}]\nvalid_dimensions: [${c.valid_dimensions.join(', ')}]\nstatus: active · last_verified_at: 2026-12-01`}</Code>
        </Panel>
      ) : (
        <div className="demo-cols3">
          {m.defs.map((d) => (
            <Panel key={d.label} title={d.label} tone="warn">
              <div className="big-num tabular mono">{fmt(d.value, m.unit)}</div>
              <div className="small mono muted">{d.formula}</div>
            </Panel>
          ))}
        </div>
      )}
      <Readouts>
        <Readout label="Definitions in play" value={m.definitions} tone={m.definitions > 1 ? 'bad' : 'ok'} />
        <Readout label="Answer spread" value={m.unit === 'pct' ? `${(m.spread * 100).toFixed(1)} pts` : m.spread.toLocaleString('en-US')} tone={m.spread ? 'bad' : 'ok'} />
      </Readouts>
    </Demo>
  );
}
