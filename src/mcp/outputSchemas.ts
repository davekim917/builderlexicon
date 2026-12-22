/**
 * JSON Schema (2020-12) output contracts for the MCP tools, advertised as \`outputSchema\` in
 * tools/list (MCP 2025-06-18+) and paired with the \`structuredContent\` of each tools/call result.
 *
 * Every root schema is \`type: "object"\`. Tools that can also answer with an \`isError: true\`
 * structured payload (argument validation for every tool; \`not_found\` for get_term) describe those
 * variants with \`oneOf\`, so the official SDK client — which validates any present
 * structuredContent against the tool's outputSchema — accepts both success and error results.
 *
 * Standing rule: no volatile catalog counts in schema text (descriptions stay evergreen).
 */
import { MENU_MAX_DOMAINS } from '../config/lookup';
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
    companionTerms: strArray('Slugs that should co-occur with this term'),
    demo: obj({ archetype, label: str(), caption: str() }, ['archetype', 'label', 'caption']),
    url: str('Human-readable term page URL'),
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
    'companionTerms',
    'demo',
    'url',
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

export const getTermsOutputSchema = withErrors(
  'Full records for the requested slugs (deduplicated, in request order) plus any slugs that matched no term; isError is set only when none matched.',
  obj(
    {
      // Items reference get_term's record shape by description instead of repeating its schema, which would grow every tools/list.
      terms: {
        type: 'array',
        items: { type: 'object', properties: { slug: str(), term: str() }, required: ['slug', 'term'], description: 'The same record get_term returns for this slug' },
      },
      notFound: { type: 'array', items: obj({ slug: str('The requested slug'), suggestions: { ...strArray('Closest canonical slugs'), maxItems: 3 } }, ['slug', 'suggestions']) },
      next: str('How to choose which of these terms to apply'),
    },
    ['terms', 'notFound', 'next'],
  ),
  [
    obj(
      {
        error: { const: 'not_found' },
        message: str(),
        terms: { type: 'array', maxItems: 0 },
        notFound: { type: 'array', items: obj({ slug: str('The requested slug'), suggestions: { ...strArray('Closest canonical slugs'), maxItems: 3 } }, ['slug', 'suggestions']) },
      },
      ['error', 'message', 'terms', 'notFound'],
      { description: 'Returned with isError: true when no requested slug matched a term' },
    ),
  ],
);

const termUrl = str('Term page URL template; replace {slug} with a slug');

/** Menu answer: returned when the caller names `domains`. */
const termMenu = obj(
  {
    menu: {
      type: 'object',
      description: 'Every term of each requested domain: domain id, then term slug, then one-line meaning',
      minProperties: 1,
      maxProperties: MENU_MAX_DOMAINS,
      propertyNames: { enum: [...DOMAIN_IDS] },
      additionalProperties: { type: 'object', additionalProperties: { type: 'string' } },
    },
    next: str('How to choose from the menu and what to call next'),
  },
  ['menu', 'next'],
);

export const groundPromptOutputSchema = withErrors(
  'With `domains`: a menu of every term in those domains to choose from. Without: terms matched on keywords, with a ready-to-paste prompt scaffold that carries each term\'s summary, rule and main anti-pattern.',
  obj(
    {
      detectedDomains: { type: 'array', items: domainId() },
      recommendedTerms: {
        type: 'array',
        items: obj(
          {
            slug: str(),
            term: str(),
            domain: domainId(),
            matched: strArray('Phrases, aliases or companion links that matched'),
            antiPatternsToAvoid: strArray(),
          },
          ['slug', 'term', 'domain', 'matched', 'antiPatternsToAvoid'],
        ),
      },
      reframedPromptScaffold: str('Markdown prompt scaffold to paste into an agent'),
      termUrl,
    },
    ['detectedDomains', 'recommendedTerms', 'reframedPromptScaffold', 'termUrl'],
  ),
  [termMenu],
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
          },
          ['slug', 'term', 'domain', 'severity', 'triggeredBy', 'riskIfOmitted'],
        ),
      },
      antiPatternFindings: {
        type: 'array',
        items: obj({ ...slugTerm, evidence: str(), risk: str() }, ['slug', 'term', 'evidence', 'risk']),
      },
      missingCompanions: {
        type: 'array',
        items: obj({ ...slugTerm, companionOf: str('Slug of the covered term this companion belongs with'), why: str() }, ['slug', 'term', 'companionOf', 'why']),
      },
      sharpenedChecklist: str("Markdown hardening checklist with each missing term's constraint and each anti-pattern's fix"),
      detectedConcepts: strArray(),
      focusDomain: { type: ['string', 'null'], enum: [...DOMAIN_IDS, null], description: 'The requested focus domain, or null' },
      totalFindings: int('Findings before the maxFindings cap'),
      truncated: bool('True when findings were omitted because of maxFindings'),
      termUrl,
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
      'termUrl',
    ],
  ),
);

export const sharpenSpecOutputSchema = auditSpecOutputSchema;
