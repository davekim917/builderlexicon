/** Small deterministic numeric helpers shared by the demo engines (no React, no DOM). */

export const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));

/** erf via Abramowitz & Stegun 7.1.26 (|error| < 1.5e-7). */
export function erf(x: number): number {
  const s = Math.sign(x);
  const a = Math.abs(x);
  const t = 1 / (1 + 0.3275911 * a);
  const y = 1 - ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-a * a);
  return s * y;
}

/** Standard normal density. */
export const pdf = (z: number) => Math.exp(-0.5 * z * z) / Math.sqrt(2 * Math.PI);

/** Standard normal CDF. */
export const phi = (z: number) => 0.5 * (1 + erf(z / Math.SQRT2));

/** Inverse standard normal CDF (Acklam's rational approximation, |rel error| < 1.2e-9). */
export function phiInv(p: number): number {
  const q0 = clamp(p, 1e-12, 1 - 1e-12);
  const a = [-39.69683028665376, 220.9460984245205, -275.9285104469687, 138.357751867269, -30.66479806614716, 2.506628277459239];
  const b = [-54.47609879822406, 161.5858368580409, -155.6989798598866, 66.80131188771972, -13.28068155288572];
  const c = [-0.007784894002430293, -0.3223964580411365, -2.400758277161838, -2.549732539343734, 4.374664141464968, 2.938163982698783];
  const d = [0.007784695709041462, 0.3224671290700398, 2.445134137142996, 3.754408661907416];
  const lo = 0.02425;
  if (q0 < lo) {
    const q = Math.sqrt(-2 * Math.log(q0));
    return (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1);
  }
  if (q0 > 1 - lo) {
    const q = Math.sqrt(-2 * Math.log(1 - q0));
    return -(((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1);
  }
  const q = q0 - 0.5;
  const r = q * q;
  return ((((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q) / (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1);
}

export const sigmoid = (x: number) => 1 / (1 + Math.exp(-x));
export const logit = (p: number) => {
  const q = clamp(p, 1e-6, 1 - 1e-6);
  return Math.log(q / (1 - q));
};

/** Deterministic PRNG (mulberry32) so SSR and hydration render identical "random" data. */
export function seeded(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Seeded standard-normal generator (Box–Muller). */
export function seededNormal(seed: number) {
  const r = seeded(seed);
  let spare: number | null = null;
  return () => {
    if (spare !== null) {
      const s = spare;
      spare = null;
      return s;
    }
    const u = Math.max(r(), 1e-12);
    const v = r();
    const m = Math.sqrt(-2 * Math.log(u));
    spare = m * Math.sin(2 * Math.PI * v);
    return m * Math.cos(2 * Math.PI * v);
  };
}

/** Evenly spaced samples over [lo, hi] (inclusive). */
export function linspace(lo: number, hi: number, n: number): number[] {
  if (n <= 1) return [lo];
  return Array.from({ length: n }, (_, i) => lo + ((hi - lo) * i) / (n - 1));
}

export interface ParsedQuantity {
  value: number;
  currency: string;
  percent: boolean;
  unit: string;
  unitWords: number;
}

const SCALE_MULT: Record<string, number> = { k: 1e3, m: 1e6, b: 1e9 };

/**
 * Parse a standalone numeric quantity ("1,090 units" → 1090, "$12.4M" → 12400000, "−3.5%" → -3.5).
 * Returns null for identifiers or multi-value labels ("order O-1, total 300", "P10 823 · P50 1,000").
 */
export function parseQuantity(s: string): ParsedQuantity | null {
  const norm = s.trim().replace(/\u2212/g, '-');
  const m = norm.match(
    /^([+-]?[$€£]?|[$€£]?[+-]?)\s*(\d+(?:,\d{3})*(?:\.\d+)?)([kKmMbB])?(%|[x×])?(?:\s+([a-zA-Z]+(?:\s+[a-zA-Z]+)?))?$/,
  );
  if (!m) return null;
  const [, prefix, digits, suffix, unitMark, rawUnit] = m;
  if (unitMark && rawUnit) return null;
  const sign = prefix.includes('-') ? -1 : 1;
  const currency = prefix.match(/[$€£]/)?.[0] ?? '';
  if (currency && unitMark) return null;
  const mult = suffix ? (SCALE_MULT[suffix.toLowerCase()] ?? 1) : 1;
  const value = sign * Number(digits.replace(/,/g, '')) * mult;
  if (!Number.isFinite(value)) return null;
  const isPercent = unitMark === '%';
  const isMultiple = unitMark === 'x' || unitMark === '×';
  const unitText = isMultiple ? 'x' : (rawUnit ?? '').trim().toLowerCase();
  const unitWords = unitText && !isMultiple ? unitText.split(/\s+/).length : 0;
  const unit = isMultiple ? 'x' : unitText.replace(/s$/, '');
  return { value, currency, percent: isPercent, unit, unitWords };
}

/** Pull a standalone number out of a display string ("1,090 units" → 1090, "$360" → 360). */
export function parseNumeric(s: string): number | null {
  return parseQuantity(s)?.value ?? null;
}

/** Compact, jitter-free numeric formatting for readouts. */
export function fmtSmart(v: number): string {
  if (!Number.isFinite(v)) return '—';
  const a = Math.abs(v);
  if (a >= 1000) return Math.round(v).toLocaleString('en-US');
  if (a >= 100) return v.toFixed(0);
  if (a >= 10) return v.toFixed(1);
  return v.toFixed(2);
}
