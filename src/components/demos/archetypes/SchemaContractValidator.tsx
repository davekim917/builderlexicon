import { useState } from 'react';
import type { SchemaContractValidatorConfig } from '../../../data/types';
import { Badge, Code, Controls, Panel, Readout, Readouts, Segmented, Summary, Table, Toggle, type Tone } from '../kit';

const SEV_TONE: Record<SchemaContractValidatorConfig['mutations'][number]['severity'], Tone> = { compatible: 'ok', warning: 'warn', breaking: 'bad' };

/** Proposed schema change → contract checks → pass/fail gate, with a strictness switch. */
export default function SchemaContractValidator({ config }: { config: SchemaContractValidatorConfig }) {
  const [mutationId, setMutationId] = useState(config.mutations[0].id);
  const [strict, setStrict] = useState(true);
  const m = config.mutations.find((x) => x.id === mutationId) ?? config.mutations[0];
  const blocked = m.severity === 'breaking' || (strict && m.severity === 'warning');
  const tone: Tone = blocked ? 'bad' : m.severity === 'warning' ? 'warn' : 'ok';
  return (
    <>
      <Controls>
        <Segmented label="Proposed change" value={m.id} onChange={setMutationId} options={config.mutations.map((x) => ({ value: x.id, label: x.label }))} />
        <Toggle label="Strict mode" hint="warnings block the merge" checked={strict} onChange={setStrict} />
      </Controls>
      <div className="demo-cols2">
        <Panel title={`contract · ${config.baselineSchema.length} fields`}>
          <Table
            head={['field', 'type', 'required', 'constraint']}
            rows={config.baselineSchema.map((f) => [f.field, f.type, f.required ? 'yes' : 'no', f.constraint ?? '—'])}
          />
        </Panel>
        <Panel title={<>diff <Badge tone={SEV_TONE[m.severity]}>{m.severity.toUpperCase()}</Badge></>} tone={SEV_TONE[m.severity]}>
          <Code label="Schema diff">{m.diffSummary}</Code>
          {m.failingChecks.length > 0 ? (
            <ul className="check-list">
              {m.failingChecks.map((c) => (
                <li key={c} data-tone="bad">
                  ✕ {c}
                </li>
              ))}
            </ul>
          ) : (
            <p className="small" data-tone="ok">
              ✓ All contract checks pass
            </p>
          )}
        </Panel>
      </div>
      <Readouts>
        <Readout label="Gate" value={blocked ? 'BLOCKED' : 'PASS'} tone={tone} />
        <Readout label="Failing checks" value={m.failingChecks.length} tone={m.failingChecks.length ? 'bad' : 'ok'} />
        <Readout label="Mode" value={strict ? 'strict' : 'lenient'} />
      </Readouts>
      <Summary tone={tone}>
        {m.label} → {blocked ? 'merge blocked' : 'merge allowed'} ({m.severity}, {strict ? 'strict' : 'lenient'} mode). {m.downstreamImpact}
      </Summary>
    </>
  );
}
