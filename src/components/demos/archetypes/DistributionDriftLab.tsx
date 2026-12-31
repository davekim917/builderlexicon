import { useState } from 'react';
import type { DistributionDriftLabConfig } from '../../../data/types';
import { driftStat, illustrativeAccuracy, psi, transform } from '../engines/drift';
import { undash } from '../../../lib/prose';
import { Controls, Readout, Readouts, Slider, Summary, Svg, Toggle, labelWidth, useChartWidth, fmtSetting } from '../kit';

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

  const [box, W] = useChartWidth();
  const n = cur.length;
  const maxP = Math.max(...ref, ...cur, 0.01);
  const widest = Math.max(...config.binLabels.map(labelWidth));
  // Labels that do not fit under their bars go beside them instead.
  const sideways = widest * 1.2 > W / n;
  const row = 34;
  const H = sideways ? n * row + 4 : W < 520 ? 200 : 240;
  const bw = W / n;
  const room = sideways ? W - Math.min(widest, W * 0.42) - 12 : H - 34;
  const len = (p: number) => (p / maxP) * room;
  return (
    <>
      <Controls>
        {config.sliders.map((s) => (
          <Slider key={s.id} label={s.label} min={s.min} max={s.max} step={s.step} value={values[s.id]} onChange={(v) => setValues((c) => ({ ...c, [s.id]: v }))} format={(v) => `${fmtSetting(v)}${s.unit ? ` ${s.unit}` : ''}`} />
        ))}
        {(config.toggles ?? []).map((t) => (
          <Toggle key={t.id} label={t.label} checked={Boolean(flags[t.id])} onChange={(v) => setFlags((c) => ({ ...c, [t.id]: v }))} />
        ))}
      </Controls>
      <div className="chart" ref={box}>
        <Svg w={W} h={H} label={`${config.metricLabel}: reference vs current distribution`}>
          {!sideways && <line className="axis" x1={0} x2={W} y1={H - 26} y2={H - 26} />}
          {cur.map((p, i) => {
            const tone = alert ? 'bad' : 'ok';
            return (
              <g key={config.binLabels[i]}>
                {sideways ? (
                  <>
                    {flags.showReference !== false && <rect className="bar" data-tone="neutral" x={W - room} y={i * row + 4} width={len(ref[i])} height={row - 8} />}
                    <rect className="bar" data-tone={tone} x={W - room} y={i * row + 11} width={len(p)} height={row - 22} />
                    <text className="axis-label" x={W - room - 10} y={i * row + row / 2 + 4} textAnchor="end">
                      {config.binLabels[i]}
                    </text>
                  </>
                ) : (
                  <>
                    {flags.showReference !== false && <rect className="bar" data-tone="neutral" x={i * bw + 3} y={H - 26 - len(ref[i])} width={bw - 6} height={len(ref[i])} />}
                    <rect className="bar" data-tone={tone} x={i * bw + bw * 0.28} y={H - 26 - len(p)} width={bw * 0.44} height={len(p)} />
                    <text className="axis-label" x={i * bw + bw / 2} y={H - 8} textAnchor="middle">
                      {config.binLabels[i]}
                    </text>
                  </>
                )}
              </g>
            );
          })}
        </Svg>
      </div>
      <ul className="legend-row">
        <li data-tone="muted">Reference (baseline)</li>
        <li data-tone={alert ? 'bad' : 'ok'}>Current</li>
        <li className="muted">{undash(config.metricLabel)}</li>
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
