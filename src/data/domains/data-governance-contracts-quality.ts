import type { LexiconTerm } from '../types';

/** Data Governance, Contracts & Quality (1 of 32 — Batch 1 migrates the v1 terms; new terms land in later batches). */
export const DATA_GOVERNANCE_CONTRACTS_QUALITY_TERMS: LexiconTerm[] = [
  {
    slug: "data-contract",
    term: "Data Contract",
    aka: [
      "schema contract",
      "model contract",
      "producer-consumer contract",
      "schema enforcement"
    ],
    domain: "data-governance-contracts-quality",
    short: "A machine-enforced agreement on schema, types, nulls, enums and freshness between producer and consumers.",
    definition: "A data contract is an explicit, machine-enforced agreement between a data producer and downstream consumers covering schema, data types, allowed nulls/enums, and freshness SLAs. It is checked in the producer’s CI, so breaking changes fail before merge instead of surfacing as broken dashboards.",
    voiceLineage: {
      primaryVoice: "Chad Sanderson · Data Contracts",
      voiceId: "chad-sanderson",
      traditionNote: "Central to the shift-left governance movement, which moves data quality enforcement to the producer before changes reach consumers."
    },
    typicalValues: [
      "Additive nullable fields: backward-compatible",
      "Renames / type narrowing / semantic changes: new versioned field + 30–90 day deprecation",
      "Enforced in CI via dbt model contracts, Protobuf/Avro/JSON Schema"
    ],
    implementationNotes: [
      "Enforce schemas at the boundary in CI, before data lands.",
      "Classify every change as breaking or backward-compatible and block breaking ones without a version bump.",
      "Include null-rate and enum constraints, not only column types."
    ],
    antiPatterns: [
      "Silently casting broken upstream types with TRY_CAST / COALESCE(..., 0), masking schema breaks as fake zeros.",
      "Renaming a column in place and letting downstream models fail (or worse, return NULL) in production.",
      "Writing the contract as a wiki page that no CI check ever reads."
    ],
    triggerPhrases: [
      "schema change",
      "schema changes",
      "upstream",
      "breaking change",
      "contract",
      "source system",
      "api data",
      "columns renamed",
      "type change",
      "data quality",
      "broke the dashboard",
      "validation",
      "producer"
    ],
    companionTerms: [
      "freshness-sla",
      "change-data-capture"
    ],
    relatedTerms: [
      "freshness-sla",
      "change-data-capture",
      "tool-calling-schema",
      "deterministic-guardrails"
    ],
    promptRule: "Enforce data contracts in CI; additive nullable changes pass, renames/type changes need a versioned field and deprecation window.",
    promptAvoid: "TRY_CAST/COALESCE masking upstream breaks as zeros.",
    demoConfig: {
      archetype: "schema-contract-validator",
      caption: "Additive nullable columns pass CI cleanly; renaming or widening a contracted column fails before merge.",
      baselineSchema: [
        {
          field: "order_id",
          type: "STRING",
          required: true,
          constraint: "unique"
        },
        {
          field: "amount_cents",
          type: "INT64",
          required: true,
          constraint: ">= 0"
        },
        {
          field: "currency",
          type: "STRING",
          required: true,
          constraint: "ISO-4217"
        }
      ],
      mutations: [
        {
          id: "add-nullable",
          label: "Add nullable promo_code",
          diffSummary: "+ promo_code: STRING (nullable)",
          severity: "compatible",
          failingChecks: [],
          downstreamImpact: "Zero downstream models broken."
        },
        {
          id: "rename-amount",
          label: "Rename amount_cents -> amount",
          diffSummary: "~ amount_cents -> amount: FLOAT64",
          severity: "breaking",
          failingChecks: [
            "Missing required column: amount_cents",
            "Type changed to FLOAT64"
          ],
          downstreamImpact: "Blocks PR: 11 downstream revenue models and 2 ML features depend on amount_cents."
        }
      ]
    }
  }
];
