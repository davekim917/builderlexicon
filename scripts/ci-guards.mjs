// CI guards (v3 spec §4.4): catalog integrity, voice taxonomy, payload budgets, SSR pagination and
// public-copy guardrails, checked against the real router and the built client bundle.
// Usage: npm run ci:check  (builds first; this script refuses to run against the stub bundle).
import { build } from 'esbuild';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, rmSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { gzipSync } from 'node:zlib';

const root = process.cwd();
const ORIGIN = 'https://builderlexicon.com';
// indexGz: raised to 185 KiB as the catalog expands to 25 domains (1,200+ terms across
// data, AI, software, security, product/design, creative, game dev, finance and quant); packed format 2 keeps per-term
// gzip cost ~0.10 KiB/term.
const BUDGET = { indexGz: 185 * 1024, ssrGz: 150 * 1024, skillLines: 60 };
/** v3 spec §1.3 taxonomy, verbatim — the independent contract src/data/voices.ts must match. */
const SPEC_TAXONOMY = {
  'joe-reis': ['data-engineering', 'Data lifecycle & pipelines'],
  'martin-kleppmann': ['data-engineering', 'Distributed streams & storage'],
  'kimball-inmon-linstedt': ['data-modeling-architecture', 'Star schema, 3NF & Data Vault'],
  'tristan-handy-dbt': ['analytics-engineering', 'SQL models & semantic layers'],
  'chad-sanderson': ['data-governance-contracts-quality', 'Data contracts & shift-left'],
  'kohavi-pearl': ['statistics-experimentation-causal', 'A/B tests & causal DAGs'],
  'rob-hyndman': ['forecasting-time-series', 'Forecasting & time series'],
  'andrew-ng': ['machine-learning-deep-learning', 'Data-centric ML & error analysis'],
  'andrej-karpathy': ['ai-engineering-llms', 'LLMs, tokenization & context'],
  'huyen-husain-yan-liu': ['ai-engineering-llms', 'ML systems, RAG & AI evals'],
  'harness-engineering': ['agentic-systems-evals', 'Skills, hooks & agent loops'],
  'context-security-practitioners': ['agentic-systems-evals', 'Context isolation & prompt security'],
  'brian-balfour-reforge': ['product-behavior-analytics', 'Growth loops, retention & funnels'],
  'peter-fader': ['customer-segmentation-churn-clv', 'Customer base audits & CLV'],
  'sharp-binet': ['ecommerce-retail-marketing-analytics', 'Brand growth, MMM & attribution'],
  // Post-v3 additions (approved voice registry entries, not in the v3 §1.3 table).
  'rachitsky-saarinen': ['product-management', 'Product leadership & craft shipping'],
  'torres-singer': ['product-management', 'Continuous discovery & Shape Up'],
  'abramov-comeau': ['frontend-ui-engineering', 'React & CSS mental models'],
  'kowalski-freiberg': ['frontend-ui-engineering', 'Design engineering, motion & craft'],
  'addy-osmani': ['frontend-ui-engineering', 'Web performance & Core Web Vitals'],
  'leach-brooker': ['backend-apis-architecture', 'APIs, Postgres reliability & overload'],
  'ousterhout-fowler': ['backend-apis-architecture', 'Deep modules, refactoring & migrations'],
  'hightower-google-sre': ['systems-design-infra', 'Cloud infra, SLOs & error budgets'],
  'charity-majors': ['systems-design-infra', 'Observability & high-cardinality events'],
  'owasp-security-engineering': ['security-appsec', 'AppSec, threat modeling & crypto'],
  'norman-wroblewski-design': ['ui-ux-design', 'UX craft, accessibility & tokens'],
  'damodaran-buffett': ['financial-analysis-investing', 'Valuation, corporate finance & VC'],
  'bogle-fama-portfolio': ['financial-analysis-investing', 'Portfolios, factors & tax-aware investing'],
  'lopez-de-prado-thorp': ['algorithmic-quant-trading', 'Quant backtests, execution & risk'],
  'ai-creative-direction': ['ai-image-video-generation', 'AI imaging, video & direction'],
  'meadows-ontology-systems': ['ontology-knowledge-graphs', 'Ontologies, GraphRAG & loops'],
  'thomas-johnston-motion': ['motion-visual-design', 'Animation, grids & graphic design'],
  'tufte-munzner-viz': ['data-visualization', 'Visual encoding & honest charts'],
  'carmack-nystrom-gamedev': ['game-dev-graphics', 'Game loops, shaders & netcode'],
};
const VOICE_COUNT = Object.keys(SPEC_TAXONOMY).length;
// Built by concatenation so the repo-wide guardrail scans never match this file.
const FORBIDDEN = [new RegExp(['madison', 'reed'].join('[\\s-]?'), 'i'), new RegExp(['illy', 'sium'].join(''), 'i')];
const WRONG_NAME = new RegExp(['Dav', 'id Kim'].join(''), 'i');
const PRICING = [
  /\$\s?\d[\d,.]*k?\s*(\/|per)\s*(hr|hour|day|week|mo|month|yr|year|seat|user)\b/i,
  /\$\/(hr|hour|mo|month)\b/i,
  /\b(hourly|daily|day|monthly) rate\b/i,
  /\b(our|see|view) pricing\b|\bpricing (page|tables?|tiers?)\b/i,
  /\b(starting|starts) at \$\d/i,
  /\b(retainer|package|engagement) (from|at|for) \$\d/i,
];

const generated = readFileSync(resolve(root, 'src/generated/clientBundle.ts'), 'utf8');
if (/IS_STUB = true/.test(generated)) {
  console.error('[ci-guards] src/generated/clientBundle.ts is the stub — run `npm run build` first (npm run ci:check does).');
  process.exit(1);
}

const entry = `
export { TERMS } from './src/data/terms';
export { VOICES, VOICE_TAXONOMY_ORDER } from './src/data/voices';
export { DISCIPLINES, DOMAINS, DOMAIN_IDS } from './src/data/domains';
export { LexiconTermSchema } from './src/data/schema';
export { ARCHETYPE_LABELS } from './src/components/demos/labels';
export { COMPACT_ENTRY_KEYS, CLIENT_SHORT_MAX, CLIENT_INDEX_FORMAT, unpackClientIndex } from './src/lib/search/clientIndex';
export { handle } from './src/router';
`;
const dir = resolve(root, 'node_modules/.cache/ci-guards');
mkdirSync(dir, { recursive: true });
const outfile = resolve(dir, `guards-${process.pid}.mjs`);
await build({ stdin: { contents: entry, resolveDir: root, loader: 'ts' }, outfile, bundle: true, platform: 'node', format: 'esm', target: 'node20', packages: 'external', logLevel: 'warning', jsx: 'automatic' });
const mod = await import(pathToFileURL(outfile).href);
rmSync(outfile, { force: true });
const { TERMS, VOICES, VOICE_TAXONOMY_ORDER, DISCIPLINES, DOMAINS, DOMAIN_IDS, LexiconTermSchema, ARCHETYPE_LABELS, COMPACT_ENTRY_KEYS, CLIENT_SHORT_MAX, CLIENT_INDEX_FORMAT, unpackClientIndex, handle } = mod;

let failures = 0;
const results = [];
function check(name, fn) {
  const problems = [];
  let detail = '';
  try {
    detail = fn((msg) => problems.push(msg)) ?? '';
    if (detail instanceof Promise) problems.push('async check: its failures would be lost, so await outside and pass the result in');
  } catch (e) {
    problems.push(`threw: ${e instanceof Error ? e.stack : e}`);
  }
  failures += problems.length ? 1 : 0;
  results.push(`${problems.length ? '✗' : '✓'} ${name}${detail ? ` — ${detail}` : ''}`);
  for (const p of problems.slice(0, 20)) results.push(`    ${p}`);
  if (problems.length > 20) results.push(`    … ${problems.length - 20} more`);
}
const get = async (path) => handle(new Request(`${ORIGIN}${path}`));
const gz = (s) => gzipSync(s, { level: 9 }).length;
const kb = (n) => `${(n / 1024).toFixed(1)} KiB`;

// 1. Slugs: unique, and every address ever published still opens a term: live, or a 301 to the term that absorbed or replaced it.
const published = JSON.parse(readFileSync(resolve(root, 'scripts/published-slugs.json'), 'utf8'));
const liveSlugs = new Set(TERMS.map((t) => t.slug));
const moved = [];
for (const slug of published.filter((s) => !liveSlugs.has(s))) {
  const r = await get(`/terms/${slug}`);
  moved.push({ slug, status: r.status, to: r.headers.get('location')?.replace('/terms/', '') });
}
check('unique slugs + 0 dead published slugs', (fail) => {
  const seen = new Set();
  for (const t of TERMS) {
    if (seen.has(t.slug)) fail(`duplicate slug ${t.slug}`);
    seen.add(t.slug);
  }
  if (published.length < 1324) fail(`scripts/published-slugs.json has ${published.length} slugs (it only grows; expected at least 1324)`);
  for (const s of liveSlugs) if (!published.includes(s)) fail(`${s} is live but missing from scripts/published-slugs.json, so a later rename could break its address`);
  for (const { slug, status, to } of moved) if (status !== 301 || !liveSlugs.has(to)) fail(`published slug neither live nor redirected: ${slug} (${status} → ${to})`);
  return `${TERMS.length} live, ${published.length}/${published.length} published slugs open (${moved.length} redirected)`;
});

// 2. Demo archetypes: every config validates against the Zod contract and uses one of the 14 archetypes.
check('demo archetype enum (14) + schema', (fail) => {
  const allowed = Object.keys(ARCHETYPE_LABELS);
  if (allowed.length !== 14) fail(`archetype registry has ${allowed.length} entries (expected 14)`);
  const used = new Set();
  for (const t of TERMS) {
    const a = t.demoConfig?.archetype;
    if (!allowed.includes(a)) fail(`${t.slug}: unknown archetype ${a}`);
    used.add(a);
    const r = LexiconTermSchema.safeParse(t);
    if (!r.success) for (const i of r.error.issues) fail(`${t.slug}: ${i.path.join('.')}: ${i.message}`);
  }
  for (const a of allowed) if (!used.has(a)) fail(`archetype ${a} has no live term`);
  return `${used.size}/14 archetypes in use`;
});

// 3. Voice taxonomy: exactly the SPEC_TAXONOMY voices, primaryDomain + descriptor verbatim, counts sum to the catalog, no orphans.
check('voice taxonomy completeness + sum', (fail) => {
  const ids = VOICES.map((v) => v.id);
  const specCount = Object.keys(SPEC_TAXONOMY).length;
  if (ids.length !== specCount) fail(`${ids.length} voices (expected ${specCount} from SPEC_TAXONOMY)`);
  if (JSON.stringify([...VOICE_TAXONOMY_ORDER].sort()) !== JSON.stringify([...ids].sort())) fail('VOICE_TAXONOMY_ORDER does not list exactly the registered voices');
  for (const v of VOICES) {
    const spec = SPEC_TAXONOMY[v.id];
    if (!spec) fail(`${v.id}: not in the spec §1.3 table`);
    else {
      if (v.primaryDomain !== spec[0]) fail(`${v.id}: primaryDomain ${v.primaryDomain} ≠ spec ${spec[0]}`);
      if (v.descriptor !== spec[1]) fail(`${v.id}: descriptor "${v.descriptor}" ≠ spec "${spec[1]}"`);
    }
    if (!DOMAIN_IDS.includes(v.primaryDomain)) fail(`${v.id}: primaryDomain ${v.primaryDomain} is not a domain`);
    // Spec text says "2–4 words", but two of its own verbatim descriptors have 5 ("Star schema, 3NF & Data Vault",
    // "ML systems, RAG & AI evals"); the verbatim table wins, so the bound here is 2–5 words, "&" not counted.
    const words = (v.descriptor ?? '').split(/\s+/).filter((w) => w && w !== '&').length;
    if (words < 2 || words > 5) fail(`${v.id}: descriptor has ${words} words`);
  }
  const counts = new Map(ids.map((id) => [id, 0]));
  for (const t of TERMS) {
    const id = t.voiceLineage.voiceId;
    if (!counts.has(id)) fail(`${t.slug}: unregistered voiceId ${id}`);
    else counts.set(id, counts.get(id) + 1);
  }
  const sum = [...counts.values()].reduce((a, b) => a + b, 0);
  if (sum !== TERMS.length) fail(`voice counts sum to ${sum}, catalog has ${TERMS.length}`);
  for (const [id, n] of counts) if (!n) fail(`orphaned voice ${id} (0 terms)`);
  return `${ids.length} voices · Σ ${sum} = ${TERMS.length} terms · 0 orphans`;
});

// 4–7 need HTTP responses.
const skill = await (await get('/SKILL.md')).text();
check('/SKILL.md ≤ 60 lines', (fail) => {
  const lines = skill.replace(/\n$/, '').split('\n').length;
  if (lines > BUDGET.skillLines) fail(`${lines} lines`);
  return `${lines} lines`;
});

check('discipline taxonomy: every domain sits under a registered discipline; spotlight domains exist', (fail) => {
  const ids = new Set(DISCIPLINES.map((d) => d.id));
  if (ids.size !== DISCIPLINES.length) fail('duplicate discipline id');
  for (const d of DOMAINS) {
    if (!ids.has(d.discipline)) fail(`${d.id}: unregistered discipline ${d.discipline}`);
    if (typeof d.spotlight !== 'boolean') fail(`${d.id}: spotlight is not a boolean`);
  }
  const spotlight = DOMAINS.filter((d) => d.spotlight).length;
  if (!spotlight) fail('no spotlight domains: the hero would show none');
  return `${DISCIPLINES.length} disciplines · ${spotlight} spotlight / ${DOMAINS.length} domains`;
});

const indexRes = await get('/api/search-index.json');
const indexBody = await indexRes.text();
check('/api/search-index.json packed format decodes to the compact schema + gzip budget', (fail) => {
  if (indexRes.status !== 200) fail(`status ${indexRes.status}`);
  if (!/application\/json/.test(indexRes.headers.get('content-type') ?? '')) fail('not application/json');
  const packed = JSON.parse(indexBody);
  if (packed.format !== CLIENT_INDEX_FORMAT) fail(`format ${packed.format} ≠ ${CLIENT_INDEX_FORMAT}`);
  let idx = {};
  try {
    idx = unpackClientIndex(packed);
  } catch (e) {
    fail(`does not decode: ${e.message}`);
  }
  if (idx.count !== TERMS.length || idx.entries?.length !== TERMS.length) fail(`count ${idx.count} / entries ${idx.entries?.length} ≠ ${TERMS.length}`);
  for (const [i, e] of (idx.entries ?? []).entries()) {
    if (JSON.stringify(Object.keys(e)) !== JSON.stringify(COMPACT_ENTRY_KEYS)) fail(`entry ${i}: keys ${Object.keys(e)}`);
    if (typeof e.sh !== 'string' || e.sh.length > CLIENT_SHORT_MAX) fail(`${e.s}: sh ${e.sh?.length} chars > ${CLIENT_SHORT_MAX}`);
    if (e.s !== TERMS[i].slug) fail(`entry ${i}: ${e.s} out of catalog order`);
    else if (e.d !== TERMS[i].domain || e.v !== TERMS[i].voiceLineage.voiceId) fail(`${e.s}: decoded domain/voice ${e.d}/${e.v} ≠ catalog`);
  }
  const raw = Buffer.byteLength(indexBody);
  const g = gz(indexBody);
  if (g >= BUDGET.indexGz) fail(`${kb(g)} gzip ≥ ${kb(BUDGET.indexGz)}`);
  return `${kb(raw)} raw · ${kb(g)} gzip (budget < ${kb(BUDGET.indexGz)})`;
});

const home = await (await get('/')).text();
check('homepage SSR: one drawing per topic, < 150 KB gzip', (fail) => {
  const drawn = [...home.matchAll(/<a href="\/domains\/([^"]+)"><svg class="tile-art"/g)].map((m) => m[1]);
  if (drawn.length !== DOMAINS.length || new Set(drawn).size !== DOMAINS.length) fail(`${drawn.length} topic drawings for ${DOMAINS.length} topics`);
  const g = gz(home);
  if (g >= BUDGET.ssrGz) fail(`${kb(g)} gzip`);
  if (/"definition"/.test(home)) fail('home HTML embeds full term records');
  return `${drawn.length} topics · ${kb(Buffer.byteLength(home))} raw · ${kb(g)} gzip`;
});

// Product-first cleanup: no consulting funnel, header byline, or retired generic card CTA on rendered pages.
const FUNNEL_PATTERNS = [/cal\.com\//, /davekim\.dev\/work/, /author-pill/, /consulting-block/, /See it live/i];
const funnelTermPath = `/terms/${TERMS[0].slug}`;
const funnelTerm = await (await get(funnelTermPath)).text();
check('rendered pages: 0 booking/work links, author pill, consulting block, or "See it live"', (fail) => {
  for (const [name, body] of [['/', home], [funnelTermPath, funnelTerm]]) {
    for (const re of FUNNEL_PATTERNS) if (re.test(body)) fail(`${re} in ${name}`);
  }
  return `/ and ${funnelTermPath}`;
});

let termPages = 0;
const deep = [];
for (const t of TERMS) {
  const r = await get(`/terms/${t.slug}`);
  if (r.status !== 200) deep.push(`/terms/${t.slug} → ${r.status}`);
  else termPages++;
  const j = await get(`/api/terms/${t.slug}.json`);
  if (j.status !== 200) deep.push(`/api/terms/${t.slug}.json → ${j.status}`);
  else if (!(await j.json()).demoConfig) deep.push(`/api/terms/${t.slug}.json lacks demoConfig`);
}
const oldTopicLink = (await get('/?domain=forecasting-time-series')).headers.get('location');
const sitemap = await (await get('/sitemap.xml')).text();
const pageRes = await get('/api/terms?limit=50&offset=0');
check('deep links, old topic links, sitemap, /api/terms pagination', (fail) => {
  for (const d of deep) fail(d);
  if (oldTopicLink !== '/domains/forecasting-time-series') fail(`?domain= link leads to ${oldTopicLink}`);
  const locs = (sitemap.match(/<loc>/g) ?? []).length;
  if (locs !== 1 + DOMAINS.length + TERMS.length) fail(`sitemap has ${locs} URLs`);
  if (pageRes.status !== 200) fail(`/api/terms → ${pageRes.status}`);
  return `${termPages}/${TERMS.length} term pages · sitemap ${locs} URLs`;
});

// 8. Repo-wide public-copy guardrails (tracked + untracked, not ignored).
const files = execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard'], { encoding: 'utf8' })
  .split('\n')
  .filter((f) => f && existsSync(f) && statSync(f).isFile() && !/\.(png|jpe?g|gif|ico|woff2?)$/.test(f) && f !== 'package-lock.json');
check('guardrails: 0 wrong author name, 0 confidential names, 0 public pricing', (fail) => {
  for (const f of files) {
    const text = readFileSync(f, 'utf8');
    if (WRONG_NAME.test(text)) fail(`wrong author name in ${f}`);
    for (const re of FORBIDDEN) if (re.test(text)) fail(`confidential name ${re} in ${f}`);
    if (f.startsWith('src/')) for (const re of PRICING) if (re.test(text)) fail(`pricing ${re} in ${f}`);
  }
  for (const [name, body] of [['/', home], ['/SKILL.md', skill]]) {
    if (WRONG_NAME.test(body)) fail(`wrong author name in ${name}`);
    for (const re of [...FORBIDDEN, ...PRICING]) if (re.test(body)) fail(`${re} in ${name}`);
  }
  return `${files.length} files + rendered / and /SKILL.md`;
});

// 9. Client bundle: no full catalog in the module graph or the built artifact.
const meta = await build({ entryPoints: [resolve(root, 'src/client.tsx')], bundle: true, write: false, metafile: true, format: 'esm', jsx: 'automatic', loader: { '.css': 'empty' }, outdir: dir, logLevel: 'error' });
const appJs = readFileSync(resolve(root, 'dist/client/assets/app.js'), 'utf8');
check('client bundle excludes the full catalog', (fail) => {
  const banned = /src\/data\/(terms\.ts|catalog\.ts|domains\/)|src\/generated\/lexiconIndex|src\/lib\/lexicon\.ts|src\/data\/auditRules/;
  for (const input of Object.keys(meta.metafile.inputs)) if (banned.test(input)) fail(`client graph imports ${input}`);
  for (const t of [TERMS[0], TERMS[TERMS.length - 1]]) if (appJs.includes(t.definition.slice(0, 60))) fail(`dist app.js embeds the definition of ${t.slug}`);
  return `dist app.js ${kb(Buffer.byteLength(appJs))} raw · ${kb(gz(appJs))} gzip`;
});

// 10. Drift-prone term counts: agent-readable text and static UI copy never quote a catalog size
// (standing rule: counts drift and force churn PRs). Live counts computed from runtime state
// (filter chips, "Showing N of M", result counts, voice-menu counts) are allowed; term definitions
// in src/data/domains/*.ts are out of scope.
const TERM_COUNT_PATTERNS = [
  /\b\d[\d,]*\+?\s+(?:live\s+|interactive\s+|total\s+)?(?:terms|entries|definitions|concepts)\b/i,
  /\b\d[\d,]*\s+(?:TERMS|ENTRIES)\b/,
  /\(\s*\d[\d,]*\s+terms?\s*\)/i,
];
// Source-only: domain and voice counts drift as domains ship (rendered text may carry computed counts).
const TAXONOMY_COUNT_PATTERN = /\b\d+[-\s](?:canonical\s+|practitioner\s+|founding\s+)?(?:domains?|voices?)\b/i;
const stripComments = (text) => text.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1');
const SOURCE_SURFACES = files.filter(
  (f) =>
    /^(README\.md|package\.json|wrangler\.jsonc)$/.test(f) ||
    /^src\/(content|app|ssr|mcp|config)\//.test(f) ||
    /^src\/(router|worker)\.ts$/.test(f) ||
    /^src\/lib\/(cliSource|prompt|promptCore)\.ts$/.test(f) ||
    /^packages\/cli\/(README\.md|package\.json)$/.test(f) ||
    /(^|\/)(llms\.txt|SKILL\.md)$/i.test(f) ||
    /^(\.claude-plugin|\.codex-plugin|\.antigravity-plugin|\.agents\/plugins|opencode)\//.test(f) ||
    /^(\.mcp\.json|mcp_config\.json)$/.test(f),
);
const eyebrowText = (html) =>
  [...html.matchAll(/<p class="eyebrow[^"]*"[^>]*>([\s\S]*?)<\/p>/g)].map((m) => m[1].replace(/<!--.*?-->/g, ''));
const MCP_HEADERS = { 'content-type': 'application/json', accept: 'application/json, text/event-stream' };
const mcpCall = async (id, method, params) =>
  (await handle(new Request(ORIGIN + '/mcp', { method: 'POST', headers: MCP_HEADERS, body: JSON.stringify({ jsonrpc: '2.0', id, method, ...(params ? { params } : {}) }) }))).text();
const DRIFT_PAGES = ['/', ...DOMAINS.map((d) => '/domains/' + d.id), ...TERMS.slice(0, 3).map((t) => '/terms/' + t.slug)];
const driftRendered = {
  '/SKILL.md': skill,
  '/llms.txt': await (await get('/llms.txt')).text(),
  'MCP tools/list': await mcpCall(1, 'tools/list'),
  'MCP prompts/list': await mcpCall(3, 'prompts/list'),
  'MCP initialize': await mcpCall(2, 'initialize', { protocolVersion: '2025-11-25', capabilities: {}, clientInfo: { name: 'ci-guards', version: '0' } }),
};
const driftPages = {};
for (const path of DRIFT_PAGES) driftPages[path] = await (await get(path)).text();
check('no drift-prone term, domain or voice counts in agent-readable text or static UI copy', (fail) => {
  for (const f of SOURCE_SURFACES) {
    const text = /\.(tsx?|mjs|jsx?)$/.test(f) ? stripComments(readFileSync(f, 'utf8')) : readFileSync(f, 'utf8');
    for (const re of TERM_COUNT_PATTERNS) {
      const m = text.match(re);
      if (m) fail(`term-count literal "${m[0]}" in ${f}`);
    }
    if (f === 'src/content/skillMd.ts' && /— [^\\(]+ \(\d+\)\\n/.test(text)) fail(`per-domain term count in ${f} domain index`);
    const tm = text.match(TAXONOMY_COUNT_PATTERN);
    if (tm) fail(`domain/voice-count literal "${tm[0]}" in ${f}`);
  }
  for (const [name, body] of Object.entries(driftRendered)) {
    if (!body || body.length < 50) fail(`rendered ${name} is empty`);
    for (const re of TERM_COUNT_PATTERNS) {
      const m = body.match(re);
      if (m) fail(`term-count literal "${m[0]}" in rendered ${name}`);
    }
    if (name === '/SKILL.md') {
      const counted = body.split('\n').filter((l) => /^\d+\. /.test(l) && /\(\d+\)\s*$/.test(l));
      if (counted.length) fail(`${counted.length} domain-index line(s) in /SKILL.md end with a term count`);
    }
  }
  let eyebrows = 0;
  for (const [path, html] of Object.entries(driftPages)) {
    if (!html.includes('<html')) fail(`${path} did not render HTML`);
    for (const e of eyebrowText(html)) {
      eyebrows++;
      if (/\d[\d,]*\s*(TERMS?|terms?)\b/.test(e)) fail(`static term-count badge in ${path} eyebrow: "${e.trim()}"`);
    }
    for (const m of html.matchAll(/<title[^>]*>([^<]*)/g)) {
      for (const re of TERM_COUNT_PATTERNS) if (re.test(m[1])) fail(`term count in ${path} <title>: ${m[1]}`);
    }
    for (const m of html.matchAll(/<meta[^>]*content="([^"]*)"/g)) {
      for (const re of TERM_COUNT_PATTERNS) if (re.test(m[1])) fail(`term count in ${path} meta: "${m[1]}"`);
    }
  }
  return `${SOURCE_SURFACES.length} source surfaces + /SKILL.md, /llms.txt, MCP tools/list & initialize + ${DRIFT_PAGES.length} pages (${eyebrows} eyebrows)`;
});


// 11. Clean-cutover brand guard: zero stray legacy brand strings outside the explicit
// legacy-host 301 redirect config, Wrangler custom-domain routes, and its redirect test.
// Scans every tracked file plus untracked, non-ignored files, so new files are caught before they are added.
const LEGACY_BRAND_RE = new RegExp(['data', 'lexicon'].join(''), 'i');
const LEGACY_BRAND_ALLOWLIST = [
  { file: 'src/config/brand.ts', lineMatch: /legacyDomains:/ },
  { file: 'wrangler.jsonc', lineMatch: /custom_domain": true/ },
  { file: 'tests/routes.test.ts', lineMatch: new RegExp('(redirects www\\.builderlexicon\\.com|https://(www\\.)?' + ['data', 'lexicon'].join('') + '\\.dev/)') },
];
check('no stray legacy brand strings outside legacy-host 301 redirect', (fail) => {
  const gitList = (extra) => execFileSync('git', ['ls-files', ...extra], { encoding: 'utf8' }).trim().split('\n').filter(Boolean);
  const tracked = gitList([]);
  const untracked = gitList(['--others', '--exclude-standard']);
  let checked = 0;
  let allowed = 0;
  for (const file of new Set([...tracked, ...untracked])) {
    if (file === 'package-lock.json' || !existsSync(file)) continue;
    const text = readFileSync(file, 'utf8');
    checked++;
    if (!LEGACY_BRAND_RE.test(text)) continue;
    const lines = text.split('\n');
    for (let i = 0; i < lines.length; i++) {
      if (!LEGACY_BRAND_RE.test(lines[i])) continue;
      const ok = LEGACY_BRAND_ALLOWLIST.some((r) => r.file === file && r.lineMatch.test(lines[i]));
      if (ok) allowed++;
      else fail(`stray legacy brand string in ${file}:${i + 1}: ${lines[i].trim()}`);
    }
  }
  return `${checked} tracked + untracked files clean (${untracked.length} untracked; ${allowed} explicit redirect-allowlisted line(s))`;
});
// 12. Plugin skill: the bundled SKILL.md copies every harness installs must be the exact text
// production serves at /SKILL.md (source: SKILL_MD_TEMPLATE in src/content/skillMd.ts).
const PLUGIN_SKILLS = ['skills/builderlexicon/SKILL.md', 'opencode/builderlexicon/SKILL.md'];
check('plugin skill copies byte-identical to served /SKILL.md', (fail) => {
  for (const f of PLUGIN_SKILLS) {
    if (!existsSync(f)) fail(`${f} missing — run npm run plugin:sync-skill`);
    else if (readFileSync(f, 'utf8') !== skill) fail(`${f} has drifted from /SKILL.md — run npm run plugin:sync-skill and commit it`);
  }
  return `${PLUGIN_SKILLS.join(', ')} = /SKILL.md (${Buffer.byteLength(skill)} bytes)`;
});

console.log(results.join('\n'));
console.log(failures ? `[ci-guards] ${failures} check(s) failed` : '[ci-guards] all checks passed');
process.exit(failures ? 1 : 0);
