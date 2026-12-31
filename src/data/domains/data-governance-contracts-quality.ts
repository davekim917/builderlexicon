import type { LexiconTerm } from '../types';

/** Data Governance, Contracts & Quality (60 of 60). */
export const DATA_GOVERNANCE_CONTRACTS_QUALITY_TERMS: LexiconTerm[] = [
  {
    slug: "data-contract",
    term: "Data contract",
    aka: [
      "schema contract",
      "model contract",
      "producer-consumer contract",
      "schema enforcement",
      "odcs",
      "producer-contract",
      "schema-sla"
    ],
    domain: "data-governance-contracts-quality",
    short: "A machine-enforced agreement on schema, types, nulls, enums and freshness between producer and consumers.",
    definition: "A data contract is an explicit, machine-enforced agreement between a data producer and downstream consumers covering schema, data types, allowed nulls/enums, and freshness SLAs. Schema changes are checked in the producer’s CI, so breaking changes fail before merge instead of surfacing as broken dashboards; freshness and live values need runtime checks.",
    voiceLineage: {
      primaryVoice: "Chad Sanderson · Data Contracts",
      voiceId: "chad-sanderson",
      traditionNote: "Central to the shift-left governance movement, which moves data quality enforcement to the producer before changes reach consumers."
    },
    typicalValues: [
      "Adding a nullable field is usually compatible; in Avro it also needs a default to read older records",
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
    relatedTerms: ["tool-calling-schema", "deterministic-guardrails", "software-1-2-3", "schema-drift"],
    promptRule: "Check every contract change for compatibility in CI and block breaking ones. Require a versioned field and deprecation window for renames and breaking type changes.",
    promptAvoid: "TRY_CAST/COALESCE masking upstream breaks as zeros.",
    demoConfig: {
      archetype: "schema-contract-validator",
      caption: "Here, nullable promo_code with a default passes CI. Renaming amount_cents and changing its type fails before merge.",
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
          label: "Add nullable promo_code with a default",
          diffSummary: "+ promo_code: STRING (nullable, default NULL)",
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
  },
  {
    slug: "shift-left-governance",
    term: "Shift-left data governance",
    aka: ["shift-left data quality", "producer-side enforcement", "upstream data governance", "contract checks in producer CI"],
    domain: "data-governance-contracts-quality",
    short: "Run data quality and schema checks in the producer's code review and CI, before bad data ships rather than after it lands.",
    definition: "Shift-left governance moves the checks that protect data consumers out of the warehouse and into the systems that produce the data: the application repository, its pull requests and its CI pipeline. A producer engineer learns that a change breaks a downstream contract while it is still a diff and costs minutes to fix, instead of after deploy when consumers have already read the bad data. Warehouse tests and observability still matter, but they become the safety net for what slips through rather than the first line of defense.",
    voiceLineage: {
      primaryVoice: "Chad Sanderson · Data Contracts",
      voiceId: "chad-sanderson",
      traditionNote: "Adapts the shift-left idea from software testing to data, treating the producing service as the owner of data quality and making contract violations fail the producer's build rather than a consumer's dashboard."
    },
    typicalValues: [
      "Contract check as a required status check on producer pull requests that touch event schemas, ORM models or CDC-replicated tables",
      "Layered defense: producer CI blocks schema and contract breaks; warehouse tests and observability catch semantic and volume issues after load",
      "Start with the tier-1 datasets behind revenue, finance or customer-facing outputs rather than every table at once"
    ],
    implementationNotes: [
      "Store the contract (schema, owner, semantics, SLOs) next to the producer code, for example a `datacontract.yaml` or `.avsc` file in the service repository.",
      "Add a CI job that diffs the proposed schema against the registered contract and fails the pull request on breaking changes.",
      "Map contracts to downstream consumers through lineage so the CI failure names the models, dashboards and owners that would break.",
      "Give producers an explicit path for intentional breaks: a new versioned field or topic plus a deprecation window, not an override flag.",
      "Keep warehouse-side tests (dbt tests, freshness, volume monitors) as the second layer and route their failures to the producing team."
    ],
    antiPatterns: [
      "Declaring shift-left done after adding more dbt tests in the warehouse, which still detect breaks only after bad data has landed.",
      "Writing contracts that only the data team reads, with no check in the producer's CI, so application engineers never see a failure.",
      "Blocking every producer change, additive ones included, until producers route around the check or disable it.",
      "A CI failure that says only `contract violated` without naming the consumer, the field and the fix."
    ],
    triggerPhrases: [
      "engineers keep breaking our pipelines",
      "catch data issues before they hit the warehouse",
      "make app teams own data quality",
      "upstream changes break dashboards without warning",
      "stop app releases from breaking analytics",
      "move data quality checks upstream"
    ],
    companionTerms: ["shift-left", "data-contract", "schema-registry-enforcement", "breaking-vs-non-breaking-change"],
    relatedTerms: ["impact-analysis-blast-radius", "circuit-breaker-data-pipeline", "producer-consumer-sla", "model-contracts-enforced", "outbox-pattern"],
    promptRule: "Enforce data contracts in the producer's pull-request CI first, and treat warehouse tests and monitors as a second layer that routes failures back to the producing team.",
    promptAvoid: "relying on downstream warehouse tests as the only gate for producer changes.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "The same PR renames total_cents to amount. Compare where the break is caught: in the producer's CI, by dbt tests after deploy, or by a stakeholder after wrong revenue ships.",
      nodes: [
        { id: "pr", label: "checkout-service PR #482", layer: "Producer" },
        { id: "ci", label: "contract check (CI)", layer: "CI gate", defaultLatencyMs: 45000 },
        { id: "topic", label: "orders.v1 topic", layer: "Ingestion" },
        { id: "raw", label: "raw.orders", layer: "Warehouse" },
        { id: "stg", label: "stg_orders + dbt tests", layer: "Transform" },
        { id: "fct", label: "fct_revenue", layer: "Marts" },
        { id: "dash", label: "exec revenue dashboard", layer: "Serving" }
      ],
      edges: [
        { from: "pr", to: "ci" },
        { from: "ci", to: "topic" },
        { from: "topic", to: "raw" },
        { from: "raw", to: "stg" },
        { from: "stg", to: "fct" },
        { from: "fct", to: "dash" }
      ],
      scenarios: [
        {
          id: "shift-left",
          label: "Contract check in producer CI",
          nodeStates: { pr: "degraded", ci: "failed", topic: "healthy", raw: "healthy", stg: "healthy", fct: "healthy", dash: "healthy" },
          summaryMetric: { label: "Break caught at", value: "PR review · 0 consumers affected" },
          explanation: "CI diffs the event schema against the contract and fails because total_cents disappears. The engineer adds amount alongside it, and total_cents stays until consumers migrate."
        },
        {
          id: "warehouse-only",
          label: "dbt tests in the warehouse only",
          nodeStates: { pr: "degraded", ci: "skipped", topic: "healthy", raw: "degraded", stg: "failed", fct: "skipped", dash: "degraded" },
          summaryMetric: { label: "Break caught at", value: "dbt build after deploy · revenue stale until hotfix" },
          explanation: "The change ships, raw.orders lands with total_cents NULL, and the not_null test fails, so dbt build skips fct_revenue. Nothing wrong is published, but the dashboard is stale until the producer rolls back."
        },
        {
          id: "no-checks",
          label: "No checks anywhere",
          nodeStates: { pr: "degraded", ci: "skipped", topic: "healthy", raw: "degraded", stg: "degraded", fct: "failed", dash: "failed" },
          summaryMetric: { label: "Break caught by", value: "a stakeholder · wrong revenue already served" },
          explanation: "stg_orders wraps the missing column in COALESCE(total_cents, 0), so every model builds and revenue drops to near zero for new orders. Someone in finance notices days later."
        }
      ]
    }
  },
  {
    slug: "schema-evolution-compatibility",
    term: "Backward, forward & full schema compatibility",
    aka: ["BACKWARD compatibility", "FORWARD compatibility", "FULL_TRANSITIVE", "schema compatibility mode", "Avro schema evolution"],
    domain: "data-governance-contracts-quality",
    short: "Registry rules for whether old and new schema versions can read each other's data, which decide who must upgrade first.",
    definition: "Backward compatibility means consumers on the new schema can read data written with the previous one, so consumers upgrade first; forward compatibility means consumers still on the old schema can read data written with the new one, so producers upgrade first. Full compatibility requires both, which in Avro-style formats leaves little beyond adding or removing fields that carry defaults. Transitive variants check a new version against every earlier version rather than only the latest, which matters when topics or tables retain old records that may be replayed.",
    voiceLineage: {
      primaryVoice: "Chad Sanderson · Data Contracts",
      secondaryVoice: "Martin Kleppmann · Schema Evolution",
      voiceId: "chad-sanderson",
      traditionNote: "Comes from serialization-format design for long-lived systems where readers and writers deploy independently, so decoders resolve a writer schema against a reader schema and compatibility becomes a checkable property of each change."
    },
    typicalValues: [
      "Confluent Schema Registry defaults to BACKWARD; use BACKWARD_TRANSITIVE or FULL_TRANSITIVE for topics replayed from the start or retained long term",
      "BACKWARD allows deleting fields and adding fields with defaults; FORWARD allows adding fields and deleting fields that had defaults; FULL allows only adding or removing fields that have defaults",
      "Avro promotions such as int to long and float to double pass BACKWARD but fail FORWARD",
      "Protobuf: never reuse or renumber a field tag; mark removed tags and names `reserved`"
    ],
    implementationNotes: [
      "Set compatibility per subject with `PUT /config/<subject>`, choosing `BACKWARD_TRANSITIVE`, or `FULL_TRANSITIVE` for shared long-retention topics.",
      "Give every new field a default (a `null` default on a union type for optional values) so it passes in both directions.",
      "Sequence deploys by mode: under BACKWARD upgrade consumers before producers, under FORWARD upgrade producers first, under FULL either order works.",
      "Ship a rename as add the new field, dual-write both, migrate consumers, then remove the old field.",
      "Run the compatibility check in CI against the registry (for example the Confluent Maven plugin `test-compatibility` goal) before the producer deploys."
    ],
    antiPatterns: [
      "Assuming BACKWARD means old consumers keep working; it protects new readers of old data, so a producer that upgrades first can still break old consumers.",
      "Adding a required field with no default, then switching the subject to NONE to get it registered.",
      "Checking only against the latest version on a topic that consumers replay from the earliest offset.",
      "Reusing a deleted Protobuf field number for a new field with a different type.",
      "Changing a field's meaning (cents to dollars) under the same name and type, which every compatibility mode accepts."
    ],
    triggerPhrases: [
      "which schema compatibility mode should we use",
      "schema registry rejected my change",
      "old consumers fail after producer deploy",
      "can I add a field without breaking consumers",
      "backward or forward compatible",
      "who upgrades first producer or consumer"
    ],
    companionTerms: ["schema-registry-enforcement", "breaking-vs-non-breaking-change", "data-contract"],
    relatedTerms: ["semantic-versioning-datasets", "change-data-capture", "outbox-pattern", "schema-on-read-vs-write", "schema-drift"],
    promptRule: "State each subject's compatibility mode, give every new field a default, and order consumer and producer upgrades to match the mode.",
    promptAvoid: "assuming backward-compatible means old consumers are safe, or lowering compatibility to NONE to register a change.",
    demoConfig: {
      archetype: "schema-contract-validator",
      caption: "orders-value v3 runs BACKWARD, the registry default. Pick a v4 change to see which modes reject it; warnings pass BACKWARD but fail FORWARD, so strict mode behaves like FULL.",
      baselineSchema: [
        { field: "order_id", type: "string", required: true, constraint: "message key" },
        { field: "customer_id", type: "string", required: true, constraint: "no default" },
        { field: "quantity", type: "int", required: true, constraint: ">= 1" },
        { field: "status", type: "enum OrderStatus", required: true, constraint: "PLACED, SHIPPED, CANCELLED" },
        { field: "coupon_code", type: "union [null, string]", required: false, constraint: "default null" }
      ],
      mutations: [
        {
          id: "add-optional",
          label: "Add gift_wrap with default",
          diffSummary: "+ gift_wrap: boolean, default false",
          severity: "compatible",
          failingChecks: [],
          downstreamImpact: "Passes BACKWARD, FORWARD and FULL: v4 readers fill the default on v3 records and v3 readers ignore the extra field, so deploy order does not matter."
        },
        {
          id: "add-required",
          label: "Add required loyalty_tier",
          diffSummary: "+ loyalty_tier: string (no default)",
          severity: "breaking",
          failingChecks: ["BACKWARD: v4 reader has no default for loyalty_tier when decoding v3 records", "FULL: fails because its backward half fails"],
          downstreamImpact: "The registry rejects v4 under BACKWARD. It would pass FORWARD only, since old readers skip unknown fields. Fix: give loyalty_tier a default."
        },
        {
          id: "remove-required",
          label: "Remove customer_id",
          diffSummary: "- customer_id: string (no default in v3)",
          severity: "warning",
          failingChecks: ["FORWARD: v3 readers expect customer_id and have no default to fill it"],
          downstreamImpact: "Passes BACKWARD, so the registry accepts it, but every consumer must move to v4 before the producer emits it or v3 readers fail on decode."
        },
        {
          id: "widen-int",
          label: "Widen quantity int to long",
          diffSummary: "~ quantity: int to long",
          severity: "warning",
          failingChecks: ["FORWARD: a v3 reader cannot narrow long back to int"],
          downstreamImpact: "Avro promotes int to long for new readers, so BACKWARD passes. Upgrade consumers first or old readers fail on v4 records."
        },
        {
          id: "enum-symbol",
          label: "Add enum symbol REFUNDED",
          diffSummary: "~ status: + REFUNDED",
          severity: "warning",
          failingChecks: ["FORWARD: v3 readers cannot resolve REFUNDED unless their enum already declares a default symbol"],
          downstreamImpact: "Safe for new readers, but old consumers fail the first time a refund is emitted. Upgrade consumers first or rely on a reader-side enum default."
        },
        {
          id: "type-change",
          label: "Change customer_id to int",
          diffSummary: "~ customer_id: string to int",
          severity: "breaking",
          failingChecks: ["BACKWARD: an int reader cannot decode string data", "FORWARD: a string reader cannot decode int data"],
          downstreamImpact: "Fails every mode. Ship a new field such as customer_key with a default and migrate consumers to it."
        }
      ]
    }
  },
  {
    slug: "breaking-vs-non-breaking-change",
    term: "Breaking vs. non-breaking schema changes",
    aka: ["backward-incompatible change", "non-breaking schema change", "additive schema change", "semantic breaking change"],
    domain: "data-governance-contracts-quality",
    short: "Classify each schema or meaning change by whether existing consumers keep working unchanged, and gate the ones that don't.",
    definition: "A change is non-breaking when every existing consumer keeps producing correct results without modification, as can happen when adding a nullable column, widening a type or adding a table. It is breaking when any consumer must change or silently gets different answers: removing, renaming or narrowing a column, changing units or grain, or changing what a field means without changing its shape. Semantic breaks are the dangerous class because type checks and schema diffs pass while the numbers move, so contracts must carry units, grain and business meaning, not only types.",
    voiceLineage: {
      primaryVoice: "Chad Sanderson · Data Contracts",
      voiceId: "chad-sanderson",
      traditionNote: "Extends API versioning discipline to data, where the consumer list is rarely fully known, so producers classify every change by its effect on existing readers and count changes in meaning as breaks even when the schema is unchanged."
    },
    typicalValues: [
      "Non-breaking if the format and all consumers support it: add a nullable column, table or defaulted field, widen VARCHAR(50) to VARCHAR(500) or INT to BIGINT",
      "Breaking: drop, rename or narrow a column, change type family, change units or grain, reuse a field name for a new meaning",
      "Intentional breaks ship as a new versioned column, model or topic with a 30–90 day deprecation window",
      "New enum values: safe for passthrough consumers, breaking for consumers with exhaustive CASE mappings, so announce them"
    ],
    implementationNotes: [
      "Run a schema diff in CI (dbt model contracts with versions, a registry compatibility check, or an information_schema diff) and fail on removals, renames and narrowing.",
      "Add a data diff against production for changed models so value-level semantic breaks surface on the pull request.",
      "Record units, currency, grain and inclusion rules in the contract so a semantic change is a reviewable diff, not a silent edit.",
      "Ship renames as expand and contract: add the new column, dual-write, migrate consumers, then drop the old one.",
      "Use column-level lineage to list who reads a column before classifying its removal as safe."
    ],
    antiPatterns: [
      "Treating a rename as cosmetic because the data is identical.",
      "Switching `amount` from net to gross of tax in place because the type did not change.",
      "Narrowing a column to save space and truncating or rejecting existing values.",
      "Calling an enum addition safe while downstream CASE statements map unknown values to NULL or `other`."
    ],
    triggerPhrases: [
      "is this schema change safe",
      "will renaming this column break anything",
      "dashboard numbers changed but nothing failed",
      "can I drop this column",
      "how do I classify a schema change",
      "safe way to change a column type"
    ],
    companionTerms: ["schema-evolution-compatibility", "data-contract", "column-level-lineage"],
    relatedTerms: ["semantic-versioning-datasets", "semantic-drift-unchanged-schema", "data-diff-pr-validation", "model-contracts-enforced", "data-deprecation-sunset-protocol"],
    promptRule: "Classify every schema or semantic change by whether existing consumers keep correct results unchanged, and ship breaking ones as new versioned fields with a deprecation window.",
    promptAvoid: "in-place renames, narrowing or meaning changes justified by a passing type check.",
    demoConfig: {
      archetype: "schema-contract-validator",
      caption: "Five changes to the fct_orders contract: a new column and a wider one pass, while a rename, a silent net-to-gross switch and a new status value missing from two consumers' exhaustive mappings block the PR.",
      baselineSchema: [
        { field: "order_id", type: "STRING", required: true, constraint: "unique" },
        { field: "status", type: "STRING", required: true, constraint: "placed, shipped, returned" },
        { field: "amount", type: "NUMERIC(12,2)", required: true, constraint: "net of tax, USD" },
        { field: "customer_note", type: "VARCHAR(50)", required: false },
        { field: "ordered_at", type: "TIMESTAMP", required: true, constraint: "UTC" }
      ],
      mutations: [
        {
          id: "add-nullable",
          label: "Add nullable sales_channel",
          diffSummary: "+ sales_channel: STRING (nullable)",
          severity: "compatible",
          failingChecks: [],
          downstreamImpact: "Queries that name their columns are unaffected; SELECT * consumers gain a column, one reason contracts discourage SELECT * downstream."
        },
        {
          id: "widen-note",
          label: "Widen customer_note to VARCHAR(500)",
          diffSummary: "~ customer_note: VARCHAR(50) to VARCHAR(500)",
          severity: "compatible",
          failingChecks: [],
          downstreamImpact: "All readers and destination columns in this example accept notes up to 500 characters."
        },
        {
          id: "rename",
          label: "Rename amount to order_amount",
          diffSummary: "~ amount becomes order_amount (same type)",
          severity: "breaking",
          failingChecks: ["Missing contracted column: amount", "Rename without a versioned replacement and deprecation window"],
          downstreamImpact: "Every query naming amount fails. Ship order_amount alongside amount, migrate consumers, then remove amount."
        },
        {
          id: "net-to-gross",
          label: "amount becomes gross of tax",
          diffSummary: "~ amount: from net of tax to gross of tax (type and name unchanged)",
          severity: "breaking",
          failingChecks: ["Contract semantics changed: amount basis from net to gross", "Data diff vs prod: amount differs on 9,412 of 9,412 matched orders"],
          downstreamImpact: "No type or name check fires, yet revenue jumps overnight. Add amount_gross as a new column and leave amount meaning net."
        },
        {
          id: "enum-value",
          label: "Add status value on_hold",
          diffSummary: "~ status accepted values: + on_hold",
          severity: "breaking",
          failingChecks: ["accepted_values: on_hold missing from 2 consumer models with exhaustive CASE mappings"],
          downstreamImpact: "Passthrough consumers are fine; the fulfilment model maps unknown statuses to NULL and silently drops held orders from its counts."
        }
      ]
    }
  },
  {
    slug: "producer-consumer-sla",
    term: "Data SLA",
    aka: ["data SLO", "data SLI", "data product service levels", "error budget for data"],
    domain: "data-governance-contracts-quality",
    short: "Measured promises a producer makes on freshness, completeness and quality, with SLIs, targets, owners and consequences.",
    definition: "A data SLA states what a dataset's producer commits to deliver, built from service level indicators (what is measured, such as load lag or row completeness), service level objectives (the target, such as ready by 07:00 UTC on 99% of days) and the agreed response when a target is missed. The SLO is the internal engineering target and the SLA the external commitment with consequences, so the SLO should be tighter than the SLA it backs. Without a fallback, a required upstream's delay causes a consumer miss once it exceeds the schedule slack; redundant sources can let it beat a single upstream's guarantee. Measure or model end-to-end attainment across the full lineage.",
    voiceLineage: {
      primaryVoice: "Chad Sanderson · Data Contracts",
      voiceId: "chad-sanderson",
      traditionNote: "Borrows the indicator, objective and error-budget vocabulary of site reliability engineering and applies it to datasets, turning vague producer and consumer expectations into measured targets inside a data contract."
    },
    typicalValues: [
      "Freshness SLI: `now() - max(loaded_at)` measured at the consumer's need-by time; SLO such as ready by 07:00 UTC on 99% of days",
      "Error budget: 99% over a rolling 90 days allows 0.9 late days, so one miss exhausts it; 98% allows 1.8",
      "Internal SLO earlier than the external SLA (for example SLO 06:30, SLA 08:00) to leave time to respond",
      "Planning estimate = upstream deadline + p95 transform runtime. Measure the share of days ready on time."
    ],
    implementationNotes: [
      "Write each SLA as an SLI query, target, measurement window, owner and escalation path inside the data contract, not in a slide.",
      "Compute SLIs from pipeline metadata (load timestamps, row counts, test results) into an `sla_measurements` table and chart attainment against the error budget.",
      "Measure how often the full pipeline meets the downstream deadline, including upstream delays, transform runtimes and fallbacks.",
      "Agree response tiers up front, such as tier-1 breaches paging the producer on-call and lower tiers opening a ticket.",
      "Review attainment each quarter and either fund reliability work or relax the SLA when the budget is routinely burned."
    ],
    antiPatterns: [
      "Promising an 08:00 dashboard on a single unreliable vendor feed without a fallback or evidence of on-time delivery.",
      "Measuring freshness as job success rather than data actually loaded and tested.",
      "Setting 100% targets, which leave no error budget and get ignored after the first miss.",
      "SLAs with no owner or consequence, so a breach changes nothing.",
      "Averaging attainment across tables so one chronically late tier-1 table hides behind many healthy ones."
    ],
    triggerPhrases: [
      "when will the data be ready",
      "set expectations with data consumers",
      "our upstream team keeps delivering late",
      "what should our data sla be",
      "dashboard must be ready by 8am",
      "hold source teams accountable for data"
    ],
    companionTerms: ["freshness-sla", "data-contract", "column-level-lineage"],
    relatedTerms: ["data-observability-five-pillars", "data-stewardship-ownership", "shift-left-governance", "orchestration-dag-scheduling"],
    promptRule: "Define each data SLA as an SLI, target, window, owner and response. Measure or model end-to-end attainment, including upstream delays, runtimes and fallbacks.",
    promptAvoid: "SLAs with no measured SLI, no owner, or no evidence the pipeline can meet them.",
    demoConfig: {
      archetype: "schema-contract-validator",
      caption: "fct_daily_revenue is due by 07:00 UTC. This planning check adds the 05:00 payments deadline to the 75-minute p95 runtime and blocks estimates past 07:00. Measure 99% attainment separately.",
      baselineSchema: [
        { field: "freshness", type: "SLI: now() - max(loaded_at)", required: true, constraint: "ready by 07:00 UTC on 99% of days" },
        { field: "completeness", type: "SLI: rows vs payments ledger", required: true, constraint: ">= 99.5% before publish" },
        { field: "upstream raw.payments", type: "producer SLO", required: true, constraint: "landed by 05:00 UTC" },
        { field: "transform runtime", type: "p95 duration", required: true, constraint: "75 min (estimated ready 06:15)" },
        { field: "breach response", type: "owner + severity", required: true, constraint: "payments-data on-call, sev-2" },
        { field: "error budget", type: "rolling 90 days", required: true, constraint: "0.9 late days" }
      ],
      mutations: [
        {
          id: "add-validation",
          label: "Producer adds a validation step",
          diffSummary: "~ transform p95: up from 75 to 95 min; estimated ready 06:35 UTC",
          severity: "compatible",
          failingChecks: [],
          downstreamImpact: "The estimate leaves 25 minutes before 07:00, and the extra checks protect completeness."
        },
        {
          id: "later-landing",
          label: "Payments lands at 06:00",
          diffSummary: "~ upstream SLO: from 05:00 to 06:00 UTC; estimated ready 07:15 UTC",
          severity: "breaking",
          failingChecks: ["Estimated ready time 07:15 UTC is later than the 07:00 UTC deadline", "Upstream SLO changed without the consumer owner's approval"],
          downstreamImpact: "The estimate misses the deadline by 15 minutes. Negotiate an earlier landing, cut runtime, or move the SLO with the consumers' agreement."
        },
        {
          id: "earlier-ask",
          label: "Finance asks for 06:00 ready",
          diffSummary: "~ freshness SLO: from 07:00 to 06:00 UTC",
          severity: "breaking",
          failingChecks: ["Requested 06:00 is earlier than the 06:15 estimate from 05:00 plus 75 min at p95"],
          downstreamImpact: "Check actual ready times before promising 06:00. Consider an earlier upstream deadline or incremental loads overnight."
        },
        {
          id: "drop-completeness",
          label: "Drop the completeness check",
          diffSummary: "- completeness SLI (saves 6 min)",
          severity: "warning",
          failingChecks: ["Contracted SLI completeness has no measurement"],
          downstreamImpact: "Freshness improves by minutes while a partially loaded day can now publish on time and wrong."
        },
        {
          id: "hundred-pct",
          label: "Raise SLO to 100% of days",
          diffSummary: "~ freshness SLO: from 99% to 100% of days",
          severity: "warning",
          failingChecks: ["Error budget becomes 0 days: the first late day misses the SLO"],
          downstreamImpact: "Sounds stronger but removes room for any incident; teams stop taking the target seriously after the first miss."
        }
      ]
    }
  },
  {
    slug: "schema-registry-enforcement",
    term: "Schema registry",
    aka: ["schema compatibility gate", "Confluent Schema Registry", "schema CI check"],
    domain: "data-governance-contracts-quality",
    short: "A central schema store plus CI checks that reject incompatible schema versions before producers can publish them.",
    definition: "A schema registry stores every version of each topic or dataset schema and checks each new version against a configured compatibility rule before accepting it. Serializers stamp every message with a schema ID, so consumers decode with the exact writer schema instead of guessing. The registry protects consumers only if registration happens through a reviewed path: compatibility tested in pull-request CI, production producers barred from auto-registering, and write access to compatibility settings limited to the platform team.",
    voiceLineage: {
      primaryVoice: "Chad Sanderson · Data Contracts",
      voiceId: "chad-sanderson",
      traditionNote: "Grew out of event-streaming practice, where producers and consumers deploy independently, and data-contract thinking turned the registry from a lookup service into a merge gate producers must pass before shipping."
    },
    typicalValues: [
      "Production producer config: `auto.register.schemas=false` with `use.latest.version=true`, so only CI-registered schemas are used",
      "CI calls `POST /compatibility/subjects/<subject>/versions/latest` (or the Maven plugin `test-compatibility` goal) on every pull request touching schemas",
      "Shared topics at BACKWARD_TRANSITIVE or FULL_TRANSITIVE; NONE only for scratch subjects"
    ],
    implementationNotes: [
      "Keep `.avsc` or `.proto` files in the producer repository and generate classes from them, so the schema in review is the schema that ships.",
      "Add a required CI job that tests each changed subject against the registry and fails the pull request on incompatibility.",
      "Register new versions from the deploy pipeline with a dedicated service account and remove registry write access from application credentials.",
      "Lock compatibility settings with registry ACLs or RBAC so nobody can switch a subject to NONE to push a change through.",
      "Alert on any schema version registered outside the pipeline."
    ],
    antiPatterns: [
      "Leaving `auto.register.schemas=true` in production, which registers whatever a producer sends at runtime and turns CI into a suggestion.",
      "Setting a subject to NONE to unblock a release and never restoring it.",
      "Using non-transitive BACKWARD on a topic replayed from the beginning, so a version compatible with the latest still fails on old records.",
      "Validating JSON payloads only in the consumer, after the producer has already published."
    ],
    triggerPhrases: [
      "how do we enforce schemas on kafka topics",
      "schema registry setup best practice",
      "block incompatible schema changes in CI",
      "producer published a bad schema",
      "auto register schemas in production",
      "who can change compatibility settings"
    ],
    companionTerms: ["schema-evolution-compatibility", "shift-left-governance", "data-contract"],
    relatedTerms: ["breaking-vs-non-breaking-change", "change-data-capture", "outbox-pattern", "dead-letter-queue", "slim-ci-state-defer"],
    promptRule: "Gate schema changes with a registry compatibility check in pull-request CI and disable runtime auto-registration in production producers.",
    promptAvoid: "runtime auto-registration and ad hoc compatibility downgrades to NONE.",
    demoConfig: {
      archetype: "schema-contract-validator",
      caption: "The payments-value subject is governed by config, not goodwill. Try a clean PR, a change only the transitive check catches, and three ways teams bypass the gate.",
      baselineSchema: [
        { field: "subject compatibility", type: "registry config", required: true, constraint: "BACKWARD_TRANSITIVE" },
        { field: "auto.register.schemas", type: "producer config", required: true, constraint: "false in production" },
        { field: "use.latest.version", type: "producer config", required: true, constraint: "true" },
        { field: "compatibility test", type: "CI job", required: true, constraint: "required check on schema PRs" },
        { field: "registry write access", type: "RBAC", required: true, constraint: "deploy service account only" },
        { field: "schema owner", type: "CODEOWNERS", required: true, constraint: "payments-platform" }
      ],
      mutations: [
        {
          id: "clean-pr",
          label: "PR adds optional refund_reason",
          diffSummary: "+ refund_reason: union [null, string], default null",
          severity: "compatible",
          failingChecks: [],
          downstreamImpact: "Compatible with all four registered versions; after merge the deploy pipeline registers v5."
        },
        {
          id: "transitive",
          label: "Re-add discount as int",
          diffSummary: "+ discount: int, default 0 (v1 had discount: string, v2 removed it)",
          severity: "breaking",
          failingChecks: ["BACKWARD_TRANSITIVE: v5 reader cannot decode v1 records where discount is a string"],
          downstreamImpact: "Plain BACKWARD would pass because it compares only with v4; any consumer replaying from the earliest offset would fail on v1 records."
        },
        {
          id: "auto-register",
          label: "Enable auto-registration",
          diffSummary: "~ auto.register.schemas: false becomes true (production producer)",
          severity: "warning",
          failingChecks: ["Producer config deviates from policy: auto.register.schemas=true in production"],
          downstreamImpact: "Compatible schemas would register at runtime without review, and incompatible ones fail on the first send instead of on the pull request."
        },
        {
          id: "set-none",
          label: "Set subject to NONE for a hotfix",
          diffSummary: "~ compatibility: BACKWARD_TRANSITIVE becomes NONE",
          severity: "breaking",
          failingChecks: ["Compatibility changed outside policy", "Change made by a user credential, not the deploy service account"],
          downstreamImpact: "Under NONE any schema registers, including ones that crash consumers mid-stream."
        },
        {
          id: "curl-register",
          label: "Register v5 by curl from a laptop",
          diffSummary: "+ v5 registered directly via REST, no merged PR",
          severity: "breaking",
          failingChecks: ["Registry write by user credential", "No passing compatibility check linked to a merged PR"],
          downstreamImpact: "The schema in production no longer matches the reviewed repository; revoke the credential and re-register through the pipeline."
        }
      ]
    }
  },
  {
    slug: "data-observability-five-pillars",
    term: "Data observability",
    aka: ["five pillars of observability", "data downtime monitoring", "freshness volume schema distribution lineage"],
    domain: "data-governance-contracts-quality",
    short: "Monitor freshness, volume, schema, distribution and lineage so incidents are caught and localized before consumers notice.",
    definition: "Data observability applies the monitoring discipline of software operations to datasets through five signals: freshness (is the data up to date), volume (did the expected number of rows arrive), schema (did the structure change), distribution (are values within their normal ranges) and lineage (what sits upstream and downstream of a problem). The first four detect that something is wrong; lineage turns an alert into a root cause and a list of affected consumers. It complements tests and contracts rather than replacing them, catching the failures nobody wrote an assertion for.",
    voiceLineage: {
      primaryVoice: "Joe Reis · DataOps Undercurrent",
      voiceId: "joe-reis",
      traditionNote: "Belongs to the DataOps undercurrent, which treats pipelines as production software needing monitoring, incident response and root-cause analysis, carried over from application observability to tables and columns."
    },
    typicalValues: [
      "Freshness: alert when table age exceeds the expected load interval plus a buffer, for example twice the schedule",
      "Volume and distribution: learned baselines with day-of-week seasonality and a 3σ band (Elementary `anomaly_sensitivity: 3`, `seasonality: day_of_week`)",
      "Schema: alert on any column add, drop or type change in tier-1 sources, and block in CI where contracts exist",
      "Lineage: every alert carries its downstream exposures and owners, not just a table name"
    ],
    implementationNotes: [
      "Inventory tier-1 tables and attach freshness, volume and schema monitors first; add distribution monitors on the columns that drive key metrics.",
      "Use `dbt source freshness` with `warn_after` and `error_after`, plus anomaly tests for volume and column metrics.",
      "Pull column-level lineage from the transformation layer and BI tool so alerts list impacted dashboards and owners.",
      "Route alerts to the owning team with severity set by downstream tier, and track time to detection and time to resolution.",
      "Review noisy monitors regularly and retune or delete them; an ignored alert channel is worse than none."
    ],
    antiPatterns: [
      "Monitoring only job success, so a job that loads zero rows on time looks healthy.",
      "Turning on anomaly detection for every column of every table and training everyone to mute the channel.",
      "Alerting without lineage, leaving the on-call engineer to guess which of 40 dashboards is wrong.",
      "Treating observability as a substitute for producer contracts, so known break types are detected only after consumers read them."
    ],
    triggerPhrases: [
      "how do we know when data breaks",
      "stakeholders find data issues before we do",
      "what should we monitor in our pipelines",
      "set up data monitoring",
      "pipeline succeeded but data is wrong",
      "too much data downtime"
    ],
    companionTerms: ["volume-anomaly-detection", "distribution-anomaly-monitor", "column-level-lineage", "freshness-sla"],
    relatedTerms: ["data-quality-dimensions", "circuit-breaker-data-pipeline", "producer-consumer-sla", "de-undercurrents", "anomaly-detection"],
    promptRule: "Monitor freshness, volume, schema and distribution on tier-1 tables and attach lineage to every alert so it names the root cause and the affected consumers.",
    promptAvoid: "job-success-only monitoring and blanket anomaly alerts with no lineage or owner.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "Two sources feed one revenue dashboard. Step through an incident per pillar to see what each monitor catches, then use lineage to trace a wrong dashboard back to the CRM branch.",
      nodes: [
        { id: "stripe", label: "Stripe API", layer: "Source" },
        { id: "crm", label: "Salesforce accounts", layer: "Source" },
        { id: "raw_pay", label: "raw.payments", layer: "Ingestion", defaultLatencyMs: 240000 },
        { id: "raw_acc", label: "raw.accounts", layer: "Ingestion", defaultLatencyMs: 180000 },
        { id: "stg_pay", label: "stg_payments", layer: "Transform" },
        { id: "stg_acc", label: "stg_accounts", layer: "Transform" },
        { id: "fct", label: "fct_revenue_by_segment", layer: "Mart" },
        { id: "dash", label: "finance revenue dashboard", layer: "Serving" }
      ],
      edges: [
        { from: "stripe", to: "raw_pay" },
        { from: "crm", to: "raw_acc" },
        { from: "raw_pay", to: "stg_pay" },
        { from: "raw_acc", to: "stg_acc" },
        { from: "stg_pay", to: "fct" },
        { from: "stg_acc", to: "fct" },
        { from: "fct", to: "dash" }
      ],
      scenarios: [
        {
          id: "freshness",
          label: "Freshness: payments sync stalls",
          nodeStates: { stripe: "healthy", crm: "healthy", raw_pay: "failed", raw_acc: "healthy", stg_pay: "degraded", stg_acc: "healthy", fct: "degraded", dash: "degraded" },
          summaryMetric: { label: "Freshness monitor", value: "raw.payments age 9 h vs 2 h expected" },
          explanation: "Every job succeeds but reprocesses old data. Only a freshness check on max(loaded_at) notices the connector stopped syncing."
        },
        {
          id: "volume",
          label: "Volume: half the rows arrive",
          nodeStates: { stripe: "healthy", crm: "healthy", raw_pay: "degraded", raw_acc: "healthy", stg_pay: "degraded", stg_acc: "healthy", fct: "degraded", dash: "degraded" },
          summaryMetric: { label: "Volume monitor", value: "raw.payments 21,400 rows vs about 44,000 expected" },
          explanation: "One API page size changed and pagination stopped early. Schema and freshness look fine; only the row count is wrong."
        },
        {
          id: "schema",
          label: "Schema: CRM field replaced",
          nodeStates: { stripe: "healthy", crm: "healthy", raw_pay: "healthy", raw_acc: "degraded", stg_pay: "healthy", stg_acc: "failed", fct: "skipped", dash: "degraded" },
          summaryMetric: { label: "Schema monitor", value: "accounts.segment dropped, segment_v2 added" },
          explanation: "A CRM admin replaced the segment picklist field. stg_accounts fails on the missing column and the mart is skipped, leaving the dashboard stale."
        },
        {
          id: "distribution",
          label: "Distribution: currency nulls spike",
          nodeStates: { stripe: "healthy", crm: "healthy", raw_pay: "degraded", raw_acc: "healthy", stg_pay: "degraded", stg_acc: "healthy", fct: "failed", dash: "failed" },
          summaryMetric: { label: "Distribution monitor", value: "payments.currency NULL up from 0.2% to 31%" },
          explanation: "Rows, schema and timing are all normal, but a third of payments lose their currency and drop out of converted revenue."
        },
        {
          id: "lineage",
          label: "Lineage: trace a wrong dashboard",
          nodeStates: { stripe: "healthy", crm: "failed", raw_pay: "healthy", raw_acc: "degraded", stg_pay: "healthy", stg_acc: "degraded", fct: "degraded", dash: "failed" },
          summaryMetric: { label: "Root cause via lineage", value: "Salesforce accounts · 1 of 2 upstream branches" },
          explanation: "Finance reports wrong segment totals. Lineage walks back from the dashboard, clears the payments branch, and lands on a bulk segment reassignment in the CRM."
        }
      ]
    }
  },
  {
    slug: "column-level-lineage",
    term: "Column-level data lineage",
    aka: ["field-level lineage", "column lineage", "attribute-level lineage", "column dependency graph", "data lineage"],
    domain: "data-governance-contracts-quality",
    short: "Lineage that traces each output column to the exact source columns and transformations that produce it.",
    definition: "Column-level lineage records, for every column in every model, dashboard field and feature, which upstream columns it was computed from and through which transformation. Table-level lineage says fct_daily depends on raw.orders; column-level lineage says net_revenue depends on amount_cents and discount_cents but not on coupon_code, which shrinks impact analysis from every consumer of a table to the few that read the changed field. It is extracted by parsing SQL and BI queries into column dependencies, so SELECT *, dynamic SQL and logic hidden in BI tools leave gaps that must be closed or flagged.",
    voiceLineage: {
      primaryVoice: "Joe Reis · Data Management",
      voiceId: "joe-reis",
      traditionNote: "Part of the data management undercurrent, where metadata about how data is derived is a first-class asset, refined from table-level dependency graphs to field-level graphs built by parsing the SQL itself."
    },
    typicalValues: [
      "Coverage goal: every tier-1 dashboard field and ML feature traceable to source columns, with unparsed queries listed explicitly",
      "OpenLineage `columnLineage` dataset facet for engine-emitted lineage; SQL parsers such as sqlglot `lineage()` for warehouse SQL",
      "Ban `SELECT *` in marts and exposures, because it hides which columns a consumer actually depends on"
    ],
    implementationNotes: [
      "Parse compiled dbt SQL or warehouse query history into column dependencies with a parser that resolves CTEs, aliases and `SELECT *` against the catalog.",
      "Ingest BI semantic models and saved queries so lineage reaches dashboard fields, not only marts.",
      "Store edges as (source_table, source_column, target_table, target_column, transform_type) to tell direct copies from aggregations and filters.",
      "Use it in CI: for a changed source column, list downstream columns, exposures and owners on the pull request.",
      "Report lineage gaps (dynamic SQL, Python transforms, unparsable queries) as a metric rather than silently dropping them."
    ],
    antiPatterns: [
      "Flagging every consumer of a table for review on any column change, so reviewers learn to ignore impact reports.",
      "Declaring a column unused because parsed lineage shows no readers, when a dashboard reads it through `SELECT *`.",
      "Trusting lineage that stops at the warehouse while the BI tool computes the actual KPI.",
      "Ignoring columns used only in joins and filters, though changing them changes every row of output."
    ],
    triggerPhrases: [
      "where does this column come from",
      "what uses this field",
      "can I safely drop this column",
      "trace a metric back to source",
      "which dashboards read this column",
      "field-level impact of a change"
    ],
    companionTerms: ["impact-analysis-blast-radius", "dbt-dag-ref-lineage", "exposure-downstream-tracking"],
    relatedTerms: ["breaking-vs-non-breaking-change", "data-observability-five-pillars", "pii-classification-tagging", "data-deprecation-sunset-protocol", "shadow-it-spreadsheet-sprawl"],
    promptRule: "Trace changes at column level, including columns used in joins and filters, and list the specific downstream fields and owners affected.",
    promptAvoid: "table-level impact lists and unused-column claims that ignore SELECT * and BI-side logic.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "Each node is a column. Change raw.orders.discount_cents and compare table-level lineage, which flags all 6 downstream columns, with column-level lineage, which flags 3; then drop coupon_code.",
      nodes: [
        { id: "amount", label: "raw.orders.amount_cents", layer: "Raw" },
        { id: "discount", label: "raw.orders.discount_cents", layer: "Raw" },
        { id: "order_id", label: "raw.orders.order_id", layer: "Raw" },
        { id: "coupon", label: "raw.orders.coupon_code", layer: "Raw" },
        { id: "stg_net", label: "stg_orders.net_amount", layer: "Staging" },
        { id: "stg_id", label: "stg_orders.order_id", layer: "Staging" },
        { id: "fct_rev", label: "fct_daily.net_revenue", layer: "Mart" },
        { id: "fct_cnt", label: "fct_daily.order_count", layer: "Mart" },
        { id: "aov", label: "exec_kpis.avg_order_value", layer: "Serving" },
        { id: "ops", label: "ops_dashboard.orders_tile", layer: "Serving" }
      ],
      edges: [
        { from: "amount", to: "stg_net" },
        { from: "discount", to: "stg_net" },
        { from: "order_id", to: "stg_id" },
        { from: "stg_net", to: "fct_rev" },
        { from: "stg_id", to: "fct_cnt" },
        { from: "fct_rev", to: "aov" },
        { from: "fct_cnt", to: "aov" },
        { from: "fct_cnt", to: "ops" }
      ],
      scenarios: [
        {
          id: "table-level",
          label: "Table-level: discount_cents changes",
          nodeStates: { amount: "healthy", discount: "failed", order_id: "healthy", coupon: "healthy", stg_net: "degraded", stg_id: "degraded", fct_rev: "degraded", fct_cnt: "degraded", aov: "degraded", ops: "degraded" },
          summaryMetric: { label: "Downstream columns flagged", value: "6 of 6" },
          explanation: "Table lineage knows only that stg_orders, fct_daily and both dashboards read raw.orders, so all of them need review, including the ops order count that never touches discounts."
        },
        {
          id: "column-level",
          label: "Column-level: discount_cents changes",
          nodeStates: { amount: "healthy", discount: "failed", order_id: "healthy", coupon: "healthy", stg_net: "degraded", stg_id: "healthy", fct_rev: "degraded", fct_cnt: "healthy", aov: "degraded", ops: "healthy" },
          summaryMetric: { label: "Downstream columns flagged", value: "3 of 6" },
          explanation: "Only net_amount, net_revenue and avg_order_value derive from discount_cents. order_id, order_count and the ops tile are cleared, so review goes to one owner instead of two."
        },
        {
          id: "drop-unused",
          label: "Column-level: drop coupon_code",
          nodeStates: { amount: "healthy", discount: "healthy", order_id: "healthy", coupon: "skipped", stg_net: "healthy", stg_id: "healthy", fct_rev: "healthy", fct_cnt: "healthy", aov: "healthy", ops: "healthy" },
          summaryMetric: { label: "Downstream columns flagged", value: "0 of 6 · safe to deprecate" },
          explanation: "No parsed query reads coupon_code, so it can be deprecated. Confirm no SELECT * or unparsed BI query is listed as a lineage gap before dropping it."
        }
      ]
    }
  },
  {
    slug: "impact-analysis-blast-radius",
    term: "Downstream impact analysis (blast radius)",
    aka: ["blast radius", "downstream impact analysis", "change impact report", "pre-merge impact check"],
    domain: "data-governance-contracts-quality",
    short: "Before merging a change, list every downstream model, dashboard, feature and owner it can affect, ranked by tier.",
    definition: "Impact analysis walks lineage downstream from a proposed change to list the models, dashboards, ML features and reverse ETL syncs, and their owners, that could be affected before the change merges. The useful output is not a raw node count but a ranked blast radius: which tier-1 exposures are hit, which owners must approve, and whether the change can merge, needs a migration window, or must ship as a new version. Run in CI, it turns producer changes from surprises into reviewed decisions with the right people in the loop.",
    voiceLineage: {
      primaryVoice: "Chad Sanderson · Data Contracts",
      voiceId: "chad-sanderson",
      traditionNote: "Follows the data-contract view that producers cannot protect consumers they cannot see, so each change is evaluated against its downstream dependents before merge, much as a code change is checked against its callers."
    },
    typicalValues: [
      "Gate by tier: a tier-1 exposure (finance, board, customer-facing, regulatory) in the blast radius requires its owner's approval",
      "`dbt ls --select state:modified+ --resource-type exposure --state prod-artifacts/` lists exposures downstream of changed models on a pull request",
      "Count distinct owners and tier-1 exposures, not nodes: 40 models of one team can be lower risk than 3 tier-1 outputs across three teams"
    ],
    implementationNotes: [
      "Declare exposures (dashboards, notebooks, ML features, reverse ETL syncs) with owner and tier so lineage ends at real consumers.",
      "In CI, compute downstream nodes of changed models and columns and post them on the pull request grouped by tier and owner.",
      "Require approval from owners of affected tier-1 exposures, and auto-pass changes whose new or changed columns have no downstream readers.",
      "Pair the list with a data diff of changed models so reviewers see how much values move, not only who reads them."
    ],
    antiPatterns: [
      "Posting a 300-node impact list with no tiering, which reviewers skim past.",
      "Computing impact at table level so every change looks catastrophic and the check gets turned off.",
      "Ignoring consumers outside the transformation tool: reverse ETL syncs, notebooks, BI extracts and ML features.",
      "Running impact analysis after merge as an incident tool instead of before merge as a gate."
    ],
    triggerPhrases: [
      "what will this change break",
      "who uses this table",
      "is it safe to change this model",
      "who do I need to notify about this change",
      "how big is the impact of this pr",
      "list downstream dashboards"
    ],
    companionTerms: ["column-level-lineage", "exposure-downstream-tracking", "shift-left-governance"],
    relatedTerms: ["breaking-vs-non-breaking-change", "data-diff-pr-validation", "slim-ci-state-defer", "golden-dataset-certification", "data-stewardship-ownership"],
    promptRule: "Before changing a model or source, list downstream models, exposures and owners grouped by tier and require approval from tier-1 owners.",
    promptAvoid: "untiered node counts and impact checks run only after merge.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "Three changes to dim_customers, three blast radii: an additive column auto-merges, a customer_tier change needs two tier-1 approvals, and dropping email breaks a sync. Table-level flags all 8.",
      nodes: [
        { id: "dim", label: "dim_customers (changed)", layer: "Model" },
        { id: "fsub", label: "fct_subscriptions", layer: "Model" },
        { id: "ford", label: "fct_orders", layer: "Model" },
        { id: "mrr", label: "mart_finance_mrr", layer: "Mart" },
        { id: "ltv", label: "mart_marketing_ltv", layer: "Mart" },
        { id: "board", label: "board MRR deck (tier 1)", layer: "Exposure" },
        { id: "churn", label: "churn model features (tier 1)", layer: "Exposure" },
        { id: "hubspot", label: "HubSpot sync (tier 2)", layer: "Exposure" },
        { id: "notebook", label: "ad hoc notebook (tier 3)", layer: "Exposure" }
      ],
      edges: [
        { from: "dim", to: "fsub" },
        { from: "dim", to: "ford" },
        { from: "dim", to: "ltv" },
        { from: "fsub", to: "mrr" },
        { from: "fsub", to: "churn" },
        { from: "ford", to: "ltv" },
        { from: "ford", to: "notebook" },
        { from: "mrr", to: "board" },
        { from: "ltv", to: "hubspot" }
      ],
      scenarios: [
        {
          id: "additive",
          label: "Add nullable acquisition_channel",
          nodeStates: { dim: "healthy", fsub: "healthy", ford: "healthy", mrr: "healthy", ltv: "healthy", board: "healthy", churn: "healthy", hubspot: "healthy", notebook: "healthy" },
          summaryMetric: { label: "Blast radius", value: "0 downstream readers · auto-merge" },
          explanation: "No downstream model selects the new column yet, so nothing can break and the check passes without approvals."
        },
        {
          id: "tier-logic",
          label: "Change customer_tier logic",
          nodeStates: { dim: "degraded", fsub: "degraded", ford: "healthy", mrr: "degraded", ltv: "healthy", board: "degraded", churn: "degraded", hubspot: "healthy", notebook: "healthy" },
          summaryMetric: { label: "Blast radius", value: "4 downstream nodes · 2 tier-1 exposures · 2 approvals" },
          explanation: "customer_tier flows into fct_subscriptions, then into MRR by tier on the board deck and into churn features. Finance and data science owners must approve; fct_orders and its consumers never read the column."
        },
        {
          id: "drop-email",
          label: "Drop email column",
          nodeStates: { dim: "degraded", fsub: "healthy", ford: "healthy", mrr: "healthy", ltv: "failed", board: "healthy", churn: "healthy", hubspot: "failed", notebook: "healthy" },
          summaryMetric: { label: "Blast radius", value: "2 downstream nodes · tier-2 sync would fail" },
          explanation: "mart_marketing_ltv selects email as the HubSpot match key, so the sync would stop updating contacts. Ship as a deprecation with a replacement key first."
        },
        {
          id: "table-level",
          label: "Same tier change, table-level view",
          nodeStates: { dim: "degraded", fsub: "degraded", ford: "degraded", mrr: "degraded", ltv: "degraded", board: "degraded", churn: "degraded", hubspot: "degraded", notebook: "degraded" },
          summaryMetric: { label: "Blast radius", value: "8 downstream nodes · 4 owners pinged" },
          explanation: "Without column lineage every dependent of dim_customers is flagged, twice the real radius of 4, and two owners are asked to review a change that cannot affect them."
        }
      ]
    }
  },
  {
    slug: "data-quality-dimensions",
    term: "Six dimensions of data quality",
    aka: ["DAMA data quality dimensions", "DQ dimensions", "data quality scorecard", "accuracy completeness timeliness validity", "data quality"],
    domain: "data-governance-contracts-quality",
    short: "Accuracy, completeness, consistency, timeliness, uniqueness and validity: six separately testable lenses on data quality.",
    definition: "The six dimensions split data quality into separately measurable properties: accuracy (values match the real world or a system of record), completeness (required rows and values are present), consistency (the same fact agrees across tables and systems), timeliness (data is available when needed), uniqueness (each entity appears once at the declared grain) and validity (values conform to type, format, range and allowed sets). Each dimension needs its own checks, and coverage is usually lopsided because validity and uniqueness are easy to assert in SQL while accuracy and consistency need a reference to compare against. Scoring each table on each dimension shows the gaps where nothing is measured, not just where checks fail.",
    voiceLineage: {
      primaryVoice: "Joe Reis · Data Management",
      voiceId: "joe-reis",
      traditionNote: "Comes from the data management tradition of profiling and assessing quality against named dimensions, widely codified by the DAMA community, which treats quality as fitness for a stated use rather than one score."
    },
    typicalValues: [
      "Validity and uniqueness: dbt `accepted_values`, `unique`, `not_null` and range tests on every tier-1 model",
      "Accuracy: reconcile totals to a system of record (payments ledger, ERP) within an agreed tolerance, for example 0.5%",
      "Timeliness: source freshness `warn_after` and `error_after` set from the consumer's need-by time",
      "Consistency: cross-table checks, such as order totals in fct_orders matching the sum of fct_order_lines"
    ],
    implementationNotes: [
      "Build a table-by-dimension coverage matrix for tier-1 datasets and fill empty cells before adding more checks to covered ones.",
      "Tag each test with its dimension (for example `meta: {dq_dimension: validity}`) so coverage can be reported from the dbt manifest.",
      "Add at least one reconciliation test per tier-1 fact against its system of record to cover accuracy.",
      "Report pass rates per dimension over a rolling window, not just the latest run, so flaky checks are visible.",
      "Tag each incident postmortem with the dimension that failed and whether any check covered it."
    ],
    antiPatterns: [
      "Publishing one blended quality score that averages hundreds of easy validity tests and hides an untested accuracy gap.",
      "Equating not_null and unique coverage with data quality.",
      "Checking accuracy by comparing a table with its own upstream copy instead of an independent source of truth.",
      "Skipping timeliness because the job succeeded, though the data it loaded was a day old."
    ],
    triggerPhrases: [
      "how do we measure data quality",
      "data quality scorecard",
      "what data quality tests should we have",
      "is our data good enough",
      "data quality framework for our warehouse",
      "build a dq dashboard"
    ],
    companionTerms: ["unique-not-null-tests", "referential-integrity-test", "data-observability-five-pillars"],
    relatedTerms: ["freshness-sla", "golden-dataset-certification", "producer-consumer-sla", "entity-resolution-mdm", "benfords-law-anomaly-check"],
    promptRule: "Assess and test quality per table across accuracy, completeness, consistency, timeliness, uniqueness and validity, and report unmeasured dimensions explicitly.",
    promptAvoid: "a single blended quality score, or treating not_null and unique tests as full coverage.",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "Four tables by six dimensions. Coverage shows 9 of 24 cells with no check; measured health shows 3 cells under 95%; incidents show 7 of 9 problems came from cells nobody measured.",
      rowLabels: ["fct_orders", "dim_customers", "inventory_snapshot", "web_events"],
      colLabels: ["Accuracy", "Completeness", "Consistency", "Timeliness", "Uniqueness", "Validity"],
      colorScale: "status",
      modes: [
        {
          id: "coverage",
          label: "Checks in place",
          cells: [
            [
              { value: 1, display: "1", detail: "SUM(amount) reconciled to the payments ledger within 0.5%", state: "active" },
              { value: 2, display: "2", detail: "not_null on order_id and customer_id", state: "active" },
              { value: 1, display: "1", detail: "relationships test: customer_id exists in dim_customers", state: "active" },
              { value: 1, display: "1", detail: "source freshness on raw.orders, error_after 6 h", state: "active" },
              { value: 1, display: "1", detail: "unique on order_id", state: "active" },
              { value: 2, display: "2", detail: "accepted_values on status; amount >= 0", state: "active" }
            ],
            [
              { value: 0, display: "none", detail: "No comparison of addresses or segments with the CRM of record", state: "pruned" },
              { value: 3, display: "3", detail: "not_null on customer_id, email, country", state: "active" },
              { value: 0, display: "none", detail: "No check that segment matches the CRM or the billing system", state: "pruned" },
              { value: 0, display: "none", detail: "No freshness check on the CRM extract", state: "pruned" },
              { value: 1, display: "1", detail: "unique on customer_id", state: "active" },
              { value: 2, display: "2", detail: "email format regex; country in ISO 3166 list", state: "active" }
            ],
            [
              { value: 0, display: "none", detail: "No reconciliation of on-hand units to warehouse counts", state: "pruned" },
              { value: 1, display: "1", detail: "not_null on sku and snapshot_date", state: "active" },
              { value: 0, display: "none", detail: "No check that units sold reconcile with fct_orders", state: "pruned" },
              { value: 0, display: "none", detail: "No check that today's snapshot exists", state: "pruned" },
              { value: 1, display: "1", detail: "unique on (sku, snapshot_date)", state: "active" },
              { value: 1, display: "1", detail: "on_hand_units >= 0", state: "active" }
            ],
            [
              { value: 0, display: "none", detail: "No comparison of event counts with the app's own telemetry", state: "pruned" },
              { value: 1, display: "1", detail: "not_null on event_id and event_time", state: "active" },
              { value: 0, display: "none", detail: "No check that purchase events match orders", state: "pruned" },
              { value: 1, display: "1", detail: "freshness on max(event_time), warn_after 2 h", state: "active" },
              { value: 0, display: "none", detail: "No dedupe test, though the SDK retries sends", state: "pruned" },
              { value: 1, display: "1", detail: "accepted_values on event_name from the tracking plan", state: "active" }
            ]
          ],
          summaryReadout: { label: "Cells with no check", value: "9 of 24" }
        },
        {
          id: "health",
          label: "Measured health (last 30 runs)",
          cells: [
            [
              { value: 96.7, display: "96.7%", detail: "29 of 30 runs within tolerance; one miss from a late refund batch", state: "active" },
              { value: 100, display: "100%", detail: "30 of 30 runs pass", state: "active" },
              { value: 93.3, display: "93.3%", detail: "28 of 30: orders referencing customers not yet loaded", state: "warn" },
              { value: 100, display: "100%", detail: "30 of 30 runs fresh", state: "active" },
              { value: 100, display: "100%", detail: "30 of 30 runs pass", state: "active" },
              { value: 100, display: "100%", detail: "30 of 30 runs pass", state: "active" }
            ],
            [
              { value: 0, display: "not measured", detail: "No check, so no pass rate", state: "pruned" },
              { value: 100, display: "100%", detail: "30 of 30 runs pass", state: "active" },
              { value: 0, display: "not measured", detail: "No check, so no pass rate", state: "pruned" },
              { value: 0, display: "not measured", detail: "No check, so no pass rate", state: "pruned" },
              { value: 100, display: "100%", detail: "30 of 30 runs pass", state: "active" },
              { value: 90, display: "90%", detail: "27 of 30: malformed emails from a partner import", state: "warn" }
            ],
            [
              { value: 0, display: "not measured", detail: "No check, so no pass rate", state: "pruned" },
              { value: 100, display: "100%", detail: "30 of 30 runs pass", state: "active" },
              { value: 0, display: "not measured", detail: "No check, so no pass rate", state: "pruned" },
              { value: 0, display: "not measured", detail: "No check, so no pass rate", state: "pruned" },
              { value: 100, display: "100%", detail: "30 of 30 runs pass", state: "active" },
              { value: 100, display: "100%", detail: "30 of 30 runs pass", state: "active" }
            ],
            [
              { value: 0, display: "not measured", detail: "No check, so no pass rate", state: "pruned" },
              { value: 96.7, display: "96.7%", detail: "29 of 30 runs pass", state: "active" },
              { value: 0, display: "not measured", detail: "No check, so no pass rate", state: "pruned" },
              { value: 83.3, display: "83.3%", detail: "25 of 30: the event stream lagged during traffic peaks", state: "warn" },
              { value: 0, display: "not measured", detail: "No check, so no pass rate", state: "pruned" },
              { value: 100, display: "100%", detail: "30 of 30 runs pass", state: "active" }
            ]
          ],
          summaryReadout: { label: "Measured cells under 95%", value: "3 of 15" }
        },
        {
          id: "incidents",
          label: "Stakeholder incidents (last quarter)",
          cells: [
            [
              { value: 0, display: "0", detail: "No incidents", state: "active" },
              { value: 0, display: "0", detail: "No incidents", state: "active" },
              { value: 1, display: "1", detail: "Orders missing from a regional report until customers loaded; the test had flagged it", state: "warn" },
              { value: 0, display: "0", detail: "No incidents", state: "active" },
              { value: 0, display: "0", detail: "No incidents", state: "active" },
              { value: 0, display: "0", detail: "No incidents", state: "active" }
            ],
            [
              { value: 1, display: "1", detail: "Wrong shipping region for migrated accounts; no accuracy check existed", state: "warn" },
              { value: 0, display: "0", detail: "No incidents", state: "active" },
              { value: 2, display: "2", detail: "Segment disagreed with billing in two board reports; unmeasured", state: "warn" },
              { value: 0, display: "0", detail: "No incidents", state: "active" },
              { value: 0, display: "0", detail: "No incidents", state: "active" },
              { value: 0, display: "0", detail: "Failures were caught by the email test before anyone noticed", state: "active" }
            ],
            [
              { value: 0, display: "0", detail: "No incidents", state: "active" },
              { value: 0, display: "0", detail: "No incidents", state: "active" },
              { value: 0, display: "0", detail: "No incidents", state: "active" },
              { value: 3, display: "3", detail: "Replenishment ran on a two-day-old snapshot three times; unmeasured", state: "warn" },
              { value: 0, display: "0", detail: "No incidents", state: "active" },
              { value: 0, display: "0", detail: "No incidents", state: "active" }
            ],
            [
              { value: 0, display: "0", detail: "No incidents", state: "active" },
              { value: 0, display: "0", detail: "No incidents", state: "active" },
              { value: 0, display: "0", detail: "No incidents", state: "active" },
              { value: 1, display: "1", detail: "A conversion dashboard read a lagging stream; the freshness warning was ignored", state: "warn" },
              { value: 1, display: "1", detail: "SDK retries double-counted sign-ups; no dedupe test existed", state: "warn" },
              { value: 0, display: "0", detail: "No incidents", state: "active" }
            ]
          ],
          summaryReadout: { label: "Incidents from unmeasured cells", value: "7 of 9" }
        }
      ]
    }
  },
  {
    slug: "circuit-breaker-data-pipeline",
    term: "Data quality circuit breaker (halt / quarantine / warn)",
    aka: ["data circuit breaker", "pipeline circuit breaker", "quarantine table", "publish gate", "quarantine vs halt vs warn", "contract violation handling", "contract enforcement mode", "fail open vs fail closed pipeline"],
    domain: "data-governance-contracts-quality",
    short: "Check each batch before it publishes, and halt, quarantine bad rows or warn according to the failure and dataset tier.",
    definition: "A data circuit breaker runs quality and contract checks between computing a batch and publishing it, and gives every check an explicit action on failure. Halt blocks the publish so consumers keep the last good version, quarantine moves violating rows to a side table and publishes the rest, and warn publishes everything and alerts the owner. The choice depends on the kind of failure and the dataset's tier: a schema break on a revenue table halts, a few malformed clickstream events are quarantined under a cap, and a sandbox table warns. The cap needs tuning: too tight and the breaker trips on noise, too loose and bad data flows through.",
    voiceLineage: {
      primaryVoice: "Chad Sanderson · Data Contracts",
      voiceId: "chad-sanderson",
      traditionNote: "Adapts the circuit-breaker pattern from distributed systems to batch data, combined with write-audit-publish staging, so a failure stops propagating at the point of detection instead of reaching every consumer."
    },
    typicalValues: ["Halt: schema breaks and dataset-level failures (volume, null rate, reconciliation), above all on tier 1 (finance, regulatory, customer-facing)", "Quarantine: isolated bad rows up to a cap such as 1% of the batch; above the cap, halt, because the remainder is no longer representative", "Warn: tier-3 or sandbox data only, with a named owner and a triage SLA", "`dbt build` skips downstream models when an error-severity test fails; `warn_if` and `error_if` set count thresholds per test"],
    implementationNotes: ["Attach a tier and an action (halt, quarantine or warn) to every rule, not one global setting per pipeline.", "Write-audit-publish: write to staging (`orders__staging` or a table-format branch), audit row count, key uniqueness, null rate on critical columns and reconciliation to source, then swap or fast-forward to publish.", "Send failing rows to `orders_quarantine` with `raw_payload`, `failed_rule`, `batch_id` and `quarantined_at`, partitioned by date.", "On a halt, keep consumers on the last good partition and page the owner; show a stale or partial-data banner downstream whenever a halt or quarantine affects inputs.", "Alert on quarantine volume and age, and provide a reviewed, idempotent replay once the cause is fixed."],
    antiPatterns: ["Running tests after the data is already in the production table, which detects the problem but does not contain it.", "Silently dropping rows with a WHERE clause, or coercing them with `TRY_CAST(... AS NUMBER)` or `COALESCE(x, 0)`, so defects become missing rows, NULLs and zeros.", "Halting on any single bad row or on a warning-level rule for a non-critical table, causing outages that teams learn to override.", "A quarantine table with no owner, alert or replay path, where rows pile up unseen.", "Quarantining without a cap, or when failures cluster in one partner or region, so the published total looks complete but is biased."],
    triggerPhrases: ["stop bad data from reaching dashboards", "should the pipeline fail on bad data", "skip bad rows or stop the load", "quarantine bad records", "where do invalid rows go", "dbt test failures block everything", "write audit publish pattern", "bad data keeps flowing downstream"],
    companionTerms: ["blue-green-wap-deploy", "dead-letter-queue", "data-observability-five-pillars"],
    relatedTerms: ["shift-left-governance", "volume-anomaly-detection", "distribution-anomaly-monitor", "idempotency", "unique-not-null-tests"],
    promptRule: "Audit each batch in staging before publishing, and give every rule an action by dataset tier: halt and signal staleness, quarantine under a cap with a replay path, or warn.",
    promptAvoid: "testing after publish, silently dropping or coercing bad rows, or halting on low-severity rules",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "A 48,210-row payments batch passes through audits before publish. Compare a clean run, 145 rows quarantined under the 1% tolerance, a tripped breaker on an 18% null spike, and no breaker at all.",
      nodes: [
        { id: "ingest", label: "raw.payments batch", layer: "Ingestion" },
        { id: "staging", label: "payments__staging", layer: "Write" },
        { id: "audit", label: "audits: volume, nulls, keys, reconcile", layer: "Audit", defaultLatencyMs: 38000 },
        { id: "quarantine", label: "payments_quarantine", layer: "Quarantine" },
        { id: "publish", label: "fct_payments (published)", layer: "Publish" },
        { id: "dash", label: "finance dashboard", layer: "Serving" },
        { id: "retl", label: "CRM revenue sync", layer: "Serving" }
      ],
      edges: [
        { from: "ingest", to: "staging" },
        { from: "staging", to: "audit" },
        { from: "audit", to: "quarantine" },
        { from: "audit", to: "publish" },
        { from: "publish", to: "dash" },
        { from: "publish", to: "retl" }
      ],
      scenarios: [
        {
          id: "clean",
          label: "Clean batch",
          nodeStates: { ingest: "healthy", staging: "healthy", audit: "healthy", quarantine: "skipped", publish: "healthy", dash: "healthy", retl: "healthy" },
          summaryMetric: { label: "Published / quarantined", value: "48,210 / 0" },
          explanation: "Every audit passes, the staged batch is swapped into production, and nothing goes to quarantine."
        },
        {
          id: "row-quarantine",
          label: "145 bad rows (0.3%)",
          nodeStates: { ingest: "healthy", staging: "healthy", audit: "degraded", quarantine: "degraded", publish: "healthy", dash: "healthy", retl: "healthy" },
          summaryMetric: { label: "Published / quarantined", value: "48,065 / 145 (0.3% < 1% tolerance)" },
          explanation: "Rows with negative amounts fail a row-level rule and are quarantined with the rule name. The share is under tolerance, so the rest publishes and the owner gets a ticket."
        },
        {
          id: "tripped",
          label: "Breaker trips: 18% null amount",
          nodeStates: { ingest: "degraded", staging: "degraded", audit: "failed", quarantine: "skipped", publish: "skipped", dash: "degraded", retl: "degraded" },
          summaryMetric: { label: "Published / quarantined", value: "0 / batch held · last good partition served" },
          explanation: "A dataset-level null-rate audit fails, so nothing publishes. Consumers stay on yesterday's correct data, marked stale, while the owner is paged."
        },
        {
          id: "no-breaker",
          label: "No breaker (test after publish)",
          nodeStates: { ingest: "degraded", staging: "skipped", audit: "skipped", quarantine: "skipped", publish: "failed", dash: "failed", retl: "failed" },
          summaryMetric: { label: "Bad rows served", value: "8,678 rows to 2 consumers" },
          explanation: "The same 18% null batch lands directly in production. The dashboard understates revenue and the sync pushes wrong values into the CRM before any test runs."
        }
      ]
    }
  },
  {
    slug: "volume-anomaly-detection",
    term: "Row-volume anomaly detection",
    aka: ["row count anomaly", "volume monitor", "missing rows alert", "day-of-week baseline", "seasonal dynamic thresholds", "dynamic thresholds", "seasonality-aware alerting", "static min max bounds"],
    domain: "data-governance-contracts-quality",
    short: "Alert when a table's row count departs from its expected seasonal pattern, not from one flat global threshold.",
    definition: "Volume anomaly detection compares each period's row count with an expected value and band learned from history, flagging sudden drops (lost partitions, broken filters, failed syncs) and spikes (duplicate loads, replays). Most business tables have a strong weekly cycle, so a static band wide enough to tolerate the weekend dip is too wide to catch a real 30% drop, while a weekday-aware band can be tight and sensitive at once. Band width trades false alarms against missed incidents. The same method works for null rates and key sums.",
    voiceLineage: {
      primaryVoice: "Joe Reis · DataOps Undercurrent",
      voiceId: "joe-reis",
      traditionNote: "Part of the DataOps undercurrent, which borrows statistical process control and seasonal baselines from operations monitoring so that row counts are judged against what is normal for that day rather than a fixed number."
    },
    typicalValues: ["Baseline from the same weekday over the trailing 4–8 weeks, adjusted for trend and holidays. Elementary's `volume_anomalies` with `seasonality: day_of_week` covers only the weekday part", "Band of about 3σ of the deseasonalized residual (Elementary default `anomaly_sensitivity: 3`), tuned per table", "Robust σ estimate for the residual: MAD × 1.4826", "Incident, backfill and migration days excluded from the training window, or the band learns them as normal"],
    implementationNotes: ["Count rows per event-time day (`SELECT DATE(event_time) AS d, COUNT(*) FROM orders GROUP BY 1`) and wait for the lateness window to close before judging a day.", "Start with a weekday median plus trend before heavier models. Feed in a holiday and promotion calendar so planned dips and spikes are expected.", "Alert outside expected ± k·σ, choosing k from the table's false-alarm budget. Show expected and observed values side by side, and review false alarms and misses monthly.", "Store daily volume, null rate and key sums per table so each has a history to model.", "Treat a zero-row load as a hard failure independent of the model, and feed tier-1 volume alerts into the circuit breaker so a collapse blocks publication."],
    antiPatterns: ["Using a static `row_count > 1000` check that passes a 40% drop, or min/max values copied from one ordinary week.", "Widening a static band to silence weekend alerts until a real outage fits inside it.", "Using one global mean ± 3σ band across all days, so the weekend dip inflates σ and real drops hide inside it.", "Training the baseline on a window that contains the incident, so the anomaly becomes the new normal.", "Counting by load timestamp, so a late batch looks like a drop today and a spike tomorrow."],
    triggerPhrases: ["alert when row counts drop", "table loaded half the usual rows", "how do I detect missing data", "row count monitor keeps firing on weekends", "too many false alarms on volume", "set thresholds for row counts", "holiday traffic triggered alerts", "static thresholds keep breaking"],
    companionTerms: ["data-observability-five-pillars", "anomaly-detection-time-series", "circuit-breaker-data-pipeline"],
    relatedTerms: ["distribution-anomaly-monitor", "time-series-decomposition", "late-arriving-data", "freshness-sla", "anomaly-detection"],
    promptRule: "Judge row counts against a weekday- and holiday-aware baseline fitted without incident days, alert on robust residuals, and size the band from the table's false-alarm budget.",
    promptAvoid: "fixed min/max row-count bounds, one global band on a weekly series, or bands widened to silence weekend alerts",
    demoConfig: {
      archetype: "curve-slider-sim",
      caption: "Eight weeks of daily orders, −30% incident on day 42. A static 3σ band must be ±54% wide to absorb the weekly swing and never fires; the day-of-week band is ±12% and catches it. Even a 2σ static band catches it only 6% of the time.",
      xLabel: "Day",
      yLabel: "Daily row count (index, 100 = average)",
      xRange: [0, 56],
      yRange: [0, 200],
      formulaId: "seasonal-anomaly-band",
      sliders: [
        { id: "seasonalBand", label: "Band type (0 = static, 1 = day-of-week)", min: 0, max: 1, step: 1, defaultValue: 0 },
        { id: "k", label: "Band width k (σ)", min: 2, max: 5, step: 0.5, defaultValue: 3 },
        { id: "weeklyAmp", label: "Weekly swing", min: 0, max: 40, step: 5, defaultValue: 25, unit: "%" },
        { id: "incidentSize", label: "Incident size", min: -60, max: 20, step: 5, defaultValue: -30, unit: "%" }
      ],
      presets: [
        { label: "Static global band", values: { seasonalBand: 0, k: 3 } },
        { label: "Day-of-week band", values: { seasonalBand: 1, k: 3 } },
        { label: "Static band tightened to 2σ", values: { seasonalBand: 0, k: 2 } }
      ],
      readouts: [
        { id: "detectionPct", label: "Chance the incident day alerts", unit: "%" },
        { id: "falseAlarmsPer30d", label: "False alarms in 30 days" },
        { id: "bandHalfWidthPct", label: "Band half-width", unit: "%" },
        { id: "flaggedDays", label: "Days outside band (8 weeks)" }
      ]
    }
  },
  {
    slug: "distribution-anomaly-monitor",
    term: "Distribution monitoring",
    aka: ["null rate monitor", "null spike alert", "column profile drift", "column value distribution check"],
    domain: "data-governance-contracts-quality",
    short: "Track each critical column's value distribution and null rate against a baseline and alert when the shape shifts.",
    definition: "Distribution monitoring profiles a column on each load (null share, histogram buckets, distinct count, min and max) and compares it with a trailing baseline, so a load with the right row count and schema but wrong values still raises an alert. Null-rate spikes are the most common signal, typically from an upstream field rename, a failed join or a source that stopped sending a value, while a vanished bucket often means a new upstream filter. Drift statistics such as PSI or a Kolmogorov-Smirnov distance summarize the shift, but thresholds belong to each column because some columns are naturally volatile.",
    voiceLineage: {
      primaryVoice: "Joe Reis · DataOps Undercurrent",
      voiceId: "joe-reis",
      traditionNote: "Comes from the DataOps practice of continuous data profiling, which treats the statistical shape of each important column as an expectation to monitor, in the same spirit as drift checks on model inputs."
    },
    typicalValues: [
      "PSI below 0.1 stable, 0.1 to 0.25 investigate, above 0.25 significant shift (common convention)",
      "Null-rate tolerance: Great Expectations `expect_column_values_to_not_be_null` with `mostly=0.98`, or Elementary column anomalies on `null_percent`",
      "Baseline on a trailing 2 to 4 weeks with the same day-of-week mix, excluding incident days"
    ],
    implementationNotes: [
      "Pick the columns that drive tier-1 metrics or joins and profile them on each load: `COUNT_IF(col IS NULL) / COUNT(*)`, bucket counts, distinct count.",
      "Store profiles in a `column_profiles` table keyed by table, column and load date so baselines are queryable.",
      "Compare each load with the baseline using PSI or KS on buckets plus a null-rate check, with a threshold per column.",
      "Keep NULL as an explicit bucket so missing values show up as distribution shift instead of being dropped.",
      "Link alerts to column-level lineage so the owner sees which upstream field changed."
    ],
    antiPatterns: [
      "Monitoring only `AVG(col)`, which ignores NULLs and so hides a null spike entirely.",
      "Applying one PSI threshold to every column, creating noise on volatile ones and missing shifts on stable ones.",
      "Filling NULLs with 0 upstream of the monitor, so missing data looks like a real value.",
      "Re-baselining automatically every day, so a slow drift never alerts."
    ],
    triggerPhrases: [
      "column suddenly full of nulls",
      "values look different than last week",
      "monitor null percentage",
      "data looks off but tests pass",
      "detect distribution changes in a column",
      "field stopped being populated"
    ],
    companionTerms: ["data-observability-five-pillars", "volume-anomaly-detection", "concept-drift"],
    relatedTerms: ["data-quality-dimensions", "circuit-breaker-data-pipeline", "semantic-drift-unchanged-schema", "null-propagation-three-valued"],
    promptRule: "Profile critical columns on each load with NULL as an explicit bucket and alert on per-column drift thresholds such as PSI above 0.25.",
    promptAvoid: "average-only monitors and NULL-filling before profiling.",
    demoConfig: {
      archetype: "distribution-drift-lab",
      caption: "Grey bars are a normal load of days_to_delivery with NULL as its own bucket (2.5%). A carrier scan outage crosses PSI 0.25 at 2.5, when NULL reaches 12.5%; a filter dropping same-day rows alone gives PSI 0.59.",
      metricLabel: "shipments.days_to_delivery per load (NULL = no delivery scan yet)",
      baselineBins: [120, 310, 260, 140, 90, 40, 15, 25],
      binLabels: ["0", "1", "2", "3", "4–6", "7–13", "14+", "NULL"],
      sliders: [
        { id: "tailInflate", label: "Carrier scan outage (14+ and NULL swell)", min: 0, max: 4, step: 0.5, defaultValue: 0.5 },
        { id: "truncateBelow", label: "Upstream filter drops fastest buckets", min: 0, max: 2, step: 1, defaultValue: 0 }
      ],
      toggles: [{ id: "showReference", label: "Show baseline load", defaultChecked: true }],
      statLabel: "PSI",
      alertThreshold: 0.25
    }
  },
  {
    slug: "data-catalog-vs-governance",
    term: "Active metadata vs. passive data catalog",
    aka: ["data catalog", "active metadata", "passive data catalog", "active vs passive metadata", "metadata activation", "metadata-driven automation", "runtime metadata", "event-driven catalog"],
    domain: "data-governance-contracts-quality",
    short: "A passive catalog waits to be searched; active metadata pushes context and policy into the tools people use.",
    definition: "A passive data catalog crawls schemas on a schedule and waits for people to search it, so its descriptions, owners and tags go stale and nothing enforces them. Active metadata is collected continuously from query logs, lineage events, test results and usage, then pushed back into workflows: it can block a deploy, mask a newly tagged column, alert an owner, show a certification badge in BI or tell an AI agent which table is current. The practical test is whether the metadata changes behavior anywhere without a human reading it. A catalog that only documents is a reference, not a control.",
    voiceLineage: {
      primaryVoice: "Joe Reis · Data Management",
      voiceId: "joe-reis",
      traditionNote: "Comes from the data management tradition of metadata as the backbone of governance, updated by the move from static documentation repositories to metadata that is streamed, computed from usage and acted on automatically."
    },
    typicalValues: ["Defined in code (dbt `meta`, YAML): descriptions, owners, tiers and PII tags, synced to the catalog rather than typed into it", "Collected automatically: lineage from query logs or OpenLineage, freshness, test status and usage counts", "First automations worth building: PII tag drives masking, owner drives alert routing, deprecation flag drives BI warnings, lineage drives CI impact analysis", "Descriptions go stale within weeks unless reviewed with code changes; report assets whose owner has left or whose tier-1 review is overdue"],
    implementationNotes: ["Keep descriptions, owners, tiers and tags in the repository so they change in the same PR as the model, and publish them to the catalog from CI.", "Generate lineage, usage and freshness from warehouse logs, the orchestrator and dbt artifacts. Use usage to rank search results and find unused tables.", "Wire metadata into one enforcement point first, such as tag-based masking or CI impact analysis, then add others.", "Push certification, freshness and ownership to where data is read: badges in BI tools, and an API or tool for AI agents so they prefer trusted assets.", "Measure value by actions taken (alerts routed, policies applied, breaks blocked), not page views or tables documented."],
    antiPatterns: ["Buying a catalog and having analysts type descriptions into its UI, away from the code review where models change.", "Tagging PII in the catalog while masking is configured separately, so the two drift apart.", "Handing stale catalog descriptions to an AI agent as ground truth.", "Filling the catalog once during a migration and never refreshing it, or presenting a weekly crawl as current lineage.", "Judging governance by the number or percentage of documented tables."],
    triggerPhrases: ["do we need a data catalog", "nobody uses our data catalog", "catalog is always out of date", "should we buy a data catalog", "how to make governance automatic", "metadata for ai agents", "documentation is stale", "data discovery tool selection"],
    companionTerms: ["pii-classification-tagging", "column-level-lineage", "data-stewardship-ownership"],
    relatedTerms: ["golden-dataset-certification", "dynamic-data-masking", "exposure-downstream-tracking", "semantic-layer", "data-lake"],
    promptRule: "Keep descriptions, owners and tags in code, collect lineage and freshness from the systems, and wire them to enforcement: masking, CI checks, alert routing, BI badges and agent context.",
    promptAvoid: "hand-maintained catalog descriptions that nothing reads automatically",
    demoConfig: {
      archetype: "architecture-tradeoff-dial",
      caption: "At equal weights active metadata leads. Weight discovery and a passive catalog wins narrowly; weight speed or low overhead and a wiki dictionary wins; only active metadata scores high on enforcement.",
      axes: ["Metadata freshness", "Policy enforcement in tools", "Discovery for consumers", "Time to first value", "Low operating overhead"],
      options: [
        {
          id: "wiki",
          label: "Wiki or spreadsheet dictionary",
          scores: [10, 0, 25, 95, 80],
          bestFor: "A small team with a few dozen tables and one analyst who knows them all",
          avoidWhen: "More than one team publishes data or PII is shared"
        },
        {
          id: "passive",
          label: "Passive catalog (scheduled crawls)",
          scores: [45, 15, 80, 65, 55],
          bestFor: "Helping analysts find and understand tables across many schemas",
          avoidWhen: "You need tags or ownership to change what tools actually do"
        },
        {
          id: "active",
          label: "Active metadata (event-driven, pushed to tools)",
          scores: [90, 85, 75, 30, 25],
          bestFor: "Regulated or widely shared data where tags must drive masking, routing and trust badges",
          avoidWhen: "There is no platform team to own the integrations"
        }
      ],
      presets: [
        {
          id: "regulated-pii",
          label: "PII shared across 8 teams, audited",
          recommendedOptionId: "active",
          rationale: "Policy enforcement dominates: a PII tag must attach masking automatically and every new column must be classified, which a document cannot do."
        },
        {
          id: "discovery",
          label: "Analysts cannot find the right table",
          recommendedOptionId: "passive",
          rationale: "Search, descriptions and usage ranking solve the actual pain; enforcement can come later."
        },
        {
          id: "seed",
          label: "Team of 3, about 40 tables",
          recommendedOptionId: "wiki",
          rationale: "Speed and low overhead win while one person can still answer every question about the data."
        }
      ]
    }
  },
  {
    slug: "pii-classification-tagging",
    term: "Sensitive data classification",
    aka: ["PII discovery", "data classification tags", "PII scanning"],
    domain: "data-governance-contracts-quality",
    short: "Find columns holding personal or sensitive data, tag them with a sensitivity class, and let the tags drive access controls.",
    definition: "PII classification scans schemas and sampled values to find columns that contain personal or sensitive data, assigns each a category such as direct identifier, quasi-identifier or sensitive attribute, and records it as a tag on the column. Tags are only useful when they drive enforcement: masking, row access, retention and deletion jobs should key off the tag so a newly tagged column is protected without new code. Discovery must be continuous and value-based, because new columns, free-text fields and rebuilt tables carry PII that name matching alone misses.",
    voiceLineage: {
      primaryVoice: "Joe Reis · Security Undercurrent",
      voiceId: "joe-reis",
      traditionNote: "Belongs to the security undercurrent of data engineering, which holds that no access control, masking or deletion promise can be kept until you know where sensitive data actually lives."
    },
    typicalValues: [
      "Categories: direct identifiers (email, phone, government ID), quasi-identifiers (postal code, birth date, gender), sensitive attributes (health, salary, precise location)",
      "Snowflake `SYSTEM$CLASSIFY` with `auto_tag` sets `SNOWFLAKE.CORE.SEMANTIC_CATEGORY` and `PRIVACY_CATEGORY` (IDENTIFIER, QUASI_IDENTIFIER, SENSITIVE)",
      "Re-scan on every schema change and on a schedule for free-text columns, sampling enough rows to catch low-prevalence PII",
      "Tags declared in code (dbt `meta` or column tags in YAML) and applied by CI so rebuilds do not drop them"
    ],
    implementationNotes: [
      "Run a value-based scan (patterns plus validators such as a Luhn check for card numbers, or an NER model for free text) on sampled values of every new or changed column.",
      "Record results as column tags with category and confidence, and require human confirmation for low-confidence matches.",
      "Attach masking and row access policies to tags rather than to individual columns.",
      "Fail CI when a model adds a column the scanner classifies as PII but that carries no tag.",
      "Treat combinations of quasi-identifiers in one output as sensitive even when each column alone is not."
    ],
    antiPatterns: [
      "Classifying by column name only, missing `notes`, JSON `metadata` and renamed fields full of emails.",
      "Tagging once at onboarding and never re-scanning new columns.",
      "Applying tags with a manual ALTER after a model build, so the next `CREATE OR REPLACE` silently drops them.",
      "Hashing emails without a secret salt and calling the result anonymized.",
      "Treating postal code, birth date and gender as harmless because none is a direct identifier."
    ],
    triggerPhrases: [
      "where is our pii",
      "find sensitive data in the warehouse",
      "tag columns with personal data",
      "gdpr data inventory",
      "which tables have customer emails",
      "classify data sensitivity"
    ],
    companionTerms: ["dynamic-data-masking", "data-catalog-vs-governance", "right-to-erasure-gdpr"],
    relatedTerms: ["column-level-lineage", "row-level-security-rls", "least-privilege-data-access", "data-retention-lifecycle", "synthetic-test-data"],
    promptRule: "Classify columns by sampled values as well as names, store categories as column tags in code, and attach masking and access policies to the tags.",
    promptAvoid: "name-only PII detection and one-off manual tagging.",
    demoConfig: {
      archetype: "schema-contract-validator",
      caption: "crm.customers with its sensitivity tags. Propose changes and see the classifier gate: an untagged email column or a rebuild that drops tags blocks; free text and quasi-identifier combinations warn.",
      baselineSchema: [
        { field: "customer_id", type: "STRING", required: true, constraint: "tag: none (surrogate key)" },
        { field: "email", type: "STRING", required: true, constraint: "pii: direct_identifier · masked" },
        { field: "phone", type: "STRING", required: false, constraint: "pii: direct_identifier · masked" },
        { field: "birth_date", type: "DATE", required: false, constraint: "pii: quasi_identifier" },
        { field: "postal_code", type: "STRING", required: false, constraint: "pii: quasi_identifier" },
        { field: "lifetime_value", type: "NUMERIC(12,2)", required: true, constraint: "tag: none (business metric)" }
      ],
      mutations: [
        {
          id: "add-flag",
          label: "Add marketing_opt_in BOOLEAN",
          diffSummary: "+ marketing_opt_in: BOOLEAN",
          severity: "compatible",
          failingChecks: [],
          downstreamImpact: "The scanner finds no personal data; no tag needed and existing policies are unchanged."
        },
        {
          id: "untagged-email",
          label: "Add alt_email without a tag",
          diffSummary: "+ alt_email: STRING (no tag)",
          severity: "breaking",
          failingChecks: ["Value scan: 97% of 5,000 sampled values match an email pattern", "Untagged direct identifier: no masking policy applies"],
          downstreamImpact: "CI blocks the PR until alt_email carries pii: direct_identifier, which attaches the email masking policy through the tag."
        },
        {
          id: "free-text",
          label: "Add free-text support_notes",
          diffSummary: "+ support_notes: STRING",
          severity: "warning",
          failingChecks: ["NER scan: phone numbers or emails found in 4% of sampled notes"],
          downstreamImpact: "The name looks harmless. Tag the whole column sensitive and mask it by default, or redact at ingestion."
        },
        {
          id: "rebuild",
          label: "Model rebuilt with CREATE OR REPLACE",
          diffSummary: "~ table recreated; tags applied by a one-off ALTER are gone",
          severity: "breaking",
          failingChecks: ["email: expected tag pii=direct_identifier, found none", "phone: masking policy detached"],
          downstreamImpact: "Analysts would read clear-text emails until someone notices. Declare tags in the model config so every rebuild reapplies them."
        },
        {
          id: "quasi-combo",
          label: "Vendor export of birth_date, postal_code, gender",
          diffSummary: "+ export view: birth_date, postal_code, gender",
          severity: "warning",
          failingChecks: ["Quasi-identifier combination in one output: birth_date + postal_code + gender"],
          downstreamImpact: "No single column is a direct identifier, but together they can single out individuals. Generalize to birth year and a postal prefix, or treat the export as PII."
        }
      ]
    }
  },
  {
    slug: "dynamic-data-masking",
    term: "Dynamic data masking & tokenization",
    aka: ["masking policy", "column masking", "query-time masking", "data tokenization", "deterministic tokenization"],
    domain: "data-governance-contracts-quality",
    short: "Mask sensitive columns at query time by role, or replace values at rest with tokens, so analysis works without raw PII.",
    definition: "Dynamic data masking leaves stored values intact and rewrites them at query time according to the caller's role, so a support agent sees a full email while an analyst sees only its domain from the same table. Tokenization instead replaces the value at rest with a token, often deterministic so joins and distinct counts still work, and keeps the mapping in a separately secured vault. Masking protects only queries that pass through the policy, so a privileged role that copies the table with CREATE TABLE AS SELECT materializes clear text with no policy attached.",
    voiceLineage: {
      primaryVoice: "Joe Reis · Security Undercurrent",
      voiceId: "joe-reis",
      traditionNote: "Belongs to the security undercurrent, which prefers controls enforced by the platform at read time or at rest over trusting every query, notebook and export to remember to hide sensitive values."
    },
    typicalValues: [
      "Attach policies to tags, not columns: a `pii=email` tag carries the email masking policy to every column that receives it",
      "Snowflake policies test roles with `IS_ROLE_IN_SESSION()` rather than `CURRENT_ROLE()` equality so role hierarchies and secondary roles behave as intended",
      "BigQuery masking rules include SHA-256 hash, nullify, default value, email mask and last four characters",
      "Deterministic tokens for fields you join or count on; non-deterministic tokens where even equality must not leak"
    ],
    implementationNotes: [
      "Define masking policies once (email keeps the domain, phone keeps the last 4 digits, card number is nullified) and attach them through sensitivity tags.",
      "Grant the unmasking role narrowly through the role hierarchy and audit every query run under it.",
      "Restrict CTAS, clones and exports by privileged roles into lower-trust schemas, because copied tables carry no policy.",
      "Tokenize at ingestion for fields that must never be stored in clear text downstream, keeping the vault in a separate account behind its own approval.",
      "Test policies in CI by querying as each role and asserting the expected masked output."
    ],
    antiPatterns: [
      "Masking in a BI tool or a view while the base table stays readable by the same users.",
      "Presenting unsalted SHA-256 of emails as anonymization, though a dictionary of known emails reverses it.",
      "A privileged role running CTAS into a sandbox and creating an unmasked copy analysts can read.",
      "Masking a join key with randomized output, breaking every downstream join and distinct count."
    ],
    triggerPhrases: [
      "hide emails from analysts",
      "mask pii in the warehouse",
      "analysts need the data but not personal info",
      "tokenize customer data",
      "show only the last four digits",
      "column level security for sensitive fields"
    ],
    companionTerms: ["pii-classification-tagging", "row-level-security-rls", "least-privilege-data-access"],
    relatedTerms: ["rbac-vs-abac", "audit-trail-access-logging", "data-catalog-vs-governance", "synthetic-test-data"],
    promptRule: "Enforce masking with platform policies attached to sensitivity tags, use deterministic tokens only where joins need them, and block privileged copies that bypass the policy.",
    promptAvoid: "view- or BI-level masking over readable base tables, and unsalted hashes presented as anonymization.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "One customers table, four reads: support sees clear text, analysts see masked values at query time, tokens still find the duplicate account, and a privileged CTAS copy leaks all 4 emails.",
      leftTable: {
        name: "customers",
        columns: ["customer_id", "email", "phone", "ltv"],
        rows: [
          ["C-101", "ana.ruiz@kestrelmail.com", "415-555-0142", 1840],
          ["C-102", "j.chen@kestrelmail.com", "212-555-0187", 620],
          ["C-103", "ana.ruiz@kestrelmail.com", "415-555-0142", 95],
          ["C-104", "omar.haddad@pinepost.net", "312-555-0119", 2310]
        ]
      },
      rightTable: {
        name: "customers_tok (tokenized at ingestion)",
        columns: ["customer_id", "email_token", "phone_token", "ltv"],
        rows: [
          ["C-101", "tok_e41c07", "tok_p9a2d1", 1840],
          ["C-102", "tok_b7730f", "tok_p51e88", 620],
          ["C-103", "tok_e41c07", "tok_p9a2d1", 95],
          ["C-104", "tok_c02d9a", "tok_p0c4b3", 2310]
        ]
      },
      modes: [
        {
          id: "support",
          label: "As SUPPORT (holds PII_READER)",
          sqlSnippet: "-- mask_email: CASE WHEN IS_ROLE_IN_SESSION('PII_READER') THEN v\n--   ELSE REGEXP_REPLACE(v, '^[^@]+', '*****') END\n-- mask_phone: same test, ELSE CONCAT('***-***-', RIGHT(v, 4))\n-- session role: SUPPORT\nSELECT customer_id, email, phone, ltv FROM customers ORDER BY customer_id;",
          outputColumns: ["customer_id", "email", "phone", "ltv"],
          outputRows: [
            ["C-101", "ana.ruiz@kestrelmail.com", "415-555-0142", 1840],
            ["C-102", "j.chen@kestrelmail.com", "212-555-0187", 620],
            ["C-103", "ana.ruiz@kestrelmail.com", "415-555-0142", 95],
            ["C-104", "omar.haddad@pinepost.net", "312-555-0119", 2310]
          ],
          status: "ok",
          metricReadout: { label: "Clear-text emails returned", value: "4 of 4", delta: "authorized role, every query audited" }
        },
        {
          id: "analyst",
          label: "As ANALYST (masked at query time)",
          sqlSnippet: "-- same policies; session role: ANALYST (no PII_READER)\nSELECT customer_id, email, phone, ltv FROM customers ORDER BY customer_id;",
          outputColumns: ["customer_id", "email", "phone", "ltv"],
          outputRows: [
            ["C-101", "*****@kestrelmail.com", "***-***-0142", 1840],
            ["C-102", "*****@kestrelmail.com", "***-***-0187", 620],
            ["C-103", "*****@kestrelmail.com", "***-***-0142", 95],
            ["C-104", "*****@pinepost.net", "***-***-0119", 2310]
          ],
          status: "ok",
          metricReadout: { label: "Clear-text emails returned", value: "0 of 4", delta: "domain and last 4 digits kept for analysis" }
        },
        {
          id: "tokens",
          label: "Tokens at rest: find duplicate accounts",
          sqlSnippet: "SELECT email_token, COUNT(*) AS accounts, SUM(ltv) AS combined_ltv\nFROM customers_tok\nGROUP BY email_token\nHAVING COUNT(*) > 1;",
          outputColumns: ["email_token", "accounts", "combined_ltv"],
          outputRows: [["tok_e41c07", 2, 1935]],
          status: "ok",
          metricReadout: { label: "Duplicate people found", value: "1 (2 accounts)", delta: "deterministic tokens keep equality, no clear text stored" },
          highlightRows: [0]
        },
        {
          id: "ctas-leak",
          label: "Privileged CTAS copy (leak)",
          sqlSnippet: "-- run as PII_ADMIN, which sees clear text\nCREATE TABLE sandbox.customers_copy AS SELECT * FROM customers;\n-- later, as ANALYST\nSELECT customer_id, email, phone, ltv FROM sandbox.customers_copy ORDER BY customer_id;",
          outputColumns: ["customer_id", "email", "phone", "ltv"],
          outputRows: [
            ["C-101", "ana.ruiz@kestrelmail.com", "415-555-0142", 1840],
            ["C-102", "j.chen@kestrelmail.com", "212-555-0187", 620],
            ["C-103", "ana.ruiz@kestrelmail.com", "415-555-0142", 95],
            ["C-104", "omar.haddad@pinepost.net", "312-555-0119", 2310]
          ],
          status: "error",
          metricReadout: { label: "Clear-text emails returned", value: "4 of 4", delta: "copy materialized unmasked values with no policy" },
          highlightRows: [0, 1, 2, 3]
        }
      ]
    }
  },
  {
    slug: "row-level-security-rls",
    term: "Row-level security (RLS) policies",
    aka: ["RLS", "row-access-policy", "row security policy", "per-tenant row filtering", "tenant-row-filter"],
    domain: "data-governance-contracts-quality",
    short: "A policy attached to a table that filters which rows each user can see, enforced by the database on every query.",
    definition: "Row-level security attaches a predicate to a table so the database itself filters rows for the querying principal, for example by region, tenant or account team. Because the filter lives on the table rather than in each dashboard or query, every tool and every ad hoc query inherits it. The common hole is indirection: views, extracts or materialized copies created by a privileged role can evaluate the policy as their owner and hand every row to whoever is allowed to read them.",
    voiceLineage: {
      primaryVoice: "Joe Reis · Security Undercurrent",
      voiceId: "joe-reis",
      traditionNote: "Part of treating security as an undercurrent of the whole data lifecycle, where access rules are enforced once by the storage engine instead of being re-implemented in every consuming tool."
    },
    typicalValues: [
      "Postgres: with RLS enabled and no matching policy, a role sees zero rows (default deny); superusers and BYPASSRLS roles always skip policies, and the table owner skips them unless `FORCE ROW LEVEL SECURITY` is set",
      "Postgres 15+: `ALTER VIEW v SET (security_invoker = true)` makes a view apply policies as the caller, not the view owner",
      "Drive predicates from an entitlement mapping table (user or group to region or tenant), not from session variables the user can set"
    ],
    implementationNotes: [
      "Create an entitlement table such as `user_region_map(user_name, region)` owned by a security role and reference it from the policy predicate.",
      "Attach the policy to the base table (`CREATE POLICY ... USING (...)` in Postgres, `CREATE ROW ACCESS POLICY` in Snowflake or BigQuery) rather than filtering in BI tools.",
      "Audit every view, materialized view and extract over a protected table: set views to security invoker or re-attach the policy, and never grant direct reads on copies built by an owner role.",
      "Add a CI test that runs the same query as two test principals and asserts each sees only its own rows, plus a test that an unmapped principal sees zero rows."
    ],
    antiPatterns: [
      "Filtering rows with a dashboard parameter or a WHERE clause in the semantic layer and calling it row-level security.",
      "Building a convenience view as the table owner and granting it broadly, which returns every row because the policy runs as the owner.",
      "Keying the policy on a session variable such as `app.region` that any connected user can SET to another value.",
      "Exporting a protected table into a BI extract or cache that has no policy of its own."
    ],
    triggerPhrases: [
      "each region should only see its own data",
      "restrict rows by tenant",
      "sales reps see only their accounts",
      "analyst can see other countries orders",
      "multi-tenant warehouse access",
      "filter data by user automatically"
    ],
    companionTerms: ["rbac-vs-abac", "dynamic-data-masking", "least-privilege-data-access"],
    relatedTerms: ["audit-trail-access-logging", "pii-classification-tagging", "ai-data-access-governance", "semantic-layer"],
    promptRule: "Enforce row filters as a policy on the base table from an entitlement mapping, and make every view over it apply the policy as the caller.",
    promptAvoid: "BI-side row filters and owner-privileged views that bypass the policy.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "Query as analyst_eu: no policy shows all 5 orders, the table policy shows the 2 EU rows, an owner-built view leaks all 5 again, and a security-invoker view restores 2.",
      leftTable: {
        name: "orders",
        columns: ["order_id", "region", "account_id", "amount"],
        rows: [
          ["O-101", "EU", "A-17", 120],
          ["O-102", "US", "A-22", 80],
          ["O-103", "EU", "A-31", 45],
          ["O-104", "APAC", "A-08", 200],
          ["O-105", "US", "A-40", 60]
        ]
      },
      rightTable: {
        name: "user_region_map",
        columns: ["user_name", "region"],
        rows: [
          ["analyst_eu", "EU"],
          ["analyst_us", "US"]
        ]
      },
      modes: [
        {
          id: "no-policy",
          label: "No policy",
          sqlSnippet: "-- connected as analyst_eu\nSELECT order_id, region, amount FROM orders ORDER BY order_id;",
          outputColumns: ["order_id", "region", "amount"],
          outputRows: [
            ["O-101", "EU", 120],
            ["O-102", "US", 80],
            ["O-103", "EU", 45],
            ["O-104", "APAC", 200],
            ["O-105", "US", 60]
          ],
          status: "error",
          metricReadout: { label: "Rows visible to analyst_eu", value: "5 of 5", delta: "3 non-EU orders exposed" },
          highlightRows: [1, 3, 4]
        },
        {
          id: "table-policy",
          label: "Policy on the table",
          sqlSnippet: "ALTER TABLE orders ENABLE ROW LEVEL SECURITY;\nCREATE POLICY region_isolation ON orders FOR SELECT\n  USING (region IN (SELECT region FROM user_region_map WHERE user_name = current_user));\n-- connected as analyst_eu\nSELECT order_id, region, amount FROM orders ORDER BY order_id;",
          outputColumns: ["order_id", "region", "amount"],
          outputRows: [
            ["O-101", "EU", 120],
            ["O-103", "EU", 45]
          ],
          status: "ok",
          metricReadout: { label: "Rows visible to analyst_eu", value: "2 of 5", delta: "Filter enforced by the database" }
        },
        {
          id: "owner-view",
          label: "View built by table owner",
          sqlSnippet: "-- created by etl_owner, who owns orders\nCREATE VIEW v_orders AS SELECT order_id, region, amount FROM orders;\nGRANT SELECT ON v_orders TO analyst_eu;\n-- connected as analyst_eu\nSELECT * FROM v_orders ORDER BY order_id;",
          outputColumns: ["order_id", "region", "amount"],
          outputRows: [
            ["O-101", "EU", 120],
            ["O-102", "US", 80],
            ["O-103", "EU", 45],
            ["O-104", "APAC", 200],
            ["O-105", "US", 60]
          ],
          status: "error",
          metricReadout: { label: "Rows visible to analyst_eu", value: "5 of 5", delta: "Policy evaluated as the view owner, who bypasses RLS" },
          highlightRows: [1, 3, 4]
        },
        {
          id: "invoker-view",
          label: "Security-invoker view (fix)",
          sqlSnippet: "ALTER VIEW v_orders SET (security_invoker = true);\nALTER TABLE orders FORCE ROW LEVEL SECURITY;\n-- connected as analyst_eu\nSELECT * FROM v_orders ORDER BY order_id;",
          outputColumns: ["order_id", "region", "amount"],
          outputRows: [
            ["O-101", "EU", 120],
            ["O-103", "EU", 45]
          ],
          status: "ok",
          metricReadout: { label: "Rows visible to analyst_eu", value: "2 of 5", delta: "View now applies the caller's policy" }
        }
      ]
    }
  },
  {
    slug: "rbac-vs-abac",
    term: "RBAC vs. ABAC access control",
    aka: ["role-based vs attribute-based access", "attribute-based access control", "tag-based access policy", "role explosion"],
    domain: "data-governance-contracts-quality",
    short: "Grant access through named roles, or through policies that evaluate user, data and context attributes at query time.",
    definition: "Role-based access control grants privileges to roles and roles to people, which is easy to reason about and audit but multiplies into hundreds of near-duplicate roles once access depends on region, sensitivity and purpose. Attribute-based access control evaluates a policy over attributes of the user (department, clearance), the data (classification tags) and the request (purpose, location) at query time. Most mature platforms combine them: a small set of functional roles for coarse grants, plus tag-driven policies for masking and row filtering.",
    voiceLineage: {
      primaryVoice: "Joe Reis · Security Undercurrent",
      voiceId: "joe-reis",
      traditionNote: "Grows out of the security undercurrent of data engineering, which favors access rules that scale with the number of datasets and teams rather than one hand-maintained grant per combination."
    },
    typicalValues: [
      "Role explosion signal: role count approaching the number of distinct (team × region × sensitivity) combinations",
      "Keep functional roles few (reader, transformer, admin per domain) and push sensitivity rules into tag-based policies",
      "Every ABAC policy needs a default-deny branch when an attribute or tag is missing"
    ],
    implementationNotes: [
      "Inventory current roles and grants (`SHOW GRANTS` or the information schema) and cluster near-duplicate roles that differ only by region or sensitivity.",
      "Classify columns and tables with tags such as `pii=email` or `sensitivity=restricted`, then attach masking and row policies to tags instead of to individual objects.",
      "Source user attributes (department, region, clearance) from the identity provider via SCIM, not from manually edited warehouse tables.",
      "Write policy unit tests: for each (attribute set, tag) pair, assert the expected allow, mask or deny outcome."
    ],
    antiPatterns: [
      "Creating a new role for every request, ending with hundreds of roles nobody can explain.",
      "ABAC policies that allow by default when a tag is missing, so untagged new columns ship unprotected.",
      "User attributes edited by hand in a warehouse table that any admin can change without review.",
      "Choosing ABAC for a five-person team with one warehouse, then nobody can predict what a query will return."
    ],
    triggerPhrases: [
      "too many roles in snowflake",
      "who should get access to what",
      "access depends on region and department",
      "tag based policies vs roles",
      "simplify our permissions model",
      "role per team is getting out of hand"
    ],
    companionTerms: ["least-privilege-data-access", "pii-classification-tagging", "row-level-security-rls"],
    relatedTerms: ["dynamic-data-masking", "audit-trail-access-logging", "data-catalog-vs-governance", "ai-data-access-governance"],
    promptRule: "Use a few functional roles for coarse grants and tag-driven attribute policies with default deny for sensitivity, region and purpose rules.",
    promptAvoid: "one role per request and allow-by-default policies on untagged data.",
    demoConfig: {
      archetype: "architecture-tradeoff-dial",
      caption: "Balanced weights favor roles plus tag policies. Pure roles win only when auditability and simplicity lead and the rest drop to 25; pure ABAC only when fine-grained context is nearly all that matters.",
      axes: ["Auditability (who sees what)", "Fine-grained context rules", "Scales to many teams and datasets", "Low policy complexity"],
      options: [
        {
          id: "rbac",
          label: "Pure RBAC (roles per team)",
          scores: [85, 30, 35, 90],
          bestFor: "Small teams with a handful of datasets and uniform sensitivity",
          avoidWhen: "Access depends on region, purpose or column sensitivity across many teams"
        },
        {
          id: "abac",
          label: "Pure ABAC (attribute policies)",
          scores: [55, 90, 80, 35],
          bestFor: "Per-row purpose or consent rules evaluated on user and data attributes",
          avoidWhen: "Nobody owns the attribute sources or can test policy outcomes"
        },
        {
          id: "hybrid",
          label: "Functional roles + tag policies",
          scores: [75, 80, 90, 60],
          bestFor: "Many teams sharing tagged PII with region-based rules",
          avoidWhen: "The organization lacks a classification process to keep tags current"
        }
      ],
      presets: [
        {
          id: "multi-region",
          label: "Many teams, regions and tagged PII",
          recommendedOptionId: "hybrid",
          rationale: "With balanced priorities, or when scale across teams matters most, the hybrid wins: roles keep grants auditable, tags carry masking and region rules without multiplying roles."
        },
        {
          id: "startup",
          label: "Small team, one warehouse",
          recommendedOptionId: "rbac",
          rationale: "Simplicity and auditability dominate; a few roles are easy to review and attribute policies would be overhead."
        },
        {
          id: "consent",
          label: "Per-row consent and purpose rules",
          recommendedOptionId: "abac",
          rationale: "Access depends on attributes of each record and request, which only policy evaluation at query time can express."
        }
      ]
    }
  },
  {
    slug: "least-privilege-data-access",
    term: "Principle of least privilege for data & agents",
    aka: ["minimum necessary access", "over-privileged service account", "privilege creep", "just-in-time data access"],
    domain: "data-governance-contracts-quality",
    short: "Every person, service account and agent gets only the data access its job needs, for only as long as it needs it.",
    definition: "Least privilege means each principal holds the narrowest grants that let it do its job: a BI service account reads marts, a transformation account writes its own schemas, an AI agent reads governed views. Elevated access such as raw PII reads during an incident is granted just in time and expires, instead of living on as a standing grant. Without regular review, grants only accumulate, so the practice depends on periodic recertification and on separate identities per workload.",
    voiceLineage: {
      primaryVoice: "Joe Reis · Security Undercurrent",
      voiceId: "joe-reis",
      traditionNote: "A long-standing security principle applied as a data engineering undercurrent, where the blast radius of a leaked credential or a misbehaving job is bounded by what that identity was ever allowed to touch."
    },
    typicalValues: [
      "One identity per workload: separate service accounts for ingestion, transformation, BI and each AI agent",
      "Break-glass or just-in-time grants expire automatically, typically within hours, and are logged with a ticket reference",
      "Recertify standing grants on a fixed cadence (quarterly is common) and on every role change or departure"
    ],
    implementationNotes: [
      "Export current grants per principal and compare them with the objects each principal actually queried in the last 90 days from the access history.",
      "Revoke unused grants and replace shared roles with per-workload roles scoped to specific schemas.",
      "Route raw PII and write access for humans through a just-in-time request flow that grants a time-boxed role and records the reason.",
      "Give AI agents their own read-only identity limited to semantic-layer views, never a human's credentials."
    ],
    antiPatterns: [
      "One shared `ANALYTICS_ALL` role used by people, dbt, BI and agents alike.",
      "Granting raw PII for a one-off investigation and never revoking it.",
      "Running an AI agent on an engineer's personal credentials, so it inherits write and unload rights.",
      "Treating the absence of incidents as proof that standing grants are needed."
    ],
    triggerPhrases: [
      "everyone has admin in the warehouse",
      "who has access to pii",
      "service account has too many permissions",
      "clean up warehouse grants",
      "what access should the ai agent have",
      "temporary access for on-call"
    ],
    companionTerms: ["rbac-vs-abac", "audit-trail-access-logging", "ai-data-access-governance"],
    relatedTerms: ["row-level-security-rls", "dynamic-data-masking", "pii-classification-tagging", "deterministic-guardrails"],
    promptRule: "Give each workload its own identity with only the grants its job needs, and make elevated access time-boxed and logged.",
    promptAvoid: "shared all-powerful roles and standing grants left from one-off requests.",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "Five principals by five privileges: a shared role grants all 25 (18 beyond need), drifted team roles keep 6 extra, and least privilege leaves 7 standing grants plus 2 just-in-time.",
      rowLabels: ["Marketing analyst", "dbt prod service account", "BI service account", "AI analyst agent", "On-call data engineer"],
      colLabels: ["Read raw PII", "Read marts", "Write marts", "Manage grants", "Unload / export"],
      colorScale: "status",
      modes: [
        {
          id: "shared-role",
          label: "One shared role",
          cells: [
            [
              { value: 1, display: "granted", detail: "Not needed: campaign analysis runs on masked marts", state: "warn" },
              { value: 1, display: "granted", detail: "Needed for reporting", state: "active" },
              { value: 1, display: "granted", detail: "Not needed: analysts do not publish marts", state: "warn" },
              { value: 1, display: "granted", detail: "Not needed: can grant itself anything", state: "warn" },
              { value: 1, display: "granted", detail: "Not needed: can copy tables to an external stage", state: "warn" }
            ],
            [
              { value: 1, display: "granted", detail: "Needed: builds masked staging from raw", state: "active" },
              { value: 1, display: "granted", detail: "Needed: reads upstream models", state: "active" },
              { value: 1, display: "granted", detail: "Needed: materializes marts", state: "active" },
              { value: 1, display: "granted", detail: "Not needed: grants belong to a security admin role", state: "warn" },
              { value: 1, display: "granted", detail: "Not needed: no export step in the DAG", state: "warn" }
            ],
            [
              { value: 1, display: "granted", detail: "Not needed: dashboards read marts only", state: "warn" },
              { value: 1, display: "granted", detail: "Needed for dashboards", state: "active" },
              { value: 1, display: "granted", detail: "Not needed", state: "warn" },
              { value: 1, display: "granted", detail: "Not needed", state: "warn" },
              { value: 1, display: "granted", detail: "Not needed", state: "warn" }
            ],
            [
              { value: 1, display: "granted", detail: "Not needed: a prompt can steer it to read PII", state: "warn" },
              { value: 1, display: "granted", detail: "Needed: answers questions from governed marts", state: "active" },
              { value: 1, display: "granted", detail: "Not needed: a generated DELETE would run", state: "warn" },
              { value: 1, display: "granted", detail: "Not needed", state: "warn" },
              { value: 1, display: "granted", detail: "Not needed: exfiltration path for injected instructions", state: "warn" }
            ],
            [
              { value: 1, display: "granted", detail: "Standing grant where a just-in-time grant would do", state: "warn" },
              { value: 1, display: "granted", detail: "Needed for triage", state: "active" },
              { value: 1, display: "granted", detail: "Standing grant where a just-in-time grant would do", state: "warn" },
              { value: 1, display: "granted", detail: "Not needed", state: "warn" },
              { value: 1, display: "granted", detail: "Not needed", state: "warn" }
            ]
          ],
          summaryReadout: { label: "Standing grants beyond need", value: "18 of 25" }
        },
        {
          id: "drifted-roles",
          label: "Per-team roles after drift",
          cells: [
            [
              { value: 1, display: "granted", detail: "Granted for one investigation last year, never revoked", state: "warn" },
              { value: 1, display: "granted", detail: "Needed for reporting", state: "active" },
              { value: 0, display: "—", detail: "Not granted", state: "pruned" },
              { value: 0, display: "—", detail: "Not granted", state: "pruned" },
              { value: 0, display: "—", detail: "Not granted", state: "pruned" }
            ],
            [
              { value: 1, display: "granted", detail: "Needed: builds masked staging from raw", state: "active" },
              { value: 1, display: "granted", detail: "Needed: reads upstream models", state: "active" },
              { value: 1, display: "granted", detail: "Needed: materializes marts", state: "active" },
              { value: 1, display: "granted", detail: "Owner role reused for convenience", state: "warn" },
              { value: 0, display: "—", detail: "Not granted", state: "pruned" }
            ],
            [
              { value: 1, display: "granted", detail: "Added so an extract could include emails", state: "warn" },
              { value: 1, display: "granted", detail: "Needed for dashboards", state: "active" },
              { value: 0, display: "—", detail: "Not granted", state: "pruned" },
              { value: 0, display: "—", detail: "Not granted", state: "pruned" },
              { value: 0, display: "—", detail: "Not granted", state: "pruned" }
            ],
            [
              { value: 1, display: "granted", detail: "Runs on the analyst's login, so it inherits the stale PII grant", state: "warn" },
              { value: 1, display: "granted", detail: "Needed: answers questions from governed marts", state: "active" },
              { value: 0, display: "—", detail: "Not granted", state: "pruned" },
              { value: 0, display: "—", detail: "Not granted", state: "pruned" },
              { value: 0, display: "—", detail: "Not granted", state: "pruned" }
            ],
            [
              { value: 1, display: "granted", detail: "Standing grant where a just-in-time grant would do", state: "warn" },
              { value: 1, display: "granted", detail: "Needed for triage", state: "active" },
              { value: 1, display: "granted", detail: "Standing grant where a just-in-time grant would do", state: "warn" },
              { value: 0, display: "—", detail: "Not granted", state: "pruned" },
              { value: 0, display: "—", detail: "Not granted", state: "pruned" }
            ]
          ],
          summaryReadout: { label: "Standing grants beyond need", value: "6 of 13" }
        },
        {
          id: "least-privilege",
          label: "Least privilege + just-in-time",
          cells: [
            [
              { value: 0, display: "—", detail: "Not granted: reads masked marts", state: "pruned" },
              { value: 1, display: "granted", detail: "Needed for reporting", state: "active" },
              { value: 0, display: "—", detail: "Not granted", state: "pruned" },
              { value: 0, display: "—", detail: "Not granted", state: "pruned" },
              { value: 0, display: "—", detail: "Not granted", state: "pruned" }
            ],
            [
              { value: 1, display: "granted", detail: "Needed: builds masked staging from raw", state: "active" },
              { value: 1, display: "granted", detail: "Needed: reads upstream models", state: "active" },
              { value: 1, display: "granted", detail: "Needed: materializes marts in its own schemas", state: "active" },
              { value: 0, display: "—", detail: "Not granted: grants live in a security admin role", state: "pruned" },
              { value: 0, display: "—", detail: "Not granted", state: "pruned" }
            ],
            [
              { value: 0, display: "—", detail: "Not granted", state: "pruned" },
              { value: 1, display: "granted", detail: "Needed for dashboards", state: "active" },
              { value: 0, display: "—", detail: "Not granted", state: "pruned" },
              { value: 0, display: "—", detail: "Not granted", state: "pruned" },
              { value: 0, display: "—", detail: "Not granted", state: "pruned" }
            ],
            [
              { value: 0, display: "—", detail: "Not granted: own read-only identity, no PII", state: "pruned" },
              { value: 1, display: "granted", detail: "Needed: semantic-layer views only", state: "active" },
              { value: 0, display: "—", detail: "Not granted", state: "pruned" },
              { value: 0, display: "—", detail: "Not granted", state: "pruned" },
              { value: 0, display: "—", detail: "Not granted", state: "pruned" }
            ],
            [
              { value: 0.5, display: "JIT", detail: "Just-in-time: time-boxed grant tied to an incident ticket, expires automatically", state: "active" },
              { value: 1, display: "granted", detail: "Needed for triage", state: "active" },
              { value: 0.5, display: "JIT", detail: "Just-in-time: granted for a backfill, expires automatically", state: "active" },
              { value: 0, display: "—", detail: "Not granted", state: "pruned" },
              { value: 0, display: "—", detail: "Not granted", state: "pruned" }
            ]
          ],
          summaryReadout: { label: "Standing grants beyond need", value: "0 (7 standing + 2 just-in-time)" }
        }
      ]
    }
  },
  {
    slug: "right-to-erasure-gdpr",
    term: "Right to erasure (GDPR / CCPA deletion)",
    aka: ["right to be forgotten", "DSAR deletion", "data subject erasure request", "consumer deletion request"],
    domain: "data-governance-contracts-quality",
    short: "Deleting one person's data everywhere it was copied, including warehouses, derived tables, snapshots and vendors.",
    definition: "The right to erasure obliges an organization, subject to legal exceptions, to delete a person's personal data on a valid request, and that obligation follows the data into every copy. Deleting the source row is the easy part; change-data-capture history, slowly changing dimensions, feature stores, table snapshots, backups and reverse-ETL destinations all keep the person unless deletion is propagated explicitly. Where a copy cannot be altered, such as an immutable backup, the exception must be documented and the record suppressed if that backup is ever restored.",
    voiceLineage: {
      primaryVoice: "Joe Reis · Privacy & Compliance",
      voiceId: "joe-reis",
      traditionNote: "Comes from treating privacy as a lifecycle undercurrent, where every stage that copies data inherits the duty to delete it and lineage decides whether erasure is even possible."
    },
    typicalValues: [
      "GDPR: respond without undue delay and within one month of the request, extendable by two further months for complex cases",
      "Deleted rows stay in old data files until cleanup: Delta Lake needs `VACUUM` after retention (7 days by default), Iceberg needs `expire_snapshots`. Both may need a data-file rewrite first",
      "Snowflake Time Travel retention can run up to 90 days on higher editions, so dropped or deleted data stays recoverable until it expires"
    ],
    implementationNotes: [
      "Resolve the request to every internal key (user_id, email hash, device ids) through the identity graph before deleting anything.",
      "Use column-level lineage tagged with PII to list every table and destination holding those keys, and generate a delete or MERGE per table.",
      "Rebuild or delete from SCD Type 2 and snapshot tables. Rewrite live files that still contain deleted rows, then run `VACUUM` or `expire_snapshots` as retention allows.",
      "Send deletion calls to reverse-ETL and SaaS destinations, since syncs rarely propagate deletes on their own.",
      "Record an erasure log entry per system (request id, timestamp, method, documented exception) without user ids, email hashes or device ids. Keep the restore suppression list separate and access-controlled."
    ],
    antiPatterns: [
      "Deleting the row in the application database and closing the ticket while the warehouse keeps the full CDC history.",
      "Soft-deleting with an `is_deleted` flag and calling the person erased.",
      "Forgetting table snapshots and Time Travel, so a single `AS OF` query restores the deleted person.",
      "Restoring a backup after an incident without re-applying the erasure suppression list."
    ],
    triggerPhrases: [
      "customer asked us to delete their data",
      "gdpr delete request",
      "right to be forgotten in the warehouse",
      "delete a user everywhere",
      "ccpa deletion pipeline",
      "do backups need to be erased"
    ],
    companionTerms: ["pii-classification-tagging", "column-level-lineage", "data-retention-lifecycle"],
    relatedTerms: ["time-travel-snapshots", "scd-type-2", "change-data-capture", "reverse-etl", "audit-trail-access-logging"],
    promptRule: "Propagate erasure through lineage to every derived table, snapshot and destination, then log the outcome per system with documented exceptions.",
    promptAvoid: "source-only deletes, soft-delete flags and forgotten snapshots or backups.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "Follow one erasure request through 7 systems that hold the person: a source-only delete leaves 6 still holding them, while lineage-driven deletion reaches all live copies and documents the backup exception.",
      nodes: [
        { id: "intake", label: "erasure request", layer: "Intake" },
        { id: "resolve", label: "identity resolution", layer: "Intake" },
        { id: "oltp", label: "app database", layer: "Source" },
        { id: "backups", label: "nightly backups", layer: "Storage" },
        { id: "raw", label: "raw CDC history", layer: "Warehouse" },
        { id: "snapshots", label: "table snapshots / time travel", layer: "Storage" },
        { id: "marts", label: "dim_customer (SCD2) + marts", layer: "Warehouse" },
        { id: "features", label: "feature store", layer: "Derived" },
        { id: "saas", label: "CRM via reverse ETL", layer: "Downstream" },
        { id: "evidence", label: "erasure log", layer: "Audit" }
      ],
      edges: [
        { from: "intake", to: "resolve" },
        { from: "resolve", to: "oltp" },
        { from: "oltp", to: "backups" },
        { from: "oltp", to: "raw" },
        { from: "raw", to: "snapshots" },
        { from: "raw", to: "marts" },
        { from: "marts", to: "features" },
        { from: "marts", to: "saas" },
        { from: "backups", to: "evidence" },
        { from: "snapshots", to: "evidence" },
        { from: "features", to: "evidence" },
        { from: "saas", to: "evidence" }
      ],
      scenarios: [
        {
          id: "source-only",
          label: "Delete in app DB only",
          nodeStates: {
            intake: "healthy",
            resolve: "healthy",
            oltp: "healthy",
            backups: "failed",
            raw: "failed",
            snapshots: "failed",
            marts: "failed",
            features: "failed",
            saas: "failed",
            evidence: "failed"
          },
          summaryMetric: { label: "Systems still holding the person", value: "6 of 7" },
          explanation: "The delete reaches the app database, but CDC history, the SCD2 dimension, features, snapshots, backups and the CRM all keep the person, and the ticket is closed as done."
        },
        {
          id: "no-snapshots",
          label: "Propagated, snapshots and backups ignored",
          nodeStates: {
            intake: "healthy",
            resolve: "healthy",
            oltp: "healthy",
            backups: "failed",
            raw: "healthy",
            snapshots: "degraded",
            marts: "healthy",
            features: "healthy",
            saas: "healthy",
            evidence: "degraded"
          },
          summaryMetric: { label: "Systems still holding the person", value: "2 of 7" },
          explanation: "Lineage-driven deletes clean raw, marts, features and the CRM, but old table snapshots still answer an AS OF query and backups have no documented exception."
        },
        {
          id: "complete",
          label: "Full erasure with documented exception",
          nodeStates: {
            intake: "healthy",
            resolve: "healthy",
            oltp: "healthy",
            backups: "skipped",
            raw: "healthy",
            snapshots: "healthy",
            marts: "healthy",
            features: "healthy",
            saas: "healthy",
            evidence: "healthy"
          },
          summaryMetric: { label: "Live systems still holding the person", value: "0 of 6" },
          explanation: "Affected files are rewritten as needed and old snapshots and files removed. Immutable backups age out under a documented exception with the suppression list applied at any restore."
        }
      ]
    }
  },
  {
    slug: "data-retention-lifecycle",
    term: "Data retention & archival policies",
    aka: ["records retention schedule", "storage lifecycle tiering", "purge schedule", "hot-warm-cold archival"],
    domain: "data-governance-contracts-quality",
    short: "Rules for how long each class of data is kept, when it moves to cheaper storage and when it is deleted.",
    definition: "A retention policy sets, per data class, how long records are kept hot for querying, when they move to cheaper archival storage and when they are purged. Without one, storage grows linearly forever and every old copy of personal data stays in scope for breaches and erasure requests. Retention periods should come from a documented reason (legal hold, financial record rules, analytical lookback) and be enforced by automated lifecycle jobs, not by occasional manual cleanups.",
    voiceLineage: {
      primaryVoice: "Joe Reis · Data Management",
      voiceId: "joe-reis",
      traditionNote: "Rooted in the data management undercurrent of the lifecycle, which treats storage as a cost and risk that accrues with age unless every dataset has a planned end of life."
    },
    typicalValues: [
      "Common analytical lookback: 13 months of hot detail so the same month last year is always comparable",
      "Keep raw event detail on a shorter window than aggregates; aggregated, de-identified tables can usually live longer",
      "Object storage lifecycle rules move objects to infrequent-access or archive classes after a set number of days and expire them later",
      "Legal holds override purge jobs for the specific records under hold and must be tracked explicitly"
    ],
    implementationNotes: [
      "Create a retention register: one row per dataset with data class, reason, hot period, archive period, purge rule and owner.",
      "Partition large tables by event date so purges drop whole partitions instead of running row-by-row deletes.",
      "Implement purges as scheduled jobs (for example `DELETE FROM events WHERE event_date < CURRENT_DATE - INTERVAL '24 months'` followed by snapshot expiry) and alert on any failed run.",
      "Configure object storage lifecycle policies for raw landing zones so files transition to archive and then expire automatically.",
      "Check legal holds before each purge and log what was deleted, by which rule, and when."
    ],
    antiPatterns: [
      "Keeping everything forever because storage is cheap, while every copy of personal data stays discoverable and erasable.",
      "Purging the warehouse table but not the raw landing bucket, snapshots or backups holding the same records.",
      "Setting one retention period for all data instead of per data class and reason.",
      "Running row-level DELETEs on an unpartitioned multi-terabyte table, which rewrites most of it."
    ],
    triggerPhrases: [
      "how long should we keep data",
      "warehouse storage keeps growing",
      "archive old data to cold storage",
      "delete data older than two years",
      "storage costs going up every month",
      "retention period for logs"
    ],
    companionTerms: ["right-to-erasure-gdpr", "partition-pruning", "time-travel-snapshots"],
    relatedTerms: ["pii-classification-tagging", "compaction-small-files", "compute-storage-separation", "audit-trail-access-logging", "data-minimization"],
    promptRule: "Set retention, archival tier and purge rule per data class with a documented reason, and enforce them with automated partition-level jobs.",
    promptAvoid: "keep-forever defaults and purges that skip raw files, snapshots or backups.",
    demoConfig: {
      archetype: "curve-slider-sim",
      caption: "At 2 TB a month for 5 years, a 24-month window holds 48 TB instead of 120, sheds 72 TB, and with 3 hot months costs 12% of keeping everything hot. Drag retention or the cold-tier cost.",
      xLabel: "Months since launch",
      yLabel: "Stored data (TB)",
      xRange: [0, 60],
      yRange: [0, 125],
      formulaId: "retention-tiering",
      sliders: [
        { id: "retention", label: "Retention window", min: 3, max: 60, step: 1, defaultValue: 24, unit: "months" },
        { id: "hotMonths", label: "Months kept hot", min: 1, max: 12, step: 1, defaultValue: 3, unit: "months" },
        { id: "coldCost", label: "Cold tier cost (hot = 1)", min: 0.05, max: 1, step: 0.05, defaultValue: 0.2 }
      ],
      presets: [
        { label: "Policy: 24 months, 3 hot", values: { retention: 24, hotMonths: 3, coldCost: 0.2 } },
        { label: "13-month year-over-year window", values: { retention: 13, hotMonths: 2, coldCost: 0.2 } },
        { label: "No purge, single tier", values: { retention: 60, hotMonths: 3, coldCost: 1 } }
      ],
      readouts: [
        { id: "storedAtEnd", label: "Stored at month 60", unit: "TB" },
        { id: "hotAtEnd", label: "Hot tier at month 60", unit: "TB" },
        { id: "overRetention", label: "Purged past the window", unit: "TB" },
        { id: "costIndex", label: "Cost vs keep-everything-hot", unit: "%" }
      ]
    }
  },
  {
    slug: "data-stewardship-ownership",
    term: "Data ownership and stewardship",
    aka: ["dataset owner", "data steward", "RACI for data", "producer-consumer ownership boundary", "data product ownership", "accountable data owner", "ownership gap"],
    domain: "data-governance-contracts-quality",
    short: "Naming who is accountable for a dataset's correctness and changes, and who governs its definitions and access.",
    definition: "Ownership assigns one accountable team, with a named lead, to each dataset: it owns the schema, the contract, the on-call response and the decision to change or retire it. Stewardship is a separate role, usually held by a business expert, that governs definitions, quality rules and access approvals for a domain. The producer owns the data up to the contract boundary; consumers own whatever they derive from it. Without these lines, a break lands between the team that emits the data, the team that moves it and the team that models it, and each reasonably assumes another will act.",
    voiceLineage: {
      primaryVoice: "Chad Sanderson · Data Governance",
      secondaryVoice: "Joe Reis · Data Management",
      voiceId: "chad-sanderson",
      traditionNote: "Joins the data contracts view, which puts accountability on the producing team, with the data management tradition of business stewards who own meaning, quality rules and access decisions."
    },
    typicalValues: ["Exactly one accountable owner team per dataset, with a named lead and an on-call rotation; consumers are informed, not accountable", "Exactly one accountable party per activity; responsibility can be shared, accountability cannot", "Owner, steward and on-call channel are required catalog or dbt `meta` fields; CI fails when they are missing", "Re-confirm ownership on every reorganization and at least yearly; unowned datasets go on a deprecation list"],
    implementationNotes: ["Add `meta: {owner: team-checkout, steward: finance-ops, oncall: '#checkout-data'}` to each dbt model or catalog entry and enforce it with a CI check.", "Write a RACI per data product with one row each for schema change, pipeline failure, definition change, quality breach and access request. Typical split: producer accountable for schema and freshness, steward for definitions and access approval, platform team for tooling.", "Route data-quality alerts to the owning team's pager and access requests to the steward's queue, not to a shared data-team channel.", "Run a quarterly report of datasets with no owner or an owner who has left, and either reassign or deprecate them.", "After incidents, look for RACI rows where nobody or several parties acted, and fix the matrix."],
    antiPatterns: ["Listing a whole department or a former employee as owner.", "Making the central data team the owner of every table, so producers never feel the cost of breaking changes and analytics engineers patch producer bugs downstream indefinitely.", "Marking two teams accountable for pipeline failures, so each waits for the other.", "Confusing the steward who defines revenue with the engineer who runs the pipeline, leaving definition disputes unresolved.", "Ownership recorded in a wiki page that no alert, CI check or catalog reads."],
    triggerPhrases: ["who owns this table", "nobody knows who to ask about this data", "nobody fixed the broken pipeline", "data team gets blamed for upstream changes", "who approves schema changes", "who approves access to this dataset", "assign data owners", "tickets bounce between teams"],
    companionTerms: ["data-contract", "data-catalog-vs-governance", "producer-consumer-sla"],
    relatedTerms: ["data-mesh-domain-ownership", "shift-left-governance", "golden-dataset-certification", "data-deprecation-sunset-protocol"],
    promptRule: "Record one accountable owner team, a business steward and an on-call route per dataset as enforced metadata, with exactly one accountable party per activity.",
    promptAvoid: "departments, departed employees, the central data team or two teams at once as the accountable owner.",
    demoConfig: {
      archetype: "tree-hierarchy-split",
      caption: "Compare a data product with explicit roles against a table owned by nobody; expand each branch to see who decides, who fixes and who approves access.",
      modes: [
        {
          id: "explicit",
          label: "Explicit ownership",
          root: {
            label: "dp_customer_orders · data product",
            value: "accountable: Checkout engineering",
            children: [
              {
                label: "Owner (producer team)",
                value: "owns schema, contract and fixes",
                badge: "accountable",
                children: [
                  { label: "contract file", value: "versioned in the producer repo" },
                  { label: "on-call", value: "paged on freshness or test failures" }
                ]
              },
              {
                label: "Steward (Finance operations)",
                value: "owns definitions and access approval",
                badge: "steward",
                children: [
                  { label: "net revenue definition", value: "approved glossary entry" },
                  { label: "access requests", value: "approved or denied by the steward" }
                ]
              },
              {
                label: "Platform team",
                value: "runs tooling, not the data",
                badge: "enabler",
                children: [
                  { label: "catalog and CI checks", value: "enforce owner fields" }
                ]
              },
              {
                label: "Consumers",
                value: "informed of changes, not accountable",
                badge: "informed",
                children: [
                  { label: "finance dashboards", value: "subscribed to change notices" },
                  { label: "churn model", value: "subscribed to change notices" }
                ]
              }
            ]
          },
          reconciliationNote: "Every question has one answer: schema changes go to Checkout, definition disputes to Finance operations, tooling issues to the platform."
        },
        {
          id: "default",
          label: "Ownership by default",
          root: {
            label: "orders_final_v2 · warehouse table",
            value: "owner: unknown",
            children: [
              {
                label: "Created by",
                value: "an engineer who has left",
                badge: "stale",
                children: [
                  { label: "catalog owner field", value: "still lists the departed engineer" }
                ]
              },
              {
                label: "Central data team",
                value: "fixes breaks, cannot change the source",
                badge: "accountability gap",
                children: [
                  { label: "incident tickets", value: "bounced to and from Checkout" }
                ]
              },
              {
                label: "Checkout engineering",
                value: "unaware anyone reads it",
                badge: "no contract",
                children: [
                  { label: "last schema change", value: "renamed a column without notice" }
                ]
              },
              {
                label: "Finance",
                value: "depends on it, no say in changes",
                badge: "no steward",
                children: [
                  { label: "revenue definition", value: "differs across three dashboards" }
                ]
              }
            ]
          },
          reconciliationNote: "Nobody is both able and obliged to fix it: the producer does not know, the data team cannot change the source, Finance cannot decide."
        }
      ]
    }
  },
  {
    slug: "semantic-versioning-datasets",
    term: "Semantic versioning for datasets & events",
    aka: ["dataset semver", "major/minor/patch for data", "contract version number", "versioned dataset releases"],
    domain: "data-governance-contracts-quality",
    short: "MAJOR.MINOR.PATCH version numbers on a dataset or event contract that tell consumers whether a change can break them.",
    definition: "Semantic versioning applies MAJOR.MINOR.PATCH numbering to a dataset or event contract: patch for fixes that change no contracted meaning, minor for backward-compatible additions, major for anything a consumer could break on. The hard cases are semantic rather than structural, such as a unit change or a redefined status value, which keep the column type identical but still require a major version. Major versions ship side by side with the old one for a published migration window, so consumers can pin a version and move on their own schedule.",
    voiceLineage: {
      primaryVoice: "Chad Sanderson · Data Contracts",
      voiceId: "chad-sanderson",
      traditionNote: "Borrows software release discipline for data contracts, so the producer signals compatibility in the version number and consumers can pin, test and migrate instead of discovering breaks in production."
    },
    typicalValues: [
      "PATCH: documentation, description or bug fix with no change to contracted values (1.4.2 to 1.4.3)",
      "MINOR: new nullable column or new optional event property (1.4.2 to 1.5.0)",
      "MAJOR: rename, removal, type narrowing, unit or meaning change, new enum value that exhaustive consumers cannot handle (1.4.2 to 2.0.0)",
      "Run old and new major versions in parallel for a published window, commonly 30–90 days"
    ],
    implementationNotes: [
      "Store the version in the contract file next to the schema and require a bump in the same pull request as any schema or semantic change.",
      "In CI, diff the proposed schema against the last published version and fail if the bump is smaller than the change class requires.",
      "Publish major versions as new objects (`dim_subscription_v2`, or dbt model `versions:` with `latest_version`) and keep the old one with a `deprecation_date`.",
      "Track which consumers read each version from query logs or exposures and contact the ones still pinned to the old major before sunset."
    ],
    antiPatterns: [
      "Changing a column from cents to dollars as a patch because the type stayed INT64.",
      "Bumping the version number with no compatibility check, so the number carries no information.",
      "Replacing v1 in place on the day v2 ships, leaving no migration window.",
      "Treating a new enum value as always safe when downstream CASE statements fall through to ELSE."
    ],
    triggerPhrases: [
      "how do we version our tables",
      "is this change a breaking change",
      "v2 of a dataset",
      "consumers pin to a schema version",
      "major or minor change for data",
      "release notes for data changes"
    ],
    companionTerms: ["data-contract", "breaking-vs-non-breaking-change", "schema-evolution-compatibility"],
    relatedTerms: ["model-contracts-enforced", "data-deprecation-sunset-protocol", "schema-registry-enforcement", "event-tracking-plan-governance"],
    promptRule: "Version every dataset and event contract as MAJOR.MINOR.PATCH, enforce the bump size in CI, and ship majors side by side with a migration window.",
    promptAvoid: "semantic changes shipped as patches and in-place major replacements.",
    demoConfig: {
      archetype: "schema-contract-validator",
      caption: "dim_subscription is at contract version 1.4.2: see which proposed changes pass as their declared bump and which need a major version even though every column type stays the same.",
      baselineSchema: [
        { field: "contract_version", type: "semver", required: true, constraint: "1.4.2" },
        { field: "subscription_id", type: "STRING", required: true, constraint: "unique" },
        { field: "account_id", type: "STRING", required: true, constraint: "FK accounts.account_id" },
        { field: "plan_tier", type: "STRING", required: true, constraint: "IN (free, pro, enterprise)" },
        { field: "mrr_cents", type: "INT64", required: true, constraint: ">= 0, unit: cents" },
        { field: "started_at", type: "TIMESTAMP", required: true, constraint: "UTC" }
      ],
      mutations: [
        {
          id: "minor-add",
          label: "Add trial_source as 1.5.0",
          diffSummary: "+ trial_source: STRING (nullable)\n~ contract_version: 1.4.2 to 1.5.0",
          severity: "compatible",
          failingChecks: [],
          downstreamImpact: "Additive and nullable; consumers on 1.x keep working without changes."
        },
        {
          id: "enum-minor",
          label: "Add plan_tier 'team' as 1.5.0",
          diffSummary: "~ plan_tier: IN (free, pro, enterprise) becomes IN (free, pro, team, enterprise)\n~ contract_version: 1.4.2 to 1.5.0",
          severity: "warning",
          failingChecks: ["New enum value: 2 consumers use exhaustive CASE on plan_tier"],
          downstreamImpact: "The revenue-by-tier model sends team accounts to ELSE 'other' until it is updated."
        },
        {
          id: "unit-patch",
          label: "Switch mrr to dollars as 1.4.3",
          diffSummary: "~ mrr_cents: unit from cents to dollars (type INT64 unchanged)\n~ contract_version: 1.4.2 to 1.4.3",
          severity: "breaking",
          failingChecks: ["Semantic change on a contracted field requires MAJOR", "Declared bump PATCH is smaller than required"],
          downstreamImpact: "Blocks the PR: MRR would fall 100x in every dashboard with no type error to warn anyone."
        },
        {
          id: "major-rename",
          label: "Rename account_id as 2.0.0 with v1 kept",
          diffSummary: "~ account_id becomes billing_account_id\n~ contract_version: 1.4.2 to 2.0.0\n+ dim_subscription_v1 kept until deprecation_date",
          severity: "compatible",
          failingChecks: [],
          downstreamImpact: "Correctly versioned: v1 consumers keep reading the old object and migrate during the published window."
        }
      ]
    }
  },
  {
    slug: "event-tracking-plan-governance",
    term: "Tracking plan",
    aka: ["event taxonomy", "analytics instrumentation spec", "event schema validation"],
    domain: "data-governance-contracts-quality",
    short: "A versioned spec of every analytics event and property, validated in code and at ingestion so bad events never reach reports.",
    definition: "A tracking plan is the contract for product analytics events: each event's name, trigger, required properties, types and allowed values, with an owner. Governance means the plan lives in version control, client code is generated or type-checked against it, and the collection pipeline validates every incoming event and quarantines violations instead of loading them. Without it, each platform invents its own casing and property names, and funnels silently undercount whatever one client renamed.",
    voiceLineage: {
      primaryVoice: "Chad Sanderson · Data Contracts",
      voiceId: "chad-sanderson",
      traditionNote: "Applies the data contract idea at the point of instrumentation, so the engineers who emit events own their shape and violations are caught before they reach the warehouse."
    },
    typicalValues: [
      "Naming convention fixed in the plan, for example snake_case object_action (`checkout_completed`, not `CheckoutCompleted`)",
      "Every event has an owner, a trigger description and required properties with types and enums",
      "Invalid events go to a quarantine table with the violation reason; alert when the violation rate for an event rises above an agreed threshold"
    ],
    implementationNotes: [
      "Keep the plan as JSON Schema or YAML in a repo with required review from the analytics owner.",
      "Generate typed tracking functions for web and mobile from the plan so a misspelled event or missing property fails compilation.",
      "Validate at collection: route events that fail the schema to a `tracking_violations` table with event name, client version and failing rule.",
      "Report violations per client release so a bad app version is identified on its first day."
    ],
    antiPatterns: [
      "A spreadsheet tracking plan that no code or pipeline reads.",
      "Fixing naming drift downstream with CASE WHEN event IN ('checkout_completed', 'CheckoutCompleted', 'Checkout Completed').",
      "Accepting any property bag at ingestion and discovering missing revenue weeks later.",
      "Adding events ad hoc per experiment with no owner, leaving hundreds of dead events."
    ],
    triggerPhrases: [
      "ios and web events have different names",
      "funnel numbers dropped after app release",
      "event properties missing",
      "clean up our analytics events",
      "how to govern product tracking",
      "segment tracking plan validation"
    ],
    companionTerms: ["data-contract", "schema-registry-enforcement", "semantic-versioning-datasets"],
    relatedTerms: ["shift-left-governance", "dead-letter-queue", "funnel-conversion-window", "sessionization", "autocapture-vs-explicit-tracking"],
    promptRule: "Define every event in a versioned tracking plan, generate typed client calls from it, and quarantine non-conforming events at collection.",
    promptAvoid: "spreadsheet-only plans and downstream CASE fixes for naming drift.",
    demoConfig: {
      archetype: "schema-contract-validator",
      caption: "The checkout_completed spec from the tracking plan: an additive optional property passes, while a renamed event, a string revenue or a missing currency is quarantined before it skews the funnel.",
      baselineSchema: [
        { field: "event", type: "string", required: true, constraint: "= checkout_completed (snake_case object_action)" },
        { field: "order_id", type: "string", required: true, constraint: "unique per event" },
        { field: "revenue_cents", type: "integer", required: true, constraint: ">= 0" },
        { field: "currency", type: "string", required: true, constraint: "ISO-4217" },
        { field: "payment_method", type: "string", required: true, constraint: "IN (card, paypal, gift_card)" },
        { field: "platform", type: "string", required: true, constraint: "IN (web, ios, android)" },
        { field: "coupon_code", type: "string", required: false }
      ],
      mutations: [
        {
          id: "add-optional",
          label: "Add shipping_tier via plan PR",
          diffSummary: "+ shipping_tier: string (optional, IN (standard, express))",
          severity: "compatible",
          failingChecks: [],
          downstreamImpact: "Added to the plan first, so clients and the warehouse model pick it up together."
        },
        {
          id: "new-enum",
          label: "Web sends payment_method apple_pay",
          diffSummary: "~ payment_method: apple_pay not in IN (card, paypal, gift_card)",
          severity: "warning",
          failingChecks: ["Unplanned enum value: apple_pay"],
          downstreamImpact: "Event is loaded with a violation flag; the payment mix report shows it as other until the plan adds the value."
        },
        {
          id: "renamed-event",
          label: "iOS release sends CheckoutCompleted",
          diffSummary: "~ event: checkout_completed becomes CheckoutCompleted (iOS 8.2)",
          severity: "breaking",
          failingChecks: ["Event name not in tracking plan", "Violates snake_case object_action naming"],
          downstreamImpact: "Quarantined: without validation every iOS checkout would vanish from the conversion funnel."
        },
        {
          id: "string-revenue",
          label: "Android sends revenue as string, drops currency",
          diffSummary: "~ revenue_cents: integer to string ('49.99')\n- currency",
          severity: "breaking",
          failingChecks: ["revenue_cents expected integer, got string", "Missing required property: currency"],
          downstreamImpact: "Quarantined: loading it would sum dollar strings as cents and mix currencies in revenue."
        }
      ]
    }
  },
  {
    slug: "audit-trail-access-logging",
    term: "Data access audit logs",
    aka: ["query audit trail", "data access history", "WORM audit log", "who-accessed-what log"],
    domain: "data-governance-contracts-quality",
    short: "A tamper-evident record of who queried which data, when, through which role and tool, kept outside the reach of admins.",
    definition: "An access audit log records every query and data access with the principal, role, objects and columns touched, rows returned, client and outcome, including denied attempts. It is only trustworthy if the people and services being audited cannot edit it, so logs are shipped to a separate account or bucket with write-once retention and checked for gaps. The log is what answers breach scoping, access reviews and agent oversight questions, and it should be queryable rather than archived only as raw files.",
    voiceLineage: {
      primaryVoice: "Joe Reis · Security Undercurrent",
      voiceId: "joe-reis",
      traditionNote: "Part of the security undercurrent of the lifecycle, which assumes some access will be misused and relies on complete, tamper-evident records to detect it and to scope the damage afterward."
    },
    typicalValues: [
      "Capture principal, role, client or tool, query id, objects and columns accessed, rows returned, status (ok or denied) and timestamp",
      "Store in a separate security-owned account with object lock or WORM retention so platform admins cannot delete entries",
      "PCI DSS: keep audit trail history at least one year, with the most recent three months immediately available",
      "Alert on denied reads of restricted objects and on unusually large reads of PII by a single principal"
    ],
    implementationNotes: [
      "Use the warehouse's native history (Snowflake `ACCESS_HISTORY` and `QUERY_HISTORY`, BigQuery audit logs, Databricks system tables) and export it on a schedule to the security account.",
      "Add a monotonically increasing sequence or hash chain to exported records and run a gap check after every export.",
      "Give each AI agent and service its own identity and pass the requesting user and request id in a query tag, so the log attributes every query.",
      "Build saved queries for the recurring questions: who read this PII table, which denied attempts happened, and which principals read more rows than usual."
    ],
    antiPatterns: [
      "Keeping audit logs in the same account where data admins can delete or truncate them.",
      "Logging only successful queries, so probing and denied attempts are invisible.",
      "Sharing one service account across tools and agents, so every query shows the same principal.",
      "Retaining logs for a few days because nobody planned their storage."
    ],
    triggerPhrases: [
      "who accessed this customer data",
      "audit who queried pii",
      "prove nobody changed the logs",
      "log what the ai agent queried",
      "security asked for access history",
      "breach investigation which rows were read"
    ],
    companionTerms: ["least-privilege-data-access", "pii-classification-tagging", "ai-data-access-governance"],
    relatedTerms: ["row-level-security-rls", "dynamic-data-masking", "query-cost-attribution", "append-only-event-log", "pii-redaction-llm-egress-gateway"],
    promptRule: "Log every data access, including denials, to a security-owned write-once store with a sequence or hash chain, attributed to a distinct identity per tool and agent.",
    promptAvoid: "admin-editable logs, success-only logging and shared service accounts.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "Three questions on one audit log: a human read 96,420 PII rows in two late queries, the AI agent was denied a raw PII read, and a sequence gap shows an entry was deleted.",
      leftTable: {
        name: "query_audit_log",
        columns: ["event_id", "event_ts", "principal", "role_name", "object_name", "status", "rows_returned"],
        rows: [
          [1001, "2026-12-14 09:12", "ana.ruiz", "ANALYST", "marts.fct_orders", "ok", 1200],
          [1002, "2026-12-14 09:40", "svc_ai_agent", "AGENT_READONLY", "semantic.revenue_by_region", "ok", 12],
          [1003, "2026-12-14 23:51", "j.chen", "ANALYST", "raw.customers_pii", "ok", 48210],
          [1005, "2026-12-15 00:03", "j.chen", "ANALYST", "raw.customers_pii", "ok", 48210],
          [1006, "2026-12-15 02:17", "svc_dbt", "TRANSFORMER", "raw.customers_pii", "ok", 48210],
          [1007, "2026-12-15 08:05", "svc_ai_agent", "AGENT_READONLY", "raw.customers_pii", "denied", 0]
        ]
      },
      modes: [
        {
          id: "pii-readers",
          label: "Who read raw PII",
          sqlSnippet: "SELECT principal, COUNT(*) AS queries, SUM(rows_returned) AS rows_read\nFROM query_audit_log\nWHERE object_name = 'raw.customers_pii' AND status = 'ok' AND role_name <> 'TRANSFORMER'\nGROUP BY principal ORDER BY principal;",
          outputColumns: ["principal", "queries", "rows_read"],
          outputRows: [["j.chen", 2, 96420]],
          status: "warn",
          metricReadout: { label: "PII rows read by humans", value: "96,420", delta: "Two full-table reads near midnight" },
          highlightRows: [0]
        },
        {
          id: "denied",
          label: "Denied attempts",
          sqlSnippet: "SELECT event_ts, principal, role_name, object_name\nFROM query_audit_log\nWHERE status = 'denied'\nORDER BY event_ts;",
          outputColumns: ["event_ts", "principal", "role_name", "object_name"],
          outputRows: [["2026-12-15 08:05", "svc_ai_agent", "AGENT_READONLY", "raw.customers_pii"]],
          status: "warn",
          metricReadout: { label: "Denied reads", value: "1", delta: "Agent tried raw PII; check its prompt for injection" },
          highlightRows: [0]
        },
        {
          id: "gap-check",
          label: "Tamper check (sequence gaps)",
          sqlSnippet: "SELECT event_id, prev_event_id, event_id - prev_event_id - 1 AS missing_events\nFROM (SELECT event_id, LAG(event_id) OVER (ORDER BY event_id) AS prev_event_id\n      FROM query_audit_log) AS seq\nWHERE event_id - prev_event_id > 1;",
          outputColumns: ["event_id", "prev_event_id", "missing_events"],
          outputRows: [[1005, 1003, 1]],
          status: "error",
          metricReadout: { label: "Missing log entries", value: "1", delta: "Event 1004 was removed: the sink is not write-once" },
          highlightRows: [0]
        }
      ]
    }
  },
  {
    slug: "data-clean-room",
    term: "Data clean room",
    aka: ["clean room collaboration", "privacy-safe data collaboration", "DCR", "partner audience overlap"],
    domain: "data-governance-contracts-quality",
    short: "A controlled environment where partners join their data and get only approved aggregate results, never each other's rows.",
    definition: "A data clean room lets two or more parties match and analyze their combined data, for example a retailer's sales and a brand's ad exposures, while neither side can see the other's row-level records. Protection comes from controls on what can run and what can leave: approved query templates, minimum aggregation thresholds per output row, column-level restrictions and sometimes differential privacy on the results. The trade is analytical flexibility for protection, and the controls must also block repeated differencing queries that would isolate one person.",
    voiceLineage: {
      primaryVoice: "Joe Reis · Privacy Engineering",
      voiceId: "joe-reis",
      traditionNote: "Comes from privacy engineering practice, where data sharing is redesigned so that computation moves to a governed environment and only aggregates that meet agreed disclosure rules leave it."
    },
    typicalValues: [
      "Minimum aggregation threshold per output row agreed in the contract (for example 50 or more matched users)",
      "Approved analysis templates (overlap, reach and frequency, conversion lift) instead of free-form SQL for the partner",
      "Hashed emails alone are not anonymous: anyone holding a list of emails can hash it and match"
    ],
    implementationNotes: [
      "Agree the use cases, join keys, allowed output columns and aggregation threshold with legal and the partner before building.",
      "Normalize identifiers before matching (trim, lowercase, then hash) so match rates are not lost to formatting.",
      "Enforce analysis rules in the clean room platform (templates, thresholds, disallowed columns) rather than by reviewing queries by hand.",
      "Log every executed analysis and its output size, and cap repeated queries with overlapping filters that could single out a person."
    ],
    antiPatterns: [
      "Swapping hashed email files over SFTP and calling it privacy-safe.",
      "Allowing free-form SQL with no minimum group size, so a WHERE on zip code and birth year isolates one customer.",
      "Ignoring differencing attacks: two allowed aggregates that differ by one person reveal that person.",
      "Building a clean room for a partner who only needs a pre-aggregated report."
    ],
    triggerPhrases: [
      "share data with a retail partner without sharing pii",
      "measure campaign overlap with a brand",
      "privacy safe audience matching",
      "partner wants our customer list",
      "how do clean rooms work",
      "join our data with an advertiser"
    ],
    companionTerms: ["differential-privacy-noise", "pii-classification-tagging"],
    relatedTerms: ["entity-resolution-mdm", "dynamic-data-masking", "audit-trail-access-logging", "synthetic-test-data"],
    promptRule: "Share partner data through a clean room with approved templates, minimum aggregation thresholds and logged analyses, never through raw or hashed file swaps.",
    promptAvoid: "hashed-email file swaps and free-form partner SQL with no group-size floor.",
    demoConfig: {
      archetype: "architecture-tradeoff-dial",
      caption: "Balanced weights pick templates with thresholds. Raise protection and re-identification resistance with the rest at 25 and differential privacy wins; raise flexibility and speed the same way and a raw share wins.",
      axes: ["Raw-row protection", "Exploratory flexibility", "Partner onboarding speed", "Re-identification resistance", "Ready-made standard analyses"],
      options: [
        {
          id: "raw-share",
          label: "Raw file share",
          scores: [10, 95, 85, 5, 30],
          bestFor: "Non-personal reference data between entities that may legally share it",
          avoidWhen: "Either side's data contains customer records"
        },
        {
          id: "hashed-swap",
          label: "Hashed-email file swap",
          scores: [40, 50, 70, 25, 35],
          bestFor: "Rarely the right answer; feels private but is matchable by anyone with an email list",
          avoidWhen: "Personal data is involved and the partner holds its own email lists"
        },
        {
          id: "templates",
          label: "Clean room + templates + thresholds",
          scores: [90, 45, 40, 80, 90],
          bestFor: "Recurring overlap, reach and lift analyses between a retailer and brands",
          avoidWhen: "Analysts need exploratory row-level work"
        },
        {
          id: "dp",
          label: "Clean room + differential privacy",
          scores: [92, 30, 25, 95, 75],
          bestFor: "Highly sensitive partners or many repeated queries on the same people",
          avoidWhen: "Small segments where added noise swamps the signal"
        }
      ],
      presets: [
        {
          id: "retail-media",
          label: "Retailer and brand campaign measurement",
          recommendedOptionId: "templates",
          rationale: "Balanced priorities, and any emphasis on ready-made overlap, reach and lift analyses, favor templates with aggregation thresholds: strong protection with exact standard answers."
        },
        {
          id: "health",
          label: "Health or financial partner",
          recommendedOptionId: "dp",
          rationale: "Re-identification resistance and row protection dominate, so noise on every released aggregate is worth the lost precision."
        },
        {
          id: "reference",
          label: "Non-personal reference data exchange",
          recommendedOptionId: "raw-share",
          rationale: "With no personal data, flexibility and speed dominate and clean-room controls add cost without protecting anyone."
        }
      ]
    }
  },
  {
    slug: "differential-privacy-noise",
    term: "Differential privacy (epsilon budget)",
    aka: ["differential privacy", "epsilon privacy budget", "Laplace mechanism", "noisy aggregate release"],
    domain: "data-governance-contracts-quality",
    short: "Adding calibrated noise to released statistics so no single person's presence measurably changes the output.",
    definition: "Differential privacy is a guarantee about a release mechanism: the probability of any output changes by at most a factor of e raised to epsilon whether or not one person's data is included. For counts, the Laplace mechanism adds noise with scale equal to the sensitivity divided by epsilon, so smaller epsilon means stronger privacy and noisier results, which hurts small cells most. Every additional release on the same people spends more of the budget, so epsilon has to be tracked across queries rather than chosen per query.",
    voiceLineage: {
      primaryVoice: "Joe Reis · Privacy Engineering",
      voiceId: "joe-reis",
      traditionNote: "Comes from the privacy engineering shift away from ad hoc anonymization toward a mathematical bound on what any output can reveal about one individual, with an explicit accuracy cost."
    },
    typicalValues: [
      "Laplace mechanism on a histogram where each person falls in one bin: sensitivity 1, noise scale 1/ε per bin",
      "Sequential composition: releases on the same people add their ε; disjoint bins of one histogram share a single ε",
      "Post-processing such as rounding or clamping negative counts to zero does not weaken the guarantee",
      "Smaller ε (below 1) is usually described as strong protection; the deployed value is a policy decision, recorded with its rationale"
    ],
    implementationNotes: [
      "Bound each person's contribution first (one row per person per bin, clipped values for sums), since sensitivity depends on it.",
      "Use a maintained library (OpenDP, Google's differential-privacy library, Tumult Analytics) instead of hand-rolled noise.",
      "Keep a budget ledger per dataset: every release records its ε, and releases stop when the agreed total is spent.",
      "Publish noisy results with their expected error so readers do not over-interpret small cells."
    ],
    antiPatterns: [
      "Adding random noise with no stated ε or sensitivity and calling it differentially private.",
      "Re-running a noisy query many times and averaging, which spends the budget and cancels the noise.",
      "Using DP on a few tiny cells where the noise is larger than the counts, then reporting them as findings.",
      "Choosing ε per query without tracking the total spent on the same people."
    ],
    triggerPhrases: [
      "share statistics without exposing individuals",
      "add noise to protect privacy",
      "what epsilon should we use",
      "privacy budget for analytics",
      "small counts could identify people",
      "census style privacy protection"
    ],
    companionTerms: ["data-clean-room", "pii-classification-tagging"],
    relatedTerms: ["synthetic-test-data", "audit-trail-access-logging", "dynamic-data-masking"],
    promptRule: "Release sensitive aggregates through a vetted differential privacy library with bounded contributions, a stated epsilon and a tracked budget ledger.",
    promptAvoid: "unquantified noise, unbounded contributions and per-query epsilon with no ledger.",
    demoConfig: {
      archetype: "distribution-drift-lab",
      caption: "One fixed Laplace draw on 113 patients by age band: at ε = 1 PSI is 0.030 but the smallest band (75+, 5 patients) already shrinks most; at ε 0.7 or below it nearly vanishes and PSI trips the 0.1 utility alert.",
      metricLabel: "Patients per age band (raw count vs Laplace release)",
      baselineBins: [6, 14, 22, 30, 24, 12, 5],
      binLabels: ["18–24", "25–34", "35–44", "45–54", "55–64", "65–74", "75+"],
      sliders: [
        { id: "epsilon", label: "Privacy budget ε (smaller = more noise)", min: 0.1, max: 5, step: 0.1, defaultValue: 1 }
      ],
      toggles: [{ id: "showReference", label: "Show true counts", defaultChecked: true }],
      statLabel: "PSI",
      alertThreshold: 0.1
    }
  },
  {
    slug: "synthetic-test-data",
    term: "Test data management",
    aka: ["synthetic test data", "production data in dev", "anonymized fixtures"],
    domain: "data-governance-contracts-quality",
    short: "Realistic but non-personal data for development and CI, so tests exercise real shapes without copying customer records.",
    definition: "Development, CI and demo environments need data with production's shape, distributions and edge cases, but copying production puts personal data on laptops, logs and third-party CI runners with weaker controls. The safe options are generated synthetic data fitted to production profiles, or de-identified extracts that remove direct identifiers and coarsen quasi-identifiers such as postcode, birth date and gender combinations. Pseudonymization alone, such as hashing emails, is not anonymization: the data stays personal and linkable.",
    voiceLineage: {
      primaryVoice: "Joe Reis · Security Undercurrent",
      voiceId: "joe-reis",
      traditionNote: "Follows the security undercurrent idea that every environment holding a copy of data is part of the attack surface, so non-production environments should hold data that is worthless if leaked."
    },
    typicalValues: [
      "Use reserved domains for fake emails (`example.com`, `example.org`) so test messages can never reach a real inbox",
      "Coarsen quasi-identifiers until every combination is shared by at least k records (k = 5 or more is a common floor)",
      "Fidelity check: compare key column distributions between synthetic and production profiles (KS statistic or PSI) before adopting a generator"
    ],
    implementationNotes: [
      "Profile production columns (types, null rates, ranges, category frequencies, correlations) and generate data from the profile, never from sampled rows.",
      "Add deliberate edge cases the generator rarely produces: nulls, leap-day dates, very long strings, non-ASCII names, zero and negative amounts.",
      "Scan fixtures in CI for real-looking identifiers (non-reserved email domains, card number patterns, production key ranges) and fail the build on a match.",
      "Seed generators with a fixed seed so CI runs are reproducible."
    ],
    antiPatterns: [
      "Restoring last night's production backup into staging for realistic testing.",
      "Hashing emails with unsalted SHA-256 and treating the result as anonymous.",
      "Uniform random values that pass schema tests but never hit the skew, nulls and outliers that break production.",
      "Keeping rare combinations of postcode, birth date and gender that single out real people."
    ],
    triggerPhrases: [
      "can we copy prod data to dev",
      "realistic test data without pii",
      "fake data for ci",
      "anonymize data for developers",
      "staging has customer data in it",
      "generate test fixtures"
    ],
    companionTerms: ["pii-classification-tagging", "dynamic-data-masking", "sql-unit-testing"],
    relatedTerms: ["differential-privacy-noise", "least-privilege-data-access", "data-quality-dimensions", "slim-ci-state-defer"],
    promptRule: "Generate dev and CI data from production profiles with reserved-domain identifiers, coarsened quasi-identifiers and explicit edge cases, never from copied rows.",
    promptAvoid: "production copies, unsalted hashes passed off as anonymization and edge-case-free uniform fakes.",
    demoConfig: {
      archetype: "schema-contract-validator",
      caption: "The CI fixture policy for customers: a generated column passes, uniform fakes and rare quasi-identifier combinations warn, and a production sample or hashed real emails block the build.",
      baselineSchema: [
        { field: "customer_id", type: "STRING", required: true, constraint: "generated UUID, never a production key" },
        { field: "email", type: "STRING", required: true, constraint: "domain = example.com" },
        { field: "full_name", type: "STRING", required: true, constraint: "generated, never sampled" },
        { field: "birth_date", type: "DATE", required: true, constraint: "fitted to production age profile" },
        { field: "postcode", type: "STRING", required: true, constraint: "coarsened to outward code" },
        { field: "lifetime_value_cents", type: "INT64", required: true, constraint: ">= 0, includes zeros and outliers" }
      ],
      mutations: [
        {
          id: "add-generated",
          label: "Add generated loyalty_tier",
          diffSummary: "+ loyalty_tier: STRING generated from production category frequencies",
          severity: "compatible",
          failingChecks: [],
          downstreamImpact: "Tests gain a realistic column with no link to real customers."
        },
        {
          id: "uniform",
          label: "Switch to uniform random values",
          diffSummary: "~ birth_date, lifetime_value_cents: fitted profile becomes uniform random",
          severity: "warning",
          failingChecks: ["Fidelity check: lifetime_value_cents distribution far from production profile", "No zero or outlier values present"],
          downstreamImpact: "Tests stay green but stop exercising the skew and zero-value cases that break production models."
        },
        {
          id: "quasi-id",
          label: "Keep full postcode with birth date",
          diffSummary: "~ postcode: outward code becomes full postcode (kept with exact birth_date)",
          severity: "warning",
          failingChecks: ["Quasi-identifier combinations below k = 5"],
          downstreamImpact: "If the extract was derived from real records, unique combinations can single out individuals."
        },
        {
          id: "prod-sample",
          label: "Load 1% production sample",
          diffSummary: "~ source: generator becomes SELECT * FROM prod.customers TABLESAMPLE (1 PERCENT)",
          severity: "breaking",
          failingChecks: ["Non-reserved email domains detected", "customer_id values match production keys"],
          downstreamImpact: "Blocks the build: real customer records would land on CI runners, logs and developer laptops."
        },
        {
          id: "hashed-email",
          label: "Hash real emails with SHA-256",
          diffSummary: "~ email: real address becomes sha256(email), unsalted",
          severity: "breaking",
          failingChecks: ["Pseudonymized, not anonymized: hashes match any list of known emails"],
          downstreamImpact: "Blocks the build: the data is still personal and linkable to the real customers."
        }
      ]
    }
  },
  {
    slug: "golden-dataset-certification",
    term: "Dataset certification",
    aka: ["trust badge", "Tier-1 dataset", "endorsed table"],
    domain: "data-governance-contracts-quality",
    short: "A badge for datasets that meet published ownership, test, freshness and docs criteria, revoked when they lapse.",
    definition: "Certification marks a small set of datasets as the ones to build on, based on published criteria: a named owner and on-call, contracts on inputs, tests including reconciliation, a monitored freshness SLA and complete documentation. The badge is only meaningful if it is granted by checks and reviews rather than requested, and revoked automatically when a criterion lapses. Search, BI tools and AI agents should prefer certified datasets, which is what makes the effort of meeting the criteria worthwhile.",
    voiceLineage: {
      primaryVoice: "Joe Reis · Data Management",
      voiceId: "joe-reis",
      traditionNote: "Belongs to the data management undercurrent, where trust is earned through visible, verifiable criteria so consumers can tell governed datasets from everything else in the warehouse."
    },
    typicalValues: [
      "Keep the certified set small: the datasets behind executive metrics, finance and customer-facing numbers",
      "Criteria checked by automation where possible: owner field present, tests passing, freshness monitor green, every column described",
      "Recertify on a fixed cadence (quarterly is common) and revoke automatically when a check fails for longer than an agreed grace period"
    ],
    implementationNotes: [
      "Publish the certification criteria in the catalog and encode each as a check (dbt tests, freshness, `meta.owner`, docs coverage).",
      "Grant the badge through a review by the owner and a governance steward, recorded with a date.",
      "Run a nightly job that removes the badge when any criterion fails past its grace period and notifies the owner.",
      "Rank certified datasets first in catalog search and restrict AI agents and the semantic layer to them by default."
    ],
    antiPatterns: [
      "Certifying on request with no criteria, until most tables carry the badge.",
      "Badges that never expire, so a dataset whose owner left still looks trustworthy.",
      "Certifying a mart built on uncontracted sources or personal sandbox tables.",
      "Letting agents query uncertified tables when a certified equivalent exists."
    ],
    triggerPhrases: [
      "which table should i trust",
      "official source of truth table",
      "mark tables as certified",
      "too many similar tables in the warehouse",
      "trusted datasets for the ai analyst",
      "gold tables for reporting"
    ],
    companionTerms: ["data-stewardship-ownership", "data-contract", "data-catalog-vs-governance"],
    relatedTerms: ["semantic-layer", "golden-queries", "self-serve-analytics-guardrails", "medallion-architecture"],
    promptRule: "Certify datasets only against published, automated criteria, revoke the badge when a criterion lapses, and prefer certified datasets in search and agents.",
    promptAvoid: "badges granted on request and badges that never expire.",
    demoConfig: {
      archetype: "tree-hierarchy-split",
      caption: "Expand each criterion: the certified revenue table passes every check, while a decayed table still shows the badge after its owner left, tests thinned and lineage reached a sandbox.",
      modes: [
        {
          id: "certified",
          label: "Certified, criteria met",
          root: {
            label: "fct_revenue · Tier-1 certified",
            value: "badge granted by review",
            children: [
              {
                label: "Ownership",
                value: "Finance data team with on-call",
                badge: "pass",
                children: [
                  { label: "meta.owner", value: "present" },
                  { label: "on-call route", value: "pager for freshness and test failures" }
                ]
              },
              {
                label: "Inputs",
                value: "contracts enforced on every source",
                badge: "pass",
                children: [
                  { label: "orders events", value: "contract checked in producer CI" },
                  { label: "payments feed", value: "contract checked at ingestion" }
                ]
              },
              {
                label: "Tests",
                value: "keys, ranges and ledger reconciliation",
                badge: "pass",
                children: [
                  { label: "unique and not-null keys", value: "passing" },
                  { label: "reconciliation to the ledger", value: "within tolerance" }
                ]
              },
              {
                label: "Freshness and docs",
                value: "monitored SLA, every column described",
                badge: "pass",
                children: [
                  { label: "freshness monitor", value: "green" },
                  { label: "last recertified", value: "this quarter" }
                ]
              }
            ]
          },
          reconciliationNote: "Every criterion is backed by a running check, so the badge tells consumers something verifiable."
        },
        {
          id: "decayed",
          label: "Badge kept, criteria lapsed",
          root: {
            label: "fct_revenue_legacy · certified (stale)",
            value: "badge never re-reviewed",
            children: [
              {
                label: "Ownership",
                value: "owner has left the company",
                badge: "fail",
                children: [
                  { label: "meta.owner", value: "departed engineer" },
                  { label: "on-call route", value: "none" }
                ]
              },
              {
                label: "Inputs",
                value: "reads a personal sandbox table",
                badge: "fail",
                children: [
                  { label: "sandbox_finance_analyst.revenue_adjustments", value: "no contract, no owner" }
                ]
              },
              {
                label: "Tests",
                value: "not-null only",
                badge: "warn",
                children: [
                  { label: "reconciliation to the ledger", value: "removed after it kept failing" }
                ]
              },
              {
                label: "Freshness and docs",
                value: "unmonitored, half the columns undocumented",
                badge: "fail",
                children: [
                  { label: "freshness monitor", value: "disabled" },
                  { label: "last recertified", value: "never" }
                ]
              }
            ]
          },
          reconciliationNote: "The badge still shows but no criterion holds; automated revocation would have removed it when the owner left."
        }
      ]
    }
  },
  {
    slug: "ai-data-access-governance",
    term: "AI agent data governance & read-only scopes",
    aka: ["agent read-only credentials", "LLM data access controls", "AI query allowlist", "agent service identity"],
    domain: "data-governance-contracts-quality",
    short: "Giving AI agents their own read-only, allowlisted, audited data access that inherits the user's row and column policies.",
    definition: "An AI agent that queries data should run under its own identity with read-only grants limited to an allowlist of governed objects, ideally the semantic layer and certified marts rather than raw schemas. Row-level and masking policies must apply as if the requesting user ran the query, so the agent can never show someone data they could not see themselves. Every agent query is logged with the agent, the user and the request id, and the environment must assume prompt injection: any text the agent reads can try to make it read sensitive data or send it somewhere, so egress paths such as unloads and outbound URLs are closed at the database and network level, not in the prompt.",
    voiceLineage: {
      primaryVoice: "Joe Reis · Security Undercurrent",
      secondaryVoice: "Chad Sanderson · Data Contracts",
      voiceId: "joe-reis",
      traditionNote: "Applies the security undercurrent and the data contract mindset to a new kind of consumer, an agent that writes its own queries, by enforcing scope in grants and contracts rather than trusting instructions."
    },
    typicalValues: [
      "Grants: SELECT only, on an allowlisted set of semantic-layer views and certified marts; no INSERT, UPDATE, DELETE, DDL, GRANT, COPY or UNLOAD",
      "Query guards at the warehouse: statement timeout, row cap per result, and a dedicated compute pool with a spend limit",
      "Use delegated access so each query is limited to what both the requesting user and the agent may read",
      "Log agent id, requesting user, request id and full SQL for every query, and review denied attempts"
    ],
    implementationNotes: [
      "Create a dedicated role such as `AGENT_READONLY` with SELECT on allowlisted views and marts only, and point the agent's connection at it, never at a human or BI credential.",
      "Expose metrics through the semantic layer or approved views so the agent composes governed queries instead of free-form SQL over raw tables.",
      "Use on-behalf-of authentication to enforce the user's row and masking policies within the agent's read-only allowlist.",
      "Block egress: disallow external stages, `COPY INTO` locations, outbound network functions and URL fetch tools for the agent's role and runtime.",
      "Tag every agent query with user and request id (query tags or comments) and alert on denied reads of restricted objects."
    ],
    antiPatterns: [
      "Connecting the agent with the BI service account or an engineer's credentials that can write and unload.",
      "Relying on a system prompt such as never query PII instead of grants that make it impossible.",
      "Giving the agent raw schemas for better answers, bypassing the semantic layer and certified definitions.",
      "Letting the agent read untrusted text (tickets, emails, web pages) while it holds a path to send data outside."
    ],
    triggerPhrases: [
      "what access should our ai agent have",
      "let the llm query the warehouse safely",
      "can the ai see customer pii",
      "secure text to sql in production",
      "agent leaked data through a prompt",
      "audit what the ai queried"
    ],
    companionTerms: ["least-privilege-data-access", "semantic-layer", "audit-trail-access-logging", "row-level-security-rls"],
    relatedTerms: ["dynamic-data-masking", "deterministic-guardrails", "golden-dataset-certification", "tool-calling-schema", "data-contract"],
    promptRule: "Give data agents their own read-only role on allowlisted semantic-layer objects, enforce the requesting user's row and column policies, log every query and close all egress paths.",
    promptAvoid: "shared or human credentials, prompt-only restrictions and agents that can both read untrusted text and send data out.",
    demoConfig: {
      archetype: "schema-contract-validator",
      caption: "The access contract for svc_ai_analyst: adding an allowlisted metric passes, a bigger row cap warns, and shared write credentials, raw schema access or an open unload path block deployment.",
      baselineSchema: [
        { field: "identity", type: "service principal", required: true, constraint: "svc_ai_analyst, never a human or BI login" },
        { field: "privileges", type: "grant set", required: true, constraint: "SELECT only" },
        { field: "object_scope", type: "allowlist", required: true, constraint: "semantic layer + certified marts" },
        { field: "row_and_column_policies", type: "policy mode", required: true, constraint: "evaluated as the requesting user" },
        { field: "query_limits", type: "guards", required: true, constraint: "60 s timeout, 10,000-row cap" },
        { field: "egress", type: "network + stages", required: true, constraint: "no external stages, UNLOAD or outbound URLs" },
        { field: "audit", type: "query log", required: true, constraint: "agent id + user id + request id on every query" }
      ],
      mutations: [
        {
          id: "add-metric",
          label: "Allowlist a new semantic metric",
          diffSummary: "+ object_scope: semantic.net_revenue_retention",
          severity: "compatible",
          failingChecks: [],
          downstreamImpact: "The agent can answer a new question through a governed definition; policies and audit are unchanged."
        },
        {
          id: "row-cap",
          label: "Raise row cap for exports",
          diffSummary: "~ query_limits: from 10,000-row cap to 1,000,000-row cap",
          severity: "warning",
          failingChecks: ["Row cap above bulk-extraction threshold"],
          downstreamImpact: "A single injected request could pull a full customer table into the agent's context."
        },
        {
          id: "shared-creds",
          label: "Reuse the BI service account",
          diffSummary: "~ identity: svc_ai_analyst becomes svc_bi_refresh (INSERT, DELETE on marts)",
          severity: "breaking",
          failingChecks: ["Credential holds write privileges", "Shared identity: agent queries indistinguishable in the audit log"],
          downstreamImpact: "Blocks deployment: a generated DELETE would run, and no one could tell agent queries from dashboard refreshes."
        },
        {
          id: "raw-scope",
          label: "Grant raw schemas for better answers",
          diffSummary: "+ object_scope: raw.* (includes raw.customers_pii)",
          severity: "breaking",
          failingChecks: ["Object outside allowlist: raw.*", "PII-tagged columns readable without masking policy"],
          downstreamImpact: "Blocks deployment: answers bypass certified definitions and can expose unmasked personal data."
        },
        {
          id: "egress",
          label: "Enable unload to external stage",
          diffSummary: "~ egress: none becomes COPY INTO @partner_stage allowed",
          severity: "breaking",
          failingChecks: ["Egress path reachable by model-controlled input"],
          downstreamImpact: "Blocks deployment: a support ticket containing injected instructions could make the agent export customer data."
        }
      ]
    }
  },
  {
    slug: "contract-ci-breaking-check",
    term: "Breaking change detection",
    aka: ["breaking change detection in ci", "contract diff check", "required contract status check", "schema break gate"],
    domain: "data-governance-contracts-quality",
    short: "A required CI check that fails any PR dropping, renaming or narrowing a contracted column.",
    definition: "A CI breaking-change gate compares the schema a pull request would ship against the published data contract and fails a required status check when a contracted field is dropped, renamed, narrowed to a smaller type or loses a guarantee such as NOT NULL or an enum value consumers rely on. It runs in the producer's repository, so the engineer who made the change sees the failure, the affected consumers and the migration path while the change is still a diff. Additive nullable changes pass automatically, and intentional breaks go through a new versioned field or contract version instead of an override flag.",
    voiceLineage: {
      primaryVoice: "Chad Sanderson · Contract Enforcement",
      voiceId: "chad-sanderson",
      traditionNote: "The enforcement half of the data contracts argument: a contract only changes behavior once violating it fails the producer's build rather than a consumer's dashboard."
    },
    typicalValues: [
      "Breaking for consumers: dropped or renamed field, narrowed type (NUMERIC(12,2) to INT64), removed enum value, required field made nullable",
      "Usually compatible: new nullable field, widened type (INT32 to INT64); a new enum value is a warning when consumers use exhaustive CASE logic",
      "Runtime is seconds: the gate diffs two schema documents and never scans data",
      "Tooling: `buf breaking` for Protobuf, registry compatibility checks for Avro, dbt model contracts compared against production state for SQL models"
    ],
    implementationNotes: [
      "Keep the contract (YAML, `.proto`, `.avsc` or dbt `contract: {enforced: true}`) in the producer repository next to the code that writes the data.",
      "Generate the proposed schema in CI from the changed code, diff it against the contract on the main branch, and classify each change as compatible, warning or breaking.",
      "Make the check a required status check on the protected branch so it cannot be skipped by merging around it.",
      "Join the diff to lineage so the failure message lists the consumer models, dashboards and owners that read the changed field.",
      "Document the sanctioned path for intentional breaks: add a versioned field or bump the contract major version and start a deprecation window."
    ],
    antiPatterns: [
      "Running the contract check after deploy, against the warehouse, where it can only report damage already done.",
      "Treating every change as breaking, so producers learn to add an override label to each PR.",
      "Checking column names and types only, while removed enum values and dropped NOT NULL guarantees pass silently.",
      "A failure message that says `contract violated` without naming the field, the consumers and the fix."
    ],
    triggerPhrases: [
      "stop engineers breaking our tables",
      "block schema changes in ci",
      "detect breaking changes before merge",
      "app team renamed a column again",
      "pr check for data contracts",
      "schema change broke the pipeline"
    ],
    companionTerms: ["data-contract", "breaking-vs-non-breaking-change", "schema-registry-enforcement"],
    relatedTerms: ["shift-left-governance", "impact-analysis-blast-radius", "model-contracts-enforced", "expand-and-contract-migration", "slim-ci-state-defer"],
    promptRule: "Gate producer PRs with a contract diff that fails on dropped, renamed, narrowed or de-guaranteed fields and names the affected consumers.",
    promptAvoid: "override flags for intentional breaks, or contract checks that only run after deploy.",
    demoConfig: {
      archetype: "schema-contract-validator",
      caption: "Pick a proposed change to the orders contract: the gate passes the additive field, warns on the new enum value, and blocks the rename, the narrowing and the dropped guarantee before merge.",
      baselineSchema: [
        { field: "order_id", type: "STRING", required: true, constraint: "unique" },
        { field: "customer_id", type: "STRING", required: true },
        { field: "status", type: "STRING", required: true, constraint: "in (placed, shipped, delivered, refunded)" },
        { field: "total_amount", type: "NUMERIC(12,2)", required: true, constraint: ">= 0" },
        { field: "placed_at", type: "TIMESTAMP", required: true, constraint: "UTC" }
      ],
      mutations: [
        {
          id: "add-gift-message",
          label: "Add nullable gift_message",
          diffSummary: "+ gift_message: STRING (nullable)",
          severity: "compatible",
          failingChecks: [],
          downstreamImpact: "Passes: no consumer reads the new field yet."
        },
        {
          id: "new-status",
          label: "Add status value partially_refunded",
          diffSummary: "~ status: accepted values + partially_refunded",
          severity: "warning",
          failingChecks: ["Enum widened: 2 consumers use an exhaustive CASE on status"],
          downstreamImpact: "Passes with a warning: fct_refunds and the returns dashboard would bucket the new value as 'other'."
        },
        {
          id: "rename-customer",
          label: "Rename customer_id to buyer_id",
          diffSummary: "- customer_id / + buyer_id: STRING",
          severity: "breaking",
          failingChecks: ["Contracted field removed: customer_id"],
          downstreamImpact: "Blocks merge: 9 models join on customer_id, including dim_customers and the churn feature pipeline."
        },
        {
          id: "narrow-amount",
          label: "Store total_amount as INT64",
          diffSummary: "~ total_amount: NUMERIC(12,2) to INT64",
          severity: "breaking",
          failingChecks: ["Type narrowed: fractional cents would be truncated"],
          downstreamImpact: "Blocks merge: revenue marts would silently lose the cents on every order."
        },
        {
          id: "nullable-placed",
          label: "Make placed_at nullable",
          diffSummary: "~ placed_at: required becomes nullable",
          severity: "breaking",
          failingChecks: ["NOT NULL guarantee removed: placed_at"],
          downstreamImpact: "Blocks merge: incremental models filter on placed_at and would skip NULL rows without an error."
        }
      ]
    }
  },
  {
    slug: "expand-and-contract-migration",
    term: "Expand-and-contract schema migration",
    aka: ["parallel change", "expand contract pattern", "dual write column migration", "zero downtime column rename"],
    domain: "data-governance-contracts-quality",
    short: "Change a column safely: add the new one, dual-write, backfill, move readers, then drop the old.",
    definition: "Expand-and-contract, also called parallel change, replaces one breaking schema change with a sequence of compatible ones. The producer first adds the new column, writes both old and new, backfills history and verifies parity; consumers then move to the new column one at a time, and the old column is dropped only when access history shows nobody reads it. Each step before the final drop can be rolled back, in reverse order, so no consumer ever sees a missing column or a half-converted value.",
    voiceLineage: {
      primaryVoice: "Chad Sanderson · Contract Enforcement",
      voiceId: "chad-sanderson",
      traditionNote: "Borrows the parallel-change technique from zero-downtime database deployment and makes it the sanctioned route for intentional breaks under a data contract."
    },
    typicalValues: [
      "Deprecation window for the old column: 30–90 days is common for internal consumers, longer for external or partner feeds",
      "Parity gate before readers move: old and new values agree on every row after the documented conversion and rounding, including NULL handling",
      "Drop only after access history shows zero reads of the old column across a full reporting cycle, such as a month-end close"
    ],
    implementationNotes: [
      "Expand: add the new column as nullable with its own contract entry and mark the old one deprecated with a removal date.",
      "Dual-write both columns from the same code path, then backfill history in idempotent batches.",
      "For a dollars-to-cents change where old values are exact decimals with no fractional cents, run `COALESCE(COUNT_IF(old * 100 IS DISTINCT FROM new), 0)`. Otherwise apply the documented conversion and rounding to `old` first. Block reader migration until it returns zero.",
      "Migrate readers one by one, tracking remaining consumers from query logs rather than from memory.",
      "Contract: drop the old column in a separate, reviewed change once no reads remain, and remove the dual-write code."
    ],
    antiPatterns: [
      "Renaming or retyping in a single deploy and letting downstream models fail, or worse, return NULLs.",
      "Dropping the old column on the planned date while a finance dashboard nobody listed still reads it.",
      "Skipping the backfill, so the new column is NULL for history and every trend chart shows a cliff at the cutover.",
      "Never doing the contract step, leaving zombie columns that new consumers adopt by mistake."
    ],
    triggerPhrases: [
      "rename a column without breaking anything",
      "change column type safely",
      "migrate to a new field",
      "zero downtime schema change",
      "how do we retire the old column",
      "switch amount to cents"
    ],
    companionTerms: ["breaking-vs-non-breaking-change", "backfill", "contract-ci-breaking-check"],
    relatedTerms: ["semantic-versioning-datasets", "model-versioning-deprecation-window", "outbox-pattern", "data-deprecation-sunset-protocol", "schema-evolution-compatibility"],
    promptRule: "Ship breaking column changes as expand, dual-write, backfill, parity check, migrate readers, then drop the old column.",
    promptAvoid: "in-place renames or retypes, and drops scheduled by date instead of by observed reads.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "A dollars-to-cents change moved through six phases. Compare the big-bang rename, a drop before readers moved, a backfill still running, and the full sequence.",
      nodes: [
        { id: "expand", label: "1. Add amount_cents (nullable)", layer: "Producer" },
        { id: "dualwrite", label: "2. Dual-write amount + amount_cents", layer: "Producer" },
        { id: "backfill", label: "3. Backfill history", layer: "Batch" },
        { id: "parity", label: "4. Check amount × 100 IS NOT DISTINCT FROM amount_cents", layer: "Verify" },
        { id: "readers", label: "5. Move readers (stg_orders, fct_revenue)", layer: "Consumers" },
        { id: "drop", label: "6. Drop amount", layer: "Producer" },
        { id: "dashboard", label: "Finance revenue dashboard", layer: "BI" }
      ],
      edges: [
        { from: "expand", to: "dualwrite" },
        { from: "dualwrite", to: "backfill" },
        { from: "backfill", to: "parity" },
        { from: "parity", to: "readers" },
        { from: "readers", to: "drop" },
        { from: "readers", to: "dashboard" }
      ],
      scenarios: [
        {
          id: "big-bang",
          label: "Big-bang rename",
          nodeStates: { expand: "skipped", dualwrite: "skipped", backfill: "skipped", parity: "skipped", readers: "failed", drop: "healthy", dashboard: "failed" },
          summaryMetric: { label: "Consumers broken at deploy", value: "all readers of amount" },
          explanation: "The column was renamed and retyped in one release, so every reader failed at once and the rollback had to restore data as well as code."
        },
        {
          id: "early-drop",
          label: "Dropped before readers moved",
          nodeStates: { expand: "healthy", dualwrite: "healthy", backfill: "healthy", parity: "healthy", readers: "degraded", drop: "healthy", dashboard: "failed" },
          summaryMetric: { label: "Readers still on amount", value: "1 unlisted dashboard" },
          explanation: "Phases 1–4 were done, but the drop followed the calendar instead of query logs, and an unlisted finance dashboard still read the old column."
        },
        {
          id: "backfilling",
          label: "Backfill still running",
          nodeStates: { expand: "healthy", dualwrite: "healthy", backfill: "replaying", parity: "degraded", readers: "skipped", drop: "skipped", dashboard: "healthy" },
          summaryMetric: { label: "Parity gate", value: "blocked until backfill completes" },
          explanation: "Readers stay on the old column while history is backfilled; the parity gate holds the migration, so the dashboard is unaffected."
        },
        {
          id: "full",
          label: "Full expand-and-contract",
          nodeStates: { expand: "healthy", dualwrite: "healthy", backfill: "healthy", parity: "healthy", readers: "healthy", drop: "healthy", dashboard: "healthy" },
          summaryMetric: { label: "Consumers broken", value: "0" },
          explanation: "Every phase before the drop could roll back, in reverse order; the old column was dropped only after access history showed no reads."
        }
      ]
    }
  },
  {
    slug: "semantic-drift-unchanged-schema",
    term: "Semantic drift",
    aka: ["silent data corruption", "semantic data bug", "valid but wrong data", "upstream unit change", "meaning drift in a column", "status code reuse", "same schema different meaning"],
    domain: "data-governance-contracts-quality",
    short: "A column keeps its name and type but changes meaning, like dollars to cents, so schema checks pass.",
    definition: "Semantic drift is a change in what a column means while its name and type stay the same: `amount` switches from dollars to cents, a timestamp moves from UTC to local time, or status code 3 is reused for a new state. Schema, not-null and uniqueness checks all pass, so the break surfaces only when someone notices a 100x revenue jump or a slow shift in a ratio, often weeks later. Catching it takes meaning written into the contract (units, time zone, a definition for every allowed code), monitors that compare new values with history, and reconciliation to a trusted source.",
    voiceLineage: {
      primaryVoice: "Chad Sanderson · Contract Enforcement",
      voiceId: "chad-sanderson",
      traditionNote: "Part of the data contracts case that schema compatibility is necessary but not sufficient, because the costliest breaks are changes in meaning only the producer knows about."
    },
    typicalValues: [
      "Contract fields beyond type: `unit: cents`, `timezone: UTC`, and `allowed_values` with a definition per code",
      "Distribution monitor on key measures: a common PSI rule of thumb treats under 0.1 as stable, 0.1–0.25 as moderate and over 0.25 as a major shift",
      "A sudden 100x or 0.01x jump in a measure's daily median almost always means a unit change, not a business change",
      "Retired codes stay retired: a new state gets a new code and a contract version bump"
    ],
    implementationNotes: ["Add unit, time zone and code definitions to the contract for every measure and status column consumers aggregate.", "Monitor daily mean or median, p99 and category shares, and add range expectations from profiled history (e.g., `dbt_expectations.expect_column_mean_to_be_between`).", "Reconcile key totals daily against an independent system (ledger, payment processor), and fail the pipeline when the gap exceeds a stated tolerance.", "Make producers declare meaning changes as a major contract version. Ship a new column (`amount_cents`) through expand-and-contract instead of reinterpreting the old one.", "When corruption is found, trace it to the first bad load, quantify the affected window and restate downstream tables, not just new rows."],
    antiPatterns: ["Taking green schema checks as proof that the data is correct.", "Patching the dashboard with a `/ 100` while the warehouse table holds mixed units before and after the deploy.", "Reusing a retired status code for a new state because the column type allows it.", "Monitoring only nulls, row counts and freshness, which a unit change never moves.", "Fixing the producer and leaving weeks of corrupted history in derived tables."],
    triggerPhrases: ["revenue jumped 100x overnight", "revenue dropped but nothing failed", "numbers look wrong but tests pass", "schema didn't change but data is wrong", "they changed what the status means", "dollars vs cents bug", "timestamps shifted by hours", "values changed after upstream deploy"],
    companionTerms: ["distribution-anomaly-monitor", "data-contract", "semantic-versioning-datasets"],
    relatedTerms: ["schema-registry-enforcement", "reconciliation-control-total", "metric-reconciliation-drift-alert", "timezone-normalization-utc-local", "consumer-driven-contract-testing"],
    promptRule: "Write units, time zones and code meanings into contracts, monitor value distributions and reconcile key totals to an independent source. After a break, restate the affected history.",
    promptAvoid: "treating schema checks as proof of unchanged meaning, or patching unit changes in BI",
    demoConfig: {
      archetype: "distribution-drift-lab",
      caption: "Grey bars are a normal day of order amounts in dollars. Slide the unit change to 2 (dollars sent as cents, ×100): every value moves two decades right, the schema is identical, and PSI blows past the alert line.",
      metricLabel: "orders.amount per daily load (log decades)",
      baselineBins: [20, 180, 520, 240, 35, 4, 1],
      binLabels: ["< 1", "1–10", "10–100", "100–1k", "1k–10k", "10k–100k", "100k+"],
      sliders: [
        { id: "meanShift", label: "Unit change (decades: 2 = dollars sent as cents)", min: 0, max: 3, step: 1, defaultValue: 0 }
      ],
      toggles: [{ id: "showReference", label: "Show baseline day", defaultChecked: true }],
      statLabel: "PSI",
      alertThreshold: 0.25
    }
  },
  {
    slug: "consumer-driven-contract-testing",
    term: "Consumer-driven data contract testing",
    aka: ["consumer-driven contracts", "consumer expectations registry", "pact-style data tests", "downstream expectation tests"],
    domain: "data-governance-contracts-quality",
    short: "Consumers register the fields and invariants they rely on; producer CI runs them before merge.",
    definition: "In consumer-driven contract testing, each downstream consumer (a dbt model, an ML feature pipeline, a finance report) registers the specific fields, accepted values and invariants it depends on, and the producer's CI runs every registered expectation against the proposed change. The producer no longer has to guess which changes matter: a new enum value passes until some consumer's expectation says otherwise, and the failure names that consumer. The approach adapts consumer-driven contracts from service testing, where tools such as Pact popularized it, to tables and event streams.",
    voiceLineage: {
      primaryVoice: "Chad Sanderson · Contract Enforcement",
      voiceId: "chad-sanderson",
      traditionNote: "Applies the consumer-driven side of data contracts, where the people who bear the cost of a break define what counts as breaking."
    },
    typicalValues: [
      "Expectation scope: only the fields and rules a consumer actually uses, so unused columns stay free to change",
      "Every expectation carries an owner, a criticality tier and a contact, so failures route to a person",
      "Runs in producer CI against fixture or sampled output of the changed code, in seconds to minutes rather than a full scan"
    ],
    implementationNotes: [
      "Give consumers a registry (a folder of YAML expectations or a contracts service) keyed by producer dataset and field.",
      "Express invariants as executable checks: accepted values, ranges, conditional rules such as `canceled_at IS NOT NULL WHEN status = 'canceled'`.",
      "Have producer CI pull every registered expectation for the datasets a PR touches and run them against the new output.",
      "Expire expectations whose consumer has had no queries for a set period, so dead consumers stop blocking producers.",
      "Report which consumer and which expectation failed, with the owner's contact, in the PR comment."
    ],
    antiPatterns: [
      "A consumer registering every column it can see, which freezes the producer's whole schema.",
      "Expectations stored in the consumer's repository that the producer's CI never runs.",
      "Orphaned expectations that keep blocking producer changes long after the consumer was retired.",
      "Assuming the producer's own contract covers consumer invariants such as cross-field rules."
    ],
    triggerPhrases: [
      "let downstream teams define what they need",
      "ml team keeps getting broken by upstream",
      "producer doesn't know what we use",
      "test our assumptions about source data",
      "register expectations with the source team",
      "who depends on this field"
    ],
    companionTerms: ["data-contract", "contract-ci-breaking-check", "exposure-downstream-tracking"],
    relatedTerms: ["shift-left-governance", "producer-consumer-sla", "column-level-lineage", "data-stewardship-ownership"],
    promptRule: "Let each consumer register the exact fields and invariants it depends on, and run all of them in the producer's CI.",
    promptAvoid: "consumers freezing whole schemas, or expectations the producer never executes.",
    demoConfig: {
      archetype: "schema-contract-validator",
      caption: "Baseline shows what the churn model and the finance report registered against subscriptions. Each proposed producer change is checked against those expectations, not against a guess.",
      baselineSchema: [
        { field: "subscription_id", type: "STRING", required: true, constraint: "unique (finance)" },
        { field: "plan_code", type: "STRING", required: true, constraint: "in (basic, pro, enterprise) (finance)" },
        { field: "mrr_cents", type: "INT64", required: true, constraint: ">= 0 (finance)" },
        { field: "status", type: "STRING", required: true, constraint: "in (active, past_due, canceled) (churn model)" },
        { field: "canceled_at", type: "TIMESTAMP", required: false, constraint: "NOT NULL when status = canceled (churn model)" }
      ],
      mutations: [
        {
          id: "add-trial-end",
          label: "Add nullable trial_end_at",
          diffSummary: "+ trial_end_at: TIMESTAMP (nullable)",
          severity: "compatible",
          failingChecks: [],
          downstreamImpact: "Passes: no registered expectation mentions the field."
        },
        {
          id: "paused-status",
          label: "Add status value paused",
          diffSummary: "~ status: + paused",
          severity: "breaking",
          failingChecks: ["churn model: status in (active, past_due, canceled)"],
          downstreamImpact: "Blocks merge: the churn model would label paused accounts as unknown; its owner is tagged on the PR."
        },
        {
          id: "rename-plan",
          label: "Rename plan code pro to professional",
          diffSummary: "~ plan_code value: pro becomes professional",
          severity: "breaking",
          failingChecks: ["finance: plan_code in (basic, pro, enterprise)"],
          downstreamImpact: "Blocks merge: finance's plan-to-revenue mapping would drop every pro subscription."
        },
        {
          id: "involuntary-null",
          label: "Stop setting canceled_at for payment failures",
          diffSummary: "~ canceled_at: NULL for involuntary cancellations",
          severity: "breaking",
          failingChecks: ["churn model: canceled_at NOT NULL when status = canceled"],
          downstreamImpact: "Blocks merge: involuntary churn would vanish from the churn model's training labels."
        }
      ]
    }
  },
  {
    slug: "unstructured-payload-contract",
    term: "Event schema validation",
    aka: ["event payload validation", "json schema for events", "self-describing events", "properties blob contract"],
    domain: "data-governance-contracts-quality",
    short: "Validate nested event payloads with JSON Schema or Protobuf so properties blobs stay governed.",
    definition: "Event envelope contracts apply strict schema validation to the nested parts of an event, such as the `properties` or `context` blob, not only to top-level columns like `event_name` and `timestamp`. Each event type references a versioned JSON Schema, Avro or Protobuf definition, and the collector or ingestion layer validates every payload against it, rejecting or quarantining events with missing keys, wrong types or undeclared properties. Without this, a semi-structured column becomes a dumping ground where `price` arrives as a string from one app version and as `Price` from another, and every downstream model has to guess.",
    voiceLineage: {
      primaryVoice: "Chad Sanderson · Contract Enforcement",
      voiceId: "chad-sanderson",
      traditionNote: "Carries data contracts past relational columns to the event payloads where tracking quality usually decays first."
    },
    typicalValues: [
      "Envelope fields on every event: `event_name`, `schema` (URI plus version), `event_id`, `occurred_at`, `sent_at`",
      "JSON Schema per event version with explicit `type`, `required` and `additionalProperties: false`",
      "Validate at the collector or ingestion edge and route failures to a quarantine stream with the validation error attached",
      "Self-describing events with a schema registry (the Snowplow model) and tracking plans enforced at the collector (the Segment Protocols model) are two established patterns"
    ],
    implementationNotes: [
      "Store one schema file per event and version in a repository, reviewed like code, and publish it to a registry the collector reads.",
      "Require every event to carry its schema URI and version so validators and staging models know which shape to expect.",
      "Reject or quarantine events that fail validation at ingestion, and alert the owning client team with the error and app version.",
      "Generate typed tracking SDK methods from the schemas so client code cannot emit undeclared properties.",
      "Promote validated nested fields to typed columns in staging instead of parsing the raw blob in every model."
    ],
    antiPatterns: [
      "Landing raw JSON in a VARIANT column and parsing `properties:price::float` differently in each downstream model.",
      "Validating only the top-level envelope while the nested properties drift freely.",
      "Allowing undeclared properties, so typo keys (`Price`, `prcie`) accumulate as separate fields.",
      "Silently casting failed values to NULL in staging, which hides the client bug that produced them."
    ],
    triggerPhrases: [
      "event properties are a mess",
      "validate tracking events",
      "json column keeps changing",
      "price comes in as a string sometimes",
      "enforce schema on events",
      "every app version sends different fields"
    ],
    companionTerms: ["event-tracking-plan-governance", "schema-registry-enforcement", "circuit-breaker-data-pipeline"],
    relatedTerms: ["json-variant-promotion", "json-flattening-explode-fanout", "schema-inference-drift-trap", "event-taxonomy-object-action", "client-vs-server-side-tracking"],
    promptRule: "Validate every event payload, nested properties included, against a versioned schema at ingestion and quarantine failures.",
    promptAvoid: "free-form JSON blobs parsed ad hoc downstream, or undeclared properties allowed through.",
    demoConfig: {
      archetype: "schema-contract-validator",
      caption: "The product_added schema v2 validates the nested properties, not just the envelope. An optional new key passes; a stringly typed price, a case-variant key and an off-plan event name are stopped at the collector.",
      baselineSchema: [
        { field: "event_name", type: "STRING", required: true, constraint: "in tracking plan" },
        { field: "schema", type: "STRING", required: true, constraint: "iglu-style URI with version 2-0-0" },
        { field: "event_id", type: "STRING", required: true, constraint: "UUID, unique" },
        { field: "occurred_at", type: "TIMESTAMP", required: true },
        { field: "properties.product_id", type: "STRING", required: true },
        { field: "properties.price", type: "NUMBER", required: true, constraint: ">= 0" },
        { field: "properties.currency", type: "STRING", required: true, constraint: "ISO 4217" }
      ],
      mutations: [
        {
          id: "add-coupon",
          label: "Add optional properties.coupon_code (schema 2-1-0)",
          diffSummary: "+ properties.coupon_code: STRING (optional), minor version bump",
          severity: "compatible",
          failingChecks: [],
          downstreamImpact: "Accepted: older consumers ignore the new optional key."
        },
        {
          id: "price-string",
          label: "iOS 7.4 sends price as \"19.99\"",
          diffSummary: "~ properties.price: NUMBER to STRING",
          severity: "breaking",
          failingChecks: ["properties.price: expected number, got string"],
          downstreamImpact: "Quarantined at the collector: revenue-per-session would otherwise drop every iOS 7.4 event to NULL."
        },
        {
          id: "case-key",
          label: "Android sends properties.Price",
          diffSummary: "+ properties.Price (undeclared), - properties.price",
          severity: "breaking",
          failingChecks: ["Undeclared property: Price", "Missing required property: price"],
          downstreamImpact: "Quarantined: additionalProperties is false, so the typo never becomes a second price column."
        },
        {
          id: "off-plan-name",
          label: "Web emits 'Product Added' instead of product_added",
          diffSummary: "~ event_name: 'Product Added' (not in plan)",
          severity: "warning",
          failingChecks: ["event_name not in tracking plan"],
          downstreamImpact: "Held for review: funnels keyed on product_added would undercount web until the name is mapped or fixed."
        }
      ]
    }
  },
  {
    slug: "dataset-sla-vs-slo-error-budget",
    term: "Data freshness SLO & error budget",
    aka: ["data error budget", "p95 arrival target", "dataset slo", "data reliability target"],
    domain: "data-governance-contracts-quality",
    short: "Trade vague 'real-time' promises for a measured arrival target, like 95% of days by 07:00.",
    definition: "A freshness SLO states a measurable target for when data is ready, such as the orders mart being published by 07:00 local time on 95% of days, instead of a vague promise like real-time or daily. Its complement is the error budget: at 95% over a 30-day window the team may miss about 1.5 days, and burning the budget faster than planned triggers an agreed response such as pausing feature work for reliability fixes. The SLA is the external commitment with consequences, the SLO is a stricter internal target, and the SLI is the measured arrival time both are judged against.",
    voiceLineage: {
      primaryVoice: "Joe Reis · Contract Enforcement",
      voiceId: "joe-reis",
      traditionNote: "Brings site reliability practice into the data engineering lifecycle, treating dataset readiness as a measured service level with an explicit budget for failure."
    },
    typicalValues: [
      "SLI = the time the dataset passes its checks and is published, not when the job started or the last row landed",
      "Budget math: 95% of days over 30 days ≈ 1.5 late days; a time-based 99% over 30 days ≈ 7.2 hours late in total",
      "Set the initial target from the measured arrival distribution (for example the current p95) and tighten it only after upstream fixes",
      "Keep the internal SLO stricter than any external SLA so the budget runs out before customers notice"
    ],
    implementationNotes: [
      "Emit a `published_at` event per dataset and partition when it passes checks and is swapped live, and store it as the SLI.",
      "Agree the SLO with consumers per tier: target time, percentage of periods, window length and what counts as late.",
      "Chart budget burn over the rolling window and alert on fast burn, not only on each individual miss.",
      "Write the budget policy down: what the team stops doing when the budget is exhausted, and who decides.",
      "Review the SLO each quarter against measured arrivals and consumer needs, and loosen targets nobody depends on."
    ],
    antiPatterns: [
      "Promising stakeholders 'real-time' or 'daily' with no target time and no measurement.",
      "Measuring orchestration job success instead of when correct data was actually published.",
      "Setting the target near the median arrival time, so roughly half of all days breach.",
      "Tracking breaches without a budget policy, so misses never change priorities."
    ],
    triggerPhrases: [
      "when will the data be ready",
      "dashboard is late again",
      "stakeholders want real-time",
      "define an sla for this table",
      "how fresh does the data need to be",
      "pipeline keeps missing the morning deadline"
    ],
    companionTerms: ["freshness-sla", "producer-consumer-sla", "data-incident-severity-runbook"],
    relatedTerms: ["data-observability-five-pillars", "late-arriving-data", "watermarking", "circuit-breaker-data-pipeline"],
    promptRule: "Define freshness as an SLO on measured publish time (target, percentage, window) with an error budget and a written burn policy.",
    promptAvoid: "unmeasured 'real-time' promises or targets set at the median arrival time.",
    demoConfig: {
      archetype: "curve-slider-sim",
      caption: "Daily publish times follow a long-tailed distribution. Move the target: at the median, half of all days breach; at the measured p95, about 1.4 days in 30 do; a heavier upstream tail pushes that to about 7 days against the same target.",
      xLabel: "Minutes from source close to dataset published",
      yLabel: "Days published by the target (%)",
      xRange: [0, 240],
      yRange: [0, 100],
      formulaId: "lateness-cdf",
      sliders: [
        { id: "medianLag", label: "Median publish time", min: 10, max: 120, step: 5, defaultValue: 45, unit: "min" },
        { id: "spread", label: "Upstream variability (tail weight)", min: 0.2, max: 1.5, step: 0.1, defaultValue: 0.5 },
        { id: "watermark", label: "SLO target", min: 15, max: 240, step: 5, defaultValue: 105, unit: "min" }
      ],
      presets: [
        { label: "Target at the median", values: { medianLag: 45, spread: 0.5, watermark: 45 } },
        { label: "Target at measured p95", values: { medianLag: 45, spread: 0.5, watermark: 105 } },
        { label: "Heavy-tailed upstream, same target", values: { medianLag: 45, spread: 1.2, watermark: 105 } }
      ],
      readouts: [
        { id: "completeness", label: "Days meeting the SLO", unit: "%" },
        { id: "droppedPct", label: "Days breaching (budget burn)", unit: "%" },
        { id: "delayFor95", label: "Target needed for 95% of days", unit: "min" },
        { id: "delayFor99", label: "Target needed for 99% of days", unit: "min" }
      ]
    }
  },
  {
    slug: "pseudonymization-vs-anonymization",
    term: "Pseudonymization vs. true anonymization",
    aka: ["pseudonymous data", "hashed pii is still pii", "de-identification vs anonymization", "gdpr recital 26"],
    domain: "data-governance-contracts-quality",
    short: "Hashed or tokenized IDs are still personal data; only unlinkable, irreversible data is anonymous.",
    definition: "Pseudonymization replaces direct identifiers with a hash, token or random key while the data can still be linked back to a person with additional information, so under GDPR it remains personal data with every obligation that implies. Anonymization means no one can reasonably re-identify an individual by any likely means, including linkage with other datasets, and only then does GDPR stop applying, per its Recital 26. A SHA-256 of an email, with or without a fixed salt, is pseudonymous at best: the same input always gives the same output, so it links records across datasets, and common emails can be recovered by hashing candidate lists.",
    voiceLineage: {
      primaryVoice: "Joe Reis · Privacy & Compliance",
      voiceId: "joe-reis",
      traditionNote: "Part of treating security and privacy as undercurrents of the data lifecycle, where a transformation's legal status depends on re-identification risk rather than on how scrambled the column looks."
    },
    typicalValues: [
      "Pseudonymous, still personal data: hashed or HMAC'd emails, tokenized customer IDs, device IDs, random IDs with a lookup table anywhere",
      "Anonymization candidates: aggregates with small-cell suppression, generalized quasi-identifiers that pass a re-identification risk test, differentially private releases",
      "Unsalted hashes of emails or phone numbers fall to enumeration; a 10-digit phone number space is small enough to hash exhaustively"
    ],
    implementationNotes: [
      "Classify every derived dataset as identified, pseudonymous or anonymous, and keep pseudonymous data under the same access, retention and erasure rules as raw PII.",
      "Use a keyed HMAC or vaulted tokens instead of plain hashes, and keep the key or vault in a separate security boundary.",
      "Use different keys per recipient or purpose so pseudonyms cannot be joined across partner datasets.",
      "Before calling a release anonymous, measure quasi-identifier uniqueness and document the risk assessment."
    ],
    antiPatterns: [
      "Labeling a hashed-email export 'anonymous' and sending it to a partner outside any data processing agreement.",
      "Dropping names and emails but keeping exact birth date and full postcode.",
      "Using one global hash for every dataset, which creates a ready-made linkage key.",
      "Excluding pseudonymized tables from right-to-erasure deletes because they 'contain no PII'."
    ],
    triggerPhrases: [
      "we hashed the emails so it's anonymous",
      "is hashed data still pii",
      "anonymize this dataset",
      "share customer data with a partner",
      "de-identify before sending",
      "is this still personal data"
    ],
    companionTerms: ["format-preserving-tokenization", "re-identification-quasi-identifier", "pii-classification-tagging"],
    relatedTerms: ["right-to-erasure-gdpr", "k-anonymity-l-diversity", "differential-privacy-noise", "data-clean-room", "synthetic-test-data"],
    promptRule: "Treat hashed, tokenized or keyed identifiers as pseudonymous personal data; call data anonymous only after a re-identification risk test.",
    promptAvoid: "labeling hashed-email or ID-swapped exports as anonymous.",
    demoConfig: {
      archetype: "schema-contract-validator",
      caption: "A customer export headed to a partner, checked against the anonymization bar. Only generalization plus suppression clears it; hashing and ID swaps leave the data personal.",
      baselineSchema: [
        { field: "email", type: "STRING", required: true, constraint: "direct identifier" },
        { field: "birth_date", type: "DATE", required: true, constraint: "quasi-identifier" },
        { field: "postcode", type: "STRING", required: true, constraint: "quasi-identifier" },
        { field: "total_spend", type: "NUMERIC", required: true }
      ],
      mutations: [
        {
          id: "sha-email",
          label: "Replace email with SHA-256(email), label 'anonymous'",
          diffSummary: "~ email becomes email_sha256 (unsalted)",
          severity: "breaking",
          failingChecks: ["Deterministic hash: candidate email lists reverse it", "Same hash in every dataset: acts as a linkage key", "Quasi-identifiers untouched"],
          downstreamImpact: "Blocked: still personal data; sharing needs a legal basis and a processing agreement."
        },
        {
          id: "hmac-email",
          label: "Keyed HMAC, key held by the data team",
          diffSummary: "~ email becomes customer_pseudo_id (HMAC, per-recipient key)",
          severity: "warning",
          failingChecks: ["Pseudonymous: re-identifiable with the key", "Quasi-identifiers untouched"],
          downstreamImpact: "Allowed internally under PII controls; not anonymous, so erasure and retention rules still apply."
        },
        {
          id: "uuid-keep-qi",
          label: "Random UUID, keep exact birth_date and postcode",
          diffSummary: "~ email becomes random UUID; birth_date, postcode unchanged",
          severity: "breaking",
          failingChecks: ["Birth date + postcode unique for most rows"],
          downstreamImpact: "Blocked: a linkage attack on public records re-identifies customers without touching the UUID."
        },
        {
          id: "generalize",
          label: "Drop ID, age band + 3-digit postcode, suppress cells < 10",
          diffSummary: "- email; birth_date to 10-year band; postcode to 3-digit; groups < 10 suppressed",
          severity: "compatible",
          failingChecks: [],
          downstreamImpact: "Candidate anonymous release, pending a documented re-identification risk assessment."
        }
      ]
    }
  },
  {
    slug: "re-identification-quasi-identifier",
    term: "Linkage attack",
    aka: ["quasi-identifiers", "zip birthdate gender", "singling out"],
    domain: "data-governance-contracts-quality",
    short: "Dropping names isn't enough: postcode + birth date + gender can still single people out.",
    definition: "A quasi-identifier is a column that can help identify someone on its own or in combination with other data, such as postcode, birth date, gender, job title or a rare purchase. An attacker may re-identify people by joining a supposedly de-identified dataset to a public or leaked one on those columns, and Latanya Sweeney's widely cited study of 1990 census data estimated that up to 87% of the US population was unique on 5-digit ZIP code, full birth date and gender, with a later re-analysis putting it nearer 61%. Removing direct identifiers alone does not guarantee anonymity. Assess how rare the values are and whether someone could link them to named individuals using other data.",
    voiceLineage: {
      primaryVoice: "Joe Reis · Privacy & Compliance",
      voiceId: "joe-reis",
      traditionNote: "Frames privacy as a lifecycle undercurrent where each join and export can recombine harmless columns into an identifier."
    },
    typicalValues: [
      "Measure equivalence classes with `COUNT(*) ... GROUP BY` the quasi-identifier set; classes of size 1 single out a row within the table",
      "Generalize before release: 5-digit to 3-digit postcode, birth date to year or a 5–10 year band, rare categories to 'other'",
      "Treat precise timestamps, location traces and free text as quasi-identifiers too; a few points of location history can be unique"
    ],
    implementationNotes: [
      "Tag quasi-identifier columns in the catalog alongside direct PII so release reviews see them.",
      "Before any external or broad release, compute the share of rows in equivalence classes below the chosen k.",
      "Generalize or suppress the columns driving uniqueness, then re-measure until the target is met.",
      "Assess linkage against data an attacker plausibly holds (voter rolls, social profiles, a partner's customer file), not only against your own tables.",
      "Apply the same review to LLM and agent outputs, which can surface rare combinations row by row."
    ],
    antiPatterns: [
      "Declaring a dataset safe because names, emails and phone numbers were removed.",
      "Releasing exact birth dates and full postcodes in a 'de-identified' research extract.",
      "Assessing uniqueness within your own table only, ignoring external datasets an attacker can join.",
      "Letting an analytics agent answer row-level questions filtered on rare attribute combinations."
    ],
    triggerPhrases: [
      "we removed names so it's safe",
      "can someone be identified from this",
      "share de-identified data",
      "release data to researchers",
      "is this export really anonymous",
      "privacy risk of demographic columns"
    ],
    companionTerms: ["k-anonymity-l-diversity", "pseudonymization-vs-anonymization", "pii-classification-tagging"],
    relatedTerms: ["differential-privacy-noise", "data-clean-room", "dynamic-data-masking", "ai-context-data-classification"],
    promptRule: "Check individual columns and combinations for identification risk. Measure equivalence-class sizes and assess possible linkage before release.",
    promptAvoid: "calling a table anonymous just because direct identifiers were dropped.",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "Share of rows with unique attribute combinations in a hypothetical 2M-customer table. Risk labels reflect uniqueness within this table only. Identifying people also depends on available outside data.",
      rowLabels: ["5-digit postcode", "3-digit postcode", "State or region"],
      colLabels: ["Full birth date", "Birth year", "10-year age band"],
      colorScale: "status",
      modes: [
        {
          id: "with-gender",
          label: "With gender",
          cells: [
            [
              { value: 78, display: "78%", detail: "Most rows are unique here. A voter-roll match could reveal someone's identity.", state: "warn" },
              { value: 9, display: "9%", detail: "Still about 180k unique rows", state: "warn" },
              { value: 2.1, display: "2.1%", detail: "Rare in dense postcodes, common in rural ones", state: "warn" }
            ],
            [
              { value: 31, display: "31%", detail: "Many rows remain unique with full birth date and a 3-digit postcode", state: "warn" },
              { value: 0.8, display: "0.8%", detail: "Residual unique rows sit in sparse areas; suppress them", state: "active" },
              { value: 0.1, display: "0.1%", detail: "Check remaining unique rows against the release criteria", state: "active" }
            ],
            [
              { value: 2.5, display: "2.5%", detail: "Exact birth date is the main driver even at state level", state: "warn" },
              { value: 0.02, display: "0.02%", detail: "Few rows are unique here. Check external linkage.", state: "active" },
              { value: 0.01, display: "0.01%", detail: "Lowest uniqueness in this grid, lowest analytic detail", state: "active" }
            ]
          ],
          summaryReadout: { label: "Worst cell", value: "78% unique (5-digit postcode × full birth date)" }
        },
        {
          id: "without-gender",
          label: "Gender removed",
          cells: [
            [
              { value: 64, display: "64%", detail: "Removing gender barely helps while birth date stays exact", state: "warn" },
              { value: 5, display: "5%", detail: "About 100k unique rows remain", state: "warn" },
              { value: 1.2, display: "1.2%", detail: "Still above a strict release bar", state: "warn" }
            ],
            [
              { value: 19, display: "19%", detail: "Exact birth date dominates", state: "warn" },
              { value: 0.4, display: "0.4%", detail: "Suppress the remaining sparse cells", state: "active" },
              { value: 0.05, display: "0.05%", detail: "Low risk", state: "active" }
            ],
            [
              { value: 1.4, display: "1.4%", detail: "Exact birth date still singles people out", state: "warn" },
              { value: 0.01, display: "0.01%", detail: "Low risk", state: "active" },
              { value: 0.005, display: "0.005%", detail: "Lowest risk", state: "active" }
            ]
          ],
          summaryReadout: { label: "Worst cell", value: "64% unique: generalize birth date first" }
        }
      ]
    }
  },
  {
    slug: "k-anonymity-l-diversity",
    term: "k-Anonymity & small-cell suppression",
    aka: ["k-anonymity", "l-diversity", "small cell suppression", "minimum cell size rule"],
    domain: "data-governance-contracts-quality",
    short: "Suppress or generalize any published group with fewer than k people so no one is singled out.",
    definition: "k-anonymity requires every combination of quasi-identifiers in a released table to describe at least k individuals, and small-cell suppression applies the same rule to aggregates by hiding any cell built from fewer than k people. The l-diversity extension adds that each group must contain at least l distinct values of the sensitive attribute, because a group of 20 people who all share one diagnosis still discloses it. Suppressing a cell is not enough when it can be recovered by subtracting the visible cells from a published total, so complementary cells or totals must be suppressed or rounded too.",
    voiceLineage: {
      primaryVoice: "Joe Reis · Privacy & Compliance",
      voiceId: "joe-reis",
      traditionNote: "Puts disclosure control into the serving layer of the data lifecycle, so the minimum group size is enforced wherever aggregates leave the warehouse."
    },
    typicalValues: [
      "Common thresholds: k = 5 or 10 for partner and public reporting; some public health agencies suppress counts below 11",
      "Apply the threshold to agent and text-to-SQL answers too: a count of 1 or 2 for a narrow filter is a disclosure",
      "Use complementary suppression or rounding so hidden cells cannot be recomputed from row and column totals"
    ],
    implementationNotes: [
      "Define the quasi-identifiers and k per release channel (internal BI, partner export, public report, AI answers).",
      "Enforce the rule in the semantic layer or serving views with `CASE WHEN COUNT(DISTINCT person_id) < k THEN NULL ELSE COUNT(DISTINCT person_id) END`, not in each dashboard.",
      "Add complementary suppression so no hidden cell can be derived from totals.",
      "Check l-diversity on sensitive attributes for groups that pass k.",
      "Render every suppressed cell with a neutral marker such as `Suppressed`, never as 0; `<10` would be false for larger cells hidden as complementary suppression."
    ],
    antiPatterns: [
      "Suppressing small cells while publishing totals that let them be recomputed by subtraction.",
      "Enforcing k on the dashboard while the API or the analytics agent returns raw counts.",
      "Treating a group as protected when every member shares the sensitive value.",
      "Displaying suppressed cells as 0, so readers believe nobody is in the group."
    ],
    triggerPhrases: [
      "minimum group size for reporting",
      "hide small counts",
      "partner report privacy",
      "can we show counts by zip code",
      "agent returned a count of one customer",
      "suppress cells under 10"
    ],
    companionTerms: ["re-identification-quasi-identifier", "differential-privacy-noise", "data-clean-room"],
    relatedTerms: ["pseudonymization-vs-anonymization", "ai-data-access-governance", "self-serve-analytics-guardrails", "semantic-layer"],
    promptRule: "Suppress or generalize any released group with fewer than k individuals, including complementary cells, in every channel that serves aggregates.",
    promptAvoid: "publishing totals that undo suppression, or showing suppressed cells as zero.",
    demoConfig: {
      archetype: "distribution-drift-lab",
      caption: "Grey bars count published cells (region × age band × plan) by customers per cell. Raising k suppresses small cells and distorts the release: k = 5 stays inside the information-loss budget line, k = 10 crosses it.",
      metricLabel: "Published cells by customers per cell",
      baselineBins: [140, 90, 110, 160, 210, 180, 110],
      binLabels: ["1", "2", "3–4", "5–9", "10–19", "20–49", "50+"],
      sliders: [
        { id: "truncateBelow", label: "Suppress small cells (1: k = 2, 3: k = 5, 4: k = 10)", min: 0, max: 4, step: 1, defaultValue: 0 }
      ],
      toggles: [{ id: "showReference", label: "Show unsuppressed table", defaultChecked: true }],
      statLabel: "PSI",
      alertThreshold: 2
    }
  },
  {
    slug: "column-level-security-cls",
    term: "Column-level security (CLS) & tag-based masking",
    aka: ["column-level security", "tag-based masking policy", "policy tags", "classification-driven masking"],
    domain: "data-governance-contracts-quality",
    short: "Attach masking policies to PII classification tags so every tagged column is masked automatically.",
    definition: "Column-level security restricts or masks individual columns by the querying role, and the tag-based form attaches the masking policy to a classification tag such as `pii.email` instead of to each column. Any column that carries the tag, in new tables included, is masked the moment it is tagged, so coverage follows classification rather than a hand-maintained set of masked views. The weak points are untagged columns and copies: a privileged CTAS or export reads clear values and writes them into a new, untagged table unless tags propagate and classification scans catch it.",
    voiceLineage: {
      primaryVoice: "Joe Reis · Privacy & Compliance",
      voiceId: "joe-reis",
      traditionNote: "Part of the security undercurrent of the data lifecycle, where protection is declared once as metadata and enforced by the engine instead of rebuilt in every view and tool."
    },
    typicalValues: [
      "Snowflake assigns masking policies to tags (`ALTER TAG ... SET MASKING POLICY`); BigQuery uses policy tags with masking rules; Databricks Unity Catalog uses column masks and, where enabled, tag-based policies",
      "A handful of masking policies, one per data type and sensitivity class, not one per column",
      "Run automated classification on new and changed columns at least daily and alert on PII-like columns with no tag"
    ],
    implementationNotes: [
      "Define a small tag taxonomy (`pii.email`, `pii.phone`, `pii.national_id`, `financial.card`) and one masking policy per tag and type.",
      "Bind policies to warehouse tags, then apply those tags to columns at deploy time from dbt `meta` or a classifier; `meta` alone masks nothing.",
      "For authorized joins and distinct counts, use the same deterministic token mapping across tables with negligible collision risk.",
      "Block or scan CTAS, clones and exports by privileged roles so masked data is not re-materialized in clear.",
      "Report untagged columns that match PII patterns as a governance metric with an owner."
    ],
    antiPatterns: [
      "Maintaining `v_customers_masked` views by hand, which fall behind as soon as a column is added.",
      "Masking only in the BI tool while warehouse users, notebooks and agents read clear values.",
      "Returning NULL or a constant on keys that a role is authorized to join and count, corrupting the results.",
      "Letting a service role copy a masked table into a sandbox with `CREATE TABLE AS SELECT`, producing an untagged clear copy."
    ],
    triggerPhrases: [
      "mask pii columns automatically",
      "hide emails from analysts",
      "new pii column wasn't masked",
      "column level permissions",
      "masking views are out of date",
      "policy tags for sensitive data"
    ],
    companionTerms: ["pii-classification-tagging", "dynamic-data-masking", "rbac-vs-abac"],
    relatedTerms: ["row-level-security-rls", "least-privilege-data-access", "audit-trail-access-logging", "ai-context-data-classification", "bopla-mass-assignment"],
    promptRule: "Bind masking policies to classification tags and tag columns at deploy time, so new PII columns are masked without per-view work.",
    promptAvoid: "hand-maintained masked views, BI-only masking, or masks that break authorized joins.",
    demoConfig: {
      archetype: "schema-contract-validator",
      caption: "Masking follows tags on customers. A tagged new column is protected at once; an untagged email copy, a privileged CTAS and a stale hand-written view are the gaps the validator flags.",
      baselineSchema: [
        { field: "customer_id", type: "STRING", required: true, constraint: "consistent, collision-resistant token for roles authorized to link records" },
        { field: "email", type: "STRING", required: true, constraint: "tag pii.email: mask_email" },
        { field: "phone", type: "STRING", required: false, constraint: "tag pii.phone: mask_phone" },
        { field: "date_of_birth", type: "DATE", required: false, constraint: "tag pii.dob: year only" },
        { field: "lifetime_value", type: "NUMERIC", required: true }
      ],
      mutations: [
        {
          id: "tagged-new",
          label: "Add shipping_address with tag pii.address",
          diffSummary: "+ shipping_address: STRING, tag pii.address",
          severity: "compatible",
          failingChecks: [],
          downstreamImpact: "Masked for analyst roles from the first query; no view changes needed."
        },
        {
          id: "untagged-email",
          label: "Add alt_email without a tag",
          diffSummary: "+ alt_email: STRING (no classification tag)",
          severity: "breaking",
          failingChecks: ["Classifier: 97% of sampled values match an email pattern", "PII-like column has no masking tag"],
          downstreamImpact: "Blocked: analysts and the AI agent would read clear secondary emails."
        },
        {
          id: "ctas-copy",
          label: "Service role runs CTAS into analytics_sandbox",
          diffSummary: "+ analytics_sandbox.customers_copy (clear values, no tags)",
          severity: "breaking",
          failingChecks: ["Clear PII written by a role exempt from masking", "Target columns carry no tags"],
          downstreamImpact: "Blocked: every sandbox user would see unmasked emails and phone numbers."
        },
        {
          id: "stale-view",
          label: "Legacy v_customers_masked not updated",
          diffSummary: "~ v_customers_masked selects new columns via SELECT *",
          severity: "warning",
          failingChecks: ["View masking is hand-written and misses shipping_address"],
          downstreamImpact: "Retire the view; tag-based policies already cover the base table."
        }
      ]
    }
  },
  {
    slug: "format-preserving-tokenization",
    term: "Vaulted tokenization vs. deterministic hashing",
    aka: ["format-preserving encryption", "token vault", "keyed hmac pseudonym", "reversible tokenization"],
    domain: "data-governance-contracts-quality",
    short: "Use vaulted tokens when you must recover the original; use keyed hashes when you only need joins.",
    definition: "Tokenization swaps a sensitive value for a surrogate and keeps the mapping in a secured vault, or derives it with format-preserving encryption such as NIST FF1, so authorized systems can recover the original for refunds, compliance or customer contact. Deterministic hashing produces a stable surrogate that supports joins but is irreversible by design, and only a keyed hash (an HMAC with a secret key) resists attack, because an unsalted SHA-256 of an email or phone number falls to a lookup of hashed candidate values. The choice turns on whether any workflow needs the original back, whether surrogates must join across systems, and where the key or vault lives relative to the analytics environment.",
    voiceLineage: {
      primaryVoice: "Joe Reis · Privacy & Compliance",
      voiceId: "joe-reis",
      traditionNote: "Treats protection of identifiers as a security undercurrent designed per use case, not a single hashing step bolted onto ingestion."
    },
    typicalValues: [
      "Original needed later (refunds, support, regulatory export): vaulted or format-preserving tokens with audited detokenization",
      "Joins only: HMAC-SHA-256 with a key held outside the warehouse, plus a re-keying plan for rotation",
      "Never: unsalted MD5 or SHA-256 of emails, phone numbers or national IDs, which enumeration reverses",
      "Format-preserving tokens keep length and character set, so legacy columns and validators such as 16-digit card fields keep working"
    ],
    implementationNotes: [
      "List each identifier's downstream needs (join, display, recover, contact) before choosing a technique.",
      "Tokenize at ingestion so clear values never land in the warehouse, and detokenize only through an audited service.",
      "Keep HMAC keys and vault credentials in a KMS or secrets manager outside the warehouse and the dbt project.",
      "Use separate keys per domain or recipient where linkage across them is not wanted.",
      "Document which columns are reversible and who can reverse them in the catalog."
    ],
    antiPatterns: [
      "Calling an unsalted SHA-256 of phone numbers 'encrypted'.",
      "Storing the HMAC key in a dbt variable or a warehouse table next to the hashed data.",
      "Generating random per-row tokens for a field that analysts need to join across tables.",
      "Exposing a detokenization endpoint to every service without per-call authorization and audit logs."
    ],
    triggerPhrases: [
      "should we hash or encrypt pii",
      "hash emails for joining",
      "tokenize credit card numbers",
      "need to reverse the hash later",
      "keep the format of the id",
      "is sha256 enough for pii"
    ],
    companionTerms: ["pseudonymization-vs-anonymization", "dynamic-data-masking", "service-account-oidc-workload-identity"],
    relatedTerms: ["surrogate-key-hashing", "crypto-shredding-erasure", "data-clean-room", "pii-classification-tagging"],
    promptRule: "Pick vaulted or format-preserving tokens when originals must be recovered and keyed HMACs when only joins are needed, with keys outside the warehouse.",
    promptAvoid: "unsalted hashes of low-entropy identifiers, or keys stored beside the data.",
    demoConfig: {
      archetype: "architecture-tradeoff-dial",
      caption: "Score five ways to protect an identifier. Weight reversibility for payment data, joinability for marketing analytics, or format for a legacy column, and the recommendation changes.",
      axes: ["Joins across systems", "Authorized reversibility", "Brute-force resistance", "Low operational cost"],
      options: [
        { id: "plain-hash", label: "Unsalted SHA-256", scores: [90, 0, 10, 95], bestFor: "Integrity checks on non-sensitive values, never identifiers.", avoidWhen: "The input is guessable: emails, phone numbers, national IDs." },
        { id: "hmac", label: "Keyed HMAC-SHA-256", scores: [85, 0, 85, 80], bestFor: "Stable join keys for analytics when nobody needs the original value.", avoidWhen: "Support, refunds or regulators need the original value back." },
        { id: "vault", label: "Vaulted tokenization", scores: [80, 95, 95, 40], bestFor: "Card numbers and national IDs where a few audited workflows must detokenize.", avoidWhen: "Latency-sensitive bulk pipelines cannot afford a vault round trip." },
        { id: "fpe", label: "Format-preserving encryption (FF1)", scores: [80, 90, 80, 60], bestFor: "Legacy systems that validate length and character set of the field.", avoidWhen: "Small input domains where format preservation leaks too much structure." },
        { id: "random-token", label: "Random token per record", scores: [10, 90, 95, 50], bestFor: "One-off exports where linkage across records must be impossible.", avoidWhen: "Analysts need to join or count distinct people." }
      ],
      presets: [
        { id: "marketing-join", label: "Join marketing and support data", recommendedOptionId: "hmac", rationale: "Only joins are needed, so an irreversible keyed hash gives linkage without a recovery path to defend." },
        { id: "payments", label: "Card data, refunds need the number", recommendedOptionId: "vault", rationale: "A small set of audited services must recover the original; everything else sees tokens." },
        { id: "legacy-field", label: "Legacy app expects 16 digits", recommendedOptionId: "fpe", rationale: "The surrogate must pass the old system's format checks while staying reversible by key holders." }
      ]
    }
  },
  {
    slug: "consent-purpose-limitation-tag",
    term: "Purpose limitation",
    aka: ["per-purpose consent flags", "ai training opt-out", "purpose-based access"],
    domain: "data-governance-contracts-quality",
    short: "Filter rows by each person's consent (analytics, marketing, AI training) at the serving boundary.",
    definition: "Purpose limitation means data collected for one purpose may only be used for compatible purposes, so a customer who allowed analytics but declined marketing or AI training must drop out of those uses. Enforcement works when consent is stored as current, per-purpose flags joined into serving views, feature pipelines and training extracts, rather than described in a policy document that queries never read. Because consent changes over time, pipelines must use the latest state for new processing and record which consent snapshot each training dataset was built from.",
    voiceLineage: {
      primaryVoice: "Joe Reis · Privacy & Compliance",
      voiceId: "joe-reis",
      traditionNote: "Treats privacy obligations as lifecycle undercurrents that must be enforced in the serving layer where data is used, not only at collection."
    },
    typicalValues: [
      "Separate flags per purpose (analytics, personalization, marketing, AI training), each with `granted_at` and `withdrawn_at`, never one blanket opt-in",
      "New purposes such as model training default to excluded until consent or another documented legal basis exists",
      "Withdrawals reach serving views on the next refresh; each training dataset records the consent snapshot it used",
      "Honor browser opt-out signals such as Global Privacy Control where the law requires it"
    ],
    implementationNotes: [
      "Model consent as an SCD-style table keyed by person and purpose, sourced from the consent platform of record.",
      "Build purpose-specific serving views (`marketing_audience`, `training_corpus`) that inner-join current consent for that purpose.",
      "Grant marketing tools, feature pipelines and training jobs access only to their purpose view, never to the base tables.",
      "Rebuild or filter downstream audiences and training snapshots when withdrawals arrive, and log the run.",
      "Test the views with fixture users who granted one purpose and withdrew another."
    ],
    antiPatterns: [
      "Filtering an AI training extract on the marketing flag because it was the only consent column available.",
      "Joining consent as of signup time, so later withdrawals are never honored.",
      "Defaulting legacy users with no recorded choice to consented for a new purpose.",
      "Writing the purpose policy in a wiki while the training job reads the raw events table."
    ],
    triggerPhrases: [
      "can we use customer data to train the model",
      "respect marketing opt-outs",
      "user withdrew consent",
      "filter out opted-out users",
      "consent flags in the warehouse",
      "ai training opt out"
    ],
    companionTerms: ["ai-context-data-classification", "pii-classification-tagging", "right-to-erasure-gdpr"],
    relatedTerms: ["row-level-security-rls", "rbac-vs-abac", "data-retention-lifecycle", "ai-data-access-governance", "data-minimization"],
    promptRule: "Store consent as current per-purpose flags and serve each use (analytics, marketing, AI training) through a view that filters on its own purpose.",
    promptAvoid: "one blanket consent flag, signup-time consent joins, or defaulting new purposes to opted-in.",
    demoConfig: {
      archetype: "schema-contract-validator",
      caption: "Customer events with per-purpose consent. Only the purpose-filtered training view passes; borrowing the marketing flag, joining stale consent or defaulting legacy users to yes all fail.",
      baselineSchema: [
        { field: "person_id", type: "STRING", required: true },
        { field: "consent_analytics", type: "BOOLEAN", required: true },
        { field: "consent_marketing", type: "BOOLEAN", required: true },
        { field: "consent_ai_training", type: "BOOLEAN", required: true, constraint: "default false" },
        { field: "consent_updated_at", type: "TIMESTAMP", required: true, constraint: "current state, not signup state" }
      ],
      mutations: [
        {
          id: "purpose-view",
          label: "training_corpus view filters consent_ai_training",
          diffSummary: "+ training_corpus: INNER JOIN current consent WHERE consent_ai_training",
          severity: "compatible",
          failingChecks: [],
          downstreamImpact: "Passes: the training job only sees people who allowed training, as of the latest refresh."
        },
        {
          id: "wrong-flag",
          label: "Training extract filters on consent_marketing",
          diffSummary: "~ training filter: consent_marketing = TRUE",
          severity: "breaking",
          failingChecks: ["Purpose mismatch: marketing consent used for AI training"],
          downstreamImpact: "Blocked: people who declined training but allowed email would enter the model."
        },
        {
          id: "stale-join",
          label: "Join consent as of signup date",
          diffSummary: "~ consent join: AS OF signup_at",
          severity: "breaking",
          failingChecks: ["Withdrawals after signup ignored"],
          downstreamImpact: "Blocked: every later withdrawal would be silently ignored."
        },
        {
          id: "legacy-default",
          label: "Default legacy users to consent_ai_training = TRUE",
          diffSummary: "~ consent_ai_training: NULL becomes TRUE for legacy rows",
          severity: "breaking",
          failingChecks: ["No recorded choice treated as consent"],
          downstreamImpact: "Blocked: missing consent is not consent; legacy users stay excluded until they choose."
        }
      ]
    }
  },
  {
    slug: "data-residency-sovereignty-routing",
    term: "Data residency and sovereignty",
    aka: ["data residency", "data sovereignty", "in-region processing", "cross-border transfer control"],
    domain: "data-governance-contracts-quality",
    short: "Keep regulated data, its copies and its LLM calls inside the required region by design.",
    definition: "Data residency requirements dictate where personal or regulated data may be stored and processed, and sovereignty adds which jurisdiction's laws and operators can reach it. Violations rarely come from the primary database; they come from replication, backups, BI extracts, support tooling and LLM calls that quietly send EU customer records to a US region or a provider's global endpoint. Designing for residency means regional storage and compute, routing rules that keep inference and logging in-region, and a global layer that receives only aggregates or pseudonymized data allowed to cross borders.",
    voiceLineage: {
      primaryVoice: "Joe Reis · Privacy & Compliance",
      voiceId: "joe-reis",
      traditionNote: "Places jurisdiction alongside security as an undercurrent of data architecture, constraining where every stage of the lifecycle may run."
    },
    typicalValues: [
      "Inventory every copy path: replicas, backups, CDC streams, BI extracts, observability logs, vector indexes, LLM prompts and their logs",
      "Use regional LLM endpoints and check whether a provider's cross-region or global routing setting can move requests out of the required geography",
      "Build global reporting from regional aggregates or pseudonymized data whose keys stay in-region",
      "GDPR Chapter V governs transfers out of the EU/EEA, and sector rules for health, finance or public bodies can be stricter"
    ],
    implementationNotes: [
      "Tag datasets and columns with a residency attribute (`residency: eu`) and enforce it in replication and export tooling.",
      "Run regional warehouses or regional accounts for regulated data, with compute in the same region.",
      "Route LLM and embedding calls through a gateway that selects an in-region endpoint by the record's residency tag and blocks the rest.",
      "Keep prompts, completions and traces in regional log stores, or redact personal data before logging.",
      "Feed the global layer only aggregates or pseudonymized extracts approved for transfer, and document the transfer basis."
    ],
    antiPatterns: [
      "Replicating the EU production database into a single US warehouse for convenience.",
      "Sending EU support tickets to a US-hosted LLM endpoint for summarization.",
      "Placing disaster-recovery backups in a region the residency rule forbids.",
      "Shipping full prompts containing customer data to a global observability service."
    ],
    triggerPhrases: [
      "eu data must stay in the eu",
      "can we send this data to an llm api",
      "cross-border data transfer",
      "where is our data stored",
      "set up a us and eu warehouse",
      "data residency for llm calls"
    ],
    companionTerms: ["ai-data-access-governance", "pii-classification-tagging", "cross-region-egress-locality"],
    relatedTerms: ["multi-tenant-isolation-modeling", "audit-trail-access-logging", "consent-purpose-limitation-tag", "data-clean-room"],
    promptRule: "Keep regulated records, replicas, logs and LLM calls in their required region, and let only approved aggregates or pseudonymized data cross borders.",
    promptAvoid: "global replication of regulated data or sending it to out-of-region LLM endpoints.",
    demoConfig: {
      archetype: "architecture-tradeoff-dial",
      caption: "Four architectures for EU and US customer data. Weight residency assurance and the single global warehouse drops out; weight simplicity and it wins only when no regulated data is involved.",
      axes: ["Residency assurance", "Analytics simplicity", "LLM model choice", "Low operating cost"],
      options: [
        { id: "single-us", label: "Single US warehouse, global replication", scores: [10, 95, 90, 90], bestFor: "Companies with no residency obligations and only consented US customers.", avoidWhen: "Any EU, health, finance or public-sector data is in scope." },
        { id: "regional-agg", label: "Regional warehouses + global aggregates", scores: [80, 60, 70, 55], bestFor: "Global BI on non-personal aggregates while records stay in-region.", avoidWhen: "Global teams need row-level personal data from every region." },
        { id: "regional-llm", label: "Regional warehouse + in-region LLM endpoints only", scores: [95, 50, 45, 45], bestFor: "Strict regulators or contracts that cover inference and logging, not just storage.", avoidWhen: "The needed model is unavailable in-region and no approved alternative exists." },
        { id: "pseudo-transfer", label: "Pseudonymized cross-border copy, keys stay in-region", scores: [65, 75, 80, 65], bestFor: "Global modeling on pseudonymized features with a documented transfer basis.", avoidWhen: "The rule forbids transfer of pseudonymous personal data as well." }
      ],
      presets: [
        { id: "strict-eu", label: "EU health or financial data", recommendedOptionId: "regional-llm", rationale: "Storage, compute, inference and logs all stay in-region; model choice is the accepted cost." },
        { id: "global-bi", label: "Global BI on aggregates", recommendedOptionId: "regional-agg", rationale: "Only aggregates cross borders, so personal data never leaves its region." },
        { id: "us-only", label: "US-only consented customers", recommendedOptionId: "single-us", rationale: "No residency rule applies, so the simplest architecture is acceptable." }
      ]
    }
  },
  {
    slug: "crypto-shredding-erasure",
    term: "Crypto-shredding for immutable backups",
    aka: ["crypto shredding", "per-subject encryption keys", "key deletion erasure", "cryptographic erasure"],
    domain: "data-governance-contracts-quality",
    short: "Per-person encryption keys: destroy the key to erase someone from immutable logs and backups.",
    definition: "Crypto-shredding encrypts each data subject's personal fields with a per-subject key held in a key management service, so erasing the person means destroying that key. Every copy of the ciphertext, in append-only event logs, compacted topics, immutable backups and table-format snapshots, becomes unreadable at once without rewriting history that was designed never to change. It only works if plaintext never escapes into derived tables, caches or logs, so downstream models must keep the encrypted form or be rebuilt when a key is shredded.",
    voiceLineage: {
      primaryVoice: "Martin Kleppmann · Privacy & Compliance",
      voiceId: "martin-kleppmann",
      traditionNote: "Reconciles the immutable-log view of data systems with the right to be forgotten by making deletion a property of keys rather than of stored bytes."
    },
    typicalValues: [
      "One data-encryption key per subject (or per tenant), wrapped by a master key in a KMS or HSM",
      "Destroy the key within the erasure deadline (GDPR's default response time is one month), then purge derived plaintext copies",
      "Leave non-personal fields in clear so aggregates, counts and event ordering survive shredding"
    ],
    implementationNotes: [
      "Encrypt personal fields at the producer with the subject's key before events reach the log or the lake.",
      "Store keys in a KMS with deletion audited, and make sure key backups expire on the same schedule.",
      "Decrypt only at read time in authorized services; keep downstream tables on encrypted or pseudonymized values.",
      "On erasure, destroy the key, then rebuild or delete any derived tables, caches and feature stores that held plaintext.",
      "Test with a canary subject: after shredding, confirm no system can render their personal fields."
    ],
    antiPatterns: [
      "Deleting rows from the warehouse while Kafka topics, snapshots and backups keep plaintext copies.",
      "Decrypting into gold marts or feature stores, creating plaintext the shredded key no longer controls.",
      "Encrypting everyone with one shared key, which makes per-person erasure impossible.",
      "Keeping KMS key backups longer than the erasure deadline, so the key outlives the deletion."
    ],
    triggerPhrases: [
      "delete a user from kafka",
      "gdpr erasure in backups",
      "can't delete from immutable logs",
      "right to be forgotten with event sourcing",
      "erase a user from snapshots",
      "delete personal data from time travel"
    ],
    companionTerms: ["right-to-erasure-gdpr", "append-only-event-log", "data-retention-lifecycle"],
    relatedTerms: ["time-travel-snapshots", "kafka-log-compaction", "format-preserving-tokenization", "vacuum-snapshot-expiration"],
    promptRule: "Encrypt personal fields with per-subject keys at the producer and erase by destroying the key, keeping plaintext out of derived stores.",
    promptAvoid: "row deletes that leave plaintext in logs, snapshots, backups or decrypted marts.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "An erasure request against an event-sourced stack. Row deletes miss the log and backups; shredding the subject's key makes every copy unreadable, unless a decrypted mart escaped.",
      nodes: [
        { id: "request", label: "Erasure request (subject 8812)", layer: "Request" },
        { id: "kms", label: "KMS: subject key", layer: "Keys" },
        { id: "log", label: "Append-only event log", layer: "Storage" },
        { id: "backups", label: "Immutable backups", layer: "Storage" },
        { id: "lake", label: "Lakehouse bronze (encrypted fields)", layer: "Lakehouse" },
        { id: "gold", label: "Gold customer mart", layer: "Lakehouse" },
        { id: "features", label: "ML feature store", layer: "Serving" }
      ],
      edges: [
        { from: "request", to: "kms" },
        { from: "kms", to: "log" },
        { from: "kms", to: "backups" },
        { from: "log", to: "lake" },
        { from: "lake", to: "gold" },
        { from: "lake", to: "features" }
      ],
      scenarios: [
        {
          id: "row-delete",
          label: "Plaintext stack, delete rows",
          nodeStates: { request: "healthy", kms: "skipped", log: "failed", backups: "failed", lake: "degraded", gold: "healthy", features: "degraded" },
          summaryMetric: { label: "Copies still readable", value: "4" },
          explanation: "Rows were deleted from the mart, but the event log, backups, older lake snapshots and cached features still hold the subject's plaintext."
        },
        {
          id: "shred",
          label: "Per-subject key destroyed",
          nodeStates: { request: "healthy", kms: "healthy", log: "healthy", backups: "healthy", lake: "healthy", gold: "healthy", features: "healthy" },
          summaryMetric: { label: "Copies still readable", value: "0" },
          explanation: "Destroying one key makes every ciphertext copy unreadable at once; aggregates built on non-personal fields are untouched."
        },
        {
          id: "leak",
          label: "Key destroyed, decrypted mart escaped",
          nodeStates: { request: "healthy", kms: "healthy", log: "healthy", backups: "healthy", lake: "healthy", gold: "failed", features: "healthy" },
          summaryMetric: { label: "Copies still readable", value: "1 (gold mart)" },
          explanation: "The gold mart stored decrypted emails, so shredding the key does not reach it; it must be rebuilt or purged."
        }
      ]
    }
  },
  {
    slug: "root-cause-lineage-triage",
    term: "Upstream root-cause lineage triage",
    aka: ["alert storm suppression", "upstream root cause analysis", "lineage-based alert grouping", "incident deduplication by lineage"],
    domain: "data-governance-contracts-quality",
    short: "Trace downstream alerts up the lineage graph to the one broken source and suppress the echoes.",
    definition: "When one upstream ingestion job breaks, every model, test and dashboard downstream of it can alert, and responders spend the first hour chasing symptoms. Root-cause lineage triage walks the column-level lineage graph upward from the failing assets to the most upstream node that is itself failing, opens one incident there, and links or suppresses the downstream alerts as consequences. The same graph then tells responders what to replay after the fix, in dependency order, and which consumers to notify in the meantime.",
    voiceLineage: {
      primaryVoice: "Joe Reis · Observability & Quality",
      voiceId: "joe-reis",
      traditionNote: "Applies the data engineering lifecycle's emphasis on upstream dependencies to operations, using lineage metadata to point responders at causes instead of symptoms."
    },
    typicalValues: [
      "Group alerts whose lineage shares a failing ancestor within a time window (for example 30–60 minutes) into one incident",
      "Page only the owner of the root node; downstream owners get a linked, non-paging notification",
      "Track the alerts-per-incident ratio; dozens of alerts per real incident means grouping is missing"
    ],
    implementationNotes: [
      "Collect lineage automatically (dbt manifest, OpenLineage events, warehouse query history) so the graph is current.",
      "On each alert, find failing ancestors and attach the alert to the incident of the most upstream one.",
      "Mark downstream assets as blocked by the root incident and hold their own alerts until it resolves.",
      "After the fix, replay affected assets in topological order and verify each before releasing consumers.",
      "Record the root node and the detection delay in the postmortem to tune checks at the source."
    ],
    antiPatterns: [
      "Treating each failed dbt test as a separate ticket and assigning them to different people.",
      "Fixing the dashboard query while the upstream ingestion job keeps loading bad data.",
      "Relying on hand-drawn lineage diagrams that miss the newest models.",
      "Replaying downstream models before the root source is repaired, which rebuilds them on bad data."
    ],
    triggerPhrases: [
      "got 50 alerts this morning",
      "which failure is the real one",
      "alert fatigue from data tests",
      "find the root cause of broken dashboards",
      "everything downstream is red",
      "too many test failures at once"
    ],
    companionTerms: ["column-level-lineage", "impact-analysis-blast-radius", "data-incident-severity-runbook"],
    relatedTerms: ["data-observability-five-pillars", "circuit-breaker-data-pipeline", "dbt-dag-ref-lineage", "asset-based-orchestration"],
    promptRule: "Group alerts by their most upstream failing ancestor in the lineage graph, open one incident there, and replay downstream in dependency order after the fix.",
    promptAvoid: "one ticket per downstream alert, or patching symptoms below a broken source.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "One broken payments ingestion job turns every downstream asset red. Lineage triage opens a single incident at the source, holds the echoes, then replays in dependency order.",
      nodes: [
        { id: "src", label: "raw.payments ingestion", layer: "Ingestion" },
        { id: "crm", label: "raw.crm_accounts", layer: "Ingestion" },
        { id: "stg", label: "stg_payments", layer: "Staging" },
        { id: "dim", label: "dim_customers", layer: "Marts" },
        { id: "fct", label: "fct_revenue", layer: "Marts" },
        { id: "fin", label: "Finance dashboard", layer: "Consumers" },
        { id: "exec", label: "Exec KPI dashboard", layer: "Consumers" },
        { id: "ltv", label: "LTV model features", layer: "Consumers" }
      ],
      edges: [
        { from: "src", to: "stg" },
        { from: "stg", to: "fct" },
        { from: "crm", to: "dim" },
        { from: "dim", to: "fct" },
        { from: "fct", to: "fin" },
        { from: "fct", to: "exec" },
        { from: "fct", to: "ltv" }
      ],
      scenarios: [
        {
          id: "storm",
          label: "Alert storm",
          nodeStates: { src: "failed", crm: "healthy", stg: "failed", dim: "healthy", fct: "failed", fin: "failed", exec: "failed", ltv: "failed" },
          summaryMetric: { label: "Alerts fired", value: "6 assets alerting, 4 owners paged" },
          explanation: "Every asset below the broken job alerts on its own, so four teams investigate symptoms of the same cause."
        },
        {
          id: "triage",
          label: "Lineage triage",
          nodeStates: { src: "failed", crm: "healthy", stg: "skipped", dim: "healthy", fct: "skipped", fin: "skipped", exec: "skipped", ltv: "skipped" },
          summaryMetric: { label: "Incidents opened", value: "1 at raw.payments; 5 alerts linked" },
          explanation: "The most upstream failing node owns the incident; downstream assets are held and their owners notified without a page."
        },
        {
          id: "replay",
          label: "Fix and replay",
          nodeStates: { src: "healthy", crm: "healthy", stg: "replaying", dim: "healthy", fct: "replaying", fin: "degraded", exec: "degraded", ltv: "degraded" },
          summaryMetric: { label: "Replay order", value: "stg_payments, then fct_revenue, then consumers" },
          explanation: "With the source repaired, assets rebuild in dependency order; consumers show a banner until verification passes."
        }
      ]
    }
  },
  {
    slug: "null-rate-spike-detection",
    term: "Null and default-value spikes",
    aka: ["sentinel value detection", "null share spike", "default value spike", "placeholder value check"],
    domain: "data-governance-contracts-quality",
    short: "Track NULL and sentinel shares (0, -1, 'N/A', 1970-01-01) per column so default-fills alert.",
    definition: "A null-rate monitor tracks, per column and load, the share of values that are NULL or a known sentinel such as `0`, `-1`, `''`, `'N/A'`, `'unknown'` or `1970-01-01`, and alerts when that share jumps against its own history. The sentinel half matters most, because upstream bugs and defensive code often fill missing values with defaults that pass not-null tests and then flow into averages, joins and models as real data. A column whose default share climbs from 1% to 30% overnight is usually a broken integration, even while every schema and not-null check stays green.",
    voiceLineage: {
      primaryVoice: "Joe Reis · Observability & Quality",
      voiceId: "joe-reis",
      traditionNote: "Part of the data quality undercurrent of the lifecycle, where completeness is measured from the values themselves rather than inferred from successful jobs."
    },
    typicalValues: [
      "Monitor NULL share and a per-column sentinel list; epoch dates, zero amounts, `-1` IDs and 'unknown' strings are the usual offenders",
      "Compare each load with the column's own trailing baseline (same weekday where seasonal), not with one global threshold",
      "Treat a jump of several percentage points on a tier-1 column as an incident until someone explains it"
    ],
    implementationNotes: [
      "Profile each tier-1 column to find its sentinel values and record them in the contract or test config.",
      "Compute `COUNT_IF(col IS NULL OR col IN (<sentinels>)) / COUNT(*)` per load and store the series.",
      "Alert on the change against the trailing baseline and include the sample rows and source batch in the alert.",
      "Convert sentinels to NULL in staging, with a flag column, so downstream aggregates do not treat them as values."
    ],
    antiPatterns: [
      "Relying on `not_null` tests, which pass when the producer writes `0` or `'N/A'`.",
      "Adding `COALESCE(x, 0)` in staging, which manufactures the sentinel spike you then cannot see.",
      "Averaging amounts or ages over rows where zero or 1970 means missing.",
      "Monitoring only row counts on a table where volume is normal but key columns went empty."
    ],
    triggerPhrases: [
      "lots of zeros suddenly",
      "dates showing 1970",
      "country is unknown for many rows",
      "why are so many values n/a",
      "not null test passed but data is missing",
      "spike in empty values"
    ],
    companionTerms: ["distribution-anomaly-monitor", "data-quality-dimensions", "unique-not-null-tests"],
    relatedTerms: ["null-propagation-three-valued", "semantic-drift-unchanged-schema", "volume-anomaly-detection", "data-observability-five-pillars"],
    promptRule: "Monitor NULL plus sentinel-value shares per column against their own history, and convert sentinels to NULL with a flag in staging.",
    promptAvoid: "treating passing not_null tests as completeness, or COALESCE-to-zero in staging.",
    demoConfig: {
      archetype: "distribution-drift-lab",
      caption: "Grey bars are a normal load of orders.ship_country. Raise the default-fill bug: the sentinel and NULL buckets swell while not_null still passes on the sentinel rows.",
      metricLabel: "orders.ship_country share per daily load",
      baselineBins: [420, 90, 110, 80, 70, 200, 8, 22],
      binLabels: ["US", "CA", "GB", "DE", "FR", "Other", "'' or 'N/A'", "NULL"],
      sliders: [
        { id: "tailInflate", label: "Upstream default-fill bug (sentinel + NULL swell)", min: 0, max: 4, step: 0.5, defaultValue: 0 }
      ],
      toggles: [{ id: "showReference", label: "Show baseline load", defaultChecked: true }],
      statLabel: "PSI",
      alertThreshold: 0.25
    }
  },
  {
    slug: "referential-orphan-rate",
    term: "Orphan rate",
    aka: ["orphan foreign keys", "orphaned fact rows", "missing dimension members", "fk match rate"],
    domain: "data-governance-contracts-quality",
    short: "Track the share of fact rows whose foreign key has no dimension match; a rise flags broken CDC.",
    definition: "The orphan rate is the share of fact rows whose foreign key has no matching row in its dimension, measured per load or per day. A small, stable rate is normal while late-arriving entities catch up, but a rising rate is a leading indicator that CDC for the dimension stalled, a key format changed upstream, or a source stopped sending inserts. Tracking it as a trend rather than a pass-or-fail test matters because inner joins silently drop orphans, so revenue and counts fall without any error.",
    voiceLineage: {
      primaryVoice: "Joe Reis · Observability & Quality",
      voiceId: "joe-reis",
      traditionNote: "Extends lifecycle data quality from single-table checks to the relationships between tables, where ingestion delays surface first."
    },
    typicalValues: [
      "Set an expected rate per fact; for most tier-1 facts it is near zero once the late-arrival window has closed",
      "Alert when the rate exceeds its trailing median by a set margin, or when orphans outlive the expected late-arrival window",
      "Report orphan amount alongside orphan count, since a few orphaned large accounts matter more than many small ones"
    ],
    implementationNotes: [
      "Compute orphan count, rate and amount per fact and foreign key with a LEFT JOIN on each load and store the series.",
      "Separate young orphans (inside the late-arrival window) from aged ones and alert mainly on the aged.",
      "Map orphans to an inferred or 'unknown' dimension member so facts stay in totals while flagged.",
      "When the rate jumps, check the dimension's CDC lag and recent key-format changes before touching the fact."
    ],
    antiPatterns: [
      "Joining facts to dimensions with INNER JOIN in marts, which drops orphaned revenue without a trace.",
      "Running a relationships test that fails on the first orphan, so the team sets it to warn and stops looking.",
      "Deleting orphaned facts to make the test pass.",
      "Monitoring the rate without the amount, so one missing enterprise account goes unnoticed."
    ],
    triggerPhrases: [
      "revenue dropped after the join",
      "customers missing from the dimension",
      "rows disappearing in joins",
      "unknown customer in reports",
      "fact table doesn't match dim",
      "inner join losing rows"
    ],
    companionTerms: ["referential-integrity-test", "late-arriving-dimension-inferred", "change-data-capture"],
    relatedTerms: ["fanout-join", "left-join-where-conversion", "data-quality-dimensions", "root-cause-lineage-triage", "foreign-key"],
    promptRule: "Monitor orphan count, rate and amount per foreign key over time, keep orphans in totals via an unknown member, and alert on aged orphans.",
    promptAvoid: "inner joins that silently drop orphaned facts, or deleting orphans to pass tests.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "Two of five orders reference customers the dimension never received. The inner join hides 270 of 530 in revenue; the left join keeps it as Unknown; the monitor turns it into a 40% orphan-rate alert.",
      leftTable: {
        name: "fct_orders",
        columns: ["order_id", "customer_id", "amount"],
        rows: [
          ["o1", "c1", 120],
          ["o2", "c2", 80],
          ["o3", "c9", 150],
          ["o4", "c3", 60],
          ["o5", "c10", 120]
        ]
      },
      rightTable: {
        name: "dim_customers",
        columns: ["customer_id", "segment"],
        rows: [
          ["c1", "Retail"],
          ["c2", "Wholesale"],
          ["c3", "Retail"]
        ]
      },
      modes: [
        {
          id: "inner",
          label: "INNER JOIN",
          sqlSnippet: "SELECT f.order_id, f.amount, d.segment\nFROM fct_orders f\nJOIN dim_customers d USING (customer_id);",
          outputColumns: ["order_id", "amount", "segment"],
          outputRows: [
            ["o1", 120, "Retail"],
            ["o2", 80, "Wholesale"],
            ["o4", 60, "Retail"]
          ],
          status: "warn",
          metricReadout: { label: "Revenue reported", value: "260 of 530", delta: "-51%, no error raised" }
        },
        {
          id: "left",
          label: "LEFT JOIN + unknown member",
          sqlSnippet: "SELECT f.order_id, f.amount,\n  COALESCE(d.segment, 'Unknown (orphan)') AS segment\nFROM fct_orders f\nLEFT JOIN dim_customers d USING (customer_id);",
          outputColumns: ["order_id", "amount", "segment"],
          outputRows: [
            ["o1", 120, "Retail"],
            ["o2", 80, "Wholesale"],
            ["o3", 150, "Unknown (orphan)"],
            ["o4", 60, "Retail"],
            ["o5", 120, "Unknown (orphan)"]
          ],
          status: "ok",
          metricReadout: { label: "Revenue reported", value: "530 of 530" },
          highlightRows: [2, 4]
        },
        {
          id: "monitor",
          label: "Orphan-rate monitor",
          sqlSnippet: "SELECT COUNT(*) AS fact_rows,\n  COUNT_IF(d.customer_id IS NULL) AS orphan_rows,\n  ROUND(100 * orphan_rows / fact_rows, 1) AS orphan_pct,\n  SUM(IFF(d.customer_id IS NULL, f.amount, 0)) AS orphan_amount\nFROM fct_orders f\nLEFT JOIN dim_customers d USING (customer_id);",
          outputColumns: ["fact_rows", "orphan_rows", "orphan_pct", "orphan_amount"],
          outputRows: [[5, 2, 40, 270]],
          status: "error",
          metricReadout: { label: "Orphan rate", value: "40% (270 in amount)", delta: "check dim_customers CDC lag" },
          highlightRows: [0]
        }
      ]
    }
  },
  {
    slug: "metric-reconciliation-drift-alert",
    term: "Cross-system reconciliation",
    aka: ["source of truth reconciliation", "warehouse vs billing check", "ledger tie-out", "cross-system totals check"],
    domain: "data-governance-contracts-quality",
    short: "Compare warehouse totals with billing or ERP daily and alert on persistent gaps, not only big ones.",
    definition: "A cross-system reconciliation compares a warehouse metric, such as daily gross revenue or new subscriptions, with the same figure from its system of record (the billing API, payment processor or ERP) and alerts when they diverge. Daily tolerance checks catch large breaks, but silently dropped events often open a gap of a fraction of a percent that persists for weeks, so the monitor should also accumulate the gap over time with a method such as CUSUM. Each alert should state the gap in units and percent, the date it started and the likely boundary, whether ingestion, deduplication, currency or timing.",
    voiceLineage: {
      primaryVoice: "Joe Reis · Observability & Quality",
      voiceId: "joe-reis",
      traditionNote: "Treats accuracy as a lifecycle undercurrent that can only be verified against an independent source, not against the pipeline's own upstream copies."
    },
    typicalValues: [
      "Compare closed periods: same-day totals differ by in-flight transactions that settle later",
      "Set tolerances per metric: finance tie-outs near exact on closed periods, event-based product metrics looser",
      "Accumulate the signed daily gap (CUSUM) so a small persistent shortfall alerts within days, not at quarter close"
    ],
    implementationNotes: [
      "Pull the system-of-record total through its API or export on a schedule and store it beside the warehouse total by day.",
      "Normalize both sides to the same currency, time zone, status filter and refund treatment before comparing.",
      "Run a daily tolerance check plus a cumulative-gap detector, and alert on either.",
      "Drill a breach down by dimension (region, product, payment method) to find where the gap lives.",
      "Record each confirmed break and its root cause so tolerances and detectors can be tuned."
    ],
    antiPatterns: [
      "Comparing the warehouse table with its own staging copy, which shares every upstream defect.",
      "Alerting only when the daily gap exceeds a large tolerance, which misses a persistent small drop.",
      "Reconciling across mismatched time zones or currencies and chasing gaps that are not real.",
      "Booking a manual adjustment for the difference instead of finding the dropped events."
    ],
    triggerPhrases: [
      "warehouse doesn't match billing",
      "revenue doesn't tie to finance",
      "numbers differ from the source system",
      "are we missing events",
      "reconcile with the payment processor",
      "dashboard lower than the erp"
    ],
    companionTerms: ["reconciliation-control-total", "semantic-drift-unchanged-schema", "golden-dataset-certification"],
    relatedTerms: ["volume-anomaly-detection", "changepoint-detection", "data-quality-dimensions"],
    promptRule: "Reconcile key metrics daily against the system of record on closed periods, with both a tolerance check and a cumulative-gap detector.",
    promptAvoid: "reconciling against upstream copies, or relying only on a wide daily tolerance.",
    demoConfig: {
      archetype: "curve-slider-sim",
      caption: "Dropped events open a persistent 1σ warehouse-vs-billing gap at day 50. With k 0.5 and h 5, CUSUM's expected alert delay is 10 days with a false alarm about once in 938 days; a daily 3σ check would rarely fire.",
      xLabel: "Day",
      yLabel: "CUSUM of the standardized daily gap",
      xRange: [0, 100],
      yRange: [0, 35],
      formulaId: "cusum-detector",
      sliders: [
        { id: "shift", label: "Persistent gap after day 50 (σ of the normal daily difference)", min: 0.25, max: 3, step: 0.25, defaultValue: 1 },
        { id: "k", label: "Reference value k (σ)", min: 0.25, max: 1.5, step: 0.25, defaultValue: 0.5 },
        { id: "h", label: "Decision threshold h", min: 2, max: 10, step: 0.5, defaultValue: 5 }
      ],
      presets: [
        { label: "Small dropped-event gap (0.5σ, tuned k and h)", values: { shift: 0.5, k: 0.25, h: 8 } },
        { label: "Default (1σ gap)", values: { shift: 1, k: 0.5, h: 5 } },
        { label: "Large ingestion break (3σ)", values: { shift: 3, k: 0.5, h: 5 } }
      ],
      readouts: [
        { id: "detectionDelay", label: "Expected days to alert", unit: "days" },
        { id: "arl0", label: "Days between false alarms", unit: "days" },
        { id: "realizedAlarm", label: "First alarm in this run (day)" }
      ]
    }
  },
  {
    slug: "data-incident-severity-runbook",
    term: "Data incident management",
    aka: ["sev levels for data", "data postmortem", "data outage comms"],
    domain: "data-governance-contracts-quality",
    short: "SEV1–SEV3 for data issues: owners, response targets, dashboard banners and blameless reviews.",
    definition: "A data incident runbook defines severity by consumer impact rather than technical symptom: SEV1 when wrong or missing data reaches executives, regulators, customers or automated decisions; SEV2 when a tier-1 dataset is late or degraded for internal users; SEV3 for contained defects with a workaround. Each level fixes who leads, how fast the team acknowledges, where status is posted, and when a banner goes on affected dashboards so consumers stop using bad numbers before they have to ask. A blameless postmortem then records the root cause, the detection gap and the automated check that would have caught it.",
    voiceLineage: {
      primaryVoice: "Joe Reis · Observability & Quality",
      voiceId: "joe-reis",
      traditionNote: "Adapts incident management from software operations to the data lifecycle, where the main harm is people acting on wrong numbers rather than downtime."
    },
    typicalValues: [
      "Example targets: SEV1 acknowledged within 15 minutes with an incident lead and a comms owner; SEV2 within an hour in business hours; SEV3 through the ticket queue",
      "Status banner on every affected dashboard early in a SEV1 or SEV2, removed only after the data is verified",
      "Postmortem within a week for SEV1 and SEV2, ending with at least one new automated check or contract rule"
    ],
    implementationNotes: [
      "Write the severity matrix in terms consumers recognize: who was affected and whether decisions or external reports used the data.",
      "Name an incident lead and a separate comms owner for SEV1 so fixing and communicating do not compete.",
      "Use lineage to list affected dashboards and owners automatically and post banners from the same tooling.",
      "Keep a status channel and a template for updates: impact, affected assets, workaround, next update time.",
      "Run blameless postmortems and track their follow-up checks to completion."
    ],
    antiPatterns: [
      "Grading severity by how hard the bug is to fix instead of who consumed the wrong data.",
      "Fixing silently and never telling the people who already exported the wrong numbers.",
      "Several engineers debugging the same incident in private messages with no lead.",
      "Postmortems that end with 'be more careful' instead of a new check."
    ],
    triggerPhrases: [
      "dashboard showed wrong numbers to the ceo",
      "how do we handle data incidents",
      "who should we tell when data is wrong",
      "data outage process",
      "postmortem for a data issue",
      "severity levels for data problems"
    ],
    companionTerms: ["root-cause-lineage-triage", "dataset-sla-vs-slo-error-budget", "data-stewardship-ownership"],
    relatedTerms: ["impact-analysis-blast-radius", "circuit-breaker-data-pipeline", "golden-dataset-certification"],
    promptRule: "Classify data incidents by consumer impact into SEV levels with a named lead, response targets, dashboard banners and a blameless postmortem.",
    promptAvoid: "silent fixes, severity by technical difficulty, or postmortems with no new check.",
    demoConfig: {
      archetype: "tree-hierarchy-split",
      caption: "Switch between a severity runbook and the same incident handled ad hoc. Response targets shown are example values to adapt, not a standard.",
      modes: [
        {
          id: "runbook",
          label: "With a runbook",
          root: {
            label: "Data incident triage",
            value: "classify by consumer impact",
            children: [
              {
                label: "SEV1",
                value: "Wrong or missing data reached execs, regulators, customers or automated decisions",
                badge: "page now",
                children: [
                  { label: "Acknowledge", value: "15 min (example target)" },
                  { label: "Roles", value: "Incident lead + comms owner" },
                  { label: "Comms", value: "Banner on affected dashboards, updates every hour" }
                ]
              },
              {
                label: "SEV2",
                value: "Tier-1 dataset late or degraded, internal impact only",
                badge: "business hours",
                children: [
                  { label: "Acknowledge", value: "1 h (example target)" },
                  { label: "Roles", value: "On-call data engineer" },
                  { label: "Comms", value: "Banner + status channel post" }
                ]
              },
              {
                label: "SEV3",
                value: "Contained defect with a workaround",
                badge: "ticket",
                children: [
                  { label: "Acknowledge", value: "Next business day" },
                  { label: "Roles", value: "Owning team" },
                  { label: "Comms", value: "Ticket + changelog entry" }
                ]
              }
            ]
          },
          reconciliationNote: "Every incident lands in exactly one level, with a lead, a clock and a comms path; the postmortem adds a check."
        },
        {
          id: "ad-hoc",
          label: "Ad hoc",
          root: {
            label: "Wrong revenue on the exec dashboard",
            value: "no runbook",
            children: [
              { label: "Detection", value: "The CFO asks about it in a meeting", badge: "late" },
              { label: "Response", value: "Three engineers debug in separate private threads", badge: "duplicated" },
              { label: "Comms", value: "Nothing posted until fixed; the number is copied into a board draft", badge: "risk" },
              { label: "Follow-up", value: "No postmortem; the same failure recurs next quarter", badge: "repeat" }
            ]
          },
          reconciliationNote: "Without levels or owners, detection depends on a senior consumer noticing and the wrong number spreads before anyone says so."
        }
      ]
    }
  },
  {
    slug: "ai-context-data-classification",
    term: "AI data labels",
    aka: ["ai eligibility tag", "rag indexing policy", "llm data classification", "training corpus eligibility"],
    domain: "data-governance-contracts-quality",
    short: "Tag which tables and documents may enter prompts, vector indexes or fine-tuning, and which may not.",
    definition: "AI-eligibility classification adds a dedicated label to each table, column and document collection stating where it may flow in AI systems: into prompts at query time, into a vector index, into fine-tuning or evaluation corpora, or nowhere. It is separate from ordinary sensitivity tags because the risks differ, since anything indexed for retrieval can surface to any user of the assistant and anything used for training is hard to remove later. Indexing jobs, retrieval tools and training pipelines then read the label and refuse ineligible assets, instead of relying on whoever wires up a connector to remember the policy.",
    voiceLineage: {
      primaryVoice: "Joe Reis · AI & Catalog Governance",
      voiceId: "joe-reis",
      traditionNote: "Extends lifecycle governance to AI consumers, treating retrieval indexes and training corpora as new serving layers that need their own access rules."
    },
    typicalValues: [
      "A short ladder of levels, for example open (public docs), internal retrieval (indexed with ACL filtering), prompt-only (query time, never indexed), restricted (never)",
      "Retrieval indexes enforce source permissions at query time; an index without ACL filtering should hold only content every user may see",
      "Training and fine-tuning require the strictest level plus consent or another legal basis for any personal data"
    ],
    implementationNotes: [
      "Add an `ai_eligibility` attribute to the catalog for tables, columns and document collections, defaulting to restricted.",
      "Make indexing and training jobs read the attribute and fail closed on missing or restricted values.",
      "Carry source ACLs into the vector index as metadata and filter retrieval by the requesting user's permissions.",
      "Scan free-text columns and documents for personal data before granting any level above prompt-only.",
      "Log which assets each index and training run consumed so a reclassification can trigger removal or retraining."
    ],
    antiPatterns: [
      "Indexing an entire shared drive into one vector store that every employee's assistant can query.",
      "Reusing the generic 'internal' sensitivity tag to decide AI use.",
      "Fine-tuning on support transcripts or call recordings that contain customer personal data.",
      "Classifying tables but not documents or free-text columns, where most sensitive content lives."
    ],
    triggerPhrases: [
      "what data can we put in the rag index",
      "can the chatbot see hr documents",
      "which tables can the ai agent use",
      "index our wiki for the assistant",
      "training data policy for llms",
      "keep sensitive docs out of the vector store"
    ],
    companionTerms: ["ai-data-access-governance", "pii-classification-tagging", "consent-purpose-limitation-tag"],
    relatedTerms: ["rag-chunking-hybrid-search", "prompt-injection-boundaries", "lethal-trifecta-exfiltration", "column-level-security-cls", "data-catalog-vs-governance"],
    promptRule: "Label every asset with an explicit AI-eligibility level and make indexing, retrieval and training jobs fail closed on it.",
    promptAvoid: "indexing whole drives, or reusing generic sensitivity tags to decide AI use.",
    demoConfig: {
      archetype: "schema-contract-validator",
      caption: "Proposed AI uses checked against each asset's eligibility entry. Public help articles and a certified metric view pass; ticket bodies, call transcripts and an unfiltered HR index are refused.",
      baselineSchema: [
        { field: "asset", type: "STRING", required: true },
        { field: "ai_eligibility", type: "ENUM", required: true, constraint: "open | internal_retrieval | prompt_only | restricted (default)" },
        { field: "contains_personal_data", type: "BOOLEAN", required: true },
        { field: "acl_enforced_at_retrieval", type: "BOOLEAN", required: true },
        { field: "training_allowed", type: "BOOLEAN", required: true, constraint: "default false" }
      ],
      mutations: [
        {
          id: "help-center",
          label: "Index public help-center articles",
          diffSummary: "help_center.articles: open, to vector index",
          severity: "compatible",
          failingChecks: [],
          downstreamImpact: "Allowed: public content, no personal data."
        },
        {
          id: "metric-view",
          label: "Text-to-SQL agent on certified revenue metric view",
          diffSummary: "metrics.revenue_daily: prompt_only, to agent query tool",
          severity: "compatible",
          failingChecks: [],
          downstreamImpact: "Allowed at query time; results are aggregates and never indexed."
        },
        {
          id: "ticket-bodies",
          label: "Index support_tickets.body",
          diffSummary: "support_tickets.body: restricted, to vector index",
          severity: "breaking",
          failingChecks: ["contains_personal_data = true", "ai_eligibility = restricted"],
          downstreamImpact: "Refused: any assistant user could retrieve other customers' messages."
        },
        {
          id: "call-finetune",
          label: "Fine-tune on sales call transcripts",
          diffSummary: "sales_calls.transcript to fine-tuning corpus",
          severity: "breaking",
          failingChecks: ["training_allowed = false", "No recorded consent for AI training"],
          downstreamImpact: "Refused: personal data would be baked into model weights."
        },
        {
          id: "hr-drive",
          label: "Index the HR shared drive without ACL filtering",
          diffSummary: "hr_drive/*: internal_retrieval, acl_enforced_at_retrieval = false",
          severity: "breaking",
          failingChecks: ["internal_retrieval requires ACL filtering at query time"],
          downstreamImpact: "Refused: salary and performance documents would reach every employee's assistant."
        }
      ]
    }
  },
  {
    slug: "semantic-glossary-business-term",
    term: "Business glossary",
    aka: ["glossary to metric binding", "governed term definitions", "kpi definition registry"],
    domain: "data-governance-contracts-quality",
    short: "Bind each business term, like 'Active Customer', to one owned metric that people and agents share.",
    definition: "A governed glossary binds each business term, such as Active Customer or Net Revenue, to an owner, a plain-language definition and exactly one executable implementation, usually a metric ID in the semantic layer or a certified model. Without the binding, the glossary is prose that each analyst, dashboard and AI agent reinterprets, so three teams report three active-customer numbers and each is defensible. With it, an agent resolving 'active customers last quarter' looks up the term, retrieves the bound metric and queries it, instead of inventing a definition from column names.",
    voiceLineage: {
      primaryVoice: "Chad Sanderson · AI & Catalog Governance",
      voiceId: "chad-sanderson",
      traditionNote: "Applies the contract idea to meaning itself: a business definition becomes an owned, versioned agreement bound to code rather than a description anyone can reinterpret."
    },
    typicalValues: [
      "Each term carries owner, definition, bound metric or model ID, grain, filters and certification status",
      "One term, one implementation: variants get their own names (Active Customer 30d vs 90d) rather than silent forks",
      "Expose the glossary to AI agents through the semantic layer or a lookup tool so they resolve terms before writing SQL"
    ],
    implementationNotes: [
      "Start with the 20–30 terms that appear in executive and board reporting, and name a business owner for each.",
      "Bind each term to a metric in the semantic layer or a certified model, and store the binding in version control.",
      "Require a glossary change, reviewed by the owner, for any change to a bound metric's logic.",
      "Link dashboards and agent tools to glossary terms so a definition change shows its blast radius.",
      "Flag ad hoc SQL or dashboards that compute a glossary term without using its bound metric."
    ],
    antiPatterns: [
      "A glossary page of definitions with no link to the SQL that actually computes them.",
      "Letting each dashboard define 'active' with its own date window and filters.",
      "Letting an AI agent infer business definitions from column names instead of looking up the term.",
      "Changing a bound metric's logic without updating the glossary or notifying its owner."
    ],
    triggerPhrases: [
      "everyone has a different number for active customers",
      "what does net revenue mean here",
      "define our kpis once",
      "ai agent used the wrong definition",
      "single source of truth for metrics",
      "business glossary"
    ],
    companionTerms: ["metric-registry", "semantic-layer", "data-stewardship-ownership"],
    relatedTerms: ["metric-drift-bi-sprawl", "metric-certification-tiers", "schema-linking-text-to-sql", "data-catalog-vs-governance"],
    promptRule: "Resolve business terms through the governed glossary to their single bound metric before writing any SQL or answer.",
    promptAvoid: "definitions inferred from column names, or per-dashboard variants of the same term.",
    demoConfig: {
      archetype: "tree-hierarchy-split",
      caption: "The same question, 'how many active customers?', with and without a glossary binding. Unbound, three tools give three defensible answers; bound, every consumer resolves to one metric.",
      modes: [
        {
          id: "bound",
          label: "Bound glossary term",
          root: {
            label: "Active Customer",
            value: "owner: Growth · certified",
            children: [
              { label: "Definition", value: "At least one completed paid order in the trailing 90 days" },
              { label: "Bound metric", value: "metrics.active_customers_90d", badge: "single source" },
              {
                label: "Consumers",
                value: "all resolve to the bound metric",
                children: [
                  { label: "Exec dashboard", value: "metrics.active_customers_90d" },
                  { label: "Finance model", value: "metrics.active_customers_90d" },
                  { label: "AI analytics agent", value: "glossary lookup leads to metrics.active_customers_90d" }
                ]
              }
            ]
          },
          reconciliationNote: "One owner, one implementation; variants such as a 30-day window must be added as separately named terms."
        },
        {
          id: "unbound",
          label: "Unbound (prose only)",
          root: {
            label: "Active Customer",
            value: "wiki definition, no binding",
            children: [
              { label: "Exec dashboard", value: "logged in within 30 days", badge: "definition A" },
              { label: "Finance model", value: "has a paying subscription", badge: "definition B" },
              { label: "AI analytics agent", value: "any order ever, inferred from column names", badge: "definition C" }
            ]
          },
          reconciliationNote: "Three definitions, three numbers; none is wrong by its own logic, so the disagreement surfaces in the board meeting."
        }
      ]
    }
  },
  {
    slug: "shadow-it-spreadsheet-sprawl",
    term: "Shadow spreadsheet & ungoverned export control",
    aka: ["shadow it", "spreadsheet sprawl", "ungoverned csv exports", "excel pipelines"],
    domain: "data-governance-contracts-quality",
    short: "Find and replace manual CSV and spreadsheet pipelines that bypass lineage, masking and refresh.",
    definition: "Shadow spreadsheets are manual pipelines: someone exports a query to CSV, reshapes it in a sheet, adds hand-typed adjustments and emails the result, which then feeds decisions or is even re-uploaded as a source. They bypass lineage, masking, access control and refresh contracts, so personal data leaves governed systems and numbers silently freeze at the export date. Control means detecting large exports and sheet-backed sources from audit logs, then replacing the recurring ones with governed paths such as connected sheets on certified models or an owned, tested input table.",
    voiceLineage: {
      primaryVoice: "Joe Reis · AI & Catalog Governance",
      voiceId: "joe-reis",
      traditionNote: "Recognizes that the data lifecycle continues past the warehouse into the tools people actually use, and that governance has to follow data there."
    },
    typicalValues: [
      "Signals: recurring large downloads in BI and warehouse audit logs, uploaded files used as sources, sheets referenced in decks and board packs",
      "Prioritize exports containing PII-tagged columns and sheets feeding finance or external reporting first",
      "Replace before restricting: give each recurring workflow a governed equivalent before limiting exports"
    ],
    implementationNotes: [
      "Mine BI and warehouse audit logs for repeated large exports by user, query and destination.",
      "Interview the owners of the top recurring exports to learn what the spreadsheet adds (adjustments, mappings, forecasts).",
      "Move manual adjustments and mappings into owned input tables or seeds with tests and change history.",
      "Offer connected sheets or BI extracts on certified models with masking applied, refreshed on a schedule.",
      "Restrict bulk export of PII-tagged columns once governed alternatives exist, and alert on exceptions."
    ],
    antiPatterns: [
      "Banning exports outright, which pushes people to screenshots and copy-paste.",
      "Uploading `forecast_final_v7.xlsx` as a warehouse source with no owner, tests or refresh.",
      "Leaving hand adjustments in a spreadsheet, so the warehouse and the board deck never agree.",
      "Ignoring customer lists that leave the warehouse in emailed attachments."
    ],
    triggerPhrases: [
      "finance runs everything in excel",
      "people keep exporting csvs",
      "the real numbers are in a spreadsheet",
      "someone emailed a customer list",
      "manual reporting process",
      "replace our spreadsheet pipeline"
    ],
    companionTerms: ["audit-trail-access-logging", "self-serve-analytics-guardrails", "dbt-seeds-vs-source-tables"],
    relatedTerms: ["column-level-lineage", "bi-extract-vs-live-query", "metric-drift-bi-sprawl", "pii-classification-tagging"],
    promptRule: "Detect recurring manual exports from audit logs and replace them with governed, refreshed, masked paths before restricting exports.",
    promptAvoid: "export bans without alternatives, or spreadsheets uploaded as untested sources.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "A forecast that travels by CSV and email versus a connected sheet on the certified model. When the source is restated, the shadow path freezes and leaks; the governed path refreshes.",
      nodes: [
        { id: "mart", label: "fct_revenue (certified)", layer: "Warehouse" },
        { id: "export", label: "Manual CSV export", layer: "Shadow path" },
        { id: "sheet", label: "Sheet: Q3 forecast v7 FINAL", layer: "Shadow path" },
        { id: "email", label: "Emailed xlsx with customer names", layer: "Shadow path" },
        { id: "connected", label: "Connected sheet (masked, scheduled refresh)", layer: "Governed path" },
        { id: "deck", label: "Board deck", layer: "Consumers" }
      ],
      edges: [
        { from: "mart", to: "export" },
        { from: "export", to: "sheet" },
        { from: "sheet", to: "email" },
        { from: "sheet", to: "deck" },
        { from: "mart", to: "connected" },
        { from: "connected", to: "deck" }
      ],
      scenarios: [
        {
          id: "shadow",
          label: "Shadow path",
          nodeStates: { mart: "healthy", export: "degraded", sheet: "degraded", email: "failed", connected: "skipped", deck: "degraded" },
          summaryMetric: { label: "Governed controls bypassed", value: "lineage, masking, refresh" },
          explanation: "Customer names leave the warehouse by email and the deck depends on a sheet nobody can trace."
        },
        {
          id: "restated",
          label: "Source restated upstream",
          nodeStates: { mart: "healthy", export: "skipped", sheet: "failed", email: "failed", connected: "skipped", deck: "failed" },
          summaryMetric: { label: "Deck numbers", value: "frozen at export date" },
          explanation: "The warehouse corrected Q3, but the sheet still holds the old export, so the board sees superseded numbers."
        },
        {
          id: "governed",
          label: "Governed replacement",
          nodeStates: { mart: "healthy", export: "skipped", sheet: "skipped", email: "skipped", connected: "healthy", deck: "healthy" },
          summaryMetric: { label: "Deck numbers", value: "refreshed from the certified model" },
          explanation: "The connected sheet keeps lineage and masking and refreshes on schedule; the manual export is retired."
        }
      ]
    }
  },
  {
    slug: "data-deprecation-sunset-protocol",
    term: "Dataset deprecation",
    aka: ["graceful table deprecation", "sunset protocol", "table sunset", "deprecation notice", "dataset retirement", "legacy table retirement", "consumer discovery before drop", "brownout before drop"],
    domain: "data-governance-contracts-quality",
    short: "Retire tables in stages: find consumers in query logs, announce a date, diff the replacement, brown out, then drop.",
    definition: "A deprecation protocol retires a dataset through announced, observable stages instead of a surprise drop. List every real consumer from query and access logs (dashboards, notebooks, extracts, service accounts, agents), because lineage alone misses some of them, then mark the table deprecated with a removal date and a replacement and notify owners. Run the old and new tables in parallel and diff them while consumers migrate, then revoke access briefly in a brownout to flush out anyone still unlisted. Drop only after an agreed period with zero reads, and keep a recoverable snapshot for a fixed time.",
    voiceLineage: {
      primaryVoice: "Chad Sanderson · AI & Catalog Governance",
      voiceId: "chad-sanderson",
      traditionNote: "Treats retiring a dataset as a change to a contract with its consumers, which needs notice, a migration path and evidence that nobody is left behind."
    },
    typicalValues: ["Consumer discovery: access history (for example Snowflake ACCESS_HISTORY or BigQuery INFORMATION_SCHEMA.JOBS) over at least one full business cycle", "Deprecation window: commonly 30–90 days, with dated reminders and a migration guide", "Parallel run: diff old and new daily until mismatches are zero or explained", "Brownout: one or more, each lasting a few hours to a day, before the drop"],
    implementationNotes: ["Query access history for every principal that read the table, including service accounts, notebooks and BI extracts.", "Set `deprecation_date` on the dbt model (dbt warns downstream projects that reference it), mark the catalog entry, and send each owner the date, the replacement and a migration example.", "Build the replacement alongside and compare row counts and key-level column values every day of the parallel run.", "Schedule an announced brownout (revoke SELECT or rename the table), watch for errors and tickets, then restore access.", "Drop only after reads reach zero, keep a clone or snapshot for a fixed restore window, and record the retirement in the changelog."],
    antiPatterns: ["Dropping a table because nobody remembers using it, or on the day its replacement ships.", "Checking consumers in dbt lineage only, which misses BI extracts, notebooks, spreadsheets and service accounts.", "Announcing deprecation in chat with no date or replacement, then leaving the table running so new work keeps building on it.", "Replacing the table with a view of a different grain under the same name, silently changing results.", "Dropping without a recoverable snapshot, so a hidden month-end dependency becomes a restore project."],
    triggerPhrases: ["can we delete this table", "clean up unused tables", "who still uses this table", "retire old models", "warehouse is full of old tables", "deprecate a legacy table", "migrate everyone to the new table", "how to deprecate a dataset safely"],
    companionTerms: ["model-versioning-deprecation-window", "audit-trail-access-logging", "impact-analysis-blast-radius"],
    relatedTerms: ["expand-and-contract-migration", "exposure-downstream-tracking", "zero-copy-cloning", "column-level-lineage"],
    promptRule: "Find consumers in access logs, announce a removal date and replacement, diff old against new in parallel, run a brownout, and drop only after an agreed period of zero reads, keeping a recovery snapshot.",
    promptAvoid: "same-day drops, drops based on memory or lineage alone, or drops without a snapshot.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "Retiring legacy_orders. A drop without discovery breaks a listed dashboard and an unlisted month-end extract; the brownout surfaces the hidden consumer before anything is deleted.",
      nodes: [
        { id: "scan", label: "1. Access-log consumer scan", layer: "Discover" },
        { id: "notify", label: "2. Mark deprecated + notify owners", layer: "Announce" },
        { id: "brownout", label: "3. Brownout: revoke for a day", layer: "Verify" },
        { id: "drop", label: "4. Drop, keep a recovery clone", layer: "Retire" },
        { id: "known", label: "Ops dashboard (listed consumer)", layer: "Consumers" },
        { id: "hidden", label: "Month-end finance extract (unlisted)", layer: "Consumers" }
      ],
      edges: [
        { from: "scan", to: "notify" },
        { from: "notify", to: "brownout" },
        { from: "brownout", to: "drop" },
        { from: "scan", to: "known" },
        { from: "brownout", to: "hidden" }
      ],
      scenarios: [
        {
          id: "blind-drop",
          label: "Drop without discovery",
          nodeStates: { scan: "skipped", notify: "skipped", brownout: "skipped", drop: "healthy", known: "failed", hidden: "failed" },
          summaryMetric: { label: "Consumers broken", value: "2, found at month-end" },
          explanation: "The table looked unused, but a dashboard and a finance extract still read it; the first sign was a failed close."
        },
        {
          id: "brownout-catch",
          label: "Brownout surfaces a hidden consumer",
          nodeStates: { scan: "healthy", notify: "healthy", brownout: "degraded", drop: "skipped", known: "healthy", hidden: "degraded" },
          summaryMetric: { label: "Hidden consumers found", value: "1 (service account)" },
          explanation: "The scan missed a quarterly service account, and the one-day revoke made it fail loudly while the table still existed."
        },
        {
          id: "complete",
          label: "Protocol complete",
          nodeStates: { scan: "healthy", notify: "healthy", brownout: "healthy", drop: "healthy", known: "healthy", hidden: "healthy" },
          summaryMetric: { label: "Reads at drop time", value: "0" },
          explanation: "Every consumer moved to the replacement before the drop, and a clone remains for the recovery period."
        }
      ]
    }
  },
  {
    slug: "audit-reproducibility-snapshot",
    term: "Reproducibility manifest",
    aka: ["reproducible reporting", "audit snapshot", "report run manifest", "point-in-time report reproduction"],
    domain: "data-governance-contracts-quality",
    short: "Pin snapshot IDs, code commit and parameters so any reported number can be rebuilt years later.",
    definition: "An audit reproducibility snapshot records everything needed to regenerate a reported number exactly: the snapshot or version ID of every input table, the commit SHA of the transformation code, the parameter values (FX rates, fiscal calendar version, model versions) and the run time. Re-running today's code on today's tables cannot reproduce last year's board figure, because late data, restatements, slowly changing dimensions and code have all moved since. Default time travel retention runs from days to weeks, so the referenced snapshots must be pinned or copied for the full period the regulation or audit requires.",
    voiceLineage: {
      primaryVoice: "Joe Reis · AI & Catalog Governance",
      voiceId: "joe-reis",
      traditionNote: "Applies the lifecycle undercurrents of DataOps and governance to published numbers, treating each one as a reproducible build with pinned inputs."
    },
    typicalValues: [
      "Manifest per published figure: input snapshot IDs, code SHA, parameter hash, environment, run timestamp, output checksum",
      "Pin snapshots with table-format tags (Iceberg tags with a retention period) or materialize an immutable copy, since default time travel expires",
      "Retention follows the obligation, often several years for financial reporting records"
    ],
    implementationNotes: [
      "Have the reporting job write a manifest row with input snapshot IDs, the git SHA, parameter values and an output checksum.",
      "Tag the referenced snapshots (or clone the inputs) with a retention that matches the audit obligation.",
      "Version parameter tables such as FX rates and fiscal calendars instead of overwriting them.",
      "Build a reproduce command that checks out the SHA, reads the pinned snapshots and compares the output checksum.",
      "Test reproduction on an old report each quarter, not for the first time during an audit."
    ],
    antiPatterns: [
      "Relying on time travel to reproduce numbers older than its retention window.",
      "Keeping only the final figure in a PDF, with no record of the inputs or code that produced it.",
      "Reading FX rates or the fiscal calendar live at run time, so a re-run uses today's values.",
      "Running reports from untagged branches or local notebooks with no commit to point to."
    ],
    triggerPhrases: [
      "auditors want last year's numbers reproduced",
      "why did the q3 number change",
      "reproduce a report from two years ago",
      "regulatory reporting audit trail",
      "freeze the numbers we sent to the board",
      "prove how this figure was calculated"
    ],
    companionTerms: ["time-travel-snapshots", "restatement-vs-immutable-ledger", "audit-trail-access-logging"],
    relatedTerms: ["bi-temporal-modeling", "vacuum-snapshot-expiration", "golden-dataset-certification", "dbt-snapshot-check-vs-timestamp"],
    promptRule: "Write a run manifest (input snapshot IDs, code SHA, parameters, checksum) for every published figure and pin those snapshots for the audit retention period.",
    promptAvoid: "relying on default time travel or re-running current code on current tables to reproduce past figures.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "Reproducing an old board revenue figure. Re-running on today's tables drifts, time travel has expired, and only the pinned manifest rebuilds the number exactly.",
      nodes: [
        { id: "inputs", label: "Input tables @ snapshot IDs", layer: "Inputs" },
        { id: "code", label: "dbt project @ commit SHA", layer: "Inputs" },
        { id: "params", label: "Parameters: FX table v12, fiscal calendar v3", layer: "Inputs" },
        { id: "run", label: "Report run", layer: "Compute" },
        { id: "manifest", label: "Run manifest + output checksum", layer: "Evidence" },
        { id: "figure", label: "Q3 board revenue figure", layer: "Output" }
      ],
      edges: [
        { from: "inputs", to: "run" },
        { from: "code", to: "run" },
        { from: "params", to: "run" },
        { from: "run", to: "manifest" },
        { from: "run", to: "figure" }
      ],
      scenarios: [
        {
          id: "rerun-today",
          label: "Re-run on today's tables",
          nodeStates: { inputs: "degraded", code: "degraded", params: "degraded", run: "healthy", manifest: "skipped", figure: "failed" },
          summaryMetric: { label: "Matches the reported figure", value: "no: restatements and code changes" },
          explanation: "Late data, restatements, a newer FX table and refactored models all changed the result, and nothing records what the original run used."
        },
        {
          id: "time-travel",
          label: "Time travel only",
          nodeStates: { inputs: "failed", code: "healthy", params: "healthy", run: "failed", manifest: "skipped", figure: "failed" },
          summaryMetric: { label: "Matches the reported figure", value: "cannot run: snapshots expired" },
          explanation: "The code and parameters were versioned, but the input snapshots aged out of the default retention window."
        },
        {
          id: "pinned",
          label: "Pinned manifest",
          nodeStates: { inputs: "healthy", code: "healthy", params: "healthy", run: "healthy", manifest: "healthy", figure: "healthy" },
          summaryMetric: { label: "Matches the reported figure", value: "yes: checksum match" },
          explanation: "Tagged snapshots, the commit SHA and versioned parameters rebuild the figure exactly, and the checksum proves it."
        }
      ]
    }
  },
  {
    slug: "data-minimization",
    term: "Data minimization",
    aka: [
      "PII minimization",
      "collect only necessary data",
      "minimum necessary data",
      "GDPR Article 5(1)(c)"
    ],
    domain: "data-governance-contracts-quality",
    short: "Collect only the personal data a stated purpose needs, at the least detail that still works.",
    definition: "Data minimization means deciding, before collection, whether each personal field is needed for a stated purpose. Fields that fail the test are dropped or never requested, and fields that pass are stored at the coarsest detail that still works. Without it, forms and event payloads gather birth dates, phone numbers and locations that no feature reads, and every one must still be secured, exported and erased. For each field, ask what breaks if it is missing, then ask whether a flag, range or region would do the same job.",
    voiceLineage: {
      primaryVoice: "Joe Reis · Privacy & Compliance",
      voiceId: "joe-reis",
      traditionNote: "Data engineering treats privacy as a design choice made at the source, because a field that was never collected needs no masking, retention rule or deletion job later."
    },
    typicalValues: [
      "Age gate: store an over-18 result instead of a full birth date, unless a law requires the date.",
      "Regional reporting: store a country or region code instead of GPS coordinates or a street address.",
      "GDPR Article 5(1)(c) limits personal data to what is adequate, relevant and necessary for the stated purposes."
    ],
    implementationNotes: [
      "List every personal field in the form, API or event, and write one specific purpose next to each.",
      "For each field, name the feature, report or legal duty that fails without it. Remove the field if there is none.",
      "For each field that stays, test a coarser form: a flag, an age range, a region or a truncated value.",
      "Ask for a field at the step that needs it, such as a delivery address at checkout instead of at signup.",
      "Reject undeclared fields at the API boundary, and require a purpose in review before a new personal field is added."
    ],
    antiPatterns: [
      "Adding phone, gender or birth date to a signup form because they are common, which creates personal data no feature uses.",
      "Hiding a field in the UI while the API still accepts and stores it, so collection continues unnoticed.",
      "Logging whole request bodies, which copies personal fields into log storage that the schema review never covered.",
      "Writing a purpose such as 'analytics' or 'future use', which is too vague to rule any field out.",
      "Storing an exact value and coarsening it only in dashboards, so the detailed data is still exposed in a breach."
    ],
    triggerPhrases: [
      "what personal data should we collect at signup",
      "do we really need date of birth",
      "are we collecting too much user data",
      "store age or birth date",
      "gdpr only collect necessary data",
      "remove unused pii fields from form"
    ],
    companionTerms: ["consent-purpose-limitation-tag", "data-retention-lifecycle", "pii-classification-tagging"],
    relatedTerms: [
      "pseudonymization-vs-anonymization",
      "re-identification-quasi-identifier",
      "right-to-erasure-gdpr",
      "event-tracking-plan-governance"
    ],
    promptRule: "Write a specific purpose for every personal field before adding it. Drop fields without one, and store the coarsest form that works, such as an over-18 flag instead of a birth date.",
    promptAvoid: "collecting personal fields in case they are useful later, or storing exact values where a flag or range is enough.",
    demoConfig: {
      archetype: "schema-contract-validator",
      caption: "This signup form already has what its purposes need. Each change adds or reshapes a personal field. The check asks which purpose needs it and whether less detail would do.",
      baselineSchema: [
        {
          field: "email",
          type: "STRING",
          required: true,
          constraint: "Purpose: sign in and account messages"
        },
        {
          field: "country_code",
          type: "STRING",
          required: true,
          constraint: "Purpose: show the right currency and terms"
        },
        {
          field: "is_over_18",
          type: "BOOLEAN",
          required: true,
          constraint: "Purpose: age gate; must be true to sign up"
        }
      ],
      mutations: [
        {
          id: "just-in-case",
          label: "Add birth date and phone, just in case",
          diffSummary: "+ birth_date DATE required, + phone STRING optional, no purpose given",
          severity: "breaking",
          failingChecks: ["birth_date: the age gate only needs is_over_18", "phone: no stated purpose"],
          downstreamImpact: "Two more personal fields to secure, export and erase, and no feature reads either one."
        },
        {
          id: "too-precise",
          label: "Add postal code for a regional report",
          diffSummary: "+ postal_code STRING required, purpose: count signups by region",
          severity: "warning",
          failingChecks: ["postal_code: a region code is enough for this report"],
          downstreamImpact: "The purpose is real but the field is too detailed. Postal code also makes people easier to single out when joined with other data."
        },
        {
          id: "coarser-region",
          label: "Add region code instead",
          diffSummary: "+ region_code STRING optional, purpose: count signups by region",
          severity: "compatible",
          failingChecks: [],
          downstreamImpact: "The report works, with signups that skip the field counted as unknown, and no postal code is ever stored."
        },
        {
          id: "derive-and-discard",
          label: "Ask for birth date, store only the answer",
          diffSummary: "birth_date is read from the request, is_over_18 is stored, birth_date is discarded and kept out of logs",
          severity: "compatible",
          failingChecks: [],
          downstreamImpact: "Use this when a rule makes you ask for the date itself. Only the answer is stored, and the schema does not change."
        }
      ]
    }
  },
  {
    slug: "data-profiling",
    term: "Data profiling",
    aka: [
      "source data profiling",
      "column profiling",
      "source system analysis",
      "check data before modeling"
    ],
    domain: "data-governance-contracts-quality",
    short: "Query a new source's real keys, nulls, placeholders and ranges before you model it.",
    definition: "Data profiling means querying an unfamiliar source to learn what its rows really contain before building on it. It establishes the grain, the columns that identify a row, which columns are truly filled in, and which values are placeholders. Documentation and column types often disagree with the data: an order_id can repeat, and a NOT NULL email can hold 'n/a'. Trust a key or null assumption only after a query on the full table supports it, then keep that query as a test.",
    voiceLineage: {
      primaryVoice: "Joe Reis · Data Quality",
      voiceId: "joe-reis",
      traditionNote: "Data engineering treats source systems as something to investigate first, since a model built on an assumed grain passes its errors to every table downstream."
    },
    typicalValues: [
      "COUNT(DISTINCT id) = COUNT(*) means id is unique and has no NULLs in the rows loaded so far.",
      "Common placeholders: empty string, 'N/A', 'unknown', 0, -1, 1900-01-01, 1970-01-01, 9999-12-31.",
      "Run key and null checks on the full table. A sample can miss rare duplicates."
    ],
    implementationNotes: [
      "Write down what the documentation claims: the grain, the key, the required columns and the allowed values.",
      "Compare COUNT(*) with COUNT(DISTINCT key). If they differ, check for NULL keys first, then group by the key, read any duplicated rows, and test a wider key.",
      "For each column you will use, get the null count, distinct count, minimum, maximum and most frequent values.",
      "Measure how many foreign key values match the table they should join to.",
      "Record the confirmed grain and every contradiction, ask the source owner about each one, and turn the confirmed rules into tests."
    ],
    antiPatterns: [
      "Assuming a column named id is unique, so the first join on it duplicates rows and inflates totals.",
      "Reading LIMIT 10 and calling the source understood, which misses rare duplicates, old formats and outliers.",
      "Counting only NULLs, so 'n/a', empty strings and 1900-01-01 pass as real values.",
      "Adding SELECT DISTINCT to hide duplicates before finding their cause, which can drop valid rows or hide a wrong grain.",
      "Treating a key that is unique today as guaranteed, so a later load breaks the model with no test to catch it."
    ],
    triggerPhrases: [
      "how do i explore a new data source",
      "what is the primary key of this table",
      "documentation doesn't match the data",
      "check for duplicates before modeling",
      "find placeholder values in a column",
      "what is the grain of this source table",
      "profile a table in sql"
    ],
    companionTerms: ["table-grain", "unique-not-null-tests", "distribution-anomaly-monitor"],
    relatedTerms: [
      "data-quality-dimensions",
      "schema-inference-drift-trap",
      "surrogate-vs-natural-key",
      "staging-intermediate-marts"
    ],
    promptRule: "Before modeling a new source, query its row count, distinct keys, nulls, placeholders, minimums and maximums. State the grain and key the data supports, and list where it contradicts the docs.",
    promptAvoid: "inferring grain, keys or nullability from column names, documentation or a LIMIT 10 preview.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "The docs say one row per order and an email on every row. The profile finds 5 orders in 6 rows, 2 placeholder emails, a 1900 date and a negative amount.",
      leftTable: {
        name: "raw_orders",
        columns: ["order_id", "line_no", "email", "order_date", "amount"],
        rows: [
          [1001, 1, "ana@example.com", "2026-03-02", 40],
          [1001, 2, "ana@example.com", "2026-03-02", 15],
          [1002, 1, "n/a", "2026-03-03", 25],
          [1003, 1, "ben@example.com", "1900-01-01", 60],
          [1004, 1, "n/a", "2026-03-04", -25],
          [1005, 1, "cy@example.com", "2026-03-05", 30]
        ]
      },
      modes: [
        {
          id: "trust-docs",
          label: "Trust the docs",
          sqlSnippet: "-- Docs: one row per order, email always present\nSELECT COUNT(*) AS orders,\n       COUNT(*) - COUNT(email) AS missing_emails\nFROM raw_orders;",
          outputColumns: ["orders", "missing_emails"],
          outputRows: [
            [6, 0]
          ],
          status: "error",
          metricReadout: {
            label: "Orders reported",
            value: "6",
            delta: "The real count is 5"
          },
          highlightRows: [0]
        },
        {
          id: "profile-columns",
          label: "Profile the columns",
          sqlSnippet: "SELECT COUNT(*) AS row_count,\n       COUNT(DISTINCT order_id) AS distinct_orders,\n       COUNT(CASE WHEN email = 'n/a' THEN 1 END) AS placeholder_emails,\n       MIN(order_date) AS min_date,\n       MIN(amount) AS min_amount\nFROM raw_orders;",
          outputColumns: ["row_count", "distinct_orders", "placeholder_emails", "min_date", "min_amount"],
          outputRows: [
            [6, 5, 2, "1900-01-01", -25]
          ],
          status: "warn",
          metricReadout: {
            label: "Contradictions to resolve",
            value: "4",
            delta: "Key, email, date, amount"
          },
          highlightRows: [0]
        },
        {
          id: "confirm-key",
          label: "Confirm the real key",
          sqlSnippet: "SELECT order_id, line_no, COUNT(*) AS row_count\nFROM raw_orders\nGROUP BY order_id, line_no\nHAVING COUNT(*) > 1;",
          outputColumns: ["order_id", "line_no", "row_count"],
          outputRows: [],
          status: "ok",
          metricReadout: {
            label: "Key that holds",
            value: "(order_id, line_no)",
            delta: "0 duplicates in 6 rows"
          }
        }
      ]
    }
  },
  {
    slug: "anomaly-detection",
    term: "Anomaly detection",
    aka: ["outlier detection", "anomaly monitoring", "abnormal behavior detection", "anomaly alerting"],
    domain: "data-governance-contracts-quality",
    short: "Anomaly detection automatically flags values or patterns that differ from what is expected.",
    definition: "Anomaly detection compares observations with a baseline that describes normal behavior and flags unusual departures. A single baseline can flag healthy activity in one group while missing a problem in another. Use a fixed limit for a known constraint or learn an expected range from comparable observations. Test the threshold against past incidents and the number of alerts the team can investigate.",
    voiceLineage: {
      primaryVoice: "Joe Reis · Anomaly detection",
      voiceId: "joe-reis",
      traditionNote: "Data engineering treats monitoring as an operational responsibility that connects unusual data to a decision someone can make."
    },
    typicalValues: [
      "Use a fixed limit when a documented rule defines an unacceptable value.",
      "Use separate baselines for groups with different normal behavior.",
      "Use a one-sided threshold when only a rise or only a fall requires action.",
      "Set an alert budget from the team's review capacity and track missed incidents alongside false alarms."
    ],
    implementationNotes: [
      "Choose a metric and describe the failure that an alert should uncover.",
      "Select comparable historical observations and mark known incidents that should stay out of the baseline.",
      "Choose a fixed limit or an expected range and specify which departures should trigger a flag.",
      "Replay known healthy periods and incidents to count false alarms and missed failures at several thresholds.",
      "Route actionable alerts to an owner and review other flags without interrupting the on-call team."
    ],
    antiPatterns: [
      "Pooling groups with different normal ranges creates false alarms and can hide real failures.",
      "Training on known outages can make repeated failures look ordinary.",
      "Widening thresholds until alerts stop can leave important incidents undetected.",
      "Paging on every unusual value consumes review capacity and makes urgent alerts easier to miss."
    ],
    triggerPhrases: [
      "how to detect anomalies in data",
      "too many false positive alerts",
      "how to choose an anomaly threshold",
      "detect unusual values automatically",
      "monitor different baselines by segment",
      "alerts missed a real data issue"
    ],
    companionTerms: ["data-observability-five-pillars", "volume-anomaly-detection", "precision-recall-threshold"],
    relatedTerms: [
      "distribution-anomaly-monitor",
      "anomaly-detection-time-series",
      "null-rate-spike-detection",
      "data-incident-severity-runbook",
      "root-cause-lineage-triage"
    ],
    promptRule: "Define the failure, choose a baseline from comparable observations and test thresholds against known incidents and healthy periods. Set an alert budget and name the person or team responsible for responding.",
    promptAvoid: "one threshold for unlike groups or paging on every unusual observation",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "Replay two file checks with room to investigate one alert. Historical upper limits for file delay are 2 minutes for orders and 15 for inventory. The only known incident is the second orders file.",
      rowLabels: ["Orders", "Inventory"],
      colLabels: ["First check", "Second check"],
      colorScale: "status",
      modes: [
        {
          id: "shared-limit",
          label: "Alert above 10 minutes for both feeds",
          cells: [
            [
              {
                value: 1,
                display: "1 min",
                detail: "The healthy orders file stays below the shared limit.",
                state: "active"
              },
              {
                value: 7,
                display: "7 min",
                detail: "The shared limit misses the known orders delay.",
                state: "pruned"
              }
            ],
            [
              {
                value: 12,
                display: "12 min",
                detail: "The shared limit flags a healthy inventory file.",
                state: "warn"
              },
              {
                value: 13,
                display: "13 min",
                detail: "The shared limit flags another healthy inventory file.",
                state: "warn"
              }
            ]
          ],
          summaryReadout: {
            label: "Replay result",
            value: "2 false alerts, 1 missed incident"
          }
        },
        {
          id: "feed-limits",
          label: "Use each feed's historical limit",
          cells: [
            [
              {
                value: 1,
                display: "1 min",
                detail: "The orders file arrives within its 2-minute limit.",
                state: "active"
              },
              {
                value: 7,
                display: "7 min",
                detail: "The orders file exceeds its 2-minute limit by 5 minutes. Investigate this delay.",
                state: "warn"
              }
            ],
            [
              {
                value: 12,
                display: "12 min",
                detail: "The inventory file arrives within its 15-minute limit.",
                state: "active"
              },
              {
                value: 13,
                display: "13 min",
                detail: "The inventory file also stays within its 15-minute limit.",
                state: "active"
              }
            ]
          ],
          summaryReadout: {
            label: "Replay result",
            value: "1 true alert, 0 false alerts, 0 missed incidents"
          }
        }
      ]
    }
  },
  {
    slug: "schema-drift",
    term: "Schema drift",
    aka: [
      "schema changes",
      "source schema drift",
      "column drift",
      "schema change detection",
      "unexpected schema evolution"
    ],
    domain: "data-governance-contracts-quality",
    short: "Schema drift happens when incoming data has different fields or types from those a pipeline expects.",
    definition: "Schema drift is a change in the structure of incoming data, such as a renamed column, a missing field or a new data type. A pipeline may stop or silently publish incorrect values if it assumes the old structure still holds. Compare incoming fields with an approved schema and check whether existing readers can still use the data. Allow safe additions and hold incompatible changes for review.",
    voiceLineage: {
      primaryVoice: "Joe Reis · Schema drift",
      voiceId: "joe-reis",
      traditionNote: "Data engineering manages the boundary between producers and consumers by making structural expectations explicit and checking them as data arrives."
    },
    typicalValues: [
      "Treat a missing required field as a breaking change for readers that depend on it.",
      "Allow an extra optional field when existing readers can ignore it safely.",
      "Check type changes against the reader's supported conversions before accepting them.",
      "Treat a rename as a removal and an addition unless an explicit mapping preserves the old name."
    ],
    implementationNotes: [
      "Record the approved field names, data types and required fields for each source.",
      "Compare the incoming schema with that version before publishing a batch.",
      "Classify each difference using the requirements of downstream readers.",
      "Hold incompatible batches and send the source owner the expected and observed fields.",
      "Test the revised mapping against old and new records before approving the change and replaying held data."
    ],
    antiPatterns: [
      "Replacing the approved schema with every incoming schema erases the reference needed to detect unexpected changes.",
      "Checking only column counts misses a rename that leaves the total unchanged.",
      "Filling a missing required amount with zero can silently understate revenue.",
      "Accepting every new field automatically can break readers that reject unknown fields.",
      "Discarding incompatible input prevents a clean replay after the mapping is repaired."
    ],
    triggerPhrases: [
      "source column renamed pipeline broke",
      "how to detect schema drift",
      "upstream data type changed",
      "new columns appearing in incoming files",
      "missing column silently became null",
      "validate incoming schema before loading"
    ],
    companionTerms: ["data-contract", "schema-evolution-compatibility", "breaking-vs-non-breaking-change"],
    relatedTerms: [
      "schema-inference-drift-trap",
      "on-schema-change-behavior",
      "schema-registry-enforcement",
      "circuit-breaker-data-pipeline",
      "semantic-drift-unchanged-schema"
    ],
    promptRule: "Compare incoming fields, types and required status with the approved schema before publishing. Allow changes that existing readers support, and hold incompatible data with a field-level report for the owner.",
    promptAvoid: "silently accepting source changes or filling missing required fields with invented values",
    demoConfig: {
      archetype: "schema-contract-validator",
      caption: "An order report requires amount_cents and ignores extra fields. Compare a direct rename with a transition that keeps the old field until the report can read the new one.",
      baselineSchema: [
        {
          field: "order_id",
          type: "string",
          required: true
        },
        {
          field: "amount_cents",
          type: "integer",
          required: true,
          constraint: "Order total in cents"
        }
      ],
      mutations: [
        {
          id: "rename",
          label: "Rename the amount field immediately",
          diffSummary: "Remove amount_cents and add total_cents as an integer with the same value.",
          severity: "breaking",
          failingChecks: ["Required field amount_cents is missing."],
          downstreamImpact: "The report cannot read the order total by its expected name. Hold the batch before publication."
        },
        {
          id: "dual-write",
          label: "Keep both names during migration",
          diffSummary: "Keep required amount_cents and add optional integer total_cents. Populate both from the same order total.",
          severity: "compatible",
          failingChecks: [],
          downstreamImpact: "The existing report still reads amount_cents. Validate that the two values agree before moving the report to total_cents."
        },
        {
          id: "map-name",
          label: "Map the new name at ingestion",
          diffSummary: "Read incoming integer total_cents and publish it as amount_cents after verifying that the unit is still cents.",
          severity: "compatible",
          failingChecks: [],
          downstreamImpact: "The published fields match the approved schema, so the existing report can continue reading order totals."
        }
      ]
    }
  }
];
