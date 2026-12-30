/**
 * Stateless MCP server over Streamable HTTP (JSON responses, no SSE stream, no sessions).
 * Implements initialize, notifications/initialized, ping, tools/list and tools/call for the
 * six deterministic BuilderLexicon tools. No auth, no LLM key: every tool is a pure function
 * of the typed lexicon data.
 */
import { BRAND, originUrls } from '../config/brand';
import { GET_TERMS_MAX, LOOKUP_CONCEPTS, MAX_PICKS } from '../config/lookup';
import { DOMAINS, DOMAIN_IDS, isDomainId } from '../data/domains';
import { VOICE_IDS } from '../data/voices';
import { TERMS, getTerm, promptAvoid, promptRule, resolveSlug, termsInDomain } from '../data/terms';
import type { DomainSlug, LexiconTerm, VoiceId } from '../data/types';
import {
  MAX_CONCEPTS,
  MAX_CONCEPT_CHARS,
  MIN_CONCEPT_CHARS,
  SYNTHESIS_LABELS,
  SYNTHESIS_MODES,
  auditSpec,
  buildHardenPrompt,
  buildSynthesisPrompt,
  canonicalVoices,
  closestSlugs,
  conceptCandidates,
  groundPrompt,
  isSynthesisMode,
  parseOptionalBooleanString,
  searchPage,
  splitConceptString,
  termSummary,
  termToApi,
  validateConceptList,
} from '../lib/lexicon';
import { auditSpecOutputSchema, getTermOutputSchema, getTermsOutputSchema, groundPromptOutputSchema, listDomainsOutputSchema, searchTermsOutputSchema } from './outputSchemas';
import { recordUsage, type UsageDataset } from './usage';

export const LATEST_PROTOCOL_VERSION = '2025-11-25';
/** Per the transport spec, a request without MCP-Protocol-Version is assumed to be 2025-03-26. */
export const DEFAULT_PROTOCOL_VERSION = '2025-03-26';
export const SUPPORTED_PROTOCOL_VERSIONS = ['2025-11-25', '2025-06-18', '2025-03-26', '2024-11-05'];

/** search_terms page-size cap (spec §5.2). */
export const SEARCH_MAX_LIMIT = 25;

// ───────────────────────────── MCP result views ─────────────────────────────
// MCP results land in the calling model's context on every call, so they carry each fact once.
// The HTTP API keeps the full shapes for programmatic clients; these views only trim duplicates
// and retrieval internals the model never acts on.

type Ground = ReturnType<typeof groundPrompt>;
type Audit = ReturnType<typeof auditSpec>;

function termUrlTemplate(origin: string): string {
  return `${originUrls(origin).origin}/terms/{slug}`;
}

/** Each term's rule already appears once in the scaffold's acceptance criteria and its summary in the numbered list. */
export function mcpGroundView(g: Ground, origin: string) {
  return {
    detectedDomains: g.detectedDomains,
    recommendedTerms: g.recommendedTerms.map((t) => ({ slug: t.slug, term: t.term, domain: t.domain, matched: t.matched, antiPatternsToAvoid: t.antiPatternsToAvoid })),
    reframedPromptScaffold: g.reframedPromptScaffold,
    termUrl: termUrlTemplate(origin),
  };
}

/** One term in the short list: what it means, what to do, what to avoid. */
export const candidateLine = (t: LexiconTerm): string => `${t.short} Do: ${promptRule(t)} Avoid: ${promptAvoid(t)}`;

/**
 * A short list of terms near the concepts the agent named. The calling model names the concepts and does the choosing, the
 * index does the finding, and no model or key is needed on this server. Each line carries the rule as well as the meaning,
 * because every further call costs the user a full model turn, far more than the call itself. `next` comes first, so the
 * agent reads which lines count before it reads the lines.
 */
export function mcpCandidateView(concepts: readonly string[]) {
  const terms = conceptCandidates(concepts);
  return {
    next: terms.length
      ? `Pick 0-${MAX_PICKS} terms an expert would insist on for this request: the ones that change what gets built or how it is checked. Judge by meaning, not by shared words. Most important first. Keep a pick only if you can say which part of this request it describes and what you would build or check differently because of it. For about one request in four nothing here fits, and then picking none is the right answer: carry on without them. Hold the work to the Do and Avoid of your picks, and ignore those of every other term. Call get_terms only for typical values or implementation detail that these lines do not give.`
      : 'Nothing in the lexicon is close to these concepts. Carry on without it, or try once more with the standard names of the mechanisms involved.',
    candidates: Object.fromEntries(terms.map((t) => [t.slug, candidateLine(t)])),
  };
}

/** Sent with the records, because agents told this only beforehand kept nearly everything they had fetched. */
const KEEP_RULE =
  'If you picked these for a task, check each one now that you have read it: which part of this request does it describe, and what would you build or check differently because of it? Keep it only if you can answer both. Dropping all of them is fine. Hold the work to the rules and anti-patterns of the terms you keep.';

/** Each missing term's constraint and each finding's fix already appear in sharpenedChecklist. */
export function mcpAuditView(a: Audit, origin: string) {
  return {
    coveredTerms: a.coveredTerms,
    matchedTerms: a.matchedTerms,
    missingCriticalTerms: a.missingCriticalTerms.map((m) => ({ slug: m.slug, term: m.term, domain: m.domain, severity: m.severity, triggeredBy: m.triggeredBy, riskIfOmitted: m.riskIfOmitted })),
    antiPatternFindings: a.antiPatternFindings.map((f) => ({ slug: f.slug, term: f.term, evidence: f.evidence, risk: f.risk })),
    missingCompanions: a.missingCompanions.map((c) => ({ slug: c.slug, term: c.term, companionOf: c.companionOf, why: c.why })),
    sharpenedChecklist: a.sharpenedChecklist,
    detectedConcepts: a.detectedConcepts,
    focusDomain: a.focusDomain,
    totalFindings: a.totalFindings,
    truncated: a.truncated,
    termUrl: termUrlTemplate(origin),
  };
}

/** Trigger phrases are retrieval input and `json` duplicates `url`; neither helps the model apply the term. */
export function mcpTermView(slug: string, origin: string) {
  const { triggerPhrases: _triggers, json: _json, ...rest } = termToApi(getTerm(slug)!, origin);
  return rest;
}

// ───────────────────────────── Tool definitions ─────────────────────────────

type JsonSchema = {
  type: 'object';
  properties: Record<
    string,
    {
      type: 'string' | 'integer' | 'boolean' | 'array';
      description?: string;
      enum?: readonly string[];
      minLength?: number;
      maxLength?: number;
      minimum?: number;
      maximum?: number;
      default?: unknown;
      items?: { type: 'string'; minLength?: number; maxLength?: number };
      minItems?: number;
      maxItems?: number;
    }
  >;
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
  /** Rules across arguments, which stay out of inputSchema because some clients reject a top-level anyOf. */
  check?: (args: Record<string, unknown>) => string[];
  run: (args: Record<string, unknown>, origin: string) => { result: unknown; isError?: boolean };
}

const domainEnum = { type: 'string' as const, enum: DOMAIN_IDS as readonly string[] };
const WHEN_TO_SKIP = 'A request that looks simple still counts, because a wrong default there is easy to miss. Skip only mechanical edits and requests outside data, software, AI, product, design and finance.';
const voiceEnum = { type: 'string' as const, enum: VOICE_IDS as readonly string[] };
const readOnly = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false };

export const TOOLS: ToolDef[] = [
  {
    name: 'list_domains',
    outputSchema: listDomainsOutputSchema,
    title: 'List lexicon domains',
    description: `List every ${BRAND.name} domain with term counts, canonical practitioner voices and up to 3 sample term slugs.`,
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
      return { result: { ...mcpTermView(slug, origin), ...(slug !== raw ? { resolvedFrom: raw } : {}) } };
    },
  },
  {
    name: 'get_terms',
    outputSchema: getTermsOutputSchema,
    title: 'Get several terms',
    description: `Full records for up to ${GET_TERMS_MAX} slugs in one call: definition, implementation notes, typical values and anti-patterns. ground_prompt already gives each term's rule, so call this only for detail it does not give.`,
    inputSchema: {
      type: 'object',
      properties: {
        slugs: { type: 'array', items: { type: 'string', minLength: 1, maxLength: 120 }, minItems: 1, maxItems: GET_TERMS_MAX, description: 'Term slugs or aliases' },
      },
      required: ['slugs'],
      additionalProperties: false,
    },
    run: (args, origin) => {
      const terms: Array<ReturnType<typeof mcpTermView> & { resolvedFrom?: string }> = [];
      const notFound: Array<{ slug: string; suggestions: string[] }> = [];
      const seen = new Set<string>();
      for (const raw of args.slugs as string[]) {
        const slug = resolveSlug(raw);
        if (!slug) {
          if (!notFound.some((n) => n.slug === raw)) notFound.push({ slug: raw, suggestions: closestSlugs(raw, 3) });
          continue;
        }
        if (seen.has(slug)) continue;
        seen.add(slug);
        terms.push({ ...mcpTermView(slug, origin), ...(slug !== raw ? { resolvedFrom: raw } : {}) });
      }
      if (!terms.length) {
        return { isError: true, result: { error: 'not_found', message: `No term matched any of: ${notFound.map((n) => n.slug).join(', ')}.`, terms, notFound } };
      }
      return { result: { terms, notFound, next: KEEP_RULE } };
    },
  },
  {
    name: 'ground_prompt',
    outputSchema: groundPromptOutputSchema,
    title: 'Find the expert terms for a request',
    description:
      `Call this before planning, building or analyzing. In \`concepts\`, name the ${LOOKUP_CONCEPTS} patterns, failure modes or methods an expert would raise for this request, by their standard names; you get the closest terms, each with its meaning, what to do and what to avoid. Pick 0-${MAX_PICKS} by meaning, hold the work to those and ignore the rest. If none fit, carry on without them. ${WHEN_TO_SKIP}`,
    inputSchema: {
      type: 'object',
      properties: {
        concepts: {
          type: 'array',
          items: { type: 'string', minLength: MIN_CONCEPT_CHARS, maxLength: MAX_CONCEPT_CHARS },
          maxItems: MAX_CONCEPTS,
          description:
            'Standard names of the patterns, failure modes or methods that decide whether this work comes out right, most important first (e.g. "join fanout", "idempotency key", "right censoring"). Name the mechanism, not the topic.',
        },
        request: { type: 'string', minLength: 5, maxLength: 2000, description: 'Leave out. With it, the tool matches keywords in the request and returns a prompt scaffold, as the CLI does.' },
        includeCompanions: { type: 'boolean', description: 'Only with `request`: add companion terms (default true without `concepts`).' },
        maxTerms: { type: 'integer', minimum: 3, maximum: 12, default: 6, description: 'Only with `request`: maximum terms to return (default 6)' },
      },
      additionalProperties: false,
    },
    check: (args) => (args.request || (args.concepts as string[] | undefined)?.length ? [] : ['"concepts" must name at least one pattern, failure mode or method']),
    run: (args, origin) => ({
      result: args.request
        ? mcpGroundView(
            groundPrompt(String(args.request), {
              concepts: args.concepts as string[] | undefined,
              includeCompanions: args.includeCompanions as boolean | undefined,
              maxTerms: args.maxTerms as number | undefined,
              origin,
            }),
            origin,
          )
        : mcpCandidateView(args.concepts as string[]),
    }),
  },
  {
    name: 'audit_spec',
    outputSchema: auditSpecOutputSchema,
    title: 'Audit a draft spec',
    description:
      'Optional keyword check for a finished draft (spec, SQL, PRD, API design or agent architecture), not for a request: negation-aware term coverage, trigger phrases, anti-pattern signatures, missing critical and companion terms, and a Markdown hardening checklist. Deterministic; no LLM.',
    inputSchema: {
      type: 'object',
      properties: {
        spec: { type: 'string', minLength: 20, maxLength: 8000, description: 'Draft prompt, technical spec, PRD, SQL, or PR description to audit' },
        maxFindings: { type: 'integer', minimum: 1, maximum: 20, default: 8, description: 'Maximum findings to return (default 8)' },
        focusDomain: { ...domainEnum, description: 'Optional domain to prioritize' },
      },
      required: ['spec'],
      additionalProperties: false,
    },
    run: (args, origin) => ({
      result: mcpAuditView(auditSpec(String(args.spec), { focusDomain: args.focusDomain as DomainSlug | undefined, maxFindings: args.maxFindings as number | undefined, origin }), origin),
    }),
  },
];

/** Backwards-compatible tool aliases accepted by tools/call without cluttering tools/list. */
export const LEGACY_TOOL_ALIASES: Record<string, string> = {
  reframe_request: 'ground_prompt',
  sharpen_spec: 'audit_spec',
};

interface PromptArgDef {
  name: string;
  description: string;
  required: boolean;
}

interface PromptDef {
  name: string;
  title: string;
  description: string;
  arguments: PromptArgDef[];
  render: (args: Record<string, string>, origin: string) => { description: string; text: string } | { error: string };
}

const MODE_CHOICES = ['auto', ...SYNTHESIS_MODES].join(', ');

export const PROMPTS: PromptDef[] = [
  {
    name: 'ground-and-rewrite',
    title: 'Ground and rewrite a vague request',
    description:
      `Matches a vague ask to terms on keywords (agents get better matches from ground_prompt with only concepts) and returns an adaptive Layer 2 synthesis prompt (${Object.values(SYNTHESIS_LABELS).join(', ')}) for your LLM to execute.`,
    arguments: [
      { name: 'request', description: 'Vague user prompt or problem statement (5-2000 chars)', required: true },
      { name: 'concepts', description: `Optional comma- or semicolon-separated technical mechanisms or failure-mode hypotheses inferred from the request/schema (up to ${MAX_CONCEPTS})`, required: false },
      { name: 'includeCompanions', description: 'Optional "true" or "false" override for companion-term expansion', required: false },
      { name: 'context', description: 'Optional repo, industry, stack, or constraint context', required: false },
      { name: 'mode', description: `Optional output shape override: ${MODE_CHOICES} (default auto picks the shape from the leading detected domain)`, required: false },
    ],
    render: (args, origin) => {
      const request = (args.request ?? '').trim();
      if (request.length < 5 || request.length > 2000) return { error: '"request" must be a string between 5 and 2000 characters' };
      const mode = (args.mode ?? 'auto').trim() || 'auto';
      if (mode !== 'auto' && !isSynthesisMode(mode)) return { error: `"mode" must be one of: ${MODE_CHOICES}` };
      const context = args.context?.trim();
      if (context && context.length > 4000) return { error: '"context" must be at most 4000 characters' };
      let concepts: string[] | undefined;
      if (args.concepts !== undefined && args.concepts.trim()) {
        if (args.concepts.length > 1400) return { error: '"concepts" must be at most 1400 characters' };
        const parsed = validateConceptList(splitConceptString(args.concepts));
        if (!parsed) {
          return {
            error: `"concepts" must provide at most ${MAX_CONCEPTS} items between ${MIN_CONCEPT_CHARS} and ${MAX_CONCEPT_CHARS} characters each`,
          };
        }
        concepts = parsed;
      }
      const parsedComp = parseOptionalBooleanString(args.includeCompanions);
      if (parsedComp === null) return { error: '"includeCompanions" must be "true" or "false"' };
      const includeCompanions = parsedComp;
      const built = buildSynthesisPrompt(request, { concepts, includeCompanions, context, mode, origin });
      return { description: `Grounded ${built.label} rewrite prompt`, text: built.text };
    },
  },
  {
    name: 'audit-and-harden',
    title: 'Audit and harden a draft spec',
    description:
      'Runs deterministic anti-pattern and missing-term auditing on a draft spec, PRD, SQL model, or architecture doc and returns a Layer 2 hardening prompt for your LLM.',
    arguments: [
      { name: 'spec', description: 'Draft spec, PRD, SQL, or architecture doc to audit (20-8000 chars)', required: true },
      { name: 'focusDomain', description: 'Optional domain slug to prioritize findings', required: false },
    ],
    render: (args, origin) => {
      const spec = (args.spec ?? '').trim();
      if (spec.length < 20 || spec.length > 8000) return { error: '"spec" must be a string between 20 and 8000 characters' };
      const focus = args.focusDomain?.trim();
      if (focus && !isDomainId(focus)) return { error: `"focusDomain" must be one of: ${DOMAIN_IDS.join(', ')}` };
      const built = buildHardenPrompt(spec, { focusDomain: focus ? (focus as DomainSlug) : undefined, origin });
      return { description: 'Deterministic spec audit and hardening prompt', text: built.text };
    },
  },
];

export function promptsListPayload() {
  return PROMPTS.map((p) => ({ name: p.name, title: p.title, description: p.description, arguments: p.arguments }));
}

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
    } else if (spec.type === 'array') {
      if (!Array.isArray(v)) {
        errors.push(`"${key}" must be an array`);
        continue;
      }
      if (spec.minItems !== undefined && v.length < spec.minItems) {
        errors.push(`"${key}" must have at least ${spec.minItems} item(s)`);
        continue;
      }
      if (spec.maxItems !== undefined && v.length > spec.maxItems) {
        errors.push(`"${key}" must have at most ${spec.maxItems} items`);
        continue;
      }
      v.forEach((item, i) => {
        if (typeof item !== 'string') errors.push(`"${key}[${i}]" must be a string`);
        else if (spec.items?.minLength !== undefined && item.trim().length < spec.items.minLength) errors.push(`"${key}[${i}]" must be at least ${spec.items.minLength} characters`);
        else if (spec.items?.maxLength !== undefined && item.length > spec.items.maxLength) errors.push(`"${key}[${i}]" must be at most ${spec.items.maxLength} characters`);
      });
    } else if (spec.type === 'integer') {
      if (typeof v !== 'number' || !Number.isInteger(v)) {
        errors.push(`"${key}" must be an integer`);
        continue;
      }
      if (spec.minimum !== undefined && v < spec.minimum) errors.push(`"${key}" must be >= ${spec.minimum}`);
      if (spec.maximum !== undefined && v > spec.maximum) errors.push(`"${key}" must be <= ${spec.maximum}`);
    } else if (spec.type === 'boolean') {
      if (typeof v !== 'boolean') errors.push(`"${key}" must be a boolean`);
    }
  }
  return errors;
}

/** Everything wrong with a call: schema problems first, then the tool's rules across arguments. */
export function toolProblems(tool: ToolDef, args: Record<string, unknown>): string[] {
  const problems = validateArgs(tool.inputSchema, args);
  return problems.length || !tool.check ? problems : tool.check(args);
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
  return `${BRAND.name}: precise data, analytics, AI, product & software engineering vocabulary with implementation notes and agent anti-patterns. Before planning, building or analyzing, call ground_prompt with the ${LOOKUP_CONCEPTS} \`concepts\` an expert would raise for the request, by their standard names. From the terms it returns, pick 0-${MAX_PICKS} by meaning, hold the work to what those picks say to do and avoid, and ignore the rest. If none fit, carry on without them. ${WHEN_TO_SKIP} audit_spec is an optional keyword check for a finished draft. Human-readable pages: ${u.origin}/terms/<slug>.`;
}

function negotiate(requested: unknown): string {
  return typeof requested === 'string' && SUPPORTED_PROTOCOL_VERSIONS.includes(requested) ? requested : LATEST_PROTOCOL_VERSION;
}

function findTool(name: unknown): ToolDef | undefined {
  const resolved = typeof name === 'string' ? (LEGACY_TOOL_ALIASES[name] ?? name) : name;
  return TOOLS.find((t) => t.name === resolved);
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
          capabilities: { tools: { listChanged: false }, prompts: { listChanged: false } },
          serverInfo: { name: BRAND.mcpServerName, title: BRAND.name, version: BRAND.version, websiteUrl: originUrls(origin).origin },
          instructions: serverInstructions(origin),
        }),
      };
    }
    case 'ping':
      return { response: ok(id, {}) };
    case 'tools/list':
      if (params.cursor !== undefined) return { response: err(id, -32602, 'Invalid params: invalid cursor') };
      return { response: ok(id, { tools: toolsListPayload() }) };
    case 'tools/call': {
      const requestedName = params.name;
      const tool = findTool(requestedName);
      if (typeof requestedName !== 'string' || !tool) {
        return { response: err(id, -32602, `Unknown tool: ${String(requestedName)}. Available: ${TOOLS.map((t) => t.name).join(', ')}`) };
      }
      const args = (params.arguments ?? {}) as Record<string, unknown>;
      const problems = toolProblems(tool, args);
      if (problems.length) {
        const payload = { error: 'invalid_arguments', tool: requestedName, problems, inputSchema: tool.inputSchema };
        return { response: ok(id, { content: [{ type: 'text', text: JSON.stringify(payload) }], structuredContent: payload, isError: true }) };
      }
      try {
        const { result, isError } = tool.run(args, origin);
        return {
          response: ok(id, {
            content: [{ type: 'text', text: JSON.stringify(result) }],
            structuredContent: result,
            ...(isError ? { isError: true } : {}),
          }),
        };
      } catch (e) {
        // Fail loud: surface the internal error to the caller rather than an empty success.
        return { response: err(id, -32603, `Internal error in ${requestedName}: ${e instanceof Error ? e.message : String(e)}`) };
      }
    }
    case 'resources/list':
      if (params.cursor !== undefined) return { response: err(id, -32602, 'Invalid params: invalid cursor') };
      return { response: ok(id, { resources: [] }) };
    case 'prompts/list':
      if (params.cursor !== undefined) return { response: err(id, -32602, 'Invalid params: invalid cursor') };
      return { response: ok(id, { prompts: promptsListPayload() }) };
    case 'prompts/get': {
      const name = params.name;
      const prompt = PROMPTS.find((p) => p.name === name);
      if (typeof name !== 'string' || !prompt) {
        return { response: err(id, -32602, `Unknown prompt: ${String(name)}. Available: ${PROMPTS.map((p) => p.name).join(', ')}`) };
      }
      const rawArgs = params.arguments ?? {};
      if (typeof rawArgs !== 'object' || rawArgs === null || Array.isArray(rawArgs)) {
        return { response: err(id, -32602, 'Invalid params: prompt arguments must be an object of strings') };
      }
      const allowed = new Set(prompt.arguments.map((a) => a.name));
      const strArgs: Record<string, string> = {};
      for (const [k, v] of Object.entries(rawArgs as Record<string, unknown>)) {
        if (!allowed.has(k)) return { response: err(id, -32602, `Unknown prompt argument "${k}" (allowed: ${[...allowed].join(', ')})`) };
        if (typeof v !== 'string') return { response: err(id, -32602, `Prompt argument "${k}" must be a string`) };
        strArgs[k] = v;
      }
      for (const def of prompt.arguments) {
        if (def.required && (!strArgs[def.name] || !strArgs[def.name].trim())) {
          return { response: err(id, -32602, `Missing required prompt argument "${def.name}"`) };
        }
      }
      const rendered = prompt.render(strArgs, origin);
      if ('error' in rendered) return { response: err(id, -32602, `Invalid prompt arguments: ${rendered.error}`) };
      return {
        response: ok(id, {
          description: rendered.description,
          messages: [{ role: 'user', content: { type: 'text', text: rendered.text } }],
        }),
      };
    }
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
export async function handleMcp(request: Request, origin: string, usage?: UsageDataset): Promise<Response> {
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
  void recordUsage(usage, messages, request.headers, (name) => findTool(name)?.name);
  if (!responses.length) return new Response(null, { status: 202, headers: { ...MCP_CORS_HEADERS, 'MCP-Protocol-Version': version } });
  return json(batch ? responses : responses[0], 200, version);
}

export { isDomainId };
export type { DomainSlug };
