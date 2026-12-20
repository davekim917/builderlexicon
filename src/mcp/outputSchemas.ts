/**
 * JSON Schema (2020-12) output contracts for the five MCP tools, advertised as \`outputSchema\` in
 * tools/list (MCP 2025-06-18+) and paired with the \`structuredContent\` of each tools/call result.
 *
 * Every root schema is \`type: "object"\`. Tools that can also answer with an \`isError: true\`
 * structured payload (argument validation for every tool; \`not_found\` for get_term) describe those
 * variants with \`oneOf\`, so the official SDK client — which validates any present
 * structuredContent against the tool's outputSchema — accepts both success and error results.
 *
 * Standing rule: no volatile catalog counts in schema text (descriptions stay evergreen).
 */
import { DOMAIN_IDS } from '../data/domains';
import { VOICE_IDS } from '../data/voices';
import { ARCHETYPE_LABELS } from '../components/demos/labels';

type Schema = Record<string, unknown>;

const str = (description?: string): Schema => ({ type: 'string', ...(description ? { description } : {}) });
const int = (description?: string): Schema => ({ type: 'integer', minimum: 0, ...(description ? { description } : {}) });
const bool = (description?: string): Schema => ({ type: 'boolean', ...(description ? { description } : {}) });
const strArray = (description?: string): Schema => ({ type: 'array', items: { type: 'string' }, ...(description ? { description } : {}) });
const domainId = (description?: string): Schema => ({ type: 'string', enum: [...DOMAIN_IDS], ...(description ? { description } : {}) });
const voiceId: Schema = { type: 'string', enum: [...VOICE_IDS] };
const archetype: Schema = { type: 'string', enum: Object.keys(ARCHETYPE_LABELS), description: 'Interactive demo archetype for the term' };
const obj = (properties: Record<string, Schema>, required: string[], extra: Schema = {}): Schema => ({ type: 'object', properties, required, additionalProperties: false, ...extra });

/** Argument-validation failure payload returned with isError: true by every tool. */
const invalidArguments: Schema = obj(
  {
    error: { const: 'invalid_arguments' },
    tool: str('Name of the tool that rejected the arguments'),
    problems: strArray('Human-readable validation problems'),
    inputSchema: { type: 'object', description: "The tool's inputSchema, echoed so callers can correct the arguments" },
  },
  ['error', 'tool', 'problems', 'inputSchema'],
);

const withErrors = (description: string, success: Schema, errors: Schema[] = []): Schema => ({
  type: 'object',
  description,
  oneOf: [success, ...errors, invalidArguments],
});

const termSummaryProps: Record<string, Schema> = {
  slug: str('Canonical term slug; pass to get_term'),
  term: str(),
  domain: domainId(),
  short: str('One-line plain-English summary'),
  primaryVoice: str('Canonical practitioner voice tag'),
  archetype,
  url: str('Human-readable term page URL'),
};
const termSummaryRequired = ['slug', 'term', 'domain', 'short', 'primaryVoice', 'archetype', 'url'];

export const listDomainsOutputSchema = withErrors(
  'Every lexicon domain with its live term count, canonical practitioner voices and sample term slugs, plus the catalog total.',
  obj(
    {
      totalTerms: int('Live terms across all domains (computed at request time)'),
      domains: {
        type: 'array',
        items: obj(
          {
            id: domainId(),
            name: str(),
            description: str(),
            termCount: int('Live terms in this domain'),
            canonicalVoices: { type: 'array', items: obj({ id: voiceId, label: str() }, ['id', 'label']) },
            sampleTerms: { ...strArray('Up to 3 sample term slugs'), maxItems: 3 },
          },
          ['id', 'name', 'description', 'termCount', 'canonicalVoices', 'sampleTerms'],
        ),
      },
    },
    ['totalTerms', 'domains'],
  ),
);

export const searchTermsOutputSchema = withErrors(
  'Paginated search hits as compact term summaries with the reason each hit matched.',
  obj(
    {
      query: str('The query as received'),
      totalMatches: int('Total matching terms across all pages'),
      offset: int(),
      limit: int(),
      hasMore: bool('True when more matches exist after this page'),
      count: int('Results on this page'),
      results: {
        type: 'array',
        items: obj({ ...termSummaryProps, matchReason: str('Why this term matched, e.g. exact alias, prefix or typo fallback') }, [...termSummaryRequired, 'matchReason']),
      },
    },
    ['query', 'totalMatches', 'offset', 'limit', 'hasMore', 'count', 'results'],
  ),
);

const getTermSuccess = obj(
  {
    slug: str('Canonical slug (differs from the requested slug when resolvedFrom is present)'),
    term: str(),
    aka: strArray('Aliases and abbreviations'),
    domain: domainId(),
    domainName: str(),
    short: str(),
    definition: str(),
    voiceLineage: obj(
      {
        primaryVoice: str(),
        secondaryVoice: str('Present when the concept bridges two traditions'),
        voiceId,
        traditionNote: str(),
      },
      ['primaryVoice', 'voiceId', 'traditionNote'],
    ),
    implementationNotes: strArray(),
    typicalValues: strArray(),
    antiPatterns: strArray('Failure modes AI agents commonly produce'),
    relatedTerms: strArray('Related slugs'),
    triggerPhrases: strArray('Vague phrases that route to this term'),
    companionTerms: strArray('Slugs that should co-occur with this term'),
    demo: obj({ archetype, label: str(), caption: str() }, ['archetype', 'label', 'caption']),
    url: str('Human-readable term page URL'),
    json: str('JSON API URL for this term'),
    resolvedFrom: str('The requested slug or alias when it differed from the canonical slug'),
  },
  [
    'slug',
    'term',
    'aka',
    'domain',
    'domainName',
    'short',
    'definition',
    'voiceLineage',
    'implementationNotes',
    'typicalValues',
    'antiPatterns',
    'relatedTerms',
    'triggerPhrases',
    'companionTerms',
    'demo',
    'url',
    'json',
  ],
);

const getTermNotFound = obj(
  {
    error: { const: 'not_found' },
    slug: str('The requested slug'),
    message: str(),
    suggestions: { ...strArray('Closest canonical slugs'), maxItems: 3 },
  },
  ['error', 'slug', 'message', 'suggestions'],
  { description: 'Returned with isError: true when no term matches the slug' },
);

export const getTermOutputSchema = withErrors('Full record for one term, or a not_found payload with closest slug suggestions.', getTermSuccess, [getTermNotFound]);

export const groundPromptOutputSchema = withErrors(
  'Precise lexicon terms grounded from a vague request, with detected domains and a ready-to-paste grounded prompt scaffold.',
  obj(
    {
      request: str('The request as received'),
      detectedDomains: { type: 'array', items: domainId() },
      recommendedTerms: {
        type: 'array',
        items: obj(
          {
            slug: str(),
            term: str(),
            domain: domainId(),
            primaryVoice: str(),
            score: { type: 'number', description: 'Deterministic relevance score' },
            matched: strArray('Phrases, aliases or companion links that matched'),
            whyItMatters: str(),
            implementationNote: str(),
            antiPatternsToAvoid: strArray(),
            url: str(),
          },
          ['slug', 'term', 'domain', 'primaryVoice', 'score', 'matched', 'whyItMatters', 'implementationNote', 'antiPatternsToAvoid', 'url'],
        ),
      },
      reframedPromptScaffold: str('Markdown prompt scaffold to paste into an agent'),
      engine: str('Deterministic engine description'),
    },
    ['request', 'detectedDomains', 'recommendedTerms', 'reframedPromptScaffold', 'engine'],
  ),
);

export const reframeRequestOutputSchema = groundPromptOutputSchema;

const slugTerm = { slug: str(), term: str() };

export const auditSpecOutputSchema = withErrors(
  'Deterministic audit of a draft spec: covered and matched terms, missing critical terms, anti-pattern findings, missing companions and a Markdown hardening checklist.',
  obj(
    {
      coveredTerms: { type: 'array', items: obj({ ...slugTerm, evidence: str() }, ['slug', 'term', 'evidence']) },
      matchedTerms: { type: 'array', items: obj({ ...slugTerm, phrases: strArray() }, ['slug', 'term', 'phrases']) },
      missingCriticalTerms: {
        type: 'array',
        items: obj(
          {
            ...slugTerm,
            domain: domainId(),
            severity: { type: 'string', enum: ['critical', 'recommended'] },
            triggeredBy: strArray('Detected concepts that require this term'),
            riskIfOmitted: str(),
            constraintToAdd: str(),
            url: str(),
          },
          ['slug', 'term', 'domain', 'severity', 'triggeredBy', 'riskIfOmitted', 'constraintToAdd', 'url'],
        ),
      },
      antiPatternFindings: {
        type: 'array',
        items: obj({ ...slugTerm, evidence: str(), risk: str(), fix: str(), url: str() }, ['slug', 'term', 'evidence', 'risk', 'fix', 'url']),
      },
      missingCompanions: {
        type: 'array',
        items: obj({ ...slugTerm, companionOf: str('Slug of the covered term this companion belongs with'), why: str(), url: str() }, ['slug', 'term', 'companionOf', 'why', 'url']),
      },
      sharpenedChecklist: str('Markdown hardening checklist'),
      detectedConcepts: strArray(),
      focusDomain: { type: ['string', 'null'], enum: [...DOMAIN_IDS, null], description: 'The requested focus domain, or null' },
      totalFindings: int('Findings before the maxFindings cap'),
      truncated: bool('True when findings were omitted because of maxFindings'),
      engine: str('Deterministic engine description'),
    },
    [
      'coveredTerms',
      'matchedTerms',
      'missingCriticalTerms',
      'antiPatternFindings',
      'missingCompanions',
      'sharpenedChecklist',
      'detectedConcepts',
      'focusDomain',
      'totalFindings',
      'truncated',
      'engine',
    ],
  ),
);

export const sharpenSpecOutputSchema = auditSpecOutputSchema;
