import { useState } from 'react';
import type { MatrixCell, MatrixGridExplorerConfig } from '../../../data/types';
import { fmtSmart } from '../engines/math';
import { Controls, Panel, Readout, Readouts, Segmented, Slider, Summary } from '../kit';

function cellTone(c: MatrixCell, scale: MatrixGridExplorerConfig['colorScale'], lo: number, hi: number) {
  if (scale === 'status') return c.state === 'pruned' ? 'pruned' : c.state === 'warn' ? 'warn' : 'active';
  const t = hi > lo ? (c.value - lo) / (hi - lo) : 0.5;
  return scale === 'diverging' ? (t < 0.4 ? 'neg' : t > 0.6 ? 'pos' : 'mid') : t > 0.66 ? 'hi' : t > 0.33 ? 'md' : 'lo';
}

/** Clickable 2D grid (heatmap, confusion matrix, partition map) with modes and an optional threshold filter. */
export default function MatrixGridExplorer({ config }: { config: MatrixGridExplorerConfig }) {
  const [modeId, setModeId] = useState(config.modes[0].id);
  const [threshold, setThreshold] = useState(config.slider?.defaultValue ?? -Infinity);
  const [picked, setPicked] = useState<[number, number] | null>(null);
  const mode = config.modes.find((m) => m.id === modeId) ?? config.modes[0];
  const all = mode.cells.flat();
  const lo = Math.min(...all.map((c) => c.value));
  const hi = Math.max(...all.map((c) => c.value));
  const passing = config.slider ? all.filter((c) => c.value >= threshold).length : all.length;
  const cell = picked ? mode.cells[picked[0]]?.[picked[1]] : undefined;
  const sliderFmt = (v: number) => `${fmtSmart(v)}${config.slider?.unit ? ` ${config.slider.unit}` : ''}`;
  return (
    <>
      <Controls>
        {config.modes.length > 1 && <Segmented label="Mode" value={mode.id} onChange={setModeId} options={config.modes.map((m) => ({ value: m.id, label: m.label }))} />}
        {config.slider && <Slider label={config.slider.label} min={config.slider.min} max={config.slider.max} step={config.slider.step} value={threshold} onChange={setThreshold} format={sliderFmt} />}
      </Controls>
      <div className="matrix-wrap">
        <table className="matrix mono" aria-label={`${mode.label} grid`}>
          <thead>
            <tr>
              <th scope="col" />
              {config.colLabels.map((c) => (
                <th key={c} scope="col">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {mode.cells.map((row, ri) => (
              <tr key={config.rowLabels[ri]}>
                <th scope="row">{config.rowLabels[ri]}</th>
                {row.map((c, ci) => (
                  <td key={ci}>
                    <button
                      type="button"
                      className="matrix-cell press tabular"
                      data-tone={cellTone(c, config.colorScale, lo, hi)}
                      data-dim={config.slider && c.value < threshold ? true : undefined}
                      aria-pressed={picked?.[0] === ri && picked?.[1] === ci}
                      aria-label={`${config.rowLabels[ri]} × ${config.colLabels[ci]}: ${c.display}`}
                      onClick={() => setPicked([ri, ci])}
                    >
                      {c.display}
                    </button>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {cell && picked && (
        <Panel title={`${config.rowLabels[picked[0]]} × ${config.colLabels[picked[1]]}`}>
          <p className="small">
            <b className="mono tabular">{cell.display}</b> — {cell.detail}
          </p>
        </Panel>
      )}
      <Readouts>
        <Readout label={mode.summaryReadout.label} value={mode.summaryReadout.value} />
        {config.slider && <Readout label={`Cells ≥ ${sliderFmt(threshold)}`} value={`${passing} / ${all.length}`} />}
      </Readouts>
      <Summary>
        {mode.label}: {mode.summaryReadout.label} {mode.summaryReadout.value}
        {config.slider ? ` · ${passing} of ${all.length} cells at or above ${sliderFmt(threshold)}` : ''}
        {cell ? ` · selected ${cell.display}` : ''}.
      </Summary>
    </>
  );
}
