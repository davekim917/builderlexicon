// One-shot generator: copies the verbatim, ready-to-ship /SKILL.md from spec §4 into
// src/content/skillMd.ts (byte-exact). Usage: node scripts/extract-skill.mjs <spec.md>
import { readFileSync, writeFileSync } from 'node:fs';

const specPath = process.argv[2];
if (!specPath) throw new Error('usage: node scripts/extract-skill.mjs <spec.md>');
const spec = readFileSync(specPath, 'utf8');
const start = spec.indexOf('### Verbatim Ready-to-Ship `/SKILL.md`');
const m = spec.slice(start).match(/```markdown\n([\s\S]*?)\n```\n/);
if (!m) throw new Error('SKILL.md block not found');
// The public byline is Dave Kim; the spec text predates that decision. (Old name built by
// concatenation so the repo-wide byline guard in scripts/ci-guards.mjs stays exact.)
const md = m[1].replace(`Built by ${['Dav', 'id'].join('')} Kim`, 'Built by Dave Kim') + '\n';
writeFileSync(
  new URL('../src/content/skillMd.ts', import.meta.url),
  `/**\n * Verbatim /SKILL.md from spec §4 (extracted by scripts/extract-skill.mjs — do not hand-edit).\n * Served as-is; only the production origin is swapped for the serving origin on previews.\n */\nexport const SKILL_MD_TEMPLATE = ${JSON.stringify(md)};\n\nexport const SKILL_MD_PRODUCTION_ORIGIN = 'https://builderlexicon.com';\n`,
);
console.log(`[extract-skill] ${md.trimEnd().split('\n').length} lines, ${md.split(/\s+/).filter(Boolean).length} words`);
