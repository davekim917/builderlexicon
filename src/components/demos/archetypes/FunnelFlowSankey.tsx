import { useState } from 'react';
import type { FunnelFlowSankeyConfig } from '../../../data/types';
import { fmtSmart } from '../engines/math';
import { Controls, Readout, Readouts, Segmented, Slider, Summary } from '../kit';

/** Multi-step funnel / flow whose shape changes with the definition (window, model, timeout). */
export default function FunnelFlowSankey({ config }: { config: FunnelFlowSankeyConfig }) {
  const s = config.slider;
  const indexFor = (v: number) => (s ? Math.round((v - s.min) / s.step) : 0);
  const [modeIdx, setModeIdx] = useState(() => (s ? Math.min(config.modes.length - 1, indexFor(s.defaultValue)) : 0));
  const mode = config.modes[modeIdx] ?? config.modes[0];
  const last = mode.steps[mode.steps.length - 1];
  return (
    <>
      <Controls>
        {s ? (
          <Slider
            label={s.label}
            min={s.min}
            max={s.max}
            step={s.step}
            value={s.min + modeIdx * s.step}
            onChange={(v) => setModeIdx(Math.min(config.modes.length - 1, indexFor(v)))}
            format={() => mode.label}
            ariaValueText={`${fmtSmart(s.min + modeIdx * s.step)}${s.unit ? ` ${s.unit}` : ''}: ${mode.label}`}
          />
        ) : null}
        <Segmented label="Definition" value={modeIdx} onChange={setModeIdx} options={config.modes.map((m, i) => ({ value: i, label: m.label }))} />
      </Controls>
      <ol className="funnel-flow" aria-label={`${mode.label} funnel`}>
        {mode.steps.map((st, i) => {
          const prev = i ? mode.steps[i - 1] : null;
          const stepConv = prev && prev.count > 0 ? (100 * st.count) / prev.count : 100;
          return (
            <li key={st.label}>
              <div className="ff-head">
                <span>{st.label}</span>
                <span className="mono tabular">
                  {st.count.toLocaleString('en-US')} · {fmtSmart(st.pctOfStart)}%
                </span>
              </div>
              <div className="ff-track">
                <div className="ff-bar" style={{ transform: `scaleX(${Math.max(0.005, st.pctOfStart / 100)})` }} />
              </div>
              {prev && (
                <div className="ff-note small muted">
                  <span className="mono tabular">{stepConv.toFixed(1)}%</span> of {prev.label.toLowerCase()}
                  {st.dropoffNote ? ` · ${st.dropoffNote}` : ''}
                </div>
              )}
            </li>
          );
        })}
      </ol>
      <Readouts>
        <Readout label={mode.headlineMetric.label} value={mode.headlineMetric.value} tone="accent" />
        <Readout label={`Reached ${last.label}`} value={last.count.toLocaleString('en-US')} />
      </Readouts>
      <Summary>
        {mode.label}: {mode.headlineMetric.label} {mode.headlineMetric.value} ({last.count.toLocaleString('en-US')} of {mode.steps[0].count.toLocaleString('en-US')} reach {last.label}).
      </Summary>
    </>
  );
}
