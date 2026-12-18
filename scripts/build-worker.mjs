// Bundles src/worker.ts into a single ES module at dist/worker.js for Cloudflare Workers.
import { build } from 'esbuild';
import { gzipSync } from 'node:zlib';
import { readFileSync } from 'node:fs';

await build({
  entryPoints: ['src/worker.ts'],
  outfile: 'dist/worker.js',
  bundle: true,
  format: 'esm',
  platform: 'neutral',
  target: 'es2022',
  conditions: ['workerd', 'worker', 'browser'],
  mainFields: ['module', 'main'],
  minify: true,
  legalComments: 'none',
  define: { 'process.env.NODE_ENV': '"production"' },
  jsx: 'automatic',
  logLevel: 'warning',
});

const generated = readFileSync('src/generated/clientBundle.ts', 'utf8');
const out = readFileSync('dist/worker.js');
const gz = gzipSync(out, { level: 9 }).length;
console.log(`[build-worker] dist/worker.js ${(out.length / 1024).toFixed(1)} KiB raw · ${(gz / 1024).toFixed(1)} KiB gzip`);
if (/IS_STUB = true/.test(generated)) throw new Error('[build-worker] refusing to ship: clientBundle.ts is the stub. Run `npm run build`.');
