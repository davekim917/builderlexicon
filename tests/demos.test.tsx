// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { TERMS } from '../src/data/terms';
import type { DemoConfig } from '../src/data/types';
import { ARCHETYPE_FIXTURES, DemoRenderer } from '../src/components/demos';
import { STAT_CALCULATORS, peekingFpr } from '../src/components/demos/engines/calculators';
import { CURVE_FORMULAS } from '../src/components/demos/engines/curves';
import { driftStat, psi, transform } from '../src/components/demos/engines/drift';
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
