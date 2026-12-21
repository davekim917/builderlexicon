/**
 * Step 1 offline CLI runner for hybrid lexical + Workers AI embedding grounding.
 * Supports single-query mode (`--query "..."`) or batch JSONL mode (`--jsonl <path>`),
 * with model-and-dimension-scoped incremental query-embedding cache and strict input validation.
 *
 * Examples:
 *   node scripts/run-ts.mjs scripts/ground-hybrid.ts --index-dir <dir> --query "keep only the latest row per id" --max-terms 4
 *   node scripts/run-ts.mjs scripts/ground-hybrid.ts --index-dir <dir> --jsonl tasks.jsonl --max-terms 4 --cache query-cache.json
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { TERMS } from '../src/data/terms';
import {
  computeCatalogEmbeddingHash,
  embedViaCloudflareRest,
  hydrateEmbeddingIndex,
  validateAndNormalizeVector,
  type EmbeddingIndexMeta,
} from '../src/lib/embeddings';
import { prepareHybridQueries, reframeRequestWithEmbedding } from '../src/lib/lexicon';

const DEFAULT_INDEX_DIR = process.env.BUILDERLEXICON_EMBEDDINGS_DIR ?? '.cache/embeddings';

async function main() {
  const args = process.argv.slice(2);
  const arg = (flag: string): string | undefined => {
    const i = args.indexOf(flag);
    if (i < 0) return undefined;
    const val = args[i + 1];
    if (!val || val.startsWith('--')) throw new Error(`[ground-hybrid] missing value for ${flag}`);
    return val;
  };
  const indexDir = arg('--index-dir') ?? DEFAULT_INDEX_DIR;
  const maxTermsRaw = arg('--max-terms') ?? '6';
  const maxTerms = Number(maxTermsRaw);
  if (!Number.isInteger(maxTerms) || maxTerms < 3 || maxTerms > 12) {
    throw new Error(`[ground-hybrid] --max-terms must be an integer between 3 and 12 (got "${maxTermsRaw}")`);
  }
  const queryArg = arg('--query');
  const jsonlPath = arg('--jsonl');
  const cachePath = arg('--cache');
  const apiTokenEnv = arg('--api-token-env');
  const apiToken = apiTokenEnv ? process.env[apiTokenEnv] : undefined;
  const accountId = process.env.CLOUDFLARE_ACCOUNT_ID;

  if (!queryArg && !jsonlPath) {
    throw new Error('Usage: ground-hybrid.ts (--query "<text>" | --jsonl <file>) [--max-terms 6] [--index-dir <dir>] [--cache <json>]');
  }
  if (queryArg && jsonlPath) {
    throw new Error('[ground-hybrid] pass either --query or --jsonl, not both');
  }

  const meta = JSON.parse(readFileSync(join(indexDir, 'embeddings-meta.json'), 'utf8')) as EmbeddingIndexMeta;
  const liveHash = computeCatalogEmbeddingHash(TERMS);
  if (meta.catalogHash !== liveHash) {
    throw new Error(`[ground-hybrid] stale embedding index (${meta.catalogHash} !== live ${liveHash}); rebuild with scripts/build-embeddings.ts`);
  }
  const bin = new Uint8Array(readFileSync(join(indexDir, 'embeddings-int8.bin')));
  const index = hydrateEmbeddingIndex(meta, bin);

  const items: Array<{ id: string; prompt: string }> = [];
  if (queryArg !== undefined) {
    if (!queryArg.trim()) throw new Error('[ground-hybrid] --query must be non-empty');
    items.push({ id: 'query_1', prompt: queryArg });
  } else {
    const rawLines = readFileSync(jsonlPath!, 'utf8').split('\n');
    for (let i = 0; i < rawLines.length; i++) {
      const line = rawLines[i].trim();
      if (!line) continue;
      const lineNo = i + 1;
      let parsed: unknown;
      try {
        parsed = JSON.parse(line);
      } catch (err) {
        throw new Error(`[ground-hybrid] malformed JSON at ${jsonlPath}:${lineNo}: ${err instanceof Error ? err.message : String(err)}`);
      }
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        throw new Error(`[ground-hybrid] expected JSON object at ${jsonlPath}:${lineNo}`);
      }
      const row = parsed as Record<string, unknown>;
      const rawPrompt = row.prompt ?? row.request ?? row.query;
      if (typeof rawPrompt !== 'string' || !rawPrompt.trim()) {
        throw new Error(`[ground-hybrid] missing or empty prompt/request/query string at ${jsonlPath}:${lineNo}`);
      }
      const id = typeof row.id === 'string' && row.id.trim() ? row.id : typeof row.id === 'number' ? String(row.id) : `row_${lineNo}`;
      items.push({ id, prompt: rawPrompt });
    }
  }

  const cacheKey = (text: string) => `${meta.model}::${meta.dims}::${text}`;
  let rawCache: Record<string, unknown> = {};
  if (cachePath && existsSync(cachePath)) {
    const parsedCache: unknown = JSON.parse(readFileSync(cachePath, 'utf8'));
    if (!parsedCache || typeof parsedCache !== 'object' || Array.isArray(parsedCache)) {
      throw new Error(`[ground-hybrid] invalid cache file ${cachePath}: expected a JSON object`);
    }
    rawCache = parsedCache as Record<string, unknown>;
  }
  const validCache: Record<string, number[]> = {};
  for (const [k, v] of Object.entries(rawCache)) {
    if (!k.startsWith(`${meta.model}::${meta.dims}::`)) continue;
    validCache[k] = Array.from(validateAndNormalizeVector(v, meta.dims, `cache["${k.slice(0, 64)}"]`));
  }

  const formattedBatches = items.map((it) => prepareHybridQueries(it.prompt, meta.queryInstruction));
  const missingTexts = [...new Set(formattedBatches.flat().filter((t) => !validCache[cacheKey(t)]))];

  if (missingTexts.length) {
    if (!accountId) throw new Error('[ground-hybrid] CLOUDFLARE_ACCOUNT_ID is required to embed uncached queries');
    for (let i = 0; i < missingTexts.length; i += 32) {
      const slice = missingTexts.slice(i, i + 32);
      const vecs = await embedViaCloudflareRest(slice, { accountId, model: meta.model, apiToken, expectedDims: meta.dims });
      slice.forEach((text, k) => {
        const key = cacheKey(text);
        const arr = Array.from(vecs[k]);
        validCache[key] = arr;
        rawCache[key] = arr;
      });
      if (cachePath) writeFileSync(cachePath, JSON.stringify(rawCache));
    }
  }

  if (queryArg !== undefined) {
    const batch = formattedBatches[0];
    const vecs = batch.length ? batch.map((t) => validCache[cacheKey(t)]) : null;
    const res = reframeRequestWithEmbedding(items[0].prompt, index, vecs, { maxTerms });
    console.log(JSON.stringify(res, null, 2));
    return;
  }

  for (let i = 0; i < items.length; i++) {
    const batch = formattedBatches[i];
    const vecs = batch.length ? batch.map((t) => validCache[cacheKey(t)]) : null;
    const res = reframeRequestWithEmbedding(items[i].prompt, index, vecs, { maxTerms });
    console.log(JSON.stringify({ id: items[i].id, ...res }));
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
