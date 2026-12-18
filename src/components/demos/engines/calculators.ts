/**
 * Statistical engines for the `ab-stat-calculator` archetype. Each calculator declares its
 * parameters (slider ids, with defaults) and toggles; src/data/schema.ts rejects configs that
 * reference ids a calculator does not understand.
 */
import type { StatCalculatorId } from '../../../data/types';
import { clamp, erf, phi, phiInv, seededNormal } from './math';

export type Params = Record<string, number>;
export type Flags = Record<string, boolean>;

export interface StatReadout {
  label: string;
  value: string;
  tone?: 'ok' | 'warn' | 'bad' | 'neutral';
}

export interface StatResult {
  pass: boolean;
  readouts: StatReadout[];
  /** One-line, number-bearing explanation of the current state. */
  detail: string;
  /** Optional comparison bars (value / max share a scale). */
  bars?: Array<{ label: string; value: number; max: number; display: string; tone?: 'ok' | 'warn' | 'bad' | 'accent' }>;
}

export interface StatCalculator {
  params: Readonly<Params>;
  toggles: Readonly<Flags>;
  compute: (p: Params, f: Flags) => StatResult;
}

const pct = (v: number, d = 1) => `${v.toFixed(d)}%`;
const int = (v: number) => Math.round(v).toLocaleString('en-US');

/** Two-sided p-value for a chi-square statistic with 1 degree of freedom. */
const chi2p1 = (chi2: number) => 1 - erf(Math.sqrt(Math.max(0, chi2) / 2));

/** Monte-Carlo false-positive rate of repeated significance tests under the null (seeded → deterministic). */
const peekCache = new Map<string, number>();
export function peekingFpr(peeks: number, alphaPct: number, corrected: boolean, paths = 4000): number {
  const k = Math.max(1, Math.round(peeks));
  const key = `${k}|${alphaPct}|${corrected}|${paths}`;
  const hit = peekCache.get(key);
  if (hit !== undefined) return hit;
  const alpha = clamp(alphaPct, 0.1, 50) / 100;
  // Corrected: split alpha across looks (Bonferroni-style spending) — conservative but valid.
  const crit = phiInv(1 - (corrected ? alpha / k : alpha) / 2);
  const rnd = seededNormal(20261218);
  let rejected = 0;
  for (let i = 0; i < paths; i++) {
    let s = 0;
    for (let j = 1; j <= k; j++) {
      s += rnd();
      if (Math.abs(s / Math.sqrt(j)) > crit) {
        rejected++;
        // Drain the remaining draws so every path consumes the same stream (stable across k).
        for (let r = j + 1; r <= k; r++) rnd();
        break;
      }
    }
  }
  const fpr = (100 * rejected) / paths;
  peekCache.set(key, fpr);
  return fpr;
}

export const STAT_CALCULATORS: Readonly<Record<StatCalculatorId, StatCalculator>> = {
  'sample-size-power': {
    params: { baselineRate: 5, mde: 10, alpha: 5, power: 80, dailyTraffic: 2000, maxDays: 28 },
    toggles: {},
    compute: (p) => {
      const p1 = clamp(p.baselineRate, 0.01, 99) / 100;
      const p2 = clamp(p1 * (1 + p.mde / 100), 0.0001, 0.9999);
      const z = phiInv(1 - p.alpha / 200) + phiInv(clamp(p.power, 1, 99.9) / 100);
      const n = (z * z * (p1 * (1 - p1) + p2 * (1 - p2))) / Math.max(1e-12, (p2 - p1) ** 2);
      const days = n / Math.max(1, p.dailyTraffic);
      const pass = days <= p.maxDays;
      return {
        pass,
        readouts: [
          { label: 'Users / variant', value: int(n) },
          { label: 'Days to run', value: days.toFixed(1), tone: pass ? 'ok' : 'bad' },
          { label: 'Absolute effect', value: `${((p2 - p1) * 100).toFixed(2)} pp` },
        ],
        detail: `Detecting a ${pct(p.mde)} relative lift on a ${pct(p.baselineRate)} baseline needs ${int(n)} users per variant — ${days.toFixed(1)} days at ${int(p.dailyTraffic)}/day.`,
        bars: [{ label: 'Runtime vs. budget', value: Math.min(days, p.maxDays * 2), max: p.maxDays * 2, display: `${days.toFixed(1)} / ${p.maxDays} days`, tone: pass ? 'ok' : 'bad' }],
      };
    },
  },
  'srm-chi-square': {
    params: { totalUsers: 20000, treatmentShare: 50.6, expectedShare: 50, srmAlpha: 0.05 },
    toggles: {},
    compute: (p) => {
      const n = Math.max(2, Math.round(p.totalUsers));
      const t = Math.round((n * p.treatmentShare) / 100);
      const c = n - t;
      const et = (n * p.expectedShare) / 100;
      const ec = n - et;
      const chi2 = (t - et) ** 2 / et + (c - ec) ** 2 / ec;
      const pv = chi2p1(chi2);
      const pass = pv >= p.srmAlpha / 100;
      return {
        pass,
        readouts: [
          { label: 'Control / treatment', value: `${int(c)} / ${int(t)}` },
          { label: 'χ² (1 df)', value: chi2.toFixed(2) },
          { label: 'p-value', value: pv < 0.0001 ? pv.toExponential(1) : pv.toFixed(4), tone: pass ? 'ok' : 'bad' },
        ],
        detail: `A ${p.treatmentShare.toFixed(1)}% treatment share on ${int(n)} users gives p = ${pv < 0.0001 ? pv.toExponential(1) : pv.toFixed(4)} against the planned ${p.expectedShare}% split (SRM alarm below ${p.srmAlpha}%).`,
      };
    },
  },
  'peeking-false-positive': {
    params: { peeks: 5, alpha: 5 },
    toggles: { sequential: false },
    compute: (p, f) => {
      const fpr = peekingFpr(p.peeks, p.alpha, Boolean(f.sequential));
      const pass = fpr <= p.alpha * 1.25;
      return {
        pass,
        readouts: [
          { label: 'Looks at the data', value: String(Math.round(p.peeks)) },
          { label: 'Nominal α', value: pct(p.alpha) },
          { label: 'Actual false-positive rate', value: pct(fpr), tone: pass ? 'ok' : 'bad' },
        ],
        detail: `Stopping at the first of ${Math.round(p.peeks)} looks where p < ${(p.alpha / 100).toFixed(2)} ships a winner from pure noise ${pct(fpr)} of the time${f.sequential ? ' with alpha split across looks' : ''} (4,000 simulated A/A tests).`,
        bars: [{ label: 'False positives', value: fpr, max: 40, display: pct(fpr), tone: pass ? 'ok' : 'bad' }],
      };
    },
  },
  'cuped-variance': {
    params: { rho: 0.65, mde: 2, baselineN: 20000 },
    toggles: { enableCuped: true },
    compute: (p, f) => {
      const on = Boolean(f.enableCuped);
      const factor = on ? 1 - clamp(p.rho, 0, 0.99) ** 2 : 1;
      const n = p.baselineN * factor;
      const pass = on && 1 - factor >= 0.2;
      return {
        pass,
        readouts: [
          { label: 'Variance reduction', value: pct((1 - factor) * 100, 0), tone: pass ? 'ok' : 'neutral' },
          { label: 'Sample / variant', value: int(n) },
          { label: 'Speed-up', value: `${(1 / factor).toFixed(2)}×` },
        ],
        detail: on
          ? `With ρ = ${p.rho.toFixed(2)}, CUPED keeps ${pct(factor * 100, 0)} of the variance: ${int(n)} users per variant instead of ${int(p.baselineN)} for the same ${pct(p.mde)} MDE.`
          : `Unadjusted: ${int(p.baselineN)} users per variant to detect a ${pct(p.mde)} effect.`,
        bars: [
          { label: 'Unadjusted', value: p.baselineN, max: p.baselineN, display: int(p.baselineN), tone: 'accent' },
          { label: on ? 'With CUPED' : 'CUPED off', value: n, max: p.baselineN, display: int(n), tone: pass ? 'ok' : 'warn' },
        ],
      };
    },
  },
  'simpsons-paradox': {
    params: { aDesktop: 10, aMobile: 3, bDesktop: 12, bMobile: 4, aMobileShare: 20, bMobileShare: 20 },
    toggles: { stratify: false },
    compute: (p, f) => {
      const blend = (desk: number, mob: number, share: number) => ((100 - share) * desk + share * mob) / 100;
      const a = blend(p.aDesktop, p.aMobile, p.aMobileShare);
      const b = blend(p.bDesktop, p.bMobile, p.bMobileShare);
      const bAtA = blend(p.bDesktop, p.bMobile, p.aMobileShare);
      const segmentsFavorB = p.bDesktop > p.aDesktop && p.bMobile > p.aMobile;
      const paradox = segmentsFavorB && b < a;
      const strat = Boolean(f.stratify);
      const pass = !paradox || strat;
      return {
        pass,
        readouts: [
          { label: 'A blended', value: pct(a) },
          { label: strat ? 'B at A’s mix' : 'B blended', value: pct(strat ? bAtA : b), tone: (strat ? bAtA : b) > a ? 'ok' : 'bad' },
          { label: 'B mobile share', value: pct(p.bMobileShare, 0) },
        ],
        detail: strat
          ? `Re-weighting B to A’s traffic mix gives ${pct(bAtA)} vs ${pct(a)}: B wins, as it does inside every segment.`
          : paradox
            ? `B wins desktop (${pct(p.bDesktop, 0)} vs ${pct(p.aDesktop, 0)}) and mobile (${pct(p.bMobile, 0)} vs ${pct(p.aMobile, 0)}) yet blends to ${pct(b)} vs ${pct(a)}: ${pct(p.bMobileShare, 0)} of its traffic is low-converting mobile.`
            : `Blended rates agree with the segments: B ${pct(b)} vs A ${pct(a)}.`,
        bars: [
          { label: 'A', value: a, max: Math.max(p.aDesktop, p.bDesktop), display: pct(a), tone: 'accent' },
          { label: 'B', value: strat ? bAtA : b, max: Math.max(p.aDesktop, p.bDesktop), display: pct(strat ? bAtA : b), tone: pass ? 'ok' : 'bad' },
        ],
      };
    },
  },
  'confounder-adjustment': {
    params: { trueEffect: 2, confounding: 0.6, confounderGap: 5 },
    toggles: { adjust: false },
    compute: (p, f) => {
      const bias = p.confounding * p.confounderGap;
      const naive = p.trueEffect + bias;
      const est = f.adjust ? p.trueEffect : naive;
      const pass = Math.abs(est - p.trueEffect) < 0.25;
      return {
        pass,
        readouts: [
          { label: 'Naive difference', value: `${naive.toFixed(1)} pp`, tone: Math.abs(bias) >= 0.25 ? 'bad' : 'neutral' },
          { label: f.adjust ? 'Backdoor-adjusted' : 'Reported effect', value: `${est.toFixed(1)} pp`, tone: pass ? 'ok' : 'bad' },
          { label: 'Confounding bias', value: `${(est - p.trueEffect).toFixed(1)} pp` },
        ],
        detail: f.adjust
          ? `Stratifying on the confounder recovers the true ${p.trueEffect.toFixed(1)} pp effect.`
          : `The confounder adds ${bias.toFixed(1)} pp of spurious lift, so the naive comparison reports ${naive.toFixed(1)} pp instead of ${p.trueEffect.toFixed(1)} pp.`,
      };
    },
  },
  'multiple-testing-fwer': {
    params: { tests: 20, alpha: 5 },
    toggles: { correction: false },
    compute: (p, f) => {
      const m = Math.max(1, Math.round(p.tests));
      const a = p.alpha / 100;
      const perTest = f.correction ? a / m : a;
      const fwer = 100 * (1 - (1 - perTest) ** m);
      const pass = fwer <= p.alpha + 0.05;
      return {
        pass,
        readouts: [
          { label: 'Per-test α', value: f.correction ? `${(perTest * 100).toFixed(3)}%` : pct(p.alpha) },
          { label: 'Family-wise error', value: pct(fwer), tone: pass ? 'ok' : 'bad' },
          { label: 'Expected false wins', value: (m * perTest).toFixed(2) },
        ],
        detail: `Testing ${m} metrics at ${f.correction ? `α/${m}` : `α = ${(a).toFixed(2)}`} gives a ${pct(fwer)} chance of at least one false winner.`,
        bars: [{ label: 'P(≥1 false positive)', value: fwer, max: 100, display: pct(fwer), tone: pass ? 'ok' : 'bad' }],
      };
    },
  },
  'bayesian-beta-update': {
    params: { visitorsA: 5000, conversionsA: 250, visitorsB: 5000, conversionsB: 285, priorStrength: 0, decisionThreshold: 95 },
    toggles: {},
    compute: (p) => {
      const post = (conv: number, n: number) => {
        const a = 1 + p.priorStrength * 0.05 + conv;
        const b = 1 + p.priorStrength * 0.95 + Math.max(0, n - conv);
        return { mean: a / (a + b), v: (a * b) / ((a + b) ** 2 * (a + b + 1)) };
      };
      const A = post(p.conversionsA, p.visitorsA);
      const B = post(p.conversionsB, p.visitorsB);
      const prob = 100 * phi((B.mean - A.mean) / Math.sqrt(A.v + B.v));
      const pass = prob >= p.decisionThreshold;
      return {
        pass,
        readouts: [
          { label: 'Posterior A', value: pct(A.mean * 100, 2) },
          { label: 'Posterior B', value: pct(B.mean * 100, 2) },
          { label: 'P(B > A)', value: pct(prob), tone: pass ? 'ok' : 'warn' },
        ],
        detail: `With ${int(p.conversionsB)}/${int(p.visitorsB)} vs ${int(p.conversionsA)}/${int(p.visitorsA)}, the posterior probability that B beats A is ${pct(prob)} (ship at ≥ ${p.decisionThreshold}%).`,
      };
    },
  },
};
