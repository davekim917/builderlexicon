// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { TERMS } from '../src/data/terms';
import type { DemoConfig } from '../src/data/types';
import { ARCHETYPE_FIXTURES, DemoRenderer } from '../src/components/demos';
import { STAT_CALCULATORS, peekingFpr, falsePositiveRisk } from '../src/components/demos/engines/calculators';
import { CURVE_FORMULAS } from '../src/components/demos/engines/curves';
import { crps, driftStat, psi, transform } from '../src/components/demos/engines/drift';
import { cohensKappa } from '../src/components/demos/archetypes/EvalRubricGrader';
import { rankCandidates } from '../src/components/demos/archetypes/VectorRetrievalLab';
import { rollup } from '../src/components/demos/archetypes/TreeHierarchySplit';
import { weightedFit } from '../src/components/demos/archetypes/ArchitectureTradeoffDial';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

/** Fire a React-visible change on a native range input or select. */
function setValue(el: HTMLInputElement | HTMLSelectElement, value: string) {
  const proto = el instanceof HTMLSelectElement ? HTMLSelectElement.prototype : HTMLInputElement.prototype;
  Object.getOwnPropertyDescriptor(proto, 'value')!.set!.call(el, value);
  el.dispatchEvent(new Event('input', { bubbles: true }));
  el.dispatchEvent(new Event('change', { bubbles: true }));
}

async function mount(config: DemoConfig) {
  const host = document.createElement('div');
  document.body.appendChild(host);
  const root: Root = createRoot(host);
  await act(async () => root.render(<DemoRenderer config={config} />));
  return {
    host,
    body: () => host.querySelector('.well-body')!.textContent ?? '',
    controls: () => Array.from(host.querySelectorAll<HTMLElement>('.well-body input[type=range], .well-body button, .well-body select')),
    async cleanup() {
      await act(async () => root.unmount());
      host.remove();
    },
  };
}

/** Drive controls one by one until the rendered output changes; returns the control that changed it. */
async function interact(m: Awaited<ReturnType<typeof mount>>) {
  const before = m.body();
  for (const el of m.controls()) {
    await act(async () => {
      if (el instanceof HTMLInputElement) setValue(el, el.value === el.max ? el.min : el.max);
      else if (el instanceof HTMLSelectElement) setValue(el, el.options[el.options.length - 1].value);
      else if (el.getAttribute('aria-checked') !== 'true' && !(el as HTMLButtonElement).disabled) el.click();
    });
    if (m.body() !== before) return el;
  }
  return null;
}

async function expectInteractiveWithReset(config: DemoConfig) {
  const m = await mount(config);
  const initial = m.body();
  // Instrument-panel shell: recessed well, Reset in the well header, caption, live summary.
  expect(m.host.querySelector('.instrument-well .well-head .well-reset')?.textContent).toMatch(/Reset/);
  expect(m.host.querySelector('.demo-caption')?.textContent).toMatch(/^What you’re seeing: .{20,}/);
  const summary = m.host.querySelector('.demo-summary');
  expect(summary?.getAttribute('aria-live')).toBe('polite');
  expect(summary?.textContent?.trim().length).toBeGreaterThan(20);
  expect(m.host.querySelectorAll('.readout-value.tabular.mono').length).toBeGreaterThan(0);
  expect(m.controls().length).toBeGreaterThan(0);
  expect(initial).not.toMatch(/NaN|undefined|Infinity/);

  const changed = await interact(m);
  expect(changed, 'no control changed the rendered output').not.toBeNull();
  expect(m.body()).not.toMatch(/NaN|undefined/);
  await act(async () => (m.host.querySelector('.well-reset') as HTMLButtonElement).click());
  expect(m.body()).toBe(initial);
  await m.cleanup();
}

describe('14/14 archetypes mount, respond to interaction and reset (spec §3 fixtures)', () => {
  it.each(Object.entries(ARCHETYPE_FIXTURES).map(([id, f]) => [id, f.config] as const))('%s', async (_id, config) => {
    await expectInteractiveWithReset(config);
  });
});

describe('every live term’s demo is genuinely interactive', () => {
  it.each(TERMS.map((t) => [t.slug, t.demoConfig] as const))('%s', async (_slug, config) => {
    await expectInteractiveWithReset(config);
  });
});

describe('demo engines compute the right numbers', () => {
  it('CUPED keeps (1 − ρ²) of the variance', () => {
    const c = STAT_CALCULATORS['cuped-variance'];
    const on = c.compute({ ...c.params, rho: 0.65, baselineN: 20000 }, { enableCuped: true });
    expect(on.readouts.map((r) => r.value)).toEqual(['42%', '11,550', '1.73×']);
    expect(on.pass).toBe(true);
    expect(c.compute({ ...c.params, rho: 0.65 }, { enableCuped: false }).pass).toBe(false);
  });

  it('SRM: a 50.6% split on 20k users is fine, 52% is an alarm', () => {
    const c = STAT_CALCULATORS['srm-chi-square'];
    expect(c.compute({ ...c.params, treatmentShare: 50.6 }, {}).pass).toBe(true); // χ² = 2.88, p ≈ 0.09
    const bad = c.compute({ ...c.params, treatmentShare: 52 }, {});
    expect(bad.pass).toBe(false);
    expect(bad.readouts[1].value).toBe('32.00');
  });

  it('peeking inflates the false-positive rate; alpha splitting restores it', () => {
    expect(peekingFpr(1, 5, false)).toBeGreaterThan(4);
    expect(peekingFpr(1, 5, false)).toBeLessThan(6);
    expect(peekingFpr(10, 5, false)).toBeGreaterThan(15);
    expect(peekingFpr(10, 5, true)).toBeLessThanOrEqual(5);
  });

  it('Simpson’s paradox: B wins both segments yet loses blended at an 85% mobile mix', () => {
    const c = STAT_CALCULATORS['simpsons-paradox'];
    const r = c.compute({ ...c.params, bMobileShare: 85 }, { stratify: false });
    expect([r.readouts[0].value, r.readouts[1].value, r.pass]).toEqual(['8.6%', '5.2%', false]);
    expect(c.compute({ ...c.params, bMobileShare: 85 }, { stratify: true }).pass).toBe(true);
  });

  it('multiple testing: 20 metrics at α = 5% give a 64% family-wise error; Bonferroni restores ≤ 5%', () => {
    const c = STAT_CALCULATORS['multiple-testing-fwer'];
    expect(c.compute({ tests: 20, alpha: 5 }, { correction: false }).readouts[1].value).toBe('64.2%');
    expect(c.compute({ tests: 20, alpha: 5 }, { correction: true }).pass).toBe(true);
  });

  it('curves: interval coverage, adstock carryover and logo vs. revenue retention', () => {
    const fan = CURVE_FORMULAS['forecast-fan-interval'];
    const ctx = { xRange: [0, 12] as [number, number], sliderIds: [] };
    expect(fan.readouts.stockoutAtUpper({ ...fan.params, coverage: 80 }, ctx)).toBe(10);
    expect(fan.readouts.widthAtH({ ...fan.params, horizon: 12 }, ctx)).toBeGreaterThan(fan.readouts.widthAtH({ ...fan.params, horizon: 1 }, ctx));
    const ad = CURVE_FORMULAS['adstock-hill'];
    expect(ad.readouts.carryoverWeeks({ ...ad.params, decay: 0.5 }, ctx)).toBeCloseTo(3.32, 2);
    expect(ad.readouts.mroas({ ...ad.params, evalSpend: 190 }, ctx)).toBeLessThan(ad.readouts.mroas({ ...ad.params, evalSpend: 20 }, ctx));
    const ex = CURVE_FORMULAS['exponential-decay'];
    const p = { ...ex.params, churn: 2, expansion: 2 };
    expect(ex.readouts.logoAt12(p, ctx)).toBeCloseTo(78.47, 1);
    expect(ex.readouts.revenueAt12(p, ctx)).toBeCloseTo(99.5, 0);
    const roc = CURVE_FORMULAS['roc-pr-threshold'];
    const best = roc.readouts.bestThreshold(roc.params, { xRange: [0.05, 0.95], sliderIds: [] });
    expect(best).not.toBeCloseTo(0.5, 1);
    expect(roc.readouts.netValue({ ...roc.params, threshold: best }, ctx)).toBeGreaterThan(roc.readouts.netValue({ ...roc.params, threshold: 0.5 }, ctx));
  });

  it('curves: watermark completeness (log-normal lateness) and queue saturation latency', () => {
    const ctx = { xRange: [0, 60] as [number, number], sliderIds: [] };
    const late = CURVE_FORMULAS['lateness-cdf'];
    const lp = { medianLag: 2, spread: 1, watermark: 2 };
    expect(late.readouts.completeness(lp, ctx)).toBeCloseTo(50, 6);
    expect(late.readouts.droppedPct({ ...lp, watermark: 0 }, ctx)).toBe(100);
    expect(late.readouts.delayFor95(lp, ctx)).toBeCloseTo(2 * Math.exp(1.6449), 1);
    const q = CURVE_FORMULAS['queue-saturation'];
    const qp = { capacity: 50, serviceMs: 20, inputRate: 40, sloMs: 200 };
    expect(q.readouts.utilization(qp, ctx)).toBeCloseTo(80, 6);
    expect(q.readouts.latencyAtRate(qp, ctx)).toBeCloseTo(100, 6);
    expect(q.readouts.maxRateAtSlo(qp, ctx)).toBeCloseTo(45, 6);
    expect(q.readouts.latencyAtRate({ ...qp, inputRate: 60 }, ctx)).toBe(Infinity);
    expect(q.readouts.backlogGrowth({ ...qp, inputRate: 60 }, ctx)).toBe(10);
  });

  // Batch 3 engines: expected values are closed forms computed by hand, not by the engine under test.
  const at = (id: keyof typeof CURVE_FORMULAS, p: Record<string, number>, xRange: [number, number], readout: string) => {
    const f = CURVE_FORMULAS[id];
    return f.readouts[readout]({ ...f.params, ...p }, { xRange, sliderIds: [] });
  };

  it('curves (experimentation): mSPRT boundary, novelty bias, DiD pre-trend bias, RDD bias/SE, regression to the mean', () => {
    // mSPRT, τ = 0.05, n = 20k/arm → r = 25: √(26/25 · (2 ln 20 + ln 26)) = 3.1015; fixed-horizon z = 1.96.
    expect(at('msprt-boundary', { alpha: 5, tau: 0.05, lookN: 20 }, [1, 100], 'boundaryAtLook')).toBeCloseTo(3.1015, 3);
    expect(at('msprt-boundary', { alpha: 5 }, [1, 100], 'fixedZ')).toBeCloseTo(1.96, 2);
    // Novelty 4 pp decaying with τ = 5 days, stopped at day 7: 1 + 4·5/7·(1 − e^−1.4) = 3.153.
    expect(at('novelty-decay', { trueLift: 1, novelty: 4, decayDays: 5, stopDay: 7 }, [0, 42], 'reportedAtStop')).toBeCloseTo(3.153, 3);
    // Parallel trends hold → DiD is exact; a 0.2/week pre-trend gap adds 0.2 × (18 − 5.5) = 2.5.
    expect(at('did-parallel-trends', { effect: 5, trendGap: 0, launchWeek: 12 }, [0, 24], 'didEstimate')).toBeCloseTo(5, 9);
    expect(at('did-parallel-trends', { effect: 5, trendGap: 0.2, launchWeek: 12 }, [0, 24], 'bias')).toBeCloseTo(2.5, 9);
    // Local linear with one-sided curvature c: bias −c·h²/6; SE √(8σ²/(density·h)).
    expect(at('rdd-bandwidth', { curvature: 0.004, bandwidth: 20 }, [-50, 50], 'bias')).toBeCloseTo(-0.2667, 4);
    expect(at('rdd-bandwidth', { noise: 10, density: 20, bandwidth: 20 }, [-50, 50], 'se')).toBeCloseTo(Math.SQRT2, 6);
    // Bottom tail below z = −2 has mean −φ(2)/Φ(−2) = −2.373; reliability 0.5 halves it on retest with zero treatment.
    expect(at('regression-to-mean', { reliability: 0.5, selectZ: -2, effect: 0 }, [-3, 3], 'groupMeanAtSelection')).toBeCloseTo(-2.373, 2);
    expect(at('regression-to-mean', { reliability: 0.5, selectZ: -2, effect: 0 }, [-3, 3], 'apparentChange')).toBeCloseTo(1.187, 2);
    // Synthetic control with a perfect donor fit recovers the true effect exactly.
    expect(at('synthetic-control-fit', { donorFit: 1, effect: -8 }, [0, 40], 'estimatedEffect')).toBeCloseTo(-8, 9);
    // Fixed A/B regret plateaus at Δ/2 × test traffic: 0.5 pp gap × 40k / 2 = 100 conversions.
    expect(at('bandit-regret', { baseRate: 5, lift: 10, testN: 40 }, [1, 200], 'abRegret')).toBeCloseTo(100, 6);
  });

  it('curves (forecasting): conformal coverage, pinball optimum, ARIMA widths, CUSUM, censoring, Fourier, tracking signal', () => {
    // Split conformal: coverage ⌈(n+1)q⌉/(n+1) = 181/201 at n = 200, q = 0.9; Gaussian intervals are exact on clean normal residuals.
    expect(at('conformal-coverage', { calibN: 200, nominal: 90 }, [50, 99], 'conformalCoverage')).toBeCloseTo((100 * 181) / 201, 6);
    expect(at('conformal-coverage', { contamination: 0, nominal: 80 }, [50, 99], 'gaussianCoverage')).toBeCloseTo(80, 3);
    expect(at('conformal-coverage', { contamination: 10, tailScale: 4, nominal: 99 }, [50, 99], 'gaussianCoverage')).toBeLessThan(99);
    // Pinball loss is minimised at the τ-quantile μ + σ·Φ⁻¹(0.9) = 125.63; at τ = 0.5 the median's loss is σ·φ(0).
    expect(at('pinball-quantile', { mu: 100, sigma: 20, tau: 0.9 }, [40, 160], 'optimalForecast')).toBeCloseTo(125.631, 2);
    expect(at('pinball-quantile', { mu: 100, sigma: 20, tau: 0.5, forecast: 100 }, [40, 160], 'lossAtForecast')).toBeCloseTo(20 / Math.sqrt(2 * Math.PI), 4);
    // Random walk: width 2·1.96·σ·√h = 39.2 at h = 4; AR(1) φ = 0.7 long-run width 2·1.96·5/√0.51 = 27.44.
    expect(at('arima-forecast', { d: 1, sigma: 5, coverage: 95, horizon: 4 }, [0, 24], 'widthAtH')).toBeCloseTo(39.2, 1);
    expect(at('arima-forecast', { d: 0, phi: 0.7, sigma: 5, coverage: 95 }, [0, 24], 'longRunWidth')).toBeCloseTo(27.44, 1);
    // CUSUM: delay h/(δ − k) = 10; Siegmund ARL₀ for k = 0.5, h = 5 ≈ 938 (tabulated exact ≈ 930).
    expect(at('cusum-detector', { shift: 1, k: 0.5, h: 5 }, [0, 100], 'detectionDelay')).toBe(10);
    expect(at('cusum-detector', { k: 0.5, h: 5 }, [0, 100], 'arl0')).toBeCloseTo(938.2, 0);
    // Stock = mean demand: lost sales σ·φ(0) = 30 × 0.3989; stockout probability 50%.
    expect(at('censored-sales', { mu: 100, cv: 30, stock: 100 }, [40, 200], 'lostSales')).toBeCloseTo(30 / Math.sqrt(2 * Math.PI), 4);
    expect(at('censored-sales', { mu: 100, cv: 30, stock: 100 }, [40, 200], 'stockoutRate')).toBeCloseTo(50, 4);
    // Half-year pulse, one harmonic: Parseval share 8/π² = 81.06%.
    expect(at('fourier-harmonics', { K: 1, duty: 0.5 }, [0, 52], 'varianceExplained')).toBeCloseTo(800 / Math.PI ** 2, 3);
    // Unbiased errors never trip the tracking signal; MAD of N(0, 15²) is 15·√(2/π).
    expect(at('tracking-signal', { bias: 0, sigma: 15 }, [0, 52], 'periodsToTrip')).toBe(Infinity);
    expect(at('tracking-signal', { bias: 0, sigma: 15 }, [0, 52], 'mad')).toBeCloseTo(15 * Math.sqrt(2 / Math.PI), 6);
    // SES with α = 0.5 absorbs 90% of a level shift after ⌈ln 0.1 / ln 0.5⌉ = 4 periods.
    expect(at('ses-holt', { alpha: 0.5, beta: 0, noise: 0, shift: 15 }, [0, 60], 'periodsToAdapt')).toBe(4);
    // A pure 52-week cycle: seasonal naive is perfect, the naive (last value) forecast is not.
    expect(at('baseline-forecasts', { trend: 0, noise: 0, seasonalAmp: 20 }, [0, 78], 'maeSeasonalNaive')).toBeCloseTo(0, 9);
    expect(at('baseline-forecasts', { trend: 0, noise: 0, seasonalAmp: 20 }, [0, 78], 'maeNaive')).toBeGreaterThan(5);
    // Unit root: levels are highly autocorrelated, one difference is ~white, a second over-differences (ACF ≈ −0.5).
    expect(at('ar-unit-root', { phi: 1, differences: 0 }, [0, 120], 'lag1Acf')).toBeGreaterThan(0.9);
    expect(Math.abs(at('ar-unit-root', { phi: 1, differences: 1 }, [0, 120], 'lag1Acf'))).toBeLessThan(0.25);
    expect(at('ar-unit-root', { phi: 1, differences: 2 }, [0, 120], 'lag1Acf')).toBeLessThan(-0.3);
    // Seasonal-aware band at k = 3: false alarms 30 · 2(1 − Φ(3)) = 0.081 per 30 days; a static band detects a −30% drop less often.
    expect(at('seasonal-anomaly-band', { seasonalBand: 1, k: 3 }, [0, 56], 'falseAlarmsPer30d')).toBeCloseTo(0.081, 3);
    expect(at('seasonal-anomaly-band', { seasonalBand: 0, k: 3, incidentSize: -30 }, [0, 56], 'detectionPct')).toBeLessThan(at('seasonal-anomaly-band', { seasonalBand: 1, k: 3, incidentSize: -30 }, [0, 56], 'detectionPct'));
    expect(at('promo-regressor', { noise: 0 }, [0, 52], 'maeWith')).toBeCloseTo(0, 9);
    expect(at('retention-tiering', { ingest: 2, retention: 24 }, [0, 60], 'storedAtEnd')).toBe(48);
    expect(Math.abs(at('level-shift-window', { breakDummy: 1 }, [0, 104], 'forecastErrorPct'))).toBeLessThan(3);
  });

  it('calculators (Batch 3): FPR, delta-method FPR, do-operator, CATE, MAPE vs WAPE, non-inferiority', () => {
    const run = (id: keyof typeof STAT_CALCULATORS, p: Record<string, number>, f: Record<string, boolean>) => STAT_CALCULATORS[id].compute({ ...STAT_CALCULATORS[id].params, ...p }, f);
    // 10% prior, 80% power, α = 5%: 0.025·0.9 / (0.025·0.9 + 0.8·0.1) = 21.95%.
    expect(falsePositiveRisk(10, 80, 5)).toBeCloseTo(21.95, 2);
    expect(run('false-positive-risk', { priorSuccess: 10, power: 80, alpha: 5 }, { replicate: false }).pass).toBe(false);
    expect(run('false-positive-risk', { priorSuccess: 10, power: 80, alpha: 5 }, { replicate: true }).pass).toBe(true);
    // Design effect 1 + 7 × 0.2 = 2.4 → naive FPR 2(1 − Φ(1.96/√2.4)) = 20.6%.
    expect(run('delta-method-ratio', { itemsPerUser: 8, icc: 0.2, alpha: 5 }, { deltaMethod: false }).readouts[2].value).toBe('20.6%');
    expect(run('delta-method-ratio', { itemsPerUser: 8, icc: 0.2, alpha: 5 }, { deltaMethod: true }).pass).toBe(true);
    // Exposure 80% vs 20% by heavy-user status (30% of users, +15 pp): seeing +10.0 pp, doing +2.0 pp.
    const obs = run('do-intervention', { heavyShare: 30, exposureGap: 60, effect: 2, heavyLift: 15 }, { adjust: false });
    expect([obs.readouts[0].value, obs.readouts[1].value, obs.pass]).toEqual(['+10.0 pp', '+2.0 pp', false]);
    expect(run('do-intervention', { heavyShare: 30, exposureGap: 60, effect: 2, heavyLift: 15 }, { adjust: true }).pass).toBe(true);
    // ATE 0.4·6 + 0.6·(−1) = +1.8 pp hides harm; targeting positive-CATE users yields +2.4 pp.
    const cate = run('cate-heterogeneity', { shareNew: 40, cateNew: 6, cateReturning: -1 }, { targetPositive: false });
    expect([cate.readouts[0].value, cate.pass]).toEqual(['+1.8 pp', false]);
    expect(run('cate-heterogeneity', { shareNew: 40, cateNew: 6, cateReturning: -1 }, { targetPositive: true }).readouts[2].value).toBe('+2.4 pp');
    // MAPE (8 + 10 + 150)/3 = 56%; WAPE 93/1102 = 8.4%.
    const acc = run('forecast-accuracy-metrics', { highErrorPct: 8, lowActual: 2, lowAbsError: 3 }, { useWape: false });
    expect([acc.readouts[0].value, acc.readouts[1].value, acc.pass]).toEqual(['56.0%', '8.4%', false]);
    expect(run('forecast-accuracy-metrics', { highErrorPct: 8, lowActual: 2, lowAbsError: 3 }, { useWape: true }).pass).toBe(true);
    // Lower bound −0.4 − 1.645·0.3 = −0.89%: inside a 1% margin, outside a 0.5% margin.
    expect(run('non-inferiority', { observedDelta: -0.4, se: 0.3, margin: 1, alpha: 5 }, { nonInferiority: true }).pass).toBe(true);
    expect(run('non-inferiority', { observedDelta: -0.4, se: 0.3, margin: 0.5, alpha: 5 }, { nonInferiority: true }).pass).toBe(false);
  });

  it('drift (Batch 3): CRPS is proper with floor Σ G(1 − G); the Laplace mechanism blurs more as ε falls', () => {
    const base = [20, 30, 25, 15, 10];
    expect(crps(base, base)).toBeCloseTo(0.16 + 0.25 + 0.1875 + 0.09, 9);
    expect(crps(base, transform(base, { meanShift: 1 }))).toBeGreaterThan(crps(base, base));
    expect(crps(base, transform(base, { spread: 0.4 }))).toBeGreaterThan(crps(base, base));
    expect(driftStat('PSI', base, transform(base, { epsilon: 0.1 }))).toBeGreaterThan(driftStat('PSI', base, transform(base, { epsilon: 1 })));
    expect(driftStat('PSI', base, transform(base, { epsilon: 50 }))).toBeLessThan(0.001);
  });

  it('drift: identical distributions give PSI 0; survivors-only shifts the mean up', () => {
    const base = [38, 30, 22, 14, 10, 6];
    expect(psi(base, base)).toBeCloseTo(0, 6);
    expect(psi(base, transform(base, { meanShift: 1.5 }))).toBeGreaterThan(0.2);
    expect(driftStat('Mean Shift %', base, transform(base, { truncateBelow: 2 }))).toBeGreaterThan(15);
  });

  it('kappa, retrieval ranking, roll-ups and trade-off fit', () => {
    expect(cohensKappa([[true, true], [false, false], [true, true]])).toBe(1);
    expect(cohensKappa([[true, false], [false, true]])).toBeLessThan(0);
    const q = ARCHETYPE_FIXTURES['vector-retrieval-lab'].config.queries[0].candidates;
    expect(rankCandidates(q, 1, 1, false).top1Relevant).toBe(false); // dense-only puts the generic doc first
    expect(rankCandidates(q, 0, 1, false).top1Relevant).toBe(true);
    expect(rankCandidates(q, 1, 3, true).ranked[0].c.id).toBe('c1');
    const modes = ARCHETYPE_FIXTURES['tree-hierarchy-split'].config.modes;
    expect(rollup(modes[0].root)).toMatchObject({ parent: 1000, childSum: 1090, coherent: false });
    expect(rollup(modes[1].root)).toMatchObject({ parent: 1030, childSum: 1030, coherent: true });
    const dial = ARCHETYPE_FIXTURES['architecture-tradeoff-dial'].config;
    expect(weightedFit(dial, [100, 0, 0, 0])[0].option.id).toBe('sw1');
    expect(weightedFit(dial, [0, 100, 0, 0])[0].option.id).toBe('sw3');
  });
});
