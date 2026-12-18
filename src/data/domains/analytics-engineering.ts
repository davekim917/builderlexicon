import type { LexiconTerm } from '../types';

/** Analytics Engineering (32 of 32 — v1 terms migrated in Batch 1; Core Data Stack completed in Batch 2). */
export const ANALYTICS_ENGINEERING_TERMS: LexiconTerm[] = [
  {
    slug: "fanout-join",
    term: "Fanout Join",
    aka: [
      "join fanout",
      "row explosion",
      "join multiplication",
      "many-to-many inflation"
    ],
    domain: "analytics-engineering",
    short: "A one-to-many join multiplies parent rows and silently inflates SUM() and COUNT().",
    definition: "A fanout join happens when a one-to-many join multiplies rows on the \"one\" side, silently inflating SUM() and COUNT() metrics. The query still runs and the numbers look plausible, which is why it survives code review and ships.",
    voiceLineage: {
      primaryVoice: "Tristan Handy / dbt Labs",
      voiceId: "tristan-handy-dbt",
      traditionNote: "An analytics engineering failure mode that modular, grain-aware SQL models are designed to prevent before metrics reach a dashboard."
    },
    typicalValues: [
      "Assert `row_count_after == row_count_before` on any LEFT JOIN meant to be 1:1",
      "Pre-aggregate the \"many\" side to the target grain in a CTE",
      "Symmetric aggregates / distinct-key sums in the semantic layer"
    ],
    implementationNotes: [
      "Always aggregate the \"many\" side to the target grain in a CTE before joining.",
      "Or use symmetric aggregates / distinct-key sums in a semantic layer (LookML, Cube, dbt Semantic Layer).",
      "Add a row-count assertion test on left joins that are meant to be 1:1."
    ],
    antiPatterns: [
      "Writing `SELECT SUM(o.total) FROM orders o LEFT JOIN order_items i ON o.id = i.order_id`.",
      "Slapping `SELECT DISTINCT` on top of an inflated join, which hides the bug instead of fixing it.",
      "COUNT(*) after a join instead of COUNT(DISTINCT parent_id)."
    ],
    triggerPhrases: [
      "join",
      "joining",
      "left join",
      "double count",
      "inflated",
      "numbers too high",
      "revenue",
      "order items",
      "order_items",
      "line items",
      "shipping fee",
      "distinct",
      "one to many",
      "one-to-many",
      "totals",
      "sum",
      "combine tables"
    ],
    companionTerms: [
      "table-grain",
      "semantic-layer"
    ],
    relatedTerms: [
      "table-grain",
      "semantic-layer",
      "scd-type-2",
      "golden-queries"
    ],
    promptRule: "Aggregate the \"many\" side in a CTE before joining; assert row counts stay stable across 1:1 joins.",
    promptAvoid: "SELECT DISTINCT band-aids or naive LEFT JOIN sums.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "Joining orders directly to line_items multiplies order_total once per item; pre-aggregating line_items preserves grain.",
      leftTable: {
        name: "orders",
        columns: [
          "order_id",
          "order_total"
        ],
        rows: [
          [
            "O-1",
            100
          ],
          [
            "O-2",
            60
          ]
        ]
      },
      rightTable: {
        name: "line_items",
        columns: [
          "order_id",
          "sku"
        ],
        rows: [
          [
            "O-1",
            "A"
          ],
          [
            "O-1",
            "B"
          ],
          [
            "O-1",
            "C"
          ],
          [
            "O-2",
            "D"
          ]
        ]
      },
      modes: [
        {
          id: "naive-join",
          label: "Naive LEFT JOIN (Bug)",
          sqlSnippet: "SELECT SUM(o.order_total) FROM orders o LEFT JOIN line_items l USING (order_id);",
          outputColumns: [
            "order_id",
            "sku",
            "order_total"
          ],
          outputRows: [
            [
              "O-1",
              "A",
              100
            ],
            [
              "O-1",
              "B",
              100
            ],
            [
              "O-1",
              "C",
              100
            ],
            [
              "O-2",
              "D",
              60
            ]
          ],
          status: "error",
          metricReadout: {
            label: "Reported Revenue",
            value: "$360",
            delta: "+125% fanout error"
          },
          highlightRows: [
            0,
            1,
            2
          ]
        },
        {
          id: "pre-agg",
          label: "Pre-Aggregate CTE (Fixed)",
          sqlSnippet: "WITH items AS (SELECT order_id, COUNT(*) AS item_cnt FROM line_items GROUP BY 1) SELECT SUM(o.order_total) FROM orders o LEFT JOIN items USING (order_id);",
          outputColumns: [
            "order_id",
            "item_cnt",
            "order_total"
          ],
          outputRows: [
            [
              "O-1",
              3,
              100
            ],
            [
              "O-2",
              1,
              60
            ]
          ],
          status: "ok",
          metricReadout: {
            label: "Reported Revenue",
            value: "$160",
            delta: "Exact grain preserved"
          }
        }
      ]
    }
  },
  {
    slug: "semantic-layer",
    term: "Semantic Layer",
    aka: [
      "metrics layer",
      "headless BI",
      "governed metrics",
      "metric store"
    ],
    domain: "analytics-engineering",
    short: "Metrics, dimensions and join paths defined once so every BI tool and AI agent gets the same answer.",
    definition: "A semantic layer is a governed translation layer between raw warehouse tables and BI/AI tools that defines metrics, dimensions, and valid join paths once so every consumer gets the same answer. Consumers request a metric by name and dimension, and the layer compiles the correct SQL, filters and join paths for them.",
    voiceLineage: {
      primaryVoice: "Tristan Handy / dbt Labs",
      voiceId: "tristan-handy-dbt",
      traditionNote: "Extends the analytics engineering practice of defining logic once in version control to metrics, so dashboards and agents compile from the same source."
    },
    typicalValues: [
      "Default filters centralized, e.g. `status != 'canceled'`",
      "Version-controlled YAML (dbt Semantic Layer / LookML / Cube)",
      "One time spine and an allow-list of dimensions per metric"
    ],
    implementationNotes: [
      "Centralize measure SQL, default filters, time spines, and allowed dimensions in version-controlled YAML.",
      "Expose semantic tools (query_metric) — not raw `SELECT *` — to AI analysts.",
      "Route dashboards, notebooks, CSV exports and agents through the same compiled metric definitions."
    ],
    antiPatterns: [
      "Writing ad-hoc raw SQL directly against staging tables for every question.",
      "Reinventing revenue or margin formulas differently in every chat turn.",
      "Letting each consumer apply its own refund, tax and cancellation filters."
    ],
    triggerPhrases: [
      "dashboard",
      "dashboards",
      "bi",
      "self-serve",
      "self serve",
      "ai analyst",
      "text to sql",
      "text-to-sql",
      "ask questions of our data",
      "chat with data",
      "ai-ready",
      "ai ready",
      "numbers don't match",
      "single source of truth",
      "kpi",
      "kpis",
      "metrics",
      "looker",
      "reporting",
      "net revenue"
    ],
    companionTerms: [
      "metric-registry",
      "golden-queries"
    ],
    relatedTerms: [
      "metric-registry",
      "golden-queries",
      "fanout-join",
      "tool-calling-schema"
    ],
    promptRule: "Define each metric once (measure SQL, default filters, allowed dimensions) and query it through the semantic layer.",
    promptAvoid: "ad-hoc raw SQL that reinvents metric formulas per question.",
    demoConfig: {
      archetype: "tree-hierarchy-split",
      caption: "Three consumers ask for Q3 net revenue. Without a semantic layer each writes its own SQL; with one, all three compile from a single governed definition.",
      modes: [
        {
          id: "ad-hoc",
          label: "Ad-hoc SQL per consumer",
          root: {
            label: "Q3 net revenue, asked by three consumers",
            value: "conflicting answers",
            children: [
              {
                label: "Exec dashboard",
                value: "$1,420,000",
                badge: "refunds only"
              },
              {
                label: "Analyst notebook",
                value: "$1,510,000",
                badge: "gross, no filters"
              },
              {
                label: "AI analyst",
                value: "$1,380,000",
                badge: "guessed filters"
              }
            ]
          },
          reconciliationNote: "Three formulas for one question: a $130,000 spread nobody can explain in the meeting."
        },
        {
          id: "governed",
          label: "Semantic layer (net_revenue v3)",
          root: {
            label: "metric: net_revenue (v3)",
            value: "one definition",
            children: [
              {
                label: "Exec dashboard",
                value: "$1,380,000",
                badge: "✓ compiled from v3"
              },
              {
                label: "Analyst notebook",
                value: "$1,380,000",
                badge: "✓ compiled from v3"
              },
              {
                label: "AI analyst",
                value: "$1,380,000",
                badge: "✓ query_metric tool",
                children: [
                  {
                    label: "measure",
                    value: "SUM(amount) − refunds − tax"
                  },
                  {
                    label: "default filter",
                    value: "status != 'canceled'"
                  },
                  {
                    label: "time spine",
                    value: "order_date"
                  }
                ]
              }
            ]
          },
          reconciliationNote: "Every consumer compiles the same measure, filters and time spine, so the answer is identical everywhere."
        }
      ]
    }
  },
  {
    slug: "metric-registry",
    term: "Metric Registry",
    aka: [
      "metric catalog",
      "metric dictionary",
      "KPI catalog",
      "metric contract"
    ],
    domain: "analytics-engineering",
    short: "A versioned catalog of official metrics with owner, formula, grain and exclusions.",
    definition: "A metric registry is a versioned catalog of official business metrics — each with an owner, exact formula, grain, exclusion rules, and deprecation status — so humans and agents never argue over definitions. Changes go through owner review in CI, and agents read the registry before computing any named KPI.",
    voiceLineage: {
      primaryVoice: "Tristan Handy / dbt Labs",
      voiceId: "tristan-handy-dbt",
      traditionNote: "Applies software change management to business definitions, treating each metric as a reviewed, versioned artifact with an owner."
    },
    typicalValues: [
      "Required fields: `name, owner, formula, grain, filters, source_model, last_verified_at`",
      "Tier-1 metrics need owner review on every change",
      "Deprecation status + replacement pointer"
    ],
    implementationNotes: [
      "Require name, owner, formula, grain, filters, source_model, and last_verified_at for every Tier-1 metric.",
      "Fail CI if a metric definition changes without an owner review.",
      "Have agents look up the registry (or state an explicit assumption) before computing any named KPI."
    ],
    antiPatterns: [
      "Silently guessing what \"active user\" or \"net revenue\" means without checking a registry.",
      "Computing a KPI without stating which definition and exclusions were applied.",
      "Changing a Tier-1 formula without bumping its version, so last quarter and this quarter silently measure different things."
    ],
    triggerPhrases: [
      "active users",
      "active user",
      "definition",
      "define",
      "kpi",
      "kpis",
      "metric",
      "metrics",
      "gross margin",
      "churn rate",
      "north star",
      "what counts as",
      "official number",
      "dashboard",
      "scorecard",
      "okrs"
    ],
    companionTerms: [
      "semantic-layer",
      "golden-queries"
    ],
    relatedTerms: [
      "semantic-layer",
      "golden-queries",
      "table-grain",
      "logo-vs-net-dollar-retention"
    ],
    promptRule: "Resolve every named KPI against the metric registry (owner, formula, grain, exclusions) or state the assumed definition explicitly.",
    promptAvoid: "silently guessing what \"active user\" or \"net revenue\" means.",
    demoConfig: {
      archetype: "schema-contract-validator",
      caption: "The registry entry for active_users is a contract: additive notes pass, an unreviewed formula change or a dropped filter blocks the PR.",
      baselineSchema: [
        {
          field: "name",
          type: "active_users",
          required: true,
          constraint: "unique"
        },
        {
          field: "owner",
          type: "team handle",
          required: true,
          constraint: "must approve changes"
        },
        {
          field: "formula",
          type: "SQL",
          required: true,
          constraint: "COUNT(DISTINCT user_id)"
        },
        {
          field: "grain",
          type: "string",
          required: true,
          constraint: "one row per user per day"
        },
        {
          field: "filters",
          type: "string",
          required: true,
          constraint: "exclude internal + bots"
        },
        {
          field: "last_verified_at",
          type: "date",
          required: true,
          constraint: "<= 90 days old"
        }
      ],
      mutations: [
        {
          id: "add-note",
          label: "Add description",
          diffSummary: "+ description: \"Logged-in users with ≥ 1 qualifying event\"",
          severity: "compatible",
          failingChecks: [],
          downstreamImpact: "Documentation only; no consumer changes."
        },
        {
          id: "formula",
          label: "Change formula, no review",
          diffSummary: "~ formula: COUNT(DISTINCT user_id) → COUNT(DISTINCT session_id)\n! version: v2 → v2 (not bumped)",
          severity: "breaking",
          failingChecks: [
            "Formula changed without owner approval",
            "Version not bumped"
          ],
          downstreamImpact: "Blocks the PR: every dashboard and the AI analyst read active_users."
        },
        {
          id: "stale",
          label: "Verification expired",
          diffSummary: "~ last_verified_at: 2026-03-02 (291 days old)",
          severity: "warning",
          failingChecks: [
            "last_verified_at older than 90 days"
          ],
          downstreamImpact: "Agents must state the assumption before citing this metric."
        },
        {
          id: "drop-filter",
          label: "Drop the bot filter",
          diffSummary: "- filters: exclude internal + bots",
          severity: "breaking",
          failingChecks: [
            "Required field removed: filters"
          ],
          downstreamImpact: "Active users would silently start counting internal and bot traffic."
        }
      ]
    }
  },
  {
    slug: "incremental-materialization",
    term: "Incremental Materialization",
    aka: [
      "incremental model",
      "is_incremental",
      "incremental load",
      "MERGE upsert",
      "delta load"
    ],
    domain: "analytics-engineering",
    short: "Process only new or changed rows each run — with a unique_key and a lookback window.",
    definition: "An incremental model processes only new or recently updated rows since the last run instead of rebuilding the entire table from scratch, cutting warehouse compute and latency. Correctness then depends on a lookback window for late updates and a unique_key so reruns merge instead of duplicating.",
    voiceLineage: {
      primaryVoice: "Tristan Handy / dbt Labs",
      voiceId: "tristan-handy-dbt",
      traditionNote: "A materialization strategy from the modular SQL tradition that trades rebuild simplicity for compute cost, and must then manage correctness explicitly."
    },
    typicalValues: [
      "Lookback window: 2–3 days (`updated_at >= max(updated_at) - interval '3 days'`)",
      "Always set `unique_key`",
      "Prefer `delete+insert` / `insert_overwrite` on partitioned tables over full-table MERGE"
    ],
    implementationNotes: [
      "Pair `is_incremental()` with a unique_key, a partition/cluster filter on the target, and a lookback window.",
      "Size the lookback from measured late-arrival lag (p99), not a guess.",
      "Schedule a periodic full refresh or backfill to correct long-tail drift."
    ],
    antiPatterns: [
      "Writing `WHERE created_at > (SELECT MAX(created_at) FROM {{ this }})` with no lookback window, dropping late updates.",
      "Forgetting unique_key, so reruns create duplicate rows.",
      "Filtering on created_at when rows are updated later (status changes, refunds)."
    ],
    triggerPhrases: [
      "incremental",
      "is_incremental",
      "merge",
      "upsert",
      "only new rows",
      "new data only",
      "speed up the model",
      "too slow",
      "warehouse cost",
      "compute cost",
      "daily load",
      "append",
      "delta"
    ],
    companionTerms: [
      "late-arriving-data",
      "idempotency"
    ],
    relatedTerms: [
      "late-arriving-data",
      "idempotency",
      "partition-pruning",
      "backfill"
    ],
    promptRule: "Incremental models need a unique_key, a partition filter, and a lookback window sized to p99 arrival lag.",
    promptAvoid: "MAX(created_at) high-water marks with no lookback and no unique_key.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "Three ways to build fct_orders: a full refresh is correct but expensive, a bare high-water mark drops late refunds, and a lookback plus unique_key gets both right.",
      nodes: [
        {
          id: "src",
          label: "raw_orders",
          layer: "Source"
        },
        {
          id: "stg",
          label: "stg_orders",
          layer: "Staging"
        },
        {
          id: "fct",
          label: "fct_orders",
          layer: "Mart"
        },
        {
          id: "bi",
          label: "revenue_dashboard",
          layer: "Serving"
        }
      ],
      edges: [
        {
          from: "src",
          to: "stg"
        },
        {
          from: "stg",
          to: "fct"
        },
        {
          from: "fct",
          to: "bi"
        }
      ],
      scenarios: [
        {
          id: "full",
          label: "Full refresh every run",
          nodeStates: {
            src: "healthy",
            stg: "healthy",
            fct: "degraded",
            bi: "healthy"
          },
          summaryMetric: {
            label: "Rows scanned per run",
            value: "all history"
          },
          explanation: "Correct, but cost and runtime grow with the table on every hourly run."
        },
        {
          id: "hwm",
          label: "MAX(updated_at), no lookback",
          nodeStates: {
            src: "healthy",
            stg: "healthy",
            fct: "failed",
            bi: "degraded"
          },
          summaryMetric: {
            label: "Late updates captured",
            value: "0%"
          },
          explanation: "A refund that lands two days late sits below the high-water mark and never reaches fct_orders."
        },
        {
          id: "lookback",
          label: "3-day lookback + unique_key",
          nodeStates: {
            src: "healthy",
            stg: "healthy",
            fct: "replaying",
            bi: "healthy"
          },
          summaryMetric: {
            label: "Rows scanned per run",
            value: "3 days"
          },
          explanation: "Reprocessing a 3-day window and merging on order_id captures late updates and keeps reruns idempotent."
        }
      ]
    }
  },
  {
    slug: "golden-queries",
    term: "Golden Queries",
    aka: [
      "golden dataset",
      "reference queries",
      "text-to-SQL regression suite",
      "metric regression tests"
    ],
    domain: "analytics-engineering",
    short: "Real business questions with verified SQL and expected results, run as a regression suite.",
    definition: "Golden queries are a curated suite of real business questions paired with verified reference SQL and expected outputs, used as an automated regression test for BI layers and AI data analysts. Each run compares returned values, within a tolerance, against the verified answers, so a regression fails CI before users see it.",
    voiceLineage: {
      primaryVoice: "Tristan Handy / dbt Labs",
      voiceId: "tristan-handy-dbt",
      traditionNote: "Brings the regression-testing habit of software engineering to analytics answers, checking results against verified values rather than code shape."
    },
    typicalValues: [
      "Start with 20–50 real executive questions",
      "Grade on result equivalence within tolerance (e.g. 0.01%)",
      "Cover nulls, timezone boundaries, refunds, YoY comparisons"
    ],
    implementationNotes: [
      "Collect real questions with edge cases (nulls, timezone boundaries, refunds, YoY).",
      "Grade on result equivalence — row/value match within tolerance — not on SQL string similarity.",
      "Run the suite in CI on every schema, model, prompt or semantic-layer change."
    ],
    antiPatterns: [
      "Testing a text-to-SQL system by checking whether the generated SQL parses.",
      "Grading by exact SQL string match, which fails correct rewrites and passes wrong numbers.",
      "Letting the golden set go stale, so verified answers no longer reflect current metric definitions."
    ],
    triggerPhrases: [
      "text to sql",
      "text-to-sql",
      "ai analyst",
      "chat with data",
      "regression test",
      "test the dashboard",
      "validate numbers",
      "accuracy of sql",
      "sql agent",
      "trust the numbers",
      "ai-ready",
      "ai ready"
    ],
    companionTerms: [
      "eval-harness",
      "semantic-layer"
    ],
    relatedTerms: [
      "semantic-layer",
      "eval-harness",
      "metric-registry",
      "llm-as-a-judge"
    ],
    promptRule: "Gate analytics/text-to-SQL changes on a golden-query suite graded by result equivalence within tolerance.",
    promptAvoid: "\"it parses\" or exact-SQL-string checks as correctness tests.",
    demoConfig: {
      archetype: "eval-rubric-grader",
      caption: "Golden queries grade the number, not the SQL: a query that parses and looks right still fails when it misses the refund filter.",
      cases: [
        {
          id: "q3-net-revenue",
          prompt: "What was Q3 net revenue?",
          outputExcerpt: "SELECT SUM(amount) FROM fct_orders WHERE quarter = '2026-Q3'  -- returns 168,400",
          rubricChecks: [
            {
              criterion: "SQL parses and runs",
              humanPass: true,
              judgePass: true
            },
            {
              criterion: "Result within 0.5% of golden value (142,800)",
              humanPass: false,
              judgePass: false,
              failureMode: "Refunds not excluded (+17.9%)"
            },
            {
              criterion: "Uses governed metric net_revenue",
              humanPass: false,
              judgePass: true,
              failureMode: "SQL-shape judge accepted a raw SUM"
            }
          ]
        },
        {
          id: "weekly-actives",
          prompt: "How many weekly active users last week?",
          outputExcerpt: "SELECT COUNT(DISTINCT user_id) FROM events WHERE event_at >= CURRENT_DATE - 7",
          rubricChecks: [
            {
              criterion: "SQL parses and runs",
              humanPass: true,
              judgePass: true
            },
            {
              criterion: "Result within 0.5% of golden value",
              humanPass: false,
              judgePass: true,
              failureMode: "Counts internal and bot traffic"
            },
            {
              criterion: "Uses the registry definition of active user",
              humanPass: false,
              judgePass: false,
              failureMode: "Ad-hoc definition"
            }
          ]
        }
      ],
      strictModeToggleLabel: "Binary pass/fail per check (vs. 1–5 Likert)"
    }
  },
  {
    slug: "staging-intermediate-marts",
    term: "Staging / Intermediate / Marts Layering",
    aka: ["stg int fct layering", "dbt project structure", "staging layer", "marts layer"],
    domain: "analytics-engineering",
    short: "Clean each source once in staging, compose logic in intermediate models, and expose business-ready marts.",
    definition: "Layering splits a transformation project into staging models that clean one source table each, intermediate models that join and reshape them, and marts that expose business entities at a declared grain. Every model reads only from the layers beneath it and never from raw sources outside staging, so a source quirk is fixed in exactly one place. Marts that select straight from raw tables re-implement casting and renaming, and break independently when the source changes.",
    voiceLineage: {
      primaryVoice: "Tristan Handy / dbt Labs",
      voiceId: "tristan-handy-dbt",
      traditionNote: "Analytics engineering borrowed the software idea of layered modules with narrow interfaces, so raw-source cleanup lives once at the edge and business logic composes on top of trusted building blocks."
    },
    typicalValues: [
      "One staging model per source table, a 1:1 rename/cast/light-cleanup with no joins or aggregations",
      "Staging commonly materialized as views; marts as tables or incremental models",
      "Naming convention `stg_<source>__<table>`, `int_<entity>__<verb>`, `fct_`/`dim_` for marts",
      "Only staging models call `source()`; every other model uses `ref()`"
    ],
    implementationNotes: [
      "Create `models/staging/<source>/` with a `_<source>__sources.yml` and one `stg_` model per table that only renames, casts, and normalizes units.",
      "Put joins, fan-in, and reusable reshaping in `models/intermediate/` and keep those models out of BI reach (`config: {access: private}` with a `group`, or a non-exposed schema).",
      "Build `fct_` and `dim_` marts from `ref()` to staging/intermediate only, each with a declared grain and a primary-key test.",
      "Set layer materializations in `dbt_project.yml` (`staging: +materialized: view`, `marts: +materialized: table`).",
      "Add a lint rule or CI check that fails when a non-staging model calls `source()`."
    ],
    antiPatterns: [
      "Writing a mart that selects from `raw.shop.orders` directly and redoes the casting that `stg_shop__orders` already does.",
      "Packing joins, filters, and business rules into a staging model so it is no longer a clean 1:1 view of the source.",
      "Creating one giant mart with twenty CTEs instead of reusable intermediate models.",
      "Letting dashboards query staging or intermediate models, which turns implementation details into a public interface."
    ],
    triggerPhrases: [
      "how should I structure my dbt project",
      "where should this transformation logic live",
      "models reading raw tables directly",
      "same cleanup logic copied across models",
      "source column rename broke several models",
      "difference between staging and marts"
    ],
    companionTerms: ["dbt-dag-ref-lineage", "table-grain", "view-vs-table-vs-ephemeral"],
    relatedTerms: ["medallion-architecture", "fact-vs-dimension-table", "dbt-mesh-public-models", "star-schema"],
    promptRule: "Clean each source once in a stg_ model, compose logic in int_ models, and build fct_/dim_ marts only from ref() to the layer below.",
    promptAvoid: "marts that select from raw sources or staging models that join and aggregate.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "A source renames amount to amount_cents: patching one staging model heals everything built on it, while the report that reads the source directly stays broken.",
      nodes: [
        { id: "src_orders", label: "source: shop.orders", layer: "Source" },
        { id: "src_customers", label: "source: shop.customers", layer: "Source" },
        { id: "stg_orders", label: "stg_shop__orders", layer: "Staging" },
        { id: "stg_customers", label: "stg_shop__customers", layer: "Staging" },
        { id: "int_orders", label: "int_orders__joined_customers", layer: "Intermediate" },
        { id: "fct_orders", label: "fct_orders", layer: "Marts" },
        { id: "dim_customers", label: "dim_customers", layer: "Marts" },
        { id: "rpt_adhoc", label: "rpt_revenue_adhoc (reads source)", layer: "Marts" },
        { id: "dash", label: "revenue_dashboard", layer: "Exposure" }
      ],
      edges: [
        { from: "src_orders", to: "stg_orders" },
        { from: "src_customers", to: "stg_customers" },
        { from: "stg_orders", to: "int_orders" },
        { from: "stg_customers", to: "int_orders" },
        { from: "int_orders", to: "fct_orders" },
        { from: "stg_customers", to: "dim_customers" },
        { from: "fct_orders", to: "dash" },
        { from: "src_orders", to: "rpt_adhoc" }
      ],
      scenarios: [
        {
          id: "unpatched",
          label: "Rename lands, staging not patched",
          nodeStates: {
            src_orders: "degraded",
            src_customers: "healthy",
            stg_orders: "failed",
            stg_customers: "healthy",
            int_orders: "skipped",
            fct_orders: "skipped",
            dim_customers: "healthy",
            rpt_adhoc: "failed",
            dash: "degraded"
          },
          summaryMetric: { label: "Models failed or skipped", value: "4 of 6" },
          explanation: "stg_shop__orders fails on the missing amount column, dbt skips the intermediate and fact models behind it, and the dashboard serves the last good build; the customers branch builds normally, while rpt_revenue_adhoc fails on its own because it selects from the source."
        },
        {
          id: "patched",
          label: "One alias added in staging",
          nodeStates: {
            src_orders: "degraded",
            src_customers: "healthy",
            stg_orders: "healthy",
            stg_customers: "healthy",
            int_orders: "healthy",
            fct_orders: "healthy",
            dim_customers: "healthy",
            rpt_adhoc: "failed",
            dash: "healthy"
          },
          summaryMetric: { label: "Models failed or skipped", value: "1 of 6" },
          explanation: "stg_shop__orders now selects amount_cents / 100.0 AS amount, so every model built on ref('stg_shop__orders') is untouched; the only remaining break is the report that skipped the staging layer and must be rebuilt on fct_orders."
        }
      ]
    }
  },
  {
    slug: "dbt-dag-ref-lineage",
    term: "Declarative DAG Lineage (ref & source)",
    aka: ["ref() and source()", "dbt lineage", "model dependency graph", "hardcoded table names"],
    domain: "analytics-engineering",
    short: "Reference upstream models with ref() and source() so dbt infers build order, lineage and per-environment schemas.",
    definition: "In dbt, models never name their upstream tables directly; they call `ref('model')` or `source('system', 'table')`, and the parser turns those calls into the dependency graph. That graph decides build order, powers lineage and selection syntax like `+fct_orders+`, and resolves each reference to the right schema for dev, CI, or prod. A hardcoded `analytics.fct_orders` is invisible to the parser, so the model can build before its parent finishes and always reads production even from a dev branch.",
    voiceLineage: {
      primaryVoice: "Tristan Handy / dbt Labs",
      voiceId: "tristan-handy-dbt",
      traditionNote: "Declaring dependencies as function calls instead of physical table names applies the build-tool idea from software, where a compiler derives order and environment from declared imports rather than from hand-maintained scripts."
    },
    typicalValues: [
      "Zero hardcoded `database.schema.table` names in model SQL; raw tables enter only through `source()`",
      "Every source declared in YAML with a `loaded_at_field` and `freshness` thresholds where it feeds SLAs",
      "Graph selectors such as `+model` (parents) and `model+` (children) used for targeted runs"
    ],
    implementationNotes: [
      "Declare raw tables in `sources:` YAML and read them with `{{ source('shop', 'orders') }}` in staging models only.",
      "Replace every literal table name in model SQL with `{{ ref('model_name') }}`; for cross-project models use `{{ ref('project', 'model') }}`.",
      "Run `dbt ls --select +fct_orders` or `dbt docs generate` to confirm the parser sees the edges you expect.",
      "Add a CI grep or SQL linter rule that fails on literal `analytics.` or `raw.` schema prefixes inside `models/`.",
      "Use `dbt source freshness` before builds so stale sources are flagged before downstream models run."
    ],
    antiPatterns: [
      "Writing `FROM analytics.fct_orders` inside a model, which hides the dependency and pins every environment to production.",
      "Building lineage by hand in an orchestrator (task A then task B) instead of letting `ref()` define the graph.",
      "Wrapping `ref()` in string concatenation or dynamic SQL that the parser cannot resolve.",
      "Calling `source()` from marts instead of routing raw tables through one staging model."
    ],
    triggerPhrases: [
      "dev model is reading production tables",
      "model ran before its upstream finished",
      "dbt lineage graph is missing a dependency",
      "hardcoded schema names in sql models",
      "how do ref and source work",
      "build order is wrong in my dbt run"
    ],
    companionTerms: ["staging-intermediate-marts", "slim-ci-state-defer", "exposure-downstream-tracking"],
    relatedTerms: ["orchestration-dag-scheduling", "dbt-mesh-public-models", "freshness-sla", "incremental-materialization"],
    promptRule: "Reference upstream data only via ref() for models and source() for raw tables so dbt derives order, lineage and environment.",
    promptAvoid: "literal database.schema.table names inside model SQL.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "customer_ltv reads fct_orders by a literal table name, so dbt cannot see that edge: it builds out of order and reads prod from dev; switching to ref() restores the edge.",
      nodes: [
        { id: "src", label: "source('shop', 'orders')", layer: "Source" },
        { id: "stg", label: "stg_shop__orders", layer: "Staging" },
        { id: "fct", label: "fct_orders", layer: "Marts" },
        { id: "ltv", label: "customer_ltv", layer: "Marts" },
        { id: "dash", label: "ltv_dashboard", layer: "Exposure" }
      ],
      edges: [
        { from: "src", to: "stg" },
        { from: "stg", to: "fct" },
        { from: "fct", to: "ltv" },
        { from: "ltv", to: "dash" }
      ],
      scenarios: [
        {
          id: "hardcoded-prod",
          label: "FROM analytics.fct_orders (prod run)",
          nodeStates: { src: "healthy", stg: "healthy", fct: "replaying", ltv: "degraded", dash: "degraded" },
          summaryMetric: { label: "Edges dbt can see", value: "3 of 4" },
          explanation: "The parser sees no edge from fct_orders to customer_ltv, so customer_ltv has no parents and starts while fct_orders is still rebuilding; it reads the previous run and the dashboard shows a day-old lifetime value."
        },
        {
          id: "hardcoded-dev",
          label: "FROM analytics.fct_orders (dev branch)",
          nodeStates: { src: "healthy", stg: "healthy", fct: "healthy", ltv: "degraded", dash: "skipped" },
          summaryMetric: { label: "Schema customer_ltv reads in dev", value: "analytics (prod)" },
          explanation: "A developer changes fct_orders in their dev schema, but customer_ltv still reads the literal prod table, so the change never reaches the model under test and the PR looks clean; the dashboard is not part of a dev run."
        },
        {
          id: "ref",
          label: "{{ ref('fct_orders') }}",
          nodeStates: { src: "healthy", stg: "healthy", fct: "healthy", ltv: "healthy", dash: "healthy" },
          summaryMetric: { label: "Edges dbt can see", value: "4 of 4 (reads the running target)" },
          explanation: "ref() adds the edge, so customer_ltv waits for fct_orders and resolves to the dev, CI, or prod schema of whichever target is running."
        }
      ]
    }
  },
  {
    slug: "view-vs-table-vs-ephemeral",
    term: "View vs. Table vs. Ephemeral Materializations",
    aka: ["dbt materializations", "materialized view or table", "ephemeral model", "materialization strategy"],
    domain: "analytics-engineering",
    short: "Choose per model whether dbt stores a view, a physical table, or an inlined CTE, trading read speed for build cost.",
    definition: "A materialization tells dbt how to persist a model: a view stores only the query and recomputes on every read, a table stores the result and is fast to read but only as fresh as its last build, and an ephemeral model is never created in the warehouse and is inlined as a CTE into each model that references it. The right choice depends on how often the model is read, how expensive it is to compute, and whether anyone needs to query or debug it directly. Defaults are set per folder, then overridden for the few models that need something else.",
    voiceLineage: {
      primaryVoice: "Tristan Handy / dbt Labs",
      voiceId: "tristan-handy-dbt",
      traditionNote: "Separating what a model computes from how it is persisted lets analytics engineers tune storage and compute per model, the same way software separates an interface from its caching strategy."
    },
    typicalValues: [
      "Staging models commonly views; marts read by BI commonly tables or incremental",
      "Ephemeral only for small helper logic with one or two consumers",
      "Switch a table to incremental once full rebuilds become slow or costly in warehouse credits"
    ],
    implementationNotes: [
      "Set folder defaults in `dbt_project.yml` (`staging: +materialized: view`, `marts: +materialized: table`).",
      "Override per model with `{{ config(materialized='ephemeral') }}` only for small, single-consumer helpers.",
      "Promote a view to a table when dashboards query it repeatedly or it stacks several views deep.",
      "Check query history for views that are scanned far more often than their inputs change; materialize those.",
      "Remember ephemeral models cannot be queried directly, carry an enforced contract, or be marked `access: public`."
    ],
    antiPatterns: [
      "Materializing every model as a table, rebuilding hundreds of rarely read staging tables each run.",
      "Leaving a heavy mart as a view so every dashboard tile re-runs the full join stack.",
      "Marking a widely reused model ephemeral, so its SQL is recomputed inside every downstream model.",
      "Chaining many views deep and then blaming the BI tool for slow queries."
    ],
    triggerPhrases: [
      "should this dbt model be a view or a table",
      "dashboard queries on our marts are slow",
      "when to use ephemeral models",
      "dbt run takes too long rebuilding tables",
      "too many objects cluttering the warehouse schema"
    ],
    companionTerms: ["staging-intermediate-marts", "incremental-materialization"],
    relatedTerms: ["query-cost-attribution", "one-big-table-obt", "compute-storage-separation", "dbt-dag-ref-lineage"],
    promptRule: "Pick each model's materialization from read frequency, compute cost and debuggability: views for thin staging, tables for read-heavy marts, ephemeral for tiny single-use helpers.",
    promptAvoid: "one materialization for every model or ephemeral models with many consumers.",
    demoConfig: {
      archetype: "architecture-tradeoff-dial",
      caption: "Each materialization wins a different axis: views stay fresh and cheap to build, tables read fast, ephemeral adds no warehouse object but cannot be inspected.",
      axes: ["Consumer query speed", "Build compute saved", "Freshness at read time", "Inspectable in warehouse", "No extra warehouse object"],
      options: [
        {
          id: "view",
          label: "View",
          scores: [35, 95, 95, 80, 40],
          bestFor: "Thin staging models that rename and cast, read mostly by other models",
          avoidWhen: "Dashboards hit it repeatedly or it sits on top of several other views"
        },
        {
          id: "table",
          label: "Table",
          scores: [90, 40, 55, 90, 40],
          bestFor: "Marts and heavy joins that BI tools and many models read",
          avoidWhen: "The model is rarely read and full rebuilds dominate run time"
        },
        {
          id: "ephemeral",
          label: "Ephemeral (inlined CTE)",
          scores: [45, 70, 60, 15, 95],
          bestFor: "Small helper logic referenced by one or two downstream models",
          avoidWhen: "Many models reference it, or someone needs to query, test or debug it directly"
        }
      ],
      presets: [
        {
          id: "thin-staging",
          label: "Thin staging model (rename + cast)",
          recommendedOptionId: "view",
          rationale: "Cheap to compute and read mostly during builds, so storing a copy buys nothing and a view stays current."
        },
        {
          id: "bi-mart",
          label: "Mart queried by dashboards all day",
          recommendedOptionId: "table",
          rationale: "Reads vastly outnumber builds, so compute once per run instead of once per dashboard query."
        },
        {
          id: "single-use-helper",
          label: "Small helper used by one model",
          recommendedOptionId: "ephemeral",
          rationale: "Keeps the schema free of a throwaway object while still giving the logic its own file and name."
        }
      ]
    }
  },
  {
    slug: "incremental-lookback-window",
    term: "Incremental Lookback Window",
    aka: ["lookback period", "incremental reprocessing window", "high-water mark overlap", "microbatch lookback"],
    domain: "analytics-engineering",
    short: "Reprocess a trailing window on each incremental run so late or updated rows are merged instead of skipped.",
    definition: "An incremental model filters its source to rows newer than what the target already holds, but a strict high-water mark skips any row that lands late with an older timestamp. A lookback window subtracts a fixed interval from that mark so recent history is reprocessed on every run. The overlap is only safe when rows are merged on a unique key or the window is replaced as a whole; appending the overlap creates duplicates.",
    voiceLineage: {
      primaryVoice: "Tristan Handy / dbt Labs",
      voiceId: "tristan-handy-dbt",
      traditionNote: "Incremental models in analytics engineering trade full-rebuild correctness for speed, and the lookback window is the codified compromise that buys back correctness for data that arrives late."
    },
    typicalValues: [
      "Size the window to observed arrival lag, commonly the p99 delay plus margin (often 1 to 3 days for app events)",
      "Pair the lookback with `unique_key` + merge or delete+insert; never with plain append",
      "Schedule a periodic full refresh or wider backfill to catch anything older than the window"
    ],
    implementationNotes: [
      "Config `{{ config(materialized='incremental', unique_key='order_id', incremental_strategy='merge') }}`.",
      "Filter with `{% if is_incremental() %} WHERE updated_at > (SELECT DATEADD(day, -3, MAX(updated_at)) FROM {{ this }}) {% endif %}`.",
      "On dbt 1.9+, the microbatch strategy expresses the same idea with `event_time`, `batch_size` and `lookback` configs.",
      "Measure arrival lag (`loaded_at - updated_at`) per source and revisit the window when the p99 moves.",
      "Add a `unique` test on the key so an accidental append strategy fails loudly."
    ],
    antiPatterns: [
      "Using `WHERE updated_at > (SELECT MAX(updated_at) FROM {{ this }})` with no overlap, which silently drops late updates.",
      "Adding a lookback but leaving out `unique_key`, so each run appends a second copy of the overlap.",
      "Filtering on ingestion time in one model and event time in its parent, so the windows do not line up.",
      "Picking a lookback of several weeks to be safe, which turns every run into a near full refresh."
    ],
    triggerPhrases: [
      "incremental model missing late updates",
      "refunds not showing up in fct_orders",
      "duplicates after adding a lookback",
      "how far back should my incremental model reprocess",
      "is_incremental filter skips late rows"
    ],
    companionTerms: ["incremental-materialization", "late-arriving-data", "upsert-merge-semantics"],
    relatedTerms: ["idempotency", "backfill", "watermarking", "unique-not-null-tests"],
    promptRule: "Filter incremental runs from MAX(updated_at) minus a lookback sized to arrival lag, and merge on a unique_key so the overlap updates rows instead of duplicating them.",
    promptAvoid: "strict high-water marks or a lookback combined with append-only inserts.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "O-102's refund landed after the last run with an older updated_at; the output is fct_orders after each strategy runs on the 4-row source.",
      leftTable: {
        name: "stg_orders (source now)",
        columns: ["order_id", "status", "amount", "updated_at"],
        rows: [
          ["O-101", "shipped", 80, "2026-06-01 09:00"],
          ["O-102", "refunded", 0, "2026-06-02 07:30"],
          ["O-103", "shipped", 45, "2026-06-02 09:00"],
          ["O-104", "placed", 120, "2026-06-03 08:15"]
        ]
      },
      rightTable: {
        name: "fct_orders (before run)",
        columns: ["order_id", "status", "amount", "updated_at"],
        rows: [
          ["O-101", "shipped", 80, "2026-06-01 09:00"],
          ["O-102", "placed", 50, "2026-06-01 10:00"],
          ["O-103", "shipped", 45, "2026-06-02 09:00"]
        ]
      },
      modes: [
        {
          id: "no-lookback",
          label: "Strict high-water mark",
          sqlSnippet: "WHERE updated_at > (SELECT MAX(updated_at) FROM {{ this }})  -- picks O-104 only",
          outputColumns: ["order_id", "status", "amount", "updated_at"],
          outputRows: [
            ["O-101", "shipped", 80, "2026-06-01 09:00"],
            ["O-102", "placed", 50, "2026-06-01 10:00"],
            ["O-103", "shipped", 45, "2026-06-02 09:00"],
            ["O-104", "placed", 120, "2026-06-03 08:15"]
          ],
          status: "error",
          metricReadout: { label: "SUM(amount)", value: "295", delta: "+50 vs 245: refund never merged" },
          highlightRows: [1]
        },
        {
          id: "lookback-append",
          label: "1-day lookback, append",
          sqlSnippet: "WHERE updated_at > (SELECT DATEADD(day, -1, MAX(updated_at)) FROM {{ this }})  -- no unique_key: append",
          outputColumns: ["order_id", "status", "amount", "updated_at"],
          outputRows: [
            ["O-101", "shipped", 80, "2026-06-01 09:00"],
            ["O-102", "placed", 50, "2026-06-01 10:00"],
            ["O-103", "shipped", 45, "2026-06-02 09:00"],
            ["O-102", "refunded", 0, "2026-06-02 07:30"],
            ["O-103", "shipped", 45, "2026-06-02 09:00"],
            ["O-104", "placed", 120, "2026-06-03 08:15"]
          ],
          status: "error",
          metricReadout: { label: "SUM(amount)", value: "340", delta: "+95 vs 245: overlap appended twice" },
          highlightRows: [1, 3, 4]
        },
        {
          id: "lookback-merge",
          label: "1-day lookback + unique_key merge",
          sqlSnippet: "-- unique_key='order_id', incremental_strategy='merge'\nWHERE updated_at > (SELECT DATEADD(day, -1, MAX(updated_at)) FROM {{ this }})",
          outputColumns: ["order_id", "status", "amount", "updated_at"],
          outputRows: [
            ["O-101", "shipped", 80, "2026-06-01 09:00"],
            ["O-102", "refunded", 0, "2026-06-02 07:30"],
            ["O-103", "shipped", 45, "2026-06-02 09:00"],
            ["O-104", "placed", 120, "2026-06-03 08:15"]
          ],
          status: "ok",
          metricReadout: { label: "SUM(amount)", value: "245", delta: "matches a full refresh" },
          highlightRows: [1]
        }
      ]
    }
  },
  {
    slug: "unique-not-null-tests",
    term: "Primary Key Integrity Tests (unique + not_null)",
    aka: ["primary key test", "unique and not_null", "PK tests", "grain test"],
    domain: "analytics-engineering",
    short: "Assert every model's declared key is both unique and never NULL so grain breaks fail the build, not the dashboard.",
    definition: "Every model has a grain, and the cheapest way to enforce it is to test that its key column is unique and not null. The two tests catch different failures: unique flags fan-out joins and duplicate loads, while not_null catches rows with no key, which the unique test ignores because it skips NULLs. Run with `dbt build`, a failing key test stops every downstream model from building on the bad data.",
    voiceLineage: {
      primaryVoice: "Tristan Handy / dbt Labs",
      voiceId: "tristan-handy-dbt",
      traditionNote: "Analytics engineering imported assertion-based testing from software and made the primary-key check the baseline contract every model must satisfy before anything downstream trusts its grain."
    },
    typicalValues: [
      "Both `unique` and `not_null` on the primary key of every staging model and mart",
      "Composite grains tested with `dbt_utils.unique_combination_of_columns` or a hashed surrogate key",
      "Key tests at `severity: error`; reserve `warn` for sources you do not own, with an owner and ticket"
    ],
    implementationNotes: [
      "Under the key column add `data_tests: [unique, not_null]` in the model YAML.",
      "For composite grains, add `dbt_utils.unique_combination_of_columns` with `arguments: {combination_of_columns: [order_id, line_number]}` at the model level.",
      "Run `dbt build` rather than `dbt run` then `dbt test`, so a failing key test skips downstream models.",
      "Use `store_failures: true` on key tests to keep the duplicate rows queryable for debugging.",
      "For enforced contracts, also declare `constraints: [{type: not_null}]`, since platforms like Snowflake enforce not_null but treat primary keys as metadata."
    ],
    antiPatterns: [
      "Adding `unique` without `not_null`, so rows with a NULL key pass silently.",
      "Fixing a failing unique test with `SELECT DISTINCT` instead of finding the join that fans out.",
      "Downgrading the key test to `severity: warn` to unblock a deploy and never revisiting it.",
      "Testing `order_id` as unique after the model's grain moved to order lines, instead of updating the key."
    ],
    triggerPhrases: [
      "duplicate rows in my fact table",
      "how do I test a primary key in dbt",
      "unique test passes but nulls in the key",
      "row counts doubled after a change",
      "what tests should every model have"
    ],
    companionTerms: ["table-grain", "fanout-join", "referential-integrity-test"],
    relatedTerms: ["surrogate-key-hashing", "qualify-deduplication", "model-contracts-enforced", "data-contract"],
    promptRule: "Declare each model's grain and test its key with both unique and not_null at error severity, using a combination test for composite keys.",
    promptAvoid: "unique-only key tests or DISTINCT patches over a failing unique test.",
    demoConfig: {
      archetype: "schema-contract-validator",
      caption: "Change fct_orders and watch the key tests: an additive column passes, a fan-out join or NULL keys block the build, and a warn-only test lets duplicates through unless strict mode is on.",
      baselineSchema: [
        { field: "order_id", type: "STRING", required: true, constraint: "primary key: unique + not_null" },
        { field: "customer_id", type: "STRING", required: true, constraint: "not_null" },
        { field: "order_date", type: "DATE", required: true },
        { field: "amount", type: "NUMERIC(12,2)", required: true, constraint: ">= 0" },
        { field: "promo_code", type: "STRING", required: false }
      ],
      mutations: [
        {
          id: "add-column",
          label: "Add nullable gift_message",
          diffSummary: "+ gift_message: STRING (nullable)",
          severity: "compatible",
          failingChecks: [],
          downstreamImpact: "Grain unchanged at one row per order_id; both key tests pass."
        },
        {
          id: "promo-fanout",
          label: "Join promotions without dedupe",
          diffSummary: "+ LEFT JOIN promotions USING (promo_code), 2 rows for some codes",
          severity: "breaking",
          failingChecks: ["unique_fct_orders_order_id: 214 duplicated order_id values"],
          downstreamImpact: "dbt build skips every model downstream of fct_orders, so marts keep the last good data instead of double-counting promo revenue."
        },
        {
          id: "null-keys",
          label: "Guest checkouts arrive with NULL order_id",
          diffSummary: "~ order_id now NULL for 38 guest-checkout rows",
          severity: "breaking",
          failingChecks: ["not_null_fct_orders_order_id: 38 rows"],
          downstreamImpact: "The unique test still passes because it ignores NULLs; only not_null catches these unjoinable rows."
        },
        {
          id: "grain-change",
          label: "Model grain moves to order lines",
          diffSummary: "~ grain: one row per order_id becomes one row per (order_id, line_number)",
          severity: "breaking",
          failingChecks: ["unique_fct_orders_order_id: 1,906 duplicated order_id values"],
          downstreamImpact: "Not bad data but an undeclared grain change: move the key test to the (order_id, line_number) combination and rename the model so consumers notice."
        },
        {
          id: "warn-severity",
          label: "Key test downgraded to severity: warn",
          diffSummary: "~ unique_fct_orders_order_id: severity error becomes warn",
          severity: "warning",
          failingChecks: ["unique_fct_orders_order_id: WARN 37 duplicates, build continues"],
          downstreamImpact: "Duplicates flow into dashboards with only a log line; acceptable only for a source you do not own, with an owner and a deadline."
        }
      ]
    }
  },
  {
    slug: "referential-integrity-test",
    term: "Referential Integrity (Relationships) Test",
    aka: ["relationships test", "foreign key test", "orphaned rows", "orphan keys"],
    domain: "analytics-engineering",
    short: "Test that every foreign key in a fact matches a row in its dimension so inner joins cannot silently drop revenue.",
    definition: "A relationships test checks that every non-null foreign key in a child model exists in its parent, which warehouses rarely enforce even when the constraint is declared. Orphaned keys are dangerous because an inner join to the dimension quietly removes those fact rows, so totals by any dimension attribute fall short of the fact table total. The fix is twofold: test for orphans, and join facts to dimensions with a LEFT JOIN plus an explicit unknown member so totals always reconcile.",
    voiceLineage: {
      primaryVoice: "Tristan Handy / dbt Labs",
      voiceId: "tristan-handy-dbt",
      traditionNote: "Because cloud warehouses record foreign keys without enforcing them, analytics engineering moved referential integrity from the database engine into declarative tests that run on every build."
    },
    typicalValues: [
      "A `relationships` test on every fact foreign key that points at a conformed dimension",
      "Pair with `not_null` on the key when a missing parent is never valid, because the relationships test skips NULLs",
      "Late-arriving dimensions commonly handled with `severity: warn` plus an unknown-member row, not by ignoring the test"
    ],
    implementationNotes: [
      "Add `data_tests: [{relationships: {arguments: {to: ref('dim_customers'), field: customer_id}}}]` under `fct_orders.customer_id`.",
      "Join facts to dimensions with LEFT JOIN and `COALESCE(d.region, 'Unknown')`, or seed a `-1` unknown member in the dimension.",
      "Use the test's `where` config to scope out known pre-migration history rather than disabling it entirely.",
      "Reconcile `SUM(amount)` grouped by a dimension attribute against the ungrouped fact total in a singular test."
    ],
    antiPatterns: [
      "Using INNER JOIN from fact to dimension in a mart, so orphaned orders disappear from every regional total.",
      "Assuming a declared `foreign_key` constraint is enforced on Snowflake or BigQuery.",
      "Deleting orphaned fact rows to make the test pass instead of fixing the late or missing dimension load.",
      "Relying on the relationships test alone when NULL keys should also fail."
    ],
    triggerPhrases: [
      "regional totals do not add up to the overall total",
      "orders missing after joining to customers",
      "foreign key values with no matching dimension row",
      "how to test relationships between dbt models",
      "inner join dropped rows from the fact table"
    ],
    companionTerms: ["unique-not-null-tests", "conformed-dimension", "fact-vs-dimension-table"],
    relatedTerms: ["late-arriving-data", "star-schema", "chasm-trap", "data-contract"],
    promptRule: "Test every fact foreign key with a relationships test and join to dimensions with LEFT JOIN plus an Unknown member so grouped totals reconcile to the fact total.",
    promptAvoid: "inner joins from facts to dimensions or trusting unenforced foreign key constraints.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "Order O-3 points at customer C-9, which is not in dim_customers: the inner join silently loses 40, the relationships test names the orphan, and a LEFT JOIN with Unknown reconciles to 190.",
      leftTable: {
        name: "fct_orders",
        columns: ["order_id", "customer_id", "amount"],
        rows: [
          ["O-1", "C-1", 50],
          ["O-2", "C-2", 70],
          ["O-3", "C-9", 40],
          ["O-4", "C-3", 30]
        ]
      },
      rightTable: {
        name: "dim_customers",
        columns: ["customer_id", "region"],
        rows: [
          ["C-1", "East"],
          ["C-2", "West"],
          ["C-3", "East"]
        ]
      },
      modes: [
        {
          id: "inner-join",
          label: "INNER JOIN by region",
          sqlSnippet: "SELECT d.region, SUM(f.amount) AS revenue FROM fct_orders f\nJOIN dim_customers d USING (customer_id) GROUP BY 1 ORDER BY 2 DESC;",
          outputColumns: ["region", "revenue"],
          outputRows: [
            ["East", 80],
            ["West", 70]
          ],
          status: "error",
          metricReadout: { label: "Total revenue", value: "150", delta: "-40 vs fact total 190" }
        },
        {
          id: "relationships-test",
          label: "relationships test (compiled)",
          sqlSnippet: "SELECT f.customer_id FROM fct_orders f LEFT JOIN dim_customers d USING (customer_id)\nWHERE f.customer_id IS NOT NULL AND d.customer_id IS NULL;",
          outputColumns: ["customer_id"],
          outputRows: [["C-9"]],
          status: "warn",
          metricReadout: { label: "Orphaned keys", value: "1", delta: "test fails: C-9 has no dimension row" },
          highlightRows: [0]
        },
        {
          id: "left-join-unknown",
          label: "LEFT JOIN + Unknown member",
          sqlSnippet: "SELECT COALESCE(d.region, 'Unknown') AS region, SUM(f.amount) AS revenue FROM fct_orders f\nLEFT JOIN dim_customers d USING (customer_id) GROUP BY 1 ORDER BY 2 DESC;",
          outputColumns: ["region", "revenue"],
          outputRows: [
            ["East", 80],
            ["West", 70],
            ["Unknown", 40]
          ],
          status: "ok",
          metricReadout: { label: "Total revenue", value: "190", delta: "reconciles to fact total" },
          highlightRows: [2]
        }
      ]
    }
  },
  {
    slug: "sql-unit-testing",
    term: "SQL Unit Testing with Mocked Inputs",
    aka: ["dbt unit tests", "mocked model inputs", "given expect tests", "SQL logic tests"],
    domain: "analytics-engineering",
    short: "Feed a model hand-written input rows and assert exact output rows, so logic bugs fail before touching real data.",
    definition: "A SQL unit test replaces a model's upstream refs with a few hand-written rows and compares the model's output to expected rows, so it tests the transformation logic rather than the data. That makes it the right tool for boundaries, NULL handling, CASE branches, date math and window logic, including edge cases that real data has not produced yet. Since dbt 1.8 these tests live in YAML under `unit_tests:` with `given` inputs and `expect` rows, and they belong in development and CI rather than every production run.",
    voiceLineage: {
      primaryVoice: "Tristan Handy / dbt Labs",
      voiceId: "tristan-handy-dbt",
      traditionNote: "Analytics engineering completed its borrowing from software testing by adding fixture-driven unit tests next to data tests, separating whether the logic is right from whether the incoming data is clean."
    },
    typicalValues: [
      "Unit-test models with CASE ladders, regex, date math, window functions or previously reported bugs",
      "A handful of fixture rows per test, each row covering a named edge case (boundary, NULL, empty)",
      "Run in dev and CI; exclude from production builds with `--exclude-resource-type unit_test`"
    ],
    implementationNotes: [
      "Define `unit_tests: - name: test_order_tier_boundaries, model: fct_orders, given: [{input: ref('stg_orders'), rows: [...]}], expect: {rows: [...]}` in a YAML file under `models/`.",
      "Mock every `ref()` and `source()` the model reads as a `given` input, and only the columns the logic needs.",
      "For incremental models, add `overrides: {macros: {is_incremental: true}}` and mock `this` to test the incremental branch.",
      "Run with `dbt test --select test_type:unit` locally, and let CI run them on every PR touching the model."
    ],
    antiPatterns: [
      "Testing logic only against production data, so the boundary case (amount exactly 100) never appears.",
      "Copying the model's SQL into the expected rows calculation, which makes the test tautological.",
      "Writing fixtures that omit NULLs, so the ELSE branch that swallows NULL is never exercised.",
      "Running unit tests in every scheduled production job and paying warehouse compute for static fixtures."
    ],
    triggerPhrases: [
      "how do I test my case when logic",
      "test sql transformation with fake data",
      "edge case broke the model in production",
      "dbt unit test given expect example",
      "boundary condition bug in a sql model"
    ],
    companionTerms: ["golden-queries", "slim-ci-state-defer"],
    relatedTerms: ["null-propagation-three-valued", "data-diff-pr-validation", "eval-harness", "unique-not-null-tests"],
    promptRule: "Unit-test non-trivial SQL logic with mocked given rows covering boundaries and NULLs and exact expected rows, run in dev and CI.",
    promptAvoid: "validating logic only against production data or fixtures without edge cases.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "Three mocked rows cover the boundary (100), a near-miss (99.99) and a NULL: the model as written fails two of three expectations; the fixed CASE passes all three.",
      leftTable: {
        name: "given: ref('stg_orders') (mocked)",
        columns: ["order_id", "amount"],
        rows: [
          ["O-1", 100],
          ["O-2", 99.99],
          ["O-3", "NULL"]
        ]
      },
      rightTable: {
        name: "expect: rows",
        columns: ["order_id", "order_tier"],
        rows: [
          ["O-1", "large"],
          ["O-2", "standard"],
          ["O-3", "unknown"]
        ]
      },
      modes: [
        {
          id: "as-written",
          label: "Model as written (> 100)",
          sqlSnippet: "SELECT order_id,\n  CASE WHEN amount > 100 THEN 'large' ELSE 'standard' END AS order_tier\nFROM {{ ref('stg_orders') }}",
          outputColumns: ["order_id", "order_tier (actual)", "expected"],
          outputRows: [
            ["O-1", "standard", "large"],
            ["O-2", "standard", "standard"],
            ["O-3", "standard", "unknown"]
          ],
          status: "error",
          metricReadout: { label: "Unit test", value: "FAIL", delta: "2 of 3 rows differ" },
          highlightRows: [0, 2]
        },
        {
          id: "fixed",
          label: "Fixed (>= 100, NULL branch)",
          sqlSnippet: "SELECT order_id, CASE WHEN amount IS NULL THEN 'unknown'\n  WHEN amount >= 100 THEN 'large' ELSE 'standard' END AS order_tier\nFROM {{ ref('stg_orders') }}",
          outputColumns: ["order_id", "order_tier (actual)", "expected"],
          outputRows: [
            ["O-1", "large", "large"],
            ["O-2", "standard", "standard"],
            ["O-3", "unknown", "unknown"]
          ],
          status: "ok",
          metricReadout: { label: "Unit test", value: "PASS", delta: "3 of 3 rows match" }
        }
      ]
    }
  },
  {
    slug: "blue-green-wap-deploy",
    term: "Write-Audit-Publish (WAP) & Blue-Green Deploys",
    aka: ["WAP pattern", "blue-green deployment", "schema swap deploy", "audit before publish"],
    domain: "analytics-engineering",
    short: "Build into a hidden copy, run tests there, and atomically swap it live only if every audit passes.",
    definition: "Write-audit-publish builds new data somewhere consumers cannot see it, runs the tests against that copy, and only then publishes it with an atomic switch. Blue-green deploys apply the same idea to a whole schema: build the inactive schema, test it, then swap names so every consumer moves to the new version at once. If the audit fails, consumers keep reading the last good build, which is stale but correct, instead of reading data that tests later flag.",
    voiceLineage: {
      primaryVoice: "Tristan Handy / dbt Labs",
      voiceId: "tristan-handy-dbt",
      traditionNote: "The pattern carries blue-green release practice from application deployment into analytics, treating a data build like a release candidate that must pass checks before traffic is switched to it."
    },
    typicalValues: [
      "Publish step is a metadata operation (schema or table swap, branch fast-forward), not a data copy",
      "Audit covers key tests, row-count and reconciliation checks against the current live version",
      "Keep the previous live version one swap away for instant rollback"
    ],
    implementationNotes: [
      "Point the build target at an inactive schema (for example `analytics_blue`) and run `dbt build` there, tests included.",
      "On success, publish with `ALTER SCHEMA analytics_blue SWAP WITH analytics` on Snowflake, or a branch fast-forward on Iceberg with WAP enabled.",
      "Gate the swap step in the orchestrator on the build's exit code and on reconciliation checks against the live schema.",
      "Make sure grants and views in the swapped schema do not hardcode the old schema name.",
      "Alert on audit failure with the failing test names so the stale-but-correct state is visible, not silent."
    ],
    antiPatterns: [
      "Running `dbt run` into production and `dbt test` afterwards, so bad data is live before tests fail.",
      "Publishing by copying tables with CREATE TABLE AS, which is neither atomic nor cheap.",
      "Swapping schemas while downstream views reference fully qualified names of the inactive schema.",
      "Auditing only that models built, without row-level tests or reconciliation against the live version."
    ],
    triggerPhrases: [
      "bad data reached the dashboard before tests failed",
      "how to test data before it goes live",
      "atomic swap of dbt production schema",
      "roll back a bad dbt deploy",
      "stop consumers seeing a half-built run"
    ],
    companionTerms: ["unique-not-null-tests", "time-travel-snapshots", "slim-ci-state-defer"],
    relatedTerms: ["idempotency", "data-diff-pr-validation", "freshness-sla", "acid-table-formats"],
    promptRule: "Build into an inactive schema or branch, run all tests and reconciliations there, then publish with an atomic swap only on success.",
    promptAvoid: "building in place in production and testing after consumers can already see the data.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "A source re-sends a batch of orders: building in place exposes the duplicates before tests run, while write-audit-publish keeps them in the blue schema until the audit decides.",
      nodes: [
        { id: "src", label: "raw.orders load", layer: "Source" },
        { id: "write", label: "dbt build into analytics_blue", layer: "Write" },
        { id: "audit", label: "tests + reconciliation on blue", layer: "Audit" },
        { id: "publish", label: "ALTER SCHEMA ... SWAP WITH analytics", layer: "Publish" },
        { id: "prod", label: "analytics (live)", layer: "Serving" },
        { id: "bi", label: "dashboards + reverse ETL", layer: "Consumers" }
      ],
      edges: [
        { from: "src", to: "write" },
        { from: "write", to: "audit" },
        { from: "audit", to: "publish" },
        { from: "publish", to: "prod" },
        { from: "prod", to: "bi" }
      ],
      scenarios: [
        {
          id: "in-place",
          label: "Build in place, test afterwards",
          nodeStates: { src: "degraded", write: "skipped", audit: "failed", publish: "skipped", prod: "failed", bi: "degraded" },
          summaryMetric: { label: "Duplicate orders served", value: "2,310" },
          explanation: "Models are rebuilt straight into analytics, so the duplicate batch is live first; the unique test fails afterwards, by which point dashboards and synced CRM fields already show inflated revenue."
        },
        {
          id: "wap-fail",
          label: "WAP: audit fails, publish blocked",
          nodeStates: { src: "degraded", write: "healthy", audit: "failed", publish: "skipped", prod: "healthy", bi: "healthy" },
          summaryMetric: { label: "Duplicate orders served", value: "0" },
          explanation: "The duplicates land only in analytics_blue; the failing unique test blocks the swap, so consumers keep reading the previous audited build, a few hours stale but correct, while the team gets an alert."
        },
        {
          id: "wap-pass",
          label: "WAP: audit passes, atomic swap",
          nodeStates: { src: "healthy", write: "healthy", audit: "healthy", publish: "healthy", prod: "healthy", bi: "healthy" },
          summaryMetric: { label: "Duplicate orders served", value: "0" },
          explanation: "Every check passes on blue, and a single metadata swap moves all consumers to the new build at once, with the old version one swap away for rollback."
        }
      ]
    }
  },
  {
    slug: "slim-ci-state-defer",
    term: "Slim CI & State-Based Deferral",
    aka: ["slim CI", "state:modified+", "dbt defer", "state comparison CI"],
    domain: "analytics-engineering",
    short: "In CI, build only modified models and their children, and resolve unchanged parents to production tables.",
    definition: "Slim CI compares the PR's project against the production manifest and builds only what changed plus everything downstream of it, using the selector `state:modified+`. Deferral fills the gap: any upstream model that was not built in the CI schema resolves to its production relation instead of failing as missing. Together they keep CI fast and cheap while still testing every model a change can affect.",
    voiceLineage: {
      primaryVoice: "Tristan Handy / dbt Labs",
      voiceId: "tristan-handy-dbt",
      traditionNote: "Slim CI applies the incremental build idea from large software monorepos, where only targets affected by a diff are rebuilt and everything else is borrowed from a trusted previous build."
    },
    typicalValues: [
      "`dbt build --select state:modified+ --defer --state prod-artifacts/` as the CI command",
      "Production `manifest.json` refreshed after every successful production deploy",
      "One disposable CI schema per PR, dropped when the PR closes"
    ],
    implementationNotes: [
      "Upload `target/manifest.json` from each production run to storage the CI job can read.",
      "In CI, download it to `prod-artifacts/` and run `dbt build --select state:modified+ --defer --state prod-artifacts/`.",
      "Use `--favor-state` when a stale relation might already exist in the CI schema and should be ignored.",
      "Point the CI target at a per-PR schema (`dbt_ci_pr_<number>`) and drop it on merge or close.",
      "Add `state:modified.contract` checks so breaking changes to contracted models are flagged in the same run."
    ],
    antiPatterns: [
      "Running a full `dbt build` on every PR, rebuilding the whole project to test a one-line change.",
      "Using `--select state:modified+` without `--defer`, so the first modified model fails on missing parents.",
      "Comparing against a manifest from an old production run, so unrelated models show as modified.",
      "Selecting `state:modified` without the trailing `+`, so downstream models that break are never built."
    ],
    triggerPhrases: [
      "dbt ci takes too long",
      "only build changed models in pull requests",
      "ci fails because upstream table does not exist",
      "how does dbt defer work",
      "state modified plus selector"
    ],
    companionTerms: ["dbt-dag-ref-lineage", "data-diff-pr-validation", "blue-green-wap-deploy"],
    relatedTerms: ["sql-unit-testing", "model-contracts-enforced", "query-cost-attribution", "orchestration-dag-scheduling"],
    promptRule: "Run CI as dbt build --select state:modified+ --defer --state <prod manifest> in a per-PR schema.",
    promptAvoid: "full project builds per PR or state selection without deferral.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "A PR edits fct_orders: a full build rebuilds all seven models, state selection without deferral fails on missing parents, and slim CI builds two models while reading the rest from prod.",
      nodes: [
        { id: "stg_orders", label: "stg_orders", layer: "Staging" },
        { id: "stg_customers", label: "stg_customers", layer: "Staging" },
        { id: "int_items", label: "int_order_items", layer: "Intermediate" },
        { id: "fct_orders", label: "fct_orders (modified in PR)", layer: "Marts" },
        { id: "dim_customers", label: "dim_customers", layer: "Marts" },
        { id: "customer_ltv", label: "customer_ltv", layer: "Marts" },
        { id: "rpt_regional", label: "rpt_regional_sales", layer: "Marts" }
      ],
      edges: [
        { from: "stg_orders", to: "int_items" },
        { from: "int_items", to: "fct_orders" },
        { from: "stg_customers", to: "dim_customers" },
        { from: "fct_orders", to: "customer_ltv" },
        { from: "dim_customers", to: "customer_ltv" },
        { from: "dim_customers", to: "rpt_regional" }
      ],
      scenarios: [
        {
          id: "full-build",
          label: "Full dbt build per PR",
          nodeStates: {
            stg_orders: "replaying",
            stg_customers: "replaying",
            int_items: "replaying",
            fct_orders: "replaying",
            dim_customers: "replaying",
            customer_ltv: "replaying",
            rpt_regional: "replaying"
          },
          summaryMetric: { label: "Models built in CI", value: "7 of 7" },
          explanation: "Correct, but every model is rebuilt in the CI schema, so CI time and warehouse credits grow with the project rather than with the change."
        },
        {
          id: "no-defer",
          label: "state:modified+ without --defer",
          nodeStates: {
            stg_orders: "skipped",
            stg_customers: "skipped",
            int_items: "skipped",
            fct_orders: "failed",
            dim_customers: "skipped",
            customer_ltv: "skipped",
            rpt_regional: "skipped"
          },
          summaryMetric: { label: "Models built in CI", value: "0 of 2 selected" },
          explanation: "Only fct_orders and customer_ltv are selected, but ref('int_order_items') resolves to the empty CI schema, so fct_orders fails on a missing relation and customer_ltv is skipped."
        },
        {
          id: "slim-ci",
          label: "state:modified+ --defer --state",
          nodeStates: {
            stg_orders: "skipped",
            stg_customers: "skipped",
            int_items: "skipped",
            fct_orders: "replaying",
            dim_customers: "skipped",
            customer_ltv: "replaying",
            rpt_regional: "skipped"
          },
          summaryMetric: { label: "Models built in CI", value: "2 of 7" },
          explanation: "fct_orders and its child customer_ltv are built and tested in CI; int_order_items and dim_customers are deferred to their production relations, and rpt_regional_sales is untouched because the change cannot reach it."
        }
      ]
    }
  },
  {
    slug: "model-contracts-enforced",
    term: "Enforced Model Contracts & Versioning",
    aka: ["dbt model contracts", "contract enforced", "model versions", "breaking change detection"],
    domain: "analytics-engineering",
    short: "Pin a model's column names and types in YAML so builds fail on drift, and ship breaking changes as new versions.",
    definition: "An enforced contract declares every column's name and data type for a model, and dbt runs a preflight check so the model refuses to build if its SQL returns a different shape. Supported constraints are added to the table DDL, though most cloud warehouses enforce only not_null. When a contracted model must change incompatibly, the change ships as a new model version alongside the old one, with a deprecation date that gives consumers time to migrate.",
    voiceLineage: {
      primaryVoice: "Tristan Handy / dbt Labs",
      voiceId: "tristan-handy-dbt",
      traditionNote: "Model contracts bring API interface discipline into analytics engineering, so a model that others depend on is treated like a published interface with typed fields and explicit versions."
    },
    typicalValues: [
      "Contracts on public models and anything feeding exposures, not on every staging model",
      "Additive columns are non-breaking; removing or renaming a column, changing a data_type or dropping a constraint is breaking",
      "Old versions kept with a `deprecation_date`, commonly one or two release cycles"
    ],
    implementationNotes: [
      "Set `config: {contract: {enforced: true}}` and list every column with `name` and `data_type` (plus `constraints: [{type: not_null}]` where supported).",
      "For incremental contracted models set `on_schema_change: append_new_columns` or `fail`, never `sync_all_columns`.",
      "Ship breaking changes as `versions: [{v: 2}, {v: 1, deprecation_date: ...}]` and keep `latest_version: 1` until consumers opt in with `ref('dim_customers', v=2)`.",
      "Run Slim CI with `state:modified` so dbt compares contracts with production and flags breaking changes before merge."
    ],
    antiPatterns: [
      "Adding a column to the SQL but not the YAML, then disabling the contract when the build fails.",
      "Changing `customer_id` from INT to STRING in place on a model other teams query.",
      "Bumping `latest_version` the same day v2 ships, so every unpinned `ref()` jumps to the breaking version.",
      "Declaring `primary_key` constraints and assuming the warehouse will reject duplicates."
    ],
    triggerPhrases: [
      "column type change broke downstream teams",
      "lock the schema of a dbt model",
      "how to version a dbt model",
      "contract mismatch error in dbt build",
      "safely remove a column other teams use"
    ],
    companionTerms: ["data-contract", "dbt-mesh-public-models", "slim-ci-state-defer"],
    relatedTerms: ["unique-not-null-tests", "metric-registry", "exposure-downstream-tracking", "schema-on-read-vs-write"],
    promptRule: "Enforce contracts on shared models with every column's name and data_type, and ship incompatible changes as a new version with a deprecation date.",
    promptAvoid: "in-place breaking column changes or disabling a contract to make the build pass.",
    demoConfig: {
      archetype: "schema-contract-validator",
      caption: "Mutate the contracted dim_customers: adding a column in both SQL and YAML passes, drift between them or a type change blocks the build, and a versioned removal warns consumers.",
      baselineSchema: [
        { field: "customer_id", type: "INT", required: true, constraint: "not_null (enforced), primary_key (metadata only)" },
        { field: "email", type: "STRING", required: true, constraint: "not_null" },
        { field: "signup_date", type: "DATE", required: true },
        { field: "lifetime_value", type: "NUMERIC(38,2)", required: false }
      ],
      mutations: [
        {
          id: "add-both",
          label: "Add loyalty_tier to SQL and YAML",
          diffSummary: "+ loyalty_tier: STRING (nullable), declared in contract",
          severity: "compatible",
          failingChecks: [],
          downstreamImpact: "Additive change: existing consumers and selects keep working."
        },
        {
          id: "sql-only",
          label: "Add loyalty_tier to SQL only",
          diffSummary: "+ loyalty_tier in model SQL, missing from contract YAML",
          severity: "breaking",
          failingChecks: ["Contract mismatch: number of columns differs (SQL returns 5, contract declares 4)"],
          downstreamImpact: "The preflight check fails before any DDL runs, so the live table is untouched until the YAML is updated."
        },
        {
          id: "type-change",
          label: "customer_id INT becomes STRING",
          diffSummary: "~ customer_id: INT changes to STRING",
          severity: "breaking",
          failingChecks: ["customer_id: data type mismatch (TEXT vs contract INT)", "Breaking change to contracted model detected against production state"],
          downstreamImpact: "Joins in other teams' models would break or silently cast; ship it as v2 instead of editing v1."
        },
        {
          id: "versioned-removal",
          label: "Drop email in v2, deprecate v1",
          diffSummary: "+ versions: v2 without email; v1 kept with deprecation_date",
          severity: "warning",
          failingChecks: ["Consumers of dim_customers v1 receive deprecation warnings"],
          downstreamImpact: "Nothing breaks today: latest_version stays at 1 while consumers opt in with ref('dim_customers', v=2) before the deprecation date."
        }
      ]
    }
  },
  {
    slug: "dbt-mesh-public-models",
    term: "Public vs. Private Model Access (dbt Mesh)",
    aka: ["dbt mesh", "model access modifiers", "cross-project ref", "model groups"],
    domain: "analytics-engineering",
    short: "Mark which models other teams may ref (public) and which are internal (private), so refactors stay local.",
    definition: "Model access splits a project's models into an interface and its internals: private models can be referenced only inside their group, protected models (the default) only inside the project, and public models from any group or project. Cross-project references such as `ref('finance', 'fct_revenue')` only resolve to public models, and dbt raises a parsing error for refs that cross an access boundary. Paired with contracts and versions on the public models, a team can refactor its internals freely without breaking consumers.",
    voiceLineage: {
      primaryVoice: "Tristan Handy / dbt Labs",
      voiceId: "tristan-handy-dbt",
      traditionNote: "Access modifiers bring encapsulation from object-oriented software to analytics DAGs, giving each domain team a small published surface and freedom to change everything behind it."
    },
    typicalValues: [
      "Public surface kept small: contracted, versioned marts that other teams genuinely need",
      "New intermediate models default to `access: private` with an owning `group`",
      "Every public model has an owner, a contract and tests on its key"
    ],
    implementationNotes: [
      "Define `groups:` with an owner, then set `config: {group: finance, access: private}` on internal models (access and group moved under `config` in v1.10).",
      "Mark the interface model `config: {access: public, contract: {enforced: true}}` and version it when it must change incompatibly.",
      "In the consuming project, declare the producer in `dependencies.yml` (dbt platform project dependencies) and use `{{ ref('finance', 'fct_revenue') }}`.",
      "For installed packages, set `restrict-access: true` so only public models can be referenced from outside.",
      "Remember ephemeral models cannot be public, and access controls `ref()` only, not warehouse grants."
    ],
    antiPatterns: [
      "Leaving every model protected in a shared project, so other teams quietly depend on intermediate models.",
      "Marking dozens of models public to unblock one consumer instead of designing one stable interface model.",
      "Assuming `access: public` grants SELECT in the warehouse; grants are configured separately.",
      "Changing columns on a public model without a contract or a new version."
    ],
    triggerPhrases: [
      "another team depends on our internal dbt models",
      "how to split a large dbt project across teams",
      "reference a model from another dbt project",
      "refactor broke a downstream team's model",
      "make a dbt model private"
    ],
    companionTerms: ["model-contracts-enforced", "data-mesh-domain-ownership", "staging-intermediate-marts"],
    relatedTerms: ["data-contract", "dbt-dag-ref-lineage", "exposure-downstream-tracking", "semantic-layer"],
    promptRule: "Expose a small set of contracted, versioned public models per team and keep everything else private to its group.",
    promptAvoid: "cross-team refs to intermediate models or uncontracted public models.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "Finance refactors an internal model: without access rules a marketing report that reached into it breaks in prod; with private access that ref is rejected at parse time, and public changes ship as versions.",
      nodes: [
        { id: "fin_stg", label: "stg_payments", layer: "finance internal" },
        { id: "fin_int", label: "int_payments_reconciled", layer: "finance internal" },
        { id: "fin_fct", label: "fct_revenue (contracted)", layer: "finance interface" },
        { id: "mkt_roi", label: "mart_channel_roi", layer: "marketing" },
        { id: "ops", label: "rpt_payment_ops (refs the internal model)", layer: "marketing" },
        { id: "dash", label: "roi_dashboard", layer: "marketing exposure" }
      ],
      edges: [
        { from: "fin_stg", to: "fin_int" },
        { from: "fin_int", to: "fin_fct" },
        { from: "fin_fct", to: "mkt_roi" },
        { from: "mkt_roi", to: "dash" },
        { from: "fin_int", to: "ops" }
      ],
      scenarios: [
        {
          id: "no-access",
          label: "One project, no access rules",
          nodeStates: { fin_stg: "healthy", fin_int: "replaying", fin_fct: "healthy", mkt_roi: "healthy", ops: "failed", dash: "healthy" },
          summaryMetric: { label: "Breakages reaching prod", value: "1" },
          explanation: "Finance renames columns in int_payments_reconciled; fct_revenue absorbs it behind its contract, but rpt_payment_ops selected from the internal model and fails in the production run."
        },
        {
          id: "private",
          label: "access: private enforced",
          nodeStates: { fin_stg: "healthy", fin_int: "replaying", fin_fct: "healthy", mkt_roi: "healthy", ops: "skipped", dash: "healthy" },
          summaryMetric: { label: "Breakages reaching prod", value: "0" },
          explanation: "The same ref now raises a parsing error in marketing's CI because int_payments_reconciled is private to the finance group, so rpt_payment_ops never deploys and must be rebuilt on fct_revenue."
        },
        {
          id: "versioned",
          label: "Breaking change to fct_revenue as v3",
          nodeStates: { fin_stg: "healthy", fin_int: "healthy", fin_fct: "replaying", mkt_roi: "degraded", ops: "skipped", dash: "healthy" },
          summaryMetric: { label: "Breakages reaching prod", value: "0" },
          explanation: "Finance builds fct_revenue v3 beside v2; mart_channel_roi stays pinned to v2 and only logs a deprecation warning until it migrates, while the rejected rpt_payment_ops is never built."
        }
      ]
    }
  },
  {
    slug: "metricflow-semantic-models",
    term: "Semantic Models, Entities & Measures",
    aka: ["MetricFlow semantic model", "semantic graph entities", "simple metrics", "measures and dimensions"],
    domain: "analytics-engineering",
    short: "Describe each model's entities, dimensions and aggregations so MetricFlow can generate correct joins for any metric.",
    definition: "A semantic model annotates one dbt model with its entities (join keys typed primary, unique, foreign or natural), its dimensions (time or categorical) and its aggregations, which older specs called measures and dbt 1.12 defines as simple metrics. MetricFlow links semantic models through shared entities into a graph and only follows join paths that cannot fan out, so slicing revenue by a customer attribute never double counts. Defining the graph once lets every BI tool and agent ask for a metric by name instead of rewriting the joins.",
    voiceLineage: {
      primaryVoice: "Tristan Handy / dbt Labs",
      voiceId: "tristan-handy-dbt",
      traditionNote: "Semantic models extend the analytics engineering idea of declaring logic once in code, moving join keys and aggregation rules out of BI tools and into a versioned graph that a query compiler can reason over."
    },
    typicalValues: [
      "One semantic model per fact or dimension mart, with exactly one primary entity",
      "Every dimension reachable through a many-to-one entity path from the metric's model",
      "A required default time dimension (`agg_time_dimension`) for every semantic model with metrics"
    ],
    implementationNotes: [
      "On dbt 1.12+, add a `semantic_model:` block to the model YAML with `agg_time_dimension`, and tag columns with `entity: {type: primary, name: order}` or `dimension: {type: categorical}`.",
      "Declare aggregations as simple metrics (`type: simple`, `agg: sum`, `expr: amount`); older projects use a standalone `semantic_models:` file with `measures:`.",
      "Mark `customer_id` as a foreign entity on orders and the primary entity on `dim_customers` so `customer__region` becomes a valid dimension.",
      "Validate with `dbt sl validate` or `mf validate-configs` and query with `dbt sl query --metrics revenue --group-by customer__region`.",
      "Keep many-valued attributes (several addresses per customer) in their own semantic model instead of joining them into the customer entity."
    ],
    antiPatterns: [
      "Joining a multi-row table (customer_addresses) onto the customer key in BI and slicing revenue by it.",
      "Declaring a foreign entity as primary to make a dimension reachable, which hides a fan-out.",
      "Encoding filters and joins inside each BI tool instead of the semantic model, so definitions drift.",
      "Defining the same aggregation as separate metrics in several semantic models with different filters."
    ],
    triggerPhrases: [
      "how do I define entities in metricflow",
      "revenue by region is higher than total revenue",
      "set up dbt semantic layer models",
      "measures versus dimensions in dbt",
      "metric joins are double counting"
    ],
    companionTerms: ["semantic-layer", "metric-registry", "fanout-join"],
    relatedTerms: ["headless-bi", "metric-drift-bi-sprawl", "conformed-dimension", "table-grain"],
    promptRule: "Define metrics on semantic models with typed entities and dimensions, and query them by name so MetricFlow builds only fan-out-safe joins.",
    promptAvoid: "hand-written BI joins or entity types chosen just to make a dimension reachable.",
    demoConfig: {
      archetype: "tree-hierarchy-split",
      caption: "See the orders semantic model, then slice revenue by region two ways: a BI join through customer_addresses inflates both regions, while the entity path keeps the split equal to the total.",
      modes: [
        {
          id: "anatomy",
          label: "Semantic model anatomy",
          root: {
            label: "semantic model on fct_orders",
            value: "grain: one row per order",
            children: [
              {
                label: "Entities",
                value: "join keys",
                children: [
                  { label: "order (order_id)", value: "primary" },
                  { label: "customer (customer_id)", value: "foreign" }
                ]
              },
              {
                label: "Dimensions",
                value: "ways to slice",
                children: [
                  { label: "ordered_at", value: "time, agg_time_dimension" },
                  { label: "status", value: "categorical" }
                ]
              },
              {
                label: "Simple metrics (formerly measures)",
                value: "aggregations",
                children: [
                  { label: "revenue", value: "agg: sum, expr: amount" },
                  { label: "order_count", value: "agg: count_distinct, expr: order_id" }
                ]
              }
            ]
          },
          reconciliationNote: "Entities make the model joinable, dimensions make it sliceable, and aggregations define what can be summed; customer is a foreign entity here and the primary entity on dim_customers."
        },
        {
          id: "bi-join",
          label: "BI join via customer_addresses",
          root: {
            label: "Revenue, fct_orders total",
            value: "$412,000",
            children: [
              { label: "East", value: "$298,000", badge: "+$50,000 from duplicate address rows" },
              { label: "West", value: "$186,000", badge: "+$22,000 from duplicate address rows" }
            ]
          },
          reconciliationNote: "Customers with two addresses repeat every order, so the regional split sums to $484,000 against a $412,000 total."
        },
        {
          id: "metricflow",
          label: "MetricFlow: revenue by customer__region",
          root: {
            label: "metric revenue by customer__region",
            value: "$412,000",
            children: [
              { label: "East", value: "$248,000", badge: "✓ many-to-one via customer entity" },
              { label: "West", value: "$164,000", badge: "✓ many-to-one via customer entity" }
            ]
          },
          reconciliationNote: "Region comes from dim_customers, where customer is the primary entity, so each order joins to exactly one region and the split equals the total."
        }
      ]
    }
  },
  {
    slug: "chasm-trap",
    term: "SQL Chasm Trap",
    aka: ["fact-to-fact join", "multi-fact fanout", "converging many-to-one joins", "cross-fact metric inflation"],
    domain: "analytics-engineering",
    short: "Joining two fact tables through a shared dimension multiplies their rows and inflates both sets of totals.",
    definition: "A chasm trap occurs when two fact tables each relate many-to-one to the same dimension and a query joins both facts through it. For every dimension key, each row of one fact pairs with every row of the other, so both measures are inflated by the other fact's row count. It differs from a simple fanout join, where only the one side of a single one-to-many join is repeated; here both sides inflate at once. The fix is to aggregate each fact to the shared grain separately and then join the aggregates.",
    voiceLineage: {
      primaryVoice: "Tristan Handy / dbt Labs",
      voiceId: "tristan-handy-dbt",
      traditionNote: "The trap was named in dimensional reporting tools, and analytics engineering answers it with grain discipline: aggregate each fact to a shared grain before combining, or let a semantic layer do it."
    },
    typicalValues: [
      "Aggregate each fact to the shared key in its own CTE before joining",
      "Join the per-fact aggregates with FULL OUTER JOIN so keys present in only one fact survive",
      "Reconcile each measure against its own fact total after the combined query"
    ],
    implementationNotes: [
      "Write `WITH o AS (SELECT customer_id, SUM(amount) ... GROUP BY 1), r AS (SELECT customer_id, SUM(refund_amt) ... GROUP BY 1)` and join `o` to `r`.",
      "Use `FULL OUTER JOIN` plus `COALESCE` on the key so customers with only orders or only refunds are kept.",
      "Add a singular test asserting `SUM(order_amt)` in the combined model equals `SUM(amount)` in `orders`.",
      "In a semantic layer, define each measure on its own fact semantic model and let the engine aggregate before joining."
    ],
    antiPatterns: [
      "Writing `FROM dim_customers c JOIN orders o ... JOIN refunds r ...` and summing both facts in one GROUP BY.",
      "Patching the inflation with `SUM(DISTINCT amount)`, which also collapses legitimately equal amounts.",
      "Dividing by `COUNT(DISTINCT refund_id)` to undo the multiplication in one measure but not the other.",
      "Treating it as a fanout fix on one side only, leaving the other fact still multiplied."
    ],
    triggerPhrases: [
      "orders and refunds totals both too high",
      "joining two fact tables on customer id",
      "combining sales and returns in one query",
      "net revenue per customer is inflated",
      "metrics from two tables double counted"
    ],
    companionTerms: ["fanout-join", "table-grain", "fact-vs-dimension-table"],
    relatedTerms: ["metricflow-semantic-models", "conformed-dimension", "bridge-table-many-to-many", "referential-integrity-test"],
    promptRule: "Aggregate each fact table to the shared dimension key separately, then FULL OUTER JOIN the aggregates and reconcile each measure to its own fact total.",
    promptAvoid: "joining two facts through a dimension and summing both in one GROUP BY.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "Orders and refunds both join through dim_customers (holding C-1 and C-2): C-1's 2 orders x 2 refunds make 4 rows, doubling both of C-1's totals until each fact is aggregated first.",
      leftTable: {
        name: "orders",
        columns: ["order_id", "customer_id", "amount"],
        rows: [
          ["O-1", "C-1", 100],
          ["O-2", "C-1", 50],
          ["O-3", "C-2", 80]
        ]
      },
      rightTable: {
        name: "refunds",
        columns: ["refund_id", "customer_id", "refund_amt"],
        rows: [
          ["R-1", "C-1", 20],
          ["R-2", "C-1", 10],
          ["R-3", "C-2", 15]
        ]
      },
      modes: [
        {
          id: "joined-rows",
          label: "Rows after joining both facts",
          sqlSnippet: "SELECT c.customer_id, o.order_id, r.refund_id, o.amount, r.refund_amt FROM dim_customers c\nJOIN orders o USING (customer_id) JOIN refunds r USING (customer_id) ORDER BY 1, 2, 3;",
          outputColumns: ["customer_id", "order_id", "refund_id", "amount", "refund_amt"],
          outputRows: [
            ["C-1", "O-1", "R-1", 100, 20],
            ["C-1", "O-1", "R-2", 100, 10],
            ["C-1", "O-2", "R-1", 50, 20],
            ["C-1", "O-2", "R-2", 50, 10],
            ["C-2", "O-3", "R-3", 80, 15]
          ],
          status: "error",
          metricReadout: { label: "Joined rows", value: "5", delta: "from 3 orders and 3 refunds" },
          highlightRows: [0, 1, 2, 3]
        },
        {
          id: "naive-sum",
          label: "SUM both facts in one GROUP BY",
          sqlSnippet: "SELECT c.customer_id, SUM(o.amount) AS order_amt, SUM(r.refund_amt) AS refund_amt FROM dim_customers c\nJOIN orders o USING (customer_id) JOIN refunds r USING (customer_id) GROUP BY 1 ORDER BY 1;",
          outputColumns: ["customer_id", "order_amt", "refund_amt"],
          outputRows: [
            ["C-1", 300, 60],
            ["C-2", 80, 15]
          ],
          status: "error",
          metricReadout: { label: "Net revenue", value: "305", delta: "+120 vs true 185 (230 - 45)" },
          highlightRows: [0]
        },
        {
          id: "aggregate-first",
          label: "Aggregate each fact, then join",
          sqlSnippet: "WITH o AS (SELECT customer_id, SUM(amount) AS order_amt FROM orders GROUP BY 1),\n     r AS (SELECT customer_id, SUM(refund_amt) AS refund_amt FROM refunds GROUP BY 1)\nSELECT COALESCE(o.customer_id, r.customer_id) AS customer_id, order_amt, refund_amt\nFROM o FULL OUTER JOIN r ON o.customer_id = r.customer_id ORDER BY 1;",
          outputColumns: ["customer_id", "order_amt", "refund_amt"],
          outputRows: [
            ["C-1", 150, 30],
            ["C-2", 80, 15]
          ],
          status: "ok",
          metricReadout: { label: "Net revenue", value: "185", delta: "230 - 45, matches each fact total" }
        }
      ]
    }
  },
  {
    slug: "null-propagation-three-valued",
    term: "Three-Valued Logic & NULL Propagation",
    aka: ["SQL NULL semantics", "NOT IN with NULL", "IS DISTINCT FROM", "UNKNOWN in WHERE"],
    domain: "analytics-engineering",
    short: "SQL comparisons with NULL return UNKNOWN, so filters silently drop rows and NOT IN can return nothing.",
    definition: "SQL predicates have three outcomes: TRUE, FALSE and UNKNOWN, and any comparison involving NULL yields UNKNOWN, which WHERE treats like FALSE. A filter such as `status <> 'cancelled'` therefore also removes every row whose status is NULL, and `NOT IN` against a list containing a NULL returns no rows at all. Arithmetic propagates the same way, so `amount + discount` is NULL whenever either side is. Null-safe operators, explicit COALESCE and NOT EXISTS make the intended behavior explicit.",
    voiceLineage: {
      primaryVoice: "Tristan Handy / dbt Labs",
      voiceId: "tristan-handy-dbt",
      traditionNote: "Relational theory gave SQL a third truth value for missing data, and analytics engineering treats its silent row loss as a correctness risk to test for rather than an edge case to remember."
    },
    typicalValues: [
      "Use `IS DISTINCT FROM` (or `COALESCE(col, 'unknown') <> ...`) for inequality filters on nullable columns",
      "Prefer `NOT EXISTS` over `NOT IN` whenever the subquery column is nullable",
      "Test nullable filter columns with `not_null` or `accepted_values` so NULLs are a decision, not an accident"
    ],
    implementationNotes: [
      "Rewrite `WHERE status <> 'cancelled'` as `WHERE status IS DISTINCT FROM 'cancelled'` when NULL status should be kept.",
      "Replace `col NOT IN (SELECT ...)` with `NOT EXISTS (SELECT 1 FROM x WHERE x.key = o.key)`.",
      "Wrap additive terms that may be missing, as in `amount + COALESCE(discount, 0)`, and say so in a comment.",
      "Add a unit test with a NULL row in the fixture for every model that filters or compares a nullable column.",
      "Reconcile filtered counts: rows kept + rows excluded + rows with NULL must equal the input row count."
    ],
    antiPatterns: [
      "Writing `WHERE status != 'cancelled'` and losing every order whose status is still NULL.",
      "Using `NOT IN (SELECT customer_id FROM excluded_customers)` when that column contains a NULL.",
      "Checking `col = NULL` instead of `col IS NULL`.",
      "Wrapping every column in COALESCE(col, 0), turning unknown values into fake zeros in averages."
    ],
    triggerPhrases: [
      "where clause dropping rows with nulls",
      "not in subquery returns no rows",
      "row count lower than expected after a filter",
      "null comparison in sql filter",
      "sum is null when one column is null"
    ],
    companionTerms: ["sql-unit-testing", "unique-not-null-tests"],
    relatedTerms: ["referential-integrity-test", "qualify-deduplication", "date-spine-gap-filling", "data-contract"],
    promptRule: "Treat every nullable column in a predicate explicitly: IS DISTINCT FROM or COALESCE for inequality, NOT EXISTS instead of NOT IN.",
    promptAvoid: "<> or NOT IN filters on nullable columns without handling NULL.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "O-3 has a NULL status and the exclusion list holds a NULL: a plain <> drops O-3, NOT IN returns nothing, and the null-safe forms return exactly the intended rows.",
      leftTable: {
        name: "orders",
        columns: ["order_id", "customer_id", "status", "amount"],
        rows: [
          ["O-1", "C-1", "shipped", 50],
          ["O-2", "C-2", "cancelled", 30],
          ["O-3", "C-3", "NULL", 40],
          ["O-4", "C-9", "shipped", 20]
        ]
      },
      rightTable: {
        name: "excluded_customers",
        columns: ["customer_id"],
        rows: [["C-9"], ["NULL"]]
      },
      modes: [
        {
          id: "not-equal",
          label: "status <> 'cancelled'",
          sqlSnippet: "SELECT order_id, status, amount FROM orders WHERE status <> 'cancelled';",
          outputColumns: ["order_id", "status", "amount"],
          outputRows: [
            ["O-1", "shipped", 50],
            ["O-4", "shipped", 20]
          ],
          status: "error",
          metricReadout: { label: "Non-cancelled revenue", value: "70", delta: "-40: O-3 dropped as UNKNOWN" }
        },
        {
          id: "distinct-from",
          label: "status IS DISTINCT FROM 'cancelled'",
          sqlSnippet: "SELECT order_id, status, amount FROM orders WHERE status IS DISTINCT FROM 'cancelled';",
          outputColumns: ["order_id", "status", "amount"],
          outputRows: [
            ["O-1", "shipped", 50],
            ["O-3", "NULL", 40],
            ["O-4", "shipped", 20]
          ],
          status: "ok",
          metricReadout: { label: "Non-cancelled revenue", value: "110", delta: "NULL status kept" },
          highlightRows: [1]
        },
        {
          id: "not-in",
          label: "NOT IN (list with a NULL)",
          sqlSnippet: "SELECT order_id, customer_id FROM orders o\nWHERE o.customer_id NOT IN (SELECT customer_id FROM excluded_customers);",
          outputColumns: ["order_id", "customer_id"],
          outputRows: [],
          status: "error",
          metricReadout: { label: "Orders kept", value: "0 of 4", delta: "expected 3: O-1 to O-3 compare UNKNOWN, O-4 FALSE" }
        },
        {
          id: "not-exists",
          label: "NOT EXISTS",
          sqlSnippet: "SELECT order_id, customer_id FROM orders o WHERE NOT EXISTS\n  (SELECT 1 FROM excluded_customers x WHERE x.customer_id = o.customer_id);",
          outputColumns: ["order_id", "customer_id"],
          outputRows: [
            ["O-1", "C-1"],
            ["O-2", "C-2"],
            ["O-3", "C-3"]
          ],
          status: "ok",
          metricReadout: { label: "Orders kept", value: "3 of 4", delta: "only C-9 excluded" }
        }
      ]
    }
  },
  {
    slug: "window-function-framing",
    term: "Window Function Frames (ROWS vs. RANGE)",
    aka: ["ROWS vs RANGE", "window frame clause", "default window frame", "running total frame"],
    domain: "analytics-engineering",
    short: "Declare the window frame explicitly; the default RANGE frame lumps tied ORDER BY values into one running total.",
    definition: "A window function's frame decides which rows around the current row feed the aggregate. With an ORDER BY and no frame clause, most engines default to RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW, which treats every row sharing the current ORDER BY value as a peer and includes all of them at once. ROWS counts physical rows instead, so it gives a true row-by-row running total, but only a unique tiebreaker in the ORDER BY makes that row order repeatable.",
    voiceLineage: {
      primaryVoice: "Tristan Handy / dbt Labs",
      voiceId: "tristan-handy-dbt",
      traditionNote: "Analytics engineering treats window logic as code that must state its assumptions, so the frame and the tiebreaker are written out rather than left to engine defaults that silently change results on tied keys."
    },
    typicalValues: [
      "Aggregate window functions (SUM, COUNT, AVG) with ORDER BY and no frame default to RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW in ANSI SQL, Postgres, Snowflake and BigQuery",
      "Row-by-row running totals: `ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW` with a unique key as the last ORDER BY column",
      "Rolling N-day metrics: `ROWS BETWEEN N-1 PRECEDING AND CURRENT ROW` is only correct on a gap-free daily grain; otherwise fill a date spine first or use a RANGE interval frame where the engine supports it"
    ],
    implementationNotes: [
      "Always write the frame: `SUM(amount) OVER (PARTITION BY customer_id ORDER BY order_ts, order_id ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW)`.",
      "End every window ORDER BY with a unique column (`order_id`, an event sequence) so ROWS frames, `LAG` and `ROW_NUMBER` return the same rows on every run.",
      "For `LAST_VALUE`, write `ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING`: Postgres and BigQuery default to a frame that stops at the current row and its peers, while Snowflake defaults to the whole partition, so only the explicit frame is portable.",
      "Aggregate to one row per day on a date spine before computing rolling N-day windows with ROWS.",
      "Add a SQL unit test with deliberately tied timestamps and assert the expected running total on each row."
    ],
    antiPatterns: [
      "Writing `SUM(amount) OVER (ORDER BY order_day)` for a per-order running total and getting the same value on every order placed that day.",
      "Using `ROWS BETWEEN 6 PRECEDING AND CURRENT ROW` as a 7-day average on data with missing days, so the window silently spans more than a week.",
      "Calling `LAST_VALUE` without a frame and getting the current row's value on Postgres or BigQuery, then a different answer when the model moves to Snowflake.",
      "Ordering by a non-unique timestamp, so tied rows swap running totals between runs and data diffs flap."
    ],
    triggerPhrases: [
      "running total repeats for the same day",
      "cumulative sum jumps on tied timestamps",
      "rolling 7 day average looks wrong",
      "last_value returns the current row",
      "window function results change between runs",
      "rows between versus range between"
    ],
    companionTerms: ["qualify-deduplication", "date-spine-gap-filling"],
    relatedTerms: ["sql-unit-testing", "sessionization", "null-propagation-three-valued", "data-diff-pr-validation"],
    promptRule: "Write every window frame explicitly (ROWS for row-by-row totals, RANGE for peer groups) and end the window ORDER BY with a unique tiebreaker.",
    promptAvoid: "relying on the default frame or ordering windows by non-unique timestamps.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "O-2 and O-3 share 2026-06-02: the default RANGE frame credits both with 60, ROWS without a tiebreaker can swap them, and ROWS plus order_id gives one stable total per row.",
      leftTable: {
        name: "payments",
        columns: ["order_day", "order_id", "amount"],
        rows: [
          ["2026-06-01", "O-1", 10],
          ["2026-06-02", "O-2", 20],
          ["2026-06-02", "O-3", 30],
          ["2026-06-03", "O-4", 40]
        ]
      },
      modes: [
        {
          id: "default-range",
          label: "No frame (implicit RANGE)",
          sqlSnippet: "SUM(amount) OVER (ORDER BY order_day) AS running_total",
          outputColumns: ["order_day", "order_id", "amount", "running_total"],
          outputRows: [
            ["2026-06-01", "O-1", 10, 10],
            ["2026-06-02", "O-2", 20, 60],
            ["2026-06-02", "O-3", 30, 60],
            ["2026-06-03", "O-4", 40, 100]
          ],
          status: "warn",
          metricReadout: { label: "Running total at O-2", value: "60", delta: "+30: peer O-3 counted early" },
          highlightRows: [1, 2]
        },
        {
          id: "rows-no-tiebreak",
          label: "ROWS, ORDER BY order_day only",
          sqlSnippet: "SUM(amount) OVER (ORDER BY order_day\n  ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS running_total",
          outputColumns: ["order_day", "order_id", "amount", "running_total"],
          outputRows: [
            ["2026-06-01", "O-1", 10, 10],
            ["2026-06-02", "O-2", 20, "30 or 60"],
            ["2026-06-02", "O-3", 30, "60 or 40"],
            ["2026-06-03", "O-4", 40, 100]
          ],
          status: "warn",
          metricReadout: { label: "Running total at O-2", value: "30 or 60", delta: "tie order is arbitrary per run" },
          highlightRows: [1, 2]
        },
        {
          id: "rows-tiebreak",
          label: "ROWS + order_id tiebreaker",
          sqlSnippet: "SUM(amount) OVER (ORDER BY order_day, order_id\n  ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS running_total",
          outputColumns: ["order_day", "order_id", "amount", "running_total"],
          outputRows: [
            ["2026-06-01", "O-1", 10, 10],
            ["2026-06-02", "O-2", 20, 30],
            ["2026-06-02", "O-3", 30, 60],
            ["2026-06-03", "O-4", 40, 100]
          ],
          status: "ok",
          metricReadout: { label: "Running total at O-2", value: "30", delta: "same value on every run" }
        }
      ]
    }
  },
  {
    slug: "qualify-deduplication",
    term: "Deterministic Deduplication (ROW_NUMBER / QUALIFY)",
    aka: ["ROW_NUMBER dedup", "QUALIFY clause", "latest record per key", "dedupe CDC rows"],
    domain: "analytics-engineering",
    short: "Keep one row per key with ROW_NUMBER over a fully ordered window, filtered with QUALIFY or a CTE.",
    definition: "Deduplication picks exactly one surviving row per business key, usually the latest version, by numbering the rows within each key and keeping row 1. It is deterministic only when the ORDER BY inside the window fully orders each key's rows, so ties on the main timestamp are broken by a load timestamp, log sequence or other unique column. QUALIFY filters on the window result in one statement on Snowflake, BigQuery, Databricks and DuckDB; elsewhere the same logic sits in a CTE filtered on the row number.",
    voiceLineage: {
      primaryVoice: "Tristan Handy / dbt Labs",
      voiceId: "tristan-handy-dbt",
      traditionNote: "Analytics engineering treats deduplication as a declared grain rule enforced once in the staging layer, so every downstream model inherits one row per key instead of re-solving duplicates with ad hoc DISTINCT."
    },
    typicalValues: [
      "One `ROW_NUMBER() ... = 1` dedup per source, done once in staging",
      "Window ORDER BY ends with a unique tiebreaker such as `_loaded_at`, a CDC log sequence number or a file row offset",
      "Every dedup followed by a `unique` test on the key it claims to enforce"
    ],
    implementationNotes: [
      "`SELECT * FROM {{ source('crm', 'customers') }} QUALIFY ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY updated_at DESC, _loaded_at DESC) = 1`.",
      "On engines without QUALIFY, compute `ROW_NUMBER() OVER (...) AS rn` in a CTE and filter `WHERE rn = 1` outside it.",
      "Use ROW_NUMBER, not RANK or DENSE_RANK, which return several rows per key when the ORDER BY ties.",
      "Pick the tiebreaker from the source's real ordering guarantee (CDC LSN, Kafka offset, ingestion timestamp), not from an arbitrary column.",
      "Add a `unique` test on the partition key and compare the model's row count with `COUNT(DISTINCT customer_id)` in the source."
    ],
    antiPatterns: [
      "Using `SELECT DISTINCT *` to dedupe, which keeps every version because metadata columns like `_loaded_at` differ.",
      "Ordering only by `updated_at DESC`, so tied versions are picked arbitrarily and the surviving row changes between runs.",
      "Filtering on `RANK() = 1`, which keeps both rows when the timestamps tie.",
      "Ordering ascending by mistake and keeping the oldest version of every key.",
      "Re-deduplicating in every mart instead of once in staging."
    ],
    triggerPhrases: [
      "duplicate rows from cdc source",
      "keep latest record per customer",
      "dedup gives different results each run",
      "select distinct not removing duplicates",
      "how to use qualify row_number",
      "unique test failing on staging model"
    ],
    companionTerms: ["unique-not-null-tests", "staging-intermediate-marts", "window-function-framing"],
    relatedTerms: ["change-data-capture", "upsert-merge-semantics", "surrogate-key-hashing", "exactly-once-semantics"],
    promptRule: "Deduplicate once in staging with ROW_NUMBER() OVER (PARTITION BY key ORDER BY version DESC, unique tiebreaker DESC) = 1 and assert the key with a unique test.",
    promptAvoid: "SELECT DISTINCT, RANK-based filters or window orders that can tie.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "C-2 has two versions with the same updated_at: DISTINCT keeps all five rows, ordering by updated_at alone picks C-2's status arbitrarily, and a _loaded_at tiebreaker returns one stable row per customer.",
      leftTable: {
        name: "raw_customers",
        columns: ["customer_id", "status", "updated_at", "_loaded_at"],
        rows: [
          ["C-1", "trial", "2026-05-01 10:00", "2026-05-01 10:05"],
          ["C-1", "active", "2026-05-03 09:00", "2026-05-03 09:02"],
          ["C-2", "active", "2026-05-02 08:00", "2026-05-02 08:01"],
          ["C-2", "closed", "2026-05-02 08:00", "2026-05-02 08:03"],
          ["C-3", "active", "2026-05-04 12:00", "2026-05-04 12:01"]
        ]
      },
      modes: [
        {
          id: "distinct",
          label: "SELECT DISTINCT *",
          sqlSnippet: "SELECT DISTINCT * FROM raw_customers;",
          outputColumns: ["customer_id", "status", "updated_at", "_loaded_at"],
          outputRows: [
            ["C-1", "trial", "2026-05-01 10:00", "2026-05-01 10:05"],
            ["C-1", "active", "2026-05-03 09:00", "2026-05-03 09:02"],
            ["C-2", "active", "2026-05-02 08:00", "2026-05-02 08:01"],
            ["C-2", "closed", "2026-05-02 08:00", "2026-05-02 08:03"],
            ["C-3", "active", "2026-05-04 12:00", "2026-05-04 12:01"]
          ],
          status: "error",
          metricReadout: { label: "Rows for 3 customers", value: "5", delta: "+2 old or tied versions survive" },
          highlightRows: [0, 2]
        },
        {
          id: "no-tiebreak",
          label: "ROW_NUMBER by updated_at only",
          sqlSnippet: "SELECT * FROM raw_customers\nQUALIFY ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY updated_at DESC) = 1;",
          outputColumns: ["customer_id", "status", "updated_at", "_loaded_at"],
          outputRows: [
            ["C-1", "active", "2026-05-03 09:00", "2026-05-03 09:02"],
            ["C-2", "active or closed", "2026-05-02 08:00", "2026-05-02 08:01 or 08:03"],
            ["C-3", "active", "2026-05-04 12:00", "2026-05-04 12:01"]
          ],
          status: "warn",
          metricReadout: { label: "C-2 status", value: "active or closed", delta: "tie on updated_at: arbitrary pick per run" },
          highlightRows: [1]
        },
        {
          id: "tiebreak",
          label: "ROW_NUMBER + _loaded_at tiebreaker",
          sqlSnippet: "SELECT * FROM raw_customers\nQUALIFY ROW_NUMBER() OVER (PARTITION BY customer_id\n  ORDER BY updated_at DESC, _loaded_at DESC) = 1;",
          outputColumns: ["customer_id", "status", "updated_at", "_loaded_at"],
          outputRows: [
            ["C-1", "active", "2026-05-03 09:00", "2026-05-03 09:02"],
            ["C-2", "closed", "2026-05-02 08:00", "2026-05-02 08:03"],
            ["C-3", "active", "2026-05-04 12:00", "2026-05-04 12:01"]
          ],
          status: "ok",
          metricReadout: { label: "Rows for 3 customers", value: "3", delta: "same row kept on every run" },
          highlightRows: [1]
        }
      ]
    }
  },
  {
    slug: "date-spine-gap-filling",
    term: "Date Spine & Zero-Fill Reporting",
    aka: ["date spine", "calendar table", "zero-fill missing days", "dbt_utils.date_spine"],
    domain: "analytics-engineering",
    short: "Left join metrics onto a complete calendar and COALESCE to zero so empty days appear and averages stay honest.",
    definition: "Grouping facts by date only returns days that had activity, so days with no orders vanish from charts, rolling windows and averages. A date spine is a generated table with one row per period across the reporting range, and joining facts onto it with a LEFT JOIN and wrapping additive aggregates in COALESCE turns missing days into explicit zeros. The spine must be the left side of the join, and filters on the fact table belong in the join condition or a pre-filtered CTE so the empty days are not dropped again.",
    voiceLineage: {
      primaryVoice: "Tristan Handy / dbt Labs",
      voiceId: "tristan-handy-dbt",
      traditionNote: "Analytics engineering treats the calendar as a modeled dimension rather than an accident of the data, so reporting grain comes from a generated spine instead of whichever days happened to have events."
    },
    typicalValues: [
      "One spine row per period across the reporting range, commonly from a fixed start date to the current date plus any forecast horizon",
      "`COALESCE(SUM(x), 0)` for additive measures and `COUNT(fact.id)` (never `COUNT(*)`) for counts after the spine join",
      "Rolling N-day windows computed only after the zero-fill, so each frame holds exactly N days"
    ],
    implementationNotes: [
      "Generate the spine once as a table with `{{ dbt_utils.date_spine(datepart='day', start_date=..., end_date=...) }}`, `GENERATE_DATE_ARRAY` (BigQuery) or `GENERATOR` (Snowflake).",
      "Select from the spine and left join the facts: `FROM date_spine d LEFT JOIN orders o ON o.order_date = d.date_day`.",
      "Put fact filters (status, channel) in the ON clause or a filtered CTE; a WHERE on `o.` columns turns the LEFT JOIN back into an inner join.",
      "For per-entity series, cross join the spine with the entity list first (store x day), then left join the facts.",
      "For ratios, zero-fill numerator and denominator, then divide with `NULLIF(denominator, 0)` so empty days show NULL rather than a fake 0%."
    ],
    antiPatterns: [
      "Charting `GROUP BY order_date` straight from facts, so empty days disappear and the line interpolates across them.",
      "Joining the spine but averaging un-coalesced NULLs, which AVG skips, so the average still ignores empty days.",
      "Using `COUNT(*)` after the spine join, which reports one order on days that had none.",
      "Filtering `WHERE o.status = 'paid'` after the LEFT JOIN, which drops every empty day again.",
      "Running a 7-row rolling window on sparse data and labeling it a 7-day average."
    ],
    triggerPhrases: [
      "missing days in my daily chart",
      "days with no sales not showing",
      "average daily revenue looks too high",
      "fill gaps with zero in sql",
      "rolling average skips empty days",
      "generate a calendar table in dbt"
    ],
    companionTerms: ["window-function-framing", "null-propagation-three-valued"],
    relatedTerms: ["periodic-snapshot-fact", "semantic-layer", "cohort-retention", "fanout-join"],
    promptRule: "Build reporting series from a date spine LEFT JOIN facts, COALESCE additive measures to 0, and count fact keys rather than rows.",
    promptAvoid: "grouping facts by date alone or averaging over days that were never filled.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "No orders on 2026-06-02 or 06-04: grouping by date hides them, a spine without COALESCE leaves NULLs that AVG skips, and the zero-filled spine gives the true daily average of 28.",
      leftTable: {
        name: "orders",
        columns: ["order_date", "order_id", "amount"],
        rows: [
          ["2026-06-01", "O-1", 50],
          ["2026-06-01", "O-2", 30],
          ["2026-06-03", "O-3", 40],
          ["2026-06-05", "O-4", 20]
        ]
      },
      rightTable: {
        name: "date_spine",
        columns: ["date_day"],
        rows: [["2026-06-01"], ["2026-06-02"], ["2026-06-03"], ["2026-06-04"], ["2026-06-05"]]
      },
      modes: [
        {
          id: "group-only",
          label: "GROUP BY order_date",
          sqlSnippet: "SELECT order_date, SUM(amount) AS revenue\nFROM orders GROUP BY 1;",
          outputColumns: ["order_date", "revenue"],
          outputRows: [
            ["2026-06-01", 80],
            ["2026-06-03", 40],
            ["2026-06-05", 20]
          ],
          status: "error",
          metricReadout: { label: "AVG(revenue) per day", value: "46.67", delta: "+67% vs 28: two empty days missing" }
        },
        {
          id: "spine-null",
          label: "Spine, no COALESCE",
          sqlSnippet: "SELECT d.date_day, SUM(o.amount) AS revenue\nFROM date_spine d LEFT JOIN orders o ON o.order_date = d.date_day\nGROUP BY 1;",
          outputColumns: ["date_day", "revenue"],
          outputRows: [
            ["2026-06-01", 80],
            ["2026-06-02", "NULL"],
            ["2026-06-03", 40],
            ["2026-06-04", "NULL"],
            ["2026-06-05", 20]
          ],
          status: "warn",
          metricReadout: { label: "AVG(revenue) per day", value: "46.67", delta: "AVG skips the NULL days" },
          highlightRows: [1, 3]
        },
        {
          id: "zero-fill",
          label: "Spine + COALESCE + COUNT(key)",
          sqlSnippet: "SELECT d.date_day, COALESCE(SUM(o.amount), 0) AS revenue, COUNT(o.order_id) AS orders\nFROM date_spine d LEFT JOIN orders o ON o.order_date = d.date_day\nGROUP BY 1;",
          outputColumns: ["date_day", "revenue", "orders"],
          outputRows: [
            ["2026-06-01", 80, 2],
            ["2026-06-02", 0, 0],
            ["2026-06-03", 40, 1],
            ["2026-06-04", 0, 0],
            ["2026-06-05", 20, 1]
          ],
          status: "ok",
          metricReadout: { label: "AVG(revenue) per day", value: "28.00", delta: "140 over 5 days" },
          highlightRows: [1, 3]
        }
      ]
    }
  },
  {
    slug: "asof-join",
    term: "ASOF Join (Point-in-Time Lookup)",
    aka: ["as-of join", "point-in-time join", "MATCH_CONDITION join", "latest value before timestamp"],
    domain: "analytics-engineering",
    short: "Match each event to the latest price or attribute version in force at its timestamp, exactly one row per event.",
    definition: "An ASOF join pairs each left-side row with the single closest right-side row in time, typically the latest price, rate or attribute version that started at or before the event. It replaces two common mistakes: joining every event to today's value, and a range join on the start date alone that matches every earlier version and fans out. Snowflake, DuckDB and ClickHouse support it natively; elsewhere the same result comes from a range join bounded by valid_from and valid_to.",
    voiceLineage: {
      primaryVoice: "Tristan Handy / dbt Labs",
      voiceId: "tristan-handy-dbt",
      traditionNote: "Point-in-time correctness is an analytics engineering habit shared with tick-data analysis and ML feature stores: every fact is enriched with the state of the world when it happened, never the state at query time."
    },
    typicalValues: [
      "Match direction `event_ts >= valid_from` for the last known value; `<=` only when you want the next upcoming value",
      "Exactly one output row per left row; a row-count assertion against the left table catches fanout",
      "Snowflake null-pads unmatched left rows like a LEFT JOIN; DuckDB needs `ASOF LEFT JOIN` for the same behavior"
    ],
    implementationNotes: [
      "Snowflake: `FROM orders o ASOF JOIN sku_prices p MATCH_CONDITION (o.ordered_at >= p.valid_from) ON o.sku = p.sku`.",
      "DuckDB: `FROM orders o ASOF LEFT JOIN sku_prices p ON o.sku = p.sku AND o.ordered_at >= p.valid_from`.",
      "Without native support, derive `valid_to` with `LEAD(valid_from) OVER (PARTITION BY sku ORDER BY valid_from)` and join on `ordered_at >= valid_from AND ordered_at < COALESCE(valid_to, '9999-12-31')`.",
      "Keep the right side unique per key and timestamp; tied versions make the matched row nondeterministic.",
      "Test that the joined model's row count equals the left table's row count."
    ],
    antiPatterns: [
      "Joining historical orders to the current price row, restating past revenue at today's price.",
      "Range-joining on `ordered_at >= valid_from` with no upper bound, which matches every earlier version and multiplies rows.",
      "Using `>` instead of `>=` in the match condition, so an event at the exact change time gets the previous version.",
      "Using an inner-only ASOF variant and silently dropping events that predate the first version."
    ],
    triggerPhrases: [
      "join price at time of order",
      "point in time lookup in sql",
      "historical orders using current price",
      "join to latest value before timestamp",
      "range join duplicating order rows",
      "asof join in snowflake"
    ],
    companionTerms: ["scd-type-2", "fanout-join"],
    relatedTerms: ["bi-temporal-modeling", "data-leakage", "event-time-vs-processing-time", "late-arriving-data"],
    promptRule: "Enrich each event with the version valid at its timestamp via ASOF JOIN (or a range join bounded by valid_from and valid_to) and assert one output row per event.",
    promptAvoid: "joining history to current values or open-ended range joins that fan out.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "Three SKU-7 orders fall in three price periods: today's price restates history, an open-ended range join fans out to six rows, and ASOF picks the one price in force at each order.",
      leftTable: {
        name: "orders",
        columns: ["order_id", "sku", "ordered_at", "qty"],
        rows: [
          ["O-1", "SKU-7", "2026-05-10", 2],
          ["O-2", "SKU-7", "2026-05-20", 1],
          ["O-3", "SKU-7", "2026-06-12", 3]
        ]
      },
      rightTable: {
        name: "sku_prices",
        columns: ["sku", "price", "valid_from"],
        rows: [
          ["SKU-7", 20, "2026-04-01"],
          ["SKU-7", 25, "2026-05-15"],
          ["SKU-7", 30, "2026-06-10"]
        ]
      },
      modes: [
        {
          id: "current-price",
          label: "Latest price for every order",
          sqlSnippet: "SELECT order_id, ordered_at, qty, price, qty * price AS line_revenue\nFROM orders o JOIN sku_prices p USING (sku)\nQUALIFY ROW_NUMBER() OVER (PARTITION BY order_id ORDER BY valid_from DESC) = 1;",
          outputColumns: ["order_id", "ordered_at", "qty", "price", "line_revenue"],
          outputRows: [
            ["O-1", "2026-05-10", 2, 30, 60],
            ["O-2", "2026-05-20", 1, 30, 30],
            ["O-3", "2026-06-12", 3, 30, 90]
          ],
          status: "error",
          metricReadout: { label: "SUM(line_revenue)", value: "180", delta: "+25 vs 155: today's price on old orders" },
          highlightRows: [0, 1]
        },
        {
          id: "open-range",
          label: "Range join, no upper bound",
          sqlSnippet: "SELECT order_id, ordered_at, qty, price, qty * price AS line_revenue\nFROM orders o JOIN sku_prices p\n  ON p.sku = o.sku AND o.ordered_at >= p.valid_from;",
          outputColumns: ["order_id", "ordered_at", "qty", "price", "line_revenue"],
          outputRows: [
            ["O-1", "2026-05-10", 2, 20, 40],
            ["O-2", "2026-05-20", 1, 20, 20],
            ["O-2", "2026-05-20", 1, 25, 25],
            ["O-3", "2026-06-12", 3, 20, 60],
            ["O-3", "2026-06-12", 3, 25, 75],
            ["O-3", "2026-06-12", 3, 30, 90]
          ],
          status: "error",
          metricReadout: { label: "SUM(line_revenue)", value: "310", delta: "+155 (2x): every earlier price matched" },
          highlightRows: [1, 3, 4]
        },
        {
          id: "asof",
          label: "ASOF JOIN",
          sqlSnippet: "SELECT order_id, ordered_at, qty, price, qty * price AS line_revenue\nFROM orders o ASOF JOIN sku_prices p\n  MATCH_CONDITION (o.ordered_at >= p.valid_from) ON o.sku = p.sku;",
          outputColumns: ["order_id", "ordered_at", "qty", "price", "line_revenue"],
          outputRows: [
            ["O-1", "2026-05-10", 2, 20, 40],
            ["O-2", "2026-05-20", 1, 25, 25],
            ["O-3", "2026-06-12", 3, 30, 90]
          ],
          status: "ok",
          metricReadout: { label: "SUM(line_revenue)", value: "155", delta: "one price per order, as of order time" }
        }
      ]
    }
  },
  {
    slug: "surrogate-key-hashing",
    term: "Deterministic Surrogate Key Hashing",
    aka: ["generate_surrogate_key", "hashed surrogate key", "md5 composite key", "dbt_utils surrogate key"],
    domain: "analytics-engineering",
    short: "Hash a delimited, NULL-safe concatenation of the grain columns so the same row always yields the same unique key.",
    definition: "A hashed surrogate key turns a composite grain, such as store and register or order and line, into one stable column by hashing the stringified key parts. It is deterministic across runs and environments, so incremental merges, snapshots and joins can rely on it without a warehouse sequence. Two details decide whether it is actually unique: a separator between parts so 1 and 12 never collide with 11 and 2, and an explicit NULL placeholder, because concatenating a NULL makes the whole key NULL.",
    voiceLineage: {
      primaryVoice: "Tristan Handy / dbt Labs",
      voiceId: "tristan-handy-dbt",
      traditionNote: "Analytics engineering swapped warehouse sequences for content-derived hash keys so models stay rebuildable from scratch, which makes the hashing recipe itself part of each model's contract."
    },
    typicalValues: [
      "`dbt_utils.generate_surrogate_key` casts each part to string, replaces NULL with `_dbt_utils_surrogate_key_null_`, joins parts with '-' and applies MD5",
      "MD5 yields 32 hex characters; collisions are not a practical concern at warehouse scale once inputs are delimited",
      "Hash exactly the declared grain columns, in a fixed order"
    ],
    implementationNotes: [
      "`{{ dbt_utils.generate_surrogate_key(['store_id', 'register_id']) }} AS register_sk` in the model that declares the grain.",
      "Without dbt_utils: `MD5(COALESCE(CAST(store_id AS VARCHAR), '_null_') || '-' || COALESCE(CAST(register_id AS VARCHAR), '_null_'))`.",
      "Add `unique` and `not_null` tests on the hashed key and keep the natural key columns beside it for debugging.",
      "Normalize inputs first (trim, case, fixed timestamp precision) so the same entity always hashes to the same value.",
      "Never change the column list, order, casts or NULL placeholder without a planned full rebuild of every model that stores the key."
    ],
    antiPatterns: [
      "Hashing `store_id || register_id` with no separator, so (1, 12) and (11, 2) share a key.",
      "Concatenating a nullable column without COALESCE, so every row with a NULL part gets a NULL key.",
      "Migrating from the deprecated `surrogate_key` macro without setting `surrogate_key_treat_nulls_as_empty_strings`, which rekeys every row with a NULL part.",
      "Including non-grain columns such as `updated_at`, so every new version of a row gets a new key.",
      "Using a sequence or ROW_NUMBER as the key, which renumbers rows on every full refresh."
    ],
    triggerPhrases: [
      "surrogate key not unique",
      "md5 key collision in dbt",
      "generate_surrogate_key with null columns",
      "hash key is null for some rows",
      "composite primary key in dbt",
      "keys changed after full refresh"
    ],
    companionTerms: ["surrogate-vs-natural-key", "unique-not-null-tests"],
    relatedTerms: ["table-grain", "qualify-deduplication", "null-propagation-three-valued", "incremental-materialization"],
    promptRule: "Build surrogate keys with dbt_utils.generate_surrogate_key over exactly the grain columns (delimited, NULL-safe, fixed order) and test them unique and not_null.",
    promptAvoid: "undelimited concatenation, raw || on nullable columns, or sequence-based keys.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "Store 1 register 12 and store 11 register 2 collide without a separator, NULL registers null the whole key, and the dbt_utils recipe yields four distinct keys (first 8 hex chars shown).",
      leftTable: {
        name: "register_totals",
        columns: ["store_id", "register_id", "sales"],
        rows: [
          [1, 12, 400],
          [11, 2, 250],
          [7, "NULL", 90],
          [8, "NULL", 60]
        ]
      },
      modes: [
        {
          id: "naive-concat",
          label: "MD5(a || b)",
          sqlSnippet: "SELECT store_id, register_id, store_id || register_id AS hash_input,\n  LEFT(MD5(store_id || register_id), 8) AS sk FROM register_totals;",
          outputColumns: ["store_id", "register_id", "hash_input", "sk"],
          outputRows: [
            [1, 12, "112", "7f6ffaa6"],
            [11, 2, "112", "7f6ffaa6"],
            [7, "NULL", "NULL", "NULL"],
            [8, "NULL", "NULL", "NULL"]
          ],
          status: "error",
          metricReadout: { label: "Distinct non-NULL keys", value: "1 of 4", delta: "1 collision + 2 NULL keys" },
          highlightRows: [0, 1, 2, 3]
        },
        {
          id: "separator",
          label: "MD5(a || '-' || b)",
          sqlSnippet: "SELECT store_id, register_id, store_id || '-' || register_id AS hash_input,\n  LEFT(MD5(store_id || '-' || register_id), 8) AS sk FROM register_totals;",
          outputColumns: ["store_id", "register_id", "hash_input", "sk"],
          outputRows: [
            [1, 12, "1-12", "c5c24ffa"],
            [11, 2, "11-2", "a12f16c6"],
            [7, "NULL", "NULL", "NULL"],
            [8, "NULL", "NULL", "NULL"]
          ],
          status: "warn",
          metricReadout: { label: "Distinct non-NULL keys", value: "2 of 4", delta: "2 NULL keys fail not_null" },
          highlightRows: [2, 3]
        },
        {
          id: "dbt-utils",
          label: "generate_surrogate_key",
          sqlSnippet: "SELECT store_id, register_id,\n  LEFT({{ dbt_utils.generate_surrogate_key(['store_id', 'register_id']) }}, 8) AS sk\nFROM register_totals;  -- NULL part hashed as '_dbt_utils_surrogate_key_null_'",
          outputColumns: ["store_id", "register_id", "sk"],
          outputRows: [
            [1, 12, "c5c24ffa"],
            [11, 2, "a12f16c6"],
            [7, "NULL", "2dc6eb3c"],
            [8, "NULL", "89baa4ea"]
          ],
          status: "ok",
          metricReadout: { label: "Distinct non-NULL keys", value: "4 of 4", delta: "unique and not_null pass" },
          highlightRows: [2, 3]
        }
      ]
    }
  },
  {
    slug: "idempotent-snapshot-capture",
    term: "Timestamp vs. Check-Column Snapshots",
    aka: ["dbt snapshot strategy", "timestamp strategy", "check_cols strategy", "dbt SCD2 snapshots"],
    domain: "analytics-engineering",
    short: "dbt snapshots detect change via a trusted updated_at (timestamp) or by comparing tracked columns (check).",
    definition: "A dbt snapshot writes a new row version whenever it detects that a source row changed, and its strategy decides how change is detected. The timestamp strategy trusts the source's updated_at, so it misses edits that do not bump that column and records no-op versions when the column moves without a real change. The check strategy compares the listed columns against the current snapshot row, which catches silent edits but stamps versions with the run time unless an updated_at column is also configured. Either way a snapshot sees only the state at each run, so several changes between runs collapse into one version.",
    voiceLineage: {
      primaryVoice: "Tristan Handy / dbt Labs",
      voiceId: "tristan-handy-dbt",
      traditionNote: "Snapshots carry the slowly changing dimension tradition into analytics engineering as a repeatable job, where the change-detection rule is configuration that must match how far the source's timestamps can be trusted."
    },
    typicalValues: [
      "Timestamp strategy only when the source reliably bumps `updated_at` on every change to the tracked columns",
      "Check strategy with an explicit `check_cols` list (not `all`) when timestamps are missing or untrustworthy",
      "Snapshot at least as often as the fastest change you need to see; intermediate changes between runs are not captured"
    ],
    implementationNotes: [
      "Timestamp: `config: {unique_key: customer_id, strategy: timestamp, updated_at: updated_at}` on the snapshot.",
      "Check: `config: {unique_key: customer_id, strategy: check, check_cols: ['tier', 'status']}`, optionally with `updated_at` so versions carry the source change time when it is present.",
      "Before choosing timestamp, diff two source extracts and confirm every change to a tracked column also changed `updated_at`; bulk fixes and backfills often skip it.",
      "Snapshot raw sources, not transformed models, so downstream logic changes never rewrite history.",
      "Test that each key has at most one row where `dbt_valid_to IS NULL`."
    ],
    antiPatterns: [
      "Using the timestamp strategy on a source whose bulk-update scripts change values without touching `updated_at`.",
      "Using `check_cols: all` on a wide table, so audit columns like `last_login_at` create a version on every run.",
      "Snapshotting a mart with business logic, so a code change rewrites what history appears to say.",
      "Treating `dbt_valid_from` from a check snapshot as the true change time when it is the run time.",
      "Running snapshots weekly and expecting every intermediate status change to appear."
    ],
    triggerPhrases: [
      "dbt snapshot missing changes",
      "snapshot creating duplicate versions",
      "timestamp or check snapshot strategy",
      "updated_at not reliable for snapshots",
      "track history of customer tier",
      "dbt_valid_from has the wrong time"
    ],
    companionTerms: ["scd-type-2", "unique-not-null-tests"],
    relatedTerms: ["change-data-capture", "time-travel-snapshots", "bi-temporal-modeling", "idempotency"],
    promptRule: "Choose the snapshot strategy from evidence: timestamp only if updated_at moves on every tracked change, otherwise check with an explicit check_cols list.",
    promptAvoid: "timestamp snapshots on sources with silent bulk edits or check_cols: all on wide tables.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "Between runs C-1 changes normally, C-2's tier is bulk-edited without bumping updated_at, and C-3 only bumps updated_at; the output is each strategy's snapshot table after run 2.",
      leftTable: {
        name: "customers at run 2 (2026-06-02 02:00)",
        columns: ["customer_id", "tier", "updated_at"],
        rows: [
          ["C-1", "platinum", "2026-06-01 14:00"],
          ["C-2", "gold", "2026-05-22 11:00"],
          ["C-3", "bronze", "2026-06-01 16:00"]
        ]
      },
      rightTable: {
        name: "customers at run 1 (2026-06-01 02:00)",
        columns: ["customer_id", "tier", "updated_at"],
        rows: [
          ["C-1", "gold", "2026-05-20 09:00"],
          ["C-2", "silver", "2026-05-22 11:00"],
          ["C-3", "bronze", "2026-05-25 08:00"]
        ]
      },
      modes: [
        {
          id: "timestamp",
          label: "strategy: timestamp",
          sqlSnippet: "config: {unique_key: customer_id, strategy: timestamp, updated_at: updated_at}\n-- dbt_valid_from = source updated_at",
          outputColumns: ["customer_id", "tier", "dbt_valid_from", "dbt_valid_to"],
          outputRows: [
            ["C-1", "gold", "2026-05-20 09:00", "2026-06-01 14:00"],
            ["C-1", "platinum", "2026-06-01 14:00", "NULL"],
            ["C-2", "silver", "2026-05-22 11:00", "NULL"],
            ["C-3", "bronze", "2026-05-25 08:00", "2026-06-01 16:00"],
            ["C-3", "bronze", "2026-06-01 16:00", "NULL"]
          ],
          status: "error",
          metricReadout: { label: "Current tier wrong", value: "1 of 3 (C-2)", delta: "+1 no-op version (C-3)" },
          highlightRows: [2, 4]
        },
        {
          id: "check",
          label: "strategy: check, check_cols: [tier]",
          sqlSnippet: "config: {unique_key: customer_id, strategy: check, check_cols: ['tier']}\n-- dbt_valid_from = snapshot run time",
          outputColumns: ["customer_id", "tier", "dbt_valid_from", "dbt_valid_to"],
          outputRows: [
            ["C-1", "gold", "2026-06-01 02:00", "2026-06-02 02:00"],
            ["C-1", "platinum", "2026-06-02 02:00", "NULL"],
            ["C-2", "silver", "2026-06-01 02:00", "2026-06-02 02:00"],
            ["C-2", "gold", "2026-06-02 02:00", "NULL"],
            ["C-3", "bronze", "2026-06-01 02:00", "NULL"]
          ],
          status: "ok",
          metricReadout: { label: "Current tier wrong", value: "0 of 3", delta: "versions stamped at run time, not change time" },
          highlightRows: [3]
        }
      ]
    }
  },
  {
    slug: "exposure-downstream-tracking",
    term: "Downstream Exposures (BI & ML Lineage)",
    aka: ["dbt exposures", "downstream consumers", "BI lineage", "exposure owners"],
    domain: "analytics-engineering",
    short: "Declare dashboards, ML jobs and syncs as dbt exposures so lineage shows who breaks when a model changes.",
    definition: "An exposure is a YAML declaration of something outside dbt that depends on dbt models, such as a dashboard, notebook, ML pipeline or reverse ETL sync, with its owner, type, maturity and the models it reads. Exposures put downstream consumers into the DAG, so a selector like fct_orders+ lists them and CI or docs can name the people affected before a change merges. They are only as complete as the declarations, so anything querying the warehouse without one stays invisible.",
    voiceLineage: {
      primaryVoice: "Tristan Handy / dbt Labs",
      voiceId: "tristan-handy-dbt",
      traditionNote: "Exposures extend the analytics engineering practice of declared dependencies past the warehouse edge, so lineage ends at the consumer people actually look at rather than at the last model."
    },
    typicalValues: [
      "One exposure per business-critical dashboard, ML feature pipeline or reverse ETL sync, each with a named owner",
      "`maturity: high` reserved for consumers whose breakage pages someone, and reviewed on every PR touching their parents",
      "`depends_on` lists the marts the consumer actually queries, not staging models"
    ],
    implementationNotes: [
      "Declare in YAML: `exposures: [{name: exec_revenue_dashboard, type: dashboard, maturity: high, owner: {name: finance-analytics}, depends_on: [ref('fct_orders')]}]`.",
      "Run `dbt ls --select fct_orders+ --resource-type exposure` to list every consumer a change can reach.",
      "In CI, select `state:modified+` and post the impacted exposures and their owners as a PR comment.",
      "Generate exposures from BI tool metadata where an integration exists instead of maintaining them by hand.",
      "Audit warehouse query history for frequent readers of marts that have no exposure, then declare or retire them."
    ],
    antiPatterns: [
      "Treating the last model in the DAG as the edge, so a column rename passes CI and breaks a dashboard on deploy.",
      "Declaring exposures once and never updating `depends_on` when the dashboard starts reading another mart.",
      "Listing staging models in `depends_on`, which hides the interface the consumer really uses.",
      "Exposures with no owner, so impact analysis finds the dashboard but nobody to warn."
    ],
    triggerPhrases: [
      "who uses this dbt model",
      "renaming a column broke a dashboard",
      "which dashboards depend on fct_orders",
      "impact analysis before changing a model",
      "track ml features built on dbt models",
      "lineage from dbt to bi dashboards"
    ],
    companionTerms: ["dbt-dag-ref-lineage", "slim-ci-state-defer", "model-contracts-enforced"],
    relatedTerms: ["dbt-mesh-public-models", "data-contract", "reverse-etl", "freshness-sla"],
    promptRule: "Declare every critical dashboard, ML job and sync as a dbt exposure with an owner and depends_on, and include exposures in CI impact analysis.",
    promptAvoid: "treating the last model as the edge of lineage or declaring exposures without owners.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "Three consumers read fct_orders: with none declared, a rename breaks all three after deploy; with the dashboard and ML job declared as exposures, CI names their owners and only the undeclared sheet breaks.",
      nodes: [
        { id: "src_orders", label: "source: shop.orders", layer: "Source" },
        { id: "stg_orders", label: "stg_shop__orders", layer: "Staging" },
        { id: "fct_orders", label: "fct_orders", layer: "Mart" },
        { id: "exp_dash", label: "exec_revenue_dashboard", layer: "Consumer" },
        { id: "exp_ml", label: "churn_features job", layer: "Consumer" },
        { id: "sheet", label: "finance_forecast sheet", layer: "Consumer" }
      ],
      edges: [
        { from: "src_orders", to: "stg_orders" },
        { from: "stg_orders", to: "fct_orders" },
        { from: "fct_orders", to: "exp_dash" },
        { from: "fct_orders", to: "exp_ml" },
        { from: "fct_orders", to: "sheet" }
      ],
      scenarios: [
        {
          id: "no-exposures",
          label: "Column rename, nothing declared",
          nodeStates: {
            src_orders: "healthy",
            stg_orders: "healthy",
            fct_orders: "healthy",
            exp_dash: "failed",
            exp_ml: "failed",
            sheet: "failed"
          },
          summaryMetric: { label: "Consumers broken after deploy", value: "3 of 3" },
          explanation: "A PR renames fct_orders.amount to amount_net; with nothing modeled below fct_orders, CI builds and tests green, and the dashboard, the churn feature job and the finance sheet all fail on their next query."
        },
        {
          id: "exposures-declared",
          label: "Column rename, exposures declared",
          nodeStates: {
            src_orders: "healthy",
            stg_orders: "healthy",
            fct_orders: "healthy",
            exp_dash: "healthy",
            exp_ml: "healthy",
            sheet: "failed"
          },
          summaryMetric: { label: "Consumers broken after deploy", value: "1 of 3" },
          explanation: "The dashboard and churn job are now declared exposures, so CI lists both under fct_orders+, their owners are tagged on the PR, and the rename ships with the old column kept as an alias; the undeclared sheet still breaks because nothing in the DAG knows it exists."
        },
        {
          id: "stale-source",
          label: "Source misses freshness SLA",
          nodeStates: {
            src_orders: "degraded",
            stg_orders: "degraded",
            fct_orders: "degraded",
            exp_dash: "degraded",
            exp_ml: "degraded",
            sheet: "degraded"
          },
          summaryMetric: { label: "Owners alerted by name", value: "2 of 3" },
          explanation: "shop.orders fails its freshness check; walking fct_orders+ to the two declared exposures tells the finance analytics and ML platform owners their consumers are stale, while the sheet's users only find out from wrong numbers."
        }
      ]
    }
  },
  {
    slug: "dry-macros-jinja-hygiene",
    term: "DRY SQL Macros vs. Over-Abstracted Jinja",
    aka: ["dbt macros", "Jinja abstraction", "DRY SQL", "macro sprawl"],
    domain: "analytics-engineering",
    short: "Extract repeated SQL into small, well-named macros, but stop before Jinja hides what the model actually runs.",
    definition: "Macros let a dbt project define a calculation once, such as a unit conversion or a fiscal-period rule, and call it from every model that needs it. The benefit holds while each macro does one obvious thing and the compiled SQL still reads like the model's intent. Past that point, macros that generate whole models from configuration, branch on many flags or nest several levels deep make every review and debugging session depend on reading compiled output instead of the source.",
    voiceLineage: {
      primaryVoice: "Tristan Handy / dbt Labs",
      voiceId: "tristan-handy-dbt",
      traditionNote: "Analytics engineering imported the software rule against repeating yourself but tempers it with the SQL reviewer's need to see the query, so abstraction is judged by how readable the compiled model stays."
    },
    typicalValues: [
      "Extract a macro once the same expression appears in roughly three or more models, or encodes a business rule that must change in one place",
      "One macro, one job: a few lines of SQL, a handful of parameters, little or no nesting",
      "Prefer maintained package macros (dbt_utils, dbt_date) over hand-rolled equivalents"
    ],
    implementationNotes: [
      "Write small expression macros such as `{% macro cents_to_dollars(col) %}({{ col }} / 100.0){% endmacro %}` and document them in `macros/*.yml`.",
      "Review `target/compiled/` output in PRs for macro-heavy models; if the compiled SQL surprises the reviewer, simplify.",
      "Keep `if` and `for` control flow in macros minimal; prefer a few explicit models over one model branching on many flags.",
      "Cover macros that encode business rules with dbt unit tests on a model that calls them.",
      "Reserve generator macros such as `dbt_utils.union_relations` for genuinely identical sources, like per-tenant schemas."
    ],
    antiPatterns: [
      "A `build_model(config)` macro that emits entire models from a YAML dict, so no model file contains readable SQL.",
      "Copy-pasting the same 20-line fiscal-period CASE into a dozen models, which then drift apart.",
      "Macros that wrap a single built-in function, adding indirection with no reuse benefit.",
      "Macros calling macros several levels deep, with whitespace control that leaves compiled SQL unreadable."
    ],
    triggerPhrases: [
      "should this be a dbt macro",
      "same case statement copied across models",
      "jinja too complicated to debug",
      "dbt macro best practices",
      "compiled sql is unreadable",
      "refactor repeated sql logic in dbt"
    ],
    companionTerms: ["staging-intermediate-marts", "sql-unit-testing"],
    relatedTerms: ["metric-drift-bi-sprawl", "dbt-dag-ref-lineage", "semantic-layer"],
    promptRule: "Extract business rules repeated across models into small single-purpose macros and keep every model's compiled SQL readable.",
    promptAvoid: "config-driven model generators, flag-heavy macros, or copy-pasted business logic.",
    demoConfig: {
      archetype: "architecture-tradeoff-dial",
      caption: "Inline SQL reads best, small macros keep each rule in one place, and model generators maximize reuse at the cost of readable, debuggable SQL.",
      axes: ["Readable model SQL", "Logic defined once", "Easy to debug compiled SQL", "Contained change impact"],
      options: [
        {
          id: "small-macros",
          label: "Small single-purpose macros",
          scores: [75, 85, 75, 65],
          bestFor: "Business rules and conversions repeated across several models",
          avoidWhen: "The logic is used once or the macro needs many flags to fit every caller"
        },
        {
          id: "inline-sql",
          label: "Inline SQL in each model",
          scores: [90, 15, 90, 80],
          bestFor: "Logic unique to one model, or exploratory marts still taking shape",
          avoidWhen: "The same business rule is copied into several models"
        },
        {
          id: "model-generator",
          label: "Config-driven model generator",
          scores: [20, 95, 25, 20],
          bestFor: "Dozens of structurally identical sources, such as per-tenant schemas, unioned the same way",
          avoidWhen: "Sources differ in shape or each model needs its own business logic"
        }
      ],
      presets: [
        {
          id: "fiscal-rule",
          label: "Fiscal-period rule repeated in 12 models",
          recommendedOptionId: "small-macros",
          rationale: "One business rule must change in one place, and a small macro keeps each model's compiled SQL obvious."
        },
        {
          id: "one-off-mart",
          label: "One-off mart with unique logic",
          recommendedOptionId: "inline-sql",
          rationale: "Logic used once gains nothing from indirection; plain SQL is the easiest thing to review and debug."
        },
        {
          id: "tenant-union",
          label: "40 identical per-tenant schemas to union",
          recommendedOptionId: "model-generator",
          rationale: "When sources are truly identical, one generator such as union_relations beats 40 hand-copied models."
        }
      ]
    }
  },
  {
    slug: "metric-drift-bi-sprawl",
    term: "Metric Drift & Dashboard Logic Sprawl",
    aka: ["metric drift", "dashboard sprawl", "conflicting dashboard numbers", "logic in BI tools"],
    domain: "analytics-engineering",
    short: "When each dashboard redefines a metric the numbers drift apart; one governed definition gives every tool the same answer.",
    definition: "Metric drift happens when one business metric is computed in several places, such as BI calculated fields, a spreadsheet and a notebook, each with slightly different filters, joins or exclusions. The definitions diverge as people edit them independently, and meetings turn into reconciling numbers instead of acting on them. The fix is to define the metric once upstream, in a mart or a semantic layer, have every tool query that definition, and declare intentional variants as named filters.",
    voiceLineage: {
      primaryVoice: "Tristan Handy / dbt Labs",
      voiceId: "tristan-handy-dbt",
      traditionNote: "Analytics engineering grew out of the pain of logic trapped in BI tools, and moving metric definitions into version-controlled, tested code upstream is its central answer to conflicting numbers."
    },
    typicalValues: [
      "One owner and one version-controlled definition per headline metric",
      "Variants such as shipped-only or excluding tax declared as named metrics or explicit filters, never hidden in tile logic",
      "Golden queries or reconciliation tests comparing each major dashboard with the governed metric"
    ],
    implementationNotes: [
      "Inventory every place a headline metric is calculated (BI calculated fields, sheets, notebooks) and diff their SQL side by side.",
      "Define the metric once in the semantic layer or a mart (measure, filters, time grain) and point dashboards at it.",
      "Strip business logic out of BI tiles, leaving only presentation formatting and declared filters.",
      "Add a scheduled golden query that fails when a dashboard's number diverges from the governed metric."
    ],
    antiPatterns: [
      "Building a new dashboard with its own `SUM(gross) - SUM(tax)` instead of querying the existing metric.",
      "Copying a metric into a calculated field and adding an unlabeled filter for one team.",
      "Reconciling numbers by tweaking dashboards until they match, without fixing the upstream definition.",
      "Defining metrics only inside one BI tool's model, where spreadsheets and notebooks cannot reach them."
    ],
    triggerPhrases: [
      "dashboards show different revenue numbers",
      "which revenue number is correct",
      "finance and marketing numbers don't match",
      "same metric defined in many dashboards",
      "single source of truth for metrics",
      "business logic hidden in bi tool"
    ],
    companionTerms: ["semantic-layer", "metric-registry"],
    relatedTerms: ["golden-queries", "headless-bi", "metricflow-semantic-models", "self-serve-analytics-guardrails"],
    promptRule: "Query the governed metric definition and declare any variant as a named filter; never re-implement a headline metric inside a dashboard.",
    promptAvoid: "dashboard-local calculated fields or silent filters on shared metrics.",
    demoConfig: {
      archetype: "tree-hierarchy-split",
      caption: "May net revenue: four tools compute it four ways and disagree by up to 250k; as one governed metric it decomposes exactly into gross, refunds and tax, and every tool queries that one definition.",
      modes: [
        {
          id: "sprawl",
          label: "Logic in each tool",
          root: {
            label: "Net revenue, May",
            value: "four different answers",
            children: [
              {
                label: "Finance dashboard",
                value: "1,120k",
                badge: "gross - refunds - tax",
                children: [{ label: "SUM(gross) - SUM(refunds) - SUM(tax)", value: "1,300k - 100k - 80k" }]
              },
              {
                label: "Marketing dashboard",
                value: "1,220k",
                badge: "+100k: refunds ignored",
                children: [{ label: "SUM(gross) - SUM(tax)", value: "1,300k - 80k" }]
              },
              {
                label: "Board deck spreadsheet",
                value: "1,300k",
                badge: "+180k: gross incl. tax",
                children: [{ label: "SUM(gross)", value: "1,300k" }]
              },
              {
                label: "Ops dashboard",
                value: "1,050k",
                badge: "-70k: hidden shipped-only filter",
                children: [{ label: "same formula, WHERE status = 'shipped' inside the tile", value: "1,225k - 100k - 75k" }]
              }
            ]
          },
          reconciliationNote: "Same orders, four formulas: 1,300k gross minus 100k refunds minus 80k tax gives finance's 1,120k, while marketing, the deck and ops each drop a term or add a hidden filter, so no two tools agree."
        },
        {
          id: "governed",
          label: "One governed metric",
          root: {
            label: "net_revenue (semantic layer)",
            value: "1,120k",
            children: [
              { label: "gross_sales = SUM(gross)", value: "1,300k" },
              { label: "refunds = -SUM(refunds)", value: "-100k" },
              { label: "tax = -SUM(tax)", value: "-80k" }
            ]
          },
          reconciliationNote: "One definition that adds up exactly (1,300k - 100k - 80k = 1,120k); finance, marketing and the board deck all query it by name, and ops reads net_revenue with a declared status = shipped filter (1,050k) that anyone can see in the query."
        }
      ]
    }
  },
  {
    slug: "query-cost-attribution",
    term: "Warehouse Compute Attribution & Tagging",
    aka: ["query tagging", "warehouse cost attribution", "credit chargeback", "query_tag", "job labels"],
    domain: "analytics-engineering",
    short: "Tag every query with its model, team and environment so warehouse credits trace back to the workload that spent them.",
    definition: "Warehouse usage arrives per warehouse or project, which says how much compute was used but not by which model, team or job. Attribution tags every query at the source, through dbt query tags or comments, BI connection settings and job labels, then sums the platform's per-query usage views by those tags. Without tags, teams fall back on proxies such as query counts or headcount splits, which tend to blame the chattiest workload instead of the most expensive one.",
    voiceLineage: {
      primaryVoice: "Tristan Handy / dbt Labs",
      voiceId: "tristan-handy-dbt",
      traditionNote: "Treating compute as an observable property of each model extends the analytics engineering habit of instrumenting pipelines, so spend is reviewed with the same lineage already used for correctness."
    },
    typicalValues: [
      "Tag at least the model or job name, the owning team and the environment (prod, CI, dev) on every query",
      "Report in warehouse credits or slot-time so numbers stay comparable regardless of contract terms",
      "Review the top consumers by credits on a regular cadence; a small number of models or dashboards often dominate"
    ],
    implementationNotes: [
      "Snowflake: set `query_tag` in dbt config (project, folder or model) and sum credits from `ACCOUNT_USAGE.QUERY_ATTRIBUTION_HISTORY` grouped by tag.",
      "BigQuery: set `query-comment: {comment: ..., job-label: true}` in `dbt_project.yml` so comment items become job labels, then sum `total_slot_ms` from `INFORMATION_SCHEMA.JOBS` by label (the model `labels` config only labels tables and views).",
      "Keep dbt's default `query-comment` (or a custom macro) so every statement carries node and invocation metadata; on Snowflake set `append: true` so the comment survives.",
      "Give BI tools and ad hoc users their own warehouses, roles or connection-level tags so their queries are attributable too.",
      "Track idle and unattributed credits as a separate line so the attributed total reconciles to metered usage."
    ],
    antiPatterns: [
      "Splitting warehouse credits by query count, which blames frequent cheap dashboard queries for expensive builds.",
      "Tagging dbt prod runs but not CI and dev, so a CI full-build loop hides in an untagged bucket.",
      "Converting credits to currency with an assumed rate inside models, baking contract terms into analytics code.",
      "Running every workload on one shared, untagged warehouse and trying to attribute after the fact."
    ],
    triggerPhrases: [
      "which team is driving warehouse costs",
      "warehouse credits spiked this month",
      "attribute compute cost to dbt models",
      "set query_tag in dbt",
      "chargeback compute usage by team",
      "bigquery usage by job label"
    ],
    companionTerms: ["slim-ci-state-defer", "view-vs-table-vs-ephemeral"],
    relatedTerms: ["incremental-materialization", "partition-pruning", "compute-storage-separation", "clustering-z-ordering"],
    promptRule: "Tag every query with model or job, team and environment, and attribute warehouse credits from per-query usage views grouped by those tags.",
    promptAvoid: "proxy splits by query count or headcount and currency math inside models.",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "The same 620 credits over four weeks: a query-count split blames BI dashboards for the spike, while query_tag attribution shows CI runs jumping from 10 to 88 credits once full builds replaced deferred runs.",
      rowLabels: ["dbt prod build", "dbt CI runs", "BI dashboards", "Ad hoc SQL"],
      colLabels: ["Week 1", "Week 2", "Week 3", "Week 4"],
      colorScale: "sequential",
      modes: [
        {
          id: "query-count-split",
          label: "Split by query count share",
          cells: [
            [{ value: 12, display: "12", detail: "10% of week 1 queries x 120 credits; query count is not cost" }, { value: 12, display: "12", detail: "10% of week 2 queries x 120 credits; query count is not cost" }, { value: 18, display: "18", detail: "10% of week 3 queries x 180 credits; query count is not cost" }, { value: 20, display: "20", detail: "10% of week 4 queries x 200 credits; query count is not cost" }],
            [{ value: 6, display: "6", detail: "5% of week 1 queries x 120 credits; query count is not cost" }, { value: 6, display: "6", detail: "5% of week 2 queries x 120 credits; query count is not cost" }, { value: 9, display: "9", detail: "5% of week 3 queries x 180 credits; query count is not cost" }, { value: 10, display: "10", detail: "5% of week 4 queries x 200 credits; query count is not cost" }],
            [{ value: 84, display: "84", detail: "70% of week 1 queries x 120 credits; query count is not cost" }, { value: 84, display: "84", detail: "70% of week 2 queries x 120 credits; query count is not cost" }, { value: 126, display: "126", detail: "70% of week 3 queries x 180 credits; query count is not cost" }, { value: 140, display: "140", detail: "70% of week 4 queries x 200 credits; query count is not cost" }],
            [{ value: 18, display: "18", detail: "15% of week 1 queries x 120 credits; query count is not cost" }, { value: 18, display: "18", detail: "15% of week 2 queries x 120 credits; query count is not cost" }, { value: 27, display: "27", detail: "15% of week 3 queries x 180 credits; query count is not cost" }, { value: 30, display: "30", detail: "15% of week 4 queries x 200 credits; query count is not cost" }]
          ],
          summaryReadout: { label: "Week 1 to 4 growth (+80 credits) blamed on", value: "BI dashboards +56" }
        },
        {
          id: "query-tag",
          label: "Attributed by query_tag",
          cells: [
            [{ value: 50, display: "50", detail: "query_tag dbt:prod, summed from per-query attribution" }, { value: 50, display: "50", detail: "query_tag dbt:prod, summed from per-query attribution" }, { value: 52, display: "52", detail: "query_tag dbt:prod, summed from per-query attribution" }, { value: 52, display: "52", detail: "query_tag dbt:prod, summed from per-query attribution" }],
            [{ value: 10, display: "10", detail: "query_tag dbt:ci, deferred runs build only modified models" }, { value: 12, display: "12", detail: "query_tag dbt:ci, deferred runs build only modified models" }, { value: 70, display: "70", detail: "query_tag dbt:ci: full builds after state deferral was dropped" }, { value: 88, display: "88", detail: "query_tag dbt:ci: full builds after state deferral was dropped" }],
            [{ value: 40, display: "40", detail: "query_tag bi:dashboards, summed from per-query attribution" }, { value: 38, display: "38", detail: "query_tag bi:dashboards, summed from per-query attribution" }, { value: 38, display: "38", detail: "query_tag bi:dashboards, summed from per-query attribution" }, { value: 40, display: "40", detail: "query_tag bi:dashboards, summed from per-query attribution" }],
            [{ value: 20, display: "20", detail: "query_tag adhoc, summed from per-query attribution" }, { value: 20, display: "20", detail: "query_tag adhoc, summed from per-query attribution" }, { value: 20, display: "20", detail: "query_tag adhoc, summed from per-query attribution" }, { value: 20, display: "20", detail: "query_tag adhoc, summed from per-query attribution" }]
          ],
          summaryReadout: { label: "Week 1 to 4 growth (+80 credits) driven by", value: "dbt CI runs +78" }
        }
      ]
    }
  },
  {
    slug: "headless-bi",
    term: "Headless BI Architecture",
    aka: ["headless semantic layer", "metrics API", "decoupled BI", "universal semantic layer"],
    domain: "analytics-engineering",
    short: "Define metrics once in a tool-agnostic semantic layer that BI tools, notebooks, apps and agents query by name.",
    definition: "Headless BI separates metric and dimension definitions from any single visualization tool and serves them through SQL, JDBC, GraphQL or REST interfaces. Dashboards, spreadsheets, notebooks, embedded apps and AI agents request metrics by name, and the layer compiles governed SQL against the warehouse. The trade is an extra service to run and learn in exchange for one definition that survives adding or switching front-end tools.",
    voiceLineage: {
      primaryVoice: "Tristan Handy / dbt Labs",
      voiceId: "tristan-handy-dbt",
      traditionNote: "Headless BI applies the API-first idea from software to analytics, moving the semantic model out of the dashboard tool so metric logic becomes shared infrastructure owned alongside the transformation code."
    },
    typicalValues: [
      "Worth the extra layer once two or more consumer tools, or an AI agent, report the same headline metrics",
      "Metric definitions in version control next to the dbt models they read, reviewed in the same PRs",
      "Caching or pre-aggregation configured for high-traffic metrics, since every tool now queries through the layer"
    ],
    implementationNotes: [
      "Define semantic models and metrics in dbt (MetricFlow YAML) or a standalone layer such as Cube, built on marts with a declared grain.",
      "Connect BI tools through the layer's JDBC or native integration rather than direct warehouse connections for governed metrics.",
      "Expose the same metrics to notebooks, apps and agents through the layer's API instead of letting them write raw SQL.",
      "Restrict direct BI access to the underlying marts for headline metrics so tiles cannot bypass the definitions.",
      "Monitor query latency through the layer and add caching before users start routing around it."
    ],
    antiPatterns: [
      "Adopting a headless layer but leaving existing dashboards on their own calculated fields, creating two sources of truth.",
      "Defining metrics in the layer on top of staging tables instead of tested marts.",
      "Letting an AI agent write raw SQL for headline metrics when the semantic layer could answer by metric name.",
      "Choosing headless BI for a single-tool, single-team setup where the BI tool's own model would do."
    ],
    triggerPhrases: [
      "metrics consistent across bi tools",
      "semantic layer or bi tool modeling",
      "serve metrics to notebooks and apps",
      "switch bi tools without redoing metrics",
      "metrics api for ai agents",
      "decouple metrics from dashboards"
    ],
    companionTerms: ["semantic-layer", "metricflow-semantic-models"],
    relatedTerms: ["metric-drift-bi-sprawl", "metric-registry", "self-serve-analytics-guardrails", "dbt-mesh-public-models"],
    promptRule: "Serve headline metrics from one tool-agnostic semantic layer and have every BI tool, notebook, app and agent request them by name.",
    promptAvoid: "metric logic in dashboard calculated fields or agents writing raw SQL for governed metrics.",
    demoConfig: {
      archetype: "architecture-tradeoff-dial",
      caption: "A headless layer wins on consistency and tool freedom, a BI-embedded model on in-tool exploration, and plain dashboard SQL on speed for a first few charts.",
      axes: ["Consistent metrics across tools", "Time to first dashboard", "Freedom to swap BI tools", "Rich in-tool exploration", "Few moving parts"],
      options: [
        {
          id: "headless",
          label: "Headless semantic layer",
          scores: [95, 55, 95, 60, 50],
          bestFor: "Several BI tools, spreadsheets, notebooks, apps or agents reporting the same metrics",
          avoidWhen: "One BI tool serves everyone and nobody else consumes the metrics"
        },
        {
          id: "bi-embedded",
          label: "BI-embedded semantic model",
          scores: [70, 80, 20, 90, 75],
          bestFor: "A single company-wide BI tool with strong modeling and exploration features",
          avoidWhen: "Notebooks, apps or agents need the same metric definitions outside that tool"
        },
        {
          id: "dashboard-sql",
          label: "SQL inside each dashboard",
          scores: [20, 95, 60, 40, 90],
          bestFor: "A first handful of dashboards owned by one analyst",
          avoidWhen: "More than one tool or team reports the same metric"
        }
      ],
      presets: [
        {
          id: "multi-tool",
          label: "Metrics in BI, sheets, notebooks and an AI agent",
          recommendedOptionId: "headless",
          rationale: "Many consumers need identical numbers, so the definition has to live outside any one of them."
        },
        {
          id: "single-tool",
          label: "One BI tool company-wide",
          recommendedOptionId: "bi-embedded",
          rationale: "With a single consumer, the tool's own semantic model gives governed metrics and richer exploration without another service."
        },
        {
          id: "first-dashboards",
          label: "First few dashboards, one analyst",
          recommendedOptionId: "dashboard-sql",
          rationale: "Speed matters more than reuse until a second tool or team needs the same metric."
        }
      ]
    }
  },
  {
    slug: "data-diff-pr-validation",
    term: "Row-Level Data Diff in Pull Requests",
    aka: ["data diff", "PR data diff", "prod vs dev diff", "row-level regression check"],
    domain: "analytics-engineering",
    short: "Compare a PR's built tables with production row by row on the primary key so reviewers see which values changed.",
    definition: "A data diff joins the production version of a model to the version built from a pull request on its primary key and reports rows added, removed and changed, column by column. Code review shows how the SQL changed, but only the diff shows how the data changed, including side effects in models the author never touched. Row counts and totals are cheap first gates, yet they pass whenever changes cancel out, which is exactly when a row-level diff matters.",
    voiceLineage: {
      primaryVoice: "Tristan Handy / dbt Labs",
      voiceId: "tristan-handy-dbt",
      traditionNote: "Data diffs bring the software habit of reviewing a change's effect, not only its code, into analytics engineering, pairing each pull request with evidence of what it does to the tables people read."
    },
    typicalValues: [
      "Diff on the model's tested primary key; models without a unique key cannot be diffed reliably",
      "Diff modified models and their direct children, commonly filtered to recent partitions or sampled for very large tables",
      "Report per column: rows added, removed and changed, plus the share of rows changed"
    ],
    implementationNotes: [
      "Build the PR into its own schema with `dbt build --select state:modified+ --defer --state prod-artifacts`, then diff each modified model against prod.",
      "Diff with a FULL OUTER JOIN on the key and `IS DISTINCT FROM` per column, flagging rows where either side's key is NULL as added or removed.",
      "Use `audit_helper.compare_relations` or a data-diff CI integration and post the summary as a PR comment.",
      "State in the PR description which columns should change, and treat any other changed column in the diff as a blocker until explained."
    ],
    antiPatterns: [
      "Approving a PR because row counts and SUM(amount) match prod while half the rows changed attribution.",
      "Diffing with `<>`, which misses changes to or from NULL.",
      "Diffing only the edited model and not its children, where the side effects actually land.",
      "Diffing on a non-unique key, so the join fans out and reports phantom changes."
    ],
    triggerPhrases: [
      "compare dev and prod tables",
      "what did my pr change in the data",
      "row counts match but numbers changed",
      "validate a dbt model refactor",
      "data diff in ci",
      "regression check for sql changes"
    ],
    companionTerms: ["slim-ci-state-defer", "unique-not-null-tests"],
    relatedTerms: ["blue-green-wap-deploy", "sql-unit-testing", "golden-queries", "fanout-join"],
    promptRule: "Validate every model-changing PR with a primary-key row-level diff against prod for modified models and their children, comparing columns with IS DISTINCT FROM.",
    promptAvoid: "approving on row counts or totals alone or diffing nullable columns with <>.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "A PR switches attribution from first to last touch: totals and per-channel sums match prod exactly, and only the row-level diff shows O-2 and O-3 swapping channels.",
      leftTable: {
        name: "prod.fct_orders",
        columns: ["order_id", "channel", "amount"],
        rows: [
          ["O-1", "paid_search", 100],
          ["O-2", "email", 50],
          ["O-3", "paid_search", 50],
          ["O-4", "organic", 100]
        ]
      },
      rightTable: {
        name: "pr.fct_orders",
        columns: ["order_id", "channel", "amount"],
        rows: [
          ["O-1", "paid_search", 100],
          ["O-2", "paid_search", 50],
          ["O-3", "email", 50],
          ["O-4", "organic", 100]
        ]
      },
      modes: [
        {
          id: "totals",
          label: "Row count + total",
          sqlSnippet: "SELECT 'prod' AS env, COUNT(*) AS row_count, SUM(amount) AS total_amount FROM prod.fct_orders\nUNION ALL SELECT 'pr', COUNT(*), SUM(amount) FROM pr.fct_orders;",
          outputColumns: ["env", "row_count", "total_amount"],
          outputRows: [
            ["prod", 4, 300],
            ["pr", 4, 300]
          ],
          status: "error",
          metricReadout: { label: "Check result", value: "PASS", delta: "2 of 4 rows changed unseen" }
        },
        {
          id: "per-channel",
          label: "Totals per channel",
          sqlSnippet: "SELECT 'prod' AS env, channel, COUNT(*) AS orders, SUM(amount) AS amount FROM prod.fct_orders GROUP BY 1, 2\nUNION ALL SELECT 'pr', channel, COUNT(*), SUM(amount) FROM pr.fct_orders GROUP BY 1, 2;",
          outputColumns: ["env", "channel", "orders", "amount"],
          outputRows: [
            ["prod", "email", 1, 50],
            ["prod", "organic", 1, 100],
            ["prod", "paid_search", 2, 150],
            ["pr", "email", 1, 50],
            ["pr", "organic", 1, 100],
            ["pr", "paid_search", 2, 150]
          ],
          status: "error",
          metricReadout: { label: "Check result", value: "PASS", delta: "equal amounts cancel out per channel" }
        },
        {
          id: "row-diff",
          label: "Row-level diff on order_id",
          sqlSnippet: "SELECT order_id, p.channel AS prod_channel, d.channel AS pr_channel\nFROM prod.fct_orders p FULL OUTER JOIN pr.fct_orders d USING (order_id)\nWHERE p.channel IS DISTINCT FROM d.channel OR p.amount IS DISTINCT FROM d.amount;",
          outputColumns: ["order_id", "prod_channel", "pr_channel"],
          outputRows: [
            ["O-2", "email", "paid_search"],
            ["O-3", "paid_search", "email"]
          ],
          status: "ok",
          metricReadout: { label: "Rows changed", value: "2 of 4 (50%)", delta: "channel only; amounts unchanged" },
          highlightRows: [0, 1]
        }
      ]
    }
  },
  {
    slug: "self-serve-analytics-guardrails",
    term: "Governed Self-Serve Analytics",
    aka: ["governed self-service", "self-serve BI", "certified datasets", "democratized analytics"],
    domain: "analytics-engineering",
    short: "Let business users explore on their own, but only over certified models, governed metrics and role-based access.",
    definition: "Governed self-serve gives business users direct exploration, through BI explores, a semantic layer or natural-language tools, while limiting what they can reach to certified marts and governed metrics. Guardrails such as certification badges, column masking and row access policies, compute limits and a clear path to request new fields keep answers consistent without routing every question through a ticket queue. Ungoverned access to raw tables feels fast at first, then fills up with conflicting definitions and exposed sensitive columns.",
    voiceLineage: {
      primaryVoice: "Tristan Handy / dbt Labs",
      voiceId: "tristan-handy-dbt",
      traditionNote: "Analytics engineering frames self-service as a product the data team ships, where curated models and definitions are the interface and governance is designed in rather than bolted on after metrics diverge."
    },
    typicalValues: [
      "Only certified marts and governed metrics visible in self-serve tools; staging and raw schemas out of reach",
      "PII columns masked or restricted by role through masking or row access policies, never by convention alone",
      "Statement timeouts and credit-based resource monitors on self-serve warehouses so one runaway query cannot drain shared compute"
    ],
    implementationNotes: [
      "Create a `reporting` schema or BI project that holds only tested, documented marts, and mark them certified.",
      "Apply masking policies (Snowflake) or policy tags (BigQuery) to PII columns and grant access by role.",
      "Route headline metrics through the semantic layer so self-serve users and AI assistants get the governed definition.",
      "Put self-serve users on their own warehouse with `STATEMENT_TIMEOUT_IN_SECONDS` and a credit resource monitor.",
      "Publish a lightweight request path for new fields and review the most common requests on a regular cadence."
    ],
    antiPatterns: [
      "Granting business users read access to raw and staging schemas and calling it self-service.",
      "Letting an AI SQL assistant query any table instead of certified marts and governed metrics.",
      "Requiring a ticket for every question, so teams export data to spreadsheets and build shadow metrics.",
      "Certifying dashboards once and never re-reviewing them when upstream models change."
    ],
    triggerPhrases: [
      "let business users build their own reports",
      "too many ad hoc data requests",
      "everyone gets different numbers in self service",
      "give analysts warehouse access safely",
      "democratize data without chaos",
      "protect pii in self serve bi"
    ],
    companionTerms: ["semantic-layer", "headless-bi"],
    relatedTerms: ["metric-drift-bi-sprawl", "staging-intermediate-marts", "data-contract", "query-cost-attribution"],
    promptRule: "Expose only certified marts and governed metrics to self-serve users, with role-based PII policies and compute limits on their warehouse.",
    promptAvoid: "raw-schema access for business users or ticket-only analytics.",
    demoConfig: {
      archetype: "architecture-tradeoff-dial",
      caption: "A central team maximizes consistency, open access maximizes speed and autonomy, and governed self-serve keeps most of both by curating what users can reach.",
      axes: ["Answer consistency", "Speed to answer", "Low data-team load", "Analyst autonomy", "Access control & PII safety"],
      options: [
        {
          id: "governed",
          label: "Governed self-serve",
          scores: [85, 75, 70, 75, 85],
          bestFor: "Many business teams asking questions over certified marts and governed metrics",
          avoidWhen: "There are no tested marts or metric definitions yet to certify"
        },
        {
          id: "central-team",
          label: "Central BI team builds every report",
          scores: [90, 20, 15, 10, 90],
          bestFor: "Regulated or board-level reporting where every number needs sign-off",
          avoidWhen: "Question volume outgrows the team and the backlog pushes people to spreadsheets"
        },
        {
          id: "open-access",
          label: "Open warehouse access",
          scores: [20, 90, 60, 95, 25],
          bestFor: "A small SQL-fluent team exploring a non-sensitive sandbox",
          avoidWhen: "Data contains PII or results feed company-wide decisions"
        }
      ],
      presets: [
        {
          id: "growing-org",
          label: "Many business teams asking questions",
          recommendedOptionId: "governed",
          rationale: "Curated marts and governed metrics let teams answer their own questions without each inventing a definition."
        },
        {
          id: "regulated",
          label: "Regulated board and financial reporting",
          recommendedOptionId: "central-team",
          rationale: "When every figure needs review and sign-off, consistency and access control outweigh speed."
        },
        {
          id: "sandbox",
          label: "SQL-fluent research team, non-sensitive sandbox",
          recommendedOptionId: "open-access",
          rationale: "Exploration speed dominates and there is no sensitive data or shared metric to protect."
        }
      ]
    }
  }
];
