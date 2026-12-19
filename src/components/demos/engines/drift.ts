/**
 * Distribution transforms and drift statistics for the `distribution-drift-lab` archetype.
 * Slider ids must be one of DRIFT_SLIDERS, toggle ids one of DRIFT_TOGGLES and statLabel one
 * of DRIFT_STATS (enforced in src/data/schema.ts).
 */
import type { DriftStatLabel } from '../../../data/types';
import { clamp, seeded } from './math';

export const DRIFT_SLIDERS = ['meanShift', 'tailInflate', 'spread', 'truncateBelow', 'truncateAbove', 'skew', 'epsilon'] as const;
export const DRIFT_TOGGLES = ['showReference', 'conceptShift'] as const;
export const DRIFT_STATS = ['PSI', 'KS', 'Mean Shift %', 'CRPS'] as const satisfies readonly DriftStatLabel[];

export type DriftSliderId = (typeof DRIFT_SLIDERS)[number];
export type DriftToggleId = (typeof DRIFT_TOGGLES)[number];
export type DriftStat = DriftStatLabel;

const normalize = (v: number[]) => {
  const s = v.reduce((a, b) => a + b, 0);
  return s > 0 ? v.map((x) => x / s) : v.map(() => 1 / v.length);
};

/** Shift a histogram right (positive) or left by a fractional number of bins, piling mass at the edges. */
function shift(bins: number[], by: number): number[] {
  const out = bins.map(() => 0);
  const n = bins.length;
  bins.forEach((m, i) => {
    const pos = clamp(i + by, 0, n - 1);
    const lo = Math.floor(pos);
    const hi = Math.min(n - 1, lo + 1);
    const w = pos - lo;
    out[lo] += m * (1 - w);
    out[hi] += m * w;
  });
  return out;
}

/** Fixed seeded Laplace(0, 1) draws, one per bin, for the differential-privacy (`epsilon`) slider. */
const LAPLACE = (() => {
  const r = seeded(424242);
  return Array.from({ length: 64 }, () => {
    const u = r() - 0.5;
    return -Math.sign(u) * Math.log(1 - 2 * Math.abs(u));
  });
})();

/** Laplace mechanism on raw bin counts: count + Lap(sensitivity 1 / ε), clamped at zero. */
export function laplaceRelease(counts: readonly number[], epsilon: number): number[] {
  const scale = 1 / Math.max(1e-3, epsilon);
  return counts.map((c, i) => Math.max(0, c + LAPLACE[i % LAPLACE.length] * scale));
}

/**
 * Apply the configured transforms to the baseline (as proportions). Order: spread → skew →
 * shift → tail inflation → truncation (truncation models survivorship / selection). `epsilon`
 * first releases the raw counts through the Laplace mechanism (differential privacy).
 */
export function transform(baseline: readonly number[], v: Readonly<Record<string, number>>): number[] {
  let b = normalize(v.epsilon !== undefined ? laplaceRelease(baseline, v.epsilon) : [...baseline]);
  const n = b.length;
  const center = b.reduce((s, x, i) => s + x * i, 0);
  if (v.spread !== undefined && v.spread !== 1) {
    // Scale distances from the mean by `spread` (resampled onto the grid).
    const out = b.map(() => 0);
    b.forEach((m, i) => {
      const pos = clamp(center + (i - center) * v.spread, 0, n - 1);
      const lo = Math.floor(pos);
      const hi = Math.min(n - 1, lo + 1);
      out[lo] += m * (1 - (pos - lo));
      out[hi] += m * (pos - lo);
    });
    b = out;
  }
  if (v.skew) b = normalize(b.map((x, i) => x * Math.exp((v.skew * (i - center)) / n)));
  if (v.meanShift) b = shift(b, v.meanShift);
  if (v.tailInflate) {
    const cut = Math.floor(n * 0.75);
    b = normalize(b.map((x, i) => (i >= cut ? x * (1 + v.tailInflate * 2) : x)));
  }
  if (v.truncateBelow) b = normalize(b.map((x, i) => (i < Math.round(v.truncateBelow) ? 0 : x)));
  if (v.truncateAbove) b = normalize(b.map((x, i) => (i >= n - Math.round(v.truncateAbove) ? 0 : x)));
  return normalize(b);
}

export function psi(ref: readonly number[], cur: readonly number[]): number {
  const a = normalize([...ref]).map((x) => Math.max(x, 0.001));
  const b = normalize([...cur]).map((x) => Math.max(x, 0.001));
  return a.reduce((s, ai, i) => s + (b[i] - ai) * Math.log(b[i] / ai), 0);
}

export function ks(ref: readonly number[], cur: readonly number[]): number {
  const a = normalize([...ref]);
  const b = normalize([...cur]);
  let ca = 0;
  let cb = 0;
  let d = 0;
  for (let i = 0; i < a.length; i++) {
    ca += a[i];
    cb += b[i];
    d = Math.max(d, Math.abs(ca - cb));
  }
  return d;
}

/** Mean of the bin index distribution (bins treated as ordinal positions 1..n). */
export const binMean = (bins: readonly number[]) => normalize([...bins]).reduce((s, x, i) => s + x * (i + 1), 0);

/**
 * Expected CRPS (ranked probability score on ordinal bins, bin width 1) of the forecast
 * distribution `forecast` when outcomes follow `outcomes`: Σᵢ (Fᵢ² − 2FᵢGᵢ + Gᵢ). Proper: minimized
 * when the forecast equals the outcome distribution; the floor is Σᵢ Gᵢ(1 − Gᵢ).
 */
export function crps(outcomes: readonly number[], forecast: readonly number[]): number {
  const g = normalize([...outcomes]);
  const f = normalize([...forecast]);
  let cg = 0;
  let cf = 0;
  let s = 0;
  for (let i = 0; i < g.length; i++) {
    cg += g[i];
    cf += f[i];
    s += cf * cf - 2 * cf * cg + cg;
  }
  return s;
}

export function driftStat(stat: DriftStat, ref: readonly number[], cur: readonly number[]): number {
  if (stat === 'PSI') return psi(ref, cur);
  if (stat === 'KS') return ks(ref, cur);
  if (stat === 'CRPS') return crps(ref, cur);
  const m0 = binMean(ref);
  return (100 * (binMean(cur) - m0)) / m0;
}

/**
 * Illustrative live accuracy for a model trained on the baseline. Input drift costs a little;
 * concept drift (P(y|x) changes while inputs look identical) costs a lot — the blind spot of
 * input-only monitors.
 */
export function illustrativeAccuracy(psiValue: number, conceptShift: boolean): number {
  return clamp(88 - Math.min(10, psiValue * 12) - (conceptShift ? 31 : 0), 0, 100);
}
