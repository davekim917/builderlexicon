import { useMemo, useState } from 'react';
import type { CurveSliderSimConfig } from '../../../data/types';
import { CURVE_FORMULAS, resolveParams, type CurveContext } from '../engines/curves';
import { clamp, fmtSmart } from '../engines/math';
import { Controls, Readout, Readouts, Slider, Summary, Svg, linePath } from '../kit';

const defaults = (c: CurveSliderSimConfig) => Object.fromEntries(c.sliders.map((s) => [s.id, s.defaultValue]));
export const fmtVal = (v: number, unit?: string) => {
  if (!Number.isFinite(v)) return Number.isNaN(v) ? '—' : v < 0 ? '-∞' : '∞';
  return `${fmtSmart(v)}${unit ? (unit === '%' || unit === 'x' || unit === 'k' ? unit : ` ${unit}`) : ''}`;
};

/** Continuous 1–3 series chart driven by a named formula, with live KPI readouts. */
export default function CurveSliderSim({ config }: { config: CurveSliderSimConfig }) {
  const formula = CURVE_FORMULAS[config.formulaId];
  const [values, setValues] = useState<Record<string, number>>(() => defaults(config));
  const params = resolveParams(formula, values);
  const ctx: CurveContext = useMemo(
    () => ({ xRange: config.xRange, sliderIds: config.sliders.map((s) => s.id), yLabel: config.yLabel }),
    [config],
  );
  const series = formula.series(params, ctx);
  const marker = formula.marker?.(params, ctx) ?? null;
  const readouts = config.readouts.map((r) => ({ ...r, value: formula.readouts[r.id](params, ctx) }));

  const W = 480;
  const H = 200;
  const pad = { l: 34, r: 12, t: 12, b: 28 };
  const [x0, x1] = config.xRange;
  const [y0, y1] = config.yRange;
  const sx = (x: number) => pad.l + ((x - x0) / (x1 - x0)) * (W - pad.l - pad.r);
  const sy = (y: number) => pad.t + (1 - (clamp(y, y0, y1) - y0) / (y1 - y0)) * (H - pad.t - pad.b);
  const activePreset = config.presets?.find((p) => Object.entries(p.values).every(([k, v]) => values[k] === v));

  return (
    <>
      {config.presets && config.presets.length > 0 && (
        <div className="preset-row" role="group" aria-label="Scenario presets">
          {config.presets.map((p) => (
            <button key={p.label} type="button" className="pill press" aria-pressed={activePreset === p} onClick={() => setValues({ ...values, ...p.values })}>
              {p.label}
            </button>
          ))}
        </div>
      )}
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
            format={(v) => `${Number.isInteger(s.step) ? v : v.toFixed(Math.min(3, (String(s.step).split('.')[1] ?? '').length))}${s.unit ? ` ${s.unit}` : ''}`}
          />
        ))}
      </Controls>
      <Svg w={W} h={H} label={`${config.yLabel} vs ${config.xLabel}`}>
        <rect className="plot-bg" x={pad.l} y={pad.t} width={W - pad.l - pad.r} height={H - pad.t - pad.b} />
        <line className="axis" x1={pad.l} x2={W - pad.r} y1={H - pad.b} y2={H - pad.b} />
        <line className="axis" x1={pad.l} x2={pad.l} y1={pad.t} y2={H - pad.b} />
        {series.map((s) => (
          <path key={s.id} className="series" data-tone={s.tone} data-dashed={s.dashed || undefined} d={linePath(s.points.map(([x, y]) => [sx(x), sy(y)] as const))} />
        ))}
        {marker && marker.x >= x0 && marker.x <= x1 && (
          <>
            <line className="cutoff" x1={sx(marker.x)} x2={sx(marker.x)} y1={pad.t} y2={H - pad.b} />
            <text className="axis-label" x={sx(marker.x) + 4} y={pad.t + 10}>
              {marker.label}
            </text>
          </>
        )}
        <text className="axis-label" x={pad.l} y={H - 8}>
          {fmtSmart(x0)}
        </text>
        <text className="axis-label" x={W - pad.r} y={H - 8} textAnchor="end">
          {fmtSmart(x1)}
        </text>
        <text className="axis-label" x={(W + pad.l) / 2} y={H - 8} textAnchor="middle">
          {config.xLabel}
        </text>
        <text className="axis-label" x={4} y={pad.t + 8}>
          {fmtSmart(y1)}
        </text>
        <text className="axis-label" x={4} y={H - pad.b}>
          {fmtSmart(y0)}
        </text>
      </Svg>
      <ul className="legend-row" aria-label="Series">
        {series.map((s) => (
          <li key={s.id} data-tone={s.tone} data-dashed={s.dashed || undefined}>
            {s.label}
          </li>
        ))}
        <li className="muted">y: {config.yLabel}</li>
      </ul>
      <Readouts>
        {readouts.map((r) => (
          <Readout key={r.id} label={r.label} value={fmtVal(r.value, r.unit)} />
        ))}
      </Readouts>
      <Summary>
        {config.sliders.map((s) => `${s.label} ${fmtSmart(values[s.id])}${s.unit ? ` ${s.unit}` : ''}`).join(' · ')} → {readouts.map((r) => `${r.label}: ${fmtVal(r.value, r.unit)}`).join(' · ')}
      </Summary>
    </>
  );
}
