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

const BIN_SCALE: Record<string, number> = { k: 1e3, m: 1e6, b: 1e9 };

interface ParsedBin {
  kind: 'range' | 'lt' | 'gt' | 'point';
  mid: number;
  lo: number;
  hi: number;
}

function parseBinToken(raw: string): { rawNum: number; suffix: string; val: number } | null {
  const m = raw.trim().match(/^([+-]?[$€£]?|[$€£]?[+-]?)\s*(\d+(?:,\d{3})*(?:\.\d+)?)([kKmMbB])?%?$/);
  if (!m) return null;
  const [, prefix, digits, suffix = ''] = m;
  const sign = prefix.includes('-') ? -1 : 1;
  const rawNum = sign * Number(digits.replace(/,/g, ''));
  const mult = suffix ? (BIN_SCALE[suffix.toLowerCase()] ?? 1) : 1;
  const val = rawNum * mult;
  return Number.isFinite(val) ? { rawNum, suffix, val } : null;
}

function parseSingleBin(label: string): ParsedBin | null {
  // Normalize Unicode minus/en-dash/em-dash and strip optional trailing unit words ("day", "days", "d").
  const s = label.trim().replace(/\u2212/g, '-').replace(/\s+(?:days?|d)$/i, '');
  // Lower-open bin: "<$10k", "< 1", "<30"
  const lt = s.match(/^<\s*(.+)$/);
  if (lt) {
    const tok = parseBinToken(lt[1]);
    if (!tok) return null;
    const lo = tok.val > 0 ? 0 : tok.val * 2;
    return { kind: 'lt', mid: (lo + tok.val) / 2, lo, hi: tok.val };
  }
  // Upper-open bin: "$1M+", "90+", "30k+"
  const gt = s.match(/^(.+)\+$/);
  if (gt) {
    const tok = parseBinToken(gt[1]);
    if (!tok) return null;
    return { kind: 'gt', mid: tok.val * 1.25, lo: tok.val, hi: tok.val * 1.5 };
  }
  // Range bin: "$10–50k", "$700–1k", "0-25", "1–2", "0–10%"
  const range = s.match(/^([+-]?[$€£]?\s*\d+(?:,\d{3})*(?:\.\d+)?[kKmMbB]?%?)\s*[–—-]\s*([+-]?[$€£]?\s*\d+(?:,\d{3})*(?:\.\d+)?[kKmMbB]?%?)$/);
  if (range) {
    const left = parseBinToken(range[1]);
    const right = parseBinToken(range[2]);
    if (!left || !right) return null;
    // Inherit right-hand magnitude suffix for shorthand ranges like "$10–50k" (but not "$700–1k").
    const leftVal = !left.suffix && right.suffix && left.rawNum < right.rawNum ? left.rawNum * (BIN_SCALE[right.suffix.toLowerCase()] ?? 1) : left.val;
    const rightVal = right.val;
    return { kind: 'range', mid: (leftVal + rightVal) / 2, lo: leftVal, hi: rightVal };
  }
  // Single numeric bin: "$0", "−3%", "+2%", "5", "1 day"
  const pt = parseBinToken(s);
  if (!pt) return null;
  return { kind: 'point', mid: pt.val, lo: pt.val, hi: pt.val };
}

/**
 * Parse numeric bin midpoints from histogram bin labels, falling back to ordinal positions 1..n
 * whenever labels are absent or non-numeric.
 */
export function parseBinMidpoints(binLabels: readonly string[] | undefined, n: number): number[] {
  const ordinal = Array.from({ length: n }, (_, i) => i + 1);
  if (!binLabels || binLabels.length !== n) return ordinal;
  const parsed: ParsedBin[] = [];
  for (const label of binLabels) {
    const p = parseSingleBin(label);
    if (!p) return ordinal;
    parsed.push(p);
  }
  return parsed.map((p, i) => {
    if (p.kind !== 'gt') return p.mid;
    const prev = i > 0 ? parsed[i - 1] : null;
    if (prev && prev.hi > prev.lo) return p.lo + (prev.hi - prev.lo) / 2;
    if (prev && p.lo > prev.mid) return p.lo + (p.lo - prev.mid) / 2;
    return p.mid;
  });
}

/** Weighted mean of a histogram using numeric bin midpoints when available (else ordinal 1..n). */
export const binMean = (bins: readonly number[], binLabels?: readonly string[]) => {
  const mids = parseBinMidpoints(binLabels, bins.length);
  return normalize([...bins]).reduce((s, x, i) => s + x * mids[i], 0);
};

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

export function driftStat(stat: DriftStat, ref: readonly number[], cur: readonly number[], binLabels?: readonly string[]): number {
  if (stat === 'PSI') return psi(ref, cur);
  if (stat === 'KS') return ks(ref, cur);
  if (stat === 'CRPS') return crps(ref, cur);
  const m0 = binMean(ref, binLabels);
  const m1 = binMean(cur, binLabels);
  if (Math.abs(m0) <= 1e-9) {
    if (Math.abs(m1 - m0) <= 1e-9) return 0;
    const mids = parseBinMidpoints(binLabels, ref.length);
    const span = Math.max(1e-9, Math.max(...mids) - Math.min(...mids));
    return (100 * (m1 - m0)) / span;
  }
  return (100 * (m1 - m0)) / Math.abs(m0);
}

/**
 * Illustrative live accuracy for a model trained on the baseline. Input drift costs a little;
 * concept drift (P(y|x) changes while inputs look identical) costs a lot — the blind spot of
 * input-only monitors.
 */
export function illustrativeAccuracy(psiValue: number, conceptShift: boolean): number {
  return clamp(88 - Math.min(10, psiValue * 12) - (conceptShift ? 31 : 0), 0, 100);
}
