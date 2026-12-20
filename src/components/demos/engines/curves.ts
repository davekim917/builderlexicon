/**
 * Curve formulas for the `curve-slider-sim` archetype. Each formula declares its parameters
 * (with defaults), the series it draws and the readouts it can compute. Configs may expose any
 * subset of parameters as sliders and any subset of readouts; src/data/schema.ts rejects
 * unknown slider or readout ids so a "valid" config can never render NaN.
 */
import type { CurveFormulaId } from '../../../data/types';
import { clamp, linspace, logit, pdf, phi, phiInv, seededNormal, sigmoid } from './math';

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
  /** Optional y-axis label from the term config so reused formulas label their series accurately. */
  yLabel?: string;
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


// ───────────── Batch 3: governance, experimentation and forecasting formulas ─────────────

/** Fixed seeded noise streams so SSR and hydration draw identical "random" series. */
const noiseSeq = (seed: number, n = 400) => {
  const r = seededNormal(seed);
  return Array.from({ length: n }, () => r());
};
const NOISE = { band: noiseSeq(301), decomp: noiseSeq(302), ar: noiseSeq(303), base: noiseSeq(304), ses: noiseSeq(305), promo: noiseSeq(306), track: noiseSeq(307), shift: noiseSeq(308), cusum: noiseSeq(309) };
const nz = (arr: readonly number[], t: number) => arr[((Math.round(t) % arr.length) + arr.length) % arr.length];
/** Integer x positions inside the configured range (daily / weekly series). */
const ints = (ctx: CurveContext) => {
  const out: number[] = [];
  for (let t = Math.ceil(ctx.xRange[0]); t <= Math.floor(ctx.xRange[1]); t++) out.push(t);
  return out;
};
const meanOf = (a: readonly number[]) => (a.length ? a.reduce((s, x) => s + x, 0) / a.length : 0);
const varOf = (a: readonly number[]) => {
  const m = meanOf(a);
  return a.length ? a.reduce((s, x) => s + (x - m) ** 2, 0) / a.length : 0;
};
const maeOf = (a: readonly number[], b: readonly number[]) => meanOf(a.map((x, i) => Math.abs(x - b[i])));
const lag1Acf = (a: readonly number[]) => {
  const m = meanOf(a);
  const den = a.reduce((s, x) => s + (x - m) ** 2, 0);
  if (den <= 1e-12) return 0;
  let num = 0;
  for (let i = 1; i < a.length; i++) num += (a[i] - m) * (a[i - 1] - m);
  return num / den;
};
const pointsAt = (xsList: readonly number[], f: (x: number) => number): Array<[number, number]> => xsList.map((x) => [x, f(x)]);
/** P(|N(offset, sd²)| > bound): two-sided exceedance of a band centred on zero. */
const exceed = (bound: number, offset: number, sd: number) => 1 - phi((bound - offset) / sd) + phi((-bound - offset) / sd);

// ── seasonal-anomaly-band: weekly-seasonal daily volume vs a static or seasonal-aware ±kσ band ──
const sabSeasonal = (p: Params, t: number) => p.base * (p.weeklyAmp / 100) * Math.sin((2 * Math.PI * t) / 7);
const sabNoiseSd = (p: Params) => Math.max(0.01, (p.base * p.noise) / 100);
const sabStatic = (p: Params) => p.seasonalBand < 0.5;
const sabBandSd = (p: Params) => (sabStatic(p) ? Math.sqrt(sabNoiseSd(p) ** 2 + (p.base * (p.weeklyAmp / 100)) ** 2 / 2) : sabNoiseSd(p));
const sabCenter = (p: Params, t: number) => (sabStatic(p) ? p.base : p.base + sabSeasonal(p, t));
const sabIncident = (p: Params, t: number) => (Math.round(t) === Math.round(p.incidentDay) ? (p.base * p.incidentSize) / 100 : 0);
const sabObserved = (p: Params, t: number) => p.base + sabSeasonal(p, t) + sabNoiseSd(p) * nz(NOISE.band, t) + sabIncident(p, t);
/** Probability that a day with seasonal offset (unexplained by the band centre) breaches the band. */
const sabBreach = (p: Params, t: number, extra: number) => exceed(p.k * sabBandSd(p), (sabStatic(p) ? sabSeasonal(p, t) : 0) + extra, sabNoiseSd(p));

// ── retention-tiering: stored volume under a retention window and a hot tier ──
const stored = (p: Params, t: number) => p.ingest * Math.min(Math.max(0, t), p.retention);
const hotStored = (p: Params, t: number) => p.ingest * Math.min(Math.max(0, t), p.hotMonths, p.retention);

// ── msprt-boundary: always-valid mixture SPRT (normal mixture, τ) vs fixed-horizon z ──
const msprtR = (p: Params, nK: number) => Math.max(1e-9, (p.tau ** 2 * Math.max(0, nK) * 1000) / 2);
const msprtBound = (p: Params, nK: number) => {
  const r = msprtR(p, nK);
  return Math.sqrt(((1 + r) / r) * (2 * Math.log(100 / clamp(p.alpha, 0.01, 50)) + Math.log(1 + r)));
};
const zPath = (p: Params, nK: number) => p.effect * Math.sqrt((Math.max(0, nK) * 1000) / 2);
const fixedZ = (p: Params) => phiInv(1 - clamp(p.alpha, 0.01, 50) / 200);

// ── novelty-decay: measured lift = true lift + novelty · e^(−t/τ); cumulative average is what a test reports ──
const noveltyLift = (p: Params, t: number) => p.trueLift + p.novelty * Math.exp(-Math.max(0, t) / Math.max(0.1, p.decayDays));
const noveltyCum = (p: Params, T: number) => {
  const tau = Math.max(0.1, p.decayDays);
  return T <= 1e-9 ? p.trueLift + p.novelty : p.trueLift + ((p.novelty * tau) / T) * (1 - Math.exp(-T / tau));
};

// ── bandit-regret: cumulative conversions lost by fixed A/B, ε-greedy and the Lai–Robbins (Thompson/UCB) rate ──
const banditArms = (p: Params) => {
  const p1 = clamp(p.baseRate, 0.01, 99) / 100;
  const p2 = clamp(p1 * (1 + p.lift / 100), 0.0001, 0.9999);
  const gap = Math.abs(p2 - p1);
  const [lo, hi] = p2 >= p1 ? [p1, p2] : [p2, p1];
  const kl = lo * Math.log(lo / hi) + (1 - lo) * Math.log((1 - lo) / (1 - hi));
  return { gap, kl };
};
const regretAb = (p: Params, nK: number) => (banditArms(p).gap / 2) * Math.min(Math.max(0, nK), p.testN) * 1000;
const regretEps = (p: Params, nK: number) => ((clamp(p.epsilon, 0, 100) / 100) / 2) * banditArms(p).gap * Math.max(0, nK) * 1000;
const regretTs = (p: Params, nK: number) => {
  const { gap, kl } = banditArms(p);
  return gap <= 1e-12 || kl <= 1e-12 ? 0 : (gap * Math.log(Math.max(1, nK * 1000))) / kl;
};

// ── did-parallel-trends: treated vs control around a launch; DiD is biased by any pre-trend gap ──
const didControl = (_p: Params, t: number) => 100 + t;
const didTreated = (p: Params, t: number) => 110 + (1 + p.trendGap) * t + (t >= p.launchWeek ? p.effect : 0);
function didEstimate(p: Params, ctx: CurveContext) {
  const weeks = ints(ctx);
  const pre = weeks.filter((t) => t < p.launchWeek);
  const post = weeks.filter((t) => t >= p.launchWeek);
  if (!pre.length || !post.length) return { est: 0, gapPre: 10 };
  const m = (ts: number[], f: (t: number) => number) => meanOf(ts.map(f));
  const est = m(post, (t) => didTreated(p, t)) - m(pre, (t) => didTreated(p, t)) - (m(post, (t) => didControl(p, t)) - m(pre, (t) => didControl(p, t)));
  return { est, gapPre: m(pre, (t) => didTreated(p, t)) - m(pre, (t) => didControl(p, t)) };
}

// ── rdd-bandwidth: local-linear jump at the cutoff with right-side curvature; bias ∝ h², SE ∝ 1/√h ──
const rddOutcome = (p: Params, u: number) => 50 + 0.3 * u + (u >= 0 ? p.jump + p.curvature * u * u : 0);
const rddBias = (p: Params) => (-p.curvature * Math.max(0.1, p.bandwidth) ** 2) / 6;
const rddSe = (p: Params) => Math.sqrt((8 * p.noise ** 2) / (Math.max(0.1, p.density) * Math.max(0.1, p.bandwidth)));

// ── synthetic-control-fit: donor-weighted counterfactual; imperfect fit leaks seasonal and drift error ──
const scCounterfactual = (_p: Params, t: number) => 100 + 0.5 * t + 6 * Math.sin((2 * Math.PI * t) / 13);
const scMismatch = (p: Params, t: number) => (1 - clamp(p.donorFit, 0, 1)) * (8 * Math.sin((2 * Math.PI * t) / 13 + 1) + p.drift * (t - (p.launchWeek - 1) / 2));
const scActual = (p: Params, t: number) => scCounterfactual(p, t) + (t >= p.launchWeek ? p.effect : 0);
const scSynthetic = (p: Params, t: number) => scCounterfactual(p, t) + scMismatch(p, t);
function scStats(p: Params, ctx: CurveContext) {
  const weeks = ints(ctx);
  const gap = (t: number) => scActual(p, t) - scSynthetic(p, t);
  const pre = weeks.filter((t) => t < p.launchWeek).map(gap);
  const post = weeks.filter((t) => t >= p.launchWeek).map(gap);
  const rmspe = (a: number[]) => Math.sqrt(meanOf(a.map((x) => x * x)));
  return { pre: rmspe(pre), post: rmspe(post), est: meanOf(post) };
}

// ── regression-to-mean: retest of a tail-selected group under bivariate normal with reliability ρ ──
const tailMean = (c: number) => (c < 0 ? -pdf(c) / Math.max(1e-12, phi(c)) : pdf(c) / Math.max(1e-12, 1 - phi(c)));

// ── stl-decomposition: trend + seasonal (period 52) + noise; Hyndman strength measures ──
const decTrend = (p: Params, t: number) => 100 + p.trend * t;
const decSeasonal = (p: Params, t: number) => p.seasonalAmp * Math.sin((2 * Math.PI * t) / 52) * (p.multiplicative >= 0.5 ? decTrend(p, t) / 100 : 1);
const decNoise = (p: Params, t: number) => p.noise * nz(NOISE.decomp, t);
function decStrength(p: Params, ctx: CurveContext) {
  const ts = ints(ctx);
  const R = ts.map((t) => decNoise(p, t));
  const vR = varOf(R);
  const vSR = varOf(ts.map((t, i) => decSeasonal(p, t) + R[i]));
  const vTR = varOf(ts.map((t, i) => decTrend(p, t) + R[i]));
  return { fs: vSR <= 1e-12 ? 0 : Math.max(0, 1 - vR / vSR), ft: vTR <= 1e-12 ? 0 : Math.max(0, 1 - vR / vTR) };
}

// ── ar-unit-root: AR(1) with drift; φ = 1 is a random walk; differencing d times ──
function arSeries(p: Params, ctx: CurveContext) {
  const ts = ints(ctx);
  const phiV = clamp(p.phi, -0.99, 1);
  const y: number[] = [];
  let prev = phiV < 1 ? p.drift / (1 - phiV) : 0;
  for (const t of ts) {
    prev = p.drift + phiV * prev + p.sigma * nz(NOISE.ar, t);
    y.push(prev);
  }
  let z = y;
  const d = Math.max(0, Math.round(p.differences));
  for (let k = 0; k < d; k++) z = z.slice(1).map((v, i) => v - z[i]);
  const shown = ts.map((_t, i) => (i < d ? z[0] : z[i - d]));
  return { ts, shown, valid: z };
}

// ── baseline-forecasts: naive, seasonal naive, mean and drift benchmarks on a weekly holdout ──
const BASE_PERIOD = 52;
const baseY = (p: Params, t: number) => 100 + p.trend * t + p.seasonalAmp * Math.sin((2 * Math.PI * t) / BASE_PERIOD) + p.noise * nz(NOISE.base, t);
function baselines(p: Params, ctx: CurveContext) {
  const ts = ints(ctx);
  const end = ts[ts.length - 1];
  const origin = end - Math.max(1, Math.round(p.horizon));
  const y = new Map(ts.map((t) => [t, baseY(p, t)]));
  const train = ts.filter((t) => t <= origin);
  const yT = y.get(origin)!;
  const y0 = y.get(ts[0])!;
  const mean = meanOf(train.map((t) => y.get(t)!));
  const slope = origin > ts[0] ? (yT - y0) / (origin - ts[0]) : 0;
  const sn = (t: number) => y.get(t - BASE_PERIOD * Math.ceil((t - origin) / BASE_PERIOD)) ?? yT;
  const fc = {
    naive: (t: number) => (t <= origin ? y.get(t)! : yT),
    snaive: (t: number) => (t <= origin ? y.get(t)! : sn(t)),
    mean: (t: number) => (t <= origin ? y.get(t)! : mean),
    drift: (t: number) => (t <= origin ? y.get(t)! : yT + (t - origin) * slope),
  };
  const hold = ts.filter((t) => t > origin);
  const actual = hold.map((t) => y.get(t)!);
  const mae = (f: (t: number) => number) => maeOf(actual, hold.map(f));
  const scaleTs = train.filter((t) => y.has(t - BASE_PERIOD));
  const scale = scaleTs.length ? meanOf(scaleTs.map((t) => Math.abs(y.get(t)! - y.get(t - BASE_PERIOD)!))) : NaN;
  return { y, origin, fc, mae, scale };
}

// ── ses-holt: Holt's linear method (β = 0 → simple exponential smoothing) through a level shift at t = 30 ──
const SES_SHIFT_AT = 30;
function holt(p: Params, ys: readonly number[]) {
  const a = clamp(p.alpha, 0.01, 1);
  const b = clamp(p.beta, 0, 1);
  let level = ys[0];
  let trend = 0;
  const fitted = [ys[0]];
  for (let i = 1; i < ys.length; i++) {
    fitted.push(level + trend);
    const prevLevel = level;
    level = a * ys[i] + (1 - a) * (level + trend);
    trend = b * (level - prevLevel) + (1 - b) * trend;
  }
  return fitted;
}
function sesRun(p: Params, ctx: CurveContext) {
  const ts = ints(ctx);
  const clean = ts.map((t) => 100 + (t >= SES_SHIFT_AT ? p.shift : 0));
  const ys = ts.map((t, i) => clean[i] + p.noise * nz(NOISE.ses, t));
  return { ts, ys, fitted: holt(p, ys), cleanFit: holt(p, clean) };
}

// ── arima-forecast: AR(1) mean reversion (d = 0) vs random walk (d = 1) with normal intervals ──
const arimaRw = (p: Params) => p.d >= 0.5 || p.phi >= 0.999;
const arimaPoint = (p: Params, h: number) => (arimaRw(p) ? p.mu + p.lastGap : p.mu + Math.pow(Math.max(0, p.phi), Math.max(0, h)) * p.lastGap);
const arimaSd = (p: Params, h: number) => {
  const hh = Math.max(0, h);
  return arimaRw(p) ? p.sigma * Math.sqrt(hh) : p.sigma * Math.sqrt((1 - Math.pow(p.phi, 2 * hh)) / (1 - p.phi ** 2));
};
const arimaZ = (p: Params) => phiInv(0.5 + clamp(p.coverage, 1, 99.8) / 200);

// ── conformal-coverage: Gaussian ±zσ intervals vs split-conformal on contaminated-normal residuals ──
const mixAbsCdf = (p: Params, q: number) => {
  const e = clamp(p.contamination, 0, 99) / 100;
  const k = Math.max(1, p.tailScale);
  return (1 - e) * (2 * phi(q) - 1) + e * (2 * phi(q / k) - 1);
};
const mixSd = (p: Params) => {
  const e = clamp(p.contamination, 0, 99) / 100;
  return Math.sqrt(1 - e + e * Math.max(1, p.tailScale) ** 2);
};
function mixAbsQuantile(p: Params, level: number) {
  if (level >= 1) return Infinity;
  let lo = 0;
  let hi = 200;
  for (let i = 0; i < 80; i++) {
    const mid = (lo + hi) / 2;
    if (mixAbsCdf(p, mid) < level) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}
const gaussCoverage = (p: Params, nominal: number) => 100 * mixAbsCdf(p, phiInv(0.5 + clamp(nominal, 1, 99.9) / 200) * mixSd(p));
const conformalRank = (p: Params, nominal: number) => Math.ceil((Math.max(1, Math.round(p.calibN)) + 1) * (clamp(nominal, 1, 99.9) / 100));
const conformalCoverage = (p: Params, nominal: number) => 100 * Math.min(1, conformalRank(p, nominal) / (Math.max(1, Math.round(p.calibN)) + 1));

// ── pinball-quantile: expected pinball loss of a quantile forecast when demand ~ N(μ, σ²) ──
const pinball = (p: Params, q: number, tau: number) => {
  const s = Math.max(1e-6, p.sigma);
  const z = (q - p.mu) / s;
  return s * (pdf(z) + z * (phi(z) - tau));
};

// ── promo-regressor: weekly demand with promo weeks; univariate level vs dummy regression ──
function promoRun(p: Params, ctx: CurveContext) {
  const ts = ints(ctx);
  const every = Math.max(2, Math.round(p.promoEvery));
  const promo = ts.map((t) => (t % every === every - 1 ? 1 : 0));
  const ys = ts.map((t, i) => p.base * (1 + (p.promoLift / 100) * promo[i]) + p.noise * nz(NOISE.promo, t));
  const all = meanOf(ys);
  const on = ys.filter((_y, i) => promo[i]);
  const off = ys.filter((_y, i) => !promo[i]);
  const mOn = on.length ? meanOf(on) : all;
  const mOff = off.length ? meanOf(off) : all;
  const withReg = promo.map((x) => (x ? mOn : mOff));
  return { ts, ys, promo, all, mOn, mOff, withReg };
}

// ── fourier-harmonics: K harmonics approximating an annual peak season (rectangular pulse) ──
const FOURIER_P = 52;
const pulse = (p: Params, t: number) => p.amp * ((Math.abs(t - FOURIER_P / 2) < (clamp(p.duty, 0.01, 0.99) * FOURIER_P) / 2 ? 1 : 0) - clamp(p.duty, 0.01, 0.99));
const fourierApprox = (p: Params, t: number) => {
  const d = clamp(p.duty, 0.01, 0.99);
  let s = 0;
  for (let k = 1; k <= Math.round(p.K); k++) s += ((2 * p.amp * Math.sin(Math.PI * k * d)) / (Math.PI * k)) * Math.cos((2 * Math.PI * k * (t - FOURIER_P / 2)) / FOURIER_P);
  return s;
};
const fourierFrac = (p: Params) => {
  const d = clamp(p.duty, 0.01, 0.99);
  let s = 0;
  for (let k = 1; k <= Math.round(p.K); k++) s += (2 * Math.sin(Math.PI * k * d) ** 2) / (Math.PI ** 2 * k * k);
  return Math.min(1, s / (d * (1 - d)));
};

// ── tracking-signal: cumulative error / MAD under a persistent bias; expected and one realized path ──
const trackMad = (p: Params) => {
  const s = Math.max(1e-6, p.sigma);
  const b = p.bias;
  return s * Math.sqrt(2 / Math.PI) * Math.exp(-(b * b) / (2 * s * s)) + b * (1 - 2 * phi(-b / s));
};
function trackRealized(p: Params, ctx: CurveContext) {
  const ts = ints(ctx).filter((t) => t >= 1);
  let cum = 0;
  let absSum = 0;
  const out: Array<[number, number]> = [];
  ts.forEach((t, i) => {
    const e = p.bias + p.sigma * nz(NOISE.track, t);
    cum += e;
    absSum += Math.abs(e);
    out.push([t, cum / Math.max(1e-9, absSum / (i + 1))]);
  });
  return out;
}

// ── level-shift-window: structural break vs training window length (or a break dummy) ──
const shiftY = (p: Params, t: number) => 100 * (1 + (t >= p.breakWeek ? p.breakSize / 100 : 0)) + 3 * nz(NOISE.shift, t);
function shiftForecast(p: Params, ctx: CurveContext) {
  const ts = ints(ctx);
  const end = ts[ts.length - 1];
  const win = p.breakDummy >= 0.5 ? ts.filter((t) => t >= p.breakWeek) : ts.filter((t) => t > end - Math.max(1, Math.round(p.window)));
  return { fc: meanOf((win.length ? win : ts).map((t) => shiftY(p, t))), end };
}
const shiftLevel = (p: Params) => 100 * (1 + p.breakSize / 100);

// ── cusum-detector: one-sided CUSUM for an upward mean shift (σ units); Siegmund ARL₀ ──
function cusumRealized(p: Params, ctx: CurveContext) {
  let s = 0;
  return ints(ctx).map((t) => {
    s = Math.max(0, s + nz(NOISE.cusum, t) + (t >= p.changeAt ? p.shift : 0) - p.k);
    return [t, s] as [number, number];
  });
}
const siegmundArl0 = (p: Params) => {
  const b = p.h + 1.166;
  const k = p.k;
  return k < 1e-3 ? b * b : (Math.exp(2 * k * b) - 2 * k * b - 1) / (2 * k * k);
};

// ── censored-sales: sales = min(demand, stock) with demand ~ N(μ, (cv·μ)²) ──
const censorSd = (p: Params) => Math.max(1e-6, (p.mu * p.cv) / 100);
const lossFn = (z: number) => pdf(z) - z * (1 - phi(z));
const expectedSales = (p: Params, stock: number) => p.mu - censorSd(p) * lossFn((stock - p.mu) / censorSd(p));

export const CURVE_FORMULAS: Readonly<Record<CurveFormulaId, CurveFormula>> = {
  'exponential-decay': {
    params: { churn: 3, floor: 0, expansion: 0 },
    series: (p, ctx) => {
      const hasRevenue = ctx.sliderIds.includes('expansion') || p.expansion !== 0;
      return [
        { id: 'logo', label: hasRevenue ? 'Logo retention' : (ctx.yLabel || 'Logo retention'), points: curve(ctx, (t) => logo(p, t)), tone: 'accent' },
        ...(hasRevenue
          ? [{ id: 'revenue', label: 'Net revenue retention', points: curve(ctx, (t) => revenue(p, t)), tone: 'ok' as const, dashed: true }]
          : []),
      ];
    },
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

  'seasonal-anomaly-band': {
    params: { base: 100, weeklyAmp: 25, noise: 4, k: 3, incidentDay: 42, incidentSize: -30, seasonalBand: 1 },
    series: (p, ctx) => {
      const ds = ints(ctx);
      return [
        { id: 'observed', label: 'Observed daily volume', points: pointsAt(ds, (t) => sabObserved(p, t)), tone: 'accent' },
        { id: 'upper', label: 'Upper alert band', points: pointsAt(ds, (t) => sabCenter(p, t) + p.k * sabBandSd(p)), tone: 'muted', dashed: true },
        { id: 'lower', label: 'Lower alert band', points: pointsAt(ds, (t) => sabCenter(p, t) - p.k * sabBandSd(p)), tone: 'muted', dashed: true },
      ];
    },
    marker: (p) => ({ x: Math.round(p.incidentDay), label: 'incident' }),
    readouts: {
      falseAlarmsPer30d: (p) => (30 * [0, 1, 2, 3, 4, 5, 6].reduce((s, t) => s + sabBreach(p, t, 0), 0)) / 7,
      detectionPct: (p) => 100 * sabBreach(p, Math.round(p.incidentDay), (p.base * p.incidentSize) / 100),
      bandHalfWidthPct: (p) => (100 * p.k * sabBandSd(p)) / Math.max(1e-6, p.base),
      flaggedDays: (p, ctx) => ints(ctx).filter((t) => Math.abs(sabObserved(p, t) - sabCenter(p, t)) > p.k * sabBandSd(p)).length,
    },
  },
  'retention-tiering': {
    params: { ingest: 2, retention: 24, hotMonths: 3, coldCost: 0.2 },
    series: (p, ctx) => [
      { id: 'unbounded', label: 'Keep everything (no policy)', points: curve(ctx, (t) => p.ingest * Math.max(0, t)), tone: 'muted', dashed: true },
      { id: 'retained', label: 'Retained under policy', points: curve(ctx, (t) => stored(p, t)), tone: 'accent' },
      { id: 'hot', label: 'Hot tier', points: curve(ctx, (t) => hotStored(p, t)), tone: 'ok', dashed: true },
    ],
    marker: (p) => ({ x: p.retention, label: 'purge starts' }),
    readouts: {
      storedAtEnd: (p, ctx) => stored(p, ctx.xRange[1]),
      hotAtEnd: (p, ctx) => hotStored(p, ctx.xRange[1]),
      overRetention: (p, ctx) => p.ingest * Math.max(0, ctx.xRange[1] - p.retention),
      costIndex: (p, ctx) => {
        const all = p.ingest * ctx.xRange[1];
        const hot = hotStored(p, ctx.xRange[1]);
        return all > 0 ? (100 * (hot + p.coldCost * (stored(p, ctx.xRange[1]) - hot))) / all : 0;
      },
    },
  },
  'msprt-boundary': {
    params: { alpha: 5, effect: 0.02, tau: 0.05, lookN: 20 },
    series: (p, ctx) => [
      { id: 'msprt', label: 'Always-valid boundary (mSPRT)', points: curve(ctx, (n) => msprtBound(p, n)), tone: 'warn' },
      { id: 'fixed', label: 'Fixed-horizon critical z', points: curve(ctx, () => fixedZ(p)), tone: 'muted', dashed: true },
      { id: 'z', label: 'Expected z-statistic', points: curve(ctx, (n) => zPath(p, n)), tone: 'accent' },
    ],
    marker: (p) => ({ x: p.lookN, label: 'current look' }),
    readouts: {
      boundaryAtLook: (p) => msprtBound(p, p.lookN),
      fixedZ: (p) => fixedZ(p),
      zAtLook: (p) => zPath(p, p.lookN),
      stopN: (p, ctx) => {
        for (const n of linspace(Math.max(ctx.xRange[0], 0.01), ctx.xRange[1], 801)) if (zPath(p, n) >= msprtBound(p, n)) return n;
        return Infinity;
      },
      fixedN: (p) => (2 * (fixedZ(p) + phiInv(0.8)) ** 2) / Math.max(1e-9, p.effect ** 2) / 1000,
    },
  },
  'novelty-decay': {
    params: { trueLift: 1, novelty: 4, decayDays: 5, stopDay: 7 },
    series: (p, ctx) => [
      { id: 'daily', label: 'Daily measured lift', points: curve(ctx, (t) => noveltyLift(p, t)), tone: 'accent' },
      { id: 'cumulative', label: 'Cumulative lift (what the test reports)', points: curve(ctx, (t) => noveltyCum(p, t)), tone: 'warn', dashed: true },
      { id: 'steady', label: 'Long-run lift', points: curve(ctx, () => p.trueLift), tone: 'muted', dashed: true },
    ],
    marker: (p) => ({ x: p.stopDay, label: 'test stopped' }),
    readouts: {
      reportedAtStop: (p) => noveltyCum(p, p.stopDay),
      biasAtStop: (p) => noveltyCum(p, p.stopDay) - p.trueLift,
      dailyAtStop: (p) => noveltyLift(p, p.stopDay),
      steadyState: (p) => p.trueLift,
      daysToFade: (p) => (Math.abs(p.novelty) <= 0.1 ? 0 : Math.max(0, p.decayDays * Math.log(Math.abs(p.novelty) / 0.1))),
    },
  },
  'bandit-regret': {
    params: { baseRate: 5, lift: 10, testN: 40, epsilon: 10 },
    series: (p, ctx) => [
      { id: 'ab', label: 'Fixed 50/50 A/B, then ship', points: curve(ctx, (n) => regretAb(p, n)), tone: 'warn', dashed: true },
      { id: 'eps', label: 'ε-greedy', points: curve(ctx, (n) => regretEps(p, n)), tone: 'bad', dashed: true },
      { id: 'ts', label: 'Thompson / UCB (Lai–Robbins rate)', points: curve(ctx, (n) => regretTs(p, n)), tone: 'accent' },
    ],
    marker: (p) => ({ x: p.testN, label: 'A/B ends' }),
    readouts: {
      abRegret: (p, ctx) => regretAb(p, ctx.xRange[1]),
      epsRegret: (p, ctx) => regretEps(p, ctx.xRange[1]),
      tsRegret: (p, ctx) => regretTs(p, ctx.xRange[1]),
      absoluteGap: (p) => 100 * banditArms(p).gap,
    },
  },
  'did-parallel-trends': {
    params: { effect: 5, trendGap: 0, launchWeek: 12 },
    series: (p, ctx) => {
      const ws = ints(ctx);
      const { gapPre } = didEstimate(p, ctx);
      return [
        { id: 'treated', label: 'Treated group', points: pointsAt(ws, (t) => didTreated(p, t)), tone: 'accent' },
        { id: 'control', label: 'Control group', points: pointsAt(ws, (t) => didControl(p, t)), tone: 'muted' },
        { id: 'assumed', label: 'Counterfactual assumed by DiD', points: pointsAt(ws, (t) => didControl(p, t) + gapPre), tone: 'warn', dashed: true },
      ];
    },
    marker: (p) => ({ x: p.launchWeek, label: 'launch' }),
    readouts: {
      didEstimate: (p, ctx) => didEstimate(p, ctx).est,
      trueEffect: (p) => p.effect,
      bias: (p, ctx) => didEstimate(p, ctx).est - p.effect,
      preTrendGap: (p) => p.trendGap,
    },
  },
  'rdd-bandwidth': {
    params: { jump: 5, curvature: 0.004, bandwidth: 20, noise: 10, density: 20 },
    series: (p, ctx) => [
      { id: 'outcome', label: 'Outcome vs running variable', points: xs(ctx).concat([-1e-9, 0]).sort((a, b) => a - b).map((u) => [u, rddOutcome(p, u)] as [number, number]), tone: 'accent' },
      { id: 'untreated', label: 'Untreated trend (extrapolated)', points: curve(ctx, (u) => 50 + 0.3 * u), tone: 'muted', dashed: true },
    ],
    marker: (p) => ({ x: p.bandwidth, label: 'bandwidth h' }),
    readouts: {
      estimate: (p) => p.jump + rddBias(p),
      bias: (p) => rddBias(p),
      se: (p) => rddSe(p),
      rmse: (p) => Math.sqrt(rddBias(p) ** 2 + rddSe(p) ** 2),
      diffInMeans: (p) => p.jump + 0.3 * p.bandwidth + (p.curvature * p.bandwidth ** 2) / 3,
    },
  },
  'synthetic-control-fit': {
    params: { effect: -8, donorFit: 0.9, launchWeek: 26, drift: 0.4 },
    series: (p, ctx) => {
      const ws = ints(ctx);
      return [
        { id: 'treated', label: 'Treated unit (actual)', points: pointsAt(ws, (t) => scActual(p, t)), tone: 'accent' },
        { id: 'synthetic', label: 'Synthetic control', points: pointsAt(ws, (t) => scSynthetic(p, t)), tone: 'warn', dashed: true },
      ];
    },
    marker: (p) => ({ x: p.launchWeek, label: 'intervention' }),
    readouts: {
      preRmspe: (p, ctx) => scStats(p, ctx).pre,
      estimatedEffect: (p, ctx) => scStats(p, ctx).est,
      trueEffect: (p) => p.effect,
      rmspeRatio: (p, ctx) => {
        const s = scStats(p, ctx);
        return s.pre <= 1e-9 ? Infinity : s.post / s.pre;
      },
    },
  },
  'regression-to-mean': {
    params: { reliability: 0.5, selectZ: -2, effect: 0 },
    series: (p, ctx) => [
      { id: 'identity', label: 'No regression (retest = first test)', points: curve(ctx, (x) => x), tone: 'muted', dashed: true },
      { id: 'retest', label: 'Expected retest score', points: curve(ctx, (x) => clamp(p.reliability, 0, 1) * x + p.effect), tone: 'accent' },
    ],
    marker: (p) => ({ x: p.selectZ, label: 'selection cutoff' }),
    readouts: {
      groupMeanAtSelection: (p) => tailMean(p.selectZ),
      groupMeanAtRetest: (p) => clamp(p.reliability, 0, 1) * tailMean(p.selectZ) + p.effect,
      apparentChange: (p) => (clamp(p.reliability, 0, 1) - 1) * tailMean(p.selectZ) + p.effect,
      phantomChange: (p) => (clamp(p.reliability, 0, 1) - 1) * tailMean(p.selectZ),
      trueEffect: (p) => p.effect,
    },
  },
  'stl-decomposition': {
    params: { trend: 0.5, seasonalAmp: 20, noise: 5, multiplicative: 0 },
    series: (p, ctx) => {
      const ws = ints(ctx);
      return [
        { id: 'observed', label: 'Observed', points: pointsAt(ws, (t) => decTrend(p, t) + decSeasonal(p, t) + decNoise(p, t)), tone: 'accent' },
        { id: 'trend', label: 'Trend component', points: pointsAt(ws, (t) => decTrend(p, t)), tone: 'warn', dashed: true },
        { id: 'adjusted', label: 'Seasonally adjusted', points: pointsAt(ws, (t) => decTrend(p, t) + decNoise(p, t)), tone: 'ok', dashed: true },
      ];
    },
    readouts: {
      seasonalStrength: (p, ctx) => decStrength(p, ctx).fs,
      trendStrength: (p, ctx) => decStrength(p, ctx).ft,
      seasonalSwingAtEnd: (p, ctx) => 2 * Math.abs(p.seasonalAmp) * (p.multiplicative >= 0.5 ? decTrend(p, ctx.xRange[1]) / 100 : 1),
      residualSd: (p, ctx) => Math.sqrt(varOf(ints(ctx).map((t) => decNoise(p, t)))),
    },
  },
  'ar-unit-root': {
    params: { phi: 0.98, drift: 0.2, differences: 0, sigma: 1 },
    series: (p, ctx) => {
      const { ts, shown } = arSeries(p, ctx);
      const roll = shown.map((_v, i) => meanOf(shown.slice(Math.max(0, i - 11), i + 1)));
      return [
        { id: 'series', label: p.differences >= 0.5 ? `Series after ${Math.round(p.differences)}× differencing` : 'Series (levels)', points: ts.map((t, i) => [t, shown[i]] as [number, number]), tone: 'accent' },
        { id: 'rolling', label: '12-period rolling mean', points: ts.map((t, i) => [t, roll[i]] as [number, number]), tone: 'warn', dashed: true },
      ];
    },
    readouts: {
      lag1Acf: (p, ctx) => lag1Acf(arSeries(p, ctx).valid),
      varianceRatio: (p, ctx) => {
        const v = arSeries(p, ctx).valid;
        const half = Math.floor(v.length / 2);
        const a = varOf(v.slice(0, half));
        return a <= 1e-12 ? 1 : varOf(v.slice(half)) / a;
      },
      meanDriftRatio: (p, ctx) => {
        const v = arSeries(p, ctx).valid;
        const half = Math.floor(v.length / 2);
        const sd = Math.sqrt(varOf(v));
        return sd <= 1e-12 ? 0 : Math.abs(meanOf(v.slice(half)) - meanOf(v.slice(0, half))) / sd;
      },
      shockHalfLife: (p) => (p.phi >= 0.999 ? Infinity : p.phi <= 0 ? 0 : Math.log(0.5) / Math.log(p.phi)),
    },
  },
  'baseline-forecasts': {
    params: { seasonalAmp: 20, trend: 0.3, noise: 5, horizon: 13 },
    series: (p, ctx) => {
      const b = baselines(p, ctx);
      const ws = ints(ctx);
      return [
        { id: 'actual', label: 'Actual', points: pointsAt(ws, (t) => b.y.get(t)!), tone: 'accent' },
        { id: 'snaive', label: 'Seasonal naive forecast', points: pointsAt(ws, b.fc.snaive), tone: 'ok', dashed: true },
        { id: 'naive', label: 'Naive (last value) forecast', points: pointsAt(ws, b.fc.naive), tone: 'warn', dashed: true },
      ];
    },
    marker: (p, ctx) => ({ x: ctx.xRange[1] - Math.max(1, Math.round(p.horizon)), label: 'forecast origin' }),
    readouts: {
      maeNaive: (p, ctx) => {
        const b = baselines(p, ctx);
        return b.mae(b.fc.naive);
      },
      maeSeasonalNaive: (p, ctx) => {
        const b = baselines(p, ctx);
        return b.mae(b.fc.snaive);
      },
      maeMean: (p, ctx) => {
        const b = baselines(p, ctx);
        return b.mae(b.fc.mean);
      },
      maeDrift: (p, ctx) => {
        const b = baselines(p, ctx);
        return b.mae(b.fc.drift);
      },
      maseSeasonalNaive: (p, ctx) => {
        const b = baselines(p, ctx);
        const err = b.mae(b.fc.snaive);
        if (b.scale > 1e-12) return err / b.scale;
        return err <= 1e-12 ? 0 : Infinity;
      },
    },
  },
  'ses-holt': {
    params: { alpha: 0.3, beta: 0, noise: 3, shift: 15 },
    series: (p, ctx) => {
      const r = sesRun(p, ctx);
      return [
        { id: 'actual', label: 'Actual', points: r.ts.map((t, i) => [t, r.ys[i]] as [number, number]), tone: 'muted' },
        { id: 'fitted', label: 'One-step-ahead forecast', points: r.ts.map((t, i) => [t, r.fitted[i]] as [number, number]), tone: 'accent' },
      ];
    },
    marker: () => ({ x: SES_SHIFT_AT, label: 'level shift' }),
    readouts: {
      maeBeforeShift: (p, ctx) => {
        const r = sesRun(p, ctx);
        const idx = r.ts.map((t, i) => [t, i]).filter(([t]) => t >= 1 && t < SES_SHIFT_AT).map(([, i]) => i);
        return meanOf(idx.map((i) => Math.abs(r.ys[i] - r.fitted[i])));
      },
      maeAfterShift: (p, ctx) => {
        const r = sesRun(p, ctx);
        const idx = r.ts.map((t, i) => [t, i]).filter(([t]) => t >= SES_SHIFT_AT).map(([, i]) => i);
        return meanOf(idx.map((i) => Math.abs(r.ys[i] - r.fitted[i])));
      },
      periodsToAdapt: (p, ctx) => {
        const r = sesRun(p, ctx);
        if (Math.abs(p.shift) < 1e-9) return 0;
        const target = 100 + p.shift;
        for (let i = 0; i < r.ts.length; i++) {
          if (r.ts[i] < SES_SHIFT_AT) continue;
          if (r.ts.slice(i).every((_t, j) => Math.abs(r.cleanFit[i + j] - target) <= 0.1 * Math.abs(p.shift))) return r.ts[i] - SES_SHIFT_AT;
        }
        return Infinity;
      },
      averageAge: (p) => 1 / clamp(p.alpha, 0.01, 1),
    },
  },
  'arima-forecast': {
    params: { mu: 100, phi: 0.7, d: 0, sigma: 5, lastGap: 20, coverage: 95, horizon: 6 },
    series: (p, ctx) => [
      { id: 'upper', label: 'Upper bound', points: curve(ctx, (h) => arimaPoint(p, h) + arimaZ(p) * arimaSd(p, h)), tone: 'muted', dashed: true },
      { id: 'point', label: 'Point forecast', points: curve(ctx, (h) => arimaPoint(p, h)), tone: 'accent' },
      { id: 'lower', label: 'Lower bound', points: curve(ctx, (h) => arimaPoint(p, h) - arimaZ(p) * arimaSd(p, h)), tone: 'muted', dashed: true },
      { id: 'mean', label: 'Long-run mean', points: curve(ctx, () => p.mu), tone: 'ok', dashed: true },
    ],
    marker: (p) => ({ x: p.horizon, label: `h = ${Math.round(p.horizon)}` }),
    readouts: {
      pointAtH: (p) => arimaPoint(p, p.horizon),
      widthAtH: (p) => 2 * arimaZ(p) * arimaSd(p, p.horizon),
      longRunWidth: (p) => (arimaRw(p) ? Infinity : (2 * arimaZ(p) * p.sigma) / Math.sqrt(1 - p.phi ** 2)),
      shockHalfLife: (p) => (arimaRw(p) ? Infinity : p.phi <= 0 ? 0 : Math.log(0.5) / Math.log(p.phi)),
    },
  },
  'conformal-coverage': {
    params: { contamination: 10, tailScale: 4, calibN: 200, nominal: 90 },
    series: (p, ctx) => [
      { id: 'ideal', label: 'Nominal = actual', points: curve(ctx, (q) => q), tone: 'muted', dashed: true },
      { id: 'gauss', label: 'Gaussian ±zσ interval', points: curve(ctx, (q) => gaussCoverage(p, q)), tone: 'warn' },
      { id: 'conformal', label: 'Split-conformal interval', points: curve(ctx, (q) => conformalCoverage(p, q)), tone: 'accent' },
    ],
    marker: (p) => ({ x: p.nominal, label: 'target' }),
    readouts: {
      gaussianCoverage: (p) => gaussCoverage(p, p.nominal),
      conformalCoverage: (p) => conformalCoverage(p, p.nominal),
      gaussianWidth: (p) => 2 * phiInv(0.5 + clamp(p.nominal, 1, 99.9) / 200) * mixSd(p),
      conformalWidth: (p) => 2 * mixAbsQuantile(p, conformalRank(p, p.nominal) / Math.max(1, Math.round(p.calibN))),
    },
  },
  'pinball-quantile': {
    params: { mu: 100, sigma: 20, tau: 0.9, forecast: 100 },
    series: (p, ctx) => [
      { id: 'tau', label: 'Expected pinball loss at τ', points: curve(ctx, (q) => pinball(p, q, clamp(p.tau, 0.01, 0.99))), tone: 'accent' },
      { id: 'median', label: 'Expected loss at τ = 0.5 (half the MAE)', points: curve(ctx, (q) => pinball(p, q, 0.5)), tone: 'muted', dashed: true },
    ],
    marker: (p) => ({ x: p.forecast, label: 'your forecast' }),
    readouts: {
      optimalForecast: (p) => p.mu + p.sigma * phiInv(clamp(p.tau, 0.01, 0.99)),
      lossAtForecast: (p) => pinball(p, p.forecast, clamp(p.tau, 0.01, 0.99)),
      lossAtOptimal: (p) => pinball(p, p.mu + p.sigma * phiInv(clamp(p.tau, 0.01, 0.99)), clamp(p.tau, 0.01, 0.99)),
      lossAtMedian: (p) => pinball(p, p.mu, clamp(p.tau, 0.01, 0.99)),
      serviceLevel: (p) => 100 * phi((p.forecast - p.mu) / Math.max(1e-6, p.sigma)),
    },
  },
  'promo-regressor': {
    params: { base: 100, promoLift: 40, promoEvery: 6, noise: 5 },
    series: (p, ctx) => {
      const r = promoRun(p, ctx);
      return [
        { id: 'actual', label: 'Actual units', points: r.ts.map((t, i) => [t, r.ys[i]] as [number, number]), tone: 'accent' },
        { id: 'univariate', label: 'Univariate level (no promo regressor)', points: r.ts.map((t) => [t, r.all] as [number, number]), tone: 'warn', dashed: true },
        { id: 'regression', label: 'With promo regressor', points: r.ts.map((t, i) => [t, r.withReg[i]] as [number, number]), tone: 'ok', dashed: true },
      ];
    },
    readouts: {
      maeWithout: (p, ctx) => {
        const r = promoRun(p, ctx);
        return maeOf(r.ys, r.ys.map(() => r.all));
      },
      maeWith: (p, ctx) => {
        const r = promoRun(p, ctx);
        return maeOf(r.ys, r.withReg);
      },
      baselineInflation: (p, ctx) => {
        const r = promoRun(p, ctx);
        return r.mOff > 0 ? (100 * (r.all - r.mOff)) / r.mOff : 0;
      },
      promoWeekMiss: (p, ctx) => {
        const r = promoRun(p, ctx);
        return r.mOn > 0 ? (100 * (r.mOn - r.all)) / r.mOn : 0;
      },
    },
  },
  'fourier-harmonics': {
    params: { K: 2, duty: 0.25, amp: 50 },
    series: (p, ctx) => {
      const grid = linspace(ctx.xRange[0], ctx.xRange[1], 209);
      return [
        { id: 'true', label: 'True seasonal pattern', points: pointsAt(grid, (t) => pulse(p, t)), tone: 'muted', dashed: true },
        { id: 'fourier', label: `Fourier fit (K = ${Math.round(p.K)})`, points: pointsAt(grid, (t) => fourierApprox(p, t)), tone: 'accent' },
      ];
    },
    readouts: {
      varianceExplained: (p) => 100 * fourierFrac(p),
      regressors: (p) => 2 * Math.round(p.K),
      residualRmse: (p) => {
        const d = clamp(p.duty, 0.01, 0.99);
        return Math.abs(p.amp) * Math.sqrt(d * (1 - d) * (1 - fourierFrac(p)));
      },
      dummyRegressors: () => FOURIER_P - 1,
    },
  },
  'tracking-signal': {
    params: { bias: 5, sigma: 15, limit: 4 },
    series: (p, ctx) => [
      { id: 'realized', label: 'Tracking signal (one realized run)', points: trackRealized(p, ctx), tone: 'accent' },
      { id: 'expected', label: 'Expected tracking signal', points: curve(ctx, (t) => (Math.max(0, t) * p.bias) / Math.max(1e-9, trackMad(p))), tone: 'ok', dashed: true },
      { id: 'upper', label: '+ control limit', points: curve(ctx, () => p.limit), tone: 'muted', dashed: true },
      { id: 'lower', label: '− control limit', points: curve(ctx, () => -p.limit), tone: 'muted', dashed: true },
    ],
    readouts: {
      periodsToTrip: (p) => (Math.abs(p.bias) < 1e-9 ? Infinity : Math.ceil((p.limit * trackMad(p)) / Math.abs(p.bias))),
      tsAtEnd: (p, ctx) => (ctx.xRange[1] * p.bias) / Math.max(1e-9, trackMad(p)),
      mad: (p) => trackMad(p),
      realizedTrip: (p, ctx) => trackRealized(p, ctx).find(([, ts]) => Math.abs(ts) > p.limit)?.[0] ?? Infinity,
    },
  },
  'level-shift-window': {
    params: { breakSize: -30, breakWeek: 60, window: 104, breakDummy: 0 },
    series: (p, ctx) => [
      { id: 'actual', label: 'Actual', points: pointsAt(ints(ctx), (t) => shiftY(p, t)), tone: 'accent' },
      { id: 'forecast', label: p.breakDummy >= 0.5 ? 'Forecast level (break dummy)' : 'Forecast level (training-window mean)', points: curve(ctx, () => shiftForecast(p, ctx).fc), tone: 'warn', dashed: true },
    ],
    marker: (p) => ({ x: p.breakWeek, label: 'break' }),
    readouts: {
      forecastErrorPct: (p, ctx) => (100 * (shiftForecast(p, ctx).fc - shiftLevel(p))) / Math.max(1e-6, shiftLevel(p)),
      postBreakWeeks: (p, ctx) => Math.max(0, Math.floor(ctx.xRange[1]) - Math.ceil(p.breakWeek) + 1),
      staleShare: (p, ctx) => {
        if (p.breakDummy >= 0.5) return 0;
        const w = Math.max(1, Math.round(p.window));
        const post = Math.max(0, Math.floor(ctx.xRange[1]) - Math.ceil(p.breakWeek) + 1);
        return (100 * Math.max(0, w - post)) / w;
      },
    },
  },
  'cusum-detector': {
    params: { shift: 1, k: 0.5, h: 5, changeAt: 50 },
    series: (p, ctx) => [
      { id: 'realized', label: 'CUSUM statistic (one realized run)', points: cusumRealized(p, ctx), tone: 'accent' },
      { id: 'expected', label: 'Expected CUSUM after the change', points: curve(ctx, (t) => (t >= p.changeAt ? Math.max(0, (p.shift - p.k) * (t - p.changeAt)) : 0)), tone: 'ok', dashed: true },
      { id: 'threshold', label: 'Decision threshold h', points: curve(ctx, () => p.h), tone: 'muted', dashed: true },
    ],
    marker: (p) => ({ x: p.changeAt, label: 'true change' }),
    readouts: {
      detectionDelay: (p) => (p.shift > p.k ? p.h / (p.shift - p.k) : Infinity),
      arl0: (p) => siegmundArl0(p),
      realizedAlarm: (p, ctx) => cusumRealized(p, ctx).find(([, s]) => s >= p.h)?.[0] ?? Infinity,
    },
  },
  'censored-sales': {
    params: { mu: 100, cv: 30, stock: 110 },
    series: (p, ctx) => [
      { id: 'demand', label: 'True mean demand', points: curve(ctx, () => p.mu), tone: 'muted', dashed: true },
      { id: 'sales', label: 'Expected recorded sales', points: curve(ctx, (s) => expectedSales(p, s)), tone: 'accent' },
    ],
    marker: (p) => ({ x: p.stock, label: 'stock on hand' }),
    readouts: {
      expectedSales: (p) => expectedSales(p, p.stock),
      censoringBias: (p) => (100 * (p.mu - expectedSales(p, p.stock))) / Math.max(1e-6, p.mu),
      stockoutRate: (p) => 100 * (1 - phi((p.stock - p.mu) / censorSd(p))),
      lostSales: (p) => p.mu - expectedSales(p, p.stock),
    },
  },
  'double-descent': {
    params: { noise: 0.05, samples: 1000, threshold: 10 },
    series: (p, ctx) => [
      { id: 'test', label: 'Test error', points: curve(ctx, (c) => ddTestErr(p, c)), tone: 'accent' },
      { id: 'train', label: 'Train error', points: curve(ctx, (c) => ddTrainErr(p, c)), tone: 'muted', dashed: true },
    ],
    marker: (p) => ({ x: p.threshold, label: 'interpolation threshold' }),
    readouts: {
      classicalMin: (p) => {
        let best = Infinity;
        for (const x of linspace(0, Math.max(1, p.threshold - 1), 101)) best = Math.min(best, ddTestErr(p, x));
        return best;
      },
      peakError: (p) => ddTestErr(p, p.threshold),
      overparamError: (p, ctx) => ddTestErr(p, ctx.xRange[1]),
    },
  },
};

function ddTestErr(p: Params, c: number): number {
  const nScale = Math.sqrt(1000 / Math.max(100, p.samples));
  const thr = p.threshold;
  const bias = 0.75 * Math.exp(-0.38 * c);
  const peak = (0.25 + 2.2 * p.noise) * nScale * Math.exp(-Math.pow((c - thr) / 1.5, 2));
  const varianceFloor = ((0.04 + 0.35 * p.noise) * (1 - Math.exp(-0.25 * c))) / (1 + Math.max(0, c - thr) * 0.14);
  return p.noise + bias + peak + varianceFloor;
}

function ddTrainErr(p: Params, c: number): number {
  const thr = p.threshold;
  if (c >= thr) return 0;
  return Math.max(0, 0.72 * Math.exp(-0.32 * c) * (1 - c / thr));
}

/** Resolve slider values over formula defaults. */
export function resolveParams(formula: CurveFormula, values: Readonly<Params>): Params {
  return { ...formula.params, ...values };
}
