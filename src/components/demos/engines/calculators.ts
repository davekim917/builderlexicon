/**
 * Statistical engines for the `ab-stat-calculator` archetype. Each calculator declares its
 * parameters (slider ids, with defaults) and toggles; src/data/schema.ts rejects configs that
 * reference ids a calculator does not understand.
 */
import type { StatCalculatorId } from '../../../data/types';
import { clamp, erf, pdf, phi, phiInv, seededNormal } from './math';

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


/** Two-sided p-value for a z statistic. */
const p2 = (z: number) => 2 * (1 - phi(Math.abs(z)));
const fmtP = (pv: number) => (pv < 0.0001 ? pv.toExponential(1) : pv.toFixed(4));
const signed = (v: number, d = 1, unit = '') => `${v >= 0 ? '+' : '−'}${Math.abs(v).toFixed(d)}${unit}`;

/**
 * Type-M (magnitude) exaggeration of significant estimates: E[|est| | significant] / |true effect|
 * when the true effect sits at the power-implied distance λ = z(1−α/2) + z(power) standard errors.
 */
export function exaggerationRatio(powerPct: number, alphaPct: number): number {
  const c = phiInv(1 - clamp(alphaPct, 0.01, 50) / 200);
  const lambda = c + phiInv(clamp(powerPct, 1, 99.9) / 100);
  const up = lambda * (1 - phi(c - lambda)) + pdf(c - lambda);
  const down = -lambda * phi(-c - lambda) + pdf(c + lambda);
  const prob = 1 - phi(c - lambda) + phi(-c - lambda);
  return (up + down) / Math.max(1e-12, prob) / Math.max(1e-12, lambda);
}

/** False-positive risk P(H0 | significant win) given the prior share of true winners (one direction, α/2). */
export function falsePositiveRisk(priorPct: number, powerPct: number, alphaPct: number, replications = 1): number {
  const pi = clamp(priorPct, 0.01, 99.99) / 100;
  const a = (clamp(alphaPct, 0.01, 50) / 200) ** replications;
  const pw = (clamp(powerPct, 1, 99.9) / 100) ** replications;
  return (100 * a * (1 - pi)) / (a * (1 - pi) + pw * pi);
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
      const refMde = Math.max(0.1, p.refMde ?? 2);
      const mde = Math.max(0.1, p.mde);
      const unadjustedN = p.baselineN * (refMde / mde) ** 2;
      const factor = on ? 1 - clamp(p.rho, 0, 0.99) ** 2 : 1;
      const n = unadjustedN * factor;
      const pass = on && 1 - factor >= 0.2;
      const barMax = Math.max(p.baselineN, unadjustedN);
      return {
        pass,
        readouts: [
          { label: 'Variance reduction', value: pct((1 - factor) * 100, 0), tone: pass ? 'ok' : 'neutral' },
          { label: 'Sample / variant', value: int(n) },
          { label: 'Speed-up', value: `${(1 / factor).toFixed(2)}×` },
        ],
        detail: on
          ? `With ρ = ${p.rho.toFixed(2)}, CUPED keeps ${pct(factor * 100, 0)} of the variance: ${int(n)} users per variant instead of ${int(unadjustedN)} for the same ${pct(p.mde)} MDE.`
          : `Unadjusted: ${int(unadjustedN)} users per variant to detect a ${pct(p.mde)} effect.`,
        bars: [
          { label: 'Unadjusted', value: unadjustedN, max: barMax, display: int(unadjustedN), tone: 'accent' },
          { label: on ? 'With CUPED' : 'CUPED off', value: n, max: barMax, display: int(n), tone: pass ? 'ok' : 'warn' },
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
      const nA = Math.max(1, Math.round(p.visitorsA));
      const cA = clamp(Math.round(p.conversionsA), 0, nA);
      const nB = Math.max(1, Math.round(p.visitorsB));
      const cB = clamp(Math.round(p.conversionsB), 0, nB);
      const post = (conv: number, n: number) => {
        const a = 1 + p.priorStrength * 0.05 + conv;
        const b = 1 + p.priorStrength * 0.95 + (n - conv);
        return { mean: a / (a + b), v: (a * b) / ((a + b) ** 2 * (a + b + 1)) };
      };
      const A = post(cA, nA);
      const B = post(cB, nB);
      const prob = 100 * phi((B.mean - A.mean) / Math.sqrt(A.v + B.v));
      const pass = prob >= p.decisionThreshold;
      return {
        pass,
        readouts: [
          { label: 'Posterior A', value: pct(A.mean * 100, 2) },
          { label: 'Posterior B', value: pct(B.mean * 100, 2) },
          { label: 'P(B > A)', value: pct(prob), tone: pass ? 'ok' : 'warn' },
        ],
        detail: `With ${int(cB)}/${int(nB)} vs ${int(cA)}/${int(nA)}, the posterior probability that B beats A is ${pct(prob)} (ship at ≥ ${p.decisionThreshold}%).`,
      };
    },
  },

  'non-inferiority': {
    params: { observedDelta: -0.4, se: 0.3, margin: 1, alpha: 5 },
    toggles: { nonInferiority: true },
    compute: (p, f) => {
      const se = Math.max(1e-6, p.se);
      const zOne = phiInv(1 - clamp(p.alpha, 0.01, 50) / 100);
      const lower = p.observedDelta - zOne * se;
      const pNaive = p2(p.observedDelta / se);
      const niPass = lower > -p.margin;
      const naivePass = !(pNaive < p.alpha / 100 && p.observedDelta < 0);
      const ni = Boolean(f.nonInferiority);
      const pass = ni ? niPass : naivePass;
      return {
        pass,
        readouts: [
          { label: 'Observed change', value: signed(p.observedDelta, 2, '%') },
          { label: `${(100 - p.alpha).toFixed(0)}% one-sided lower bound`, value: signed(lower, 2, '%'), tone: niPass ? 'ok' : 'bad' },
          { label: 'Naive “no significant harm” p', value: fmtP(pNaive), tone: naivePass && !niPass ? 'warn' : 'neutral' },
        ],
        detail: ni
          ? `Non-inferiority: the worst plausible change is ${signed(lower, 2, '%')} against a −${p.margin.toFixed(2)}% margin, so the guardrail ${niPass ? 'holds' : 'is breached or unproven'}.`
          : naivePass && !niPass
            ? `Naive rule ships it (p = ${fmtP(pNaive)}, not significant), but the interval still allows ${signed(lower, 2, '%')}, beyond the −${p.margin.toFixed(2)}% margin: absence of evidence is not evidence of safety.`
            : `Naive rule: p = ${fmtP(pNaive)}; ${naivePass ? 'no significant harm detected' : 'significant harm detected'} (lower bound ${signed(lower, 2, '%')}).`,
        bars: [{ label: 'Lower bound vs margin', value: Math.max(0, p.margin + lower), max: p.margin * 2 + 1e-9, display: `${signed(lower, 2, '%')} vs −${p.margin.toFixed(2)}%`, tone: niPass ? 'ok' : 'bad' }],
      };
    },
  },
  'false-positive-risk': {
    params: { priorSuccess: 10, power: 80, alpha: 5, maxFpr: 10 },
    toggles: { replicate: false },
    compute: (p, f) => {
      const reps = f.replicate ? 2 : 1;
      const fpr = falsePositiveRisk(p.priorSuccess, p.power, p.alpha, reps);
      const ex = exaggerationRatio(p.power, p.alpha);
      const pass = fpr <= p.maxFpr;
      return {
        pass,
        readouts: [
          { label: 'False-positive risk', value: pct(fpr), tone: pass ? 'ok' : 'bad' },
          { label: 'P(real win | significant)', value: pct(100 - fpr) },
          { label: 'Expected exaggeration of the lift', value: `${ex.toFixed(2)}×`, tone: ex > 1.25 ? 'warn' : 'neutral' },
        ],
        detail: `If ${pct(p.priorSuccess, 0)} of ideas truly win, a significant result at α = ${(p.alpha / 100).toFixed(2)} with ${pct(p.power, 0)} power is a false positive ${pct(fpr)} of the time${reps === 2 ? ' after an independent replication' : ''}; significant lifts overstate the true effect by about ${ex.toFixed(2)}×.`,
        bars: [{ label: 'False-positive risk', value: fpr, max: 100, display: pct(fpr), tone: pass ? 'ok' : 'bad' }],
      };
    },
  },
  'delta-method-ratio': {
    params: { itemsPerUser: 8, icc: 0.2, alpha: 5 },
    toggles: { deltaMethod: false },
    compute: (p, f) => {
      const m = Math.max(1, p.itemsPerUser);
      const deff = 1 + (m - 1) * clamp(p.icc, 0, 1);
      const z = phiInv(1 - clamp(p.alpha, 0.01, 50) / 200);
      const naiveFpr = 100 * 2 * (1 - phi(z / Math.sqrt(deff)));
      const fpr = f.deltaMethod ? p.alpha : naiveFpr;
      const pass = fpr <= p.alpha * 1.25;
      return {
        pass,
        readouts: [
          { label: 'Design effect', value: `${deff.toFixed(2)}×` },
          { label: 'Naive SE understated by', value: `${Math.sqrt(deff).toFixed(2)}×`, tone: deff > 1.1 && !f.deltaMethod ? 'bad' : 'neutral' },
          { label: 'Actual false-positive rate', value: pct(fpr), tone: pass ? 'ok' : 'bad' },
        ],
        detail: f.deltaMethod
          ? `Delta-method (user-clustered) variance restores the nominal ${pct(p.alpha)} false-positive rate for a ratio randomized by user.`
          : `Treating ${m.toFixed(0)} correlated items per user (ICC ${p.icc.toFixed(2)}) as independent shrinks the SE by ${Math.sqrt(deff).toFixed(2)}×, so A/A tests come up significant ${pct(naiveFpr)} of the time.`,
        bars: [{ label: 'False positives', value: fpr, max: 60, display: pct(fpr), tone: pass ? 'ok' : 'bad' }],
      };
    },
  },
  'do-intervention': {
    params: { heavyShare: 30, exposureGap: 60, effect: 2, heavyLift: 15, baseY: 10 },
    toggles: { adjust: false },
    compute: (p, f) => {
      const pz = clamp(p.heavyShare, 1, 99) / 100;
      const a = clamp(50 + p.exposureGap / 2, 1, 99) / 100;
      const b = clamp(50 - p.exposureGap / 2, 1, 99) / 100;
      const px = pz * a + (1 - pz) * b;
      const zGivenX1 = (pz * a) / px;
      const zGivenX0 = (pz * (1 - a)) / (1 - px);
      const seeing = p.effect + p.heavyLift * (zGivenX1 - zGivenX0);
      const doing = p.effect;
      const est = f.adjust ? doing : seeing;
      const pass = Math.abs(est - p.effect) < 0.25;
      return {
        pass,
        readouts: [
          { label: 'P(Y | X=1) − P(Y | X=0)', value: `${signed(seeing)} pp`, tone: Math.abs(seeing - doing) >= 0.25 ? 'bad' : 'neutral' },
          { label: 'P(Y | do(X=1)) − P(Y | do(X=0))', value: `${signed(doing)} pp`, tone: 'ok' },
          { label: 'Heavy users: exposed vs not', value: `${pct(zGivenX1 * 100, 0)} vs ${pct(zGivenX0 * 100, 0)}` },
        ],
        detail: f.adjust
          ? `Adjustment formula Σz P(Y | X, z)·P(z) holds the heavy-user mix at the population ${pct(pz * 100, 0)}, recovering the causal ${signed(doing)} pp.`
          : `Conditioning on exposure also selects heavy users (${pct(zGivenX1 * 100, 0)} of the exposed vs ${pct(zGivenX0 * 100, 0)} of the rest), so seeing gives ${signed(seeing)} pp while doing gives ${signed(doing)} pp.`,
      };
    },
  },
  'cate-heterogeneity': {
    params: { shareNew: 40, cateNew: 6, cateReturning: -1 },
    toggles: { targetPositive: false },
    compute: (p, f) => {
      const s = clamp(p.shareNew, 0, 100) / 100;
      const ate = s * p.cateNew + (1 - s) * p.cateReturning;
      const target = Boolean(f.targetPositive);
      const treatNew = !target || p.cateNew > 0;
      const treatRet = !target || p.cateReturning > 0;
      const policy = (treatNew ? s * p.cateNew : 0) + (treatRet ? (1 - s) * p.cateReturning : 0);
      const harmed = (treatNew && p.cateNew < 0 ? s : 0) + (treatRet && p.cateReturning < 0 ? 1 - s : 0);
      const pass = policy > 0 && harmed === 0;
      return {
        pass,
        readouts: [
          { label: 'ATE (everyone)', value: `${signed(ate)} pp` },
          { label: 'CATE new / returning', value: `${signed(p.cateNew)} / ${signed(p.cateReturning)} pp`, tone: p.cateNew < 0 || p.cateReturning < 0 ? 'warn' : 'ok' },
          { label: target ? 'Effect of targeted rollout' : 'Effect of full rollout', value: `${signed(policy)} pp`, tone: pass ? 'ok' : 'bad' },
        ],
        detail: target
          ? `Treating only segments with a positive CATE yields ${signed(policy)} pp across the population and harms nobody.`
          : `The average effect ${signed(ate)} pp blends ${pct(s * 100, 0)} new users at ${signed(p.cateNew)} pp with returning users at ${signed(p.cateReturning)} pp${harmed > 0 ? `: a full rollout harms ${pct(harmed * 100, 0)} of users` : ''}.`,
      };
    },
  },
  'forecast-accuracy-metrics': {
    params: { highErrorPct: 8, lowActual: 2, lowAbsError: 3 },
    toggles: { useWape: false },
    compute: (p, f) => {
      const actual = [1000, 100, Math.max(0.1, p.lowActual)];
      const err = [(1000 * p.highErrorPct) / 100, 10, Math.abs(p.lowAbsError)];
      const ape = err.map((e, i) => (100 * e) / actual[i]);
      const mape = ape.reduce((a, b) => a + b, 0) / 3;
      const wape = (100 * err.reduce((a, b) => a + b, 0)) / actual.reduce((a, b) => a + b, 0);
      // MASE scale: in-sample naive MAE, taken here as 20% of each SKU's level (min 1 unit).
      const mase = err.reduce((s, e, i) => s + e / Math.max(1, 0.2 * actual[i]), 0) / 3;
      const wape_ = Boolean(f.useWape);
      const tinyShare = wape_ ? (100 * err[2]) / err.reduce((a, b) => a + b, 0) : (100 * ape[2]) / ape.reduce((a, b) => a + b, 0);
      const pass = tinyShare < 50;
      return {
        pass,
        readouts: [
          { label: 'MAPE', value: pct(mape), tone: wape_ ? 'neutral' : pass ? 'ok' : 'bad' },
          { label: 'WAPE', value: pct(wape), tone: wape_ ? (pass ? 'ok' : 'bad') : 'neutral' },
          { label: 'MASE', value: mase.toFixed(2) },
          { label: `Near-zero SKU share of ${wape_ ? 'WAPE' : 'MAPE'}`, value: pct(tinyShare, 0), tone: pass ? 'ok' : 'bad' },
        ],
        detail: `A ${p.lowAbsError.toFixed(1)}-unit miss on a SKU selling ${p.lowActual.toFixed(1)} is a ${pct(ape[2], 0)} APE; it drives ${pct(tinyShare, 0)} of the headline ${wape_ ? 'WAPE' : 'MAPE'}, while the ${pct(p.highErrorPct, 0)} miss on the 1,000-unit SKU ${wape_ ? 'dominates as it should' : 'barely registers'}.`,
        bars: [
          { label: 'MAPE', value: Math.min(mape, 200), max: 200, display: pct(mape), tone: 'warn' },
          { label: 'WAPE', value: Math.min(wape, 200), max: 200, display: pct(wape), tone: 'accent' },
        ],
      };
    },
  },
};
