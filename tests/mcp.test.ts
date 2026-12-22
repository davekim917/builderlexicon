import Ajv2020, { type ValidateFunction } from 'ajv/dist/2020.js';
import { TERMS } from '../src/data/terms';
import { DOMAINS } from '../src/data/domains';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';
import { handle } from '../src/router';
import { auditSpec, groundPrompt } from '../src/lib/lexicon';
import { mcpAuditView, mcpGroundView } from '../src/mcp/server';

const ORIGIN = 'https://builderlexicon.com';
let nextId = 1;
async function rpc(body: unknown, headers: Record<string, string> = {}) {
  const res = await handle(
    new Request(`${ORIGIN}/mcp`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', accept: 'application/json, text/event-stream', ...headers },
      body: typeof body === 'string' ? body : JSON.stringify(body),
    }),
  );
  return { res, body: res.status === 202 ? null : await res.json() };
}
const call = (name: string, args: unknown) => rpc({ jsonrpc: '2.0', id: nextId++, method: 'tools/call', params: { name, arguments: args } });

describe('MCP over Streamable HTTP (raw JSON-RPC)', () => {
  it('initialize negotiates the protocol version and identifies the server as builderlexicon', async () => {
    const { res, body } = await rpc({ jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 't', version: '0' } } });
    expect(res.status).toBe(200);
    expect(res.headers.get('content-type')).toBe('application/json');
    expect(res.headers.get('mcp-protocol-version')).toBe('2025-06-18');
    expect(body.result).toMatchObject({ protocolVersion: '2025-06-18', serverInfo: { name: 'builderlexicon' }, capabilities: { tools: {} } });
    const unknown = await rpc({ jsonrpc: '2.0', id: 2, method: 'initialize', params: { protocolVersion: '1999-01-01', capabilities: {}, clientInfo: { name: 't', version: '0' } } });
    expect(unknown.body.result.protocolVersion).toBe('2025-11-25');
  });

  it('rejects malformed envelopes: null id, initialize without capabilities/clientInfo', async () => {
    expect((await rpc({ jsonrpc: '2.0', id: null, method: 'ping' })).body.error.code).toBe(-32600);
    expect((await rpc({ jsonrpc: '2.0', id: 1.5, method: 'ping' })).body.error.code).toBe(-32600);
    expect((await rpc({ jsonrpc: '2.0', id: 3, method: 'initialize', params: { protocolVersion: '2025-11-25' } })).body.error.code).toBe(-32602);
  });

  it('assumes 2025-03-26 when no MCP-Protocol-Version header is sent, and only that era may batch', async () => {
    const { res } = await rpc({ jsonrpc: '2.0', id: 4, method: 'ping' });
    expect(res.headers.get('mcp-protocol-version')).toBe('2025-03-26');
    const modern = await rpc([{ jsonrpc: '2.0', id: 1, method: 'ping' }], { 'mcp-protocol-version': '2025-06-18' });
    expect(modern.res.status).toBe(400);
    expect(modern.body.error.code).toBe(-32600);
  });

  it('notifications get 202 with no body; ping returns {}', async () => {
    const n = await rpc({ jsonrpc: '2.0', method: 'notifications/initialized' });
    expect(n.res.status).toBe(202);
    expect((await rpc({ jsonrpc: '2.0', id: 9, method: 'ping' })).body).toEqual({ jsonrpc: '2.0', id: 9, result: {} });
  });

  it('tools/list exposes the 6 read-only tools with strict input schemas', async () => {
    const { body } = await rpc({ jsonrpc: '2.0', id: 3, method: 'tools/list' });
    const tools = body.result.tools;
    expect(tools.map((t: { name: string }) => t.name)).toEqual(['list_domains', 'search_terms', 'get_term', 'get_terms', 'ground_prompt', 'audit_spec']);
    for (const t of tools) {
      expect(t.inputSchema.additionalProperties).toBe(false);
      expect(t.annotations.readOnlyHint).toBe(true);
    }
    expect(tools.find((t: { name: string }) => t.name === 'ground_prompt').inputSchema.properties.request).toMatchObject({ minLength: 5, maxLength: 2000 });
  });

  it('tools/call: list_domains, search_terms, get_term (+ not_found suggestions)', async () => {
    const d = (await call('list_domains', {})).body.result.structuredContent;
    // v2 contract: domains in spec order, each with canonical voices and ≤ 3 sample terms.
    // Contract change (PR A + PR B): +product-management, then frontend, backend, systems (18 terms each): 16 domains, 897 terms.
    expect(d.domains).toHaveLength(25);
    expect(d.totalTerms).toBe(1295);
    expect(d.domains[0]).toMatchObject({ id: 'data-engineering', termCount: 80, canonicalVoices: [{ id: 'joe-reis' }, { id: 'martin-kleppmann' }] });
    expect(d.domains[0].sampleTerms).toEqual(['idempotency', 'backfill', 'change-data-capture']);
    const s = (await call('search_terms', { query: 'double count', limit: 3 })).body.result.structuredContent;
    expect(s.count).toBe(3);
    expect(s.results[0]).toMatchObject({ slug: 'table-grain', url: `${ORIGIN}/terms/table-grain` });
    const g = (await call('get_term', { slug: 'walk-forward-validation' })).body.result;
    expect(g.isError).toBeUndefined();
    expect(g.structuredContent.antiPatterns.length).toBeGreaterThan(0);
    expect(JSON.parse(g.content[0].text).slug).toBe('walk-forward-validation');
    const miss = (await call('get_term', { slug: 'fanout-jion' })).body.result;
    expect(miss.isError).toBe(true);
    expect(miss.structuredContent).toMatchObject({ error: 'not_found' });
    expect(miss.structuredContent.suggestions).toHaveLength(3);
    expect(miss.structuredContent.suggestions[0]).toBe('fanout-join');
  });

  it('tools/call reframe_request("build a churn dashboard and forecast revenue") with zero LLM calls', async () => {
    const r = (await call('reframe_request', { request: 'build a churn dashboard and forecast revenue' })).body.result.structuredContent;
    expect(r.detectedDomains).toEqual(expect.arrayContaining(['customer-segmentation-churn-clv', 'forecasting-time-series']));
    expect(r.recommendedTerms.map((t: { slug: string }) => t.slug)).toEqual(expect.arrayContaining(['logo-vs-net-dollar-retention', 'prediction-interval']));
    expect(r.recommendedTerms[0].antiPatternsToAvoid.length).toBeGreaterThan(0);
    expect(r.reframedPromptScaffold).toContain('## Reframed request');
  });

  it('tools/call sharpen_spec flags table-grain, fanout-join, idempotency, late-arriving-data', async () => {
    const r = (await call('sharpen_spec', { spec: 'Write an incremental SQL model joining orders to order_items for daily revenue.' })).body.result.structuredContent;
    expect(r.missingCriticalTerms.map((m: { slug: string }) => m.slug)).toEqual(expect.arrayContaining(['table-grain', 'fanout-join', 'idempotency', 'late-arriving-data']));
  });

  it('search_terms paginates (limit/offset/totalMatches/hasMore) and filters by voiceId', async () => {
    const page = async (args: Record<string, unknown>) => (await call('search_terms', args)).body.result.structuredContent;
    const a = await page({ query: 'data', limit: 3, offset: 0 });
    const b = await page({ query: 'data', limit: 3, offset: 3 });
    expect(a.totalMatches).toBeGreaterThan(6);
    expect([a.count, a.hasMore, b.offset]).toEqual([3, true, 3]);
    expect(a.results.map((r: { slug: string }) => r.slug)).not.toEqual(expect.arrayContaining(b.results.map((r: { slug: string }) => r.slug)));
    expect(a.results[0]).toMatchObject({ primaryVoice: expect.any(String), archetype: expect.any(String), matchReason: expect.stringMatching(/^Matched/), url: expect.stringContaining('/terms/') });
    const last = await page({ query: 'data', limit: 25, offset: a.totalMatches - 1 });
    expect([last.count, last.hasMore]).toEqual([1, false]);
    const v = await page({ query: 'agent', voiceId: 'harness-engineering' });
    expect(v.results.length).toBeGreaterThanOrEqual(5);
    expect(v.results.map((r: { slug: string }) => r.slug)).toContain('agent-loop-budget');
    expect((await page({ query: 'agent', voiceId: 'harness-engineering', domain: 'data-engineering' })).totalMatches).toBe(0);
    expect((await call('search_terms', { query: 'x', voiceId: 'nobody' })).body.result.isError).toBe(true);
  });

  it('get_term returns voiceLineage + demo archetype; a miss returns the top-3 suggestions', async () => {
    const t = (await call('get_term', { slug: 'context-rot' })).body.result.structuredContent;
    expect(t.voiceLineage).toMatchObject({ voiceId: 'context-security-practitioners', primaryVoice: 'Lance Martin / Andrej Karpathy · Context Engineering' });
    expect(t.demo).toMatchObject({ archetype: 'token-context-meter', label: 'Context Window Meter' });
    const miss = (await call('get_term', { slug: 'semantic-layr' })).body.result.structuredContent;
    expect(miss.suggestions).toHaveLength(3);
    expect(miss.suggestions[0]).toBe('semantic-layer');
  });

  it('reframe_request uses the symptom map ("hallucinating SQL") and diversifies across domains', async () => {
    const r = (await call('reframe_request', { request: 'our AI analyst keeps hallucinating SQL', maxTerms: 4 })).body.result.structuredContent;
    const slugs = r.recommendedTerms.map((t: { slug: string }) => t.slug);
    expect(slugs.slice(0, 2).sort()).toEqual(['golden-queries', 'semantic-layer']);
    expect(r.recommendedTerms[0].matched).toContain('hallucinating sql');
    const wide = (await call('reframe_request', { request: 'fix double counting in revenue, forecast demand and stop the agent burning tokens', maxTerms: 6 })).body.result.structuredContent;
    expect(new Set(wide.recommendedTerms.map((t: { domain: string }) => t.domain)).size).toBeGreaterThanOrEqual(3);
    expect(wide.recommendedTerms.map((t: { slug: string }) => t.slug)).toEqual(expect.arrayContaining(['fanout-join', 'agent-loop-budget']));
  });

  it('sharpen_spec is negation-aware, flags anti-pattern signatures, missing companions, and honors maxFindings', async () => {
    const run = async (args: Record<string, unknown>) => (await call('sharpen_spec', args)).body.result.structuredContent;
    const negated = await run({ spec: 'Forecast weekly demand. Walk-forward validation and prediction intervals are deferred to v2.' });
    expect(negated.missingCriticalTerms.map((m: { slug: string }) => m.slug)).toEqual(expect.arrayContaining(['walk-forward-validation', 'prediction-interval']));
    expect(negated.coveredTerms.map((c: { slug: string }) => c.slug)).not.toContain('walk-forward-validation');
    const anti = await run({ spec: 'Daily revenue model: SELECT DISTINCT over orders joined to order_items, then INSERT INTO the target table.' });
    expect(anti.antiPatternFindings.map((f: { slug: string }) => f.slug)).toEqual(expect.arrayContaining(['fanout-join', 'idempotency']));
    const neverDistinct = await run({ spec: 'Daily revenue model joined to order_items. We never use SELECT DISTINCT to hide duplicates.' });
    expect(neverDistinct.antiPatternFindings.map((f: { slug: string }) => f.slug)).not.toContain('fanout-join');
    const companion = await run({ spec: 'We will add an LLM-as-a-Judge step to grade our support answers.' });
    // eval-harness is already reported by the LLM-grading rule, so it is not repeated as a companion.
    expect(companion.missingCriticalTerms.map((m: { slug: string }) => m.slug)).toContain('eval-harness');
    expect(companion.missingCompanions.map((c: { slug: string; companionOf: string }) => `${c.companionOf}→${c.slug}`)).toEqual(['llm-as-a-judge→golden-queries']);
    const capped = await run({ spec: 'Incremental SQL model joining orders to order_items for daily revenue, plus a churn model and a RAG agent with tools.', maxFindings: 3 });
    expect(capped.missingCriticalTerms.length + capped.antiPatternFindings.length + capped.missingCompanions.length).toBe(3);
    expect(capped.truncated).toBe(true);
    expect(capped.totalFindings).toBeGreaterThan(3);
  });

  it('every tool call runs in < 10 ms median CPU (in-process, warm)', async () => {
    const calls: Array<[string, Record<string, unknown>]> = [
      ['list_domains', {}],
      ['search_terms', { query: 'double count revenue', limit: 10 }],
      ['get_term', { slug: 'fanout-joinn' }],
      ['reframe_request', { request: 'build a churn dashboard, forecast revenue and make our warehouse AI-ready' }],
      [
        'ground_prompt',
        {
          request: 'Quiet Sundays look empty and bulk downloads leak across organizations when jobs retry concurrently.',
          concepts: [
            'semi-additive inventory balance',
            'date spine gap filling',
            'CDC version deduplication',
            'object-level authorization IDOR',
            'multi-tenant row-level isolation',
            'optimistic vs pessimistic locking',
            'idempotent webhook consumer',
            'UTC vs IANA timezone DST',
          ],
          maxTerms: 6,
        },
      ],
      ['sharpen_spec', { spec: 'Incremental SQL model joining orders to order_items for daily revenue. A RAG support agent calls tools to issue refunds and retries until it succeeds.' }],
    ];
    for (const [name, args] of calls) {
      await call(name, args); // warm
      const times: number[] = [];
      for (let i = 0; i < 25; i++) {
        const t0 = performance.now();
        const { body } = await call(name, args);
        times.push(performance.now() - t0);
        expect(body.result, name).toBeTruthy();
      }
      times.sort((a, b) => a - b);
      expect(times[12], `${name} median ms`).toBeLessThan(10);
    }
  });

  it('argument validation returns isError tool results; unknown tools/methods and bad JSON are protocol errors', async () => {
    const short = (await call('reframe_request', { request: 'hi' })).body.result;
    expect(short.isError).toBe(true);
    expect(short.structuredContent.problems[0]).toMatch(/at least 5/);
    const extra = (await call('get_term', { slug: 'x', verbose: true })).body.result;
    expect(extra.structuredContent.problems[0]).toMatch(/unknown argument "verbose"/);
    expect((await call('search_terms', { query: 'x', domain: 'marketing' })).body.result.isError).toBe(true);
    expect((await call('search_terms', { query: 'x', limit: 99 })).body.result.isError).toBe(true);
    expect((await call('search_terms', { query: 'x', limit: 26 })).body.result.isError).toBe(true); // v2 cap is 25
    expect((await call('sharpen_spec', { draftSpec: 'A RAG agent over our docs with vector search.' })).body.result.structuredContent.problems).toEqual(
      expect.arrayContaining([expect.stringMatching(/unknown argument "draftSpec"/), expect.stringMatching(/missing required argument "spec"/)]),
    );
    expect((await call('nope', {})).body.error.code).toBe(-32602);
    expect((await rpc({ jsonrpc: '2.0', id: 5, method: 'resources/read' })).body.error.code).toBe(-32601);
    const bad = await rpc('{not json');
    expect(bad.res.status).toBe(400);
    expect(bad.body.error.code).toBe(-32700);
    expect((await rpc({ jsonrpc: '2.0', id: 1, method: 'ping' }, { 'mcp-protocol-version': '1999-01-01' })).res.status).toBe(400);
  });

  it('supports batches, CORS preflight, and answers GET with 405 + Allow', async () => {
    const b = await rpc([{ jsonrpc: '2.0', id: 1, method: 'ping' }, { jsonrpc: '2.0', method: 'notifications/initialized' }, { jsonrpc: '2.0', id: 2, method: 'tools/list' }]);
    expect(b.body).toHaveLength(2);
    const pre = await handle(new Request(`${ORIGIN}/mcp`, { method: 'OPTIONS' }));
    expect(pre.status).toBe(204);
    expect(pre.headers.get('access-control-allow-headers')).toMatch(/Mcp-Session-Id/);
    expect(pre.headers.get('access-control-allow-headers')).toMatch(/MCP-Protocol-Version/);
    const g = await handle(new Request(`${ORIGIN}/mcp`));
    expect(g.status).toBe(405);
    expect(g.headers.get('allow')).toBe('POST, OPTIONS');
  });
});

describe('MCP via the official SDK client', () => {
  it('completes initialize → tools/list → tools/call for all 6 tools', async () => {
    const transport = new StreamableHTTPClientTransport(new URL(`${ORIGIN}/mcp`), {
      fetch: (input, init) => handle(new Request(input as string | URL, init)),
    });
    const client = new Client({ name: 'vitest', version: '1.0.0' });
    await client.connect(transport);
    expect(client.getServerVersion()?.name).toBe('builderlexicon');
    const { tools } = await client.listTools();
    expect(tools).toHaveLength(6);
    const args: Record<string, Record<string, unknown>> = {
      list_domains: {},
      search_terms: { query: 'lookahead' },
      get_term: { slug: 'fanout-join' },
      get_terms: { slugs: ['fanout-join', 'table-grain'] },
      ground_prompt: { request: 'make our warehouse AI-ready' },
      audit_spec: { spec: 'A RAG agent over our docs with vector search and tool calls.' },
    };
    for (const t of tools) {
      const res = await client.callTool({ name: t.name, arguments: args[t.name] });
      expect(res.isError, t.name).toBeFalsy();
      expect(res.structuredContent, t.name).toBeTruthy();
    }
    const { prompts } = await client.listPrompts();
    expect(prompts.map((p) => p.name)).toEqual(['ground-and-rewrite', 'audit-and-harden']);
    const techPrompt = await client.getPrompt({ name: 'ground-and-rewrite', arguments: { request: 'prevent double charges on checkout retries' } });
    expect(techPrompt.messages).toHaveLength(1);
    expect(techPrompt.messages[0].role).toBe('user');
    const techText = (techPrompt.messages[0].content as { text: string }).text;
    expect(techText).toContain('Technical Spec');
    expect(techText).toContain('api-idempotency-keys');
    const pmPrompt = await client.getPrompt({ name: 'ground-and-rewrite', arguments: { request: 'our team ships features but metrics dont move' } });
    expect((pmPrompt.messages[0].content as { text: string }).text).toContain('Product / Discovery Brief');
    const analyticsPrompt = await client.getPrompt({ name: 'ground-and-rewrite', arguments: { request: 'build a churn dashboard and forecast revenue' } });
    expect((analyticsPrompt.messages[0].content as { text: string }).text).toContain('Analysis / Decision Brief');
    const conceptPrompt = await client.getPrompt({
      name: 'ground-and-rewrite',
      arguments: {
        request: 'Quiet Sundays look like zero inventory because branches only send updates when counts change.',
        concepts: 'semi-additive inventory balance, date spine gap filling',
      },
    });
    const conceptPromptText = (conceptPrompt.messages[0].content as { text: string }).text;
    expect(conceptPromptText).toContain('semi-additive-facts');
    expect(conceptPromptText).toContain('date-spine-gap-filling');
    const hardenPrompt = await client.getPrompt({
      name: 'audit-and-harden',
      arguments: { spec: 'Write an incremental SQL model joining orders to order_items for daily revenue.' },
    });
    expect((hardenPrompt.messages[0].content as { text: string }).text).toContain('table-grain');
    await client.close();
  });
});

// ───────────────────────── outputSchema contract (MCP 2025-06-18+) ─────────────────────────

describe('MCP tool outputSchema contract', () => {
  type Tool = { name: string; outputSchema?: { type?: string; description?: string; oneOf?: Array<Record<string, unknown>> } };
  const ajv = new Ajv2020({ strict: false, allErrors: true });
  const validators = new Map<string, ValidateFunction>();
  let tools: Tool[] = [];

  beforeAll(async () => {
    tools = (await rpc({ jsonrpc: '2.0', id: nextId++, method: 'tools/list' })).body.result.tools;
    for (const tool of tools) if (tool.outputSchema) validators.set(tool.name, ajv.compile(tool.outputSchema));
  });

  /** Asserts a tools/call structuredContent validates against the tool's advertised outputSchema. */
  async function expectConforms(name: string, args: unknown, label = '') {
    const { body } = await call(name, args);
    const result = body.result;
    expect(result, name + ' ' + label).toBeTruthy();
    expect(result.structuredContent, name + ' ' + label + ' structuredContent').toBeTypeOf('object');
    const validate = validators.get(name)!;
    const ok = validate(result.structuredContent);
    expect(ok, name + ' ' + label + ' ' + JSON.stringify(args) + ': ' + ajv.errorsText(validate.errors)).toBe(true);
    // The text content mirrors structuredContent, so both views agree.
    expect(JSON.parse(result.content[0].text)).toEqual(result.structuredContent);
    return result;
  }

  it('advertises a valid object outputSchema on all 6 tools and keeps resources deferred', async () => {
    expect(tools.map((t) => t.name)).toEqual(['list_domains', 'search_terms', 'get_term', 'get_terms', 'ground_prompt', 'audit_spec']);
    for (const tool of tools) {
      const schema = tool.outputSchema;
      expect(schema, tool.name).toBeTruthy();
      expect(schema!.type, tool.name).toBe('object');
      expect(schema!.oneOf?.length, tool.name).toBeGreaterThanOrEqual(2);
      for (const variant of schema!.oneOf!) {
        expect(variant.type, tool.name).toBe('object');
        expect(Object.keys((variant.properties ?? {}) as object).length, tool.name).toBeGreaterThan(0);
        expect(Array.isArray(variant.required) && (variant.required as unknown[]).length > 0, tool.name).toBe(true);
      }
      expect(ajv.validateSchema(schema as object), tool.name + ': ' + ajv.errorsText(ajv.errors)).toBe(true);
      expect(validators.get(tool.name), tool.name).toBeTypeOf('function');
      // Standing rule: no volatile catalog counts in agent-readable schema text.
      expect(JSON.stringify(schema), tool.name).not.toMatch(/\b\d+\s+(terms|domains|voices)\b|\b(384|825|879)\b/);
    }
    const init = await rpc({ jsonrpc: '2.0', id: nextId++, method: 'initialize', params: { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 't', version: '0' } } });
    expect(init.body.result.capabilities.resources).toBeUndefined();
    expect(init.body.result.capabilities.prompts).toEqual({ listChanged: false });
    expect((await rpc({ jsonrpc: '2.0', id: nextId++, method: 'resources/read' })).body.error.code).toBe(-32601);
    expect((await rpc({ jsonrpc: '2.0', id: nextId++, method: 'prompts/list', params: { cursor: 'bogus' } })).body.error.code).toBe(-32602);
    expect((await rpc({ jsonrpc: '2.0', id: nextId++, method: 'prompts/list', params: { cursor: 123 } })).body.error.code).toBe(-32602);
    expect((await rpc({ jsonrpc: '2.0', id: nextId++, method: 'prompts/get', params: { name: 'unknown' } })).body.error.code).toBe(-32602);
    expect((await rpc({ jsonrpc: '2.0', id: nextId++, method: 'prompts/get', params: { name: 'ground-and-rewrite', arguments: {} } })).body.error.code).toBe(-32602);
    expect((await rpc({ jsonrpc: '2.0', id: nextId++, method: 'prompts/get', params: { name: 'ground-and-rewrite', arguments: { request: 'build a churn model', mode: 'invalid' } } })).body.error.code).toBe(-32602);
  });

  it('list_domains structuredContent conforms', async () => {
    const r = await expectConforms('list_domains', {});
    expect(r.structuredContent.domains).toHaveLength(DOMAINS.length);
  });

  it('search_terms structuredContent conforms across hits, typos, acronyms, filters, empty pages and offsets', async () => {
    const cases: Array<Record<string, unknown>> = [
      { query: 'double count', limit: 3 },
      { query: 'MER' },
      { query: 'CLV' },
      { query: 'SCD2' },
      { query: 'fanuot' },
      { query: 'chrun' },
      { query: 'idempontent' },
      { query: 'zzqxv nonsense' },
      { query: 'agent', voiceId: 'harness-engineering' },
      { query: 'agent', voiceId: 'harness-engineering', domain: 'data-engineering' },
      { query: 'data', limit: 25, offset: 3 },
      { query: 'data', offset: 10000 },
    ];
    for (const args of cases) await expectConforms('search_terms', args);
    const empty = (await call('search_terms', { query: 'data', offset: 10000 })).body.result.structuredContent;
    expect(empty.results).toEqual([]);
  });

  it('get_terms returns get_term records for several slugs in one call, in order, deduplicated', async () => {
    const r = await expectConforms('get_terms', { slugs: ['fanout-join', 'lookahead-bias', 'data-leakage', 'semantic-layr', 'semantic-layr'] });
    expect(r.isError).toBeFalsy();
    expect(r.structuredContent.terms.map((t: { slug: string }) => t.slug)).toEqual(['fanout-join', 'data-leakage']);
    expect(r.structuredContent.terms[1].resolvedFrom).toBe('lookahead-bias');
    // Every batched record is exactly the get_term record, so it conforms to get_term's schema too.
    for (const t of r.structuredContent.terms) {
      const single = (await call('get_term', { slug: t.resolvedFrom ?? t.slug })).body.result.structuredContent;
      expect(t).toEqual(single);
      expect(validators.get('get_term')!(single)).toBe(true);
    }
    expect(r.structuredContent.notFound).toEqual([{ slug: 'semantic-layr', suggestions: expect.arrayContaining(['semantic-layer']) }]);
    const none = await expectConforms('get_terms', { slugs: ['zzzz-qqqq'] }, 'none found');
    expect(none.isError).toBe(true);
    expect(none.structuredContent).toMatchObject({ error: 'not_found', terms: [] });
    expect((await call('get_terms', { slugs: ['fanout-join', 7] })).body.result.structuredContent.problems).toEqual(['"slugs[1]" must be a string']);
    const tooMany = await expectConforms('get_terms', { slugs: ['a', 'b', 'c', 'd', 'e', 'f'] }, 'invalid arguments');
    expect(tooMany.isError).toBe(true);
    expect(tooMany.structuredContent.problems).toEqual(['"slugs" must have at most 5 items']);
    expect((await call('get_terms', { slugs: 'fanout-join' })).body.result.structuredContent.problems).toEqual(['"slugs" must be an array']);
    expect((await call('get_terms', { slugs: [] })).body.result.structuredContent.problems).toEqual(['"slugs" must have at least 1 item(s)']);
  });

  it('keeps tool results inside their context budgets: each fact once, compact text', async () => {
    const ground = (await call('ground_prompt', { request: 'our ROAS looks great but revenue is flat and repeat purchases dropped after Q4 promos; which channels work and who will churn' })).body.result;
    const term = (await call('get_term', { slug: 'fanout-join' })).body.result;
    const audit = (await call('audit_spec', { spec: 'Build a daily dbt model joining orders to order_items and sum order_total by day. Use random k-fold CV for the demand forecast.' })).body.result;
    // Measured lean payloads for these inputs: 5.7k, 2.0k, 4.1k characters; the pre-trim shapes (8.3k, 2.3k, 5.3k) fail these budgets.
    expect(JSON.stringify(ground.structuredContent).length).toBeLessThan(6500);
    expect(JSON.stringify(term.structuredContent).length).toBeLessThan(2250);
    expect(JSON.stringify(audit.structuredContent).length).toBeLessThan(4700);
    for (const r of [ground, term, audit]) expect(r.content[0].text).toBe(JSON.stringify(r.structuredContent));
    // The scaffold carries each rule; the term list must not repeat it.
    const scaffold: string = ground.structuredContent.reframedPromptScaffold;
    for (const t of ground.structuredContent.recommendedTerms) expect(scaffold).toContain('`' + t.slug + '`');
    expect(Object.keys(ground.structuredContent.recommendedTerms[0]).sort()).toEqual(['antiPatternsToAvoid', 'domain', 'matched', 'slug', 'term']);
  });

  it('the lean MCP views drop only facts the scaffold and checklist already carry', () => {
    const request = 'build a churn dashboard, forecast revenue and stop our agent looping forever';
    const full = groundPrompt(request, { origin: ORIGIN });
    const lean = mcpGroundView(full, ORIGIN);
    expect(full.recommendedTerms.length).toBeGreaterThan(2);
    for (const t of full.recommendedTerms) {
      expect(lean.reframedPromptScaffold, t.slug + ' rule').toContain(t.implementationNote);
      expect(lean.reframedPromptScaffold, t.slug + ' summary').toContain(t.whyItMatters.split(' — ').pop()!);
    }
    const spec = 'Write an incremental SQL model joining orders to order_items for daily revenue. Use random k-fold CV for the demand forecast. Retry until it succeeds.';
    const audit = auditSpec(spec, { origin: ORIGIN });
    const leanAudit = mcpAuditView(audit, ORIGIN);
    expect(audit.missingCriticalTerms.length + audit.antiPatternFindings.length).toBeGreaterThan(2);
    for (const m of audit.missingCriticalTerms) expect(leanAudit.sharpenedChecklist, m.slug).toContain(m.constraintToAdd);
    for (const f of audit.antiPatternFindings) expect(leanAudit.sharpenedChecklist, f.slug).toContain(f.fix);
  });

  it('get_term structuredContent conforms for every live term, alias resolution, secondaryVoice, and not_found', async () => {
    let secondary = 0;
    for (const term of TERMS) {
      const r = await expectConforms('get_term', { slug: term.slug });
      if (r.structuredContent.voiceLineage.secondaryVoice) secondary++;
    }
    expect(secondary).toBeGreaterThan(0);
    const alias = await expectConforms('get_term', { slug: 'lookahead-bias' }, 'alias');
    expect(alias.structuredContent).toMatchObject({ slug: 'data-leakage', resolvedFrom: 'lookahead-bias' });
    const upper = await expectConforms('get_term', { slug: TERMS[0].slug.toUpperCase() }, 'case');
    expect(upper.structuredContent.resolvedFrom).toBe(TERMS[0].slug.toUpperCase());
    for (const slug of ['fanout-jion', 'semantic-layr', 'zzzz-qqqq']) {
      const miss = await expectConforms('get_term', { slug }, 'not_found');
      expect(miss.isError).toBe(true);
      expect(miss.structuredContent).toMatchObject({ error: 'not_found' });
      expect(miss.structuredContent.suggestions).toHaveLength(3);
    }
  });

  it('ground_prompt structuredContent conforms, including requests with no matches, and legacy reframe_request alias matches identically', async () => {
    const requests = [
      'build a churn dashboard and forecast revenue',
      'our AI analyst keeps hallucinating SQL',
      'make our warehouse AI-ready',
      'fix double counting in revenue, forecast demand and stop the agent burning tokens',
      'qqq zzz wwww',
    ];
    for (const request of requests) for (const maxTerms of [undefined, 3, 12]) await expectConforms('ground_prompt', maxTerms ? { request, maxTerms } : { request });
    const none = (await call('ground_prompt', { request: 'qqq zzz wwww' })).body.result.structuredContent;
    expect(none.recommendedTerms).toEqual([]);
    const canonical = (await call('ground_prompt', { request: 'make our warehouse AI-ready' })).body.result.structuredContent;
    const legacy = (await call('reframe_request', { request: 'make our warehouse AI-ready' })).body.result.structuredContent;
    expect(legacy).toEqual(canonical);

    const viaConcepts = await expectConforms('ground_prompt', {
      request: 'Quiet Sundays look like zero stock because branches only send readings when inventory changes.',
      concepts: ['semi-additive inventory balance', 'date spine gap filling'],
      maxTerms: 4,
    });
    expect(viaConcepts.structuredContent.recommendedTerms.map((t: { slug: string }) => t.slug)).toEqual([
      'date-spine-gap-filling',
      'semi-additive-facts',
    ]);
    const viaConceptsWithCompanions = await expectConforms('ground_prompt', {
      request: 'Customers find another workspace organization document in their bulk download.',
      concepts: ['object-level authorization IDOR'],
      includeCompanions: true,
      maxTerms: 4,
    });
    expect(viaConceptsWithCompanions.structuredContent.recommendedTerms.length).toBeGreaterThan(1);
    const emptyConcepts = await expectConforms('ground_prompt', { request: 'qqq zzz wwww', concepts: [] });
    expect(emptyConcepts.structuredContent.recommendedTerms).toEqual([]);
    const badConcepts = await expectConforms('ground_prompt', { request: 'make our warehouse AI-ready', concepts: ['x'] }, 'invalid concepts');
    expect(badConcepts.isError).toBe(true);
    expect(badConcepts.structuredContent.problems).toEqual(['"concepts[0]" must be at least 2 characters']);
    const badIncludeCompanions = await expectConforms(
      'ground_prompt',
      { request: 'make our warehouse AI-ready', includeCompanions: 'yes' },
      'invalid includeCompanions',
    );
    expect(badIncludeCompanions.isError).toBe(true);
    expect(badIncludeCompanions.structuredContent.problems).toEqual(['"includeCompanions" must be a boolean']);
  });

  it('audit_spec structuredContent conforms across findings, negation, companions, focusDomain and truncation, and legacy sharpen_spec alias matches identically', async () => {
    const specs = [
      'Write an incremental SQL model joining orders to order_items for daily revenue.',
      'Forecast weekly demand. Walk-forward validation and prediction intervals are deferred to v2.',
      'Daily revenue model: SELECT DISTINCT over orders joined to order_items, then INSERT INTO the target table.',
      'We will add an LLM-as-a-Judge step to grade our support answers.',
      'Incremental SQL model joining orders to order_items for daily revenue, plus a churn model and a RAG agent with tools.',
      'A RAG agent over our docs with vector search and tool calls that retries until it succeeds.',
      'qqqq zzzz wwww vvvv uuuu',
    ];
    for (const spec of specs) {
      for (const extra of [{}, { maxFindings: 1 }, { maxFindings: 20 }, { focusDomain: 'forecasting-time-series' }]) await expectConforms('audit_spec', { spec, ...extra });
    }
    const focused = (await call('audit_spec', { spec: specs[0], focusDomain: 'forecasting-time-series' })).body.result.structuredContent;
    expect(focused.focusDomain).toBe('forecasting-time-series');
    const capped = (await call('audit_spec', { spec: specs[4], maxFindings: 1 })).body.result.structuredContent;
    expect(capped.truncated).toBe(true);
    const anti = (await call('audit_spec', { spec: specs[2] })).body.result.structuredContent;
    expect(anti.antiPatternFindings.length).toBeGreaterThan(0);
    const companion = (await call('audit_spec', { spec: specs[3] })).body.result.structuredContent;
    expect(companion.missingCompanions.length).toBeGreaterThan(0);
    const legacy = (await call('sharpen_spec', { spec: specs[0] })).body.result.structuredContent;
    const canonical = (await call('audit_spec', { spec: specs[0] })).body.result.structuredContent;
    expect(legacy).toEqual(canonical);
  });

  it('argument-validation errors (isError: true) still conform to every tool outputSchema', async () => {
    const bad: Record<string, unknown> = {
      list_domains: { bogus: 1 },
      search_terms: { query: 'x', limit: 99 },
      get_term: { slug: 'x', verbose: true },
      ground_prompt: { request: 'hi' },
      audit_spec: { draftSpec: 'A RAG agent over our docs with vector search.' },
    };
    for (const [name, args] of Object.entries(bad)) {
      const r = await expectConforms(name, args, 'invalid_arguments');
      expect(r.isError, name).toBe(true);
      expect(r.structuredContent.error, name).toBe('invalid_arguments');
    }
  });

  it('rejects drift: missing required fields, wrong types, and undeclared properties fail validation', async () => {
    const sample = async (name: string, args: unknown) => structuredClone((await call(name, args)).body.result.structuredContent);
    const search = await sample('search_terms', { query: 'double count' });
    const term = await sample('get_term', { slug: 'fanout-join' });
    const audit = await sample('audit_spec', { spec: 'Write an incremental SQL model joining orders to order_items for daily revenue.' });
    const domains = await sample('list_domains', {});
    const v = (name: string) => validators.get(name)!;

    const missing = structuredClone(search);
    delete missing.totalMatches;
    expect(v('search_terms')(missing)).toBe(false);

    const wrongType = structuredClone(search);
    wrongType.hasMore = 'yes';
    expect(v('search_terms')(wrongType)).toBe(false);

    const nested = structuredClone(search);
    delete nested.results[0].matchReason;
    expect(v('search_terms')(nested)).toBe(false);

    const extra = structuredClone(term);
    extra.brandNewField = 1;
    expect(v('get_term')(extra)).toBe(false);

    const nestedExtra = structuredClone(term);
    nestedExtra.demo.unexpected = true;
    expect(v('get_term')(nestedExtra)).toBe(false);

    const badEnum = structuredClone(audit);
    badEnum.missingCriticalTerms[0].severity = 'blocker';
    expect(v('audit_spec')(badEnum)).toBe(false);

    const badFocus = structuredClone(audit);
    badFocus.focusDomain = 42;
    expect(v('audit_spec')(badFocus)).toBe(false);

    const badDomainItem = structuredClone(domains);
    badDomainItem.domains[0].canonicalVoices[0].label = null;
    expect(v('list_domains')(badDomainItem)).toBe(false);

    expect(v('get_term')({ error: 'not_found', slug: 'x', message: 'm' })).toBe(false); // suggestions required on not_found

    const one = { 'fanout-join': 'A join that multiplies rows.' };
    const menu = (m: Record<string, unknown>) => v('ground_prompt')({ menu: m, next: 'Pick.' });
    expect(menu({ 'analytics-engineering': one })).toBe(true);
    expect(menu({})).toBe(false);
    expect(menu({ 'analytics-engineering': one, 'security-appsec': one, 'data-engineering': one })).toBe(false);
    expect(menu({ 'not-a-domain': one })).toBe(false);
    expect(menu({ 'analytics-engineering': { 'fanout-join': 7 } })).toBe(false);
    expect(v('ground_prompt')({ menu: { 'analytics-engineering': one } })).toBe(false); // next is required
  });

  it('ground_prompt with domains returns the menu of exactly those domains, for the calling model to pick from', async () => {
    const domains = ['analytics-engineering', 'security-appsec'];
    const { structuredContent: r } = await expectConforms('ground_prompt', { domains });
    expect(Object.keys(r.menu)).toEqual(['analytics-engineering', 'security-appsec']);
    expect(r.menu['analytics-engineering']['fanout-join']).toBe('A one-to-many join multiplies parent rows and silently inflates SUM() and COUNT().');
    expect(r.next).toContain('get_terms');
    // The request and keyword options belong to the fallback and must not change the menu.
    const same = await expectConforms('ground_prompt', { request: 'the numbers doubled after we joined orders', domains, concepts: ['fanout join'], maxTerms: 3 });
    expect(same.structuredContent).toEqual(r);
    const legacy = await call('reframe_request', { domains });
    expect(legacy.body.result.structuredContent).toEqual(r);

    const neither = await expectConforms('ground_prompt', { concepts: ['fanout join'] }, 'neither domains nor request');
    expect(neither.isError).toBe(true);
    expect(neither.structuredContent.problems).toEqual(['pass "domains" for a menu of terms, or "request" for keyword matching']);
    for (const [bad, problem] of [
      [['analytics'], /^"domains\[0\]" must be one of: data-engineering, /],
      [[], /^"domains" must have at least 1 item/],
      [['data-engineering', 'analytics-engineering', 'security-appsec'], /^"domains" must have at most 2 items$/],
    ] as const) {
      const r = await expectConforms('ground_prompt', { domains: bad }, String(bad));
      expect(r.isError).toBe(true);
      expect(r.structuredContent.problems[0]).toMatch(problem);
    }
  });

  it('every menu is complete and the largest pair fits a coding agent tool-result limit', async () => {
    const menu = async (domains: string[]) => {
      const { structuredContent, content } = await expectConforms('ground_prompt', { domains }, domains.join());
      expect(content[0].text).toBe(JSON.stringify(structuredContent));
      expect(Object.keys(structuredContent.menu)).toEqual(domains);
      for (const d of domains) {
        const terms = TERMS.filter((t) => t.domain === d);
        expect(Object.entries(structuredContent.menu[d]), d).toEqual(terms.map((t) => [t.slug, t.short]));
        for (const t of terms) expect(t.short, t.slug).toMatch(/^\S.{10,}$/);
      }
      return content[0].text.length;
    };
    const sizes: Array<{ id: string; size: number }> = [];
    for (const d of DOMAINS) sizes.push({ id: d.id, size: await menu([d.id]) });
    const [a, b] = sizes.sort((x, y) => y.size - x.size);
    // Codex keeps about 10k tokens of a tool result by default and cuts the middle out of a longer one, which would hide terms
    // without telling the agent. Menus measure about 2.7 characters per token, so this budget is a little under that limit.
    expect(await menu([a.id, b.id])).toBeLessThan(26_000);
  });

  it('ground_prompt says what every domain covers, briefly: agents choosing from bare ids missed the right one more often', async () => {
    const { body } = await rpc({ jsonrpc: '2.0', id: nextId++, method: 'tools/list' });
    const tool = body.result.tools.find((t: { name: string }) => t.name === 'ground_prompt');
    const guide = tool.inputSchema.properties.domains.description.split('\n').slice(1);
    expect(guide.map((l: string) => l.split(': ')[0])).toEqual(DOMAINS.map((d) => d.id));
    // This schema sits in every connected agent's context, so a line stays one short clause.
    for (const line of guide) expect(line.length, line).toBeGreaterThan(line.indexOf(': ') + 20);
    for (const line of guide) expect(line.length, line).toBeLessThan(150);
    expect(JSON.stringify(tool.inputSchema).length).toBeLessThan(4200);
  });

  it('get_terms tells the agent to drop records that do not fit, next to the records', async () => {
    const { structuredContent } = await expectConforms('get_terms', { slugs: ['fanout-join'] });
    expect(structuredContent.next).toMatch(/^If you picked these for a task, .*which part of this request does it describe.*Keep it only if/);
  });

  it('official SDK client validates structuredContent against outputSchema for success and error results', async () => {
    const transport = new StreamableHTTPClientTransport(new URL(ORIGIN + '/mcp'), {
      fetch: (input, init) => handle(new Request(input as string | URL, init)),
    });
    const client = new Client({ name: 'vitest-output-schema', version: '1.0.0' });
    await client.connect(transport);
    const { tools: listed } = await client.listTools();
    for (const t of listed) expect((t as { outputSchema?: { type?: string } }).outputSchema?.type, t.name).toBe('object');
    const calls: Array<[string, Record<string, unknown>]> = [
      ['list_domains', {}],
      ['search_terms', { query: 'MER' }],
      ['get_term', { slug: 'fanout-join' }],
      ['get_term', { slug: 'fanout-jion' }],
      ['get_term', { slug: 'x', verbose: true }],
      ['ground_prompt', { request: 'make our warehouse AI-ready' }],
      ['ground_prompt', { domains: ['ai-engineering-llms', 'ai-engineering-llms'] }],
      ['audit_spec', { spec: 'Write an incremental SQL model joining orders to order_items for daily revenue.' }],
      ['audit_spec', { bogus: true }],
    ];
    for (const [name, args] of calls) {
      const res = await client.callTool({ name, arguments: args });
      expect(res.structuredContent, name).toBeTruthy();
    }
    await client.close();
  });
});
