/**
 * The small drawing and the two results on a term's card, made from that term's own demo config: the state that
 * goes wrong, then the first state that fixes it. Runs in the Worker and at build time, never in the browser bundle.
 * Shapes carry class names only, so the page's theme colours them.
 */
import type { DemoConfig } from '../data/types';
import { CURVE_FORMULAS, resolveParams } from '../components/demos/engines/curves';
import { STAT_CALCULATORS } from '../components/demos/engines/calculators';
import { transform, driftStat } from '../components/demos/engines/drift';
import { fmtSmart } from '../components/demos/engines/math';
import { rankCandidates } from '../components/demos/archetypes/VectorRetrievalLab';

export const W = 240;
export const H = 132;
type Tone = 'bad' | 'ok' | 'none';
export interface State { name: string; value: string; delta?: string; tone: Tone; fig: string }
export interface Entry { metric: string; states: State[] }

const n = (v: number) => (Math.round(v * 10) / 10).toString();
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

/** Rough advance width at 11px in the condensed cut of the site's typeface. */
const cw1 = (ch: string) => ('ijl.,:;|!\'’ '.includes(ch) ? 2.7 : 'ftrI()[]-/'.includes(ch) ? 3.6 : 'mwMW@%'.includes(ch) ? 8.2 : ch >= 'A' && ch <= 'Z' ? 6 : ch >= '0' && ch <= '9' ? 5.6 : 5.2);
const width = (s: string) => [...s].reduce((a, c) => a + cw1(c), 0);
const fit = (s: string, px: number): string => {
  if (width(s) <= px) return s;
  const bare = s.replace(/\s*\([^)]*\)?\s*$/, '');
  if (bare.length > 1 && bare !== s) return fit(bare, px);
  let o = '';
  for (const c of s) { if (width(o + c) > px - 6) break; o += c; }
  return `${o.replace(/[\s_.,:;(/-]+$/, '')}…`;
};
/** Break a label at a space or underscore into at most two lines. */
const twoLines = (s: string, px: number): string[] => {
  if (width(s) <= px) return [s];
  const at = [...s].map((c, i) => (c === ' ' || c === '_' || c === '-' ? i : -1)).filter((i) => i > 0);
  const best = at.filter((i) => width(s.slice(0, i + 1)) <= px).pop();
  if (!best) return [fit(s, px)];
  return [s.slice(0, s[best] === ' ' ? best : best + 1), fit(s.slice(best + 1), px)];
};
const rect = (x: number, y: number, w: number, h: number, c: string) => `<rect x="${n(x)}" y="${n(y)}" width="${n(Math.max(0, w))}" height="${n(Math.max(0, h))}" class="${c}"/>`;
const line = (x1: number, y1: number, x2: number, y2: number, c: string) => `<path d="M${n(x1)} ${n(y1)}L${n(x2)} ${n(y2)}" class="${c}"/>`;
const text = (x: number, y: number, s: string, c = 't', anchor = '') => `<text x="${n(x)}" y="${n(y)}" class="${c}"${anchor ? ` text-anchor="${anchor}"` : ''}>${esc(s)}</text>`;
/** Drop the "(Bug)" / "(Fixed)" tail: the colour already says it. */
const clean = (s: string) => s.replace(/\s*\((?:the )?(?:bug|fixed|fix|broken|wrong|right|correct|trap|naive|bad|good)\)/gi, '').trim();

/** The failure, then the first state that fixes it. Demos with no such pair keep their first two states. */
const two = <T,>(list: readonly T[], draw: (x: T, i: number, all: readonly T[]) => State): State[] => {
  const all = list.map(draw), bad = all.find((s) => s.tone === 'bad'), ok = all.find((s) => s.tone === 'ok');
  return bad && ok ? [bad, ok] : all.slice(0, 2);
};
export function entry(c: DemoConfig): Entry {
  switch (c.archetype) {
    case 'sql-table-diff': return {
      metric: c.modes[0].metricReadout.label,
      states: two(c.modes, (m) => {
        const cols = m.outputColumns.slice(0, 4);
        const rows = m.outputRows.slice(0, 5);
        const rh = Math.min(22, (H - 22) / Math.max(rows.length, 1));
        const cw = W / Math.max(cols.length, 1);
        const hot = new Set(m.highlightRows ?? []);
        const bad = m.status === 'ok' ? 'g' : 'b';
        let o = cols.map((x, i) => text(i * cw + 4, 13, fit(x, cw - 6), 'tm')).join('') + line(0, 19.5, W, 19.5, 'il');
        if (!rows.length) o += text(4, 38, 'no rows', m.status === 'ok' ? 'tm' : 'tb') + line(0, 46, W, 46, 'ml');
        rows.forEach((r, ri) => {
          const y = 20 + ri * rh;
          if (hot.has(ri)) o += rect(0, y + 1, W, rh - 2, `${bad} soft`);
          o += cols.map((_, i) => text(i * cw + 4, y + rh / 2 + 4, fit(String(r[i] ?? ''), cw - 6), hot.has(ri) ? `t${bad}` : 't')).join('');
          o += line(0, y + rh, W, y + rh, 'ml');
        });
        return { name: clean(m.label), value: m.metricReadout.value, delta: m.metricReadout.delta, tone: m.status === 'ok' ? 'ok' : 'bad', fig: o } as State;
      }),
    };
    case 'dag-pipeline-flow': {
      const depth = new Map<string, number>();
      const inn = (id: string) => c.edges.filter((e) => e.to === id).map((e) => e.from);
      const d = (id: string, seen: string[] = []): number => {
        if (depth.has(id)) return depth.get(id)!;
        if (seen.includes(id)) return 0;
        const v = Math.max(-1, ...inn(id).map((p) => d(p, [...seen, id]))) + 1;
        depth.set(id, v);
        return v;
      };
      c.nodes.forEach((x) => d(x.id));
      const max = Math.max(...depth.values(), 1);
      const lanes: string[][] = Array.from({ length: max + 1 }, () => []);
      c.nodes.forEach((x) => lanes[depth.get(x.id)!].push(x.id));
      const deep = Math.max(...lanes.map((l) => l.length));
      const r = c.nodes.length > 7 ? 8 : 10;
      const step = (W - 52) / max;
      const pos = new Map<string, [number, number]>();
      lanes.forEach((l, i) => l.forEach((id, j) => pos.set(id, [26 + i * step, l.length === 1 ? (deep > 2 ? 66 : 54) : ((j + 0.5) * (deep > 2 ? H : H - 6)) / l.length - (deep > 2 ? 0 : 12)])));
      return {
        metric: c.scenarios[0].summaryMetric.label,
        states: two(c.scenarios, (s) => {
          let o = c.edges.map((e) => {
            const a = pos.get(e.from)!;
            const b = pos.get(e.to)!;
            const mx = (a[0] + b[0]) / 2;
            return `<path d="M${n(a[0])} ${n(a[1])}C${n(mx)} ${n(a[1])} ${n(mx)} ${n(b[1])} ${n(b[0])} ${n(b[1])}" class="il"/>`;
          }).join('');
          for (const x of c.nodes) {
            const [px, py] = pos.get(x.id)!;
            const st = s.nodeStates[x.id] ?? 'healthy';
            const k = st === 'failed' ? 'b' : st === 'degraded' ? 'bh' : st === 'skipped' ? 'e dash' : st === 'replaying' ? 'e' : 'i';
            o += `<circle cx="${n(px)}" cy="${n(py)}" r="${r}" class="${k}"/>`;
            if (st === 'failed') o += `<path d="M${n(px - 3.5)} ${n(py - 3.5)}l7 7m0 -7l-7 7" class="x"/>`;
            if (st === 'replaying') o += `<path d="M${n(px + 4)} ${n(py - 2)}a4.5 4.5 0 1 0 0 4" class="il"/>`;
            if (deep <= 2) {
              const wide = Math.min(step - 2, 64);
              twoLines(x.label, wide).forEach((t, i) => { o += text(clamp(px, 26, W - 26), py + r + 13 + i * 11, fit(t, wide), st === 'failed' || st === 'degraded' ? 'tb' : 'tm', 'middle'); });
            }
          }
          const bad = Object.values(s.nodeStates).some((x) => x === 'failed' || x === 'degraded');
          return { name: clean(s.label), value: s.summaryMetric.value, tone: bad ? 'bad' : 'ok', fig: o } as State;
        }),
      };
    }
    case 'curve-slider-sim': {
      const f = CURVE_FORMULAS[c.formulaId];
      const base = Object.fromEntries(c.sliders.map((s) => [s.id, s.defaultValue]));
      const s0 = c.sliders[0];
      const sets = c.presets && c.presets.length > 1
        ? c.presets.slice(0, 2).map((p) => ({ name: p.label, v: { ...base, ...p.values } }))
        : [base, { ...base, [s0.id]: s0.defaultValue > (s0.min + s0.max) / 2 ? s0.min : s0.max }].map((v) => ({ name: `${s0.label} ${fmtSmart(v[s0.id])}${s0.unit ? (s0.unit === '%' ? '%' : ` ${s0.unit}`) : ''}`, v }));
      const [x0, x1] = c.xRange;
      const [y0, y1] = c.yRange;
      const B = H - 16;
      const sx = (x: number) => 2 + ((x - x0) / (x1 - x0)) * (W - 4);
      const sy = (y: number) => 18 + (1 - (clamp(y, y0, y1) - y0) / (y1 - y0)) * (B - 20);
      const fmt = (ro: (typeof c.readouts)[number], v: Record<string, number>) => {
        const val = f.readouts[ro.id](resolveParams(f, v), { xRange: c.xRange, sliderIds: c.sliders.map((s) => s.id), yLabel: c.yLabel });
        return Number.isFinite(val) ? `${fmtSmart(val)}${ro.unit ? (/^[%xk]$/.test(ro.unit) ? ro.unit : ` ${ro.unit}`) : ''}` : Number.isNaN(val) ? 'none' : 'no limit';
      };
      const ro = c.readouts.find((x) => fmt(x, sets[0].v) !== fmt(x, sets[1].v)) ?? c.readouts[0];
      return {
        metric: ro.label,
        states: sets.map(({ name, v }) => {
          const p = resolveParams(f, v);
          const ctx = { xRange: c.xRange, sliderIds: c.sliders.map((s) => s.id), yLabel: c.yLabel };
          let o = line(0, B, W, B, 'il');
          const mk = f.marker?.(p, ctx);
          const series = f.series(p, ctx);
          if (mk) o += `<path d="M${n(sx(mk.x))} 18V${B}" class="ml thick dash"/>`;
          for (const s of [...series].reverse()) {
            const pts = s.points.filter((_, i) => i % 2 === 0 || i === s.points.length - 1).filter(([, y]) => Number.isFinite(y));
            const cls = s.tone === 'accent' ? 'al' : s.tone === 'bad' ? 'bl' : s.tone === 'ok' ? 'gl' : s.tone === 'warn' ? 'bl thin' : 'ml thick';
            o += `<path d="${pts.map(([x, y], i) => `${i ? 'L' : 'M'}${n(sx(x))} ${n(sy(y))}`).join('')}" class="${cls}${s.dashed ? ' dash' : ''}"/>`;
          }
          if (mk) {
            const near = series[0]?.points.reduce((a, b) => (Math.abs(b[0] - mk.x) < Math.abs(a[0] - mk.x) ? b : a));
            if (near && Number.isFinite(near[1])) o += `<circle cx="${n(sx(near[0]))}" cy="${n(sy(near[1]))}" r="4.5" class="a"/>`;
          }
          o += text(0, 10, fit(c.yLabel, W), 'tm') + text(W, H - 3, fit(c.xLabel, W), 'tm', 'end');
          return { name, value: fmt(ro, v), tone: 'none', fig: o } as State;
        }),
      };
    }
    case 'ab-stat-calculator': {
      const calc = STAT_CALCULATORS[c.calculatorId];
      const s0 = c.sliders[0];
      const t0 = c.toggles?.[0];
      const v0 = { ...calc.params, ...Object.fromEntries(c.sliders.map((s) => [s.id, s.defaultValue])) };
      const f0 = { ...calc.toggles, ...Object.fromEntries((c.toggles ?? []).map((t) => [t.id, t.defaultChecked])) };
      const sets = t0
        ? [{ name: `${t0.label}: ${t0.defaultChecked ? 'on' : 'off'}`, v: v0, f: f0 }, { name: `${t0.label}: ${t0.defaultChecked ? 'off' : 'on'}`, v: v0, f: { ...f0, [t0.id]: !t0.defaultChecked } }]
        : [v0, { ...v0, [s0.id]: s0.defaultValue > (s0.min + s0.max) / 2 ? s0.min : s0.max }].map((v) => ({ name: `${s0.label} ${fmtSmart(v[s0.id]).replace(/\.0+$/, '')}${s0.unit === '%' ? '%' : s0.unit ? ` ${s0.unit}` : ''}`, v, f: f0 }));
      const res = sets.map((s) => calc.compute(s.v, s.f));
      const pick = Math.max(0, res[0].readouts.findIndex((x, i) => x.value !== res[1].readouts[i]?.value));
      return {
        metric: res[0].readouts[pick].label,
        states: res.map((r, si) => {
          const bars = (r.bars ?? []).slice(0, 4);
          let o = '';
          let y = 0;
          const bh = bars.length > 2 ? H / bars.length : 44;
          bars.forEach((b) => {
            const w = (Math.min(b.value, b.max) / Math.max(b.max, 1e-9)) * W;
            o += text(0, y + 13, fit(b.label, 170), 't') + text(W, y + 13, b.display, b.tone === 'bad' ? 'tb' : 't', 'end') + rect(0, y + 19, W, Math.min(16, bh - 26), 'soft m') + rect(0, y + 19, w, Math.min(16, bh - 26), b.tone === 'bad' || b.tone === 'warn' ? 'b' : b.tone === 'ok' ? 'g' : 'a');
            y += bh;
          });
          const left = Math.floor((H - y) / 28);
          r.readouts.slice(0, Math.min(3, left)).forEach((x, i) => {
            const ry = y + i * 28 + 19;
            o += text(0, ry, fit(x.label, 150), 'tm') + text(W, ry, x.value, x.tone === 'bad' ? 'tb big' : 'big', 'end') + line(0, ry + 8, W, ry + 8, 'ml');
          });
          const ro = r.readouts[pick];
          return { name: sets[si].name, value: ro.value, tone: ro.tone === 'bad' ? 'bad' : ro.tone === 'ok' ? 'ok' : 'none', fig: o } as State;
        }),
      };
    }
    case 'matrix-grid-explorer': {
      const warns = c.modes.map((m) => m.cells.flat().some((x) => x.state === 'warn'));
      const split = warns.some(Boolean) && !warns.every(Boolean);
      return {
      metric: c.modes[0].summaryReadout.label,
      states: two(c.modes, (m) => {
        const rows = m.cells.slice(0, 7);
        const nc = Math.max(...rows.map((r) => r.length));
        const all = rows.flat().map((x) => x.value);
        const lo = Math.min(...all);
        const hi = Math.max(...all);
        const gx = nc <= 6 ? Math.min(nc <= 3 ? 92 : 70, Math.max(...c.rowLabels.map(width)) + 8) : 0;
        const gy = nc <= 6 && c.colLabels.length ? 16 : 0;
        const cw = (W - gx) / nc;
        const ch = (H - gy) / rows.length;
        let o = '';
        if (gy) o += c.colLabels.slice(0, nc).map((l, i) => text(gx + i * cw + cw / 2, 10, fit(l, cw - 3), 'tm', 'middle')).join('');
        if (gx) o += c.rowLabels.slice(0, rows.length).map((l, i) => text(0, gy + i * ch + ch / 2 + 3.5, fit(l, gx - 4), 'tm')).join('');
        o += rows.map((r, ri) => r.map((x, ci) => {
          const v = hi === lo ? 0.5 : (x.value - lo) / (hi - lo);
          const k = x.state === 'warn' ? 'b' : x.state === 'pruned' ? 'e dash' : 'a';
          const px = gx + ci * cw + 0.75;
          const py = gy + ri * ch + 0.75;
          const op = x.state ? '' : ` style="opacity:${(v <= 0.5 ? 0.07 + v * 0.62 : 0.62 + (v - 0.5) * 0.76).toFixed(2)}"`;
          const fits = cw > 30 && ch > 13;
          return `<rect x="${n(px)}" y="${n(py)}" width="${n(cw - 1.5)}" height="${n(ch - 1.5)}" class="${k}"${op}/>` + (fits ? text(px + (cw - 1.5) / 2, py + (ch - 1.5) / 2 + 3.8, fit(x.display, cw - 4), x.state === 'pruned' ? 'tm' : x.state || v > 0.5 ? 'tr' : 't', 'middle') : '');
        }).join('')).join('');
        return { name: clean(m.label), value: m.summaryReadout.value, tone: split ? (warns[c.modes.indexOf(m)] ? 'bad' : 'ok') : 'none', fig: o } as State;
      }),
    }; }
    case 'token-context-meter': return {
      metric: 'Instruction recall',
      states: two(c.presets, (p) => {
        const cols = 24;
        const rows = 9;
        const total = cols * rows;
        const cells: string[] = [];
        p.segments.forEach((s) => {
          const k = s.kind === 'noise' ? 'b' : s.kind === 'system' ? 'i' : s.kind === 'retrieval' ? 'a2' : s.kind === 'output' ? 'g' : 'm';
          for (let i = 0; i < Math.round((s.tokens / c.maxTokens) * total); i++) cells.push(k);
        });
        let o = '';
        for (let i = 0; i < total; i++) o += cells[i] ? rect((i % cols) * 10 + 0.5, Math.floor(i / cols) * 13 + 0.5, 9, 12, cells[i]) : '';
        o += `<path d="${Array.from({ length: total - Math.min(total, cells.length) }, (_, j) => { const i = j + cells.length; return `M${(i % cols) * 10 + 1} ${Math.floor(i / cols) * 13 + 1}h8v11h-8z`; }).join('')}" class="ml"/>`;
        const seg = [...p.segments].sort((a, b) => b.tokens - a.tokens)[0];
        const k = (t: number) => (t >= 1000 ? `${Math.round(t / 1000)}k` : `${t}`);
        o += text(0, H - 2, fit(`${seg.label} ${k(seg.tokens)} of ${k(c.maxTokens)} tokens`, W), seg.kind === 'noise' ? 'tb' : 'tm');
        return { name: clean(p.label), value: `${p.recallScorePct}%`, tone: p.recallScorePct < 80 ? 'bad' : 'ok', fig: o } as State;
      }),
    };
    case 'agent-loop-tracer': return {
      metric: 'Outcome',
      states: two(c.scenarios, (s) => {
        const steps = s.steps.slice(0, 6);
        const rh = Math.min(26, H / steps.length);
        return {
          name: clean(s.label),
          value: s.outcome.passed ? 'pass' : 'fail',
          delta: `${s.steps.length} steps`,
          tone: s.outcome.passed ? 'ok' : 'bad',
          fig: steps.map((x, i) => {
            const y = i * rh + rh / 2;
            const k = x.status === 'ok' ? 'i' : x.status === 'retry' ? 'bh' : 'b';
            return (i < steps.length - 1 ? line(6, y, 6, y + rh, 'il') : '') + `<circle cx="6" cy="${n(y)}" r="5" class="${k}"/>` + text(18, y + 4, fit(x.action, W - 20), x.status === 'ok' ? 't' : 'tb');
          }).join(''),
        } as State;
      }),
    };
    case 'schema-contract-validator': {
      const list = [...c.mutations].sort((a, b) => Number(b.severity === 'breaking') - Number(a.severity === 'breaking'));
      const two = [list[0], list.find((m) => m.severity === 'compatible') ?? list.find((m) => m.severity !== 'breaking') ?? list[1]].filter(Boolean);
      return {
        metric: 'Contract gate',
        states: two.map((mu) => {
          const f = c.baselineSchema.slice(0, 6);
          const rh = Math.min(26, H / f.length);
          const hit = f.findIndex((x) => mu.diffSummary.includes(x.field) || mu.failingChecks.some((q) => q.includes(x.field)));
          const bad = mu.severity !== 'compatible';
          return {
            name: clean(mu.label),
            value: mu.severity,
            tone: bad ? 'bad' : 'ok',
            fig: f.map((x, i) => {
              const y = i * rh;
              const h = i === hit;
              const cls = h ? (bad ? 'tb' : 'tg') : 't';
              return (h ? rect(0, y + 1, W, rh - 2, `${bad ? 'b' : 'g'} soft`) : '') + text(4, y + rh / 2 + 4, fit(x.field, 128), cls) + text(W - 4, y + rh / 2 + 4, fit(x.type, 96), h ? `${cls}${bad ? ' strike' : ''}` : 'tm', 'end') + line(0, y + rh, W, y + rh, 'ml');
            }).join(''),
          } as State;
        }),
      };
    }
    case 'distribution-drift-lab': {
      const s0 = c.sliders[0];
      const def = Object.fromEntries(c.sliders.map((s) => [s.id, s.defaultValue]));
      const tot = c.baselineBins.reduce((a, b) => a + b, 0);
      const ref = c.baselineBins.map((b) => b / tot);
      const rest = clamp(s0.id === 'spread' ? 1 : 0, s0.min, s0.max);
      const fires = Math.abs(driftStat(c.statLabel, ref, transform(c.baselineBins, def), c.binLabels)) >= c.alertThreshold;
      const alt = fires && s0.defaultValue !== rest ? rest : s0.max;
      const sets = [def, { ...def, [s0.id]: alt }];
      const max = Math.max(...ref, ...sets.flatMap((v) => transform(c.baselineBins, v)));
      return {
        metric: `${c.statLabel === 'PSI' ? 'PSI (drift score)' : c.statLabel}, lines mark the baseline`,
        states: sets.map((v) => {
          const cur = transform(c.baselineBins, v);
          const stat = driftStat(c.statLabel, ref, cur, c.binLabels);
          const alert = Math.abs(stat) >= c.alertThreshold;
          const bw = W / ref.length;
          const labels = c.binLabels.every((l) => width(l) < bw - 2);
          const B = labels ? H - 15 : H - 1;
          return {
            name: `${s0.label} ${fmtSmart(v[s0.id]).replace(/\.?0+$/, '') || '0'}${s0.unit === '%' ? '%' : s0.unit ? ` ${s0.unit}` : ''}`,
            value: c.statLabel === 'Mean Shift %' ? `${stat >= 0 ? '+' : ''}${stat.toFixed(1)}%` : stat.toFixed(2),
            delta: `alert at ${c.alertThreshold}`,
            tone: alert ? 'bad' : 'ok',
            fig: ref.map((r, i) => {
              const h = (cur[i] / max) * (B - 4);
              const b = (r / max) * (B - 4);
              return rect(i * bw + 1.5, B - h, bw - 3, h, cur[i] > r * 1.15 ? 'b' : 'a3') + line(i * bw, B - b, (i + 1) * bw, B - b, 'il hv') + (labels ? text(i * bw + bw / 2, H - 3, c.binLabels[i], 'tm', 'middle') : '');
            }).join('') + line(0, B, W, B, 'il'),
          } as State;
        }),
      };
    }
    case 'funnel-flow-sankey': return {
      metric: c.modes[0].headlineMetric.label,
      states: two(c.modes, (m) => {
        const st = m.steps.slice(0, 5);
        const top = Math.max(...st.map((s) => s.pctOfStart), 1);
        const cw = W / st.length;
        const two = st.map((s) => twoLines(s.label, cw - 4));
        const B = H - (two.some((t) => t.length > 1) ? 26 : 15);
        const h = (p: number) => Math.max(2, (p / top) * (B - 17));
        let worst = 1;
        let drop = 0;
        st.forEach((s, i) => { if (i && st[i - 1].pctOfStart - s.pctOfStart > drop) { drop = st[i - 1].pctOfStart - s.pctOfStart; worst = i; } });
        return {
          name: clean(m.label), value: m.headlineMetric.value, tone: 'none',
          fig: st.map((s, i) => {
            const x = i * cw;
            const y = B - h(s.pctOfStart);
            const nx = st[i + 1];
            const flow = nx ? `<path d="M${n(x + cw * 0.55)} ${n(y)}L${n(x + cw)} ${n(B - h(nx.pctOfStart))}V${B}H${n(x + cw * 0.55)}Z" class="${i + 1 === worst ? 'b' : 'a'} soft"/>` : '';
            return flow + rect(x, y, cw * 0.55, h(s.pctOfStart), 'a') + text(x, y - 4, `${Math.round(s.pctOfStart)}%`, i === worst ? 'tb' : 't') + two[i].map((t, j) => text(x, B + 11 + j * 11, fit(t, cw - 3), i === worst ? 'tb' : 'tm')).join('');
          }).join('') + line(0, B, W, B, 'il'),
        } as State;
      }),
    };
    case 'tree-hierarchy-split': return {
      metric: c.modes[0].root.label,
      states: two(c.modes, (m) => {
        const kids = (m.root.children ?? []).slice(0, 4);
        const kh = H / Math.max(kids.length, 1);
        let o = '';
        kids.forEach((k, i) => {
          const y = i * kh + kh / 2;
          const g = (k.children ?? []).slice(0, 3);
          const x1 = g.length ? 196 : W;
          o += `<path d="M24 ${H / 2}C42 ${H / 2} 38 ${n(y)} 54 ${n(y)}" class="il"/>`;
          g.forEach((_, j) => {
            const gy = i * kh + ((j + 0.5) * kh) / g.length;
            o += `<path d="M196 ${n(y)}C212 ${n(y)} 210 ${n(gy)} 224 ${n(gy)}" class="il"/>` + `<circle cx="229" cy="${n(gy)}" r="${Math.min(5, kh / g.length / 2.6).toFixed(1)}" class="a"/>`;
          });
          const bh = Math.min(28, kh - 5);
          const vw = Math.min(width(k.value) + 4, 70);
          const show = vw < 62 && width(k.label) < x1 - 54 - 12 - vw + 30;
          o += rect(54, y - bh / 2, x1 - 54, bh, 'e') + text(60, y + 4, fit(k.label, x1 - 66 - (show ? vw : 0)), 't') + (show ? text(x1 - 6, y + 4, k.value, 'tm', 'end') : '');
        });
        return { name: clean(m.label), value: m.root.value, tone: 'none', fig: o + rect(2, H / 2 - 11, 22, 22, 'i') } as State;
      }),
    };
    case 'architecture-tradeoff-dial': return {
      metric: 'Best fit',
      states: two(c.presets, (p) => {
        const ax = c.axes.slice(0, 5);
        const rh = H / ax.length;
        const x = (v: number) => 118 + (v / 100) * (W - 126);
        const win = Math.max(0, c.options.findIndex((o) => o.id === p.recommendedOptionId));
        return {
          name: clean(p.label), value: c.options[win].label, tone: 'none',
          fig: ax.map((a, i) => {
            const y = i * rh + rh / 2;
            return text(0, y + 4, fit(a.replace(/\s*\(.*\)/, ''), 106), 'tm') + line(118, y, W - 8, y, 'ml') + c.options.map((o, oi) => (oi === win ? '' : `<circle cx="${n(x(o.scores[i]))}" cy="${n(y)}" r="4" class="e"/>`)).join('');
          }).join('') + `<path d="${ax.map((_, i) => `${i ? 'L' : 'M'}${n(x(c.options[win].scores[i]))} ${n(i * rh + rh / 2)}`).join('')}" class="al thin"/>` + ax.map((_, i) => `<circle cx="${n(x(c.options[win].scores[i]))}" cy="${n(i * rh + rh / 2)}" r="5" class="a"/>`).join(''),
        } as State;
      }),
    };
    case 'eval-rubric-grader': {
      const rows = c.cases.flatMap((q) => q.rubricChecks);
      const shown = rows.slice(0, 6);
      const rh = (H - 16) / shown.length;
      const mark = (px: number, y: number, ok: boolean) => (ok ? `<path d="M${px - 5} ${n(y)}l4 4l7 -8" class="gl"/>` : `<path d="M${px - 4} ${n(y - 4)}l8 8m0 -8l-8 8" class="bl"/>`);
      const fig = text(186, 10, 'human', 'tm', 'middle') + text(224, 10, 'judge', 'tm', 'middle') + shown.map((r, i) => {
        const y = 16 + i * rh + rh / 2;
        const dis = r.humanPass !== r.judgePass;
        return (dis ? rect(0, y - rh / 2 + 1, W, rh - 2, 'b soft') : '') + text(4, y + 4, fit(r.criterion, 162), dis ? 'tb' : 't') + mark(186, y, r.humanPass) + mark(224, y, r.judgePass);
      }).join('');
      const h = rows.filter((r) => r.humanPass).length;
      const j = rows.filter((r) => r.judgePass).length;
      const same = rows.filter((r) => r.humanPass === r.judgePass).length;
      if (h === j) return { metric: 'Judge against human', states: [{ name: 'Checks they agree on', value: `${same} of ${rows.length}`, tone: same / rows.length < 0.85 ? 'bad' : 'ok', fig }] };
      return { metric: 'Checks passed', states: [{ name: 'Human reviewer', value: `${h} of ${rows.length}`, tone: 'none', fig }, { name: 'AI judge', value: `${j} of ${rows.length}`, tone: h === j ? 'ok' : 'bad', fig }] };
    }
    case 'vector-retrieval-lab': {
      const q = c.queries[0];
      const k = Math.min(c.defaultTopK, q.candidates.length);
      const alts = [{ name: 'Keyword only', a: 0 }, { name: c.defaultAlpha >= 1 ? 'Embeddings only' : 'Keyword and embeddings', a: c.defaultAlpha || 1 }];
      const run = alts.map(({ a }) => rankCandidates(q.candidates, a, q.candidates.length, false).ranked);
      const prec = run.map((r) => (100 * r.slice(0, k).filter((x) => x.c.relevant).length) / k);
      const first = run.map((r) => r.findIndex((x) => x.c.relevant) + 1);
      const tie = prec[0] === prec[1];
      return {
        metric: tie ? 'Rank of the first right result' : `Precision in top ${k}`,
        states: alts.map(({ name, a }, ai) => {
          const all = rankCandidates(q.candidates, a, q.candidates.length, false).ranked.slice(0, 5);
          const rh = Math.min(26, H / all.length);
          const top = Math.max(...all.map((x) => x.score), 0.01);
          return {
            name, value: tie ? `${first[ai]}` : `${prec[ai].toFixed(0)}%`, tone: tie ? (first[ai] === 1 ? 'ok' : 'bad') : prec[ai] >= Math.max(...prec) ? 'ok' : 'bad',
            fig: all.map(({ c: x, score }, i) => rect(0, i * rh + 1.5, Math.max(4, (score / top) * W), rh - 3, x.relevant ? 'g soft' : 'm soft2') + rect(0, i * rh + 1.5, 4, rh - 3, x.relevant ? 'g' : 'm') + text(10, i * rh + rh / 2 + 4, fit(x.snippet, W - 14), 't') + (i === k - 1 && i < all.length - 1 ? line(0, (i + 1) * rh, W, (i + 1) * rh, 'il dash') : '')).join(''),
          } as State;
        }),
      };
    }
  }
}
