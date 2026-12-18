// One-shot generator: extracts the 14 concrete archetype example configs from spec §3 into
// src/components/demos/fixtures.ts, verbatim (JSON parsed, not retyped).
// Usage: node scripts/extract-fixtures.mjs <path-to-spec.md>
import { readFileSync, writeFileSync } from 'node:fs';

const specPath = process.argv[2];
if (!specPath) throw new Error('usage: node scripts/extract-fixtures.mjs <spec.md>');
const spec = readFileSync(specPath, 'utf8');
const section = spec.slice(spec.indexOf('### Concrete JSON Example Configs'), spec.indexOf('### Interaction, Accessibility'));
const re = /#### \d+\. `([a-z-]+)` \(Example: `([a-z0-9-]+)`\)\n```json\n([\s\S]*?)\n```/g;
const out = [];
for (const m of section.matchAll(re)) {
  const config = JSON.parse(m[3]);
  if (config.archetype !== m[1]) throw new Error(`archetype mismatch for ${m[1]}`);
  out.push({ archetype: m[1], exampleSlug: m[2], config });
}
if (out.length !== 14) throw new Error(`expected 14 example configs, found ${out.length}`);

const body = out
  .map((o) => `  ${JSON.stringify(o.archetype)}: {\n    exampleSlug: ${JSON.stringify(o.exampleSlug)},\n    config: ${JSON.stringify(o.config, null, 2).replace(/\n/g, '\n    ')},\n  },`)
  .join('\n');

writeFileSync(
  new URL('../src/components/demos/fixtures.ts', import.meta.url),
  `/**
 * Canonical sample DemoConfig per archetype: the 14 concrete examples from spec §3, extracted
 * verbatim by scripts/extract-fixtures.mjs. Smoke tests mount every archetype with these.
 */
import type { DemoArchetypeId, DemoConfigFor } from '../../data/types';

export const ARCHETYPE_FIXTURES: { [A in DemoArchetypeId]: { exampleSlug: string; config: DemoConfigFor<A> } } = {
${body}
};
`,
);
console.log(out.map((o) => `${o.archetype} <- ${o.exampleSlug}`).join('\n'));
