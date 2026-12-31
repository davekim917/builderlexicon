import { useState } from 'react';
import type { SqlTableDiffConfig } from '../../../data/types';
import { Badge, Code, Controls, Panel, Readout, Readouts, Segmented, Summary, Table, Toggle, type Tone } from '../kit';

const TONE: Record<SqlTableDiffConfig['modes'][number]['status'], Tone> = { ok: 'ok', warn: 'warn', error: 'bad' };
const STATUS_LABEL = { ok: 'PASS', warn: 'CHECK', error: 'BUG' } as const;

/** One long line of SQL, broken where a person would: at its top-level clauses and before a trailing comment. */
export function breakSql(sql: string): string {
  if (sql.includes('\n') || sql.length < 60) return sql;
  let depth = 0;
  let out = '';
  for (let i = 0; i < sql.length; i++) {
    const c = sql[i];
    if (c === '(') depth++;
    if (c === ')') depth--;
    const clause = c === ' ' && depth === 0 && /^ (FROM|(LEFT |RIGHT |INNER |FULL |CROSS )?(OUTER )?JOIN|WHERE|GROUP BY|ORDER BY|HAVING|QUALIFY|UNION|WINDOW|SELECT|WHEN (NOT )?MATCHED|--)\b|^ --/.test(sql.slice(i, i + 24));
    const inJoin = clause && /(LEFT|RIGHT|INNER|FULL|CROSS|OUTER)$/.test(out);
    out += clause && !inJoin ? '\n' : c;
  }
  return out;
}

/** Input table(s) → SQL mode → output table, with row-count / metric delta callouts. */
export default function SqlTableDiff({ config }: { config: SqlTableDiffConfig }) {
  const [modeId, setModeId] = useState(config.modes[0].id);
  const [showInputs, setShowInputs] = useState(true);
  const mode = config.modes.find((m) => m.id === modeId) ?? config.modes[0];
  const inputRows = config.leftTable.rows.length;
  const highlight = new Set(mode.highlightRows ?? []);
  const tone = TONE[mode.status];
  return (
    <>
      <Controls>
        <Segmented label="SQL variant" value={mode.id} onChange={setModeId} options={config.modes.map((m) => ({ value: m.id, label: m.label }))} />
        <Toggle label="Show input tables" checked={showInputs} onChange={setShowInputs} />
      </Controls>
      {showInputs && (
        <div className={config.rightTable ? 'demo-cols2' : undefined}>
          <Panel title={`${config.leftTable.name} · ${inputRows} rows`}>
            <Table head={config.leftTable.columns} rows={config.leftTable.rows} />
          </Panel>
          {config.rightTable && (
            <Panel title={`${config.rightTable.name} · ${config.rightTable.rows.length} rows`}>
              <Table head={config.rightTable.columns} rows={config.rightTable.rows} />
            </Panel>
          )}
        </div>
      )}
      <Panel title={<>Query <Badge tone={tone}>{STATUS_LABEL[mode.status]}</Badge></>} tone={tone}>
        <Code>{breakSql(mode.sqlSnippet)}</Code>
      </Panel>
      <Panel title={`Output · ${mode.outputRows.length} rows`}>
        <Table head={mode.outputColumns} rows={mode.outputRows} rowTone={(i) => (highlight.has(i) ? tone : undefined)} />
      </Panel>
      <Readouts>
        <Readout label={`${config.leftTable.name} rows`} value={inputRows} />
        <Readout label="Output rows" value={mode.outputRows.length} tone={mode.outputRows.length !== inputRows ? tone : 'ok'} />
        <Readout label={mode.metricReadout.label} value={mode.metricReadout.value} tone={tone} sub={mode.metricReadout.delta} />
      </Readouts>
      <Summary tone={tone}>
        {mode.label}: {mode.outputRows.length} output rows ({config.leftTable.name}: {inputRows} rows) · {mode.metricReadout.label} {mode.metricReadout.value}
        {mode.metricReadout.delta ? ` (${mode.metricReadout.delta})` : ''}.
      </Summary>
    </>
  );
}
