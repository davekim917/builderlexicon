/**
 * Prompt Builder (hearted terms → Build/Spec or Review/Audit prompt). Kept free of the search
 * index and audit rules so the client bundle stays small.
 */
import { originUrls, BRAND } from '../config/brand';
import { getTerm, promptAvoid, promptRule } from '../data/terms';
import type { LexiconTerm } from '../data/types';


export type PromptMode = 'build' | 'review';

export function buildPrompt(slugs: readonly string[], mode: PromptMode, origin?: string): string {
  const u = originUrls(origin);
  const terms = slugs.map((s) => getTerm(s)).filter((t): t is LexiconTerm => Boolean(t));
  const header = `Use the ${BRAND.name} data & AI lexicon (${u.origin} · MCP: ${u.mcp} · Skill: ${u.skill}).`;
  const footer = `If you need additional terms, implementation notes, or anti-patterns, query the ${BRAND.name} MCP server or GET ${u.termsJson}.`;
  if (!terms.length) {
    return mode === 'build'
      ? [
          header,
          '',
          'Before you design or write code, SQL, pipelines, models or agents for my request: call `reframe_request` with my request, adopt the returned terms as hard constraints, and run `sharpen_spec` on your plan. Name the exact mechanism (e.g. table grain, fanout join, walk-forward validation) instead of describing symptoms, and avoid every listed anti-pattern.',
          '',
          footer,
        ].join('\n')
      : [
          header,
          '',
          'Audit the PR, SQL model, pipeline or agent workflow I share: run `sharpen_spec` on it, then report each relevant term as PASS / FAIL / N/A with file:line evidence and flag every matching anti-pattern. Finish with a prioritized fix list.',
          '',
          footer,
        ].join('\n');
  }
  if (mode === 'build') {
    return [header, '', 'Apply these domain standards to what we are building:', ...terms.map((t) => `- **${t.term}** (\`${t.slug}\`): ${promptRule(t)} Avoid: ${promptAvoid(t)}`), '', footer].join('\n');
  }
  return [
    header,
    '',
    'Audit the existing PR, SQL model, pipeline, or agent workflow I share against these standards. For each term, report PASS / FAIL / N/A with exact file:line evidence and flag any matching anti-pattern:',
    ...terms.map((t) => `- **${t.term}** (\`${t.slug}\`): Check: ${promptRule(t)} Flag: ${promptAvoid(t)}`),
    '',
    'Finish with a prioritized fix list (highest data-correctness risk first).',
    '',
    footer,
  ].join('\n');
}

