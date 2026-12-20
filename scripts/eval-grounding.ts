/**
 * Deterministic 8-step Limestone Digital hill-climbing evaluation harness for BuilderLexicon
 * Layer 1 (`ground_prompt` / `audit_spec`).
 *
 * Usage:
 *   node scripts/run-ts.mjs scripts/eval-grounding.ts                 # train + val (default during hill-climbing)
 *   node scripts/run-ts.mjs scripts/eval-grounding.ts --split train
 *   node scripts/run-ts.mjs scripts/eval-grounding.ts --split val
 *   node scripts/run-ts.mjs scripts/eval-grounding.ts --split all     # includes frozen test (final verification only)
 *   node scripts/run-ts.mjs scripts/eval-grounding.ts --verbose
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { performance } from 'node:perf_hooks';
import { TERMS } from '../src/data/terms';
import { reframeRequest, sharpenSpec } from '../src/lib/lexicon';

export interface GroundCase {
  id: string;
  scenario: string;
  bucket: string;
  query: string;
  expected: string[];
  forbidden?: string[];
}

export interface GroundControlCase {
  id: string;
  kind: 'empty' | 'near-miss';
  query: string;
  expected?: string[];
  forbidden?: string[];
}

export interface AuditCase {
  id: string;
  scenario: string;
  spec: string;
  mustBeMissing?: string[];
  mustFlagAntiPattern?: string[];
}

export interface AuditControlCase {
  id: string;
  kind: string;
  spec: string;
  mustNotFlagMissing?: string[];
  mustNotFlagAntiPattern?: string[];
  expectZeroConcepts?: boolean;
  expectZeroFindings?: boolean;
}

export interface EvalSplitData {
  ground: GroundCase[];
  groundControls: GroundControlCase[];
  audit: AuditCase[];
  auditControls: AuditControlCase[];
}

export interface GroundingEvalDataset {
  version: string;
  methodology: string;
  splits: Record<'train' | 'val' | 'test', EvalSplitData>;
}

export interface SplitScore {
  split: 'train' | 'val' | 'test';
  groundTotal: number;
  groundHits: number;
  groundHitRate: number;
  groundMrr: number;
  groundZeroResults: number;
  emptyControlsTotal: number;
  emptyControlsNoisy: number;
  emptyControlNoiseRate: number;
  emptyControlMeanSlugs: number;
  nearMissExpectedTotal: number;
  nearMissExpectedHits: number;
  forbiddenChecks: number;
  forbiddenFps: number;
  auditMissingTotal: number;
  auditMissingHits: number;
  auditMissingRecall: number;
  auditAntiTotal: number;
  auditAntiHits: number;
  auditAntiRecall: number;
  auditControlChecks: number;
  auditControlFps: number;
  auditControlFpRate: number;
  p95GroundMs: number;
  failures: string[];
}

export function loadGroundingEvalDataset(path = resolve(process.cwd(), 'evals/grounding-eval.json')): GroundingEvalDataset {
  const data = JSON.parse(readFileSync(path, 'utf8')) as GroundingEvalDataset;
  const slugSet = new Set(TERMS.map((t) => t.slug));
  const checkSlug = (s: string, ctx: string) => {
    if (!slugSet.has(s)) throw new Error(`evals/grounding-eval.json unknown slug "${s}" in ${ctx}`);
  };
  for (const [name, split] of Object.entries(data.splits)) {
    for (const c of split.ground) {
      for (const s of [...c.expected, ...(c.forbidden ?? [])]) checkSlug(s, `${name}/${c.id}`);
    }
    for (const c of split.groundControls) {
      for (const s of [...(c.expected ?? []), ...(c.forbidden ?? [])]) checkSlug(s, `${name}/${c.id}`);
    }
    for (const c of split.audit) {
      for (const s of [...(c.mustBeMissing ?? []), ...(c.mustFlagAntiPattern ?? [])]) checkSlug(s, `${name}/${c.id}`);
    }
    for (const c of split.auditControls) {
      for (const s of [...(c.mustNotFlagMissing ?? []), ...(c.mustNotFlagAntiPattern ?? [])]) checkSlug(s, `${name}/${c.id}`);
    }
  }
  return data;
}

export function scoreSplit(splitName: 'train' | 'val' | 'test', data: EvalSplitData): SplitScore {
  const failures: string[] = [];
  let groundHits = 0;
  let groundMrrSum = 0;
  let groundZeroResults = 0;
  let forbiddenChecks = 0;
  let forbiddenFps = 0;

  // Warmup
  for (const c of data.ground) reframeRequest(c.query, { maxTerms: 6 });

  const times: number[] = [];
  for (const c of data.ground) {
    const t0 = performance.now();
    const res = reframeRequest(c.query, { maxTerms: 6 });
    times.push(performance.now() - t0);
    const got = res.recommendedTerms.map((t) => t.slug);
    if (got.length === 0) groundZeroResults++;
    const rank = got.findIndex((s) => c.expected.includes(s));
    if (rank >= 0) {
      groundHits++;
      groundMrrSum += 1 / (rank + 1);
    } else {
      failures.push(`GROUND_MISS [${splitName}/${c.id} ${c.bucket}] "${c.query}" -> [${got.join(', ')}] (expected any of ${c.expected.join(', ')})`);
    }
    for (const bad of c.forbidden ?? []) {
      forbiddenChecks++;
      if (got.includes(bad)) {
        forbiddenFps++;
        failures.push(`GROUND_FP [${splitName}/${c.id}] falsely returned "${bad}"`);
      }
    }
  }

  let emptyControlsTotal = 0;
  let emptyControlsNoisy = 0;
  let emptyControlSlugSum = 0;
  let nearMissExpectedTotal = 0;
  let nearMissExpectedHits = 0;
  for (const c of data.groundControls) {
    const res = reframeRequest(c.query, { maxTerms: 6 });
    const got = res.recommendedTerms.map((t) => t.slug);
    if (c.kind === 'empty') {
      emptyControlsTotal++;
      emptyControlSlugSum += got.length;
      if (got.length > 0) {
        emptyControlsNoisy++;
        failures.push(`CONTROL_NOISE [${splitName}/${c.id}] empty control "${c.query}" -> [${got.join(', ')}]`);
      }
    } else if (c.expected?.length) {
      nearMissExpectedTotal++;
      if (got.some((s) => c.expected!.includes(s))) {
        nearMissExpectedHits++;
      } else {
        failures.push(`CONTROL_EXPECTED_MISS [${splitName}/${c.id}] near-miss "${c.query}" -> [${got.join(', ')}] (expected any of ${c.expected.join(', ')})`);
      }
    }
    for (const bad of c.forbidden ?? []) {
      forbiddenChecks++;
      if (got.includes(bad)) {
        forbiddenFps++;
        failures.push(`CONTROL_FP [${splitName}/${c.id}] control "${c.query}" falsely returned "${bad}"`);
      }
    }
  }

  let auditMissingTotal = 0;
  let auditMissingHits = 0;
  let auditAntiTotal = 0;
  let auditAntiHits = 0;
  for (const c of data.audit) {
    const res = sharpenSpec(c.spec, { maxFindings: 12 });
    const missing = new Set(res.missingCriticalTerms.map((m) => m.slug));
    const anti = new Set(res.antiPatternFindings.map((a) => a.slug));
    for (const s of c.mustBeMissing ?? []) {
      auditMissingTotal++;
      if (missing.has(s)) auditMissingHits++;
      else failures.push(`AUDIT_MISSING_MISS [${splitName}/${c.id}] expected missing "${s}", got missing=[${[...missing].join(', ')}]`);
    }
    for (const s of c.mustFlagAntiPattern ?? []) {
      auditAntiTotal++;
      if (anti.has(s)) auditAntiHits++;
      else failures.push(`AUDIT_ANTI_MISS [${splitName}/${c.id}] expected anti-pattern "${s}", got anti=[${[...anti].join(', ')}]`);
    }
  }

  let auditControlChecks = 0;
  let auditControlFps = 0;
  for (const c of data.auditControls) {
    const res = sharpenSpec(c.spec, { maxFindings: 12 });
    const missing = new Set(res.missingCriticalTerms.map((m) => m.slug));
    const anti = new Set(res.antiPatternFindings.map((a) => a.slug));
    if (c.expectZeroConcepts) {
      auditControlChecks++;
      if (res.detectedConcepts.length > 0) {
        auditControlFps++;
        failures.push(`AUDIT_CONTROL_CONCEPT_FP [${splitName}/${c.id}] expected 0 concepts, got [${res.detectedConcepts.join(', ')}]`);
      }
    }
    if (c.expectZeroFindings) {
      auditControlChecks++;
      if (res.totalFindings > 0) {
        auditControlFps++;
        failures.push(`AUDIT_CONTROL_FINDING_FP [${splitName}/${c.id}] expected 0 findings, got ${res.totalFindings}`);
      }
    }
    for (const s of c.mustNotFlagMissing ?? []) {
      auditControlChecks++;
      if (missing.has(s)) {
        auditControlFps++;
        failures.push(`AUDIT_CONTROL_MISSING_FP [${splitName}/${c.id}] healthy spec falsely flagged missing "${s}"`);
      }
    }
    for (const s of c.mustNotFlagAntiPattern ?? []) {
      auditControlChecks++;
      if (anti.has(s)) {
        auditControlFps++;
        failures.push(`AUDIT_CONTROL_ANTI_FP [${splitName}/${c.id}] healthy spec falsely flagged anti-pattern "${s}"`);
      }
    }
  }

  times.sort((a, b) => a - b);
  const p95GroundMs = times[Math.floor(times.length * 0.95)] ?? 0;

  return {
    split: splitName,
    groundTotal: data.ground.length,
    groundHits,
    groundHitRate: data.ground.length ? groundHits / data.ground.length : 1,
    groundMrr: data.ground.length ? groundMrrSum / data.ground.length : 1,
    groundZeroResults,
    emptyControlsTotal,
    emptyControlsNoisy,
    emptyControlNoiseRate: emptyControlsTotal ? emptyControlsNoisy / emptyControlsTotal : 0,
    emptyControlMeanSlugs: emptyControlsTotal ? emptyControlSlugSum / emptyControlsTotal : 0,
    nearMissExpectedTotal,
    nearMissExpectedHits,
    forbiddenChecks,
    forbiddenFps,
    auditMissingTotal,
    auditMissingHits,
    auditMissingRecall: auditMissingTotal ? auditMissingHits / auditMissingTotal : 1,
    auditAntiTotal,
    auditAntiHits,
    auditAntiRecall: auditAntiTotal ? auditAntiHits / auditAntiTotal : 1,
    auditControlChecks,
    auditControlFps,
    auditControlFpRate: auditControlChecks ? auditControlFps / auditControlChecks : 0,
    p95GroundMs,
    failures,
  };
}

function formatScore(s: SplitScore, verbose: boolean) {
  const pct = (n: number) => `${(n * 100).toFixed(1)}%`;
  const lines = [
    `=== [${s.split.toUpperCase()}] Grounding & Audit Eval ===`,
    `  Ground Hit@6:          ${s.groundHits}/${s.groundTotal} (${pct(s.groundHitRate)})  |  MRR@6: ${s.groundMrr.toFixed(3)}  |  Zero-res: ${s.groundZeroResults}  |  p95: ${s.p95GroundMs.toFixed(2)}ms`,
    `  Ground Control Noise:  empty=${s.emptyControlsNoisy}/${s.emptyControlsTotal} (${pct(s.emptyControlNoiseRate)}, mean ${s.emptyControlMeanSlugs.toFixed(2)} slugs)  |  near-miss hits=${s.nearMissExpectedHits}/${s.nearMissExpectedTotal}  |  forbidden FPs=${s.forbiddenFps}/${s.forbiddenChecks}`,
    `  Audit Recall:          missing=${s.auditMissingHits}/${s.auditMissingTotal} (${pct(s.auditMissingRecall)})  |  anti-patterns=${s.auditAntiHits}/${s.auditAntiTotal} (${pct(s.auditAntiRecall)})`,
    `  Audit Control Noise:   FPs=${s.auditControlFps}/${s.auditControlChecks} (${pct(s.auditControlFpRate)})`,
  ];
  if (verbose && s.failures.length) {
    lines.push('  Failures:');
    for (const f of s.failures) lines.push(`    - ${f}`);
  }
  return lines.join('\n');
}

if (process.argv.some((a) => a.includes('eval-grounding'))) {
  const splitArgIdx = process.argv.indexOf('--split');
  const splitArg = splitArgIdx >= 0 ? process.argv[splitArgIdx + 1] : 'train+val';
  const verbose = process.argv.includes('--verbose');
  const ds = loadGroundingEvalDataset();
  const splits: Array<'train' | 'val' | 'test'> =
    splitArg === 'all' ? ['train', 'val', 'test'] : splitArg === 'train' ? ['train'] : splitArg === 'val' ? ['val'] : splitArg === 'test' ? ['test'] : ['train', 'val'];
  for (const sp of splits) {
    console.log(formatScore(scoreSplit(sp, ds.splits[sp]), verbose));
  }
}
