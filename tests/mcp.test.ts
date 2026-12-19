import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';
import { handle } from '../src/router';

const ORIGIN = 'https://datalexicon.dev';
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
  it('initialize negotiates the protocol version and identifies the server as datalexicon', async () => {
    const { res, body } = await rpc({ jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 't', version: '0' } } });
    expect(res.status).toBe(200);
    expect(res.headers.get('content-type')).toBe('application/json');
    expect(res.headers.get('mcp-protocol-version')).toBe('2025-06-18');
    expect(body.result).toMatchObject({ protocolVersion: '2025-06-18', serverInfo: { name: 'datalexicon' }, capabilities: { tools: {} } });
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

  it('tools/list exposes the 5 read-only tools with strict input schemas', async () => {
    const { body } = await rpc({ jsonrpc: '2.0', id: 3, method: 'tools/list' });
    const tools = body.result.tools;
    expect(tools.map((t: { name: string }) => t.name)).toEqual(['list_domains', 'search_terms', 'get_term', 'reframe_request', 'sharpen_spec']);
    for (const t of tools) {
      expect(t.inputSchema.additionalProperties).toBe(false);
      expect(t.annotations.readOnlyHint).toBe(true);
    }
    expect(tools[3].inputSchema.properties.request).toMatchObject({ minLength: 5, maxLength: 2000 });
  });

  it('tools/call: list_domains, search_terms, get_term (+ not_found suggestions)', async () => {
    const d = (await call('list_domains', {})).body.result.structuredContent;
    // v2 contract: 12 domains in spec order, each with canonical voices and ≤ 3 sample terms.
    expect(d.domains).toHaveLength(12);
    expect(d.totalTerms).toBe(825); // v3 PR 4: Domains 1–9 at 80 / 65 / 80 / 60 / 70 / 60 / 75 / 80 / 80, Domains 10–12 at 32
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
  it('completes initialize → tools/list → tools/call for all 5 tools', async () => {
    const transport = new StreamableHTTPClientTransport(new URL(`${ORIGIN}/mcp`), {
      fetch: (input, init) => handle(new Request(input as string | URL, init)),
    });
    const client = new Client({ name: 'vitest', version: '1.0.0' });
    await client.connect(transport);
    expect(client.getServerVersion()?.name).toBe('datalexicon');
    const { tools } = await client.listTools();
    expect(tools).toHaveLength(5);
    const args: Record<string, Record<string, unknown>> = {
      list_domains: {},
      search_terms: { query: 'lookahead' },
      get_term: { slug: 'fanout-join' },
      reframe_request: { request: 'make our warehouse AI-ready' },
      sharpen_spec: { spec: 'A RAG agent over our docs with vector search and tool calls.' },
    };
    for (const t of tools) {
      const res = await client.callTool({ name: t.name, arguments: args[t.name] });
      expect(res.isError, t.name).toBeFalsy();
      expect(res.structuredContent, t.name).toBeTruthy();
    }
    await client.close();
  });
});
