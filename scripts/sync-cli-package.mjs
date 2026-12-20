// Renders the "builderlexicon" npm package binary from the single CLI source (src/lib/cliSource.ts) with the
// production origin and BRAND values, and keeps packages/cli/package.json's version equal to BRAND.version.
// Usage: node scripts/sync-cli-package.mjs [--write]   write packages/cli/bin/builderlexicon.mjs (+ version, mode 755)
//        node scripts/sync-cli-package.mjs --check     exit 1 if either is missing, out of sync, still holds a
//                                                      __BUILDERLEXICON_*__ placeholder, or (non-Windows) is not executable (CI)
import { build } from 'esbuild';
import { chmodSync, existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const mode = process.argv.slice(2);
const unknown = mode.filter((a) => a !== '--check' && a !== '--write');
if (unknown.length || (mode.includes('--check') && mode.includes('--write'))) {
  console.error(`[cli:sync] usage: node scripts/sync-cli-package.mjs [--write | --check] (got ${mode.join(' ')})`);
  process.exit(2);
}
const check = mode.includes('--check');

const bundled = await build({
  stdin: { contents: "export { renderCliScript } from './src/lib/cliSource'; export { BRAND } from './src/config/brand';", resolveDir: root, loader: 'ts' },
  bundle: true,
  write: false,
  platform: 'node',
  format: 'esm',
  logLevel: 'warning',
});
const { renderCliScript, BRAND } = await import(`data:text/javascript;base64,${Buffer.from(bundled.outputFiles[0].text).toString('base64')}`);

const binPath = resolve(root, 'packages/cli/bin/builderlexicon.mjs');
const pkgPath = resolve(root, 'packages/cli/package.json');
const rel = (p) => relative(root, p);
const expected = renderCliScript(BRAND.productionOrigin);
const PLACEHOLDER_RE = /__BUILDERLEXICON_[A-Z0-9_]+__/g;
const placeholders = (text) => [...new Set(text.match(PLACEHOLDER_RE) ?? [])];
// Every placeholder in the source must have a value in renderCliScript; an unfilled one would ship literally.
const unrendered = placeholders(expected);
if (unrendered.length) {
  console.error(`[cli:sync] ✗ renderCliScript left placeholder(s) unfilled: ${unrendered.join(', ')} (src/lib/cliSource.ts)`);
  process.exit(1);
}
if (!existsSync(pkgPath)) {
  console.error(`[cli:sync] ${rel(pkgPath)} is missing`);
  process.exit(1);
}
const pkgText = readFileSync(pkgPath, 'utf8');
const pkg = JSON.parse(pkgText);

if (check) {
  const problems = [];
  if (!existsSync(binPath)) problems.push(`${rel(binPath)} is missing`);
  else {
    const actual = readFileSync(binPath, 'utf8');
    if (actual !== expected) problems.push(`${rel(binPath)} differs from src/lib/cliSource.ts rendered for ${BRAND.productionOrigin}`);
    const left = placeholders(actual);
    if (left.length) problems.push(`${rel(binPath)} still contains placeholder(s) ${left.join(', ')}`);
    const mode = statSync(binPath).mode;
    if (process.platform !== 'win32' && (mode & 0o111) !== 0o111) problems.push(`${rel(binPath)} is not executable (mode ${(mode & 0o777).toString(8)}; expected 755)`);
  }
  if (pkg.version !== BRAND.version) problems.push(`${rel(pkgPath)} version ${pkg.version} ≠ BRAND.version ${BRAND.version} (src/config/brand.ts)`);
  if (problems.length) {
    for (const p of problems) console.error(`[cli:sync] ✗ ${p}`);
    console.error('[cli:sync] run `npm run cli:sync` and commit the result');
    process.exit(1);
  }
  console.log(`[cli:sync] ✓ ${rel(binPath)} matches src/lib/cliSource.ts; package version ${pkg.version} = BRAND.version`);
} else {
  const changed = [];
  if (!existsSync(binPath) || readFileSync(binPath, 'utf8') !== expected) {
    mkdirSync(dirname(binPath), { recursive: true });
    writeFileSync(binPath, expected);
    changed.push(rel(binPath));
  }
  chmodSync(binPath, 0o755);
  if (pkg.version !== BRAND.version) {
    pkg.version = BRAND.version;
    writeFileSync(pkgPath, `${JSON.stringify(pkg, null, 2)}\n`);
    changed.push(`${rel(pkgPath)} (version → ${BRAND.version})`);
  }
  console.log(changed.length ? `[cli:sync] wrote ${changed.join(', ')}` : '[cli:sync] already in sync');
}
