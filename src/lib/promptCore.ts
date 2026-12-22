/**
 * Prompt Builder formatter (hearted terms → Build/Spec or Review/Audit prompt). Pure and free of
 * the term catalog so the browser bundle can use it with per-slug term records.
 */
import { originUrls, BRAND } from '../config/brand';
import { LOOKUP_CONCEPTS, MAX_PICKS } from '../config/lookup';
import type { LexiconTerm } from '../data/types';

export type PromptMode = 'build' | 'review';

type PromptSource = Pick<LexiconTerm, 'promptRule' | 'promptAvoid' | 'implementationNotes' | 'antiPatterns'>;
/** Compact "do X" prompt standard; falls back to the first implementation note. */
export const promptRule = (t: PromptSource) => t.promptRule ?? t.implementationNotes[0];
/** Compact "Avoid: Y" clause; falls back to the first anti-pattern. */
export const promptAvoid = (t: PromptSource) => t.promptAvoid ?? t.antiPatterns[0];

export type PromptTerm = Pick<LexiconTerm, 'slug' | 'term'> & PromptSource;

export function formatPrompt(terms: readonly PromptTerm[], mode: PromptMode, origin?: string): string {
  const u = originUrls(origin);
  const header = `Use the ${BRAND.name} builder lexicon (${u.origin} · MCP: ${u.mcp} · Skill: ${u.skill}).`;
  const footer = `If you need additional terms, implementation notes, or anti-patterns, query the ${BRAND.name} MCP server or GET ${u.termsJson}.`;
  if (!terms.length) {
    return mode === 'build'
      ? [
          header,
          '',
          `Before you design or write code, SQL, pipelines, models, specs, or agents for my request (skip this for mechanical edits): call \`ground_prompt\` with the ${LOOKUP_CONCEPTS} \`concepts\` an expert would raise, by their standard names, and from the returned terms pick 0-${MAX_PICKS} by meaning. If none fit, carry on without them. Keep a pick only if you can say which part of my request it describes and what you would build or check differently because of it. Treat what your picks say to do and avoid as hard constraints and ignore the other terms. Call \`get_terms\` once only for detail those lines do not give. Name the exact mechanism (e.g. table grain, fanout join, walk-forward validation) instead of describing symptoms.`,
          '',
          footer,
        ].join('\n')
      : [
          header,
          '',
          'Audit the PR, SQL model, pipeline, spec, or agent workflow I share: run `audit_spec` on it, then report each relevant term as PASS / FAIL / N/A with file:line evidence and flag every matching anti-pattern. Finish with a prioritized fix list.',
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
