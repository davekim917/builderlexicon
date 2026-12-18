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
    expect(d.domains).toHaveLength(5);
    expect(d.domains[0]).toMatchObject({ id: 'analytics-engineering', termCount: 7 });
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
    expect(r.detectedDomains).toEqual(expect.arrayContaining(['product-retention-analytics', 'ml-forecasting']));
    expect(r.recommendedTerms.map((t: { slug: string }) => t.slug)).toEqual(expect.arrayContaining(['logo-vs-net-dollar-retention', 'prediction-interval']));
    expect(r.recommendedTerms[0].antiPatternsToAvoid.length).toBeGreaterThan(0);
    expect(r.reframedPromptScaffold).toContain('## Reframed request');
  });

  it('tools/call sharpen_spec flags table-grain, fanout-join, idempotency, late-arriving-data', async () => {
    const r = (await call('sharpen_spec', { draftSpec: 'Write an incremental SQL model joining orders to order_items for daily revenue.' })).body.result.structuredContent;
    expect(r.missingCriticalTerms.map((m: { slug: string }) => m.slug)).toEqual(expect.arrayContaining(['table-grain', 'fanout-join', 'idempotency', 'late-arriving-data']));
  });

  it('argument validation returns isError tool results; unknown tools/methods and bad JSON are protocol errors', async () => {
    const short = (await call('reframe_request', { request: 'hi' })).body.result;
    expect(short.isError).toBe(true);
    expect(short.structuredContent.problems[0]).toMatch(/at least 5/);
    const extra = (await call('get_term', { slug: 'x', verbose: true })).body.result;
    expect(extra.structuredContent.problems[0]).toMatch(/unknown argument "verbose"/);
    expect((await call('search_terms', { query: 'x', domain: 'marketing' })).body.result.isError).toBe(true);
    expect((await call('search_terms', { query: 'x', limit: 99 })).body.result.isError).toBe(true);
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
      sharpen_spec: { draftSpec: 'A RAG agent over our docs with vector search and tool calls.' },
    };
    for (const t of tools) {
      const res = await client.callTool({ name: t.name, arguments: args[t.name] });
      expect(res.isError, t.name).toBeFalsy();
      expect(res.structuredContent, t.name).toBeTruthy();
    }
    await client.close();
  });
});
