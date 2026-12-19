// Appends v3 spec §3.3 rows to src/data/catalog.ts for the given domains (idempotent: rows already in
// the catalog are skipped). slug, title, domain and archetype come from the spec table; the voice tag
// comes from the authored term's voiceLineage.primaryVoice, because the v3 table names only the voice
// (e.g. "Joe Reis") and authors add the "· <tradition>" suffix. Fails loud if a spec row has no live
// term, its title or archetype disagrees with the spec, or its voice tag resolves to no registered voice.
// Usage: node scripts/extract-catalog-v3.mjs <v3-spec.md> <domain-slug>...
import { build } from 'esbuild';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const [specPath, ...domains] = process.argv.slice(2);
if (!specPath || !domains.length) throw new Error('usage: node scripts/extract-catalog-v3.mjs <v3-spec.md> <domain-slug>...');
const root = process.cwd();
const catalogPath = resolve(root, 'src/data/catalog.ts');

const dir = resolve(root, 'node_modules/.cache/extract-catalog-v3');
mkdirSync(dir, { recursive: true });
const outfile = resolve(dir, `terms-${process.pid}.mjs`);
await build({
  stdin: { contents: `export { TERMS } from './src/data/terms'; export { voiceIdForLineage } from './src/data/voices';`, resolveDir: root, loader: 'ts' },
  outfile, bundle: true, platform: 'node', format: 'esm', target: 'node20', packages: 'external', logLevel: 'warning', jsx: 'automatic',
});
const { TERMS, voiceIdForLineage } = await import(pathToFileURL(outfile).href);
rmSync(outfile, { force: true });
const live = new Map(TERMS.map((t) => [t.slug, t]));

const spec = readFileSync(specPath, 'utf8');
const start = spec.indexOf('### 3.3');
const end = spec.indexOf('## Part 4');
if (start < 0 || end < 0) throw new Error('v3 spec §3.3 / Part 4 headings not found');
const specRows = [];
for (const part of spec.slice(start, end).split(/(?=^### \d+\. )/m).slice(1)) {
  const domain = part.match(/\(`([a-z-]+)`\)/)?.[1];
  if (!domains.includes(domain)) continue;
  for (const m of part.matchAll(/^\| `([a-z0-9-]+)` \| (.+?) \| .+? \| .+? \| .+? \| `([a-z-]+)` \|$/gm)) {
    specRows.push({ slug: m[1], term: m[2].trim(), domain, archetype: m[3] });
  }
}
for (const d of domains) if (!specRows.some((r) => r.domain === d)) throw new Error(`no v3 §3.3 rows for domain ${d}`);

const src = readFileSync(catalogPath, 'utf8');
const rowRe = /^ {2}\["([a-z0-9-]+)", .*?, "([a-z-]+)", .*\],$/gm;
const existing = new Map([...src.matchAll(rowRe)].map((m) => [m[1], m[2]]));
const problems = [];
const added = new Map();
for (const r of specRows) {
  if (existing.has(r.slug)) continue;
  const t = live.get(r.slug);
  if (!t) { problems.push(`${r.slug}: no live term`); continue; }
  if (t.domain !== r.domain) problems.push(`${r.slug}: live domain ${t.domain} ≠ spec ${r.domain}`);
  if (t.term !== r.term) problems.push(`${r.slug}: live title "${t.term}" ≠ spec "${r.term}"`);
  if (t.demoConfig.archetype !== r.archetype) problems.push(`${r.slug}: live archetype ${t.demoConfig.archetype} ≠ spec ${r.archetype}`);
  const voice = t.voiceLineage.primaryVoice;
  if (!voiceIdForLineage(voice)) problems.push(`${r.slug}: voice tag "${voice}" resolves to no registered voice`);
  const line = `  [${[r.slug, r.term, r.domain, voice, r.archetype].map((v) => JSON.stringify(v)).join(', ')}],`;
  added.set(r.domain, [...(added.get(r.domain) ?? []), line]);
}
if (problems.length) {
  console.error(problems.join('\n'));
  process.exit(1);
}

// Insert each domain's new rows right after that domain's last existing row (keeps the file grouped).
const lines = src.split('\n');
for (const [domain, rows] of added) {
  let last = -1;
  lines.forEach((l, i) => { if (l.startsWith('  ["') && l.includes(`, ${JSON.stringify(domain)}, `)) last = i; });
  if (last < 0) throw new Error(`no existing catalog rows for ${domain}`);
  lines.splice(last + 1, 0, ...rows);
}
const total = existing.size + [...added.values()].reduce((n, r) => n + r.length, 0);
let out = lines.join('\n');
out = out.replace(/^\/\*\*\n[\s\S]*?\*\/\n/, `/**
 * Master catalog index: ${total} slugs with their domain, voice/lineage tag and demo archetype.
 * v2 rows (384) were generated from the v2 spec §6 table by scripts/extract-catalog.mjs; v3 rows are
 * appended per domain from the v3 spec §3.3 tables by scripts/extract-catalog-v3.mjs — do not hand-edit.
 * Live terms must match their row exactly (tests/data.test.ts); synonym targets and cross-references
 * may point at planned slugs that later batches will author.
 */
`);
writeFileSync(catalogPath, out);
console.log(`[extract-catalog-v3] added ${total - existing.size} rows (${[...added].map(([d, r]) => `${d} +${r.length}`).join(', ') || 'none'}) → ${total} total`);
