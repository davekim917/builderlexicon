import { useState } from 'react';
import type { EvalRubricGraderConfig } from '../../../data/types';
import { Controls, Panel, Readout, Readouts, Segmented, Summary, Toggle } from '../kit';

type Check = EvalRubricGraderConfig['cases'][number]['rubricChecks'][number];

/** Cohen's kappa for two binary raters (1 = perfect agreement, 0 = chance). */
export function cohensKappa(pairs: ReadonlyArray<readonly [boolean, boolean]>): number {
  const n = pairs.length;
  if (!n) return 0;
  const agree = pairs.filter(([a, b]) => a === b).length / n;
  const pa = pairs.filter(([a]) => a).length / n;
  const pb = pairs.filter(([, b]) => b).length / n;
  const chance = pa * pb + (1 - pa) * (1 - pb);
  return chance >= 1 ? 1 : (agree - chance) / (1 - chance);
}

/** A 1–5 Likert score a lenient judge would give: rewards partial passes, hides which criterion failed. */
const likert = (checks: readonly Check[]) => Math.min(5, 1 + Math.round((4 * checks.filter((c) => c.judgePass).length) / checks.length + 0.6));

/** Eval workbench: per-criterion human vs. judge labels, binary vs. Likert mode, agreement readout. */
export default function EvalRubricGrader({ config }: { config: EvalRubricGraderConfig }) {
  const [caseId, setCaseId] = useState(config.cases[0].id);
  const [binary, setBinary] = useState(true);
  /** Human labels the reviewer flipped, keyed "caseId:index". */
  const [overrides, setOverrides] = useState<Record<string, boolean>>({});
  const c = config.cases.find((x) => x.id === caseId) ?? config.cases[0];
  const human = (caseKey: string, i: number, chk: Check) => overrides[`${caseKey}:${i}`] ?? chk.humanPass;
  const pairs = config.cases.flatMap((cs) => cs.rubricChecks.map((chk, i) => [human(cs.id, i, chk), chk.judgePass] as const));
  const agreement = (100 * pairs.filter(([a, b]) => a === b).length) / pairs.length;
  const kappa = cohensKappa(pairs);
  const passed = c.rubricChecks.every((chk, i) => human(c.id, i, chk));
  const score = likert(c.rubricChecks);
  const isLikertToggle = /likert|1[–-]5/i.test(config.strictModeToggleLabel);
  return (
    <>
      <Controls>
        {config.cases.length > 1 && <Segmented label="Sample case" value={c.id} onChange={setCaseId} options={config.cases.map((x) => ({ value: x.id, label: x.id }))} />}
        <Toggle label={config.strictModeToggleLabel} checked={binary} onChange={setBinary} />
      </Controls>
      <Panel title="Case">
        <p className="small">
          <b>Prompt:</b> {c.prompt}
        </p>
        <pre className="demo-code mono">{c.outputExcerpt}</pre>
      </Panel>
      {binary ? (
        <ul className="rubric-list" aria-label="Rubric checks (click a human label to flip it)">
          {c.rubricChecks.map((chk, i) => {
            const h = human(c.id, i, chk);
            return (
              <li key={chk.criterion} data-agree={h === chk.judgePass}>
                <span className="rubric-crit">
                  {chk.criterion}
                  {chk.failureMode && !h && <span className="muted tiny"> · {chk.failureMode}</span>}
                </span>
                <button type="button" className="label-btn press mono" aria-pressed={h} aria-label={`Human label for "${chk.criterion}": ${h ? 'pass' : 'fail'} (click to flip)`} onClick={() => setOverrides((o) => ({ ...o, [`${c.id}:${i}`]: !h }))}>
                  human {h ? 'PASS' : 'FAIL'}
                </button>
                <span className="mono tiny" data-tone={chk.judgePass ? 'ok' : 'bad'}>
                  judge {chk.judgePass ? 'PASS' : 'FAIL'}
                </span>
              </li>
            );
          })}
        </ul>
      ) : isLikertToggle ? (
        <Panel title="Judge, 1 to 5 scale" tone="warn">
          <p className="small">
            Judge score <b className="mono tabular">{score} / 5</b>. A single scale hides which criterion failed, so agreement with a human cannot be measured per check.
          </p>
        </Panel>
      ) : (
        <Panel title="Relaxed / uncalibrated mode" tone="warn">
          <p className="small">
            Aggregate judge rating <b className="mono tabular">{score} / 5</b> (strict check disabled: “{config.strictModeToggleLabel}”). Without per-criterion checks, individual failures are collapsed and human–judge agreement cannot be measured per check.
          </p>
        </Panel>
      )}
      <Readouts>
        <Readout label="Case verdict (human)" value={passed ? 'PASS' : 'FAIL'} tone={passed ? 'ok' : 'bad'} />
        <Readout label="Human–judge agreement" value={binary ? `${agreement.toFixed(0)}%` : 'n/a'} tone={binary ? (agreement >= 85 ? 'ok' : 'warn') : 'neutral'} />
        <Readout label="Cohen’s κ" value={binary ? kappa.toFixed(2) : 'n/a'} tone={binary ? (kappa >= 0.6 ? 'ok' : 'warn') : 'neutral'} />
      </Readouts>
      <Summary tone={binary ? (agreement >= 85 ? 'ok' : 'warn') : 'warn'}>
        {binary
          ? `Binary rubric: human and judge agree on ${agreement.toFixed(0)}% of ${pairs.length} checks (κ = ${kappa.toFixed(2)}); case ${c.id} ${passed ? 'passes' : 'fails'}.`
          : isLikertToggle
            ? `Likert mode: the judge gives ${score}/5 with no per-criterion signal to align against human labels.`
            : `Relaxed / uncalibrated mode: the judge collapses criteria into ${score}/5 without per-check alignment against human labels.`}
      </Summary>
    </>
  );
}
