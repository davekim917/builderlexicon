import type { LexiconTerm } from '../types';

/** Analytics Engineering terms. Order must match this domain's rows in src/data/catalog.ts (tests/data.test.ts). */
export const ANALYTICS_ENGINEERING_TERMS: LexiconTerm[] = [
  {
    slug: "fanout-join",
    term: "Fanout Join",
    aka: [
      "join fanout",
      "row explosion",
      "join multiplication",
      "many-to-many inflation",
      "join explosion",
      "cartesian fanout",
      "row multiplication"
    ],
    domain: "analytics-engineering",
    short: "A one-to-many join multiplies parent rows and silently inflates SUM() and COUNT().",
    definition: "A fanout join happens when a one-to-many join multiplies rows on the \"one\" side, silently inflating SUM() and COUNT() metrics. The query still runs and the numbers look plausible, which is why it survives code review and ships.",
    voiceLineage: {
      primaryVoice: "Tristan Handy / dbt Labs · Analytics Engineering",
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
    relatedTerms: ["scd-type-2", "golden-queries", "json-flattening-explode-fanout", "referential-orphan-rate"],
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
          sqlSnippet: "SELECT o.order_id, l.sku, o.order_total FROM orders o LEFT JOIN line_items l USING (order_id); -- SUM(order_total) = $360",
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
          sqlSnippet: "WITH items AS (SELECT order_id, COUNT(*) AS item_cnt FROM line_items GROUP BY 1) SELECT o.order_id, items.item_cnt, o.order_total FROM orders o LEFT JOIN items USING (order_id); -- SUM(order_total) = $160",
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
      primaryVoice: "Tristan Handy / dbt Labs · Analytics Engineering",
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
    relatedTerms: ["fanout-join", "tool-calling-schema", "metric-filter-pushdown-scope"],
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
      primaryVoice: "Tristan Handy / dbt Labs · Analytics Engineering",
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
    relatedTerms: ["table-grain", "logo-vs-net-dollar-retention", "net-promoter-score-nps-limits"],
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
      primaryVoice: "Tristan Handy / dbt Labs · Analytics Engineering",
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
    relatedTerms: ["partition-pruning", "backfill", "incremental-strategy-merge-vs-delete-insert"],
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
      primaryVoice: "Tristan Handy / dbt Labs · Analytics Engineering",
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
    relatedTerms: ["metric-registry", "llm-as-a-judge", "canonical-dimension-join-path"],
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
      primaryVoice: "Tristan Handy / dbt Labs · Analytics Engineering",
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
      "Put joins, fan-in, and reusable reshaping in `models/intermediate/` and keep those models out of BI reach with warehouse permissions. dbt's `access: private` restricts `ref()` across groups.",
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
    promptRule: "Clean each source once in a stg_ model, compose logic in int_ models, and build fct_/dim_ marts only from ref() to staging or intermediate models.",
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
      primaryVoice: "Tristan Handy / dbt Labs · Analytics Engineering",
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
      primaryVoice: "Tristan Handy / dbt Labs · Analytics Engineering",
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
      primaryVoice: "Tristan Handy / dbt Labs · Analytics Engineering",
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
      primaryVoice: "Tristan Handy / dbt Labs · Analytics Engineering",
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
      primaryVoice: "Tristan Handy / dbt Labs · Analytics Engineering",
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
      primaryVoice: "Tristan Handy / dbt Labs · Analytics Engineering",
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
      primaryVoice: "Tristan Handy / dbt Labs · Analytics Engineering",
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
      primaryVoice: "Tristan Handy / dbt Labs · Analytics Engineering",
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
    relatedTerms: ["sql-unit-testing", "model-contracts-enforced", "query-cost-attribution", "orchestration-dag-scheduling", "macro-determinism-side-effects"],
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
      primaryVoice: "Tristan Handy / dbt Labs · Analytics Engineering",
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
      primaryVoice: "Tristan Handy / dbt Labs · Analytics Engineering",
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
      primaryVoice: "Tristan Handy / dbt Labs · Analytics Engineering",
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
      primaryVoice: "Tristan Handy / dbt Labs · Analytics Engineering",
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
    aka: ["SQL NULL semantics", "SQL three-valued logic", "unknown truth value", "COALESCE trap", "UNKNOWN in WHERE"],
    domain: "analytics-engineering",
    short: "SQL comparisons with NULL return UNKNOWN, so filters silently drop rows and NOT IN can return nothing.",
    definition: "SQL predicates have three outcomes: TRUE, FALSE and UNKNOWN, and any comparison involving NULL yields UNKNOWN, which WHERE treats like FALSE. A filter such as `status <> 'cancelled'` therefore also removes every row whose status is NULL, and `NOT IN` against a list containing a NULL returns no rows at all. Arithmetic propagates the same way, so `amount + discount` is NULL whenever either side is. Null-safe operators, explicit COALESCE and NOT EXISTS make the intended behavior explicit.",
    voiceLineage: {
      primaryVoice: "Tristan Handy / dbt Labs · Analytics Engineering",
      voiceId: "tristan-handy-dbt",
      traditionNote: "Relational theory gave SQL a third truth value for missing data, and analytics engineering treats its silent row loss as a correctness risk to test for rather than an edge case to remember."
    },
    typicalValues: [
      "Use `IS DISTINCT FROM` (or `COALESCE(col, 'unknown') <> ...`) for inequality filters on nullable columns",
      "Prefer `NOT EXISTS` over `NOT IN` whenever the subquery column is nullable",
      "Use `not_null` when NULLs are forbidden. `accepted_values` checks only non-NULL values"
    ],
    implementationNotes: [
      "Rewrite `WHERE status <> 'cancelled'` as `WHERE status IS DISTINCT FROM 'cancelled'` when NULL status should be kept.",
      "Replace `col NOT IN (SELECT ...)` with `NOT EXISTS (SELECT 1 FROM x WHERE x.key = o.key)`.",
      "Wrap additive terms that may be missing, as in `amount + COALESCE(discount, 0)`, and say so in a comment.",
      "Add a unit test with a NULL row in the fixture for every model that filters or compares a nullable column.",
      "Reconcile filtered counts: rows where the predicate is TRUE + FALSE + UNKNOWN must equal the input row count."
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
    companionTerms: ["sql-unit-testing", "unique-not-null-tests", "null-safe-equality-is-distinct"],
    relatedTerms: ["referential-integrity-test", "qualify-deduplication", "date-spine-gap-filling", "data-contract", "not-in-null-empty-set-trap"],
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
      primaryVoice: "Tristan Handy / dbt Labs · Analytics Engineering",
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
    aka: ["ROW_NUMBER dedup", "QUALIFY clause", "latest record per key", "dedupe CDC rows", "row number dedup"],
    domain: "analytics-engineering",
    short: "Keep one row per key with ROW_NUMBER over a fully ordered window, filtered with QUALIFY or a CTE.",
    definition: "Deduplication picks exactly one surviving row per business key, usually the latest version, by numbering the rows within each key and keeping row 1. It is deterministic only when the ORDER BY inside the window fully orders each key's rows, so ties on the main timestamp are broken by a load timestamp, log sequence or other unique column. QUALIFY filters on the window result in one statement on Snowflake, BigQuery, Databricks and DuckDB; elsewhere the same logic sits in a CTE filtered on the row number.",
    voiceLineage: {
      primaryVoice: "Tristan Handy / dbt Labs · Analytics Engineering",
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
    relatedTerms: ["change-data-capture", "upsert-merge-semantics", "surrogate-key-hashing", "exactly-once-semantics", "distinct-on-vs-row-number"],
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
      primaryVoice: "Tristan Handy / dbt Labs · Analytics Engineering",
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
      primaryVoice: "Tristan Handy / dbt Labs · Analytics Engineering",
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
      primaryVoice: "Tristan Handy / dbt Labs · Analytics Engineering",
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
      primaryVoice: "Tristan Handy / dbt Labs · Analytics Engineering",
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
      primaryVoice: "Tristan Handy / dbt Labs · Analytics Engineering",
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
      primaryVoice: "Tristan Handy / dbt Labs · Analytics Engineering",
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
      primaryVoice: "Tristan Handy / dbt Labs · Analytics Engineering",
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
      primaryVoice: "Tristan Handy / dbt Labs · Analytics Engineering",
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
      primaryVoice: "Tristan Handy / dbt Labs · Analytics Engineering",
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
      primaryVoice: "Tristan Handy / dbt Labs · Analytics Engineering",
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
      primaryVoice: "Tristan Handy / dbt Labs · Analytics Engineering",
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
  },
  {
    slug: "left-join-where-conversion",
    term: "LEFT JOIN-to-INNER JOIN WHERE Trap",
    aka: ["left join filter in where", "outer join nullified", "ON vs WHERE filter", "accidental inner join"],
    domain: "analytics-engineering",
    short: "A right-table filter in WHERE discards the NULL-extended rows, silently turning a LEFT JOIN into an INNER JOIN.",
    definition: "A LEFT JOIN keeps every left row and fills right-table columns with NULL when nothing matches. A predicate on a right-table column placed in WHERE runs after the join, evaluates to UNKNOWN on those NULL-extended rows and throws them away, so the query now behaves like an INNER JOIN. Filters that restrict which right rows may match belong in the ON clause (or in a pre-filtered CTE); WHERE is for filtering the left side or the final result.",
    voiceLineage: {
      primaryVoice: "Tristan Handy / dbt Labs · Analytics Engineering",
      voiceId: "tristan-handy-dbt",
      traditionNote: "Analytics engineering treats join semantics as a testable contract, so a dimension that must keep every entity gets a row-count assertion rather than trust in how the SQL reads."
    },
    typicalValues: [
      "Row count of a customer-grain LEFT JOIN output must equal the customer dimension row count",
      "Right-table predicates go in ON or in a filtered CTE; `WHERE right_col IS NULL` is legal only for anti-joins",
      "`WHERE r.x = 'v' OR r.key IS NULL` still drops left rows whose only matches fail the filter"
    ],
    implementationNotes: [
      "Move conditions on the right table into the ON clause: `LEFT JOIN orders o ON o.customer_id = c.customer_id AND o.status = 'paid'`.",
      "Or pre-filter the right table in a CTE (`paid_orders`) and LEFT JOIN to that, which reads more clearly in dbt models.",
      "Wrap the aggregated right side in COALESCE(…, 0) only after deciding that no match really means zero.",
      "Add a dbt test asserting the model's row count equals its driving dimension (e.g. `dbt_utils.equal_rowcount`)."
    ],
    antiPatterns: [
      "Writing `LEFT JOIN orders o ON … WHERE o.status = 'paid'` and reporting 2 of 4 customers as the full customer base.",
      "Patching with `OR o.order_id IS NULL`, which restores customers with no orders but still drops those whose orders were all refunded.",
      "Switching to INNER JOIN to make the query look intentional instead of fixing where the filter lives.",
      "Filtering on a right-table date column in WHERE when building a date-spined or zero-filled report."
    ],
    triggerPhrases: [
      "left join dropping rows",
      "customers missing after join",
      "left join acting like inner join",
      "filter in where vs on",
      "zero rows for customers with no orders",
      "where clause on joined table"
    ],
    companionTerms: ["null-propagation-three-valued", "table-grain", "referential-integrity-test"],
    relatedTerms: ["fanout-join", "date-spine-gap-filling", "not-in-null-empty-set-trap", "sql-unit-testing"],
    promptRule: "Put every right-table predicate of a LEFT JOIN in the ON clause or a pre-filtered CTE, and assert the output keeps one row per driving entity.",
    promptAvoid: "WHERE filters on right-table columns after a LEFT JOIN.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "The report must list all 4 customers with paid revenue. Filtering o.status in WHERE drops C-3 and C-4; the OR IS NULL patch still loses C-4; the ON clause keeps everyone.",
      leftTable: {
        name: "customers",
        columns: ["customer_id", "name"],
        rows: [["C-1", "Ana"], ["C-2", "Ben"], ["C-3", "Cyd"], ["C-4", "Dee"]]
      },
      rightTable: {
        name: "orders",
        columns: ["order_id", "customer_id", "status", "amount"],
        rows: [["O-1", "C-1", "paid", 50], ["O-2", "C-1", "refunded", 20], ["O-3", "C-2", "paid", 30], ["O-4", "C-4", "refunded", 15]]
      },
      modes: [
        {
          id: "where-filter",
          label: "Filter in WHERE (bug)",
          sqlSnippet: "SELECT c.customer_id, COALESCE(SUM(o.amount), 0) AS paid_revenue\nFROM customers c LEFT JOIN orders o ON o.customer_id = c.customer_id\nWHERE o.status = 'paid'\nGROUP BY 1;",
          outputColumns: ["customer_id", "paid_revenue"],
          outputRows: [["C-1", 50], ["C-2", 30]],
          status: "error",
          metricReadout: { label: "Customers in report", value: "2 of 4", delta: "C-3, C-4 silently dropped" }
        },
        {
          id: "or-is-null",
          label: "WHERE … OR o.order_id IS NULL (half fix)",
          sqlSnippet: "SELECT c.customer_id, COALESCE(SUM(o.amount), 0) AS paid_revenue\nFROM customers c LEFT JOIN orders o ON o.customer_id = c.customer_id\nWHERE o.status = 'paid' OR o.order_id IS NULL\nGROUP BY 1;",
          outputColumns: ["customer_id", "paid_revenue"],
          outputRows: [["C-1", 50], ["C-2", 30], ["C-3", 0]],
          status: "warn",
          metricReadout: { label: "Customers in report", value: "3 of 4", delta: "C-4 (refunds only) still lost" },
          highlightRows: [2]
        },
        {
          id: "on-filter",
          label: "Filter in ON (fixed)",
          sqlSnippet: "SELECT c.customer_id, COALESCE(SUM(o.amount), 0) AS paid_revenue\nFROM customers c LEFT JOIN orders o\n  ON o.customer_id = c.customer_id AND o.status = 'paid'\nGROUP BY 1;",
          outputColumns: ["customer_id", "paid_revenue"],
          outputRows: [["C-1", 50], ["C-2", 30], ["C-3", 0], ["C-4", 0]],
          status: "ok",
          metricReadout: { label: "Customers in report", value: "4 of 4", delta: "Customer grain preserved" },
          highlightRows: [2, 3]
        }
      ]
    }
  },
  {
    slug: "not-in-null-empty-set-trap",
    term: "NOT IN with NULL Empty-Result Trap",
    aka: ["NOT IN returns no rows", "NOT IN null subquery", "anti-join null trap", "use NOT EXISTS"],
    domain: "analytics-engineering",
    short: "One NULL in a NOT IN subquery makes every comparison UNKNOWN, so the query returns zero rows without an error.",
    definition: "`x NOT IN (a, b, NULL)` expands to `x <> a AND x <> b AND x <> NULL`, and the last comparison is UNKNOWN for every x, so the whole predicate can never be TRUE. A single NULL key in the exclusion subquery therefore empties the result instead of excluding one row. NOT EXISTS and a LEFT JOIN anti-join compare row by row and ignore the NULL, which is why they are the safe default for exclusion lists.",
    voiceLineage: {
      primaryVoice: "Tristan Handy / dbt Labs · Analytics Engineering",
      voiceId: "tristan-handy-dbt",
      traditionNote: "A three-valued-logic hazard that analytics engineers remove by convention, writing every exclusion as NOT EXISTS so correctness does not depend on a nullable column staying clean."
    },
    typicalValues: [
      "Default to `NOT EXISTS (SELECT 1 FROM x WHERE x.key = t.key)` for every exclusion list",
      "One NULL in the subquery is enough to return 0 rows; no warning is raised",
      "NOT IN is only safe against literal lists or columns with an enforced not_null test"
    ],
    implementationNotes: [
      "Rewrite `WHERE id NOT IN (SELECT id FROM suppressions)` as `WHERE NOT EXISTS (SELECT 1 FROM suppressions s WHERE s.id = t.id)`.",
      "Or use a LEFT JOIN anti-join: `LEFT JOIN suppressions s ON s.id = t.id WHERE s.id IS NULL`.",
      "Add a not_null test on any key column used in an exclusion subquery, even after switching to NOT EXISTS.",
      "Alert when an audience or exclusion model returns 0 rows; an empty result is almost never the intended outcome."
    ],
    antiPatterns: [
      "Building an email audience with `customer_id NOT IN (SELECT customer_id FROM unsubscribes)` when one imported unsubscribe row has a NULL id.",
      "Assuming NOT IN and NOT EXISTS are interchangeable because they agree on test data with no NULLs.",
      "Hiding the problem with `COALESCE(customer_id, '')` inside the subquery instead of rewriting the predicate.",
      "Treating a 0-row result as no eligible customers rather than as a query bug."
    ],
    triggerPhrases: [
      "not in returns nothing",
      "not in subquery empty result",
      "audience query returns zero rows",
      "exclude list with nulls",
      "not exists vs not in",
      "anti join in sql"
    ],
    companionTerms: ["null-propagation-three-valued", "unique-not-null-tests"],
    relatedTerms: ["null-safe-equality-is-distinct", "left-join-where-conversion", "referential-integrity-test", "sql-unit-testing"],
    promptRule: "Write exclusions as NOT EXISTS or a LEFT JOIN anti-join; never NOT IN against a nullable subquery column.",
    promptAvoid: "`NOT IN (SELECT nullable_col …)` exclusion filters.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "The unsubscribes table holds one row with a NULL customer_id from a bad import. NOT IN returns an empty audience; NOT EXISTS and the anti-join exclude only C-2.",
      leftTable: {
        name: "customers",
        columns: ["customer_id", "email"],
        rows: [["C-1", "ana@example.com"], ["C-2", "ben@example.com"], ["C-3", "cyd@example.com"], ["C-4", "dee@example.com"]]
      },
      rightTable: {
        name: "unsubscribes",
        columns: ["customer_id", "source"],
        rows: [["C-2", "web form"], ["NULL", "csv import"]]
      },
      modes: [
        {
          id: "not-in",
          label: "NOT IN (bug)",
          sqlSnippet: "SELECT customer_id FROM customers\nWHERE customer_id NOT IN (SELECT customer_id FROM unsubscribes);",
          outputColumns: ["customer_id"],
          outputRows: [],
          status: "error",
          metricReadout: { label: "Eligible audience", value: "0 customers", delta: "Expected 3; no error raised" }
        },
        {
          id: "not-exists",
          label: "NOT EXISTS (fixed)",
          sqlSnippet: "SELECT c.customer_id FROM customers c\nWHERE NOT EXISTS (\n  SELECT 1 FROM unsubscribes u WHERE u.customer_id = c.customer_id\n);",
          outputColumns: ["customer_id"],
          outputRows: [["C-1"], ["C-3"], ["C-4"]],
          status: "ok",
          metricReadout: { label: "Eligible audience", value: "3 customers", delta: "Only C-2 excluded" }
        },
        {
          id: "anti-join",
          label: "LEFT JOIN anti-join (fixed)",
          sqlSnippet: "SELECT c.customer_id FROM customers c\nLEFT JOIN unsubscribes u ON u.customer_id = c.customer_id\nWHERE u.customer_id IS NULL;",
          outputColumns: ["customer_id"],
          outputRows: [["C-1"], ["C-3"], ["C-4"]],
          status: "ok",
          metricReadout: { label: "Eligible audience", value: "3 customers", delta: "Same result as NOT EXISTS" }
        }
      ]
    }
  },
  {
    slug: "count-star-vs-count-col",
    term: "COUNT(*) vs. COUNT(column) vs. COUNT(DISTINCT)",
    aka: ["count star vs count column", "count distinct denominator", "row count vs entity count", "non-null count"],
    domain: "analytics-engineering",
    short: "COUNT(*) counts rows, COUNT(col) counts non-NULL values, COUNT(DISTINCT col) counts entities; mixing them skews rates.",
    definition: "The three COUNT forms answer different questions: COUNT(*) counts rows, COUNT(col) counts rows where col is not NULL, and COUNT(DISTINCT col) counts unique non-NULL values. A rate is only meaningful when the numerator and denominator are counted at the same grain, such as verified users over all users. Event tables with repeats make the gap large, because rows, non-NULL values and entities diverge as soon as one user produces several events.",
    voiceLineage: {
      primaryVoice: "Tristan Handy / dbt Labs · Analytics Engineering",
      voiceId: "tristan-handy-dbt",
      traditionNote: "Grain-aware analytics engineering insists that every ratio name its counting unit, so numerators and denominators are defined at the same entity level before anyone writes SQL."
    },
    typicalValues: [
      "Rate = COUNT(DISTINCT CASE WHEN condition THEN entity_id END) / COUNT(DISTINCT entity_id)",
      "Null rate = 1 − COUNT(col) / COUNT(*) at the row grain",
      "On event tables, rows per entity of 1.5–3× is common, so row-based rates can be off by that factor"
    ],
    implementationNotes: [
      "Name the counting unit in the metric definition (users, orders, sessions) before choosing a COUNT form.",
      "Use COUNT(DISTINCT CASE WHEN … THEN user_id END) for the numerator when the denominator is COUNT(DISTINCT user_id).",
      "Compute null rates as COUNT(*) − COUNT(col) so the row grain is explicit.",
      "Prefer aggregating to the entity grain in a CTE first, then taking simple COUNT(*) and SUM(flag) on that one-row-per-entity table."
    ],
    antiPatterns: [
      "Dividing COUNT(verified_at) by COUNT(DISTINCT user_id), mixing an event-grain numerator with a user-grain denominator.",
      "Using COUNT(*) on an event table as the user denominator for a conversion rate.",
      "Using COUNT(col) as a row count and silently excluding rows where col is NULL.",
      "Expecting COUNT(DISTINCT col) to count NULL as a value."
    ],
    triggerPhrases: [
      "conversion rate looks wrong",
      "count star or count distinct",
      "rate over 100 percent",
      "users vs events denominator",
      "null rate calculation",
      "count column ignores nulls"
    ],
    companionTerms: ["table-grain", "derived-vs-ratio-metric-order"],
    relatedTerms: ["null-propagation-three-valued", "fanout-join", "avg-of-averages-simpson-sql", "integer-division-truncation"],
    promptRule: "Name the counting unit, then count numerator and denominator at that same grain (COUNT DISTINCT entity or aggregate to entity grain first).",
    promptAvoid: "Mixed-grain ratios such as COUNT(col) / COUNT(DISTINCT id).",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "4 users produced 7 signup events; 2 users verified (U-1 twice). Only the user-grain numerator over the user-grain denominator gives the true 50% verification rate.",
      leftTable: {
        name: "signup_events",
        columns: ["event_id", "user_id", "verified_at"],
        rows: [
          ["E-1", "U-1", "2026-11-02"],
          ["E-2", "U-1", "2026-11-04"],
          ["E-3", "U-2", "NULL"],
          ["E-4", "U-2", "2026-11-05"],
          ["E-5", "U-3", "NULL"],
          ["E-6", "U-3", "NULL"],
          ["E-7", "U-4", "NULL"]
        ]
      },
      modes: [
        {
          id: "count-star",
          label: "COUNT(verified_at) / COUNT(*)",
          sqlSnippet: "SELECT COUNT(verified_at) AS numerator, COUNT(*) AS denominator,\n       COUNT(verified_at) * 1.0 / COUNT(*) AS verification_rate\nFROM signup_events;",
          outputColumns: ["numerator", "denominator", "verification_rate"],
          outputRows: [[3, 7, "42.9%"]],
          status: "warn",
          metricReadout: { label: "Verification rate", value: "42.9%", delta: "Event grain, not users" }
        },
        {
          id: "mixed-grain",
          label: "COUNT(verified_at) / COUNT(DISTINCT user_id)",
          sqlSnippet: "SELECT COUNT(verified_at) AS numerator, COUNT(DISTINCT user_id) AS denominator,\n       COUNT(verified_at) * 1.0 / COUNT(DISTINCT user_id) AS verification_rate\nFROM signup_events;",
          outputColumns: ["numerator", "denominator", "verification_rate"],
          outputRows: [[3, 4, "75.0%"]],
          status: "error",
          metricReadout: { label: "Verification rate", value: "75.0%", delta: "+25 pts: U-1 counted twice" }
        },
        {
          id: "entity-grain",
          label: "COUNT(DISTINCT verified user) / COUNT(DISTINCT user)",
          sqlSnippet: "SELECT COUNT(DISTINCT CASE WHEN verified_at IS NOT NULL THEN user_id END) AS numerator,\n       COUNT(DISTINCT user_id) AS denominator,\n       numerator * 1.0 / denominator AS verification_rate\nFROM signup_events;",
          outputColumns: ["numerator", "denominator", "verification_rate"],
          outputRows: [[2, 4, "50.0%"]],
          status: "ok",
          metricReadout: { label: "Verification rate", value: "50.0%", delta: "Same grain top and bottom" }
        }
      ]
    }
  },
  {
    slug: "integer-division-truncation",
    term: "Integer Division Truncation Trap",
    aka: ["integer division returns zero", "ctr shows 0", "cast before dividing", "int divide truncation"],
    domain: "analytics-engineering",
    short: "In Postgres, SQL Server and Redshift, INT / INT truncates, so clicks / impressions returns 0 instead of 0.03.",
    definition: "Several engines, including Postgres, SQL Server and Redshift, return an integer when both operands of `/` are integers and discard the fractional part, so `37 / 1200` is 0. Other engines return a decimal or float for the same expression, which means SQL that looks right in one dialect silently zeroes ratios when ported to another. Casting one operand to NUMERIC or DOUBLE before dividing makes the intent explicit and portable.",
    voiceLineage: {
      primaryVoice: "Tristan Handy / dbt Labs · Analytics Engineering",
      voiceId: "tristan-handy-dbt",
      traditionNote: "Cross-dialect analytics engineering favors explicit casts and shared macros over relying on any one engine's arithmetic rules, so ratio logic survives a warehouse migration."
    },
    typicalValues: [
      "Cast before dividing: `clicks::numeric / impressions` or `CAST(clicks AS DOUBLE PRECISION) / impressions`",
      "`clicks * 100 / impressions` still truncates to whole percents (3 instead of 3.08)",
      "Snowflake, BigQuery and DuckDB return fractional results for `/`; Postgres, SQL Server and Redshift truncate"
    ],
    implementationNotes: [
      "Cast the numerator explicitly in every ratio, even on engines that already return decimals, so the model is portable.",
      "Centralize ratios in a macro such as `{{ safe_divide('clicks', 'impressions') }}` that casts and guards the denominator.",
      "Add a unit test whose expected rate is fractional (e.g. 0.0308) so truncation fails loudly.",
      "Watch for multiplying by 100 to fix it: the multiplication happens in integers and still truncates."
    ],
    antiPatterns: [
      "Writing `SUM(clicks) / SUM(impressions) AS ctr` in Postgres and shipping a CTR column that is all zeros.",
      "Using `* 1.0` in one place and forgetting it in a copied model.",
      "Rounding a truncated integer result, which cannot recover the lost fraction.",
      "Assuming a query that is correct on Snowflake stays correct after moving to Postgres or Redshift."
    ],
    triggerPhrases: [
      "ctr is zero",
      "ratio returns 0",
      "division result is integer",
      "percentage shows 0",
      "click through rate all zeros",
      "cast to decimal before divide"
    ],
    companionTerms: ["divide-by-zero-nullif-guard", "sql-unit-testing"],
    relatedTerms: ["floating-point-vs-numeric-money", "count-star-vs-count-col", "derived-vs-ratio-metric-order", "dry-macros-jinja-hygiene"],
    promptRule: "Cast one operand to NUMERIC/DOUBLE before every division and test ratios with fractional expected values.",
    promptAvoid: "Bare INT / INT ratios or `* 100` without a cast.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "On Postgres both columns are INTEGER. Plain division zeroes the CTR, multiplying by 100 first still truncates to whole percents, and an explicit cast keeps the fraction.",
      leftTable: {
        name: "campaign_daily",
        columns: ["campaign", "clicks", "impressions"],
        rows: [["spring_sale", 37, 1200], ["retarget", 5, 900], ["brand", 88, 2000]]
      },
      modes: [
        {
          id: "int-div",
          label: "clicks / impressions",
          sqlSnippet: "SELECT campaign, clicks / impressions AS ctr\nFROM campaign_daily;  -- Postgres: INT / INT",
          outputColumns: ["campaign", "ctr"],
          outputRows: [["spring_sale", 0], ["retarget", 0], ["brand", 0]],
          status: "error",
          metricReadout: { label: "Campaigns with CTR > 0", value: "0 of 3", delta: "Fraction discarded" }
        },
        {
          id: "times-100",
          label: "clicks * 100 / impressions",
          sqlSnippet: "SELECT campaign, clicks * 100 / impressions AS ctr_pct\nFROM campaign_daily;",
          outputColumns: ["campaign", "ctr_pct"],
          outputRows: [["spring_sale", 3], ["retarget", 0], ["brand", 4]],
          status: "warn",
          metricReadout: { label: "spring_sale CTR", value: "3%", delta: "True value 3.08%" },
          highlightRows: [1]
        },
        {
          id: "cast",
          label: "CAST(clicks AS NUMERIC) / impressions",
          sqlSnippet: "SELECT campaign, ROUND(CAST(clicks AS NUMERIC) / impressions * 100, 2) AS ctr_pct\nFROM campaign_daily;",
          outputColumns: ["campaign", "ctr_pct"],
          outputRows: [["spring_sale", 3.08], ["retarget", 0.56], ["brand", 4.4]],
          status: "ok",
          metricReadout: { label: "spring_sale CTR", value: "3.08%", delta: "Exact to 2 dp" }
        }
      ]
    }
  },
  {
    slug: "union-vs-union-all",
    term: "UNION vs. UNION ALL Deduplication Trap",
    aka: ["union removes duplicates", "union all vs union", "stacking tables loses rows", "implicit distinct union"],
    domain: "analytics-engineering",
    short: "UNION applies an implicit DISTINCT, deleting legitimate identical rows and adding a full sort or hash step.",
    definition: "UNION returns the distinct set of rows across its inputs, while UNION ALL simply appends them. When stacked sources can legitimately contain identical rows, such as two $40 sales by the same customer in different channels, UNION silently deletes one of them and understates totals. It also forces the engine to sort or hash every row to deduplicate, so UNION ALL is the correct default and deduplication should be an explicit, keyed step.",
    voiceLineage: {
      primaryVoice: "Tristan Handy / dbt Labs · Analytics Engineering",
      voiceId: "tristan-handy-dbt",
      traditionNote: "Modular analytics engineering keeps each transformation's intent explicit, so stacking sources and removing duplicates are separate, named steps rather than one keyword's side effect."
    },
    typicalValues: [
      "Default to UNION ALL; deduplicate afterwards with ROW_NUMBER over an explicit business key",
      "Carry a `source` column through every stacked branch so overlap can be measured",
      "Assert SUM(row_count of inputs) = output row count for append-only unions"
    ],
    implementationNotes: [
      "Use UNION ALL in every staging union (`dbt_utils.union_relations` already does).",
      "Add a literal source column (`'web' AS channel`) in each branch so identical-looking rows stay distinguishable.",
      "If true overlap exists, deduplicate explicitly with QUALIFY ROW_NUMBER() OVER (PARTITION BY order_id …) = 1.",
      "Test that output row count equals the sum of input row counts unless a documented dedup step exists."
    ],
    antiPatterns: [
      "Stacking `SELECT customer_id, amount` from two channels with UNION and losing every repeated customer-amount pair.",
      "Using UNION as a cheap dedup when the real duplicates come from a broken upstream load.",
      "Selecting order_id so UNION happens to keep all rows, then paying for a full dedup sort over millions of rows.",
      "Stacking branches with columns in a different order, which UNION aligns by position, not by name."
    ],
    triggerPhrases: [
      "union losing rows",
      "union or union all",
      "revenue lower after stacking tables",
      "combine two tables into one",
      "union is slow",
      "append tables in sql"
    ],
    companionTerms: ["qualify-deduplication", "table-grain"],
    relatedTerms: ["reconciliation-control-total", "staging-intermediate-marts", "count-star-vs-count-col", "select-star-schema-drift"],
    promptRule: "Stack sources with UNION ALL plus a source column; deduplicate only with an explicit keyed ROW_NUMBER step.",
    promptAvoid: "UNION used as an implicit dedup.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "C-1 bought for $40 online and $40 in store. UNION collapses those two real sales into one; UNION ALL keeps both; UNION that includes order_id is correct but still pays for a dedup.",
      leftTable: {
        name: "web_payments",
        columns: ["order_id", "customer_id", "amount"],
        rows: [["W-1", "C-1", 40], ["W-2", "C-2", 25]]
      },
      rightTable: {
        name: "store_payments",
        columns: ["order_id", "customer_id", "amount"],
        rows: [["S-7", "C-1", 40], ["S-8", "C-3", 60]]
      },
      modes: [
        {
          id: "union",
          label: "UNION on customer_id, amount (bug)",
          sqlSnippet: "SELECT customer_id, amount FROM web_payments\nUNION\nSELECT customer_id, amount FROM store_payments;",
          outputColumns: ["customer_id", "amount"],
          outputRows: [["C-1", 40], ["C-2", 25], ["C-3", 60]],
          status: "error",
          metricReadout: { label: "Total revenue", value: "$125", delta: "−$40 (a real sale deleted)" },
          highlightRows: [0]
        },
        {
          id: "union-all",
          label: "UNION ALL + channel (fixed)",
          sqlSnippet: "SELECT 'web' AS channel, customer_id, amount FROM web_payments\nUNION ALL\nSELECT 'store', customer_id, amount FROM store_payments;",
          outputColumns: ["channel", "customer_id", "amount"],
          outputRows: [["web", "C-1", 40], ["web", "C-2", 25], ["store", "C-1", 40], ["store", "C-3", 60]],
          status: "ok",
          metricReadout: { label: "Total revenue", value: "$165", delta: "All 4 sales kept, no dedup cost" }
        },
        {
          id: "union-with-key",
          label: "UNION including order_id",
          sqlSnippet: "SELECT order_id, customer_id, amount FROM web_payments\nUNION\nSELECT order_id, customer_id, amount FROM store_payments;",
          outputColumns: ["order_id", "customer_id", "amount"],
          outputRows: [["W-1", "C-1", 40], ["W-2", "C-2", 25], ["S-7", "C-1", 40], ["S-8", "C-3", 60]],
          status: "warn",
          metricReadout: { label: "Total revenue", value: "$165", delta: "Correct, but sorts/hashes every row" }
        }
      ]
    }
  },
  {
    slug: "floating-point-vs-numeric-money",
    term: "FLOAT vs. DECIMAL/NUMERIC for Currency",
    aka: ["float rounding money", "decimal for currency", "ledger does not balance", "ieee 754 drift"],
    domain: "analytics-engineering",
    short: "Binary FLOAT cannot store 0.10 exactly, so money sums drift and balance = 0 checks fail; use fixed-precision DECIMAL.",
    definition: "FLOAT and DOUBLE store numbers in binary, so most decimal fractions such as 0.10 and 0.20 are approximations, and sums accumulate tiny errors like 5.55e-17. On a ledger that should net to zero, an equality check then fails, reconciliations flag phantom differences, and GROUP BY on a float amount can split values that print identically. Fixed-precision DECIMAL or NUMERIC types store cents exactly, which is why currency columns, ledger amounts and FX-converted values should use them.",
    voiceLineage: {
      primaryVoice: "Tristan Handy / dbt Labs · Analytics Engineering",
      voiceId: "tristan-handy-dbt",
      traditionNote: "Analytics engineering pushes type decisions into model contracts, so financially material columns carry an enforced decimal precision instead of whatever type a loader inferred."
    },
    typicalValues: [
      "Currency: DECIMAL(18,2) for posted amounts, DECIMAL(18,4) or wider for unit prices and FX-converted values",
      "Never compare money with `= 0`; on legacy FLOAT columns, compare ABS(x) < 0.005",
      "Cast to DECIMAL as early as staging; JSON and CSV loaders often infer DOUBLE"
    ],
    implementationNotes: [
      "Cast amount columns to DECIMAL(18,2) or DECIMAL(18,4) in the staging model, not in the mart.",
      "Declare the type in an enforced model contract so a loader change to FLOAT fails the build.",
      "Apply FX rates in DECIMAL with explicit ROUND at the documented step (per line, not per total).",
      "Add a singular test that the ledger nets to exactly 0 per journal entry."
    ],
    antiPatterns: [
      "Summing a DOUBLE amount column and flagging balanced accounts as unbalanced because the total is 5.55e-17.",
      "Fixing drift with ROUND only in the final SELECT, leaving FLOAT values in joins and GROUP BY keys.",
      "Letting a JSON loader infer DOUBLE for prices and never casting.",
      "Using FLOAT amounts as join keys between invoices and payments."
    ],
    triggerPhrases: [
      "ledger does not balance",
      "tiny rounding difference",
      "float or decimal for money",
      "sum shows 0.30000000000000004",
      "reconciliation off by a cent",
      "currency column type"
    ],
    companionTerms: ["model-contracts-enforced", "reconciliation-control-total"],
    relatedTerms: ["integer-division-truncation", "singular-vs-generic-data-tests", "data-diff-pr-validation", "schema-evolution-compatibility"],
    promptRule: "Store and compute money in DECIMAL/NUMERIC with explicit precision; cast in staging and enforce it in the contract.",
    promptAvoid: "FLOAT/DOUBLE currency columns and `= 0` checks on floats.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "Account A-1 nets to exactly zero (0.10 + 0.20 − 0.30). Summed as DOUBLE it leaves 5.55e-17 and fails the balance check; ROUND masks it; DECIMAL is exact.",
      leftTable: {
        name: "ledger_entries",
        columns: ["entry_id", "account_id", "amount"],
        rows: [["L-1", "A-1", 0.1], ["L-2", "A-1", 0.2], ["L-3", "A-1", -0.3]]
      },
      modes: [
        {
          id: "double",
          label: "amount as DOUBLE",
          sqlSnippet: "SELECT account_id, SUM(CAST(amount AS DOUBLE)) AS balance,\n       SUM(CAST(amount AS DOUBLE)) = 0 AS is_balanced\nFROM ledger_entries GROUP BY 1;",
          outputColumns: ["account_id", "balance", "is_balanced"],
          outputRows: [["A-1", "5.551115123125783e-17", "false"]],
          status: "error",
          metricReadout: { label: "Unbalanced accounts", value: "1", delta: "Phantom break from binary rounding" }
        },
        {
          id: "round-mask",
          label: "ROUND(DOUBLE sum, 2)",
          sqlSnippet: "SELECT account_id, ROUND(SUM(CAST(amount AS DOUBLE)), 2) AS balance,\n       ROUND(SUM(CAST(amount AS DOUBLE)), 2) = 0 AS is_balanced\nFROM ledger_entries GROUP BY 1;",
          outputColumns: ["account_id", "balance", "is_balanced"],
          outputRows: [["A-1", "0.00", "true"]],
          status: "warn",
          metricReadout: { label: "Unbalanced accounts", value: "0", delta: "Masked; drift remains upstream" }
        },
        {
          id: "decimal",
          label: "amount as DECIMAL(18,2)",
          sqlSnippet: "SELECT account_id, SUM(CAST(amount AS DECIMAL(18,2))) AS balance,\n       SUM(CAST(amount AS DECIMAL(18,2))) = 0 AS is_balanced\nFROM ledger_entries GROUP BY 1;",
          outputColumns: ["account_id", "balance", "is_balanced"],
          outputRows: [["A-1", "0.00", "true"]],
          status: "ok",
          metricReadout: { label: "Unbalanced accounts", value: "0", delta: "Exact fixed-point arithmetic" }
        }
      ]
    }
  },
  {
    slug: "divide-by-zero-nullif-guard",
    term: "Divide-by-Zero NULLIF Guard",
    aka: ["division by zero error", "nullif denominator", "safe divide", "zero denominator ratio"],
    domain: "analytics-engineering",
    short: "Write ratios as numerator / NULLIF(denominator, 0) so a zero denominator yields NULL, not a crash or a fake 0.",
    definition: "Dividing by a zero denominator either aborts the whole query with a division-by-zero error or, on engines and macros that coerce it, returns a misleading 0. `x / NULLIF(y, 0)` turns the zero into NULL, so the ratio becomes undefined for that row and aggregates such as AVG skip it. Replacing that NULL with 0 afterwards reintroduces the bug, because a store with no orders then looks like a store with a perfect return rate.",
    voiceLineage: {
      primaryVoice: "Tristan Handy / dbt Labs · Analytics Engineering",
      voiceId: "tristan-handy-dbt",
      traditionNote: "Analytics engineering encodes defensive arithmetic once, in shared macros and metric definitions, rather than trusting each query author to remember edge cases."
    },
    typicalValues: [
      "Pattern: `numerator * 1.0 / NULLIF(denominator, 0)`; BigQuery `SAFE_DIVIDE` also returns NULL on a zero denominator",
      "Undefined ratios stay NULL in marts; dashboards label them n/a rather than 0%",
      "Snowflake `DIV0` and `DIV0NULL` return 0, which is the coercion to avoid for rates"
    ],
    implementationNotes: [
      "Wrap every ratio denominator in NULLIF(…, 0), or use a dbt macro that compiles to the dialect's safe divide.",
      "Keep the result NULL and document that NULL means no denominator, not zero.",
      "Count and expose rows with a zero denominator so analysts see how many entities lack a rate.",
      "Use a minimum-volume filter (e.g. orders ≥ 20) before ranking entities by a ratio."
    ],
    antiPatterns: [
      "Letting one new store with 0 orders crash the nightly returns model.",
      "Writing `COALESCE(returns / NULLIF(orders, 0), 0)`, which reports a 0% return rate for a store that sold nothing.",
      "Using DIV0 or a CASE that returns 0 and then averaging the zeros into a fleet-level rate.",
      "Filtering out zero-denominator rows silently so totals no longer reconcile."
    ],
    triggerPhrases: [
      "division by zero error",
      "safe divide in sql",
      "ratio crashes on zero",
      "nullif zero denominator",
      "rate shows 0 for new stores",
      "divide by zero dbt"
    ],
    companionTerms: ["integer-division-truncation", "derived-vs-ratio-metric-order"],
    relatedTerms: ["null-propagation-three-valued", "avg-of-averages-simpson-sql", "dry-macros-jinja-hygiene", "metric-registry"],
    promptRule: "Guard every denominator with NULLIF(den, 0) and leave undefined ratios NULL.",
    promptAvoid: "Bare division, or COALESCE-ing undefined ratios to 0.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "Store S-2 opened today with 0 orders. Bare division fails the whole model, COALESCE to 0 invents a perfect 0% return rate, and NULLIF leaves S-2 undefined.",
      leftTable: {
        name: "store_returns_daily",
        columns: ["store_id", "returns", "orders"],
        rows: [["S-1", 3, 60], ["S-2", 0, 0], ["S-3", 2, 50]]
      },
      modes: [
        {
          id: "bare",
          label: "returns / orders",
          sqlSnippet: "SELECT store_id, returns * 1.0 / orders AS return_rate\nFROM store_returns_daily;",
          outputColumns: ["error"],
          outputRows: [["ERROR: division by zero"]],
          status: "error",
          metricReadout: { label: "Model status", value: "Failed", delta: "One store blocks all stores" }
        },
        {
          id: "coalesce-zero",
          label: "COALESCE(… / NULLIF(orders, 0), 0)",
          sqlSnippet: "SELECT store_id,\n  COALESCE(returns * 1.0 / NULLIF(orders, 0), 0) AS return_rate\nFROM store_returns_daily;",
          outputColumns: ["store_id", "return_rate"],
          outputRows: [["S-1", "5.0%"], ["S-2", "0.0%"], ["S-3", "4.0%"]],
          status: "warn",
          metricReadout: { label: "S-2 return rate", value: "0.0%", delta: "Fabricated best-in-fleet" },
          highlightRows: [1]
        },
        {
          id: "nullif",
          label: "returns / NULLIF(orders, 0)",
          sqlSnippet: "SELECT store_id, returns * 1.0 / NULLIF(orders, 0) AS return_rate\nFROM store_returns_daily;",
          outputColumns: ["store_id", "return_rate"],
          outputRows: [["S-1", "5.0%"], ["S-2", "NULL"], ["S-3", "4.0%"]],
          status: "ok",
          metricReadout: { label: "S-2 return rate", value: "NULL (n/a)", delta: "Undefined, excluded from AVG" },
          highlightRows: [1]
        }
      ]
    }
  },
  {
    slug: "having-vs-where-aggregation",
    term: "WHERE vs. HAVING vs. QUALIFY Execution Order",
    aka: ["sql logical order of operations", "where vs having", "filter after window function", "qualify vs having"],
    domain: "analytics-engineering",
    short: "SQL filters rows in WHERE, groups in HAVING and window results in QUALIFY; the wrong clause errors or filters too late.",
    definition: "SQL evaluates a query in a logical order that differs from how it is written: FROM and JOIN, then WHERE, GROUP BY, HAVING, SELECT and window evaluation, QUALIFY, and finally ORDER BY and LIMIT. WHERE therefore sees raw rows and cannot reference aggregates or window results, HAVING sees groups, and QUALIFY filters window outputs (and in dialects such as BigQuery, Snowflake, Databricks and DuckDB can reference SELECT aliases). Putting a filter in a clause that runs too early is an error, and putting it in one that runs too late aggregates rows that should have been excluded first.",
    voiceLineage: {
      primaryVoice: "Tristan Handy / dbt Labs · Analytics Engineering",
      voiceId: "tristan-handy-dbt",
      traditionNote: "Analytics engineering teaches SQL as a declarative pipeline of logical stages, so each filter is placed at the stage whose grain it describes."
    },
    typicalValues: [
      "Logical order: FROM/JOIN → WHERE → GROUP BY → HAVING → SELECT/WINDOW → QUALIFY → ORDER BY/LIMIT (BigQuery, Snowflake, Databricks and DuckDB resolve SELECT aliases in QUALIFY)",
      "Row predicates in WHERE; aggregate predicates in HAVING; window predicates in QUALIFY or an outer query",
      "QUALIFY exists in Snowflake, BigQuery, Databricks and DuckDB; elsewhere filter the window in a CTE"
    ],
    implementationNotes: [
      "Ask what grain the predicate describes: a row (WHERE), a group (HAVING) or a ranked row (QUALIFY).",
      "Apply row filters such as status = 'paid' in WHERE so groups are built only from eligible rows.",
      "Filter window results with QUALIFY ROW_NUMBER() … = 1, or in an outer SELECT on engines without QUALIFY.",
      "Remember SELECT aliases are not visible in WHERE on most engines, whereas QUALIFY in Snowflake, BigQuery, Databricks and DuckDB can reference SELECT window aliases."
    ],
    antiPatterns: [
      "Writing `WHERE SUM(amount) > 1000`, which errors because aggregates do not exist yet in WHERE.",
      "Writing `WHERE ROW_NUMBER() OVER (…) = 1`, which errors because windows run after WHERE.",
      "Moving a row filter into HAVING by adding the column to GROUP BY, which aggregates refunded rows first and changes the grain.",
      "Filtering a ranked top-N before the aggregation it depends on has run."
    ],
    triggerPhrases: [
      "aggregate not allowed in where",
      "where or having",
      "filter on window function",
      "qualify clause",
      "top n per group filter",
      "sql order of execution"
    ],
    companionTerms: ["qualify-deduplication", "window-function-framing"],
    relatedTerms: ["distinct-on-vs-row-number", "conditional-aggregation-filter", "table-grain", "left-join-where-conversion"],
    promptRule: "Place each filter at the logical stage of its grain: WHERE for rows, HAVING for groups, QUALIFY for window results.",
    promptAvoid: "Aggregates or window functions in WHERE; row filters smuggled into HAVING.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "Goal: top 3 customers by paid revenue among those above $1,000. Each scenario puts a filter in a different clause of SQL's logical pipeline.",
      nodes: [
        { id: "from", label: "FROM / JOIN", layer: "rows", defaultLatencyMs: 120 },
        { id: "where", label: "WHERE status = 'paid'", layer: "rows", defaultLatencyMs: 40 },
        { id: "group", label: "GROUP BY customer_id", layer: "groups", defaultLatencyMs: 90 },
        { id: "having", label: "HAVING SUM(amount) > 1000", layer: "groups", defaultLatencyMs: 10 },
        { id: "window", label: "RANK() OVER (ORDER BY revenue DESC)", layer: "window", defaultLatencyMs: 30 },
        { id: "qualify", label: "QUALIFY rnk <= 3", layer: "window", defaultLatencyMs: 5 },
        { id: "select", label: "SELECT / ORDER BY / LIMIT", layer: "output", defaultLatencyMs: 5 }
      ],
      edges: [
        { from: "from", to: "where" },
        { from: "where", to: "group" },
        { from: "group", to: "having" },
        { from: "having", to: "window" },
        { from: "window", to: "qualify" },
        { from: "qualify", to: "select" }
      ],
      scenarios: [
        {
          id: "correct",
          label: "Each filter in its own clause",
          nodeStates: { from: "healthy", where: "healthy", group: "healthy", having: "healthy", window: "healthy", qualify: "healthy", select: "healthy" },
          summaryMetric: { label: "Result", value: "3 customers, paid revenue only" },
          explanation: "Refunds are removed in WHERE before grouping, HAVING keeps groups above $1,000, and QUALIFY trims the ranked output to 3."
        },
        {
          id: "agg-in-where",
          label: "WHERE SUM(amount) > 1000",
          nodeStates: { from: "healthy", where: "failed", group: "skipped", having: "skipped", window: "skipped", qualify: "skipped", select: "skipped" },
          summaryMetric: { label: "Result", value: "Error: aggregate in WHERE" },
          explanation: "WHERE runs before GROUP BY, so SUM() has nothing to aggregate yet; the engine rejects the query."
        },
        {
          id: "window-in-where",
          label: "WHERE RANK() OVER (…) <= 3",
          nodeStates: { from: "healthy", where: "failed", group: "skipped", having: "skipped", window: "skipped", qualify: "skipped", select: "skipped" },
          summaryMetric: { label: "Result", value: "Error: window in WHERE" },
          explanation: "Window functions are evaluated after HAVING, so they cannot be referenced in WHERE; use QUALIFY or an outer query."
        },
        {
          id: "row-filter-in-having",
          label: "status = 'paid' moved to HAVING",
          nodeStates: { from: "healthy", where: "skipped", group: "degraded", having: "degraded", window: "healthy", qualify: "healthy", select: "healthy" },
          summaryMetric: { label: "Rows aggregated", value: "100% incl. refunds" },
          explanation: "To reference status in HAVING it must join GROUP BY, which splits each customer by status and aggregates refunded rows before discarding them: slower and a different grain."
        }
      ]
    }
  },
  {
    slug: "distinct-on-vs-row-number",
    term: "Deterministic Tie-Breaking in Deduplication",
    aka: ["dedup tie breaker", "nondeterministic row_number", "distinct on order by", "flapping dedup results"],
    domain: "analytics-engineering",
    short: "If the dedup ORDER BY has ties, the surviving row can change between runs; add a unique secondary sort key.",
    definition: "ROW_NUMBER, DISTINCT ON and QUALIFY pick a survivor based on the window's ORDER BY, and when two rows tie on every sort key the engine may return either one. Distributed warehouses process partitions in varying order, so an identical query can keep a different row on each run, flipping attribute values and breaking incremental diffs and snapshots. Adding a unique tie-breaker such as a log sequence number, load timestamp or source primary key makes the result deterministic.",
    voiceLineage: {
      primaryVoice: "Tristan Handy / dbt Labs · Analytics Engineering",
      voiceId: "tristan-handy-dbt",
      traditionNote: "Analytics engineering treats reproducibility as a property of the code, so the same inputs must always produce the same model output regardless of execution order."
    },
    typicalValues: [
      "ORDER BY updated_at DESC, _loaded_at DESC, source_row_id DESC: the final key must be unique within the partition",
      "Postgres DISTINCT ON keeps the first row per key under ORDER BY; ties there are just as arbitrary",
      "Run the dedup twice and diff the outputs; any changed row signals an incomplete ordering"
    ],
    implementationNotes: [
      "Append a unique column (CDC log sequence, update_id, file row number) as the last ORDER BY key in every dedup window.",
      "In Postgres, start ORDER BY with the DISTINCT ON keys and finish with the same unique tie-breaker.",
      "Add a test that the partition key plus ordering columns are unique (dbt_utils.unique_combination_of_columns).",
      "Treat source timestamps truncated to seconds as tie-prone and always add a tie-breaker."
    ],
    antiPatterns: [
      "Deduplicating with `ORDER BY updated_at DESC` when bulk updates stamp many rows with the same second.",
      "Using `ORDER BY 1` or no ORDER BY inside ROW_NUMBER.",
      "Debugging a flapping SCD2 snapshot without checking the dedup ordering upstream.",
      "Using ANY_VALUE or MAX on several columns independently, which can stitch values from different source rows."
    ],
    triggerPhrases: [
      "dedup returns different rows each run",
      "row_number tie",
      "nondeterministic results",
      "latest record flips",
      "distinct on postgres",
      "snapshot keeps changing"
    ],
    companionTerms: ["qualify-deduplication", "unique-not-null-tests"],
    relatedTerms: ["dbt-snapshot-check-vs-timestamp", "row-hash-regression-diff", "having-vs-where-aggregation", "change-data-capture"],
    promptRule: "End every dedup window's ORDER BY with a column that is unique within the partition.",
    promptAvoid: "ROW_NUMBER/DISTINCT ON ordered only by a tie-prone timestamp.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "Two updates to C-1 share the same updated_at second. Ordering by updated_at alone keeps whichever row the engine reads first, so two identical runs disagree.",
      leftTable: {
        name: "customer_updates",
        columns: ["customer_id", "email", "updated_at", "update_id"],
        rows: [
          ["C-1", "ana@old.example", "2026-11-03 10:00:00", 101],
          ["C-1", "ana@new.example", "2026-11-03 10:00:00", 102],
          ["C-2", "ben@example.com", "2026-11-01 09:12:00", 87]
        ]
      },
      modes: [
        {
          id: "run-1",
          label: "ORDER BY updated_at DESC (run 1)",
          sqlSnippet: "SELECT customer_id, email FROM customer_updates\nQUALIFY ROW_NUMBER() OVER (\n  PARTITION BY customer_id ORDER BY updated_at DESC) = 1;",
          outputColumns: ["customer_id", "email"],
          outputRows: [["C-1", "ana@old.example"], ["C-2", "ben@example.com"]],
          status: "warn",
          metricReadout: { label: "C-1 email", value: "ana@old.example", delta: "Tie broken arbitrarily" },
          highlightRows: [0]
        },
        {
          id: "run-2",
          label: "Same query (run 2)",
          sqlSnippet: "-- identical SQL, different partition read order\nQUALIFY ROW_NUMBER() OVER (\n  PARTITION BY customer_id ORDER BY updated_at DESC) = 1;",
          outputColumns: ["customer_id", "email"],
          outputRows: [["C-1", "ana@new.example"], ["C-2", "ben@example.com"]],
          status: "error",
          metricReadout: { label: "Rows changed between identical runs", value: "1 of 2", delta: "Snapshots and diffs flap" },
          highlightRows: [0]
        },
        {
          id: "tie-break",
          label: "ORDER BY updated_at DESC, update_id DESC",
          sqlSnippet: "SELECT customer_id, email FROM customer_updates\nQUALIFY ROW_NUMBER() OVER (\n  PARTITION BY customer_id ORDER BY updated_at DESC, update_id DESC) = 1;",
          outputColumns: ["customer_id", "email"],
          outputRows: [["C-1", "ana@new.example"], ["C-2", "ben@example.com"]],
          status: "ok",
          metricReadout: { label: "Rows changed between runs", value: "0", delta: "Deterministic survivor" }
        }
      ]
    }
  },
  {
    slug: "null-safe-equality-is-distinct",
    term: "Null-Safe Equality (`IS NOT DISTINCT FROM`)",
    aka: ["IS DISTINCT FROM", "null safe comparison", "equal_null", "null-safe change detection"],
    domain: "analytics-engineering",
    short: "IS [NOT] DISTINCT FROM treats NULL as a comparable value, so change detection catches NULL-to-value updates.",
    definition: "Ordinary `=` and `<>` return UNKNOWN when either side is NULL, so `old.phone <> new.phone` never fires for a change from NULL to a value or from a value to NULL. `IS DISTINCT FROM` returns TRUE or FALSE in every case and treats two NULLs as equal, which is exactly the semantics change detection, data diffs and nullable join keys need. Engines spell it differently (Snowflake also offers EQUAL_NULL, MySQL uses <=>), so dbt projects often wrap it in a macro.",
    voiceLineage: {
      primaryVoice: "Tristan Handy / dbt Labs · Analytics Engineering",
      voiceId: "tristan-handy-dbt",
      traditionNote: "A three-valued-logic fix that analytics engineers standardize in change-detection and diffing code, where a missed NULL transition corrupts history rather than one report."
    },
    typicalValues: [
      "Change detection: `WHERE old.col IS DISTINCT FROM new.col` for every tracked column",
      "Null-safe join: `ON a.region IS NOT DISTINCT FROM b.region` when NULL is a real bucket",
      "COALESCE sentinels (e.g. '' or -1) collide with genuine values; prefer the null-safe operator"
    ],
    implementationNotes: [
      "Replace `<>` with IS DISTINCT FROM in SCD2 and incremental change-detection predicates.",
      "Or compare row hashes built with explicit NULL markers, so NULL and empty string hash differently.",
      "Use a cross-dialect macro if the warehouse lacks the operator.",
      "Add a unit-test fixture with NULL → value and value → NULL transitions."
    ],
    antiPatterns: [
      "Detecting changes with `old.phone <> new.phone` and missing every phone number that was added or removed.",
      "Using `COALESCE(old.col, '') <> COALESCE(new.col, '')`, which treats NULL and empty string as the same value.",
      "Joining on nullable dimension keys with `=` and silently dropping the NULL bucket.",
      "Hashing rows by concatenating columns so NULLs vanish from the hash input."
    ],
    triggerPhrases: [
      "change detection missing nulls",
      "null not equal to null",
      "is distinct from",
      "scd2 misses changes",
      "compare columns with nulls",
      "null safe join"
    ],
    companionTerms: ["null-propagation-three-valued", "scd-type-2"],
    relatedTerms: ["dbt-snapshot-check-vs-timestamp", "row-hash-regression-diff", "surrogate-key-hashing", "not-in-null-empty-set-trap"],
    promptRule: "Use IS DISTINCT FROM (or a null-aware hash) for change detection and nullable join keys.",
    promptAvoid: "`<>` or COALESCE-sentinel comparisons on nullable columns.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "C-1 gained a phone, C-2 removed theirs, C-3 is unchanged. <> sees no changes; COALESCE sentinels work here but collide with empty strings; IS DISTINCT FROM catches both.",
      leftTable: {
        name: "dim_customer_current",
        columns: ["customer_id", "phone"],
        rows: [["C-1", "NULL"], ["C-2", "555-0101"], ["C-3", "NULL"]]
      },
      rightTable: {
        name: "stg_customer_incoming",
        columns: ["customer_id", "phone"],
        rows: [["C-1", "555-0199"], ["C-2", "NULL"], ["C-3", "NULL"]]
      },
      modes: [
        {
          id: "not-equal",
          label: "cur.phone <> inc.phone",
          sqlSnippet: "SELECT inc.customer_id FROM dim_customer_current cur\nJOIN stg_customer_incoming inc USING (customer_id)\nWHERE cur.phone <> inc.phone;",
          outputColumns: ["customer_id"],
          outputRows: [],
          status: "error",
          metricReadout: { label: "Changes detected", value: "0 of 2", delta: "NULL comparisons are UNKNOWN" }
        },
        {
          id: "coalesce",
          label: "COALESCE(…, '') <> COALESCE(…, '')",
          sqlSnippet: "WHERE COALESCE(cur.phone, '') <> COALESCE(inc.phone, '')",
          outputColumns: ["customer_id"],
          outputRows: [["C-1"], ["C-2"]],
          status: "warn",
          metricReadout: { label: "Changes detected", value: "2 of 2", delta: "Misses NULL → '' changes" }
        },
        {
          id: "is-distinct",
          label: "cur.phone IS DISTINCT FROM inc.phone",
          sqlSnippet: "SELECT inc.customer_id FROM dim_customer_current cur\nJOIN stg_customer_incoming inc USING (customer_id)\nWHERE cur.phone IS DISTINCT FROM inc.phone;",
          outputColumns: ["customer_id"],
          outputRows: [["C-1"], ["C-2"]],
          status: "ok",
          metricReadout: { label: "Changes detected", value: "2 of 2", delta: "C-3 correctly unchanged" }
        }
      ]
    }
  },
  {
    slug: "correlating-subquery-vs-lateral",
    term: "Correlated Subquery vs. LATERAL Join",
    aka: ["correlated subquery slow", "lateral join", "cross join lateral", "top n per group subquery"],
    domain: "analytics-engineering",
    short: "A correlated subquery re-runs per outer row; rewrite it as a window function or a LATERAL join to stay set-based.",
    definition: "A correlated subquery references a column of the outer query, so logically it runs once per outer row, and engines that cannot decorrelate it fall back to slow nested loops or reject it outright. A scalar subquery can also return only one column and one row, which forces repeated subqueries to fetch several attributes of the same latest record. Window functions with QUALIFY express latest-per-key in one pass, and LEFT JOIN LATERAL returns several columns or top-N rows per outer row while keeping outer rows that have no match.",
    voiceLineage: {
      primaryVoice: "Tristan Handy / dbt Labs · Analytics Engineering",
      voiceId: "tristan-handy-dbt",
      traditionNote: "Analytics engineering prefers set-based SQL that warehouse optimizers parallelize well, writing row-by-row lookups as joins and windows instead of procedural subqueries."
    },
    typicalValues: [
      "Latest row per key: QUALIFY ROW_NUMBER() OVER (PARTITION BY key ORDER BY ts DESC, id DESC) = 1",
      "Top-N per key with several columns: LEFT JOIN LATERAL (… ORDER BY … LIMIT N) ON TRUE",
      "Two or more scalar subqueries against the same table for one row is a rewrite signal"
    ],
    implementationNotes: [
      "Rewrite latest-value lookups as a windowed CTE joined once to the outer table.",
      "Use LEFT JOIN LATERAL … ON TRUE where supported (e.g. Postgres, DuckDB) when you need top-N or several columns per row.",
      "Check EXPLAIN for nested loops or repeated subplans before shipping a correlated subquery to a large table.",
      "On BigQuery, prefer the window rewrite; correlated subqueries with LIMIT are restricted."
    ],
    antiPatterns: [
      "Selecting latest amount, latest date and latest status with three separate correlated subqueries.",
      "Using CROSS JOIN LATERAL instead of LEFT JOIN LATERAL and silently dropping customers with no orders.",
      "Running a correlated subquery over a 50M-row outer table in a dbt model without checking the plan.",
      "Replacing the subquery with a plain join plus MAX(ts), then joining back on a non-unique timestamp."
    ],
    triggerPhrases: [
      "correlated subquery is slow",
      "latest order per customer",
      "lateral join",
      "subquery in select clause",
      "top n per group",
      "get most recent row per id"
    ],
    companionTerms: ["qualify-deduplication", "distinct-on-vs-row-number"],
    relatedTerms: ["asof-join", "window-function-framing", "range-join-optimization", "cte-materialization-fence"],
    promptRule: "Express per-row lookups set-based: window + QUALIFY for latest-per-key, LEFT JOIN LATERAL for top-N or multi-column.",
    promptAvoid: "Repeated scalar correlated subqueries over large tables.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "Latest order per customer. The scalar subquery runs once per customer and returns one column; LATERAL returns several; the window version scans orders once.",
      leftTable: {
        name: "customers",
        columns: ["customer_id"],
        rows: [["C-1"], ["C-2"], ["C-3"]]
      },
      rightTable: {
        name: "orders",
        columns: ["order_id", "customer_id", "ordered_at", "amount"],
        rows: [["O-1", "C-1", "2026-11-01", 40], ["O-2", "C-1", "2026-11-09", 55], ["O-3", "C-2", "2026-11-04", 20], ["O-4", "C-2", "2026-11-02", 35]]
      },
      modes: [
        {
          id: "correlated",
          label: "Correlated scalar subquery",
          sqlSnippet: "SELECT c.customer_id,\n  (SELECT o.amount FROM orders o\n   WHERE o.customer_id = c.customer_id\n   ORDER BY o.ordered_at DESC LIMIT 1) AS latest_amount\nFROM customers c;",
          outputColumns: ["customer_id", "latest_amount"],
          outputRows: [["C-1", 55], ["C-2", 20], ["C-3", "NULL"]],
          status: "warn",
          metricReadout: { label: "Inner query executions", value: "3 (one per customer)", delta: "1 column only; plan may nest-loop" }
        },
        {
          id: "lateral",
          label: "LEFT JOIN LATERAL",
          sqlSnippet: "SELECT c.customer_id, l.order_id, l.amount\nFROM customers c\nLEFT JOIN LATERAL (\n  SELECT order_id, amount FROM orders o\n  WHERE o.customer_id = c.customer_id\n  ORDER BY ordered_at DESC LIMIT 1) l ON TRUE;",
          outputColumns: ["customer_id", "order_id", "amount"],
          outputRows: [["C-1", "O-2", 55], ["C-2", "O-3", 20], ["C-3", "NULL", "NULL"]],
          status: "ok",
          metricReadout: { label: "Columns per lookup", value: "Any number", delta: "C-3 kept via LEFT … ON TRUE" }
        },
        {
          id: "window",
          label: "Window + QUALIFY, then join",
          sqlSnippet: "WITH latest AS (\n  SELECT customer_id, order_id, amount FROM orders\n  QUALIFY ROW_NUMBER() OVER (PARTITION BY customer_id\n    ORDER BY ordered_at DESC, order_id DESC) = 1)\nSELECT c.customer_id, l.order_id, l.amount\nFROM customers c LEFT JOIN latest l USING (customer_id);",
          outputColumns: ["customer_id", "order_id", "amount"],
          outputRows: [["C-1", "O-2", 55], ["C-2", "O-3", 20], ["C-3", "NULL", "NULL"]],
          status: "ok",
          metricReadout: { label: "Scans of orders", value: "1", delta: "Set-based, parallel-friendly" }
        }
      ]
    }
  },
  {
    slug: "avg-of-averages-simpson-sql",
    term: "Average-of-Averages Weighted Mean Trap",
    aka: ["average of averages", "avg of daily aov", "unweighted mean of ratios", "weighted average sql"],
    domain: "analytics-engineering",
    short: "AVG(daily_aov) weights a 4-order day like a 300-order day; compute SUM(revenue) / SUM(orders) from base measures.",
    definition: "Averaging pre-computed averages gives every group equal weight regardless of its size, so a tiny day, store or segment can drag the result far from the true mean. The correct roll-up recomputes the ratio from its additive components, such as SUM(revenue) / SUM(orders), at whatever grain is requested. This is why marts should store numerators and denominators rather than only the finished ratio.",
    voiceLineage: {
      primaryVoice: "Tristan Handy / dbt Labs · Analytics Engineering",
      voiceId: "tristan-handy-dbt",
      traditionNote: "Analytics engineering keeps measures additive in marts and defers ratio arithmetic to query time, so any roll-up can be recomputed exactly from base components."
    },
    typicalValues: [
      "Rolled-up ratio = SUM(numerator) / SUM(denominator), never AVG(ratio)",
      "Store both components (revenue, orders) alongside any pre-computed ratio column",
      "Unweighted means of ratios are valid only when every group should count equally by design"
    ],
    implementationNotes: [
      "Keep additive measures (revenue, orders, sessions) in daily or store-level marts and derive ratios at query time.",
      "Define ratio metrics in the semantic layer as ratio type with separate numerator and denominator measures.",
      "If an equal-weight average is intended (e.g. average store performance), name it explicitly as unweighted.",
      "Add a reconciliation test: weighted roll-up of the ratio must equal the ratio of the totals."
    ],
    antiPatterns: [
      "Reporting monthly AOV as AVG(daily_aov) from a daily summary table.",
      "Averaging conversion rates across campaigns of wildly different traffic.",
      "Building a mart that stores only the ratio, which makes correct roll-ups impossible.",
      "Averaging percentiles (e.g. AVG(p95_latency)) across hours and calling it the p95."
    ],
    triggerPhrases: [
      "average of averages",
      "monthly aov from daily table",
      "rolled up conversion rate wrong",
      "weighted average in sql",
      "avg of ratios",
      "aov doesn't match finance"
    ],
    companionTerms: ["derived-vs-ratio-metric-order", "semi-additive-facts"],
    relatedTerms: ["simpsons-paradox", "count-star-vs-count-col", "ratio-metrics-delta-method", "divide-by-zero-nullif-guard"],
    promptRule: "Roll up ratios as SUM(numerator) / SUM(denominator) from stored base measures.",
    promptAvoid: "AVG() over pre-computed ratio columns.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "A 4-order day with $100 AOV sits between two 200+ order days at $30. AVG of daily AOV says $53.33; the true 3-day AOV is $30.56.",
      leftTable: {
        name: "daily_sales",
        columns: ["sale_date", "revenue", "orders", "daily_aov"],
        rows: [["2026-11-28", 9000, 300, 30], ["2026-11-29", 400, 4, 100], ["2026-11-30", 6000, 200, 30]]
      },
      modes: [
        {
          id: "avg-of-avg",
          label: "AVG(daily_aov)",
          sqlSnippet: "SELECT AVG(daily_aov) AS aov FROM daily_sales;",
          outputColumns: ["aov"],
          outputRows: [["$53.33"]],
          status: "error",
          metricReadout: { label: "3-day AOV", value: "$53.33", delta: "+75% vs true AOV" }
        },
        {
          id: "ratio-of-sums",
          label: "SUM(revenue) / SUM(orders)",
          sqlSnippet: "SELECT SUM(revenue) * 1.0 / SUM(orders) AS aov FROM daily_sales;",
          outputColumns: ["aov"],
          outputRows: [["$30.56"]],
          status: "ok",
          metricReadout: { label: "3-day AOV", value: "$30.56", delta: "15,400 / 504 orders" }
        },
        {
          id: "weighted",
          label: "Order-weighted AVG(daily_aov)",
          sqlSnippet: "SELECT SUM(daily_aov * orders) * 1.0 / SUM(orders) AS aov FROM daily_sales;",
          outputColumns: ["aov"],
          outputRows: [["$30.56"]],
          status: "ok",
          metricReadout: { label: "3-day AOV", value: "$30.56", delta: "Same, but needs orders stored" }
        }
      ]
    }
  },
  {
    slug: "incremental-strategy-merge-vs-delete-insert",
    term: "Incremental Strategy: Merge vs. Delete+Insert vs. Microbatch",
    aka: ["incremental_strategy", "merge vs delete insert", "insert_overwrite", "microbatch incremental"],
    domain: "analytics-engineering",
    short: "MERGE upserts keys anywhere in the target; delete+insert, insert_overwrite and microbatch replace bounded slices instead.",
    definition: "dbt's incremental_strategy decides how new rows land in an existing table. `merge` matches every incoming row on unique_key against the target, which handles updates anywhere in history but can scan the whole target, while `delete+insert` and `insert_overwrite` replace a bounded set of keys or partitions and are cheaper and naturally idempotent when the slice is well defined. `microbatch` (dbt 1.9+) splits the model into event_time batches that can be retried, backfilled and reprocessed with a lookback independently, and `append` just inserts, which is only safe for truly immutable events.",
    voiceLineage: {
      primaryVoice: "Tristan Handy / dbt Labs · Analytics Engineering",
      voiceId: "tristan-handy-dbt",
      traditionNote: "Analytics engineering makes the write pattern an explicit model configuration, so cost, idempotency and late-data behavior are chosen deliberately instead of inherited from a default."
    },
    typicalValues: [
      "Append-only events partitioned by day: insert_overwrite or microbatch with a 1–3 day lookback",
      "Mutable records updated anywhere in history: merge on a tested unique_key, ideally with incremental_predicates",
      "Microbatch requires event_time, batch_size and begin; lookback defaults to 1 batch",
      "Append is safe only when the source is immutable and the loader is exactly-once"
    ],
    implementationNotes: [
      "Start from the source's mutation pattern: immutable events, bounded late updates or updates anywhere.",
      "For merge, add a unique + not_null test on unique_key; duplicates in the batch break or multiply the upsert.",
      "For partition replacement, make sure the model recomputes the full partition, not just new rows, or it will delete data.",
      "For microbatch, set event_time on upstream models too so each batch reads only its slice.",
      "Re-check the choice when the table grows: a merge that was fine at 10 GB can dominate spend at 10 TB."
    ],
    antiPatterns: [
      "Using append on a source that sends updates, so every change becomes a duplicate row.",
      "Running merge without incremental_predicates on a multi-year fact table to update one day.",
      "Using insert_overwrite while the model selects only rows loaded since the last run, which wipes the rest of each touched partition.",
      "Choosing merge with a non-unique unique_key, which fails on some engines and duplicates rows on others."
    ],
    triggerPhrases: [
      "which incremental strategy",
      "merge is too expensive",
      "delete insert vs merge",
      "microbatch dbt",
      "insert overwrite partitions",
      "incremental model upsert"
    ],
    companionTerms: ["incremental-materialization", "idempotency", "incremental-lookback-window"],
    relatedTerms: ["incremental-predicate-pruning", "upsert-merge-semantics", "late-arriving-incremental-drift", "partition-pruning"],
    promptRule: "Choose incremental_strategy from the source's mutation pattern and target size; prefer bounded partition replacement or microbatch over full-target MERGE.",
    promptAvoid: "Append on mutable sources or unbounded MERGE scans on large targets.",
    demoConfig: {
      archetype: "architecture-tradeoff-dial",
      caption: "Pick the source pattern to see which incremental strategy fits. Scores are relative heuristics, not benchmarks.",
      axes: ["Cost on large targets", "Updates to old rows", "Late-data correctness", "Retry / backfill ergonomics", "Simplicity"],
      options: [
        { id: "merge", label: "merge (unique_key upsert)", scores: [35, 95, 80, 50, 70], bestFor: "Mutable records whose updates can touch any point in history", avoidWhen: "The target is huge and changes cluster in recent partitions" },
        { id: "delete-insert", label: "delete+insert", scores: [70, 70, 80, 60, 75], bestFor: "Reprocessing a keyed or date-bounded window idempotently on engines without partition overwrite", avoidWhen: "The delete predicate cannot be bounded and scans the full target" },
        { id: "insert-overwrite", label: "insert_overwrite (partitions)", scores: [90, 40, 85, 65, 60], bestFor: "Date-partitioned facts where whole partitions are recomputed each run", avoidWhen: "The model computes only new rows instead of complete partitions" },
        { id: "microbatch", label: "microbatch (event_time batches)", scores: [85, 45, 90, 95, 55], bestFor: "Large time-series facts needing lookback, targeted backfills and per-batch retries", avoidWhen: "There is no reliable event_time column or updates are not time-bounded" },
        { id: "append", label: "append", scores: [100, 0, 20, 30, 95], bestFor: "Immutable logs from an exactly-once loader", avoidWhen: "The source can resend or update rows" }
      ],
      presets: [
        { id: "events", label: "Clickstream events, late arrivals up to 3 days", recommendedOptionId: "microbatch", rationale: "Daily batches with a 3-day lookback reprocess late events, and any failed day can be retried alone." },
        { id: "mutable", label: "Subscriptions table updated anywhere in history", recommendedOptionId: "merge", rationale: "Updates can hit rows of any age, so only a keyed upsert keeps them current; bound it with incremental_predicates where possible." },
        { id: "partitioned", label: "BigQuery fact table partitioned by order_date", recommendedOptionId: "insert-overwrite", rationale: "Recomputing whole recent partitions is cheap, idempotent and avoids a full-target merge scan." },
        { id: "keyed-window", label: "Postgres or Redshift table, reprocess last 7 days", recommendedOptionId: "delete-insert", rationale: "Deleting and reinserting the bounded window is idempotent where partition overwrite is unavailable." }
      ]
    }
  },
  {
    slug: "incremental-predicate-pruning",
    term: "Incremental Predicate Pushdown",
    aka: ["incremental_predicates", "merge full table scan", "prune merge target", "DBT_INTERNAL_DEST filter"],
    domain: "analytics-engineering",
    short: "incremental_predicates bound the MERGE target side so updating one day doesn't scan five years of history.",
    definition: "Filtering the model's SELECT with is_incremental() limits the new data, but a MERGE still matches those rows against the entire target table unless the target side is bounded too. dbt's incremental_predicates config injects extra conditions on the target (aliased DBT_INTERNAL_DEST) into the merge ON clause, letting the warehouse prune old partitions or micro-partitions. The predicate must cover every target row the batch could update. A wider window alone cannot guarantee that when the filters use different timestamps.",
    voiceLineage: {
      primaryVoice: "Tristan Handy / dbt Labs · Analytics Engineering",
      voiceId: "tristan-handy-dbt",
      traditionNote: "Analytics engineering treats warehouse cost as a modeling concern, pushing pruning hints into model configuration where reviewers can see and test them."
    },
    typicalValues: [
      "`incremental_predicates: [\"DBT_INTERNAL_DEST.order_date >= dateadd(day, -7, current_date)\"]`",
      "For an unchanged order_date on both sides, a 7-day target window covers a 3-day source lookback",
      "Expect scanned bytes to fall roughly in proportion to the share of partitions pruned"
    ],
    implementationNotes: [
      "Cluster or partition the target on the column used in the predicate, or there is nothing to prune.",
      "If the source filters on `updated_at`, an order updated today can have an `order_date` months outside the target window, so the MERGE misses it and inserts a duplicate. Widen the window to cover the oldest updatable row, or drop the predicate.",
      "Compare bytes scanned in the query profile before and after; a merge still scanning every partition means the predicate is not prunable.",
      "Document the window in the model YAML next to the lookback so both change together."
    ],
    antiPatterns: [
      "Filtering only the source with is_incremental() and assuming the merge is now cheap.",
      "Setting a 1-day target predicate while the source lookback is 3 days, so updates to older rows insert duplicates.",
      "Using a predicate on a column the target is not partitioned or clustered by.",
      "Wrapping the target column in a function (DATE(ts)) so the predicate is not prunable."
    ],
    triggerPhrases: [
      "merge scanning whole table",
      "incremental model expensive",
      "incremental_predicates",
      "merge cost too high",
      "limit merge to recent partitions",
      "slow incremental merge"
    ],
    companionTerms: ["incremental-strategy-merge-vs-delete-insert", "partition-pruning"],
    relatedTerms: ["incremental-lookback-window", "clustering-z-ordering", "query-cost-attribution", "sargable-query-predicates"],
    promptRule: "Bound MERGE targets with incremental_predicates on the partition/cluster column only if every possible target match is covered.",
    promptAvoid: "Unbounded MERGE target scans for small recent batches.",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "Each cell is one quarter of the fct_orders target (~120 GB). Both filters use an unchanged order_date. Updating the last 3 days scans every quarter unless the merge target is bounded.",
      rowLabels: ["2023", "2024", "2025", "2026"],
      colLabels: ["Q1", "Q2", "Q3", "Q4"],
      colorScale: "status",
      modes: [
        {
          id: "no-predicate",
          label: "Source filter only",
          cells: [
            [{ value: 120, display: "scan", detail: "2023 Q1 read to match merge keys", state: "active" }, { value: 120, display: "scan", detail: "2023 Q2 read", state: "active" }, { value: 120, display: "scan", detail: "2023 Q3 read", state: "active" }, { value: 120, display: "scan", detail: "2023 Q4 read", state: "active" }],
            [{ value: 120, display: "scan", detail: "2024 Q1 read", state: "active" }, { value: 120, display: "scan", detail: "2024 Q2 read", state: "active" }, { value: 120, display: "scan", detail: "2024 Q3 read", state: "active" }, { value: 120, display: "scan", detail: "2024 Q4 read", state: "active" }],
            [{ value: 120, display: "scan", detail: "2025 Q1 read", state: "active" }, { value: 120, display: "scan", detail: "2025 Q2 read", state: "active" }, { value: 120, display: "scan", detail: "2025 Q3 read", state: "active" }, { value: 120, display: "scan", detail: "2025 Q4 read", state: "active" }],
            [{ value: 120, display: "scan", detail: "2026 Q1 read", state: "active" }, { value: 120, display: "scan", detail: "2026 Q2 read", state: "active" }, { value: 120, display: "scan", detail: "2026 Q3 read", state: "active" }, { value: 120, display: "write", detail: "2026 Q4 holds the 3 updated days", state: "active" }]
          ],
          summaryReadout: { label: "Target scanned", value: "16 of 16 quarters (~1.9 TB)" }
        },
        {
          id: "with-predicate",
          label: "incremental_predicates (last 7 days)",
          cells: [
            [{ value: 0, display: "pruned", detail: "Outside DBT_INTERNAL_DEST.order_date window", state: "pruned" }, { value: 0, display: "pruned", detail: "Outside window", state: "pruned" }, { value: 0, display: "pruned", detail: "Outside window", state: "pruned" }, { value: 0, display: "pruned", detail: "Outside window", state: "pruned" }],
            [{ value: 0, display: "pruned", detail: "Outside window", state: "pruned" }, { value: 0, display: "pruned", detail: "Outside window", state: "pruned" }, { value: 0, display: "pruned", detail: "Outside window", state: "pruned" }, { value: 0, display: "pruned", detail: "Outside window", state: "pruned" }],
            [{ value: 0, display: "pruned", detail: "Outside window", state: "pruned" }, { value: 0, display: "pruned", detail: "Outside window", state: "pruned" }, { value: 0, display: "pruned", detail: "Outside window", state: "pruned" }, { value: 0, display: "pruned", detail: "Outside window", state: "pruned" }],
            [{ value: 0, display: "pruned", detail: "Outside window", state: "pruned" }, { value: 0, display: "pruned", detail: "Outside window", state: "pruned" }, { value: 0, display: "pruned", detail: "Outside window", state: "pruned" }, { value: 120, display: "scan", detail: "Only the partitions inside the 7-day target window are read", state: "active" }]
          ],
          summaryReadout: { label: "Target scanned", value: "1 of 16 quarters (~94% less)" }
        },
        {
          id: "too-narrow",
          label: "Target window narrower than lookback",
          cells: [
            [{ value: 0, display: "pruned", detail: "Outside window", state: "pruned" }, { value: 0, display: "pruned", detail: "Outside window", state: "pruned" }, { value: 0, display: "pruned", detail: "Outside window", state: "pruned" }, { value: 0, display: "pruned", detail: "Outside window", state: "pruned" }],
            [{ value: 0, display: "pruned", detail: "Outside window", state: "pruned" }, { value: 0, display: "pruned", detail: "Outside window", state: "pruned" }, { value: 0, display: "pruned", detail: "Outside window", state: "pruned" }, { value: 0, display: "pruned", detail: "Outside window", state: "pruned" }],
            [{ value: 0, display: "pruned", detail: "Outside window", state: "pruned" }, { value: 0, display: "pruned", detail: "Outside window", state: "pruned" }, { value: 0, display: "pruned", detail: "Outside window", state: "pruned" }, { value: 0, display: "pruned", detail: "Outside window", state: "pruned" }],
            [{ value: 0, display: "pruned", detail: "Outside window", state: "pruned" }, { value: 0, display: "pruned", detail: "Outside window", state: "pruned" }, { value: 0, display: "pruned", detail: "Outside window", state: "pruned" }, { value: 40, display: "dupes", detail: "1-day target window vs 3-day source lookback: updates to days 2–3 find no match and insert duplicates", state: "warn" }]
          ],
          summaryReadout: { label: "Result", value: "Cheap but wrong: duplicate rows for days 2–3" }
        }
      ]
    }
  },
  {
    slug: "on-schema-change-behavior",
    term: "Incremental `on_schema_change` Modes",
    aka: ["on_schema_change", "append_new_columns", "sync_all_columns", "incremental schema drift"],
    domain: "analytics-engineering",
    short: "on_schema_change decides whether new or removed columns are ignored, added, synced or fail the incremental run.",
    definition: "An incremental model's target table already exists, so when the model's SELECT gains, loses or retypes columns dbt must decide what to do. `ignore` (the default) keeps the old target columns and silently drops new ones, `append_new_columns` adds new columns, `sync_all_columns` adds new and removes missing columns including type changes, and `fail` aborts the run. None of the modes backfill historical rows for a new column, so those rows stay NULL until a full refresh or explicit backfill.",
    voiceLineage: {
      primaryVoice: "Tristan Handy / dbt Labs · Analytics Engineering",
      voiceId: "tristan-handy-dbt",
      traditionNote: "Analytics engineering prefers explicit, reviewed responses to schema drift over silent defaults, treating a table's columns as part of its interface with consumers."
    },
    typicalValues: [
      "Public or contracted marts: `fail`, so schema changes go through review",
      "Internal wide event tables: `append_new_columns`, accepting NULLs on historical rows",
      "`sync_all_columns` only where dropping a column and its history is acceptable"
    ],
    implementationNotes: [
      "Set on_schema_change explicitly in dbt_project.yml per folder instead of relying on the ignore default.",
      "Pair `fail` with an enforced model contract so the intended column list is declared in YAML.",
      "After appending a column, run a targeted backfill or full refresh if historical values matter.",
      "Alert on runs where columns were added or dropped, using run results or a schema-diff check in CI."
    ],
    antiPatterns: [
      "Leaving the default `ignore`, so a new discount_code column never reaches the target and nobody notices.",
      "Using `sync_all_columns` on a history table and dropping a column when the upstream rename lands.",
      "Assuming append_new_columns backfills the new column for existing rows.",
      "Turning on `fail` without a contract or alert, so the nightly run breaks with no owner."
    ],
    triggerPhrases: [
      "new column not showing in incremental model",
      "incremental model schema change",
      "on_schema_change",
      "column dropped from table",
      "incremental model failed schema mismatch",
      "add column to incremental model"
    ],
    companionTerms: ["model-contracts-enforced", "incremental-materialization"],
    relatedTerms: ["schema-evolution-compatibility", "select-star-schema-drift", "breaking-vs-non-breaking-change", "full-refresh-blast-radius"],
    promptRule: "Set on_schema_change explicitly (fail for contracted marts, append_new_columns for internal tables) and plan backfills for new columns.",
    promptAvoid: "Relying on the silent `ignore` default or blanket sync_all_columns.",
    demoConfig: {
      archetype: "schema-contract-validator",
      caption: "fct_orders is incremental. Each change below lands under a different on_schema_change mode; only some of them surface before a consumer notices.",
      baselineSchema: [
        { field: "order_id", type: "VARCHAR", required: true, constraint: "unique, not_null" },
        { field: "customer_id", type: "VARCHAR", required: true },
        { field: "order_total", type: "DECIMAL(18,2)", required: true },
        { field: "ordered_at", type: "TIMESTAMP", required: true }
      ],
      mutations: [
        { id: "ignore-new", label: "Add discount_code under ignore (default)", diffSummary: "+ discount_code VARCHAR in model SQL; target unchanged", severity: "warning", failingChecks: [], downstreamImpact: "The column silently never appears; analysts conclude discount data does not exist." },
        { id: "append-new", label: "Add discount_code under append_new_columns", diffSummary: "+ discount_code VARCHAR added to target", severity: "compatible", failingChecks: [], downstreamImpact: "New rows carry the code; historical rows stay NULL until backfilled, so discount-rate trends start at an artificial zero." },
        { id: "sync-drop", label: "Upstream drops order_total under sync_all_columns", diffSummary: "− order_total removed from target", severity: "breaking", failingChecks: ["exposure revenue_dashboard references order_total", "not_null_fct_orders_order_total"], downstreamImpact: "The column and all its history are dropped from the target; dashboards and the revenue metric break." },
        { id: "fail-retype", label: "order_total retyped to FLOAT under fail", diffSummary: "~ order_total DECIMAL(18,2) → FLOAT", severity: "breaking", failingChecks: ["on_schema_change=fail: schema mismatch aborts the run"], downstreamImpact: "The run stops before writing; yesterday's data stays intact and the change goes to review." }
      ]
    }
  },
  {
    slug: "full-refresh-blast-radius",
    term: "Full-Refresh Guard (`full_refresh: false`)",
    aka: ["full_refresh false", "protect incremental table", "accidental full refresh", "full refresh data loss"],
    domain: "analytics-engineering",
    short: "full_refresh: false makes a model ignore --full-refresh, protecting history the source can no longer rebuild.",
    definition: "`dbt run --full-refresh` drops and rebuilds incremental models from their current sources, which destroys any history the source no longer retains, such as events past a 30-day retention or rows deleted upstream. Setting `full_refresh: false` on such a model makes it keep running incrementally even when the flag is passed, so a broad selector cannot wipe it. Intentional rebuilds then become an explicit, reviewed operation from an archived source rather than a side effect of a flag.",
    voiceLineage: {
      primaryVoice: "Tristan Handy / dbt Labs · Analytics Engineering",
      voiceId: "tristan-handy-dbt",
      traditionNote: "Analytics engineering encodes operational safety in model configuration, so irreversible actions on unrecoverable tables are blocked by the project rather than by memory."
    },
    typicalValues: [
      "Guard every incremental model whose source retains less history than the model",
      "Snapshot-like and audit-log models: `full_refresh: false` by default",
      "Pair the guard with a zero-copy backup or time travel window covering at least one release cycle"
    ],
    implementationNotes: [
      "Add `{{ config(full_refresh = false) }}` (or set it per folder) on models whose history cannot be rebuilt from source.",
      "Document the source retention next to the guard so reviewers know why it exists.",
      "For a deliberate rebuild, clone the table first, then rebuild from archived raw files with a temporary override.",
      "Use a var-driven override (`full_refresh = var('allow_full_refresh', false)`) so rebuilds require an explicit flag."
    ],
    antiPatterns: [
      "Running `dbt build --full-refresh -s +mart_daily_active` and rebuilding a 5-year event table from a source that keeps 30 days.",
      "Relying on team memory instead of config to protect history tables.",
      "Guarding a model whose logic genuinely changed and then wondering why history was never recomputed.",
      "Using full refresh as the routine fix for incremental drift instead of fixing the lookback."
    ],
    triggerPhrases: [
      "full refresh deleted history",
      "protect incremental model",
      "prevent full refresh",
      "lost historical data dbt",
      "full_refresh config",
      "rebuild incremental safely"
    ],
    companionTerms: ["incremental-materialization", "time-travel-snapshots"],
    relatedTerms: ["data-retention-lifecycle", "late-arriving-incremental-drift", "on-schema-change-behavior", "dbt-clone-zero-copy-ci"],
    promptRule: "Set full_refresh: false on incremental models whose history the source cannot rebuild; make rebuilds explicit and backed up.",
    promptAvoid: "Broad --full-refresh runs over unrecoverable history tables.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "raw_events keeps only 30 days, but fct_events_history holds 5 years. Compare a routine run, an unguarded --full-refresh and the same flag against a guarded model.",
      nodes: [
        { id: "raw", label: "raw_events (30-day retention)", layer: "source", defaultLatencyMs: 0 },
        { id: "stg", label: "stg_events (view)", layer: "staging", defaultLatencyMs: 50 },
        { id: "fct", label: "fct_events_history (incremental)", layer: "marts", defaultLatencyMs: 900 },
        { id: "mart", label: "mart_daily_active (table)", layer: "marts", defaultLatencyMs: 300 },
        { id: "dash", label: "Growth dashboard", layer: "exposure", defaultLatencyMs: 0 }
      ],
      edges: [
        { from: "raw", to: "stg" },
        { from: "stg", to: "fct" },
        { from: "fct", to: "mart" },
        { from: "mart", to: "dash" }
      ],
      scenarios: [
        {
          id: "routine",
          label: "Routine incremental run",
          nodeStates: { raw: "healthy", stg: "healthy", fct: "healthy", mart: "healthy", dash: "healthy" },
          summaryMetric: { label: "History retained", value: "5 years" },
          explanation: "Each run merges the latest days into the existing history table."
        },
        {
          id: "unguarded",
          label: "--full-refresh, no guard",
          nodeStates: { raw: "healthy", stg: "healthy", fct: "failed", mart: "degraded", dash: "degraded" },
          summaryMetric: { label: "History retained", value: "30 days (≈4.9 years lost)" },
          explanation: "The incremental table is dropped and rebuilt from a source that only holds 30 days; every chart before last month goes blank."
        },
        {
          id: "guarded",
          label: "--full-refresh, full_refresh: false",
          nodeStates: { raw: "healthy", stg: "healthy", fct: "healthy", mart: "replaying", dash: "healthy" },
          summaryMetric: { label: "History retained", value: "5 years (0 rows lost)" },
          explanation: "The guarded model runs incrementally despite the flag, while the downstream table rebuilds as usual."
        },
        {
          id: "intentional",
          label: "Planned rebuild from archive",
          nodeStates: { raw: "skipped", stg: "skipped", fct: "replaying", mart: "replaying", dash: "healthy" },
          summaryMetric: { label: "Rollback point", value: "Zero-copy clone taken first" },
          explanation: "A reviewed runbook clones the table, then rebuilds it from archived lake files with an explicit override var."
        }
      ]
    }
  },
  {
    slug: "late-arriving-incremental-drift",
    term: "Incremental Model Silent Drift",
    aka: ["incremental vs full refresh mismatch", "incremental table diverges", "incremental model drift", "stale incremental rows"],
    domain: "analytics-engineering",
    short: "An incremental table slowly diverges from a full rebuild when late rows and updates fall outside its filter window.",
    definition: "An incremental model only reprocesses rows its is_incremental() filter selects, so any late insert, update or upstream correction outside that window is never applied. Each miss is small and the table keeps passing tests, but over weeks it diverges from what a full refresh would produce, and offsetting errors can even hide in the totals. The cure is a filter keyed on load time with a lookback sized to measured lateness, merges on a stable key, and a periodic diff against a full rebuild.",
    voiceLineage: {
      primaryVoice: "Tristan Handy / dbt Labs · Analytics Engineering",
      voiceId: "tristan-handy-dbt",
      traditionNote: "Analytics engineering holds that an incremental model is only an optimization of its full-refresh definition, so the two must be periodically proven equal."
    },
    typicalValues: [
      "Filter on loaded_at (or CDC sequence), not on business date, with lookback ≥ p99 arrival lag",
      "Diff incremental vs full-refresh build in a dev schema weekly or before big releases",
      "Tolerance: 0 mismatched keys for financial marts; a documented tolerance for event counts"
    ],
    implementationNotes: [
      "Measure arrival lag (loaded_at − event_at) and updates-after-insert per source before setting the window.",
      "Merge on a stable unique_key so reprocessed rows update in place.",
      "Schedule an audit job that builds the model fully in a scratch schema and compares it with audit_helper or data-diff.",
      "When drift is found, widen the window and backfill the affected range, not just the latest day."
    ],
    antiPatterns: [
      "Filtering with `order_date >= max(order_date) - 1` when cancellations arrive a week later.",
      "Trusting that daily totals look reasonable while positive and negative misses cancel out.",
      "Running full refresh monthly as a hidden reset instead of fixing the window.",
      "Never comparing the incremental table to a full rebuild, so drift is discovered by finance."
    ],
    triggerPhrases: [
      "incremental model doesn't match full refresh",
      "numbers change after full refresh",
      "updates missing in incremental table",
      "cancelled orders still counted",
      "incremental drift",
      "is_incremental filter misses rows"
    ],
    companionTerms: ["incremental-lookback-window", "late-arriving-data"],
    relatedTerms: ["incremental-materialization", "data-diff-pr-validation", "reconciliation-control-total", "incremental-strategy-merge-vs-delete-insert"],
    promptRule: "Filter incremental runs on load time with a lookback sized to measured lateness, merge on a key, and diff against a full rebuild periodically.",
    promptAvoid: "Business-date filters with tiny lookbacks and no full-refresh comparison.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "O-2 (Nov 28) loaded 4 days late and O-3 was cancelled a week later. A 1-day order_date lookback misses both; the daily errors partly cancel in the total.",
      leftTable: {
        name: "raw_orders",
        columns: ["order_id", "order_date", "loaded_at", "status", "amount"],
        rows: [
          ["O-1", "2026-11-28", "2026-11-28", "placed", 100],
          ["O-2", "2026-11-28", "2026-12-02", "placed", 80],
          ["O-3", "2026-11-29", "2026-12-05", "cancelled", 60],
          ["O-4", "2026-11-30", "2026-11-30", "placed", 50]
        ]
      },
      modes: [
        {
          id: "date-filter",
          label: "order_date lookback 1 day",
          sqlSnippet: "{% if is_incremental() %}\nWHERE order_date >= (SELECT MAX(order_date) FROM {{ this }}) - 1\n{% endif %}",
          outputColumns: ["order_date", "incremental_net", "full_refresh_net", "diff"],
          outputRows: [["2026-11-28", 100, 180, -80], ["2026-11-29", 60, 0, 60], ["2026-11-30", 50, 50, 0]],
          status: "error",
          metricReadout: { label: "Days drifted", value: "2 of 3", delta: "Total off by only −$20" },
          highlightRows: [0, 1]
        },
        {
          id: "audit",
          label: "Audit: incremental vs full rebuild",
          sqlSnippet: "{{ audit_helper.compare_relations(\n    a_relation=ref('fct_orders'),\n    b_relation=api.Relation.create(schema='audit', identifier='fct_orders_full'),\n    primary_key='order_id') }}",
          outputColumns: ["in_a (incremental)", "in_b (full rebuild)", "count"],
          outputRows: [["true", "true", 2], ["true", "false", 1], ["false", "true", 2]],
          status: "warn",
          metricReadout: { label: "Mismatched rows", value: "3", delta: "O-2 missing, O-3 stale status" }
        },
        {
          id: "loaded-at",
          label: "loaded_at lookback ≥ p99 lag + merge",
          sqlSnippet: "{{ config(materialized='incremental', unique_key='order_id') }}\n{% if is_incremental() %}\nWHERE loaded_at >= (SELECT MAX(loaded_at) FROM {{ this }}) - INTERVAL '8 days'\n{% endif %}",
          outputColumns: ["order_date", "incremental_net", "full_refresh_net", "diff"],
          outputRows: [["2026-11-28", 180, 180, 0], ["2026-11-29", 0, 0, 0], ["2026-11-30", 50, 50, 0]],
          status: "ok",
          metricReadout: { label: "Days drifted", value: "0 of 3", delta: "Late insert and update applied" }
        }
      ]
    }
  },
  {
    slug: "dbt-snapshot-check-vs-timestamp",
    term: "Snapshot Strategy: Timestamp vs. Check Columns",
    aka: ["snapshot timestamp strategy", "check_cols", "snapshot strategy check", "unreliable updated_at"],
    domain: "analytics-engineering",
    short: "Timestamp snapshots trust updated_at; check snapshots compare chosen columns. Wrong choice misses changes or spams versions.",
    definition: "dbt snapshots detect changes either by `timestamp`, which opens a new version whenever the source's updated_at advances, or by `check`, which compares a list of columns between the snapshot and the source. Timestamp is cheap and precise when every change bumps updated_at, but it misses edits made by batch jobs or admin tools that skip the timestamp. Check catches those edits, yet `check_cols: all` also versions noisy fields like last_seen_at on every run, so the column list should name only business attributes.",
    voiceLineage: {
      primaryVoice: "Tristan Handy / dbt Labs · Analytics Engineering",
      voiceId: "tristan-handy-dbt",
      traditionNote: "Analytics engineering adapts Kimball's slowly changing dimension idea into declarative snapshots, leaving the change-detection rule as the one decision that must match source behavior."
    },
    typicalValues: [
      "Use timestamp only after profiling that every update path bumps updated_at",
      "Use check with an explicit list of business columns (email, plan, address), never volatile telemetry",
      "Versions per entity per month above ~1 usually signals noise columns in check_cols"
    ],
    implementationNotes: [
      "Profile the source: compare a column hash day over day against updated_at changes to find silent edits.",
      "Prefer `strategy: check` with explicit check_cols when updated_at is unreliable.",
      "Exclude volatile fields (last_seen_at, sync timestamps, counters) from check_cols.",
      "Monitor versions created per run; a spike usually means a noisy column or a type change upstream."
    ],
    antiPatterns: [
      "Using the timestamp strategy on a CRM whose bulk-update tool never touches updated_at.",
      "Setting `check_cols: all` on a table with a last_seen_at column, creating a new version for every customer daily.",
      "Snapshotting a transformed model instead of the raw source, so logic changes look like history.",
      "Changing check_cols on an existing snapshot without noting that history before the change used different rules."
    ],
    triggerPhrases: [
      "snapshot missing changes",
      "snapshot too many versions",
      "timestamp or check strategy",
      "check_cols all",
      "updated_at not reliable",
      "dbt snapshot strategy"
    ],
    companionTerms: ["scd-type-2", "idempotent-snapshot-capture"],
    relatedTerms: ["dbt-snapshot-hard-deletes", "null-safe-equality-is-distinct", "distinct-on-vs-row-number", "change-data-capture"],
    promptRule: "Use timestamp snapshots only when every update bumps updated_at; otherwise check an explicit list of business columns.",
    promptAvoid: "check_cols: all on tables with volatile columns; timestamp strategy on silent-update sources.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "A batch job moved C-1 to a new address without touching updated_at; last_seen_at changes daily for everyone. Only an explicit check_cols list captures exactly the one real change.",
      leftTable: {
        name: "snap_customers (current versions)",
        columns: ["customer_id", "address", "updated_at", "last_seen_at"],
        rows: [["C-1", "12 Oak St", "2026-10-01", "2026-12-18"], ["C-2", "4 Pine Rd", "2026-09-14", "2026-12-18"], ["C-3", "7 Bay Ct", "2026-08-30", "2026-12-18"]]
      },
      rightTable: {
        name: "src_customers (today)",
        columns: ["customer_id", "address", "updated_at", "last_seen_at"],
        rows: [["C-1", "9 Elm Ave", "2026-10-01", "2026-12-19"], ["C-2", "4 Pine Rd", "2026-09-14", "2026-12-19"], ["C-3", "7 Bay Ct", "2026-08-30", "2026-12-19"]]
      },
      modes: [
        {
          id: "timestamp",
          label: "strategy: timestamp",
          sqlSnippet: "{% snapshot snap_customers %}\n{{ config(unique_key='customer_id', strategy='timestamp', updated_at='updated_at') }}\nSELECT * FROM {{ source('crm', 'customers') }}\n{% endsnapshot %}",
          outputColumns: ["customer_id", "new_version", "reason"],
          outputRows: [["C-1", "no", "updated_at unchanged"], ["C-2", "no", "updated_at unchanged"], ["C-3", "no", "updated_at unchanged"]],
          status: "error",
          metricReadout: { label: "Real changes captured", value: "0 of 1", delta: "C-1 address history lost" },
          highlightRows: [0]
        },
        {
          id: "check-all",
          label: "strategy: check, check_cols: all",
          sqlSnippet: "{{ config(unique_key='customer_id', strategy='check', check_cols='all') }}",
          outputColumns: ["customer_id", "new_version", "reason"],
          outputRows: [["C-1", "yes", "address, last_seen_at"], ["C-2", "yes", "last_seen_at"], ["C-3", "yes", "last_seen_at"]],
          status: "warn",
          metricReadout: { label: "New versions", value: "3", delta: "2 are telemetry noise" },
          highlightRows: [1, 2]
        },
        {
          id: "check-explicit",
          label: "strategy: check, explicit columns",
          sqlSnippet: "{{ config(unique_key='customer_id', strategy='check',\n          check_cols=['email', 'plan', 'address']) }}",
          outputColumns: ["customer_id", "new_version", "reason"],
          outputRows: [["C-1", "yes", "address"], ["C-2", "no", "no tracked change"], ["C-3", "no", "no tracked change"]],
          status: "ok",
          metricReadout: { label: "New versions", value: "1", delta: "Exactly the real change" }
        }
      ]
    }
  },
  {
    slug: "dbt-snapshot-hard-deletes",
    term: "Snapshot Hard-Delete Invalidation",
    aka: ["hard_deletes", "invalidate_hard_deletes", "snapshot deleted rows", "dbt_is_deleted"],
    domain: "analytics-engineering",
    short: "By default a snapshot never closes rows deleted at the source; set hard_deletes to invalidate or new_record.",
    definition: "A snapshot only compares rows that still exist in the source, so when a source row is hard-deleted its current snapshot version keeps dbt_valid_to = NULL and looks active forever. dbt's `hard_deletes` config (dbt 1.9+, replacing the legacy invalidate_hard_deletes flag) makes this an explicit choice: `ignore` keeps the old behavior, `invalidate` closes the current version, and `new_record` closes it and inserts a new version flagged with dbt_is_deleted. Without a decision, current-state views built from the snapshot overcount churned customers and cancelled products.",
    voiceLineage: {
      primaryVoice: "Tristan Handy / dbt Labs · Analytics Engineering",
      voiceId: "tristan-handy-dbt",
      traditionNote: "Analytics engineering treats deletion as a first-class event in history tables, because a dimension that cannot record disappearance cannot answer what was true at a point in time."
    },
    typicalValues: [
      "`hard_deletes: invalidate` when deleted rows should simply stop being current",
      "`hard_deletes: new_record` when consumers need an explicit deletion event (dbt_is_deleted = True)",
      "Legacy `invalidate_hard_deletes: true` still works but cannot be combined with hard_deletes"
    ],
    implementationNotes: [
      "Decide per snapshot whether deletions should close rows, emit a deletion record or be ignored, and record why.",
      "Snapshot the full source table each run; detecting deletes requires a complete source query, not an incremental slice.",
      "Prefer CDC soft-delete flags when available, since full-table comparison gets expensive on large sources.",
      "Test: count of current snapshot rows equals current source row count."
    ],
    antiPatterns: [
      "Leaving the default ignore and reporting deleted accounts as active in a current-customers view.",
      "Snapshotting a filtered source query, so rows that leave the filter look deleted.",
      "Switching to new_record without updating consumers that filter on dbt_valid_to IS NULL only.",
      "Mixing legacy invalidate_hard_deletes with the newer hard_deletes config."
    ],
    triggerPhrases: [
      "deleted rows still active in snapshot",
      "snapshot hard deletes",
      "dbt_valid_to never set",
      "invalidate hard deletes",
      "current customers count too high",
      "track deletions in scd2"
    ],
    companionTerms: ["scd-type-2", "idempotent-snapshot-capture"],
    relatedTerms: ["dbt-snapshot-check-vs-timestamp", "change-data-capture", "right-to-erasure-gdpr", "cdc-log-vs-query-polling"],
    promptRule: "Set hard_deletes explicitly on every snapshot (invalidate or new_record) and snapshot the full source query.",
    promptAvoid: "Default ignore on sources that hard-delete rows.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "C-2 was hard-deleted from the source on Dec 19. With ignore it stays current forever; invalidate closes it; new_record also records the deletion.",
      leftTable: {
        name: "src_customers (today)",
        columns: ["customer_id", "plan"],
        rows: [["C-1", "pro"], ["C-3", "basic"]]
      },
      modes: [
        {
          id: "ignore",
          label: "hard_deletes: ignore (default)",
          sqlSnippet: "{{ config(unique_key='customer_id', strategy='check', check_cols=['plan'],\n          hard_deletes='ignore') }}",
          outputColumns: ["customer_id", "dbt_valid_from", "dbt_valid_to"],
          outputRows: [["C-1", "2026-01-05", "NULL"], ["C-2", "2026-03-10", "NULL"], ["C-3", "2026-06-01", "NULL"]],
          status: "error",
          metricReadout: { label: "Current customers", value: "3", delta: "Source has 2" },
          highlightRows: [1]
        },
        {
          id: "invalidate",
          label: "hard_deletes: invalidate",
          sqlSnippet: "{{ config(unique_key='customer_id', strategy='check', check_cols=['plan'],\n          hard_deletes='invalidate') }}",
          outputColumns: ["customer_id", "dbt_valid_from", "dbt_valid_to"],
          outputRows: [["C-1", "2026-01-05", "NULL"], ["C-2", "2026-03-10", "2026-12-19"], ["C-3", "2026-06-01", "NULL"]],
          status: "ok",
          metricReadout: { label: "Current customers", value: "2", delta: "C-2 closed on deletion" },
          highlightRows: [1]
        },
        {
          id: "new-record",
          label: "hard_deletes: new_record",
          sqlSnippet: "{{ config(unique_key='customer_id', strategy='check', check_cols=['plan'],\n          hard_deletes='new_record') }}",
          outputColumns: ["customer_id", "dbt_valid_from", "dbt_valid_to", "dbt_is_deleted"],
          outputRows: [["C-1", "2026-01-05", "NULL", "False"], ["C-2", "2026-03-10", "2026-12-19", "False"], ["C-2", "2026-12-19", "NULL", "True"], ["C-3", "2026-06-01", "NULL", "False"]],
          status: "ok",
          metricReadout: { label: "Current non-deleted customers", value: "2", delta: "Deletion kept as an event row" },
          highlightRows: [2]
        }
      ]
    }
  },
  {
    slug: "ephemeral-cte-explosion",
    term: "Ephemeral Model SQL Explosion",
    aka: ["too many ephemeral models", "ephemeral chain", "compiled sql too large", "nested cte bloat"],
    domain: "analytics-engineering",
    short: "Chained ephemeral models inline into every consumer as nested CTEs, producing huge, untestable, re-executed SQL.",
    definition: "An ephemeral model is never built; dbt pastes its SQL as a CTE into every model that refs it, recursively. A chain of several ephemerals referenced by multiple marts therefore compiles into very long nested queries that repeat the same logic in each consumer, are hard to debug in the warehouse and can hit engine query-length or planning limits. Ephemeral models also cannot be selected directly in the warehouse, so inspecting or debugging those intermediate steps means reading compiled SQL.",
    voiceLineage: {
      primaryVoice: "Tristan Handy / dbt Labs · Analytics Engineering",
      voiceId: "tristan-handy-dbt",
      traditionNote: "Analytics engineering chooses materializations for debuggability and reuse as much as for cost, keeping each shared transformation step inspectable in the warehouse."
    },
    typicalValues: [
      "Keep ephemeral models to small, single-consumer helpers, one level deep",
      "Materialize anything referenced by 2+ models as a view or table",
      "If compiled SQL for one model exceeds a few hundred lines of inlined CTEs, reconsider materializations"
    ],
    implementationNotes: [
      "Inspect target/compiled to see the real SQL each mart sends; measure its length.",
      "Convert shared intermediate hubs to views (cheap) or tables (if expensive and reused).",
      "Keep ephemerals for light renaming or filtering used by exactly one downstream model.",
      "Add tests to the newly materialized intermediate so failures are localized."
    ],
    antiPatterns: [
      "Making every intermediate model ephemeral to keep the warehouse tidy.",
      "Chaining six ephemerals and referencing the last one from three marts, executing the chain three times.",
      "Trying to query an ephemeral model in the warehouse to debug it and finding no relation exists.",
      "Debugging a failing mart by reading a several-thousand-line compiled query."
    ],
    triggerPhrases: [
      "ephemeral model",
      "compiled sql is huge",
      "query too long error",
      "can't query ephemeral model",
      "should this be ephemeral",
      "nested ctes in compiled dbt"
    ],
    companionTerms: ["view-vs-table-vs-ephemeral", "staging-intermediate-marts"],
    relatedTerms: ["cte-materialization-fence", "dbt-dag-ref-lineage", "dry-macros-jinja-hygiene", "query-cost-attribution"],
    promptRule: "Use ephemeral only for small single-consumer helpers; materialize shared intermediates as views or tables.",
    promptAvoid: "Deep chains of ephemeral models referenced by multiple marts.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "Four chained ephemeral models feed three marts. Each mart inlines the entire chain; materializing the shared hub computes it once and makes it testable.",
      nodes: [
        { id: "src", label: "source: orders", layer: "source", defaultLatencyMs: 0 },
        { id: "e1", label: "stg_orders (ephemeral)", layer: "ephemeral", defaultLatencyMs: 0 },
        { id: "e2", label: "int_orders_fx (ephemeral)", layer: "ephemeral", defaultLatencyMs: 0 },
        { id: "e3", label: "int_orders_flags (ephemeral)", layer: "ephemeral", defaultLatencyMs: 0 },
        { id: "e4", label: "int_orders_scored (ephemeral)", layer: "ephemeral", defaultLatencyMs: 0 },
        { id: "fct", label: "fct_orders (table)", layer: "marts", defaultLatencyMs: 420 },
        { id: "m1", label: "mart_margin (table)", layer: "marts", defaultLatencyMs: 380 },
        { id: "m2", label: "mart_ltv (table)", layer: "marts", defaultLatencyMs: 400 }
      ],
      edges: [
        { from: "src", to: "e1" },
        { from: "e1", to: "e2" },
        { from: "e2", to: "e3" },
        { from: "e3", to: "e4" },
        { from: "e4", to: "fct" },
        { from: "e4", to: "m1" },
        { from: "e4", to: "m2" }
      ],
      scenarios: [
        {
          id: "all-ephemeral",
          label: "All intermediates ephemeral",
          nodeStates: { src: "healthy", e1: "skipped", e2: "skipped", e3: "skipped", e4: "skipped", fct: "degraded", m1: "degraded", m2: "degraded" },
          summaryMetric: { label: "Chain executions per run", value: "3 (once per mart)" },
          explanation: "Each mart compiles the four ephemerals as nested CTEs, so the same joins and FX logic run three times and none of the steps can be queried directly."
        },
        {
          id: "limit-hit",
          label: "Chain grows past engine limits",
          nodeStates: { src: "healthy", e1: "skipped", e2: "skipped", e3: "skipped", e4: "skipped", fct: "failed", m1: "failed", m2: "failed" },
          summaryMetric: { label: "Build status", value: "Compile/plan error in every mart" },
          explanation: "Illustrative: as logic accumulates, the inlined SQL can exceed query-length or planner limits, failing every consumer at once."
        },
        {
          id: "hub-materialized",
          label: "int_orders_scored as a table",
          nodeStates: { src: "healthy", e1: "skipped", e2: "skipped", e3: "skipped", e4: "healthy", fct: "healthy", m1: "healthy", m2: "healthy" },
          summaryMetric: { label: "Chain executions per run", value: "1 (shared, tested)" },
          explanation: "The hub is computed once, tests run on it, and each mart's compiled SQL is a short select from one table."
        }
      ]
    }
  },
  {
    slug: "dbt-seeds-vs-source-tables",
    term: "Static Seeds vs. Managed Reference Tables",
    aka: ["dbt seeds", "seed csv too large", "reference data in git", "mapping table source"],
    domain: "analytics-engineering",
    short: "Seeds suit small, code-reviewed mapping CSVs; large or frequently updated reference data belongs in a loaded source.",
    definition: "dbt seeds load CSV files committed to the project, which makes small, slow-changing mappings such as country-to-region or status codes versioned and reviewable alongside the SQL that uses them. They are a poor fit for large files, data that changes outside code releases, or data owned by non-engineers, because every update needs a commit and a deploy, diffs become unreadable and loads slow down. Such reference data should arrive through an extract-load path or object storage and be declared as a source with tests and freshness checks.",
    voiceLineage: {
      primaryVoice: "Tristan Handy / dbt Labs · Analytics Engineering",
      voiceId: "tristan-handy-dbt",
      traditionNote: "Analytics engineering keeps code and data in their proper channels, versioning small business logic tables with the project while loading operational data through pipelines."
    },
    typicalValues: [
      "Seeds: up to a few thousand rows, changed a few times a year, owned by the data team",
      "Larger or frequently refreshed reference data: load via EL tool or object storage and declare as a source",
      "Set column_types on seeds so codes like 007 or ZIP codes keep leading zeros"
    ],
    implementationNotes: [
      "Use seeds for mappings whose changes should be reviewed like code.",
      "Declare column_types for every seed to avoid inferred integers stripping leading zeros.",
      "Move reference data that business users edit into a managed source (sheet or app sync) with tests and freshness.",
      "Add unique tests on seed keys; a duplicated mapping row fans out every join that uses it."
    ],
    antiPatterns: [
      "Committing a 50 MB product catalog export to seeds/ and reloading it on every build.",
      "Asking finance to open pull requests to change monthly targets in a seed.",
      "Letting seed type inference turn ZIP code 02134 into 2134.",
      "Hard-coding a long mapping in a CASE statement instead of a reviewed seed."
    ],
    triggerPhrases: [
      "dbt seed",
      "csv in dbt project",
      "where to put mapping table",
      "seed file too big",
      "reference data in warehouse",
      "lookup table for dbt"
    ],
    companionTerms: ["unique-not-null-tests", "freshness-sla"],
    relatedTerms: ["staging-intermediate-marts", "data-stewardship-ownership", "etl-vs-elt", "fanout-join"],
    promptRule: "Seed only small, data-team-owned mappings with explicit column_types; load larger or business-edited reference data as tested sources.",
    promptAvoid: "Large or frequently changing datasets committed as seeds.",
    demoConfig: {
      archetype: "architecture-tradeoff-dial",
      caption: "Choose a reference dataset to see where it should live. Scores are relative heuristics.",
      axes: ["PR reviewability", "Size headroom", "Update cadence fit", "Business-user ownership", "Build simplicity"],
      options: [
        { id: "seed", label: "dbt seed (CSV in git)", scores: [95, 20, 25, 15, 90], bestFor: "Small mappings changed rarely and reviewed like code", avoidWhen: "Files exceed a few thousand rows or change outside releases" },
        { id: "loaded", label: "Loaded source (object storage / EL)", scores: [40, 95, 90, 40, 65], bestFor: "Large catalogs and feeds refreshed on a schedule", avoidWhen: "The data is a tiny mapping that needs code review" },
        { id: "managed-sheet", label: "Managed sheet or app sync as source", scores: [30, 50, 85, 95, 60], bestFor: "Targets and mappings owned and edited by business teams", avoidWhen: "There is no owner, no validation or no freshness check" },
        { id: "case-sql", label: "Hard-coded CASE in SQL", scores: [60, 5, 10, 5, 80], bestFor: "Three to five stable codes used in one model", avoidWhen: "The mapping is reused or grows past a handful of values" }
      ],
      presets: [
        { id: "country-region", label: "250-row country → region mapping", recommendedOptionId: "seed", rationale: "Small, slow-changing and worth reviewing in PRs alongside the models that use it." },
        { id: "catalog", label: "2M-row product catalog refreshed nightly", recommendedOptionId: "loaded", rationale: "Too large and too frequent for git; load it through a pipeline and declare a source with freshness." },
        { id: "targets", label: "Finance-owned monthly targets", recommendedOptionId: "managed-sheet", rationale: "Owners edit it directly; tests and freshness checks guard the sync instead of PR review." }
      ]
    }
  },
  {
    slug: "dbt-clone-zero-copy-ci",
    term: "Zero-Copy State Clone (`dbt clone`)",
    aka: ["dbt clone", "zero-copy clone ci", "clone prod to ci schema", "clone from state"],
    domain: "analytics-engineering",
    short: "dbt clone copies production models into a CI or dev schema via zero-copy clones, so PRs test against real data instantly.",
    definition: "`dbt clone` reads a production manifest passed with --state and creates each selected model in the target schema as a zero-copy clone on Snowflake, BigQuery and Databricks, or as a pointer view where cloning is unsupported. A CI job can clone unchanged upstream models in seconds and then build only modified models on top, giving a self-contained schema that BI previews, data diffs and tests can query. It complements deferral: deferral reads upstream from production without materializing anything, while cloning makes the upstream objects exist in the CI schema.",
    voiceLineage: {
      primaryVoice: "Tristan Handy / dbt Labs · Analytics Engineering",
      voiceId: "tristan-handy-dbt",
      traditionNote: "Analytics engineering borrows software CI's isolated test environments and uses warehouse metadata operations to make them cheap enough to create on every pull request."
    },
    typicalValues: [
      "CI: `dbt clone --state prod-artifacts` then `dbt build -s state:modified+ --state prod-artifacts`",
      "Clone cost: metadata only on supporting warehouses; storage grows only as cloned tables diverge",
      "Refresh prod artifacts on every production deploy so clones match current prod"
    ],
    implementationNotes: [
      "Publish the production manifest.json after each prod run to a location CI can download.",
      "Clone into a PR-specific schema, build modified models, run tests and diffs, then drop the schema on merge.",
      "Use clone for incremental models in CI so their is_incremental() path is exercised against real existing tables.",
      "Expect pointer views instead of clones on warehouses or tables that do not support zero-copy cloning."
    ],
    antiPatterns: [
      "Rebuilding the entire upstream DAG in every PR, costing hours of warehouse time.",
      "Cloning from a stale manifest so CI tests run against last week's production.",
      "Leaving PR schemas behind after merge and paying for diverged clone storage.",
      "Assuming a pointer view fallback behaves like an independent table for destructive tests."
    ],
    triggerPhrases: [
      "ci rebuilds everything",
      "dbt clone",
      "test pr against prod data",
      "zero copy clone",
      "ci schema setup",
      "incremental model in ci"
    ],
    companionTerms: ["slim-ci-state-defer", "data-diff-pr-validation"],
    relatedTerms: ["blue-green-wap-deploy", "time-travel-snapshots", "compute-storage-separation", "full-refresh-blast-radius"],
    promptRule: "In CI, clone unchanged upstream models from a fresh prod manifest, then build and test only state:modified+.",
    promptAvoid: "Full upstream rebuilds per PR or clones from stale state.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "A PR changes only mart_revenue. Compare a full CI rebuild, deferral, a zero-copy clone and a clone from a stale manifest.",
      nodes: [
        { id: "stg", label: "stg_orders", layer: "staging", defaultLatencyMs: 300 },
        { id: "int", label: "int_orders_enriched", layer: "intermediate", defaultLatencyMs: 900 },
        { id: "fct", label: "fct_orders (2 TB incremental)", layer: "marts", defaultLatencyMs: 2400 },
        { id: "mart", label: "mart_revenue (changed in PR)", layer: "marts", defaultLatencyMs: 200 },
        { id: "diff", label: "data diff vs prod", layer: "ci", defaultLatencyMs: 60 }
      ],
      edges: [
        { from: "stg", to: "int" },
        { from: "int", to: "fct" },
        { from: "fct", to: "mart" },
        { from: "mart", to: "diff" }
      ],
      scenarios: [
        {
          id: "full-rebuild",
          label: "Rebuild everything in CI",
          nodeStates: { stg: "replaying", int: "replaying", fct: "replaying", mart: "replaying", diff: "healthy" },
          summaryMetric: { label: "CI build", value: "4 models, slowest path ~1 hour" },
          explanation: "Every upstream model, including the 2 TB fact, is rebuilt before the one changed mart can be tested."
        },
        {
          id: "defer",
          label: "Slim CI with --defer",
          nodeStates: { stg: "skipped", int: "skipped", fct: "skipped", mart: "replaying", diff: "healthy" },
          summaryMetric: { label: "CI build", value: "1 model; upstream read from prod" },
          explanation: "Only the changed mart builds; its refs resolve to production relations, which do not exist in the CI schema."
        },
        {
          id: "clone",
          label: "dbt clone, then build modified+",
          nodeStates: { stg: "healthy", int: "healthy", fct: "healthy", mart: "replaying", diff: "healthy" },
          summaryMetric: { label: "CI build", value: "3 clones in seconds + 1 model" },
          explanation: "Upstream models exist in the CI schema as zero-copy clones, so BI previews, diffs and incremental paths run against real tables."
        },
        {
          id: "stale-state",
          label: "Clone from a week-old manifest",
          nodeStates: { stg: "healthy", int: "failed", fct: "skipped", mart: "replaying", diff: "degraded" },
          summaryMetric: { label: "Change set", value: "Wrong: compared to last week's prod" },
          explanation: "state:modified is computed against outdated artifacts, so CI rebuilds models already shipped and tries to clone a relation renamed in prod since then."
        }
      ]
    }
  },
  {
    slug: "cte-materialization-fence",
    term: "CTE Optimization Fence vs. Inlining",
    aka: ["cte materialized", "cte evaluated twice", "AS MATERIALIZED", "optimization fence"],
    domain: "analytics-engineering",
    short: "Engines either inline a CTE into each reference or compute it once; each choice can double cost or block filter pushdown.",
    definition: "A CTE is a named subquery, and each engine decides whether to inline it at every reference or compute it once and reuse the result. BigQuery re-evaluates a non-recursive CTE for each reference, Postgres inlines a CTE referenced once but materializes one referenced twice or more (overridable with MATERIALIZED and NOT MATERIALIZED), and recent DuckDB versions materialize by default with the same hints. Inlining repeats expensive work, while materializing acts as a fence that stops outer filters from being pushed into the CTE, so the right shape depends on the engine and on how the CTE is used.",
    voiceLineage: {
      primaryVoice: "Tristan Handy / dbt Labs · Analytics Engineering",
      voiceId: "tristan-handy-dbt",
      traditionNote: "Analytics engineering writes CTEs for readability first, then checks the engine's plan, because the same modular SQL can compile to very different work across warehouses."
    },
    typicalValues: [
      "BigQuery: a CTE referenced N times executes N times; materialize expensive shared logic as a table",
      "Postgres: 1 reference inlined, 2+ references materialized by default; hints override either way",
      "Snowflake profiles often show a shared WithClause computed once, but treat that as observed, not guaranteed"
    ],
    implementationNotes: [
      "Read EXPLAIN or the query profile to see whether a CTE runs once or per reference.",
      "Move expensive logic referenced by several CTEs or models into its own dbt model.",
      "In Postgres or DuckDB, add NOT MATERIALIZED when an outer filter must push into a CTE, or MATERIALIZED to force reuse.",
      "Apply selective filters inside the CTE itself rather than relying on the optimizer to push them in."
    ],
    antiPatterns: [
      "Referencing a heavy join CTE three times in BigQuery and paying for it three times.",
      "Filtering a materialized Postgres CTE by region outside it and scanning every region inside it.",
      "Assuming CTE behavior from one warehouse carries over after migrating to another.",
      "Splitting logic into many CTEs for readability and never checking the plan on large tables."
    ],
    triggerPhrases: [
      "cte runs twice",
      "cte performance",
      "with clause materialized",
      "bigquery cte bytes billed",
      "cte vs temp table",
      "query slower with cte"
    ],
    companionTerms: ["view-vs-table-vs-ephemeral", "query-cost-attribution"],
    relatedTerms: ["ephemeral-cte-explosion", "correlating-subquery-vs-lateral", "sargable-query-predicates", "partition-pruning"],
    promptRule: "Check the engine's plan for every CTE reused or filtered from outside; materialize shared expensive logic as a model.",
    promptAvoid: "Assuming a CTE is computed once (or inlined) on every engine.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "One expensive CTE (orders joined to FX rates) is referenced by two branches, one filtered to EU. Engines execute the same SQL differently.",
      nodes: [
        { id: "scan", label: "orders + fx_rates scan", layer: "source", defaultLatencyMs: 800 },
        { id: "cte", label: "WITH enriched AS (…)", layer: "cte", defaultLatencyMs: 1200 },
        { id: "eu", label: "EU daily totals (WHERE region = 'EU')", layer: "query", defaultLatencyMs: 150 },
        { id: "top", label: "Top customers", layer: "query", defaultLatencyMs: 200 },
        { id: "out", label: "Final SELECT", layer: "output", defaultLatencyMs: 20 }
      ],
      edges: [
        { from: "scan", to: "cte" },
        { from: "cte", to: "eu" },
        { from: "cte", to: "top" },
        { from: "eu", to: "out" },
        { from: "top", to: "out" }
      ],
      scenarios: [
        {
          id: "re-evaluated",
          label: "Re-evaluated per reference (BigQuery)",
          nodeStates: { scan: "replaying", cte: "replaying", eu: "healthy", top: "healthy", out: "healthy" },
          summaryMetric: { label: "Expensive join executions", value: "2 (bytes billed twice)" },
          explanation: "Each reference inlines the CTE, so the join and scan run once per branch."
        },
        {
          id: "fenced",
          label: "Materialized once (Postgres, 2+ refs)",
          nodeStates: { scan: "healthy", cte: "healthy", eu: "degraded", top: "healthy", out: "healthy" },
          summaryMetric: { label: "Expensive join executions", value: "1, but EU filter not pushed in" },
          explanation: "The CTE is computed once for all regions; the EU branch filters afterwards because the materialization acts as a fence."
        },
        {
          id: "inlined",
          label: "NOT MATERIALIZED, single use",
          nodeStates: { scan: "healthy", cte: "healthy", eu: "healthy", top: "skipped", out: "healthy" },
          summaryMetric: { label: "Rows scanned for EU", value: "EU partitions only" },
          explanation: "With one reference inlined, the planner pushes the region filter into the scan."
        },
        {
          id: "model",
          label: "Shared logic as its own dbt model",
          nodeStates: { scan: "healthy", cte: "healthy", eu: "healthy", top: "healthy", out: "healthy" },
          summaryMetric: { label: "Expensive join executions", value: "1 per build, reused by all queries" },
          explanation: "Materializing int_orders_enriched as a table makes reuse explicit and portable across engines."
        }
      ]
    }
  },
  {
    slug: "sargable-query-predicates",
    term: "SARGable Predicates (Index/Partition Friendly)",
    aka: ["sargable", "function on filter column", "non-sargable where clause", "range predicate rewrite"],
    domain: "analytics-engineering",
    short: "Wrapping a filtered column in a function hides it from indexes and partition pruning; compare the bare column to a range.",
    definition: "A predicate is SARGable (search-argument-able) when the filtered column appears bare, so the engine can use an index, partition boundaries or micro-partition min/max metadata to skip data. Expressions like `YEAR(order_date) = 2026` or `CAST(id AS VARCHAR) = '42'` transform every row's value before comparing, which often forces a full scan even though the result is identical. Rewriting the condition as a half-open range on the raw column, such as `order_date >= '2026-01-01' AND order_date < '2027-01-01'`, returns the same rows while letting the engine prune.",
    voiceLineage: {
      primaryVoice: "Tristan Handy / dbt Labs · Analytics Engineering",
      voiceId: "tristan-handy-dbt",
      traditionNote: "A query-tuning principle from relational databases that analytics engineering applies to warehouse partitions and clustering, where filter shape directly drives scan cost."
    },
    typicalValues: [
      "Dates: `col >= start AND col < next_start` (half-open), never `YEAR(col) = …` or `DATE(col) = …` on the partition column",
      "Keep literal types matching the column type so no implicit cast is applied to the column",
      "Expect bytes scanned to drop roughly in proportion to the share of partitions outside the range"
    ],
    implementationNotes: [
      "Apply functions to the constant side of the comparison, not the column side.",
      "Use half-open ranges to avoid end-of-day timestamp bugs with BETWEEN.",
      "Check partitions or bytes scanned in the query profile before and after the rewrite.",
      "Add a macro for common windows (`{{ date_range('order_date', '2026-01-01', '2027-01-01') }}`) so the pattern is reused."
    ],
    antiPatterns: [
      "Filtering `WHERE YEAR(order_date) = 2026` on a table partitioned by order_date.",
      "Writing `WHERE DATE(created_at) = '2026-12-01'` on a timestamp clustering key.",
      "Using `BETWEEN '2026-12-01' AND '2026-12-31'` on a timestamp and missing everything after midnight on the 31st.",
      "Comparing a numeric key to a string literal so every row is cast."
    ],
    triggerPhrases: [
      "query scans whole table",
      "partition filter not working",
      "where year(date) slow",
      "date filter full scan",
      "sargable",
      "reduce bytes scanned"
    ],
    companionTerms: ["partition-pruning", "clustering-z-ordering"],
    relatedTerms: ["incremental-predicate-pruning", "query-cost-attribution", "cte-materialization-fence", "range-join-optimization"],
    promptRule: "Filter on the bare column with half-open ranges and type-matched literals so partitions and indexes can prune.",
    promptAvoid: "Functions or casts wrapped around filtered partition/index columns.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "fct_orders is partitioned daily (2022-01-01 to today, 1,814 partitions). All three filters return the same 2026 rows; only the bare-column range prunes.",
      leftTable: {
        name: "fct_orders (sample)",
        columns: ["order_id", "order_date", "amount"],
        rows: [["O-9001", "2025-12-31", 80], ["O-9002", "2026-01-01", 45], ["O-9003", "2026-07-14", 120], ["O-9004", "2026-12-18", 60]]
      },
      modes: [
        {
          id: "year-fn",
          label: "WHERE YEAR(order_date) = 2026",
          sqlSnippet: "SELECT COUNT(*) AS orders, SUM(amount) AS revenue\nFROM fct_orders\nWHERE YEAR(order_date) = 2026;",
          outputColumns: ["orders", "revenue"],
          outputRows: [[48210, "$2.41M"]],
          status: "warn",
          metricReadout: { label: "Partitions scanned", value: "1,814 of 1,814", delta: "Function hides the partition key" }
        },
        {
          id: "cast-like",
          label: "WHERE CAST(order_date AS VARCHAR) LIKE '2026%'",
          sqlSnippet: "SELECT COUNT(*) AS orders, SUM(amount) AS revenue\nFROM fct_orders\nWHERE CAST(order_date AS VARCHAR) LIKE '2026%';",
          outputColumns: ["orders", "revenue"],
          outputRows: [[48210, "$2.41M"]],
          status: "warn",
          metricReadout: { label: "Partitions scanned", value: "1,814 of 1,814", delta: "Every row cast to text" }
        },
        {
          id: "range",
          label: "Half-open range on order_date",
          sqlSnippet: "SELECT COUNT(*) AS orders, SUM(amount) AS revenue\nFROM fct_orders\nWHERE order_date >= DATE '2026-01-01'\n  AND order_date <  DATE '2027-01-01';",
          outputColumns: ["orders", "revenue"],
          outputRows: [[48210, "$2.41M"]],
          status: "ok",
          metricReadout: { label: "Partitions scanned", value: "353 of 1,814", delta: "≈81% fewer partitions" }
        }
      ]
    }
  },
  {
    slug: "range-join-optimization",
    term: "Inequality / Range-Join Explosion",
    aka: ["between join slow", "range join", "inequality join", "nested loop join"],
    domain: "analytics-engineering",
    short: "Joining on ts BETWEEN valid_from AND valid_to with no equality key compares every pair; bin, ASOF or add a key.",
    definition: "A join whose only condition is an inequality, such as `e.ts BETWEEN p.valid_from AND p.valid_to`, gives the engine no hash key, so it often falls back to a nested loop or cross product that compares every left row with every right row. With 10 million events and 50 thousand price periods that is 500 billion comparisons for a result of 10 million rows. Adding an equality key (product_id, or a time bucket the ranges are split into), using an ASOF join where supported, or enabling engine range-join hints turns it back into a near-linear join.",
    voiceLineage: {
      primaryVoice: "Tristan Handy / dbt Labs · Analytics Engineering",
      voiceId: "tristan-handy-dbt",
      traditionNote: "Analytics engineering treats join conditions as performance contracts, shaping temporal lookups so the warehouse can hash or merge them instead of comparing everything to everything."
    },
    typicalValues: [
      "Always pair the range condition with any available equality key (product_id, account_id)",
      "Binning: explode each range into day or hour buckets, equi-join on bucket, then apply the range filter",
      "ASOF JOIN (Snowflake, DuckDB, ClickHouse) for latest-value-at-time lookups; Databricks offers range-join hints"
    ],
    implementationNotes: [
      "Check the plan for nested loop or cartesian product operators on range joins.",
      "Add the entity key first: ranges are usually per product, account or customer.",
      "Pre-explode validity ranges to a bucket grain in a model (e.g. one row per period per day) and join on the bucket.",
      "Use ASOF joins when you need the most recent prior record rather than containment in an interval."
    ],
    antiPatterns: [
      "Joining all events to all price periods on `ts BETWEEN valid_from AND valid_to` with no product key.",
      "Using `ts >= valid_from` only and then deduplicating, which explodes rows before filtering them out.",
      "Ignoring overlapping validity ranges, which duplicate matched rows.",
      "Exploding ranges to second-level buckets and creating a bigger table than the join itself."
    ],
    triggerPhrases: [
      "between join is slow",
      "join on date range",
      "nested loop join",
      "join event to valid period",
      "range join explosion",
      "price at time of order"
    ],
    companionTerms: ["asof-join", "scd-type-2"],
    relatedTerms: ["sargable-query-predicates", "bi-temporal-modeling", "correlating-subquery-vs-lateral", "data-skew-hot-partition"],
    promptRule: "Give every range join an equality key, a bucket equi-join or an ASOF join; never a bare inequality across large tables.",
    promptAvoid: "Joins whose only condition is BETWEEN or >= / < on large tables.",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "Rows are event time buckets, columns are price periods. A bare BETWEEN compares every pair; binning or ASOF compares only the bucket each event falls in.",
      rowLabels: ["Events 00–06h", "Events 06–12h", "Events 12–18h", "Events 18–24h"],
      colLabels: ["Period A (00–06h)", "Period B (06–12h)", "Period C (12–18h)", "Period D (18–24h)"],
      colorScale: "status",
      modes: [
        {
          id: "nested-loop",
          label: "Bare BETWEEN (nested loop)",
          cells: [
            [{ value: 31, display: "match", detail: "Compared and matched", state: "active" }, { value: 31, display: "31B cmp", detail: "Compared, no match", state: "warn" }, { value: 31, display: "31B cmp", detail: "Compared, no match", state: "warn" }, { value: 31, display: "31B cmp", detail: "Compared, no match", state: "warn" }],
            [{ value: 31, display: "31B cmp", detail: "Compared, no match", state: "warn" }, { value: 31, display: "match", detail: "Compared and matched", state: "active" }, { value: 31, display: "31B cmp", detail: "Compared, no match", state: "warn" }, { value: 31, display: "31B cmp", detail: "Compared, no match", state: "warn" }],
            [{ value: 31, display: "31B cmp", detail: "Compared, no match", state: "warn" }, { value: 31, display: "31B cmp", detail: "Compared, no match", state: "warn" }, { value: 31, display: "match", detail: "Compared and matched", state: "active" }, { value: 31, display: "31B cmp", detail: "Compared, no match", state: "warn" }],
            [{ value: 31, display: "31B cmp", detail: "Compared, no match", state: "warn" }, { value: 31, display: "31B cmp", detail: "Compared, no match", state: "warn" }, { value: 31, display: "31B cmp", detail: "Compared, no match", state: "warn" }, { value: 31, display: "match", detail: "Compared and matched", state: "active" }]
          ],
          summaryReadout: { label: "Comparisons (10M events × 50k periods)", value: "5 × 10¹¹" }
        },
        {
          id: "binned",
          label: "Bucket equi-join + range filter",
          cells: [
            [{ value: 1, display: "match", detail: "Same bucket: hash join then BETWEEN", state: "active" }, { value: 0, display: "skipped", detail: "Different bucket key, never compared", state: "pruned" }, { value: 0, display: "skipped", detail: "Never compared", state: "pruned" }, { value: 0, display: "skipped", detail: "Never compared", state: "pruned" }],
            [{ value: 0, display: "skipped", detail: "Never compared", state: "pruned" }, { value: 1, display: "match", detail: "Same bucket", state: "active" }, { value: 0, display: "skipped", detail: "Never compared", state: "pruned" }, { value: 0, display: "skipped", detail: "Never compared", state: "pruned" }],
            [{ value: 0, display: "skipped", detail: "Never compared", state: "pruned" }, { value: 0, display: "skipped", detail: "Never compared", state: "pruned" }, { value: 1, display: "match", detail: "Same bucket", state: "active" }, { value: 0, display: "skipped", detail: "Never compared", state: "pruned" }],
            [{ value: 0, display: "skipped", detail: "Never compared", state: "pruned" }, { value: 0, display: "skipped", detail: "Never compared", state: "pruned" }, { value: 0, display: "skipped", detail: "Never compared", state: "pruned" }, { value: 1, display: "match", detail: "Same bucket", state: "active" }]
          ],
          summaryReadout: { label: "Comparisons", value: "≈ events × periods per bucket" }
        },
        {
          id: "asof",
          label: "ASOF JOIN (latest period start ≤ ts)",
          cells: [
            [{ value: 1, display: "asof", detail: "Sorted merge picks the latest start ≤ ts", state: "active" }, { value: 0, display: "—", detail: "Not visited", state: "pruned" }, { value: 0, display: "—", detail: "Not visited", state: "pruned" }, { value: 0, display: "—", detail: "Not visited", state: "pruned" }],
            [{ value: 0, display: "—", detail: "Not visited", state: "pruned" }, { value: 1, display: "asof", detail: "Latest start ≤ ts", state: "active" }, { value: 0, display: "—", detail: "Not visited", state: "pruned" }, { value: 0, display: "—", detail: "Not visited", state: "pruned" }],
            [{ value: 0, display: "—", detail: "Not visited", state: "pruned" }, { value: 0, display: "—", detail: "Not visited", state: "pruned" }, { value: 1, display: "asof", detail: "Latest start ≤ ts", state: "active" }, { value: 0, display: "—", detail: "Not visited", state: "pruned" }],
            [{ value: 0, display: "—", detail: "Not visited", state: "pruned" }, { value: 0, display: "—", detail: "Not visited", state: "pruned" }, { value: 0, display: "—", detail: "Not visited", state: "pruned" }, { value: 1, display: "asof", detail: "Latest start ≤ ts", state: "active" }]
          ],
          summaryReadout: { label: "Comparisons", value: "≈ sort + linear merge" }
        }
      ]
    }
  },
  {
    slug: "order-by-inside-subquery-waste",
    term: "Redundant `ORDER BY` Inside Subqueries/Views",
    aka: ["order by in cte", "order by in view", "sorted subquery", "unguaranteed row order"],
    domain: "analytics-engineering",
    short: "ORDER BY inside a CTE or view costs a sort but guarantees nothing about the outer query's row order.",
    definition: "Relational results are unordered sets unless the outermost query has an ORDER BY, so sorting inside a CTE, subquery or view definition does not carry through joins, aggregations or the final SELECT. Engines may ignore the inner sort or perform it anyway, which wastes a distributed sort over the full intermediate result. The inner ORDER BY also invites a real bug: taking LIMIT or first-row logic outside it and assuming the rows are still sorted.",
    voiceLineage: {
      primaryVoice: "Tristan Handy / dbt Labs · Analytics Engineering",
      voiceId: "tristan-handy-dbt",
      traditionNote: "Analytics engineering keeps presentation concerns such as sort order at the edge of the DAG, so intermediate models stay pure, set-based transformations."
    },
    typicalValues: [
      "ORDER BY belongs only in the final query, or inside window functions and ORDER BY … LIMIT top-N",
      "Intermediate dbt models and views: no ORDER BY (lint rule)",
      "Use clustering keys, not ORDER BY in a model, if you need physical data layout"
    ],
    implementationNotes: [
      "Remove ORDER BY from CTEs, views and intermediate models unless paired with LIMIT in the same SELECT.",
      "Put the ORDER BY in the same SELECT that applies LIMIT for any top-N result.",
      "Configure a SQL linter rule to flag ORDER BY in non-final queries.",
      "For physical layout, set cluster_by or partitioning in the model config."
    ],
    antiPatterns: [
      "Sorting a 500M-row CTE by revenue and then taking `LIMIT 10` in the outer query without ORDER BY.",
      "Adding ORDER BY to a view so a BI tool gets sorted results.",
      "Sorting a model to improve compression instead of configuring clustering.",
      "Relying on the order of rows returned by an intermediate model in a downstream ROW_NUMBER without its own ORDER BY."
    ],
    triggerPhrases: [
      "order by in cte",
      "top n returns wrong rows",
      "order by in view ignored",
      "results not sorted",
      "remove unnecessary sort",
      "limit without order by"
    ],
    companionTerms: ["sql-linter-formatting-contract", "having-vs-where-aggregation"],
    relatedTerms: ["cte-materialization-fence", "distinct-on-vs-row-number", "clustering-z-ordering", "query-cost-attribution"],
    promptRule: "Sort only in the final SELECT (or in the same SELECT as LIMIT); keep intermediate CTEs and models unordered.",
    promptAvoid: "ORDER BY inside CTEs/views or LIMIT without ORDER BY in the same SELECT.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "We want the top 3 customers by revenue. Sorting inside the CTE does not survive to the outer LIMIT; sorting in the final SELECT does.",
      leftTable: {
        name: "customer_revenue",
        columns: ["customer_id", "revenue"],
        rows: [["C-1", 900], ["C-2", 300], ["C-3", 1200], ["C-4", 450], ["C-5", 700]]
      },
      modes: [
        {
          id: "inner-only",
          label: "ORDER BY in CTE, LIMIT outside",
          sqlSnippet: "WITH ranked AS (\n  SELECT customer_id, revenue FROM customer_revenue ORDER BY revenue DESC)\nSELECT * FROM ranked LIMIT 3;",
          outputColumns: ["customer_id", "revenue"],
          outputRows: [["C-2", 300], ["C-4", 450], ["C-1", 900]],
          status: "error",
          metricReadout: { label: "Correct top 3 returned", value: "1 of 3", delta: "One possible output; order not guaranteed" }
        },
        {
          id: "both",
          label: "ORDER BY in CTE and final SELECT",
          sqlSnippet: "WITH ranked AS (\n  SELECT customer_id, revenue FROM customer_revenue ORDER BY revenue DESC)\nSELECT * FROM ranked ORDER BY revenue DESC LIMIT 3;",
          outputColumns: ["customer_id", "revenue"],
          outputRows: [["C-3", 1200], ["C-1", 900], ["C-5", 700]],
          status: "warn",
          metricReadout: { label: "Sorts requested", value: "2", delta: "Inner sort is wasted work" }
        },
        {
          id: "final-only",
          label: "ORDER BY only with LIMIT",
          sqlSnippet: "SELECT customer_id, revenue FROM customer_revenue\nORDER BY revenue DESC, customer_id\nLIMIT 3;",
          outputColumns: ["customer_id", "revenue"],
          outputRows: [["C-3", 1200], ["C-1", 900], ["C-5", 700]],
          status: "ok",
          metricReadout: { label: "Sorts requested", value: "1", delta: "Top-N sort, deterministic ties" }
        }
      ]
    }
  },
  {
    slug: "approx-vs-exact-aggregation",
    term: "Approximate vs. Exact Distinct/Quantile Functions",
    aka: ["approx_count_distinct", "hyperloglog", "approx quantiles", "exact vs approximate count"],
    domain: "analytics-engineering",
    short: "HLL distinct counts and sketch quantiles trade ~1% error for big cost savings; financial and audited figures stay exact.",
    definition: "Exact COUNT(DISTINCT) and exact percentiles must shuffle or sort every value, which gets expensive on billions of rows and cannot be rolled up from daily results. Approximate functions such as APPROX_COUNT_DISTINCT (HyperLogLog) and APPROX_QUANTILES or t-digest return answers within a small, documented relative error using far less memory and compute. Their sketches can also be stored per day and merged into weekly or monthly uniques, which exact distinct counts cannot do, so the choice depends on whether the number is exploratory or audited.",
    voiceLineage: {
      primaryVoice: "Tristan Handy / dbt Labs · Analytics Engineering",
      voiceId: "tristan-handy-dbt",
      traditionNote: "Analytics engineering matches precision to a metric's consumers, reserving exact computation for figures that are reconciled or audited and using sketches where trends matter."
    },
    typicalValues: [
      "HLL distinct counts: roughly 0.5–2% relative error at default precision, depending on engine",
      "Daily uniques can never be summed into monthly uniques; merge stored sketches instead",
      "Exact required: billing, financial reporting, regulatory counts and anything reconciled to source"
    ],
    implementationNotes: [
      "Label approximate metrics as approximate in the semantic layer and dashboards.",
      "Store HLL sketches per day (e.g. HLL_COUNT.INIT / HLL_ACCUMULATE) and merge them for any longer window.",
      "Keep exact COUNT(DISTINCT) for certified finance metrics and reconcile them to source.",
      "Benchmark both on your data; the savings depend on cardinality and cluster size."
    ],
    antiPatterns: [
      "Summing daily distinct users to report monthly active users.",
      "Using APPROX_COUNT_DISTINCT for a billed-seat count.",
      "Paying for exact distinct counts on a 5B-row exploratory dashboard refreshed every 15 minutes.",
      "Mixing approximate and exact versions of the same metric across dashboards without labeling."
    ],
    triggerPhrases: [
      "count distinct is slow",
      "approximate count distinct",
      "monthly uniques from daily",
      "percentile query expensive",
      "hyperloglog",
      "p95 on billions of rows"
    ],
    companionTerms: ["metric-certification-tiers", "query-cost-attribution"],
    relatedTerms: ["count-star-vs-count-col", "semi-additive-facts", "bi-extract-vs-live-query", "cumulative-metric-grain-window"],
    promptRule: "Use exact aggregates for audited metrics; use labeled approximate functions or mergeable sketches for large exploratory counts and quantiles.",
    promptAvoid: "Summing daily distinct counts or approximating billed or regulated figures.",
    demoConfig: {
      archetype: "architecture-tradeoff-dial",
      caption: "Choose the use case to see which aggregation fits. Scores are relative heuristics, not benchmarks.",
      axes: ["Query cost", "Accuracy", "Mergeable roll-ups", "Auditability"],
      options: [
        { id: "exact", label: "Exact COUNT(DISTINCT) / PERCENTILE_CONT", scores: [20, 100, 10, 100], bestFor: "Billing, finance and regulated counts reconciled to source", avoidWhen: "Exploratory dashboards over billions of rows refreshed frequently" },
        { id: "approx", label: "APPROX_COUNT_DISTINCT / APPROX_QUANTILES", scores: [90, 80, 20, 60], bestFor: "Ad-hoc and dashboard trends where ~1% error is invisible", avoidWhen: "Figures are invoiced, audited or compared to exact counts" },
        { id: "sketch", label: "Stored HLL / t-digest sketches", scores: [95, 80, 100, 45], bestFor: "Daily, weekly and monthly uniques rolled up from one daily table", avoidWhen: "Nobody owns sketch versioning or the warehouse lacks merge functions" }
      ],
      presets: [
        { id: "seats", label: "Billed seats for invoicing", recommendedOptionId: "exact", rationale: "Customers are charged on the number, so it must be exact and reconcilable." },
        { id: "latency", label: "p95 API latency over 4B rows", recommendedOptionId: "approx", rationale: "A percent of error does not change operational decisions, and exact quantiles would sort every row." },
        { id: "mau", label: "DAU/WAU/MAU from one daily rollup", recommendedOptionId: "sketch", rationale: "Distinct counts do not add up across days; merged sketches give every window from one table." }
      ]
    }
  },
  {
    slug: "grouping-sets-rollup-cube",
    term: "GROUPING SETS, ROLLUP & CUBE",
    aka: ["grouping sets", "rollup subtotals", "cube aggregation", "GROUPING() function"],
    domain: "analytics-engineering",
    short: "GROUPING SETS builds detail rows and subtotals in one scan; GROUPING() tells subtotal NULLs from real NULLs.",
    definition: "GROUPING SETS, ROLLUP and CUBE compute several GROUP BY levels, such as region by channel, region and grand total, in a single pass instead of a UNION ALL of separate aggregations. Rolled-up columns come back as NULL, which collides with genuinely NULL dimension values and makes an unknown-region subtotal look identical to the grand total. The GROUPING() function returns 1 when a column was rolled up, so it can label subtotal rows unambiguously.",
    voiceLineage: {
      primaryVoice: "Tristan Handy / dbt Labs · Analytics Engineering",
      voiceId: "tristan-handy-dbt",
      traditionNote: "Analytics engineering favors single-pass, declarative SQL for multi-level aggregates, while making every generated row's meaning explicit to downstream consumers."
    },
    typicalValues: [
      "ROLLUP(a, b) = GROUPING SETS ((a, b), (a), ()); CUBE(a, b) adds (b)",
      "Always add GROUPING(col) flags or labels when dimensions can be NULL",
      "Replace N UNION ALL branches over the same table with one GROUPING SETS query"
    ],
    implementationNotes: [
      "Use GROUPING SETS when you need specific level combinations; ROLLUP for hierarchical subtotals; CUBE for all combinations.",
      "Emit `CASE WHEN GROUPING(region) = 1 THEN '(all)' ELSE COALESCE(region, '(unknown)') END` labels.",
      "Expose a grouping level column so BI tools do not double count subtotals with detail rows.",
      "Prefer the semantic layer for interactive subtotals; use GROUPING SETS for fixed reporting extracts."
    ],
    antiPatterns: [
      "Writing four UNION ALL aggregation passes over a large fact table for subtotals.",
      "Leaving rolled-up NULLs unlabeled so the unknown-region subtotal and grand total look the same.",
      "Summing a column that already contains subtotal rows and doubling the total.",
      "Using CUBE on many dimensions and generating every combination nobody needs."
    ],
    triggerPhrases: [
      "subtotals in sql",
      "grand total row",
      "rollup query",
      "union all of group bys",
      "grouping sets",
      "null in subtotal row"
    ],
    companionTerms: ["conditional-aggregation-filter", "semantic-layer"],
    relatedTerms: ["union-vs-union-all", "null-propagation-three-valued", "semi-additive-facts", "headless-bi"],
    promptRule: "Compute multi-level aggregates with GROUPING SETS/ROLLUP in one scan and label rolled-up rows with GROUPING().",
    promptAvoid: "UNION ALL of repeated GROUP BYs or unlabeled subtotal NULLs.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "One sale has an unknown (NULL) region. Without GROUPING(), its subtotal and the grand total are both NULL/NULL rows.",
      leftTable: {
        name: "sales",
        columns: ["region", "channel", "revenue"],
        rows: [["EU", "web", 100], ["EU", "store", 50], ["US", "web", 120], ["NULL", "web", 30]]
      },
      modes: [
        {
          id: "union-all",
          label: "3 GROUP BYs + UNION ALL",
          sqlSnippet: "SELECT region, channel, SUM(revenue) FROM sales GROUP BY 1, 2\nUNION ALL SELECT region, 'ALL', SUM(revenue) FROM sales GROUP BY 1\nUNION ALL SELECT 'ALL', 'ALL', SUM(revenue) FROM sales;",
          outputColumns: ["region", "channel", "revenue"],
          outputRows: [["EU", "web", 100], ["EU", "store", 50], ["US", "web", 120], ["NULL", "web", 30], ["EU", "ALL", 150], ["US", "ALL", 120], ["NULL", "ALL", 30], ["ALL", "ALL", 300]],
          status: "warn",
          metricReadout: { label: "Scans of sales", value: "3", delta: "Correct, 3× the work" }
        },
        {
          id: "grouping-sets-raw",
          label: "GROUPING SETS, no GROUPING()",
          sqlSnippet: "SELECT region, channel, SUM(revenue) AS revenue FROM sales\nGROUP BY GROUPING SETS ((region, channel), (region), ());",
          outputColumns: ["region", "channel", "revenue"],
          outputRows: [["EU", "web", 100], ["EU", "store", 50], ["US", "web", 120], ["NULL", "web", 30], ["EU", "NULL", 150], ["US", "NULL", 120], ["NULL", "NULL", 30], ["NULL", "NULL", 300]],
          status: "error",
          metricReadout: { label: "Ambiguous rows", value: "2 × (NULL, NULL)", delta: "Subtotal vs grand total" },
          highlightRows: [6, 7]
        },
        {
          id: "grouping-fn",
          label: "GROUPING SETS + GROUPING() labels",
          sqlSnippet: "SELECT CASE WHEN GROUPING(region) = 1 THEN '(all)' ELSE COALESCE(region, '(unknown)') END AS region,\n       CASE WHEN GROUPING(channel) = 1 THEN '(all)' ELSE channel END AS channel,\n       SUM(revenue) AS revenue\nFROM sales GROUP BY GROUPING SETS ((region, channel), (region), ());",
          outputColumns: ["region", "channel", "revenue"],
          outputRows: [["EU", "web", 100], ["EU", "store", 50], ["US", "web", 120], ["(unknown)", "web", 30], ["EU", "(all)", 150], ["US", "(all)", 120], ["(unknown)", "(all)", 30], ["(all)", "(all)", 300]],
          status: "ok",
          metricReadout: { label: "Scans of sales", value: "1", delta: "Every row unambiguous" },
          highlightRows: [6, 7]
        }
      ]
    }
  },
  {
    slug: "conditional-aggregation-filter",
    term: "Conditional Aggregation (`FILTER` / `CASE WHEN`)",
    aka: ["conditional aggregation", "sum case when", "aggregate filter clause", "pivot with case"],
    domain: "analytics-engineering",
    short: "SUM(CASE WHEN …) or SUM(x) FILTER (WHERE …) computes several metrics in one pass instead of self-joining aggregates.",
    definition: "Conditional aggregation puts the condition inside the aggregate, as in `SUM(CASE WHEN month = '2026-11' THEN amount END)` or `SUM(amount) FILTER (WHERE month = '2026-11')`, so one scan produces this-month, last-month and other slices side by side. The alternative of aggregating each slice in its own CTE and joining them costs extra scans and silently drops groups missing from one side when the join is INNER. With COUNT, the CASE must return NULL for non-matching rows, because `COUNT(CASE WHEN … THEN 1 ELSE 0 END)` counts every row.",
    voiceLineage: {
      primaryVoice: "Tristan Handy / dbt Labs · Analytics Engineering",
      voiceId: "tristan-handy-dbt",
      traditionNote: "A long-standing SQL idiom that analytics engineering standardizes for period comparisons and pivots, keeping metric logic in a single, grain-preserving pass."
    },
    typicalValues: [
      "Counts: COUNT(CASE WHEN cond THEN 1 END) or SUM(CASE WHEN cond THEN 1 ELSE 0 END); never COUNT(… ELSE 0)",
      "FILTER (WHERE …) is supported in Postgres, DuckDB and others; CASE WHEN works everywhere",
      "One pass for N slices instead of N aggregations plus N−1 joins"
    ],
    implementationNotes: [
      "Replace self-joined period CTEs with conditional aggregates over one GROUP BY.",
      "Leave the ELSE branch out (NULL) for SUM and COUNT so non-matching rows contribute nothing.",
      "Use a dbt macro or the semantic layer for repeated period-over-period patterns.",
      "Unit-test with a group present in only one period to prove it is not dropped."
    ],
    antiPatterns: [
      "INNER JOINing a this-month CTE to a last-month CTE and losing every new region.",
      "Writing `COUNT(CASE WHEN month = '2026-11' THEN 1 ELSE 0 END)` and getting total row counts.",
      "Running one query per status to build a status pivot.",
      "Using ELSE 0 inside AVG(CASE …), which drags averages toward zero."
    ],
    triggerPhrases: [
      "this month vs last month in one query",
      "sum case when",
      "pivot in sql",
      "self join for comparison",
      "filter clause aggregate",
      "count with condition"
    ],
    companionTerms: ["period-over-period-calendar-parity", "grouping-sets-rollup-cube"],
    relatedTerms: ["count-star-vs-count-col", "having-vs-where-aggregation", "left-join-where-conversion", "fanout-join"],
    promptRule: "Compute slices with conditional aggregates in one GROUP BY; return NULL (not 0) for non-matching rows inside COUNT and AVG.",
    promptAvoid: "Self-joined per-period aggregates and COUNT(CASE … ELSE 0 END).",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "APAC launched in November. Joining per-month CTEs drops it; conditional aggregation keeps all regions in one scan; COUNT with ELSE 0 counts every row.",
      leftTable: {
        name: "orders_by_month",
        columns: ["region", "month", "amount"],
        rows: [["EU", "2026-10", 100], ["EU", "2026-11", 140], ["US", "2026-10", 200], ["US", "2026-11", 180], ["APAC", "2026-11", 60]]
      },
      modes: [
        {
          id: "self-join",
          label: "Two CTEs + INNER JOIN",
          sqlSnippet: "WITH nov AS (SELECT region, SUM(amount) s FROM orders_by_month WHERE month = '2026-11' GROUP BY 1),\n     oct AS (SELECT region, SUM(amount) s FROM orders_by_month WHERE month = '2026-10' GROUP BY 1)\nSELECT nov.region, nov.s AS nov, oct.s AS oct FROM nov JOIN oct USING (region);",
          outputColumns: ["region", "nov", "oct"],
          outputRows: [["EU", 140, 100], ["US", 180, 200]],
          status: "error",
          metricReadout: { label: "Regions reported", value: "2 of 3", delta: "APAC dropped; 2 scans" }
        },
        {
          id: "count-else-zero",
          label: "COUNT(CASE … ELSE 0 END)",
          sqlSnippet: "SELECT region,\n  COUNT(CASE WHEN month = '2026-11' THEN 1 ELSE 0 END) AS nov_order_months\nFROM orders_by_month GROUP BY 1;",
          outputColumns: ["region", "nov_order_months"],
          outputRows: [["EU", 2], ["US", 2], ["APAC", 1]],
          status: "error",
          metricReadout: { label: "EU November rows", value: "2", delta: "True value 1: 0 is not NULL" },
          highlightRows: [0, 1]
        },
        {
          id: "conditional",
          label: "SUM(…) FILTER / CASE WHEN",
          sqlSnippet: "SELECT region,\n  SUM(amount) FILTER (WHERE month = '2026-11') AS nov,\n  SUM(CASE WHEN month = '2026-10' THEN amount END) AS oct\nFROM orders_by_month GROUP BY 1;",
          outputColumns: ["region", "nov", "oct"],
          outputRows: [["EU", 140, 100], ["US", 180, 200], ["APAC", 60, "NULL"]],
          status: "ok",
          metricReadout: { label: "Regions reported", value: "3 of 3", delta: "1 scan" },
          highlightRows: [2]
        }
      ]
    }
  },
  {
    slug: "recursive-cte-cycle-guard",
    term: "Recursive CTE Depth & Cycle Guard",
    aka: ["recursive cte infinite loop", "hierarchy traversal", "max recursion depth", "cycle detection sql"],
    domain: "analytics-engineering",
    short: "Recursive CTEs over org charts or BOMs loop forever on a cycle unless they track the visited path and cap depth.",
    definition: "A recursive CTE repeatedly joins its previous output back to the hierarchy table until no new rows appear, which only terminates if the data is a true tree. A single bad edge, such as a matrix-reporting row that lists a VP under one of their own reports, creates a cycle that recurses until the engine's recursion limit errors or, without a limit, runs away. Carrying a visited path (an array or delimited string) and a depth counter lets the query stop at cycles and at a sane maximum depth, and flag the offending rows instead of failing.",
    voiceLineage: {
      primaryVoice: "Tristan Handy / dbt Labs · Analytics Engineering",
      voiceId: "tristan-handy-dbt",
      traditionNote: "Analytics engineering assumes source hierarchies are dirty, building traversal logic that detects and reports bad edges rather than trusting upstream systems to prevent them."
    },
    typicalValues: [
      "Depth cap: a little above the real maximum (org charts rarely exceed 10–15 levels)",
      "Cycle check: `NOT ARRAY_CONTAINS(child_id, path)` or `path NOT LIKE '%/' || child_id || '/%'`",
      "Postgres 14+ offers a CYCLE clause; other engines need a manual path check"
    ],
    implementationNotes: [
      "Carry `path` and `depth` columns in both the anchor and recursive members.",
      "Stop recursion when the child is already in the path or depth exceeds the cap, and emit an is_cycle flag.",
      "Materialize the flattened hierarchy (ancestor, descendant, depth) as a model rather than recursing in every query.",
      "Add a test that fails if any is_cycle row exists, so the bad source edge gets fixed."
    ],
    antiPatterns: [
      "Writing a recursive CTE with no path tracking over HR data that contains a self-reporting loop.",
      "Raising the recursion limit until the query finishes instead of detecting the cycle.",
      "Recomputing the hierarchy recursively inside every dashboard query.",
      "Silently dropping cyclic rows so headcount roll-ups no longer reconcile."
    ],
    triggerPhrases: [
      "recursive cte never ends",
      "org chart query",
      "bill of materials explosion",
      "max recursion exceeded",
      "hierarchy roll up sql",
      "parent child traversal"
    ],
    companionTerms: ["sql-unit-testing", "singular-vs-generic-data-tests"],
    relatedTerms: ["bridge-table-many-to-many", "graph-data-modeling", "referential-integrity-test", "table-grain"],
    promptRule: "Track path and depth in every recursive CTE, stop on revisits or the depth cap, and flag cycles as test failures.",
    promptAvoid: "Unguarded recursion over source hierarchies.",
    demoConfig: {
      archetype: "tree-hierarchy-split",
      caption: "A matrix-reporting row in org_edges also lists VP Eng under Mgr A, so the edges contain VP Eng → Mgr A → VP Eng. Compare a clean tree, an unguarded traversal and a guarded one.",
      modes: [
        {
          id: "clean",
          label: "Clean hierarchy",
          root: {
            label: "CEO",
            value: "headcount 41",
            children: [
              { label: "VP Eng", value: "24", children: [{ label: "Mgr A", value: "12" }, { label: "Mgr B", value: "11" }] },
              { label: "VP Sales", value: "16", children: [{ label: "Mgr C", value: "15" }] }
            ]
          },
          reconciliationNote: "Depth 3, terminates naturally; every person is counted once in the roll-up."
        },
        {
          id: "unguarded",
          label: "Cycle, no guard",
          root: {
            label: "CEO",
            value: "headcount ∞",
            children: [
              { label: "VP Eng", value: "∞", badge: "cycle", children: [{ label: "Mgr A", value: "∞" }, { label: "VP Eng (again)", value: "∞" }] },
              { label: "VP Sales", value: "16", children: [{ label: "Mgr C", value: "15" }] }
            ]
          },
          reconciliationNote: "VP Eng → Mgr A → VP Eng repeats until the engine's recursion limit errors, failing the whole model."
        },
        {
          id: "guarded",
          label: "Path + depth guard",
          root: {
            label: "CEO",
            value: "headcount 41",
            children: [
              { label: "VP Eng", value: "24", badge: "is_cycle flagged", children: [{ label: "Mgr A", value: "12" }, { label: "Mgr B", value: "11" }] },
              { label: "VP Sales", value: "16", children: [{ label: "Mgr C", value: "15" }] }
            ]
          },
          reconciliationNote: "The revisit is cut when VP Eng is already in the path; the edge is flagged and a test fails so HR fixes it."
        }
      ]
    }
  },
  {
    slug: "json-flattening-explode-fanout",
    term: "Array Explode / Lateral Flatten Fanout",
    aka: ["lateral flatten", "unnest array", "explode nested array", "flatten line items"],
    domain: "analytics-engineering",
    short: "Flattening a line-item array repeats order-level columns per item, inflating sums, and inner flatten drops empty arrays.",
    definition: "LATERAL FLATTEN, UNNEST and EXPLODE turn one row with an array into one row per element, repeating every parent column on each new row. Summing a parent-level measure such as shipping_fee after flattening multiplies it by the item count, and an inner flatten silently drops parents whose array is empty. Parent measures must be aggregated at the parent grain and item measures at the item grain, with OUTER or LEFT JOIN UNNEST used when parents without items must survive.",
    voiceLineage: {
      primaryVoice: "Tristan Handy / dbt Labs · Analytics Engineering",
      voiceId: "tristan-handy-dbt",
      traditionNote: "Grain-aware analytics engineering treats semi-structured arrays as hidden one-to-many relationships, unpacking them into separately modeled grains rather than flattening in place."
    },
    typicalValues: [
      "Model nested arrays as a child table (one row per element) keyed to the parent",
      "Snowflake: FLATTEN(input => items, OUTER => TRUE); BigQuery: LEFT JOIN UNNEST(items); Spark: explode_outer",
      "Parent measures summed after a flatten are inflated by the average items per parent"
    ],
    implementationNotes: [
      "Split the parent row and the flattened child rows into separate staging models.",
      "Aggregate item measures to the parent grain before joining back to parent measures.",
      "Use outer flatten variants when parents with empty or NULL arrays must be kept.",
      "Test that parent row counts and parent-measure totals are unchanged after flattening."
    ],
    antiPatterns: [
      "Flattening order line items and then summing order-level shipping_fee.",
      "Using SUM(DISTINCT shipping_fee) to undo the fanout, which collapses different orders with the same fee.",
      "Using an inner flatten and losing orders with empty item arrays.",
      "Flattening two independent arrays in the same query, creating a cross product of their elements."
    ],
    triggerPhrases: [
      "flatten json array",
      "unnest inflates totals",
      "explode line items",
      "lateral flatten snowflake",
      "nested array sum wrong",
      "orders disappear after unnest"
    ],
    companionTerms: ["fanout-join", "table-grain"],
    relatedTerms: ["schema-on-read-vs-write", "semantic-fan-trap-protection", "count-star-vs-count-col", "chasm-trap"],
    promptRule: "Model flattened arrays as a child grain; aggregate parent and child measures separately and use outer flatten to keep empty parents.",
    promptAvoid: "Summing parent columns after flatten, SUM(DISTINCT) fixes, or inner flattens that drop parents.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "Shipping is charged once per order (true total $20). Flattening repeats it per item and drops O-3's empty array; SUM(DISTINCT) collapses equal fees.",
      leftTable: {
        name: "raw_orders",
        columns: ["order_id", "shipping_fee", "items"],
        rows: [["O-1", 10, "[A, B, C]"], ["O-2", 5, "[D]"], ["O-3", 5, "[]"]]
      },
      modes: [
        {
          id: "flatten-sum",
          label: "FLATTEN + SUM(shipping_fee)",
          sqlSnippet: "SELECT o.order_id, f.value AS sku, o.shipping_fee\nFROM raw_orders o, LATERAL FLATTEN(input => o.items) f;\n-- SUM(shipping_fee) over this = 35",
          outputColumns: ["order_id", "sku", "shipping_fee"],
          outputRows: [["O-1", "A", 10], ["O-1", "B", 10], ["O-1", "C", 10], ["O-2", "D", 5]],
          status: "error",
          metricReadout: { label: "Shipping revenue", value: "$35", delta: "True $20: ×3 fanout, O-3 dropped" },
          highlightRows: [0, 1, 2]
        },
        {
          id: "sum-distinct",
          label: "OUTER flatten + SUM(DISTINCT fee)",
          sqlSnippet: "SELECT SUM(DISTINCT o.shipping_fee) AS shipping\nFROM raw_orders o, LATERAL FLATTEN(input => o.items, OUTER => TRUE) f;",
          outputColumns: ["shipping"],
          outputRows: [[15]],
          status: "error",
          metricReadout: { label: "Shipping revenue", value: "$15", delta: "O-2 and O-3 fees ($5) collapse" }
        },
        {
          id: "separate-grains",
          label: "Order grain + item grain",
          sqlSnippet: "WITH items AS (\n  SELECT o.order_id, COUNT(f.value) AS item_cnt\n  FROM raw_orders o, LATERAL FLATTEN(input => o.items, OUTER => TRUE) f\n  GROUP BY 1)\nSELECT o.order_id, i.item_cnt, o.shipping_fee\nFROM raw_orders o JOIN items i USING (order_id);",
          outputColumns: ["order_id", "item_cnt", "shipping_fee"],
          outputRows: [["O-1", 3, 10], ["O-2", 1, 5], ["O-3", 0, 5]],
          status: "ok",
          metricReadout: { label: "Shipping revenue", value: "$20", delta: "3 orders, 4 items, exact" }
        }
      ]
    }
  },
  {
    slug: "select-star-schema-drift",
    term: "`SELECT *` Downstream Fragility",
    aka: ["select star in production", "explicit column list", "select * breaks downstream", "wildcard select"],
    domain: "analytics-engineering",
    short: "SELECT * in marts passes every upstream column change downstream: new PII, reordered columns and wider scans.",
    definition: "SELECT * binds a model's output to whatever columns its input happens to have at run time, so an upstream addition, removal or reorder flows straight into marts, contracts and BI tools. New columns can leak sensitive fields into public models, positional consumers such as INSERT … SELECT * or UNION can shift values into the wrong columns, and columnar scans read more data than needed. Explicit column lists make the model's interface visible in code review and let contracts catch unintended changes.",
    voiceLineage: {
      primaryVoice: "Tristan Handy / dbt Labs · Analytics Engineering",
      voiceId: "tristan-handy-dbt",
      traditionNote: "Analytics engineering treats a model's columns as its public interface, so they are declared explicitly and changed through review rather than inherited implicitly."
    },
    typicalValues: [
      "SELECT * acceptable in staging-to-source pass-throughs or the import CTEs at the top of a model",
      "Marts, contracted models and exposures: explicit column lists only",
      "Lint rule: disallow wildcard selects in final SELECTs of marts"
    ],
    implementationNotes: [
      "Replace final-SELECT wildcards in marts with explicit column lists.",
      "Use `dbt_utils.star(from=ref('x'), except=[...])` only where intentionally passing through columns.",
      "Enforce model contracts on public marts so unexpected columns fail the build.",
      "Union by name (union_relations or UNION ALL BY NAME where supported), never by position over wildcards."
    ],
    antiPatterns: [
      "Building a public mart as `SELECT * FROM int_customers` and leaking a new internal_notes column to BI.",
      "Using `INSERT INTO target SELECT * FROM staging` when staging column order changes.",
      "Scanning a 300-column table with SELECT * in a columnar warehouse to use 5 columns.",
      "Unioning two SELECT * branches whose columns are in different orders."
    ],
    triggerPhrases: [
      "select star in dbt model",
      "new column broke dashboard",
      "explicit columns or select *",
      "columns shifted after upstream change",
      "pii leaked into mart",
      "wildcard select"
    ],
    companionTerms: ["model-contracts-enforced", "sql-linter-formatting-contract"],
    relatedTerms: ["on-schema-change-behavior", "pii-classification-tagging", "union-vs-union-all", "columnar-vs-row-storage"],
    promptRule: "List columns explicitly in marts and contracted models; reserve SELECT * for import CTEs and deliberate pass-throughs.",
    promptAvoid: "SELECT * in final SELECTs of marts, inserts or positional unions.",
    demoConfig: {
      archetype: "schema-contract-validator",
      caption: "mart_customers is built with SELECT * from an intermediate model. Each upstream change below flows through unless the column list is explicit.",
      baselineSchema: [
        { field: "customer_id", type: "VARCHAR", required: true, constraint: "unique, not_null" },
        { field: "segment", type: "VARCHAR", required: true },
        { field: "lifetime_value", type: "DECIMAL(18,2)", required: false },
        { field: "first_order_at", type: "TIMESTAMP", required: false }
      ],
      mutations: [
        { id: "pii-added", label: "Upstream adds internal_notes", diffSummary: "+ internal_notes VARCHAR (free text, untagged)", severity: "breaking", failingChecks: ["enforced contract: unexpected column internal_notes", "policy: untagged free-text column in public mart"], downstreamImpact: "Without a contract, support-agent notes containing PII appear in every BI tool reading the mart." },
        { id: "reordered", label: "Upstream reorders columns", diffSummary: "segment and lifetime_value swap positions", severity: "breaking", failingChecks: ["type check: lifetime_value expected DECIMAL, got VARCHAR"], downstreamImpact: "A positional INSERT … SELECT * loads segment names into lifetime_value until the load fails or, with implicit casts, corrupts data." },
        { id: "wide-json", label: "Upstream adds 40 JSON attribute columns", diffSummary: "+ 40 VARIANT columns", severity: "warning", failingChecks: [], downstreamImpact: "Every SELECT * consumer now scans several times more bytes per query." },
        { id: "explicit", label: "Same addition with an explicit column list", diffSummary: "No change to mart_customers", severity: "compatible", failingChecks: [], downstreamImpact: "Upstream can evolve freely; the mart's interface changes only through a reviewed edit." }
      ]
    }
  },
  {
    slug: "semantic-fan-trap-protection",
    term: "Semantic Layer Fan-Trap & Symmetric Aggregates",
    aka: ["symmetric aggregates", "multi-fact query", "two fact tables one dimension", "measure-level aggregation"],
    domain: "analytics-engineering",
    short: "Semantic layers aggregate each fact to the query grain before joining, so revenue and tickets by region don't multiply.",
    definition: "Asking for measures from two fact tables at once, such as order revenue and support tickets by customer region, makes naive SQL join both facts through the shared dimension and multiply each fact's rows by the other's. Semantic layers prevent this mechanically: MetricFlow aggregates each measure in its own subquery at the requested grain before joining the results, and Looker's symmetric aggregates compute SUM and COUNT over distinct primary keys so repeated rows contribute once. Both depend on correctly declared entity keys and relationship cardinality, so a wrong primary key or join type silently disables the protection.",
    voiceLineage: {
      primaryVoice: "Tristan Handy / dbt Labs · Analytics Engineering",
      voiceId: "tristan-handy-dbt",
      traditionNote: "The semantic layer movement moves grain-safe join logic out of individual queries and into declared entities and measures, so every consumer, human or agent, inherits the same protection."
    },
    typicalValues: [
      "Declare a primary key on every Looker view or MetricFlow semantic model; symmetric aggregates need it",
      "Mark relationship cardinality (one_to_many, many_to_one) accurately; it drives the join plan",
      "Expected result: each measure equals its value queried alone at the same grain"
    ],
    implementationNotes: [
      "Route cross-fact questions (revenue and tickets, spend and conversions) through the semantic layer, not hand-written joins.",
      "Verify primary keys are truly unique with unique + not_null tests on the underlying models.",
      "Add a golden query asserting a multi-fact result equals each fact queried separately.",
      "Instruct AI analysts to request metrics by name instead of composing joins across fact tables."
    ],
    antiPatterns: [
      "Joining orders and support_tickets to customers in one SELECT and summing both.",
      "Declaring a non-unique column as a Looker primary key, which makes symmetric aggregates undercount.",
      "Setting a relationship to many_to_one when it is one_to_many, hiding the fanout from the planner.",
      "Letting an AI agent bypass the semantic layer and write raw multi-fact SQL."
    ],
    triggerPhrases: [
      "two fact tables in one query",
      "revenue and tickets by region",
      "metrics inflated when combined",
      "symmetric aggregates looker",
      "join two measures different tables",
      "semantic layer multiple facts"
    ],
    companionTerms: ["semantic-layer", "metricflow-semantic-models"],
    relatedTerms: ["chasm-trap", "fanout-join", "json-flattening-explode-fanout", "golden-queries"],
    promptRule: "Answer multi-fact questions through the semantic layer with declared keys and cardinality; each measure must match its standalone value.",
    promptAvoid: "Hand-written joins of two fact tables through a shared dimension.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "customers maps C-1 to EU and C-2 to US; C-1 has 2 orders and 3 tickets. The naive join pairs every order with every ticket; per-measure aggregation and symmetric aggregates return the true values.",
      leftTable: {
        name: "orders",
        columns: ["order_id", "customer_id", "amount"],
        rows: [["O-1", "C-1", 100], ["O-2", "C-1", 50], ["O-3", "C-2", 80]]
      },
      rightTable: {
        name: "support_tickets",
        columns: ["ticket_id", "customer_id"],
        rows: [["T-1", "C-1"], ["T-2", "C-1"], ["T-3", "C-1"], ["T-4", "C-2"]]
      },
      modes: [
        {
          id: "naive",
          label: "Naive join of both facts",
          sqlSnippet: "SELECT c.region, SUM(o.amount) AS revenue, COUNT(t.ticket_id) AS tickets\nFROM customers c\nJOIN orders o ON o.customer_id = c.customer_id\nJOIN support_tickets t ON t.customer_id = c.customer_id\nGROUP BY 1;",
          outputColumns: ["region", "revenue", "tickets"],
          outputRows: [["EU", 450, 6], ["US", 80, 1]],
          status: "error",
          metricReadout: { label: "EU revenue", value: "$450", delta: "True $150 (×3 tickets)" },
          highlightRows: [0]
        },
        {
          id: "per-measure",
          label: "Aggregate each fact, then join (MetricFlow)",
          sqlSnippet: "WITH rev AS (SELECT region, SUM(amount) AS revenue FROM orders o JOIN customers c USING (customer_id) GROUP BY 1),\n     tix AS (SELECT region, COUNT(*) AS tickets FROM support_tickets t JOIN customers c USING (customer_id) GROUP BY 1)\nSELECT region, revenue, tickets FROM rev FULL OUTER JOIN tix USING (region);",
          outputColumns: ["region", "revenue", "tickets"],
          outputRows: [["EU", 150, 3], ["US", 80, 1]],
          status: "ok",
          metricReadout: { label: "EU revenue", value: "$150", delta: "Each measure at its own grain" }
        },
        {
          id: "symmetric",
          label: "Symmetric aggregates (Looker)",
          sqlSnippet: "-- SUM over distinct order keys, simplified from Looker's generated SQL\nSUM(DISTINCT hash(o.order_id) + o.amount) - SUM(DISTINCT hash(o.order_id)) AS revenue,\nCOUNT(DISTINCT t.ticket_id) AS tickets",
          outputColumns: ["region", "revenue", "tickets"],
          outputRows: [["EU", 150, 3], ["US", 80, 1]],
          status: "ok",
          metricReadout: { label: "EU revenue", value: "$150", delta: "Repeated rows count once" }
        }
      ]
    }
  },
  {
    slug: "cumulative-metric-grain-window",
    term: "Cumulative / Rolling Window Metric Definition",
    aka: ["rolling 28 day metric", "trailing 7 days", "grain_to_date", "cumulative metric"],
    domain: "analytics-engineering",
    short: "Trailing 7d/28d and to-date metrics need a declared window, a date spine and a reset rule, not ad-hoc ROWS frames.",
    definition: "A rolling metric such as trailing-28-day revenue or a to-date metric such as month-to-date signups is defined by a window length or reset boundary, not by a number of rows. Computing it with `ROWS BETWEEN 27 PRECEDING AND CURRENT ROW` over a table missing calendar days silently stretches the window, so the metric should be built on a date spine or declared once in the semantic layer, as with MetricFlow's cumulative metric window and grain_to_date settings. Window length is also a real trade-off: a 28-day trailing value smooths noise but keeps reflecting the old level for weeks after a genuine change.",
    voiceLineage: {
      primaryVoice: "Tristan Handy / dbt Labs · Analytics Engineering",
      voiceId: "tristan-handy-dbt",
      traditionNote: "Analytics engineering declares time windows as metric metadata in the semantic layer, so trailing and to-date logic is defined once instead of re-derived in every dashboard."
    },
    typicalValues: [
      "Trailing windows: 7 days (weekly seasonality cancels), 28 days (four full weeks), 90 days for slow metrics",
      "MetricFlow cumulative metrics: window (e.g. 28 days) or grain_to_date (month), with period_agg first, last or average",
      "Rows-based frames are valid only on a gap-free date spine with exactly one row per day"
    ],
    implementationNotes: [
      "Define rolling and to-date metrics once in the semantic layer rather than in each BI chart.",
      "Join facts to a date spine before any window so missing days count as zero, not as skipped rows.",
      "Prefer window lengths that are multiples of 7 days for metrics with weekly seasonality.",
      "Show the window length in the metric name (revenue_t28d) so consumers know how laggy it is."
    ],
    antiPatterns: [
      "Computing trailing-7-day sums with ROWS BETWEEN 6 PRECEDING on a table with no rows for zero-order days.",
      "Using a 90-day trailing average to judge whether last week's launch moved the metric.",
      "Mixing calendar-month-to-date and trailing-30-day versions of the same metric across dashboards.",
      "Averaging daily trailing values again at weekly grain, double-smoothing the series."
    ],
    triggerPhrases: [
      "rolling 7 day average",
      "trailing 28 day revenue",
      "month to date metric",
      "cumulative metric dbt",
      "rolling sum missing days",
      "l28 metric definition"
    ],
    companionTerms: ["date-spine-gap-filling", "window-function-framing"],
    relatedTerms: ["metricflow-semantic-models", "period-over-period-calendar-parity", "semantic-layer", "expanding-vs-sliding-window"],
    promptRule: "Declare rolling and to-date metrics with an explicit window or reset boundary on a date spine, and choose window length for the decision it supports.",
    promptAvoid: "ROWS-based frames over gappy daily tables or undocumented window lengths.",
    demoConfig: {
      archetype: "curve-slider-sim",
      caption: "Daily orders step down on the change day. The dashed line is the trailing-window mean the metric would report; readouts show how far it lags the current daily level.",
      xLabel: "Day",
      yLabel: "Daily orders (index, pre-change = 100)",
      xRange: [0, 120],
      yRange: [40, 130],
      formulaId: "level-shift-window",
      sliders: [
        { id: "breakSize", label: "Level change on the change day", min: -50, max: 30, step: 5, defaultValue: -30, unit: "%" },
        { id: "breakWeek", label: "Change day", min: 60, max: 115, step: 5, defaultValue: 100 },
        { id: "window", label: "Trailing window length", min: 7, max: 112, step: 7, defaultValue: 28, unit: "days" },
        { id: "breakDummy", label: "Reset at the boundary, to-date style (0 = off, 1 = on)", min: 0, max: 1, step: 1, defaultValue: 0 }
      ],
      presets: [
        { label: "Trailing 7 days", values: { breakSize: -30, breakWeek: 100, window: 7, breakDummy: 0 } },
        { label: "Trailing 28 days", values: { breakSize: -30, breakWeek: 100, window: 28, breakDummy: 0 } },
        { label: "Trailing 91 days", values: { breakSize: -30, breakWeek: 100, window: 91, breakDummy: 0 } },
        { label: "To-date since the boundary", values: { breakSize: -30, breakWeek: 100, window: 28, breakDummy: 1 } }
      ],
      readouts: [
        { id: "forecastErrorPct", label: "Trailing value vs current daily level", unit: "%" },
        { id: "postBreakWeeks", label: "Days since the change", unit: "days" },
        { id: "staleShare", label: "Window share from before the change", unit: "%" }
      ]
    }
  },
  {
    slug: "derived-vs-ratio-metric-order",
    term: "Ratio Metric Aggregation Order",
    aka: ["ratio metric", "sum then divide", "row-level ratio averaged", "derived metric expression"],
    domain: "analytics-engineering",
    short: "Ratio metrics must aggregate numerator and denominator at the query grain first, then divide; never average row ratios.",
    definition: "A ratio metric such as refund rate is only correct when SUM(refunds) and SUM(order_amount) are aggregated at whatever grain the user asks for and divided afterwards. Pre-computing the ratio per row or per region and then averaging it weights small orders or small regions like large ones, so the answer changes with the grouping. Semantic layers encode the right order by defining ratio and derived metrics over separately aggregated input metrics, which is why the ratio should never be stored as a summable measure.",
    voiceLineage: {
      primaryVoice: "Tristan Handy / dbt Labs · Analytics Engineering",
      voiceId: "tristan-handy-dbt",
      traditionNote: "Analytics engineering defines metrics as compositions of additive measures, so the semantic layer, not each query author, decides when division happens."
    },
    typicalValues: [
      "MetricFlow ratio metric: numerator and denominator metrics, divided after aggregation at the requested grain",
      "Test: ratio at total grain = SUM(numerator) / SUM(denominator) over all rows",
      "Never define a measure with agg: average over a row-level ratio expression"
    ],
    implementationNotes: [
      "Store refunds and order_amount as separate additive measures; define refund_rate as a ratio metric.",
      "For derived metrics (expr: a / b), make sure a and b are metrics aggregated before the expression runs.",
      "Add a golden query comparing region-level and total-level ratios against hand-computed sums.",
      "Block marts from exposing pre-computed ratios without their components."
    ],
    antiPatterns: [
      "Defining refund_pct = refund / amount per order and averaging it in the BI tool.",
      "Computing a ratio per region in a mart and averaging regions to get the company figure.",
      "Using a derived metric whose inputs are themselves averages of ratios.",
      "Summing a percentage column across rows."
    ],
    triggerPhrases: [
      "ratio metric wrong at total",
      "refund rate by region",
      "average of percentages",
      "define ratio in semantic layer",
      "sum then divide",
      "conversion rate rollup"
    ],
    companionTerms: ["metricflow-semantic-models", "avg-of-averages-simpson-sql"],
    relatedTerms: ["metric-registry", "ratio-metrics-delta-method", "count-star-vs-count-col", "divide-by-zero-nullif-guard"],
    promptRule: "Define ratios as numerator and denominator metrics aggregated at the query grain, then divided.",
    promptAvoid: "Averaging row-level or pre-grouped ratios.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "Refund rate by region and in total. Averaging per-order ratios or per-region ratios gives different answers from the true sum-then-divide rate.",
      leftTable: {
        name: "orders",
        columns: ["order_id", "region", "refund", "amount"],
        rows: [["O-1", "EU", 10, 100], ["O-2", "EU", 0, 20], ["O-3", "US", 50, 100], ["O-4", "US", 0, 200]]
      },
      modes: [
        {
          id: "row-ratio",
          label: "AVG(refund / amount) per row",
          sqlSnippet: "SELECT region, AVG(refund * 1.0 / amount) AS refund_rate\nFROM orders GROUP BY ROLLUP (region);",
          outputColumns: ["region", "refund_rate"],
          outputRows: [["EU", "5.0%"], ["US", "25.0%"], ["(total)", "15.0%"]],
          status: "error",
          metricReadout: { label: "Total refund rate", value: "15.0%", delta: "Small orders over-weighted" }
        },
        {
          id: "avg-of-regions",
          label: "AVG of region-level ratios",
          sqlSnippet: "WITH r AS (SELECT region, SUM(refund) * 1.0 / SUM(amount) AS rate FROM orders GROUP BY 1)\nSELECT AVG(rate) AS refund_rate FROM r;",
          outputColumns: ["region", "refund_rate"],
          outputRows: [["EU", "8.3%"], ["US", "16.7%"], ["(total)", "12.5%"]],
          status: "warn",
          metricReadout: { label: "Total refund rate", value: "12.5%", delta: "Regions weighted equally" },
          highlightRows: [2]
        },
        {
          id: "sum-then-divide",
          label: "SUM(refund) / SUM(amount) at each grain",
          sqlSnippet: "SELECT region, SUM(refund) * 1.0 / SUM(amount) AS refund_rate\nFROM orders GROUP BY ROLLUP (region);",
          outputColumns: ["region", "refund_rate"],
          outputRows: [["EU", "8.3%"], ["US", "16.7%"], ["(total)", "14.3%"]],
          status: "ok",
          metricReadout: { label: "Total refund rate", value: "14.3%", delta: "60 / 420" }
        }
      ]
    }
  },
  {
    slug: "metric-filter-pushdown-scope",
    term: "Metric-Level vs. Query-Level Filter Scope",
    aka: ["share of total filter", "dashboard filter breaks denominator", "metric filter scope", "percent of total wrong"],
    domain: "analytics-engineering",
    short: "A dashboard-wide filter also shrinks a share-of-total denominator, so Shoes becomes 100% of Shoes revenue.",
    definition: "Filters can apply to the whole query or only to one metric, and the difference matters for metrics whose denominator or baseline should ignore the user's selection. A global category filter applied before computing share of total also filters the denominator, so the selected category always shows 100%, and a region filter can similarly corrupt a vs-company benchmark. Defining the filter on the metric itself, or computing the denominator from an unfiltered scope, keeps the comparison meaningful.",
    voiceLineage: {
      primaryVoice: "Tristan Handy / dbt Labs · Analytics Engineering",
      voiceId: "tristan-handy-dbt",
      traditionNote: "Analytics engineering treats filter scope as part of a metric's definition, declared in the semantic layer rather than left to each dashboard's filter wiring."
    },
    typicalValues: [
      "Share-of-total and benchmark metrics: denominator scope declared explicitly (all categories, all regions)",
      "MetricFlow: put constant filters on the metric definition; query-time where clauses apply to the whole query",
      "Test with the filter on: the selected slice's share must be below 100% unless it is the only slice"
    ],
    implementationNotes: [
      "Write share metrics as filtered numerator over unfiltered denominator: `SUM(rev) FILTER (WHERE …) / SUM(rev)`.",
      "In BI tools, exclude benchmark denominators from dashboard filters (fixed or excluded level-of-detail scopes).",
      "Document each metric's filter scope in the metric registry.",
      "Add a golden query that applies a dashboard filter and checks share-of-total stays correct."
    ],
    antiPatterns: [
      "Building category share as `SUM(rev) / SUM(SUM(rev)) OVER ()` and letting a dashboard filter run first.",
      "Comparing a region to the company average where the company average is also filtered to that region.",
      "Applying a date filter to a prior-year baseline metric so it compares the period to itself.",
      "Asking an AI agent for share of total without stating which filters the denominator ignores."
    ],
    triggerPhrases: [
      "share of total shows 100%",
      "percent of total with filter",
      "dashboard filter changes denominator",
      "compare to company average",
      "metric filter vs query filter",
      "mix percentage wrong"
    ],
    companionTerms: ["semantic-layer", "derived-vs-ratio-metric-order"],
    relatedTerms: ["metric-registry", "conditional-aggregation-filter", "headless-bi", "golden-queries"],
    promptRule: "Declare each metric's filter scope; compute share and benchmark denominators from an unfiltered or explicitly scoped base.",
    promptAvoid: "Global filters that also shrink share-of-total denominators.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "A user filters the dashboard to Shoes. Applying the filter to the whole query makes Shoes 100% of itself; scoping it to the numerator gives the true 50%.",
      leftTable: {
        name: "category_sales",
        columns: ["category", "revenue"],
        rows: [["Shoes", 300], ["Bags", 200], ["Hats", 100]]
      },
      modes: [
        {
          id: "global",
          label: "Filter applied to the whole query",
          sqlSnippet: "SELECT category, SUM(revenue) * 1.0 / SUM(SUM(revenue)) OVER () AS share\nFROM category_sales\nWHERE category = 'Shoes'\nGROUP BY 1;",
          outputColumns: ["category", "share"],
          outputRows: [["Shoes", "100.0%"]],
          status: "error",
          metricReadout: { label: "Shoes share of revenue", value: "100.0%", delta: "Denominator filtered too" }
        },
        {
          id: "metric-filter",
          label: "Filter scoped to the numerator",
          sqlSnippet: "SELECT SUM(revenue) FILTER (WHERE category = 'Shoes') * 1.0\n       / SUM(revenue) AS shoes_share\nFROM category_sales;",
          outputColumns: ["category", "share"],
          outputRows: [["Shoes", "50.0%"]],
          status: "ok",
          metricReadout: { label: "Shoes share of revenue", value: "50.0%", delta: "300 / 600" }
        },
        {
          id: "filter-after",
          label: "Compute shares first, filter after",
          sqlSnippet: "WITH shares AS (\n  SELECT category, revenue * 1.0 / SUM(revenue) OVER () AS share FROM category_sales)\nSELECT * FROM shares WHERE category = 'Shoes';",
          outputColumns: ["category", "share"],
          outputRows: [["Shoes", "50.0%"]],
          status: "ok",
          metricReadout: { label: "Shoes share of revenue", value: "50.0%", delta: "Window runs before the filter" }
        }
      ]
    }
  },
  {
    slug: "canonical-dimension-join-path",
    term: "Unambiguous Semantic Join Graph",
    aka: ["ambiguous join path", "multiple join paths", "role-playing join", "semantic join graph"],
    domain: "analytics-engineering",
    short: "When two join paths reach the same dimension, BI tools and AI analysts may pick either; declare one path per dimension name.",
    definition: "A semantic model's join graph is ambiguous when a fact can reach the same dimension along more than one path, such as orders to regions via the store and via the customer's home address. A BI tool or AI analyst asked for revenue by region may silently choose either path, and the two answers differ. The fix is to give each path its own role-named dimension (store_region, customer_region) or remove one path from the graph, so every dimension name resolves through exactly one join chain.",
    voiceLineage: {
      primaryVoice: "Tristan Handy / dbt Labs · Analytics Engineering",
      voiceId: "tristan-handy-dbt",
      traditionNote: "Analytics engineering adopts the dimensional modeling idea of role-playing dimensions inside the semantic layer, so meaning is fixed by declared entities rather than by which join a tool finds first."
    },
    typicalValues: [
      "Every dimension name resolves through exactly one join path from each fact",
      "Role-playing names for the same physical dimension: order_date vs ship_date, store_region vs customer_region",
      "Golden queries for each role-named dimension to catch silent path changes"
    ],
    implementationNotes: [
      "Map the entity graph and list every path from each fact to each shared dimension.",
      "Split multi-path dimensions into role-named entities or aliases in the semantic layer.",
      "Remove convenience joins that create a second path, or restrict them to explicitly named dimensions.",
      "Tell AI agents to request role-named dimensions (store_region) rather than generic ones (region)."
    ],
    antiPatterns: [
      "Exposing a single region dimension reachable through both stores and customers.",
      "Letting a BI tool's automatic join detection choose the path.",
      "Adding a customer-to-region join for one report and silently changing every revenue-by-region chart.",
      "Asking an AI analyst for revenue by region without specifying which region role is meant."
    ],
    triggerPhrases: [
      "revenue by region doesn't match",
      "two ways to join",
      "ambiguous join path",
      "bi tool picks wrong join",
      "which region store or customer",
      "semantic model join graph"
    ],
    companionTerms: ["role-playing-dimension", "metricflow-semantic-models"],
    relatedTerms: ["semantic-layer", "conformed-dimension", "golden-queries", "self-serve-analytics-guardrails"],
    promptRule: "Ensure each dimension name resolves through exactly one join path; use role-named dimensions for alternate paths.",
    promptAvoid: "Generic dimensions reachable via multiple join paths.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "orders can reach regions through stores (where the sale happened) or customers (where the buyer lives). The two paths give different revenue by region.",
      nodes: [
        { id: "orders", label: "fct_orders", layer: "fact" },
        { id: "stores", label: "dim_stores", layer: "dimension" },
        { id: "customers", label: "dim_customers", layer: "dimension" },
        { id: "regions", label: "dim_regions", layer: "dimension" },
        { id: "query", label: "Revenue by region", layer: "consumer" }
      ],
      edges: [
        { from: "orders", to: "stores" },
        { from: "orders", to: "customers" },
        { from: "stores", to: "regions" },
        { from: "customers", to: "regions" },
        { from: "regions", to: "query" }
      ],
      scenarios: [
        {
          id: "ambiguous",
          label: "One region dimension, two paths",
          nodeStates: { orders: "healthy", stores: "healthy", customers: "healthy", regions: "degraded", query: "degraded" },
          summaryMetric: { label: "EU revenue", value: "$4.1M or $3.6M, path-dependent" },
          explanation: "The tool or agent may join through either dimension; the same question returns different numbers in different tools."
        },
        {
          id: "wrong-path",
          label: "Agent joins via customers",
          nodeStates: { orders: "healthy", stores: "skipped", customers: "healthy", regions: "degraded", query: "failed" },
          summaryMetric: { label: "Answer", value: "Buyer home region, not store region" },
          explanation: "Asked about store performance, the agent used the customer path and reported shoppers' home regions."
        },
        {
          id: "role-named",
          label: "store_region and customer_region declared",
          nodeStates: { orders: "healthy", stores: "healthy", customers: "healthy", regions: "healthy", query: "healthy" },
          summaryMetric: { label: "Paths per dimension name", value: "1" },
          explanation: "Each role-named dimension resolves through exactly one path, so every consumer gets the same answer for the same name."
        }
      ]
    }
  },
  {
    slug: "bi-extract-vs-live-query",
    term: "BI Extract vs. Live Warehouse Query",
    aka: ["extract vs live connection", "import vs directquery", "dashboard caching", "bi extract refresh"],
    domain: "analytics-engineering",
    short: "Extracts are fast but go stale and need their own access rules; live queries are fresher, cost more and need viewer identity.",
    definition: "A BI extract or import copies query results into the BI tool's own engine on a schedule, giving sub-second interactivity and predictable warehouse spend at the price of staleness, a second copy of the data and security rules that must be re-implemented in the tool. A live connection queries the warehouse as people use the dashboard, so latency and cost scale with traffic, though it may reuse cached results. Warehouse row-level security applies to the identity the connection uses, which is often one shared account unless viewer identity is passed through. Aggregate tables, semantic-layer caching and hybrid modes sit between the two and are often the right answer for heavily used dashboards.",
    voiceLineage: {
      primaryVoice: "Tristan Handy / dbt Labs · Analytics Engineering",
      voiceId: "tristan-handy-dbt",
      traditionNote: "Analytics engineering keeps business logic and access control in the warehouse, so the serving choice for a dashboard becomes a performance decision rather than a second definition of the data."
    },
    typicalValues: [
      "Executive dashboards refreshed daily: extract or cached aggregates",
      "Operational monitors needing minutes-fresh data: live queries on pre-aggregated models with verified refresh and cache intervals",
      "Row-level security requirements: pass viewer identity to the warehouse or enforce tested semantic-layer RLS"
    ],
    implementationNotes: [
      "Classify dashboards by freshness, traffic and security needs. Verify cache age and the identity the warehouse sees.",
      "Back live dashboards with aggregate tables or materialized views sized to their filters.",
      "If extracting, schedule refreshes after the dbt run completes and alert on refresh failures.",
      "Do not re-implement warehouse RLS in the BI tool unless it is tested against the warehouse policy."
    ],
    antiPatterns: [
      "Pointing a 200-viewer live dashboard at raw event tables.",
      "Extracting sensitive data and losing the warehouse's row-level security.",
      "Scheduling extract refreshes before the nightly dbt run finishes, so dashboards show yesterday's data all day.",
      "Building metric logic inside extracts, creating a second, drifting definition."
    ],
    triggerPhrases: [
      "dashboard is slow",
      "extract or live connection",
      "tableau extract refresh",
      "power bi import vs directquery",
      "warehouse cost from dashboards",
      "dashboard data stale"
    ],
    companionTerms: ["semantic-layer", "row-level-security-rls"],
    relatedTerms: ["query-cost-attribution", "freshness-sla", "approx-vs-exact-aggregation", "headless-bi"],
    promptRule: "Choose extract, live or cached aggregates per dashboard from its freshness, traffic and security needs; keep logic in the warehouse and verify RLS for each viewer.",
    promptAvoid: "Live dashboards on raw tables or extracts that bypass warehouse security.",
    demoConfig: {
      archetype: "architecture-tradeoff-dial",
      caption: "Pick the dashboard type to see the serving mode that fits. Scores assume suitable cache refreshes and viewer identity propagation for live queries.",
      axes: ["Interactive latency", "Data freshness", "Cost predictability", "Warehouse RLS fidelity", "Data volume headroom"],
      options: [
        { id: "extract", label: "Extract / import", scores: [95, 30, 85, 30, 50], bestFor: "Heavily viewed dashboards refreshed daily", avoidWhen: "Data must be minutes-fresh or governed by warehouse row-level security" },
        { id: "live", label: "Live query", scores: [45, 95, 35, 95, 85], bestFor: "Low-traffic, security-sensitive or near-real-time views, with cache age and viewer identity verified", avoidWhen: "Hundreds of viewers hit large unaggregated tables" },
        { id: "aggregates", label: "Live on aggregate tables / cache", scores: [80, 80, 70, 90, 75], bestFor: "Popular dashboards with known filters and governed access", avoidWhen: "Users need arbitrary drill-down to row level" },
        { id: "hybrid", label: "Hybrid (aggregates + live drill-through)", scores: [80, 85, 60, 85, 90], bestFor: "Summary views that occasionally drill to detail", avoidWhen: "Nobody maintains the aggregate definitions" }
      ],
      presets: [
        { id: "exec", label: "Executive KPI dashboard, daily refresh, 300 viewers", recommendedOptionId: "extract", rationale: "Daily freshness is enough and traffic is high, so a scheduled copy keeps it fast and cheap." },
        { id: "ops", label: "Fulfillment monitor, 5-minute freshness", recommendedOptionId: "aggregates", rationale: "Keep combined aggregate refresh and cache delay within five minutes. Pre-aggregation reduces query cost." },
        { id: "embedded", label: "Customer-facing analytics with per-tenant RLS", recommendedOptionId: "live", rationale: "Pass viewer identity to the warehouse and verify that cached results respect tenant boundaries." }
      ]
    }
  },
  {
    slug: "metric-certification-tiers",
    term: "Certified vs. Exploratory Metric Tiers",
    aka: ["certified metrics", "metric tiers", "governed vs ad hoc metrics", "trusted metric badge"],
    domain: "analytics-engineering",
    short: "Tier metrics as certified, governed or exploratory so people and AI agents know which definitions are authoritative.",
    definition: "Metric certification tiers label each definition by how much review and ownership stands behind it: certified metrics are owned, tested and reconciled for finance or board reporting, governed metrics are team-owned and documented, and exploratory metrics are analyst drafts. Without tiers, a catalog lists revenue, revenue_v2 and rev_final side by side, and humans and AI agents pick whichever matches their search. Tiers make the authoritative answer discoverable and let agents be restricted to certified definitions for decision-grade questions.",
    voiceLineage: {
      primaryVoice: "Tristan Handy / dbt Labs · Analytics Engineering",
      voiceId: "tristan-handy-dbt",
      traditionNote: "Analytics engineering applies software release discipline to metrics, promoting definitions through review stages instead of treating every saved query as equally trustworthy."
    },
    typicalValues: [
      "Certified tier: a dozen or two board and finance metrics, each with an owner, tests and a reconciliation",
      "Exploratory metrics expire or get reviewed after a set period (e.g. 90 days)",
      "AI agents answering decision questions: certified metrics only, unless the user opts in"
    ],
    implementationNotes: [
      "Record tier, owner and review date in metric metadata (meta: tier: certified).",
      "Require golden queries and reconciliation tests before promoting a metric to certified.",
      "Expose tier in BI tools and MCP/agent tool descriptions so consumers can filter on it.",
      "Deprecate duplicate exploratory definitions when a certified version exists."
    ],
    antiPatterns: [
      "Letting revenue, revenue_v2 and rev_final coexist with no indication of which finance uses.",
      "Certifying a metric without an owner or reconciliation test.",
      "Giving an AI agent the full metric catalog and letting it choose by name similarity.",
      "Promoting exploratory metrics to board decks because they were the first search result."
    ],
    triggerPhrases: [
      "which revenue metric is right",
      "certified metric",
      "too many versions of the same metric",
      "trusted metrics for ai agent",
      "metric governance tiers",
      "official kpi definition"
    ],
    companionTerms: ["metric-registry", "golden-queries"],
    relatedTerms: ["metric-drift-bi-sprawl", "golden-dataset-certification", "self-serve-analytics-guardrails", "approx-vs-exact-aggregation"],
    promptRule: "Label every metric with a tier and owner; answer decision-grade questions only from certified metrics.",
    promptAvoid: "Flat metric catalogs where duplicates are indistinguishable.",
    demoConfig: {
      archetype: "tree-hierarchy-split",
      caption: "The same catalog shown flat, tiered, and as an AI agent would see it with certified-only access.",
      modes: [
        {
          id: "flat",
          label: "Flat catalog",
          root: {
            label: "Metrics catalog",
            value: "361 metrics",
            children: [
              { label: "revenue", value: "$12.4M", badge: "which one?" },
              { label: "revenue_v2", value: "$11.9M", badge: "which one?" },
              { label: "rev_final_mktg", value: "$13.1M", badge: "which one?" },
              { label: "net_revenue", value: "$11.2M" }
            ]
          },
          reconciliationNote: "Four revenue definitions with no owner or tier; a search for revenue returns all four with equal weight."
        },
        {
          id: "tiered",
          label: "Tiered catalog",
          root: {
            label: "Metrics catalog",
            value: "361 metrics",
            children: [
              { label: "Certified", value: "14", badge: "finance-owned", children: [{ label: "net_revenue", value: "$11.2M" }, { label: "active_customers", value: "48,210" }] },
              { label: "Governed", value: "62", badge: "team-owned", children: [{ label: "gross_revenue", value: "$12.4M" }, { label: "marketing_attributed_revenue", value: "$13.1M" }] },
              { label: "Exploratory", value: "285", badge: "expires in 90 days", children: [{ label: "revenue_v2", value: "$11.9M" }] }
            ]
          },
          reconciliationNote: "net_revenue is the only certified revenue figure; others are labeled with scope and owner."
        },
        {
          id: "agent",
          label: "AI agent view (certified only)",
          root: {
            label: "Agent-visible metrics",
            value: "14 metrics",
            children: [
              { label: "net_revenue", value: "$11.2M", badge: "certified" },
              { label: "active_customers", value: "48,210", badge: "certified" },
              { label: "gross_margin_pct", value: "61.4%", badge: "certified" }
            ]
          },
          reconciliationNote: "The agent can only answer decision questions from certified definitions, so revenue resolves to net_revenue every time."
        }
      ]
    }
  },
  {
    slug: "period-over-period-calendar-parity",
    term: "Period-over-Period (PoP) Calendar Parity",
    aka: ["month over month comparison", "mom yoy calendar effects", "weekday mix adjustment", "like for like period"],
    domain: "analytics-engineering",
    short: "Raw MoM and YoY totals compare months with different lengths and weekday mixes; normalize before calling a trend.",
    definition: "Calendar periods are not equal units: months run 28 to 31 days, leap years add a day, and the same month can contain different numbers of weekdays and weekend days from one year to the next. Comparing raw totals therefore reports declines or growth that come purely from the calendar, which matters most for businesses with strong weekday patterns. Comparisons should use daily averages by day type, 364-day (52-week) aligned periods or retail calendars, and state which normalization they use.",
    voiceLineage: {
      primaryVoice: "Tristan Handy / dbt Labs · Analytics Engineering",
      voiceId: "tristan-handy-dbt",
      traditionNote: "Analytics engineering builds calendar logic into a shared date dimension and metric definitions, so every period comparison inherits the same notion of comparable time."
    },
    typicalValues: [
      "Calendar months differ by up to 3 days (about 10%) and by one or two weekdays",
      "YoY on a weekly business: compare to the same weekday 364 days earlier",
      "Retail 4-5-4 calendars keep weeks whole; a 53rd week appears every 5–6 years"
    ],
    implementationNotes: [
      "Add day_type, is_holiday and fiscal or retail calendar columns to the date dimension.",
      "Report PoP on per-day averages by day type, or on 52-week aligned periods.",
      "Flag incomplete current periods (month-to-date vs full prior month) and compare to the same day count.",
      "Label every PoP metric with its alignment method."
    ],
    antiPatterns: [
      "Alerting on a −3.6% MoM drop that is entirely November having one fewer day than October.",
      "Comparing month-to-date on the 19th with the full previous month.",
      "Reporting February YoY growth across a leap year without adjusting for the extra day.",
      "Comparing a holiday week to a non-holiday week without flagging it."
    ],
    triggerPhrases: [
      "month over month drop",
      "yoy comparison misleading",
      "february vs march comparison",
      "same period last year",
      "weekday adjusted growth",
      "mtd vs last month"
    ],
    companionTerms: ["date-spine-gap-filling", "conditional-aggregation-filter"],
    relatedTerms: ["calendar-effects-trading-days", "cumulative-metric-grain-window", "semantic-layer", "time-series-decomposition", "rolling-28d-vs-calendar-mau"],
    promptRule: "Normalize period comparisons for day count and weekday mix (or align to 364 days) and label the method.",
    promptAvoid: "Raw MoM/YoY totals across months of unequal length or weekday mix.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "Underlying demand is flat: every weekday sells 10,000 and every weekend day 6,000. Raw totals still show a MoM drop and YoY growth.",
      leftTable: {
        name: "monthly_summary",
        columns: ["month", "days", "weekdays", "weekend_days", "revenue"],
        rows: [["2025-11", 30, 20, 10, 260000], ["2026-10", 31, 22, 9, 274000], ["2026-11", 30, 21, 9, 264000]]
      },
      modes: [
        {
          id: "raw",
          label: "Raw totals",
          sqlSnippet: "SELECT cur.revenue * 1.0 / prev.revenue - 1 AS change\nFROM monthly_summary cur JOIN monthly_summary prev ON …;",
          outputColumns: ["comparison", "current", "previous", "change"],
          outputRows: [["MoM Nov 26 vs Oct 26", 264000, 274000, "−3.6%"], ["YoY Nov 26 vs Nov 25", 264000, 260000, "+1.5%"]],
          status: "error",
          metricReadout: { label: "Reported MoM", value: "−3.6%", delta: "Pure calendar effect" }
        },
        {
          id: "daily-avg",
          label: "Average per day",
          sqlSnippet: "SELECT (cur.revenue * 1.0 / cur.days) / (prev.revenue * 1.0 / prev.days) - 1 AS change …",
          outputColumns: ["comparison", "current", "previous", "change"],
          outputRows: [["MoM Nov 26 vs Oct 26", 8800, 8839, "−0.4%"], ["YoY Nov 26 vs Nov 25", 8800, 8667, "+1.5%"]],
          status: "warn",
          metricReadout: { label: "Reported YoY", value: "+1.5%", delta: "Weekday mix still differs" }
        },
        {
          id: "day-type",
          label: "Average per day type",
          sqlSnippet: "SELECT day_type, AVG(daily_revenue) …\nFROM fct_daily_revenue JOIN dim_date USING (date_day)\nGROUP BY month, day_type;",
          outputColumns: ["comparison", "weekday_avg_change", "weekend_avg_change", "change"],
          outputRows: [["MoM Nov 26 vs Oct 26", "0.0%", "0.0%", "0.0%"], ["YoY Nov 26 vs Nov 25", "0.0%", "0.0%", "0.0%"]],
          status: "ok",
          metricReadout: { label: "Normalized change", value: "0.0%", delta: "Demand truly flat" }
        }
      ]
    }
  },
  {
    slug: "singular-vs-generic-data-tests",
    term: "Generic vs. Singular Business-Rule Tests",
    aka: ["singular data test", "generic data test", "business rule test", "custom dbt test"],
    domain: "analytics-engineering",
    short: "Generic tests check column properties; singular tests assert domain invariants like net ≤ gross or ledgers netting to 0.",
    definition: "Generic tests are reusable, parameterized assertions attached to columns in YAML, such as unique, not_null, accepted_values and relationships, and they catch structural breakage cheaply across hundreds of models. Singular tests are one-off SQL queries that return the rows violating a business rule, such as net_amount greater than gross_amount or a journal entry that does not net to zero. A model can pass every generic test and still be wrong, so financially material models need both layers.",
    voiceLineage: {
      primaryVoice: "Tristan Handy / dbt Labs · Analytics Engineering",
      voiceId: "tristan-handy-dbt",
      traditionNote: "Analytics engineering imported software testing's split between reusable property checks and specific behavioral assertions, applying both to data rather than code."
    },
    typicalValues: [
      "Every model: unique + not_null on its primary key (generic)",
      "Every financially material model: 1–3 singular tests for cross-column or cross-row invariants",
      "A singular test passes when its query returns zero rows"
    ],
    implementationNotes: [
      "Write singular tests in tests/ as SELECT statements returning violating rows (e.g. `WHERE net_amount > gross_amount`).",
      "Promote a singular test to a custom generic test once the same rule applies to several models.",
      "Use dbt_utils.expression_is_true for simple row-level invariants expressed in YAML.",
      "Set store_failures on business-rule tests so failing rows can be inspected."
    ],
    antiPatterns: [
      "Shipping a revenue mart covered only by unique and not_null tests.",
      "Writing business rules as comments instead of executable tests.",
      "Copy-pasting the same singular test into ten files instead of making it generic.",
      "Writing singular tests that return a COUNT(*) row instead of violating rows, so they fail on every run regardless of the data."
    ],
    triggerPhrases: [
      "tests pass but numbers wrong",
      "business rule test dbt",
      "custom data test",
      "singular test",
      "test net less than gross",
      "ledger balance test"
    ],
    companionTerms: ["unique-not-null-tests", "reconciliation-control-total"],
    relatedTerms: ["sql-unit-testing", "referential-integrity-test", "floating-point-vs-numeric-money", "test-severity-warn-vs-error"],
    promptRule: "Cover keys with generic tests and every material business invariant with a singular test returning violating rows.",
    promptAvoid: "Relying on generic column tests alone for financial models.",
    demoConfig: {
      archetype: "eval-rubric-grader",
      caption: "Human = the finance reviewer's verdict on the data; judge = what a generic-tests-only suite reports. Generic tests pass rows that break business rules.",
      cases: [
        {
          id: "fct-invoices",
          prompt: "Is fct_invoices correct for invoice I-104?",
          outputExcerpt: "I-104 | gross 120.00 | discount 30.00 | net 130.00",
          rubricChecks: [
            { criterion: "invoice_id unique and not null", humanPass: true, judgePass: true },
            { criterion: "net_amount not null", humanPass: true, judgePass: true },
            { criterion: "net = gross − discount (singular)", humanPass: false, judgePass: true, failureMode: "Generic tests cannot express cross-column arithmetic" },
            { criterion: "net ≤ gross (singular)", humanPass: false, judgePass: true, failureMode: "Discount added instead of subtracted" }
          ]
        },
        {
          id: "fct-ledger",
          prompt: "Does journal J-88 balance?",
          outputExcerpt: "J-88 lines: +250.00, −249.60  (sum 0.40)",
          rubricChecks: [
            { criterion: "line_id unique and not null", humanPass: true, judgePass: true },
            { criterion: "account_id exists in dim_account", humanPass: true, judgePass: true },
            { criterion: "Each journal nets to 0 (singular, GROUP BY journal_id)", humanPass: false, judgePass: true, failureMode: "Row-level tests never see the journal total" }
          ]
        },
        {
          id: "dim-subscriptions",
          prompt: "Is subscription S-7 valid?",
          outputExcerpt: "S-7 | status cancelled | started_at 2026-05-10 | cancelled_at 2026-03-01",
          rubricChecks: [
            { criterion: "status in accepted values", humanPass: true, judgePass: true },
            { criterion: "cancelled_at ≥ started_at (singular)", humanPass: false, judgePass: true, failureMode: "Timeline invariant not covered" }
          ]
        }
      ],
      strictModeToggleLabel: "Binary per-rule verdicts (vs. one suite score)"
    }
  },
  {
    slug: "test-severity-warn-vs-error",
    term: "Test Severity Stratification (Warn vs. Error)",
    aka: ["test severity", "warn_if error_if", "alert fatigue dbt tests", "warn vs error tests"],
    domain: "analytics-engineering",
    short: "Reserve error for grain, key and contract breaks; warn on soft anomalies, with warn_if/error_if thresholds per test.",
    definition: "dbt tests can fail with severity error, which stops downstream models in a build, or warn, which reports without blocking. Making every test an error halts pipelines over harmless anomalies and trains people to ignore or delete tests, while making everything a warning lets duplicated keys and broken grains flow into dashboards. Stratifying severity by consequence, with warn_if and error_if thresholds on failure counts, keeps blocking reserved for data that would produce wrong numbers.",
    voiceLineage: {
      primaryVoice: "Tristan Handy / dbt Labs · Analytics Engineering",
      voiceId: "tristan-handy-dbt",
      traditionNote: "Analytics engineering borrows incident-management practice for data tests, routing each failure by impact so that alerts stay rare enough to be acted on."
    },
    typicalValues: [
      "Error: primary-key uniqueness, not_null keys, contracts, ledger balance, referential integrity on financial joins",
      "Warn: volume swings, accepted_values on free-text-ish fields, freshness near SLA",
      "Thresholds: `warn_if: '>0'`, `error_if: '>100'` for tests where a few failures are tolerable"
    ],
    implementationNotes: [
      "Classify each test by what breaks if it fails: wrong numbers (error) or worth a look (warn).",
      "Set folder-level severity defaults in dbt_project.yml and override per test.",
      "Route warnings to an owner channel with a weekly review; route errors to on-call.",
      "Track warn counts over time; a warning that never resolves should become an error or be removed."
    ],
    antiPatterns: [
      "Every test set to error, so a single unexpected status value halts all marts overnight.",
      "Every test set to warn, so a duplicated primary key reaches the revenue dashboard.",
      "Silencing a noisy test by deleting it instead of tuning its threshold or severity.",
      "Sending all warnings to a channel nobody reads."
    ],
    triggerPhrases: [
      "too many test failures",
      "tests block the pipeline",
      "warn or error severity",
      "alert fatigue data tests",
      "dbt test severity",
      "error_if threshold"
    ],
    companionTerms: ["unique-not-null-tests", "circuit-breaker-data-pipeline"],
    relatedTerms: ["singular-vs-generic-data-tests", "data-observability-five-pillars", "volume-anomaly-detection", "freshness-sla"],
    promptRule: "Set test severity by consequence: error for grain, key and contract breaks, warn with thresholds for soft anomalies.",
    promptAvoid: "Uniform severity across all tests.",
    demoConfig: {
      archetype: "architecture-tradeoff-dial",
      caption: "Choose the project's situation to see the severity policy that fits. Scores are relative heuristics.",
      axes: ["Bad data blocked", "Low alert fatigue", "Pipeline availability", "Signal clarity"],
      options: [
        { id: "all-error", label: "Everything severity: error", scores: [95, 15, 25, 40], bestFor: "Small, critical finance models with few, precise tests", avoidWhen: "Hundreds of tests include soft anomaly checks" },
        { id: "all-warn", label: "Everything severity: warn", scores: [10, 60, 95, 20], bestFor: "Prototypes where nothing downstream is relied on yet", avoidWhen: "Any dashboard or decision depends on the models" },
        { id: "stratified", label: "Stratified with warn_if / error_if", scores: [85, 80, 80, 90], bestFor: "Mature DAGs serving dashboards, finance and AI agents", avoidWhen: "Nobody owns the warning queue" }
      ],
      presets: [
        { id: "mature", label: "600 tests, on-call ignores alerts", recommendedOptionId: "stratified", rationale: "Blocking only on grain and contract failures restores trust; thresholds quiet the noise." },
        { id: "close", label: "Month-end financial close models", recommendedOptionId: "all-error", rationale: "A handful of precise tests guard reported numbers, and halting is cheaper than restating." },
        { id: "prototype", label: "Two-week prototype with no consumers", recommendedOptionId: "all-warn", rationale: "Visibility without blocking is enough until someone depends on the output." }
      ]
    }
  },
  {
    slug: "reconciliation-control-total",
    term: "Source-to-Mart Control Total Reconciliation",
    aka: ["control totals", "source to target reconciliation", "row count reconciliation", "revenue tie-out"],
    domain: "analytics-engineering",
    short: "Compare row counts and sums per day between the raw source and the final mart, within tolerance, to catch dropped rows.",
    definition: "A control-total reconciliation recomputes simple aggregates, such as row counts and the sum of amounts, from the immutable source and from the final mart, then compares them per period within a tolerance. It catches rows lost to inner joins, filters, type casts or dedup bugs that no column-level test notices. Comparing per day or per batch matters, because a grand-total check can pass while one day is badly off.",
    voiceLineage: {
      primaryVoice: "Tristan Handy / dbt Labs · Analytics Engineering",
      voiceId: "tristan-handy-dbt",
      traditionNote: "Analytics engineering inherits the accountant's tie-out discipline, treating agreement with the system of record as the final test of a transformation pipeline."
    },
    typicalValues: [
      "Financial marts: 0 tolerance on row counts and cents; event marts: a documented tolerance such as 0.1%",
      "Compare per day or per load batch, never only the grand total",
      "Reconcile against the raw landing layer, not a staging model that shares the same bug"
    ],
    implementationNotes: [
      "Build a reconciliation model that aggregates source and mart by the same period key and computes differences.",
      "Wrap it in a singular test that fails when any period exceeds tolerance.",
      "Explain known differences (excluded test orders, FX rounding) with explicit adjustment rows, not wider tolerances.",
      "Run it after every build and keep results for trend analysis."
    ],
    antiPatterns: [
      "Checking only the all-time total, so a 1.2% loss on one day passes a 0.5% tolerance.",
      "Reconciling the mart to staging, which already contains the dropped rows' bug.",
      "Widening tolerance every time the check fails instead of finding the cause.",
      "Inner joining to a currency dimension and silently dropping unmapped currencies."
    ],
    triggerPhrases: [
      "numbers don't match source",
      "revenue doesn't tie to finance",
      "missing rows in mart",
      "reconcile source and target",
      "control total check",
      "row count mismatch"
    ],
    companionTerms: ["singular-vs-generic-data-tests", "golden-queries"],
    relatedTerms: ["late-arriving-incremental-drift", "floating-point-vs-numeric-money", "union-vs-union-all", "silent-data-corruption"],
    promptRule: "Reconcile row counts and sums per period between the raw source and the mart within a stated tolerance, as a failing test.",
    promptAvoid: "Grand-total-only checks or reconciling against staging.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "12 payments in an unmapped currency were dropped by an inner join on Dec 17. The daily check catches it; the grand total stays inside a 0.5% tolerance.",
      leftTable: {
        name: "raw_payments (daily control totals)",
        columns: ["day", "rows", "amount"],
        rows: [["2026-12-16", 1200, 48000], ["2026-12-17", 1150, 46500], ["2026-12-18", 1320, 52800]]
      },
      rightTable: {
        name: "fct_revenue (daily control totals)",
        columns: ["day", "rows", "amount"],
        rows: [["2026-12-16", 1200, 48000], ["2026-12-17", 1138, 45960], ["2026-12-18", 1320, 52800]]
      },
      modes: [
        {
          id: "grand-total",
          label: "Grand total only (0.5% tolerance)",
          sqlSnippet: "SELECT SUM(s.amount) AS src, SUM(m.amount) AS mart,\n       SUM(m.amount) / SUM(s.amount) - 1 AS diff_pct\nFROM src_totals s JOIN mart_totals m USING (day);",
          outputColumns: ["src", "mart", "diff_pct"],
          outputRows: [[147300, 146760, "−0.37%"]],
          status: "warn",
          metricReadout: { label: "Check result", value: "PASS", delta: "Daily breach hidden" }
        },
        {
          id: "daily",
          label: "Per-day rows and sums",
          sqlSnippet: "SELECT day, s.rows AS src_rows, m.rows AS mart_rows,\n       m.amount / s.amount - 1 AS diff_pct\nFROM src_totals s JOIN mart_totals m USING (day)\nWHERE ABS(m.amount / s.amount - 1) > 0.005 OR s.rows <> m.rows;",
          outputColumns: ["day", "src_rows", "mart_rows", "diff_pct"],
          outputRows: [["2026-12-17", 1150, 1138, "−1.16%"]],
          status: "error",
          metricReadout: { label: "Check result", value: "FAIL", delta: "12 rows / $540 missing" },
          highlightRows: [0]
        },
        {
          id: "fixed",
          label: "After LEFT JOIN + unmapped-currency bucket",
          sqlSnippet: "-- same per-day check after fixing the join\nSELECT day, s.rows, m.rows, m.amount / s.amount - 1 AS diff_pct FROM …;",
          outputColumns: ["day", "src_rows", "mart_rows", "diff_pct"],
          outputRows: [["2026-12-16", 1200, 1200, "0.00%"], ["2026-12-17", 1150, 1150, "0.00%"], ["2026-12-18", 1320, 1320, "0.00%"]],
          status: "ok",
          metricReadout: { label: "Check result", value: "PASS", delta: "Ties out every day" }
        }
      ]
    }
  },
  {
    slug: "row-hash-regression-diff",
    term: "Row-Level Hash Regression Diff",
    aka: ["row hash diff", "refactor regression test", "compare main vs pr rows", "primary key hash comparison"],
    domain: "analytics-engineering",
    short: "Hash every row by primary key on main and the PR build and compare; aggregates can match while individual rows change.",
    definition: "A row-hash regression diff joins the production and PR versions of a model on primary key and compares a hash of all (or selected) columns, reporting rows added, removed and changed. It catches refactors that move values between rows or categories while leaving counts and sums identical, which aggregate checks miss. Hashes need explicit NULL markers and a fixed column order and type casting, so cosmetic changes do not register as differences and real ones are never hidden.",
    voiceLineage: {
      primaryVoice: "Tristan Handy / dbt Labs · Analytics Engineering",
      voiceId: "tristan-handy-dbt",
      traditionNote: "Analytics engineering adapts regression testing from software, treating the previous production output as the expected result whenever a change claims to be a pure refactor."
    },
    typicalValues: [
      "Pure refactor: expected diff is 0 added, 0 removed, 0 changed rows",
      "Hash input: CONCAT_WS('|', COALESCE(CAST(col AS VARCHAR), '<null>') …) in a fixed column order",
      "Large tables: compare per-partition hashes first, then drill into mismatched partitions"
    ],
    implementationNotes: [
      "Build the PR version in a CI schema (clone or defer upstream), then diff against production on the primary key.",
      "Use audit_helper.compare_relations / compare_column_values or a data-diff tool.",
      "Exclude intentionally changing columns (loaded_at) and report them separately.",
      "Post the diff summary to the PR so reviewers see changed rows before merge."
    ],
    antiPatterns: [
      "Accepting a refactor because COUNT(*) and SUM(ltv) match production.",
      "Hashing concatenated columns without NULL markers, so NULL and empty string hash the same.",
      "Diffing without a primary key, which cannot tell changed rows from added and removed ones.",
      "Diffing against a stale production build and chasing differences caused by new data."
    ],
    triggerPhrases: [
      "refactor changed numbers",
      "compare pr output to prod",
      "regression test sql model",
      "row level diff",
      "hash compare tables",
      "verify refactor no changes"
    ],
    companionTerms: ["data-diff-pr-validation", "dbt-clone-zero-copy-ci"],
    relatedTerms: ["slim-ci-state-defer", "surrogate-key-hashing", "null-safe-equality-is-distinct", "distinct-on-vs-row-number"],
    promptRule: "Prove refactors with a primary-key row-hash diff against production (0 added, removed or changed), not only aggregates.",
    promptAvoid: "Aggregate-only checks or NULL-blind row hashes.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "A refactor moved a segment boundary. Counts and total LTV still match production; the row-hash diff shows C-2 changed from mid to smb.",
      leftTable: {
        name: "prod.dim_customers",
        columns: ["customer_id", "segment", "ltv", "row_hash"],
        rows: [["C-1", "smb", 1200, "4f1a…"], ["C-2", "mid", 5400, "9c07…"], ["C-3", "ent", 22000, "e2b8…"]]
      },
      rightTable: {
        name: "ci_pr_481.dim_customers",
        columns: ["customer_id", "segment", "ltv", "row_hash"],
        rows: [["C-1", "smb", 1200, "4f1a…"], ["C-2", "smb", 5400, "71d3…"], ["C-3", "ent", 22000, "e2b8…"]]
      },
      modes: [
        {
          id: "aggregates",
          label: "Aggregate check",
          sqlSnippet: "SELECT COUNT(*), SUM(ltv) FROM prod.dim_customers\nUNION ALL\nSELECT COUNT(*), SUM(ltv) FROM ci_pr_481.dim_customers;",
          outputColumns: ["relation", "rows", "sum_ltv"],
          outputRows: [["prod", 3, 28600], ["pr", 3, 28600]],
          status: "warn",
          metricReadout: { label: "Verdict", value: "Looks identical", delta: "False confidence" }
        },
        {
          id: "hash-diff",
          label: "Row-hash diff on customer_id",
          sqlSnippet: "SELECT COALESCE(p.customer_id, c.customer_id) AS customer_id,\n  CASE WHEN p.customer_id IS NULL THEN 'added' WHEN c.customer_id IS NULL THEN 'removed'\n       WHEN p.row_hash <> c.row_hash THEN 'changed' END AS diff\nFROM prod.dim_customers p FULL OUTER JOIN ci_pr_481.dim_customers c USING (customer_id)\nWHERE p.row_hash IS DISTINCT FROM c.row_hash;",
          outputColumns: ["customer_id", "diff", "column", "prod", "pr"],
          outputRows: [["C-2", "changed", "segment", "mid", "smb"]],
          status: "error",
          metricReadout: { label: "Rows changed", value: "1 of 3", delta: "Not a pure refactor" },
          highlightRows: [0]
        },
        {
          id: "fixed",
          label: "After restoring the boundary",
          sqlSnippet: "-- re-run the same diff after the fix",
          outputColumns: ["added", "removed", "changed"],
          outputRows: [[0, 0, 0]],
          status: "ok",
          metricReadout: { label: "Rows changed", value: "0 of 3", delta: "Refactor proven equivalent" }
        }
      ]
    }
  },
  {
    slug: "macro-determinism-side-effects",
    term: "Compile-Time vs. Run-Time Macro Purity",
    aka: ["if execute guard", "run_query at parse", "dbt macro side effects", "introspective macro"],
    domain: "analytics-engineering",
    short: "Guard warehouse-querying macros with {% if execute %}; parse time has no results, and compiled SQL must be deterministic.",
    definition: "dbt renders Jinja in two passes: parsing, where execute is false and run_query returns nothing, and compile or run, where execute is true and macros can query the warehouse. A macro that calls run_query without an `{% if execute %}` guard breaks dbt parse or adds warehouse queries to every parse, and macros whose output depends on live data, such as pivots over current distinct values, change compiled SQL and a model's columns without any code change. Keeping introspection guarded, cached and explicit keeps builds reproducible and CI meaningful.",
    voiceLineage: {
      primaryVoice: "Tristan Handy / dbt Labs · Analytics Engineering",
      voiceId: "tristan-handy-dbt",
      traditionNote: "Analytics engineering applies the software principle that builds should be deterministic functions of code and declared inputs, so templating must not quietly depend on warehouse state."
    },
    typicalValues: [
      "`{% if execute %} {% set rows = run_query(sql) %} {% endif %}` around every introspective call",
      "Prefer explicit value lists (or a seed) over dbt_utils.get_column_values for columns that define schema",
      "Zero warehouse queries during `dbt parse`"
    ],
    implementationNotes: [
      "Guard every run_query, get_column_values or statement call with `{% if execute %}` and a safe default.",
      "Pin dynamic pivot values in a seed or vars so new source values require a reviewed change.",
      "Avoid run_started_at or random values in compiled SQL where reproducibility matters; pass dates as vars.",
      "Check parse time and query logs after adding a macro; parse should stay fast and offline."
    ],
    antiPatterns: [
      "Calling `run_query(…).columns[0].values()` at the top of a model with no execute guard.",
      "Pivoting on get_column_values over live data, so a new payment method silently adds a column.",
      "Running DDL or inserts from a macro called during compile.",
      "Hiding environment-specific logic in macros so dev and prod compile different SQL."
    ],
    triggerPhrases: [
      "dbt parse fails on macro",
      "none has no attribute columns",
      "if execute jinja",
      "run_query in model",
      "dynamic pivot columns dbt",
      "macro queries warehouse on parse"
    ],
    companionTerms: ["dry-macros-jinja-hygiene", "dbt-dag-ref-lineage"],
    relatedTerms: ["slim-ci-state-defer", "sql-unit-testing", "select-star-schema-drift", "model-contracts-enforced"],
    promptRule: "Guard warehouse introspection in macros with {% if execute %} and keep compiled SQL a deterministic function of code and declared inputs.",
    promptAvoid: "Unguarded run_query calls or schema that changes with live data.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "A model pivots revenue by payment method using a macro that queries distinct values. Compare guarded, unguarded and data-dependent versions across dbt's phases.",
      nodes: [
        { id: "code", label: "Model + macro code", layer: "project" },
        { id: "parse", label: "dbt parse (execute = false)", layer: "parse", defaultLatencyMs: 4000 },
        { id: "introspect", label: "run_query: distinct payment methods", layer: "warehouse", defaultLatencyMs: 900 },
        { id: "compile", label: "Compile SQL (execute = true)", layer: "compile", defaultLatencyMs: 300 },
        { id: "model", label: "fct_revenue_by_method", layer: "marts", defaultLatencyMs: 700 }
      ],
      edges: [
        { from: "code", to: "parse" },
        { from: "parse", to: "compile" },
        { from: "introspect", to: "compile" },
        { from: "compile", to: "model" }
      ],
      scenarios: [
        {
          id: "guarded",
          label: "{% if execute %} guard + pinned values",
          nodeStates: { code: "healthy", parse: "healthy", introspect: "skipped", compile: "healthy", model: "healthy" },
          summaryMetric: { label: "Warehouse queries at parse", value: "0" },
          explanation: "Payment methods come from a reviewed seed, and any introspection only runs when execute is true."
        },
        {
          id: "unguarded",
          label: "run_query without guard",
          nodeStates: { code: "healthy", parse: "failed", introspect: "skipped", compile: "skipped", model: "skipped" },
          summaryMetric: { label: "dbt parse", value: "Fails: run_query returned None" },
          explanation: "At parse time run_query returns nothing, so indexing into its result raises and nothing in the project builds."
        },
        {
          id: "data-dependent",
          label: "Guarded, but pivots on live values",
          nodeStates: { code: "healthy", parse: "healthy", introspect: "healthy", compile: "degraded", model: "degraded" },
          summaryMetric: { label: "Schema changes without a commit", value: "+1 column (new method 'bnpl')" },
          explanation: "A new payment method in source data changes the compiled SQL and the model's columns, breaking contracts and CI comparisons."
        }
      ]
    }
  },
  {
    slug: "model-access-private-protected-public",
    term: "Model Access Modifiers (Private / Protected / Public)",
    aka: ["model access", "access: private", "dbt groups", "public model interface"],
    domain: "analytics-engineering",
    short: "access: private/protected/public limits who can ref a model, so internal intermediates stay free to refactor.",
    definition: "dbt model access settings declare who may ref a model: private models only from their own group, protected models (the default) from anywhere in the same project or package, and public models from other projects as well. dbt enforces this at parse time, so a ref that crosses the boundary fails before anything runs. Marking intermediates private and only contracted marts public keeps downstream teams and AI agents from depending on internals the owning team needs to change.",
    voiceLineage: {
      primaryVoice: "Tristan Handy / dbt Labs · Analytics Engineering",
      voiceId: "tristan-handy-dbt",
      traditionNote: "Analytics engineering carries software encapsulation into data projects, separating a team's published interface from implementation details others must not build on."
    },
    typicalValues: [
      "Staging and intermediate models: private within their owning group",
      "Marts consumed by other projects: public, with an enforced contract and versions",
      "Default access is protected; set it explicitly per folder in dbt_project.yml"
    ],
    implementationNotes: [
      "Define groups with owners and assign every model to one.",
      "Set access: private on intermediates and access: public only on contracted marts.",
      "Pair public access with model contracts and versioning so the interface is explicit.",
      "Expose only public models to AI agents and semantic layers as building blocks."
    ],
    antiPatterns: [
      "Leaving everything protected so other teams ref int_ models and block refactors.",
      "Making a model public without an enforced contract.",
      "Pointing an AI analyst at intermediate models because they had the columns it wanted.",
      "Duplicating a private model in another group instead of requesting a public interface."
    ],
    triggerPhrases: [
      "other team depends on our intermediate model",
      "dbt model access",
      "private vs public model",
      "prevent refs to internal models",
      "dbt groups",
      "can't refactor because downstream uses it"
    ],
    companionTerms: ["dbt-mesh-public-models", "model-contracts-enforced"],
    relatedTerms: ["model-versioning-deprecation-window", "staging-intermediate-marts", "data-stewardship-ownership", "least-privilege-data-access"],
    promptRule: "Mark intermediates private to their group and expose only contracted marts as public.",
    promptAvoid: "Downstream refs to private or protected internals across groups or projects.",
    demoConfig: {
      archetype: "schema-contract-validator",
      caption: "The finance group's models and their access levels; each change below is checked at parse time.",
      baselineSchema: [
        { field: "fct_revenue", type: "access: public", required: true, constraint: "group: finance, contract enforced" },
        { field: "int_revenue_adjusted", type: "access: protected", required: true, constraint: "same project or package only" },
        { field: "int_fx_rates_daily", type: "access: private", required: true, constraint: "group: finance only" }
      ],
      mutations: [
        { id: "private-ref", label: "Marketing model refs int_fx_rates_daily", diffSummary: "ref('int_fx_rates_daily') from group: marketing", severity: "breaking", failingChecks: ["dbt parse: private model referenced from outside its group"], downstreamImpact: "Blocked at parse; marketing must use fct_revenue or request a public FX model." },
        { id: "protected-ref", label: "Another project refs int_revenue_adjusted", diffSummary: "cross-project ref to a protected model", severity: "breaking", failingChecks: ["cross-project ref allowed only to public models"], downstreamImpact: "Blocked; protected models are not part of the project's published interface." },
        { id: "public-ref", label: "Another project refs fct_revenue", diffSummary: "ref('finance', 'fct_revenue')", severity: "compatible", failingChecks: [], downstreamImpact: "Allowed; the contract guarantees the columns and types the consumer relies on." },
        { id: "refactor", label: "Finance renames columns in int_fx_rates_daily", diffSummary: "rate → fx_rate", severity: "compatible", failingChecks: [], downstreamImpact: "Safe: no model outside the finance group can depend on it." }
      ]
    }
  },
  {
    slug: "model-versioning-deprecation-window",
    term: "Model Versioning & Deprecation Window",
    aka: ["model versions", "deprecation_date", "latest_version", "breaking change migration"],
    domain: "analytics-engineering",
    short: "Ship breaking schema changes as v2 alongside v1 with a deprecation_date, so consumers migrate before v1 is removed.",
    definition: "dbt model versions let a team publish a breaking change as a new version, such as fct_orders v2 with a renamed column, while v1 keeps building for existing consumers. A latest_version setting decides what an unpinned ref resolves to, and a deprecation_date on v1 makes dbt warn downstream projects that still reference it. Removing v1 only after its references reach zero turns an overnight breakage into a scheduled migration.",
    voiceLineage: {
      primaryVoice: "Tristan Handy / dbt Labs · Analytics Engineering",
      voiceId: "tristan-handy-dbt",
      traditionNote: "Analytics engineering borrows API versioning and deprecation policies from software, so published data models can evolve without breaking the teams that rely on them."
    },
    typicalValues: [
      "Deprecation window: 30–90 days for internal consumers, longer for external or regulated ones",
      "Version only public, contracted models; private models can change in place",
      "Pin consumers explicitly: `ref('fct_orders', v=1)` during migration"
    ],
    implementationNotes: [
      "Declare versions and latest_version in the model YAML; define v2 as a separate SQL file or with column include/exclude.",
      "Set deprecation_date on the old version and announce the window to owners of every ref and exposure.",
      "Track remaining references to v1 from manifests and exposures; remove v1 when they reach zero.",
      "Keep both versions under contract so each has a stable, tested interface."
    ],
    antiPatterns: [
      "Renaming a column in a public model in place and breaking two downstream projects overnight.",
      "Publishing v2 without a deprecation_date, so v1 lives forever.",
      "Deleting v1 on its deprecation date while a dashboard still depends on it.",
      "Versioning internal models that nobody outside the team can reference."
    ],
    triggerPhrases: [
      "rename column without breaking downstream",
      "model versions dbt",
      "deprecate old model",
      "breaking change in mart",
      "migrate consumers to new model",
      "deprecation_date"
    ],
    companionTerms: ["model-contracts-enforced", "dbt-mesh-public-models"],
    relatedTerms: ["model-access-private-protected-public", "breaking-vs-non-breaking-change", "semantic-versioning-datasets", "exposure-downstream-tracking"],
    promptRule: "Release breaking changes to public models as a new version with a deprecation_date; remove the old version only when its references reach zero.",
    promptAvoid: "In-place breaking changes or removing versions with live consumers.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "fct_orders v2 renames order_total to gross_amount. Compare an in-place change with a versioned release and its deprecation window.",
      nodes: [
        { id: "v1", label: "fct_orders v1", layer: "public model" },
        { id: "v2", label: "fct_orders v2 (latest)", layer: "public model" },
        { id: "finance", label: "Finance dashboard (ref v1)", layer: "consumer" },
        { id: "ml", label: "Churn features (pinned v1)", layer: "consumer" },
        { id: "app", label: "New pricing app (ref latest)", layer: "consumer" }
      ],
      edges: [
        { from: "v1", to: "finance" },
        { from: "v1", to: "ml" },
        { from: "v2", to: "app" }
      ],
      scenarios: [
        {
          id: "in-place",
          label: "Breaking change in place",
          nodeStates: { v1: "failed", v2: "skipped", finance: "failed", ml: "failed", app: "healthy" },
          summaryMetric: { label: "Consumers broken overnight", value: "2" },
          explanation: "Renaming the column in the only version breaks every query that selects order_total."
        },
        {
          id: "versioned",
          label: "v2 released, v1 deprecated",
          nodeStates: { v1: "degraded", v2: "healthy", finance: "degraded", ml: "degraded", app: "healthy" },
          summaryMetric: { label: "Consumers on v1 (warned)", value: "2, deadline in 60 days" },
          explanation: "v1 keeps building with a deprecation_date, so its consumers get warnings while they migrate."
        },
        {
          id: "early-removal",
          label: "v1 removed with a consumer left",
          nodeStates: { v1: "skipped", v2: "healthy", finance: "healthy", ml: "failed", app: "healthy" },
          summaryMetric: { label: "Consumers broken", value: "1 (pinned churn features)" },
          explanation: "Finance migrated, but the pinned ML features still referenced v1 when it was dropped."
        },
        {
          id: "clean",
          label: "Window closed, all migrated",
          nodeStates: { v1: "skipped", v2: "healthy", finance: "healthy", ml: "healthy", app: "healthy" },
          summaryMetric: { label: "References to v1", value: "0, safe to remove" },
          explanation: "Every consumer now refs v2, so removing v1 breaks nothing."
        }
      ]
    }
  },
  {
    slug: "sql-linter-formatting-contract",
    term: "Deterministic SQL Linting (SQLFluff) Rules",
    aka: ["sqlfluff", "sql linter", "sql style guide ci", "lint agent-generated sql"],
    domain: "analytics-engineering",
    short: "A CI-enforced SQLFluff config catches ambiguous SQL (bare UNION, unqualified columns, SELECT *) and keeps diffs clean.",
    definition: "A SQL linter such as SQLFluff parses each model in its dialect, with the dbt templater resolving Jinja first, and checks it against configured rules for layout, naming and ambiguity. Layout rules make formatting deterministic, so agent- and human-written PRs differ only in logic, while ambiguity rules flag constructs that change meaning, such as a UNION without ALL or DISTINCT, unqualified columns in multi-table queries and wildcard selects. Running the linter as a required CI check turns the style guide into an enforced contract.",
    voiceLineage: {
      primaryVoice: "Tristan Handy / dbt Labs · Analytics Engineering",
      voiceId: "tristan-handy-dbt",
      traditionNote: "Analytics engineering treats SQL as production code, adopting software linters and formatters so review time goes to logic rather than style."
    },
    typicalValues: [
      "Block on ambiguity rules: AM02 (UNION without ALL/DISTINCT), AM04 (wildcard column count), RF02 (unqualified references in joins)",
      "Auto-fix layout and capitalization rules with `sqlfluff fix` in pre-commit",
      "One shared .sqlfluff config with dialect and templater set; lint only changed files in CI"
    ],
    implementationNotes: [
      "Commit a .sqlfluff config with dialect, templater = dbt and the chosen rule set.",
      "Run `sqlfluff lint` on changed models as a required CI check; run `sqlfluff fix` in pre-commit.",
      "Start with ambiguity and reference rules as errors, layout rules as auto-fix only.",
      "Give AI coding agents the same config so their output passes before review."
    ],
    antiPatterns: [
      "Letting every contributor and agent format SQL differently, burying logic changes in whitespace diffs.",
      "Enabling every rule at once on a legacy project and disabling the linter after a week of noise.",
      "Allowing unqualified column names in joins, which can bind to the wrong table when a column is added upstream.",
      "Linting raw Jinja without the dbt templater and getting false failures."
    ],
    triggerPhrases: [
      "sql style guide",
      "sqlfluff",
      "lint sql in ci",
      "format dbt models",
      "noisy sql diffs",
      "ambiguous column reference"
    ],
    companionTerms: ["slim-ci-state-defer", "select-star-schema-drift"],
    relatedTerms: ["union-vs-union-all", "order-by-inside-subquery-waste", "dry-macros-jinja-hygiene", "sql-unit-testing"],
    promptRule: "Enforce a shared SQLFluff config in CI: ambiguity and reference rules block merges, layout rules auto-fix.",
    promptAvoid: "Unlinted agent SQL or rule sets so noisy the linter gets disabled.",
    demoConfig: {
      archetype: "schema-contract-validator",
      caption: "The project's lint contract, and how each agent-generated PR change fares against it.",
      baselineSchema: [
        { field: "AM02 ambiguous.union", type: "error", required: true, constraint: "UNION must state ALL or DISTINCT" },
        { field: "AM04 ambiguous.column_count", type: "error", required: true, constraint: "No wildcard selects in final queries" },
        { field: "RF02 references.qualification", type: "error", required: true, constraint: "Qualify columns when more than one table is referenced" },
        { field: "CP01 capitalisation.keywords", type: "auto-fix", required: false, constraint: "Consistent keyword case" },
        { field: "LT01 layout.spacing", type: "auto-fix", required: false, constraint: "Deterministic spacing" }
      ],
      mutations: [
        { id: "bare-union", label: "PR stacks two sources with UNION", diffSummary: "SELECT … UNION SELECT …", severity: "breaking", failingChecks: ["AM02 ambiguous.union"], downstreamImpact: "Blocked: the author must state whether deduplication is intended." },
        { id: "unqualified", label: "PR joins customers and orders with bare status", diffSummary: "SELECT status FROM orders o JOIN customers c …", severity: "breaking", failingChecks: ["RF02 references.qualification"], downstreamImpact: "Blocked: if customers gains a status column, the query becomes ambiguous or binds to the wrong table." },
        { id: "style-only", label: "PR uses lowercase keywords and odd spacing", diffSummary: "select   a,b from x", severity: "warning", failingChecks: ["CP01", "LT01"], downstreamImpact: "Auto-fixed by sqlfluff fix in pre-commit; no reviewer time spent." },
        { id: "clean", label: "PR after sqlfluff fix", diffSummary: "Lint clean", severity: "compatible", failingChecks: [], downstreamImpact: "Review focuses on logic only." }
      ]
    }
  }
];
