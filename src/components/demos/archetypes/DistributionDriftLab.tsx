import { useState } from 'react';
import type { DistributionDriftLabConfig } from '../../../data/types';
import { driftStat, illustrativeAccuracy, psi, transform } from '../engines/drift';
import { fmtSmart } from '../engines/math';
import { Controls, Readout, Readouts, Slider, Summary, Svg, Toggle } from '../kit';

/** Reference vs. current histogram with live drift statistic against an alert threshold. */
export default function DistributionDriftLab({ config }: { config: DistributionDriftLabConfig }) {
  const [values, setValues] = useState<Record<string, number>>(() => Object.fromEntries(config.sliders.map((s) => [s.id, s.defaultValue])));
  const [flags, setFlags] = useState<Record<string, boolean>>(() => ({ showReference: true, ...Object.fromEntries((config.toggles ?? []).map((t) => [t.id, t.defaultChecked])) }));
  const total = config.baselineBins.reduce((a, b) => a + b, 0);
  const ref = config.baselineBins.map((b) => b / total);
  const cur = transform(config.baselineBins, values);
  const stat = driftStat(config.statLabel, ref, cur, config.binLabels);
  const alert = Math.abs(stat) >= config.alertThreshold;
  const hasConcept = (config.toggles ?? []).some((t) => t.id === 'conceptShift');
  const acc = illustrativeAccuracy(psi(ref, cur), Boolean(flags.conceptShift));
  const statFmt = config.statLabel === 'Mean Shift %' ? `${stat >= 0 ? '+' : ''}${stat.toFixed(1)}%` : stat.toFixed(3);

  const W = 480;
  const H = 170;
  const n = cur.length;
  const bw = (W - 20) / n;
  const maxP = Math.max(...ref, ...cur, 0.01);
  const h = (p: number) => (p / maxP) * (H - 42);
  return (
    <>
      <Controls>
        {config.sliders.map((s) => (
          <Slider key={s.id} label={s.label} min={s.min} max={s.max} step={s.step} value={values[s.id]} onChange={(v) => setValues((c) => ({ ...c, [s.id]: v }))} format={(v) => `${fmtSmart(v)}${s.unit ? ` ${s.unit}` : ''}`} />
        ))}
        {(config.toggles ?? []).map((t) => (
          <Toggle key={t.id} label={t.label} checked={Boolean(flags[t.id])} onChange={(v) => setFlags((c) => ({ ...c, [t.id]: v }))} />
        ))}
      </Controls>
      <Svg w={W} h={H} label={`${config.metricLabel}: reference vs current distribution`}>
        <line className="axis" x1={10} x2={W - 10} y1={H - 26} y2={H - 26} />
        {cur.map((p, i) => (
          <g key={config.binLabels[i]}>
            {flags.showReference !== false && <rect className="bar" data-tone="neutral" x={10 + i * bw + 3} y={H - 26 - h(ref[i])} width={bw - 6} height={h(ref[i])} opacity={0.45} />}
            <rect className="bar" data-tone={alert ? 'bad' : 'ok'} x={10 + i * bw + bw * 0.3} y={H - 26 - h(p)} width={bw * 0.4} height={h(p)} />
            <text className="axis-label tiny" x={10 + i * bw + bw / 2} y={H - 10} textAnchor="middle">
              {config.binLabels[i]}
            </text>
          </g>
        ))}
      </Svg>
      <ul className="legend-row">
        <li data-tone="muted">Reference (baseline)</li>
        <li data-tone={alert ? 'bad' : 'ok'}>Current</li>
        <li className="muted">{config.metricLabel}</li>
      </ul>
      <Readouts>
        <Readout label={config.statLabel} value={statFmt} tone={alert ? 'bad' : 'ok'} sub={`alert at ${config.alertThreshold}`} />
        <Readout label="Monitor" value={alert ? 'ALERT' : 'OK'} tone={alert ? 'bad' : 'ok'} />
        {hasConcept && <Readout label="Live accuracy" value={`${acc.toFixed(0)}%`} tone={acc < 70 ? 'bad' : 'ok'} sub="illustrative" />}
      </Readouts>
      <Summary tone={alert ? 'bad' : 'ok'}>
        {config.statLabel} = {statFmt} vs alert threshold {config.alertThreshold}: {alert ? 'drift alert fires' : 'no alert'}
        {hasConcept ? ` · live accuracy ${acc.toFixed(0)}%${flags.conceptShift && !alert ? ' while the input monitor stays green' : ''}` : ''}.
      </Summary>
    </>
  );
}
