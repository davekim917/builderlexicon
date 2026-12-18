// @vitest-environment jsdom
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { TERMS } from '../src/data/terms';
import { DEMOS } from '../src/components/demos';
import * as Grain from '../src/components/demos/GrainSwitcher';
import * as Fanout from '../src/components/demos/FanoutSimulator';
import * as Semantic from '../src/components/demos/SemanticConsistency';
import * as Definition from '../src/components/demos/DefinitionResolver';
import * as Scd from '../src/components/demos/ScdTimeTravel';
import * as Incremental from '../src/components/demos/IncrementalExplorer';
import * as Golden from '../src/components/demos/GoldenSuite';
import * as Retry from '../src/components/demos/RetryStorm';
import * as Backfill from '../src/components/demos/BackfillPlanner';
import * as Cdc from '../src/components/demos/CdcComparator';
import * as Contract from '../src/components/demos/ContractGate';
import * as Stale from '../src/components/demos/StalenessClock';
import * as Blocks from '../src/components/demos/BlockScanner';
import * as Watermark from '../src/components/demos/WatermarkSimulator';
import * as Cohort from '../src/components/demos/CohortCurves';
import * as Waterfall from '../src/components/demos/RevenueWaterfall';
import * as Funnel from '../src/components/demos/FunnelWindow';
import * as Rfm from '../src/components/demos/RfmExplorer';
import * as Session from '../src/components/demos/SessionTimeline';
import * as Ghost from '../src/components/demos/GhostCohort';
import * as Mix from '../src/components/demos/MixParadox';
import * as Leak from '../src/components/demos/LeakageSabotage';
import * as Split from '../src/components/demos/SplitAnimator';
import * as Threshold from '../src/components/demos/ThresholdSlider';
import * as Reliability from '../src/components/demos/ReliabilityDiagram';
import * as Saturation from '../src/components/demos/SaturationPlayground';
import * as Fan from '../src/components/demos/FanChart';
import * as Drift from '../src/components/demos/DriftDiagnostic';
import * as PassK from '../src/components/demos/PassKCalculator';
import * as Retrieval from '../src/components/demos/RetrievalComparator';
import * as Schema from '../src/components/demos/SchemaValidator';
import * as Context from '../src/components/demos/ContextGauge';
import * as Rubric from '../src/components/demos/RubricInspector';
import * as Gate from '../src/components/demos/SqlGate';
import * as Loop from '../src/components/demos/RunawayLoop';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
const r1 = (n: number) => Math.round(n * 1000) / 10; // fraction → percent with 1 decimal

describe('demo models reproduce the spec’s numbers', () => {
  it('analytics engineering', () => {
    expect([Grain.model('order').naiveSum, Grain.model('order').rowCount]).toEqual([420, 3]);
    expect([Grain.model('discount').naiveSum, Grain.model('discount').rowCount]).toEqual([1090, 8]);
    expect(Fanout.model(5, 'naive')).toMatchObject({ rowsAfter: 15, shipping: 150, correct: 30 });
    expect(Fanout.model(5, 'cte')).toMatchObject({ rowsAfter: 3, shipping: 30 });
    expect(Semantic.model(false).values.map((v) => v.value)).toEqual([1_420_000, 1_510_000, 1_380_000]);
    expect(new Set(Semantic.model(true).values.map((v) => v.value))).toEqual(new Set([1_380_000]));
    expect(Definition.model('active', false).definitions).toBe(3);
    expect(Definition.model('active', true)).toMatchObject({ definitions: 1, spread: 0 });
    expect(Scd.model(1, false).rows[1].revenue).toBe(200); // Feb rewritten by Type 1
    expect([Scd.model(2, false).rows[1].revenue, Scd.model(2, false).rows[3].revenue]).toEqual([50, 200]);
    expect(Scd.model(2, true).total).toBe(1500); // key-only join fans out across versions
    expect(Incremental.model(200, 0, 'incremental').status).toBe('bad');
    expect(Incremental.model(200, 3, 'incremental').status).not.toBe('bad');
    const q1 = Golden.model('refund').results[0];
    expect([q1.got, r1(q1.drift!)]).toEqual([168_400, 17.9]);
    expect(Golden.model('none').passed).toBe(5);
  });

  it('data engineering', () => {
    expect(Retry.model(3, 'naive').rows).toBe(3600);
    expect(Retry.model(3, 'idempotent').rows).toBe(1200);
    expect(Backfill.model(0, 9, 8, 1).status).toBe('bad'); // 8 parallel daily chunks starve live jobs
    expect(Backfill.model(0, 9, 2, 1)).toMatchObject({ days: 10, tasks: 10, status: 'ok' });
    expect(Backfill.model(3, 3, 2, 7)).toMatchObject({ days: 1, tasks: 1, minutes: 6 }); // partial chunk = 1 day of work
    expect(Cdc.model(['insert', 'delete', 'poll']).ghosts).toBe(1);
    expect(Cdc.model(['insert', 'delete', 'poll']).cdcRows.find((r) => r.id === 1001)?.deleted).toBe(true);
    expect(Contract.model({ add: true }).blocked).toBe(false);
    expect(Contract.model({ rename: true }).blocked).toBe(true);
    expect(Stale.model(7, 2, 6, true)).toMatchObject({ status: 'STALE', blocked: true });
    expect(Stale.model(7, 2, 6, false).silentlyServed).toBe(true);
    expect(Blocks.model(22, 'bare').scanned).toBe(2);
    expect(r1(Blocks.model(22, 'bare').pct)).toBe(8.3);
    expect(Blocks.model(22, 'wrapped').scanned).toBe(24);
    expect(r1(Watermark.model(0).completeness)).toBe(84);
    expect(r1(Watermark.model(96).completeness)).toBe(99.6);
  });

  it('product, behavior & retention', () => {
    const c = Cohort.model(0.55, 0.02);
    expect(c.blendedGrowth).toBeGreaterThan(1);
    expect(c.m6).toBeLessThan(0.1);
    expect(Math.round(Waterfall.model(0.1, 0.03, 0.22, 'small').ndr * 100)).toBe(112);
    expect(Math.round(Waterfall.model(0.1, 0.03, 0.22, 'large').ndr * 100)).toBe(78);
    expect(r1(Funnel.model('15m', false, true).measured)).toBe(4.2);
    expect(r1(Funnel.model('30d', false, true).measured)).toBe(18.6);
    expect(Funnel.model('30d', false, false).measured).toBeLessThan(0.186);
    expect(Rfm.model(14, 9, 1800, 'fixed').segment).toBe('Champion');
    expect(Rfm.model(14, 9, 1800, 'fixed', true).segment).not.toBe('Champion');
    expect(Session.model(30, 'gap').count).toBe(4);
    expect(Session.model(30, 'calendar').count).toBe(2);
    expect([Math.round(Ghost.model(false).avgLtv), r1(Ghost.model(false).activation)]).toEqual([840, 88]);
    expect([Math.round(Ghost.model(true).avgLtv), r1(Ghost.model(true).activation)]).toEqual([310, 41]);
    expect(r1(Mix.model(0.85).a)).toBe(8.6);
    expect(r1(Mix.model(0.85).b)).toBe(5.2);
    expect(Mix.model(0.2).paradox).toBe(false);
  });

  it('ML & forecasting', () => {
    expect(Leak.model({ scaler: false, lifetime: false, reason: false }).backtest).toBeCloseTo(0.76);
    const all = Leak.model({ scaler: true, lifetime: true, reason: true });
    expect([all.backtest, all.live].map((v) => v.toFixed(2))).toEqual(['0.98', '0.54']);
    expect(Split.model('random', 1).leaked).toBeGreaterThan(0);
    for (let f = 1; f <= 5; f++) expect(Split.model('walk', f).leaked).toBe(0);
    const best = Threshold.bestThreshold();
    expect(best.t).not.toBe(0.5);
    expect(best.net).toBeGreaterThan(Threshold.model(0.5).net);
    expect(Reliability.model('isotonic').brier).toBeLessThan(Reliability.model('raw').brier);
    expect(Reliability.model('raw').overstatement).toBeGreaterThan(1.5);
    expect(Saturation.model(200_000, 0.4, 80_000).marginal).toBeLessThan(1);
    expect(Saturation.model(10_000, 0.4, 80_000).marginal).toBeGreaterThan(1);
    expect(Saturation.model(200_000, 0.4, 80_000).saturated).toBe(true);
    expect(Saturation.model(2_000, 0.4, 80_000).saturated).toBe(false); // low response ≠ saturation
    expect(Fan.model(6, 80, 'point').stockoutRisk).toBe(0.5);
    expect(Fan.model(6, 80, 'upper').stockoutRisk).toBeCloseTo(0.1);
    const width = (h: number) => Fan.model(h, 80, 'upper').upper - Fan.model(h, 80, 'upper').point;
    expect(width(12)).toBeGreaterThan(width(1));
    const stable = Drift.model('stable');
    const concept = Drift.model('concept');
    const data = Drift.model('data');
    expect(stable.psi).toBeLessThan(0.1);
    expect(concept.psi).toBeLessThan(0.1);
    expect(concept.accuracy).toBeLessThan(stable.accuracy - 0.2);
    expect(data.psi).toBeGreaterThan(0.25);
    expect(data.accuracy).toBeGreaterThan(0.8);
  });

  it('agentic AI engineering', () => {
    expect((PassK.model(0.8, 5).passAt * 100).toFixed(2)).toBe('99.97');
    expect((PassK.model(0.8, 5).passHat * 100).toFixed(1)).toBe('32.8');
    for (const q of ['err', 'refunds', 'scd2'] as const) expect(Retrieval.model(q, 'hybrid', 450).goldRank).toBe(1);
    expect(Retrieval.model('err', 'vector', 450).goldRank).toBeGreaterThan(1);
    expect(Retrieval.model('scd2', 'hybrid', 200).usable).toBe(false); // table header cut off
    expect(Schema.model('loose').silent).toBe(3);
    expect(Schema.model('strict')).toMatchObject({ silent: 0, validFinal: 5 });
    expect(Math.round(Context.model(5_000, false).adherence * 100)).toBe(96);
    expect(Math.round(Context.model(180_000, false).adherence * 100)).toBe(61);
    expect(Math.round(Context.model(180_000, true).adherence * 100)).toBe(93);
    expect([Rubric.model('likert', 'verbose').likert, Rubric.model('likert', 'concise').likert]).toEqual([8, 6]);
    expect(Rubric.model('rubric', 'concise').verdict).toBe('FAIL');
    expect(Gate.model('prompt').slipped).toBe(2);
    expect(Gate.model('guardrail').slipped).toBe(0);
    expect(Loop.model(true, 10, 2)).toMatchObject({ steps: 3, outcome: 'escalated' });
    expect(Loop.model(false, 10, 2)).toMatchObject({ steps: 25, outcome: 'killed' });
  });
});

/** Fire a React-visible change on a native range input. */
function setRange(el: HTMLInputElement, value: string) {
  const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!;
  setter.call(el, value);
  el.dispatchEvent(new Event('input', { bubbles: true }));
  el.dispatchEvent(new Event('change', { bubbles: true }));
}

describe('every term’s demo is genuinely interactive', () => {
  it.each(TERMS.map((t) => [t.slug, t.demoId] as const))('%s: a control changes the rendered demo and its caption', async (_slug, demoId) => {
    const Demo = DEMOS[demoId];
    const host = document.createElement('div');
    document.body.appendChild(host);
    const root = createRoot(host);
    await act(async () => root.render(<Demo />));
    const caption = () => host.querySelector('.demo-caption')?.textContent ?? '';
    const text = () => host.textContent ?? '';
    expect(caption()).toMatch(/^What you’re seeing: .{20,}/);
    const before = text();
    const captionBefore = caption();
    let changed = false;
    for (const el of Array.from(host.querySelectorAll<HTMLElement>('input[type=range], button'))) {
      await act(async () => {
        if (el instanceof HTMLInputElement) setRange(el, el.value === el.max ? el.min : el.max);
        else if (el.getAttribute('aria-checked') !== 'true') el.click();
      });
      if (text() !== before && caption() !== captionBefore) {
        changed = true;
        break;
      }
    }
    expect(changed).toBe(true);
    await act(async () => root.unmount());
    host.remove();
  });
});
