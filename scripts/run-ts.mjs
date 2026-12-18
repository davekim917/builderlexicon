// Runs a TypeScript script (bundled with esbuild, so it shares the app's bundler-style imports).
// Usage: node scripts/run-ts.mjs scripts/build-index.ts
import { build } from 'esbuild';
import { mkdirSync } from 'node:fs';
import { basename } from 'node:path';
import { pathToFileURL } from 'node:url';

const entry = process.argv[2];
if (!entry) throw new Error('usage: node scripts/run-ts.mjs <script.ts>');
mkdirSync('node_modules/.cache/run-ts', { recursive: true });
const outfile = `node_modules/.cache/run-ts/${basename(entry, '.ts')}.mjs`;
await build({ entryPoints: [entry], outfile, bundle: true, platform: 'node', format: 'esm', target: 'node20', packages: 'external', logLevel: 'warning', jsx: 'automatic' });
await import(pathToFileURL(outfile).href + `?t=${Date.now()}`);
