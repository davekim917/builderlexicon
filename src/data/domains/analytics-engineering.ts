import type { LexiconTerm } from '../types';

/** Analytics Engineering (5 of 32 — Batch 1 migrates the v1 terms; new terms land in later batches). */
export const ANALYTICS_ENGINEERING_TERMS: LexiconTerm[] = [
  {
    slug: "fanout-join",
    term: "Fanout Join",
    aka: [
      "chasm trap",
      "join fanout",
      "row explosion",
      "join multiplication",
      "many-to-many inflation"
    ],
    domain: "analytics-engineering",
    short: "A one-to-many join multiplies parent rows and silently inflates SUM() and COUNT().",
    definition: "A fanout join (or chasm trap) happens when a one-to-many join multiplies rows on the \"one\" side, silently inflating SUM() and COUNT() metrics. The query still runs and the numbers look plausible, which is why it survives code review and ships.",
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
  }
];
