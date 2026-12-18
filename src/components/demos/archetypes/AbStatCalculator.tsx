import { useState } from 'react';
import type { AbStatCalculatorConfig } from '../../../data/types';
import { STAT_CALCULATORS } from '../engines/calculators';
import { fmtSmart } from '../engines/math';
import { Badge, Controls, Meter, Readout, Readouts, Slider, Summary, Toggle } from '../kit';

/** Experimentation / causal calculator: sliders + toggles feed a named statistical engine. */
export default function AbStatCalculator({ config }: { config: AbStatCalculatorConfig }) {
  const calc = STAT_CALCULATORS[config.calculatorId];
  const [values, setValues] = useState<Record<string, number>>(() => Object.fromEntries(config.sliders.map((s) => [s.id, s.defaultValue])));
  const [flags, setFlags] = useState<Record<string, boolean>>(() => Object.fromEntries((config.toggles ?? []).map((t) => [t.id, t.defaultChecked])));
  const r = calc.compute({ ...calc.params, ...values }, { ...calc.toggles, ...flags });
  const tone = r.pass ? 'ok' : 'bad';
  return (
    <>
      <Controls>
        {config.sliders.map((s) => (
          <Slider
            key={s.id}
            label={s.label}
            min={s.min}
            max={s.max}
            step={s.step}
            value={values[s.id]}
            onChange={(v) => setValues((cur) => ({ ...cur, [s.id]: v }))}
            format={(v) => `${fmtSmart(v)}${s.unit ? ` ${s.unit}` : ''}`}
          />
        ))}
        {(config.toggles ?? []).map((t) => (
          <Toggle key={t.id} label={t.label} checked={flags[t.id]} onChange={(v) => setFlags((cur) => ({ ...cur, [t.id]: v }))} />
        ))}
      </Controls>
      {r.bars && (
        <div className="meters">
          {r.bars.map((b) => (
            <Meter key={b.label} label={b.label} right={b.display} value={b.value} max={b.max} tone={b.tone ?? 'accent'} />
          ))}
        </div>
      )}
      <Readouts>
        {r.readouts.map((x) => (
          <Readout key={x.label} label={x.label} value={x.value} tone={x.tone} />
        ))}
      </Readouts>
      <div className="verdict" data-tone={tone}>
        <Badge tone={tone}>{r.pass ? 'PASS' : 'FAIL'}</Badge> <span>{r.pass ? config.verdictLabels.pass : config.verdictLabels.fail}</span>
      </div>
      <Summary tone={tone}>{r.detail}</Summary>
    </>
  );
}
