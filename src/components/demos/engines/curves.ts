/**
 * Curve formulas for the `curve-slider-sim` archetype. Each formula declares its parameters
 * (with defaults), the series it draws and the readouts it can compute. Configs may expose any
 * subset of parameters as sliders and any subset of readouts; src/data/schema.ts rejects
 * unknown slider or readout ids so a "valid" config can never render NaN.
 */
import type { CurveFormulaId } from '../../../data/types';
import { clamp, linspace, logit, phi, phiInv, sigmoid } from './math';

export type Params = Record<string, number>;

export interface CurveSeries {
  id: string;
  label: string;
  points: Array<[number, number]>;
  tone: 'accent' | 'muted' | 'ok' | 'bad' | 'warn';
  dashed?: boolean;
}

export interface CurveContext {
  xRange: [number, number];
  /** Slider ids exposed by the config (lets a formula draw optional series). */
  sliderIds: readonly string[];
}

export interface CurveFormula {
  params: Readonly<Params>;
  readouts: Readonly<Record<string, (p: Params, ctx: CurveContext) => number>>;
  series: (p: Params, ctx: CurveContext) => CurveSeries[];
  /** Optional vertical marker (e.g. the selected threshold or horizon). */
  marker?: (p: Params, ctx: CurveContext) => { x: number; label: string } | null;
}

const SAMPLES = 61;
const xs = (ctx: CurveContext) => linspace(ctx.xRange[0], ctx.xRange[1], SAMPLES);
const curve = (ctx: CurveContext, f: (x: number) => number): Array<[number, number]> => xs(ctx).map((x) => [x, f(x)]);
const argBest = (ctx: CurveContext, f: (x: number) => number, dir: 'min' | 'max') => {
  let best = ctx.xRange[0];
  let bestV = dir === 'min' ? Infinity : -Infinity;
  for (const x of linspace(ctx.xRange[0], ctx.xRange[1], 401)) {
    const v = f(x);
    if (dir === 'min' ? v < bestV : v > bestV) {
      bestV = v;
      best = x;
    }
  }
  return best;
};

// ── exponential-decay: logo retention with constant churn; optional expansion → revenue retention ──
const logo = (p: Params, t: number) => p.floor + (100 - p.floor) * Math.pow(1 - clamp(p.churn, 0, 99.9) / 100, t);
const revenue = (p: Params, t: number) => logo(p, t) * Math.pow(1 + p.expansion / 100, t);

// ── power-law-retention: cohort curve that flattens; blended actives grow with acquisition ──
const plRet = (p: Params, t: number) => p.floor + (100 - p.floor) * Math.pow(1 + t, -p.decay);
function blendedIndex(p: Params, t: number) {
  // Monthly cohorts whose size grows by acquisitionGrowth% per month; index = actives / month-0 actives × 100.
  let actives = 0;
  const n = Math.floor(t);
  for (let k = 0; k <= n; k++) actives += Math.pow(1 + p.acquisitionGrowth / 100, k) * (plRet(p, n - k) / 100);
  return actives * 100;
}

// ── adstock-hill: steady-state adstock (x / (1 − θ)) through a Hill saturation curve ──
function hill(p: Params, spend: number) {
  const eff = Math.max(0, spend) / Math.max(1e-6, 1 - clamp(p.decay, 0, 0.99));
  const s = Math.max(0.05, p.slope);
  const e = Math.pow(eff, s);
  return (p.maxResponse * e) / (e + Math.pow(Math.max(1e-6, p.halfSat), s));
}
const marginal = (p: Params, x: number) => (hill(p, x + 0.5) - hill(p, x - 0.5)) / 1;

// ── roc-pr-threshold: two classes on the logit scale separated by d′ ──
function classify(p: Params, threshold: number) {
  const z = logit(clamp(threshold, 0.001, 0.999));
  const prev = clamp(p.prevalence, 0.1, 99.9) / 100;
  const tpr = 1 - phi(z - p.separation / 2);
  const fpr = 1 - phi(z + p.separation / 2);
  const flaggedPos = prev * tpr;
  const flaggedNeg = (1 - prev) * fpr;
  const precision = flaggedPos + flaggedNeg > 0 ? flaggedPos / (flaggedPos + flaggedNeg) : 0;
  const recall = tpr;
  const f1 = precision + recall > 0 ? (2 * precision * recall) / (precision + recall) : 0;
  const net = p.population * (flaggedPos * p.valueTp - (flaggedPos + flaggedNeg) * p.costFp);
  return { precision, recall, f1, net, flagged: p.population * (flaggedPos + flaggedNeg) };
}

// ── calibration-reliability: model scores q = σ(k·logit(p)); calibration blends k → 1 ──
const effK = (p: Params) => Math.pow(Math.max(0.2, p.sharpness), 1 - clamp(p.calibration, 0, 1));
const observedAt = (p: Params, qPct: number) => 100 * sigmoid(logit(qPct / 100) / effK(p));

// ── forecast-fan-interval ──
const fanZ = (p: Params) => phiInv(0.5 + clamp(p.coverage, 1, 99.8) / 200);
const fanPoint = (p: Params, h: number) => p.base + p.trend * h;
const fanHalf = (p: Params, h: number) => fanZ(p) * p.sigma * Math.sqrt(Math.max(0, h));

// ── bias-variance-u ──
const bias2 = (p: Params, c: number) => p.biasScale * Math.exp(-0.5 * c);
const variance = (p: Params, c: number) => p.varianceScale * 0.02 * Math.exp(0.35 * c) * (1000 / Math.max(10, p.samples));
const totalErr = (p: Params, c: number) => bias2(p, c) + variance(p, c) + p.noise;

// ── scaling-law: L(C) = E + A·10^(−α(log10 C − 18)) ──
const scaleLoss = (p: Params, x: number) => p.irreducible + p.amplitude * Math.pow(10, -p.alpha * (x - 18));

// ── sigmoid-response ──
const sig = (p: Params, x: number) => p.ceiling * sigmoid(p.steepness * (x - p.midpoint));

// ── learning-curve (x = training examples in thousands) ──
const lcBias = (p: Params) => 0.15 / Math.max(0.1, p.capacity);
const lcTrain = (p: Params, x: number) => lcBias(p) + p.noise * (1 - 1 / (1 + 0.1 * Math.max(0, x)));
const lcVal = (p: Params, x: number) => lcBias(p) + p.noise + (0.4 * p.capacity) / Math.sqrt(Math.max(0.1, x));

// ── lateness-cdf: event lateness ~ LogNormal(ln medianLag, spread); share of events at or before a watermark delay ──
const lateCdf = (p: Params, d: number) => (d <= 0 ? 0 : 100 * phi((Math.log(d) - Math.log(Math.max(1e-6, p.medianLag))) / Math.max(0.05, p.spread)));
const lateQuantile = (p: Params, q: number) => Math.max(1e-6, p.medianLag) * Math.exp(Math.max(0.05, p.spread) * phiInv(q));

// ── queue-saturation: M/M/1-style latency serviceMs / (1 − ρ), ρ = input rate / consumer capacity ──
const rho = (p: Params, rate: number) => Math.max(0, rate) / Math.max(1e-6, p.capacity);
const queueLatency = (p: Params, rate: number) => (rho(p, rate) >= 1 ? Infinity : p.serviceMs / (1 - rho(p, rate)));

export const CURVE_FORMULAS: Readonly<Record<CurveFormulaId, CurveFormula>> = {
  'exponential-decay': {
    params: { churn: 3, floor: 0, expansion: 0 },
    series: (p, ctx) => [
      { id: 'logo', label: 'Logo retention', points: curve(ctx, (t) => logo(p, t)), tone: 'accent' },
      ...(ctx.sliderIds.includes('expansion') || p.expansion !== 0
        ? [{ id: 'revenue', label: 'Net revenue retention', points: curve(ctx, (t) => revenue(p, t)), tone: 'ok' as const, dashed: true }]
        : []),
    ],
    readouts: {
      logoAtEnd: (p, ctx) => logo(p, ctx.xRange[1]),
      revenueAtEnd: (p, ctx) => revenue(p, ctx.xRange[1]),
      logoAt12: (p) => logo(p, 12),
      revenueAt12: (p) => revenue(p, 12),
      halfLife: (p) => (p.churn <= 0 ? Infinity : Math.log(0.5) / Math.log(1 - clamp(p.churn, 0.01, 99.9) / 100)),
    },
  },
  'adstock-hill': {
    params: { decay: 0.5, halfSat: 80, slope: 1.6, maxResponse: 360, evalSpend: 100 },
    series: (p, ctx) => [
      { id: 'response', label: 'Incremental response', points: curve(ctx, (x) => hill(p, x)), tone: 'accent' },
      { id: 'breakeven', label: 'Break-even (ROAS = 1)', points: curve(ctx, (x) => x), tone: 'muted', dashed: true },
    ],
    marker: (p) => ({ x: p.evalSpend, label: `spend ${Math.round(p.evalSpend)}` }),
    readouts: {
      mroas: (p) => marginal(p, p.evalSpend),
      roas: (p) => (p.evalSpend > 0 ? hill(p, p.evalSpend) / p.evalSpend : 0),
      responseAtEval: (p) => hill(p, p.evalSpend),
      saturationPct: (p) => (100 * hill(p, p.evalSpend)) / p.maxResponse,
      carryoverWeeks: (p) => (p.decay <= 0 ? 1 : Math.log(0.1) / Math.log(clamp(p.decay, 0.01, 0.99))),
    },
  },
  'roc-pr-threshold': {
    params: { threshold: 0.5, prevalence: 15, separation: 2, costFp: 20, valueTp: 250, population: 100 },
    series: (p, ctx) => [
      { id: 'precision', label: 'Precision', points: curve(ctx, (t) => 100 * classify(p, t).precision), tone: 'accent' },
      { id: 'recall', label: 'Recall', points: curve(ctx, (t) => 100 * classify(p, t).recall), tone: 'warn', dashed: true },
    ],
    marker: (p) => ({ x: p.threshold, label: `t = ${p.threshold.toFixed(2)}` }),
    readouts: {
      precision: (p) => 100 * classify(p, p.threshold).precision,
      recall: (p) => 100 * classify(p, p.threshold).recall,
      f1: (p) => classify(p, p.threshold).f1,
      flagged: (p) => classify(p, p.threshold).flagged,
      netValue: (p) => classify(p, p.threshold).net,
      bestThreshold: (p, ctx) => argBest({ ...ctx, xRange: [0.01, 0.99] }, (t) => classify(p, t).net, 'max'),
    },
  },
  'calibration-reliability': {
    params: { sharpness: 2, calibration: 0 },
    series: (p, ctx) => [
      { id: 'perfect', label: 'Perfectly calibrated', points: curve(ctx, (q) => q), tone: 'muted', dashed: true },
      { id: 'model', label: 'Model reliability', points: curve(ctx, (q) => observedAt(p, clamp(q, 0.5, 99.5))), tone: 'accent' },
    ],
    readouts: {
      ece: (p) => {
        const grid = linspace(5, 95, 19);
        return grid.reduce((s, q) => s + Math.abs(q - observedAt(p, q)), 0) / grid.length;
      },
      observedAt90: (p) => observedAt(p, 90),
      overstatementAt90: (p) => 90 / Math.max(0.1, observedAt(p, 90)),
    },
  },
  'bias-variance-u': {
    params: { noise: 0.05, samples: 1000, biasScale: 1, varianceScale: 1 },
    series: (p, ctx) => [
      { id: 'bias', label: 'Bias²', points: curve(ctx, (c) => bias2(p, c)), tone: 'warn', dashed: true },
      { id: 'variance', label: 'Variance', points: curve(ctx, (c) => variance(p, c)), tone: 'bad', dashed: true },
      { id: 'total', label: 'Total error', points: curve(ctx, (c) => totalErr(p, c)), tone: 'accent' },
    ],
    marker: (p, ctx) => ({ x: argBest(ctx, (c) => totalErr(p, c), 'min'), label: 'sweet spot' }),
    readouts: {
      optimalComplexity: (p, ctx) => argBest(ctx, (c) => totalErr(p, c), 'min'),
      minError: (p, ctx) => totalErr(p, argBest(ctx, (c) => totalErr(p, c), 'min')),
      errorAtMax: (p, ctx) => totalErr(p, ctx.xRange[1]),
    },
  },
  'forecast-fan-interval': {
    params: { base: 100, trend: 2, sigma: 8, coverage: 80, horizon: 6 },
    series: (p, ctx) => [
      { id: 'upper', label: 'Upper bound', points: curve(ctx, (h) => fanPoint(p, h) + fanHalf(p, h)), tone: 'muted', dashed: true },
      { id: 'point', label: 'Point forecast', points: curve(ctx, (h) => fanPoint(p, h)), tone: 'accent' },
      { id: 'lower', label: 'Lower bound', points: curve(ctx, (h) => fanPoint(p, h) - fanHalf(p, h)), tone: 'muted', dashed: true },
    ],
    marker: (p) => ({ x: p.horizon, label: `h = ${Math.round(p.horizon)}` }),
    readouts: {
      pointAtH: (p) => fanPoint(p, p.horizon),
      upperAtH: (p) => fanPoint(p, p.horizon) + fanHalf(p, p.horizon),
      lowerAtH: (p) => fanPoint(p, p.horizon) - fanHalf(p, p.horizon),
      widthAtH: (p) => 2 * fanHalf(p, p.horizon),
      stockoutAtPoint: () => 50,
      stockoutAtUpper: (p) => (100 - p.coverage) / 2,
    },
  },
  'power-law-retention': {
    params: { decay: 0.5, floor: 20, acquisitionGrowth: 0 },
    series: (p, ctx) => [
      { id: 'cohort', label: 'Cohort retention', points: curve(ctx, (t) => plRet(p, t)), tone: 'accent' },
      ...(ctx.sliderIds.includes('acquisitionGrowth') || p.acquisitionGrowth !== 0
        ? [{ id: 'blended', label: 'Blended actives (index)', points: xs(ctx).map((t) => [t, blendedIndex(p, t)] as [number, number]), tone: 'ok' as const, dashed: true }]
        : []),
    ],
    readouts: {
      m1: (p) => plRet(p, 1),
      m3: (p) => plRet(p, 3),
      m6: (p) => plRet(p, 6),
      m12: (p) => plRet(p, 12),
      atEnd: (p, ctx) => plRet(p, ctx.xRange[1]),
      blendedGrowth: (p, ctx) => blendedIndex(p, ctx.xRange[1]) - 100,
    },
  },
  'scaling-law': {
    params: { alpha: 0.15, irreducible: 1.7, amplitude: 3 },
    series: (p, ctx) => [
      { id: 'loss', label: 'Loss', points: curve(ctx, (x) => scaleLoss(p, x)), tone: 'accent' },
      { id: 'floor', label: 'Irreducible loss', points: curve(ctx, () => p.irreducible), tone: 'muted', dashed: true },
    ],
    readouts: {
      lossAtEnd: (p, ctx) => scaleLoss(p, ctx.xRange[1]),
      gainLastDecade: (p, ctx) => scaleLoss(p, ctx.xRange[1] - 1) - scaleLoss(p, ctx.xRange[1]),
      reducibleShare: (p, ctx) => (100 * (scaleLoss(p, ctx.xRange[1]) - p.irreducible)) / scaleLoss(p, ctx.xRange[1]),
    },
  },
  'sigmoid-response': {
    params: { midpoint: 50, steepness: 0.1, ceiling: 100 },
    series: (p, ctx) => [{ id: 'response', label: 'Response', points: curve(ctx, (x) => sig(p, x)), tone: 'accent' }],
    marker: (p) => ({ x: p.midpoint, label: 'midpoint' }),
    readouts: {
      slopeAtMid: (p) => (p.ceiling * p.steepness) / 4,
      x90: (p) => p.midpoint + Math.log(9) / Math.max(1e-6, p.steepness),
      atMid: (p) => p.ceiling / 2,
    },
  },
  'learning-curve': {
    params: { capacity: 1, noise: 0.08 },
    series: (p, ctx) => [
      { id: 'train', label: 'Training error', points: curve(ctx, (x) => lcTrain(p, x)), tone: 'ok', dashed: true },
      { id: 'val', label: 'Validation error', points: curve(ctx, (x) => lcVal(p, x)), tone: 'accent' },
    ],
    readouts: {
      valAtEnd: (p, ctx) => lcVal(p, ctx.xRange[1]),
      trainAtEnd: (p, ctx) => lcTrain(p, ctx.xRange[1]),
      gapAtEnd: (p, ctx) => lcVal(p, ctx.xRange[1]) - lcTrain(p, ctx.xRange[1]),
    },
  },
  'lateness-cdf': {
    params: { medianLag: 2, spread: 1, watermark: 10 },
    series: (p, ctx) => [{ id: 'captured', label: 'Events inside the watermark (%)', points: curve(ctx, (d) => lateCdf(p, d)), tone: 'accent' }],
    marker: (p) => ({ x: p.watermark, label: 'watermark' }),
    readouts: {
      completeness: (p) => lateCdf(p, p.watermark),
      droppedPct: (p) => 100 - lateCdf(p, p.watermark),
      delayFor95: (p) => lateQuantile(p, 0.95),
      delayFor99: (p) => lateQuantile(p, 0.99),
    },
  },
  'queue-saturation': {
    params: { capacity: 50, serviceMs: 20, inputRate: 30, sloMs: 200 },
    series: (p, ctx) => [
      { id: 'latency', label: 'End-to-end latency (ms)', points: curve(ctx, (r) => Math.min(queueLatency(p, r), 1e9)), tone: 'accent' },
      { id: 'slo', label: 'Latency SLO', points: curve(ctx, () => p.sloMs), tone: 'muted', dashed: true },
    ],
    marker: (p) => ({ x: p.inputRate, label: 'input rate' }),
    readouts: {
      utilization: (p) => 100 * rho(p, p.inputRate),
      latencyAtRate: (p) => queueLatency(p, p.inputRate),
      maxRateAtSlo: (p) => Math.max(0, p.capacity * (1 - p.serviceMs / Math.max(1e-6, p.sloMs))),
      backlogGrowth: (p) => Math.max(0, p.inputRate - p.capacity),
    },
  },
};

/** Resolve slider values over formula defaults. */
export function resolveParams(formula: CurveFormula, values: Readonly<Params>): Params {
  return { ...formula.params, ...values };
}
