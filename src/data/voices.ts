import type { Voice, VoiceId } from './types';

/**
 * Canonical Voice Registry (spec §2). Attribution signals intellectual lineage only:
 * every tradition line is an original summary, never a quote.
 */
export const VOICES: readonly Voice[] = [
  { id: 'joe-reis', label: 'Joe Reis', practitioners: 'Joe Reis & Matt Housley', tradition: 'Data engineering lifecycle and its undercurrents; fit-for-purpose (mixed-model) data modeling.' },
  { id: 'andrew-ng', label: 'Andrew Ng', practitioners: 'Andrew Ng', tradition: 'Data-centric AI, ML/DL fundamentals, systematic error analysis and agentic design patterns.' },
  { id: 'andrej-karpathy', label: 'Andrej Karpathy', practitioners: 'Andrej Karpathy', tradition: 'LLMs from first principles: tokenization, the pretraining → post-training pipeline, context engineering, Software 3.0.' },
  { id: 'kimball-inmon-linstedt', label: 'Kimball · Inmon · Linstedt', practitioners: 'Ralph Kimball, Bill Inmon, Dan Linstedt', tradition: 'Dimensional modeling, the enterprise warehouse (3NF / CIF) and Data Vault.' },
  { id: 'martin-kleppmann', label: 'Martin Kleppmann', practitioners: 'Martin Kleppmann', tradition: 'Distributed data systems: event logs, CDC, stream processing, replication and consistency.' },
  { id: 'tristan-handy-dbt', label: 'Tristan Handy / dbt', practitioners: 'Tristan Handy / dbt Labs', tradition: 'Analytics engineering: modular SQL DAGs, software practices for SQL, the semantic layer.' },
  { id: 'chad-sanderson', label: 'Chad Sanderson', practitioners: 'Chad Sanderson', tradition: 'Data contracts and shift-left governance between producers and consumers.' },
  { id: 'kohavi-pearl', label: 'Kohavi · Pearl', practitioners: 'Ron Kohavi & Judea Pearl', tradition: 'Trustworthy online controlled experiments and causal inference with DAGs.' },
  { id: 'rob-hyndman', label: 'Rob Hyndman', practitioners: 'Rob Hyndman', tradition: 'Forecasting principles: decomposition, ETS/ARIMA, time-series CV, reconciliation and honest intervals.' },
  { id: 'huyen-husain-yan-liu', label: 'Huyen · Husain · Yan · Liu', practitioners: 'Chip Huyen, Hamel Husain, Eugene Yan, Jason Liu', tradition: 'Production ML and LLM systems: retrieval, structured outputs, error-analysis-first evals.' },
  { id: 'harness-engineering', label: 'Harness Engineering', practitioners: 'Barry Zhang (Anthropic), Boris Cherny, Thariq, Lauren Tan', tradition: 'Agent harness engineering: progressive disclosure, skills, hooks, subagents and verification loops.' },
  { id: 'context-security-practitioners', label: 'Willison · Martin', practitioners: 'Simon Willison & Lance Martin', tradition: 'Context engineering (write, select, compress, isolate) and prompt-injection trust boundaries.' },
  { id: 'peter-fader', label: 'Peter Fader', practitioners: 'Peter Fader', tradition: 'Customer centricity, the customer-base audit and probabilistic CLV models.' },
  { id: 'brian-balfour-reforge', label: 'Brian Balfour / Reforge', practitioners: 'Brian Balfour / Reforge', tradition: 'Growth loops, activation and habit moments, retention curves, behavioral instrumentation.' },
  { id: 'sharp-binet', label: 'Sharp · Binet', practitioners: 'Byron Sharp & Les Binet', tradition: 'Evidence-based marketing effectiveness: availability, brand vs. activation, share of voice, MMM.' },
];

export const VOICE_IDS = VOICES.map((v) => v.id) as VoiceId[];

const byId = new Map(VOICES.map((v) => [v.id, v]));

export function getVoice(id: string): Voice | undefined {
  return byId.get(id as VoiceId);
}

export function isVoiceId(id: unknown): id is VoiceId {
  return typeof id === 'string' && byId.has(id as VoiceId);
}

/** Practitioner name → registry id. Covers every name used in the spec §6 lineage tags. */
const PERSON_TO_VOICE: Readonly<Record<string, VoiceId>> = {
  'Joe Reis': 'joe-reis',
  'Andrew Ng': 'andrew-ng',
  'Andrej Karpathy': 'andrej-karpathy',
  'Ralph Kimball': 'kimball-inmon-linstedt',
  'Bill Inmon': 'kimball-inmon-linstedt',
  'Dan Linstedt': 'kimball-inmon-linstedt',
  'Martin Kleppmann': 'martin-kleppmann',
  'Tristan Handy': 'tristan-handy-dbt',
  'Chad Sanderson': 'chad-sanderson',
  'Ron Kohavi': 'kohavi-pearl',
  'Judea Pearl': 'kohavi-pearl',
  'Rob Hyndman': 'rob-hyndman',
  'Chip Huyen': 'huyen-husain-yan-liu',
  'Hamel Husain': 'huyen-husain-yan-liu',
  'Eugene Yan': 'huyen-husain-yan-liu',
  'Jason Liu': 'huyen-husain-yan-liu',
  'Barry Zhang': 'harness-engineering',
  'Barry Zhang (Anthropic)': 'harness-engineering',
  'Boris Cherny': 'harness-engineering',
  'Thariq': 'harness-engineering',
  'Lauren Tan': 'harness-engineering',
  'Simon Willison': 'context-security-practitioners',
  'Lance Martin': 'context-security-practitioners',
  'Peter Fader': 'peter-fader',
  'Brian Balfour': 'brian-balfour-reforge',
  'Byron Sharp': 'sharp-binet',
  'Les Binet': 'sharp-binet',
};

/**
 * Canonical voiceId for a §6 lineage tag ("Martin Kleppmann / Joe Reis · …"): the registry id of
 * the first-named practitioner. Undefined when the lead name is not in the registry.
 */
export function voiceIdForLineage(tag: string): VoiceId | undefined {
  const lead = tag.split(' · ')[0].split(' / ')[0].trim();
  return PERSON_TO_VOICE[lead];
}
