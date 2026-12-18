import { useState } from 'react';
import type { TokenContextMeterConfig } from '../../../data/types';
import { applyContextSliders, contextStats } from '../engines/context';
import { fmtSmart } from '../engines/math';
import { Controls, Readout, Readouts, Segmented, Slider, Summary } from '../kit';

const k = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(n >= 10000 ? 0 : 1)}k` : String(n));

/** Context-window budget bar: segments by kind, fill %, signal density and measured recall per preset. */
export default function TokenContextMeter({ config }: { config: TokenContextMeterConfig }) {
  const [presetId, setPresetId] = useState(config.presets[0].id);
  const [values, setValues] = useState<Record<string, number>>(() => Object.fromEntries((config.sliders ?? []).map((s) => [s.id, s.defaultValue])));
  const preset = config.presets.find((p) => p.id === presetId) ?? config.presets[0];
  const segments = applyContextSliders(preset.segments, values);
  const st = contextStats(segments, config.maxTokens);
  const recallTone = preset.recallScorePct >= 90 ? 'ok' : preset.recallScorePct >= 75 ? 'warn' : 'bad';
  return (
    <>
      <Controls>
        <Segmented label="Context state" value={preset.id} onChange={setPresetId} options={config.presets.map((p) => ({ value: p.id, label: p.label }))} />
        {(config.sliders ?? []).map((s) => (
          <Slider key={s.id} label={s.label} min={s.min} max={s.max} step={s.step} value={values[s.id]} onChange={(v) => setValues((c) => ({ ...c, [s.id]: v }))} format={(v) => `${fmtSmart(v)}${s.unit ? ` ${s.unit}` : ''}`} />
        ))}
      </Controls>
      <div className="ctx-meter" role="img" aria-label={`${st.total.toLocaleString('en-US')} of ${config.maxTokens.toLocaleString('en-US')} tokens used`}>
        <div className="ctx-track">
          {segments.map((s, i) => (
            <span key={`${s.label}-${i}`} className="ctx-seg" data-kind={s.kind} style={{ flexGrow: s.tokens, flexBasis: 0 }} title={`${s.label}: ${s.tokens.toLocaleString('en-US')} tokens`} />
          ))}
          <span className="ctx-seg" data-kind="free" style={{ flexGrow: Math.max(0, config.maxTokens - st.total), flexBasis: 0 }} />
        </div>
      </div>
      <ul className="legend-row">
        {segments.map((s, i) => (
          <li key={`${s.label}-${i}`} data-kind={s.kind}>
            {s.label} <span className="mono tabular">{k(s.tokens)}</span>
          </li>
        ))}
      </ul>
      <Readouts>
        <Readout label="Window fill" value={`${st.fillPct.toFixed(0)}%`} tone={st.overflow ? 'bad' : st.fillPct > 80 ? 'warn' : 'ok'} sub={`${k(st.total)} / ${k(config.maxTokens)}`} />
        <Readout label="Signal density" value={`${st.signalPct.toFixed(0)}%`} tone={st.signalPct >= 70 ? 'ok' : 'warn'} sub="non-noise tokens" />
        <Readout label="Instruction recall" value={`${preset.recallScorePct}%`} tone={recallTone} sub="measured for this preset" />
      </Readouts>
      <Summary tone={st.overflow ? 'bad' : recallTone}>
        {preset.label}: {k(st.total)} of {k(config.maxTokens)} tokens ({st.fillPct.toFixed(0)}%), {st.signalPct.toFixed(0)}% signal{st.overflow ? ' — over budget' : ''}. {preset.note}
      </Summary>
    </>
  );
}
