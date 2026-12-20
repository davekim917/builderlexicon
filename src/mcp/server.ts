/**
 * Stateless MCP server over Streamable HTTP (JSON responses, no SSE stream, no sessions).
 * Implements initialize, notifications/initialized, ping, tools/list and tools/call for the
 * five deterministic BuilderLexicon tools. No auth, no LLM key: every tool is a pure function
 * of the typed lexicon data.
 */
import { BRAND, originUrls } from '../config/brand';
import { DOMAINS, DOMAIN_IDS, isDomainId } from '../data/domains';
import { VOICE_IDS } from '../data/voices';
import { TERMS, getTerm, resolveSlug, termsInDomain } from '../data/terms';
import type { DomainSlug, VoiceId } from '../data/types';
import { canonicalVoices, closestSlugs, reframeRequest, searchPage, sharpenSpec, termSummary, termToApi } from '../lib/lexicon';
import { getTermOutputSchema, listDomainsOutputSchema, reframeRequestOutputSchema, searchTermsOutputSchema, sharpenSpecOutputSchema } from './outputSchemas';

export const LATEST_PROTOCOL_VERSION = '2025-11-25';
/** Per the transport spec, a request without MCP-Protocol-Version is assumed to be 2025-03-26. */
export const DEFAULT_PROTOCOL_VERSION = '2025-03-26';
export const SUPPORTED_PROTOCOL_VERSIONS = ['2025-11-25', '2025-06-18', '2025-03-26', '2024-11-05'];

/** search_terms page-size cap (spec §5.2). */
export const SEARCH_MAX_LIMIT = 25;

// ───────────────────────────── Tool definitions ─────────────────────────────

type JsonSchema = {
  type: 'object';
  properties: Record<string, { type: 'string' | 'integer'; description?: string; enum?: readonly string[]; minLength?: number; maxLength?: number; minimum?: number; maximum?: number; default?: unknown }>;
  required?: string[];
  additionalProperties: false;
};

interface ToolDef {
  name: string;
  title: string;
  description: string;
  inputSchema: JsonSchema;
  /** JSON Schema for the structuredContent this tool returns (MCP 2025-06-18+). */
  outputSchema: Record<string, unknown>;
  run: (args: Record<string, unknown>, origin: string) => { result: unknown; isError?: boolean };
}

const domainEnum = { type: 'string' as const, enum: DOMAIN_IDS as readonly string[] };
const voiceEnum = { type: 'string' as const, enum: VOICE_IDS as readonly string[] };
const readOnly = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false };

export const TOOLS: ToolDef[] = [
  {
    name: 'list_domains',
    outputSchema: listDomainsOutputSchema,
    title: 'List lexicon domains',
    description: `List the ${DOMAINS.length} ${BRAND.name} domains with term counts, canonical practitioner voices and up to 3 sample term slugs.`,
    inputSchema: { type: 'object', properties: {}, additionalProperties: false },
    run: () => ({
      result: {
        totalTerms: TERMS.length,
        domains: DOMAINS.map((d) => ({
          id: d.id,
          name: d.name,
          description: d.description,
          termCount: termsInDomain(d.id).length,
          canonicalVoices: canonicalVoices(d),
          sampleTerms: termsInDomain(d.id).slice(0, 3).map((t) => t.slug),
        })),
      },
    }),
  },
  {
    name: 'search_terms',
    outputSchema: searchTermsOutputSchema,
    title: 'Search terms',
    description:
      'Search data, AI & software engineering terms by keyword, symptom, or alias (e.g. "double count", "lookahead", "churn"). Returns compact summaries (pass slugs to get_term) with totalMatches and hasMore for pagination.',
    inputSchema: {
      type: 'object',
      properties: {
        query: { type: 'string', minLength: 1, maxLength: 500, description: "Keywords, symptom, or alias to search (e.g. 'double count', 'lookahead', 'churn')" },
        domain: { ...domainEnum, description: 'Optional domain filter' },
        voiceId: { ...voiceEnum, description: 'Optional canonical-voice filter (e.g. joe-reis, rob-hyndman)' },
        limit: { type: 'integer', minimum: 1, maximum: SEARCH_MAX_LIMIT, default: 10, description: `Page size (default 10, max ${SEARCH_MAX_LIMIT})` },
        offset: { type: 'integer', minimum: 0, maximum: 10000, default: 0, description: 'Results to skip (default 0)' },
      },
      required: ['query'],
      additionalProperties: false,
    },
    run: (args, origin) => {
      const limit = (args.limit as number | undefined) ?? 10;
      const offset = (args.offset as number | undefined) ?? 0;
      const page = searchPage(String(args.query), { domain: args.domain as DomainSlug | undefined, voiceId: args.voiceId as VoiceId | undefined, limit, offset });
      return {
        result: {
          query: String(args.query),
          totalMatches: page.totalMatches,
          offset,
          limit,
          hasMore: page.hasMore,
          count: page.hits.length,
          results: page.hits.map((h) => ({ ...termSummary(h.term, origin), matchReason: h.matchReason })),
        },
      };
    },
  },
  {
    name: 'get_term',
    outputSchema: getTermOutputSchema,
    title: 'Get a term',
    description:
      'Get the full record for one term: definition, voiceLineage, typical values, implementation notes, agent anti-patterns and related terms. Unknown slugs return not_found with the 3 closest suggestions.',
    inputSchema: {
      type: 'object',
      properties: { slug: { type: 'string', minLength: 1, maxLength: 120, description: "Exact term slug, e.g. 'fanout-join' or 'walk-forward-validation'" } },
      required: ['slug'],
      additionalProperties: false,
    },
    run: (args, origin) => {
      const raw = String(args.slug);
      const slug = resolveSlug(raw);
      if (!slug) {
        return { isError: true, result: { error: 'not_found', slug: raw, message: `No term with slug "${raw}".`, suggestions: closestSlugs(raw, 3) } };
      }
      const t = getTerm(slug)!;
      return { result: { ...termToApi(t, origin), ...(slug !== raw ? { resolvedFrom: raw } : {}) } };
    },
  },
  {
    name: 'reframe_request',
    outputSchema: reframeRequestOutputSchema,
    title: 'Reframe a vague request',
    description:
      'Map a vague human request (e.g. "build a churn dashboard and predict who will cancel", "make our warehouse AI-ready") to precise domain terms across domains, with implementation notes, anti-patterns and a ready-to-paste reframed prompt. Deterministic; no LLM.',
    inputSchema: {
      type: 'object',
      properties: {
        request: { type: 'string', minLength: 5, maxLength: 2000, description: 'Vague user prompt or problem statement' },
        maxTerms: { type: 'integer', minimum: 3, maximum: 12, default: 6, description: 'Maximum terms to return (default 6)' },
      },
      required: ['request'],
      additionalProperties: false,
    },
    run: (args, origin) => ({ result: reframeRequest(String(args.request), { maxTerms: args.maxTerms as number | undefined, origin }) }),
  },
  {
    name: 'sharpen_spec',
    outputSchema: sharpenSpecOutputSchema,
    title: 'Sharpen a draft spec',
    description:
      'Audit a draft spec, SQL snippet, PRD or agent design against the lexicon: negation-aware term coverage, trigger phrases, anti-pattern signatures, missing critical and companion terms, and a Markdown hardening checklist. Deterministic; no LLM.',
    inputSchema: {
      type: 'object',
      properties: {
        spec: { type: 'string', minLength: 20, maxLength: 8000, description: 'Draft prompt, technical spec, SQL, or PR description to audit' },
        maxFindings: { type: 'integer', minimum: 1, maximum: 20, default: 8, description: 'Maximum findings to return (default 8)' },
        focusDomain: { ...domainEnum, description: 'Optional domain to prioritize' },
      },
      required: ['spec'],
      additionalProperties: false,
    },
    run: (args, origin) => ({
      result: sharpenSpec(String(args.spec), { focusDomain: args.focusDomain as DomainSlug | undefined, maxFindings: args.maxFindings as number | undefined, origin }),
    }),
  },
];

export function toolsListPayload() {
  return TOOLS.map((t) => ({ name: t.name, title: t.title, description: t.description, inputSchema: t.inputSchema, outputSchema: t.outputSchema, annotations: { title: t.title, ...readOnly } }));
}

/** Validates arguments against the tool's (deliberately small) JSON Schema subset. Returns error strings. */
export function validateArgs(schema: JsonSchema, args: unknown): string[] {
  if (args === undefined || args === null) args = {};
  if (typeof args !== 'object' || Array.isArray(args)) return ['arguments must be an object'];
  const errors: string[] = [];
  const obj = args as Record<string, unknown>;
  for (const key of Object.keys(obj)) if (!(key in schema.properties)) errors.push(`unknown argument "${key}" (allowed: ${Object.keys(schema.properties).join(', ') || 'none'})`);
  for (const req of schema.required ?? []) if (obj[req] === undefined) errors.push(`missing required argument "${req}"`);
  for (const [key, spec] of Object.entries(schema.properties)) {
    const v = obj[key];
    if (v === undefined) continue;
    if (spec.type === 'string') {
      if (typeof v !== 'string') {
        errors.push(`"${key}" must be a string`);
        continue;
      }
      if (spec.minLength !== undefined && v.trim().length < spec.minLength) errors.push(`"${key}" must be at least ${spec.minLength} characters`);
      if (spec.maxLength !== undefined && v.length > spec.maxLength) errors.push(`"${key}" must be at most ${spec.maxLength} characters`);
      if (spec.enum && !spec.enum.includes(v)) errors.push(`"${key}" must be one of: ${spec.enum.join(', ')}`);
    } else if (spec.type === 'integer') {
      if (typeof v !== 'number' || !Number.isInteger(v)) {
        errors.push(`"${key}" must be an integer`);
        continue;
      }
      if (spec.minimum !== undefined && v < spec.minimum) errors.push(`"${key}" must be >= ${spec.minimum}`);
      if (spec.maximum !== undefined && v > spec.maximum) errors.push(`"${key}" must be <= ${spec.maximum}`);
    }
  }
  return errors;
}

// ───────────────────────────── JSON-RPC plumbing ─────────────────────────────

type JsonRpcId = string | number | null;
interface JsonRpcRequest {
  jsonrpc: '2.0';
  id?: JsonRpcId;
  method: string;
  params?: Record<string, unknown>;
}

const err = (id: JsonRpcId, code: number, message: string, data?: unknown) => ({ jsonrpc: '2.0' as const, id, error: { code, message, ...(data !== undefined ? { data } : {}) } });
const ok = (id: JsonRpcId, result: unknown) => ({ jsonrpc: '2.0' as const, id, result });

function serverInstructions(origin: string) {
  const u = originUrls(origin);
  return `${BRAND.name}: precise data, AI & software engineering vocabulary with implementation notes and agent anti-patterns. For a vague request call reframe_request first and adopt its terms as constraints; before handing back a plan or PR, call sharpen_spec on it. Look up details with get_term. Skip for simple, off-domain, or already-specific prompts. Human-readable pages: ${u.origin}/terms/<slug>.`;
}

function negotiate(requested: unknown): string {
  return typeof requested === 'string' && SUPPORTED_PROTOCOL_VERSIONS.includes(requested) ? requested : LATEST_PROTOCOL_VERSION;
}

function handleMessage(msg: unknown, origin: string): { response?: unknown; protocolVersion?: string } {
  if (!msg || typeof msg !== 'object' || Array.isArray(msg)) return { response: err(null, -32600, 'Invalid Request: expected a JSON-RPC 2.0 object') };
  const m = msg as Partial<JsonRpcRequest> & { result?: unknown; error?: unknown };
  const hasId = 'id' in m && m.id !== undefined;
  const id = (hasId ? m.id : null) as JsonRpcId;
  if (m.jsonrpc !== '2.0') return { response: err(id, -32600, 'Invalid Request: jsonrpc must be "2.0"') };
  // Client responses (to server requests we never send) are accepted and ignored.
  if (typeof m.method !== 'string') {
    if ('result' in m || 'error' in m) return {};
    return { response: err(id, -32600, 'Invalid Request: missing method') };
  }
  // Notifications get no response.
  if (!hasId) return {};
  const params = (m.params ?? {}) as Record<string, unknown>;
  if (typeof params !== 'object' || Array.isArray(params)) return { response: err(id, -32602, 'Invalid params: params must be an object') };
  // MCP request ids must be a string or an integer — never null.
  if (typeof id !== 'string' && !(typeof id === 'number' && Number.isInteger(id))) return { response: err(null, -32600, 'Invalid Request: id must be a string or integer') };

  switch (m.method) {
    case 'initialize': {
      if (typeof params.protocolVersion !== 'string' || typeof params.capabilities !== 'object' || params.capabilities === null || typeof params.clientInfo !== 'object' || params.clientInfo === null) {
        return { response: err(id, -32602, 'Invalid params: initialize requires protocolVersion (string), capabilities (object) and clientInfo (object)') };
      }
      const protocolVersion = negotiate(params.protocolVersion);
      return {
        protocolVersion,
        response: ok(id, {
          protocolVersion,
          capabilities: { tools: { listChanged: false } },
          serverInfo: { name: BRAND.mcpServerName, title: BRAND.name, version: BRAND.version, websiteUrl: originUrls(origin).origin },
          instructions: serverInstructions(origin),
        }),
      };
    }
    case 'ping':
      return { response: ok(id, {}) };
    case 'tools/list':
      return { response: ok(id, { tools: toolsListPayload() }) };
    case 'tools/call': {
      const name = params.name;
      const tool = TOOLS.find((t) => t.name === name);
      if (typeof name !== 'string' || !tool) {
        return { response: err(id, -32602, `Unknown tool: ${String(name)}. Available: ${TOOLS.map((t) => t.name).join(', ')}`) };
      }
      const args = (params.arguments ?? {}) as Record<string, unknown>;
      const problems = validateArgs(tool.inputSchema, args);
      if (problems.length) {
        const payload = { error: 'invalid_arguments', tool: tool.name, problems, inputSchema: tool.inputSchema };
        return { response: ok(id, { content: [{ type: 'text', text: JSON.stringify(payload, null, 2) }], structuredContent: payload, isError: true }) };
      }
      try {
        const { result, isError } = tool.run(args, origin);
        return {
          response: ok(id, {
            content: [{ type: 'text', text: JSON.stringify(result, null, 2) }],
            structuredContent: result,
            ...(isError ? { isError: true } : {}),
          }),
        };
      } catch (e) {
        // Fail loud: surface the internal error to the caller rather than an empty success.
        return { response: err(id, -32603, `Internal error in ${tool.name}: ${e instanceof Error ? e.message : String(e)}`) };
      }
    }
    case 'resources/list':
      return { response: ok(id, { resources: [] }) };
    case 'prompts/list':
      return { response: ok(id, { prompts: [] }) };
    default:
      return { response: err(id, -32601, `Method not found: ${m.method}`) };
  }
}

export const MCP_CORS_HEADERS: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, GET, OPTIONS, DELETE',
  'Access-Control-Allow-Headers': 'Content-Type, Accept, Authorization, Mcp-Session-Id, MCP-Protocol-Version, Last-Event-ID',
  'Access-Control-Expose-Headers': 'Mcp-Session-Id, MCP-Protocol-Version',
  'Access-Control-Max-Age': '86400',
};

function json(body: unknown, status: number, protocolVersion: string, extra: Record<string, string> = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', 'MCP-Protocol-Version': protocolVersion, ...MCP_CORS_HEADERS, ...extra },
  });
}

/**
 * Origin policy: this is a public, unauthenticated, read-only server meant to be called from any
 * agent or browser (CORS *), so every Origin is valid by design; there is no session or credential
 * a DNS-rebinding page could abuse. Revisit if auth or write tools are ever added.
 */
export async function handleMcp(request: Request, origin: string): Promise<Response> {
  const headerVersion = request.headers.get('mcp-protocol-version');
  const requestVersion = headerVersion ?? DEFAULT_PROTOCOL_VERSION;
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: MCP_CORS_HEADERS });
  if (request.method !== 'POST') {
    // No server-initiated SSE stream and no sessions: GET/DELETE are not offered.
    return json(
      {
        error: 'method_not_allowed',
        message: `${BRAND.name} MCP uses Streamable HTTP with JSON responses. POST JSON-RPC 2.0 messages to this URL.`,
        server: BRAND.mcpServerName,
        tools: TOOLS.map((t) => t.name),
        connect: `claude mcp add --transport http ${BRAND.mcpServerName} ${originUrls(origin).mcp}`,
      },
      405,
      negotiate(headerVersion),
      { Allow: 'POST, OPTIONS' },
    );
  }
  if (headerVersion && !SUPPORTED_PROTOCOL_VERSIONS.includes(headerVersion)) {
    return json(err(null, -32600, `Unsupported MCP-Protocol-Version: ${headerVersion}. Supported: ${SUPPORTED_PROTOCOL_VERSIONS.join(', ')}`), 400, LATEST_PROTOCOL_VERSION);
  }
  let body: unknown;
  try {
    body = JSON.parse(await request.text());
  } catch {
    return json(err(null, -32700, 'Parse error: body must be valid JSON'), 400, negotiate(headerVersion));
  }
  const batch = Array.isArray(body);
  const messages = batch ? (body as unknown[]) : [body];
  if (batch && messages.length === 0) return json(err(null, -32600, 'Invalid Request: empty batch'), 400, negotiate(headerVersion));
  // JSON-RPC batching was removed in 2025-06-18; only 2025-03-26-era clients may batch.
  if (batch && requestVersion >= '2025-06-18') return json(err(null, -32600, `Invalid Request: batching is not supported in protocol ${requestVersion}; send one message per POST`), 400, requestVersion);
  const responses: unknown[] = [];
  let version = headerVersion ? negotiate(headerVersion) : DEFAULT_PROTOCOL_VERSION;
  for (const msg of messages) {
    const { response, protocolVersion } = handleMessage(msg, origin);
    if (protocolVersion) version = protocolVersion;
    if (response) responses.push(response);
  }
  if (!responses.length) return new Response(null, { status: 202, headers: { ...MCP_CORS_HEADERS, 'MCP-Protocol-Version': version } });
  return json(batch ? responses : responses[0], 200, version);
}

export { isDomainId };
export type { DomainSlug };
