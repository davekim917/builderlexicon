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
  const isBayesian = config.calculatorId === 'bayesian-beta-update';
  const mdeSlider = config.calculatorId === 'cuped-variance' ? config.sliders.find((s) => s.id === 'mde') : undefined;
  const extraParams: Record<string, number> = mdeSlider ? { refMde: mdeSlider.defaultValue } : {};
  const r = calc.compute({ ...calc.params, ...extraParams, ...values }, { ...calc.toggles, ...flags });
  const tone = r.pass ? 'ok' : 'bad';
  const sliderMax = (id: string, max: number) => {
    if (!isBayesian) return max;
    if (id === 'conversionsA') return Math.min(max, values.visitorsA ?? calc.params.visitorsA);
    if (id === 'conversionsB') return Math.min(max, values.visitorsB ?? calc.params.visitorsB);
    return max;
  };
  const updateSlider = (id: string, v: number) => {
    setValues((cur) => {
      const next = { ...cur, [id]: v };
      if (isBayesian) {
        if (id === 'visitorsA' && next.conversionsA !== undefined && next.conversionsA > v) next.conversionsA = v;
        if (id === 'visitorsB' && next.conversionsB !== undefined && next.conversionsB > v) next.conversionsB = v;
        if (id === 'conversionsA') next.conversionsA = Math.min(v, next.visitorsA ?? calc.params.visitorsA);
        if (id === 'conversionsB') next.conversionsB = Math.min(v, next.visitorsB ?? calc.params.visitorsB);
      }
      return next;
    });
  };
  return (
    <>
      <Controls>
        {config.sliders.map((s) => {
          const max = sliderMax(s.id, s.max);
          const val = Math.min(values[s.id], max);
          return (
            <Slider
              key={s.id}
              label={s.label}
              min={s.min}
              max={max}
              step={s.step}
              value={val}
              onChange={(v) => updateSlider(s.id, v)}
              format={(v) => `${fmtSmart(v)}${s.unit ? ` ${s.unit}` : ''}`}
            />
          );
        })}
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
