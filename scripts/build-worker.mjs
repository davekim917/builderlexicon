// Bundles src/worker.ts into a single ES module at dist/worker.js for Cloudflare Workers.
// Refuses to build from a stub or stale client bundle: the inlined bundle must be the exact
// dist/client output (same content hash) or SSR markup and client code could diverge.
import { build } from 'esbuild';
import { createHash } from 'node:crypto';
import { gzipSync } from 'node:zlib';
import { readFileSync, renameSync } from 'node:fs';

const generated = readFileSync('src/generated/clientBundle.ts', 'utf8');
if (/IS_STUB = true/.test(generated)) throw new Error('[build-worker] refusing to build: clientBundle.ts is the stub. Run `npm run build`.');
const js = readFileSync('dist/client/assets/app.js', 'utf8');
const css = readFileSync('dist/client/assets/app.css', 'utf8');
const hash = createHash('sha256').update(js).update(css).digest('hex').slice(0, 12);
if (!generated.includes(`BUNDLE_HASH = ${JSON.stringify(hash)}`)) {
  throw new Error('[build-worker] clientBundle.ts does not match dist/client (stale embed). Run `npm run build`.');
}

await build({
  entryPoints: ['src/worker.ts'],
  outfile: 'dist/worker.tmp.js',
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
renameSync('dist/worker.tmp.js', 'dist/worker.js');

const out = readFileSync('dist/worker.js');
const gz = gzipSync(out, { level: 9 }).length;
console.log(`[build-worker] dist/worker.js ${(out.length / 1024).toFixed(1)} KiB raw · ${(gz / 1024).toFixed(1)} KiB gzip`);
