// Standalone authoring validator for one or more term files (a domain file or a part file).
// Checks every exported LexiconTerm[] against the Zod contract, its §6 catalog row (slug, title,
// domain, archetype, primaryVoice), the canonical voiceId rule, the strict §6 bounds for new
// terms, live-or-batch references and the repo guardrails. Writes nothing under src/generated,
// so several authors can run it concurrently.
// Usage: node scripts/check-terms.mjs src/data/domains/data-engineering.ts [more files…]
import { build } from 'esbuild';
import { mkdirSync, rmSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const files = process.argv.slice(2);
if (!files.length) throw new Error('usage: node scripts/check-terms.mjs <terms-file.ts> [...]');
const root = process.cwd();
const imports = files.map((f, i) => `import * as m${i} from ${JSON.stringify(resolve(root, f))};`).join('\n');
const entry = `
${imports}
import { LexiconTermSchema } from './src/data/schema';
import { catalogEntry, CATALOG } from './src/data/catalog';
import { voiceIdForLineage } from './src/data/voices';
import { TERMS, SLUG_ALIASES } from './src/data/terms';
export const modules = [${files.map((f, i) => `[${JSON.stringify(f)}, m${i}]`).join(', ')}];
export { LexiconTermSchema, catalogEntry, CATALOG, voiceIdForLineage, TERMS, SLUG_ALIASES };
`;
const dir = resolve(root, 'node_modules/.cache/check-terms');
mkdirSync(dir, { recursive: true });
const outfile = resolve(dir, `check-${process.pid}-${Date.now()}.mjs`);
await build({ stdin: { contents: entry, resolveDir: root, loader: 'ts' }, outfile, bundle: true, platform: 'node', format: 'esm', target: 'node20', packages: 'external', logLevel: 'warning', jsx: 'automatic' });
const mod = await import(pathToFileURL(outfile).href);
rmSync(outfile, { force: true });
const { modules, LexiconTermSchema, catalogEntry, CATALOG, voiceIdForLineage, TERMS, SLUG_ALIASES } = mod;
// Terms that absorbed or replaced another keep the old names as aliases, up to the schema's 8.
const inherited = new Set(Object.values(SLUG_ALIASES));

const V1 = new Set(['table-grain', 'fanout-join', 'semantic-layer', 'metric-registry', 'scd-type-2', 'incremental-materialization', 'golden-queries', 'idempotency', 'backfill', 'change-data-capture', 'data-contract', 'freshness-sla', 'partition-pruning', 'late-arriving-data', 'cohort-retention', 'logo-vs-net-dollar-retention', 'funnel-conversion-window', 'rfm-segmentation', 'sessionization', 'survivorship-bias', 'simpsons-paradox', 'data-leakage', 'walk-forward-validation', 'precision-recall-threshold', 'calibration-curve', 'adstock-diminishing-returns', 'prediction-interval', 'concept-drift', 'eval-harness', 'rag-chunking-hybrid-search', 'tool-calling-schema', 'context-rot', 'llm-as-a-judge', 'deterministic-guardrails', 'agent-loop-budget']);
// Reference universe: everything already live plus every Domain 1–6 catalog slug (Batches 2–3).
const BATCH_DOMAINS = new Set(['data-engineering', 'data-modeling-architecture', 'analytics-engineering', 'data-governance-contracts-quality', 'statistics-experimentation-causal', 'forecasting-time-series']);
const referable = new Set([...TERMS.map((t) => t.slug), ...CATALOG.filter((e) => BATCH_DOMAINS.has(e.domain)).map((e) => e.slug)]);
const catalogPos = new Map(CATALOG.map((e, i) => [e.slug, i]));

const pricing = [/\$\s?\d[\d,.]*k?\s*(\/|per)\s*(hr|hour|day|week|mo|month|yr|year|seat|user)\b/i, /\$\/(hr|hour|mo|month)\b/i, /\b(hourly|daily|day|monthly) rate\b/i, /\b(our|see|view) pricing\b|\bpricing (page|tables?|tiers?)\b/i, /\b(starting|starts) at \$\d/i, /per hour|testimonial/i];
// Built by concatenation so the repo-wide guardrail scan does not match this file.
const forbidden = [new RegExp(['madison', 'reed'].join('\\s?-?'), 'i'), new RegExp(['illy', 'sium'].join(''), 'i')];
const sundayName = new RegExp(`\\b${['Sun', 'day'].join('')}\\b`, 'i');

let problems = 0;
let total = 0;
const report = (slug, msg) => {
  problems++;
  console.error(`  ✗ ${slug}: ${msg}`);
};
for (const [file, m] of modules) {
  const arrays = Object.values(m).filter((v) => Array.isArray(v));
  if (!arrays.length) report(file, 'exports no term array');
  for (const terms of arrays) {
    let lastPos = -1;
    for (const t of terms) {
      total++;
      const s = t.slug ?? '(no slug)';
      const r = LexiconTermSchema.safeParse(t);
      if (!r.success) for (const i of r.error.issues) report(s, `${i.path.join('.')}: ${i.message}`);
      const row = catalogEntry(s);
      if (!row) {
        report(s, 'not in the §6 catalog');
        continue;
      }
      if (t.term !== row.term) report(s, `term "${t.term}" ≠ catalog "${row.term}"`);
      if (t.domain !== row.domain) report(s, `domain ${t.domain} ≠ catalog ${row.domain}`);
      if (t.demoConfig?.archetype !== row.archetype) report(s, `archetype ${t.demoConfig?.archetype} ≠ catalog ${row.archetype}`);
      if (t.voiceLineage?.primaryVoice !== row.voice) report(s, `primaryVoice "${t.voiceLineage?.primaryVoice}" ≠ catalog "${row.voice}"`);
      if (t.voiceLineage?.voiceId !== voiceIdForLineage(row.voice)) report(s, `voiceId ${t.voiceLineage?.voiceId} ≠ canonical ${voiceIdForLineage(row.voice)}`);
      const pos = catalogPos.get(s);
      if (pos < lastPos) report(s, 'out of catalog order');
      lastPos = pos;
      if (!V1.has(s)) {
        if (t.aka.length < 2 || t.aka.length > (inherited.has(s) ? 8 : 5)) report(s, `aka has ${t.aka.length} entries (new terms: 2–5, or 8 with inherited names)`);
        if (t.triggerPhrases.length < 4 || t.triggerPhrases.length > 8) report(s, `triggerPhrases has ${t.triggerPhrases.length} entries (new terms: 4–8)`);
        if (t.short.length > 125) report(s, `short is ${t.short.length} chars (keep ≤ 125 for the client index budget)`);
      }
      for (const ref of [...t.relatedTerms, ...t.companionTerms]) if (!referable.has(ref)) report(s, `reference "${ref}" is not live and not a Domain 1–6 slug`);
      const text = JSON.stringify(t);
      for (const re of [...pricing, ...forbidden]) if (re.test(text)) report(s, `guardrail ${re}`);
      if (sundayName.test(text)) report(s, 'forbidden name (weekday word) — rephrase');
    }
  }
}
console.log(`[check-terms] ${total} term(s) checked in ${files.length} file(s): ${problems ? `${problems} problem(s)` : 'all clean'}`);
process.exit(problems ? 1 : 0);
