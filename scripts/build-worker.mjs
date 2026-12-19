// Bundles src/worker.ts into a single ES module at dist/worker.js for Cloudflare Workers.
// Refuses to build from a stub or stale asset manifest: BUNDLE_HASH must match dist/client/assets/
// so SSR markup and static client assets never diverge.
import { build } from 'esbuild';
import { createHash } from 'node:crypto';
import { gzipSync } from 'node:zlib';
import { readFileSync, renameSync } from 'node:fs';
import { resolve } from 'node:path';

const generated = readFileSync('src/generated/clientBundle.ts', 'utf8');
if (/IS_STUB = true/.test(generated)) throw new Error('[build-worker] refusing to build: clientBundle.ts is the stub. Run `npm run build`.');
const js = readFileSync('dist/client/assets/app.js', 'utf8');
const css = readFileSync('dist/client/assets/app.css', 'utf8');
const hash = createHash('sha256').update(js).update(css).digest('hex').slice(0, 12);
if (!generated.includes(`BUNDLE_HASH = ${JSON.stringify(hash)}`)) {
  throw new Error('[build-worker] clientBundle.ts does not match dist/client (stale manifest). Run `npm run build`.');
}

const workerSearchIndexPath = resolve('src/lib/workerSearchIndex.ts');
const reactDomServerLegacyPath = resolve('node_modules/react-dom/cjs/react-dom-server-legacy.browser.production.js');

/** Worker-only bundle trims: avoid duplicating searchIndex.ts and drop unused streaming SSR. */
const workerTrimPlugin = {
  name: 'worker-trim',
  setup(b) {
    // Worker already bundles TERMS + SYNONYMS; derive SEARCH_INDEX & CARD_ARCHETYPES from them
    // instead of duplicating 296 KiB of src/generated/searchIndex.ts.
    b.onResolve({ filter: /generated\/searchIndex(\.ts)?$/ }, () => ({ path: workerSearchIndexPath }));
    // src/ssr/document.tsx only calls renderToString (never renderToReadableStream); avoid bundling
    // the 107 KiB react-dom-server.edge.production.js streaming runtime.
    b.onResolve({ filter: /^react-dom\/server$/ }, () => ({ path: reactDomServerLegacyPath }));
  },
};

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
  plugins: [workerTrimPlugin],
  logLevel: 'warning',
});
renameSync('dist/worker.tmp.js', 'dist/worker.js');

const out = readFileSync('dist/worker.js');
const gz = gzipSync(out, { level: 9 }).length;
console.log(`[build-worker] dist/worker.js ${(out.length / 1024).toFixed(1)} KiB raw · ${(gz / 1024).toFixed(1)} KiB gzip`);
