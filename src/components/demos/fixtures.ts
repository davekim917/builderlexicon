/**
 * Canonical sample DemoConfig per archetype: the 14 concrete examples from spec §3, extracted
 * verbatim by scripts/extract-fixtures.mjs. Smoke tests mount every archetype with these.
 */
import type { DemoArchetypeId, DemoConfigFor } from '../../data/types';

export const ARCHETYPE_FIXTURES: { [A in DemoArchetypeId]: { exampleSlug: string; config: DemoConfigFor<A> } } = {
  "sql-table-diff": {
    exampleSlug: "fanout-join",
    config: {
      "archetype": "sql-table-diff",
      "caption": "Joining orders directly to line_items multiplies order_total once per item; pre-aggregating line_items preserves grain.",
      "leftTable": {
        "name": "orders",
        "columns": [
          "order_id",
          "order_total"
        ],
        "rows": [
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
      "rightTable": {
        "name": "line_items",
        "columns": [
          "order_id",
          "sku"
        ],
        "rows": [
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
      "modes": [
        {
          "id": "naive-join",
          "label": "Naive LEFT JOIN (Bug)",
          "sqlSnippet": "SELECT SUM(o.order_total) FROM orders o LEFT JOIN line_items l USING (order_id);",
          "outputColumns": [
            "order_id",
            "sku",
            "order_total"
          ],
          "outputRows": [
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
          "status": "error",
          "metricReadout": {
            "label": "Reported Revenue",
            "value": "$360",
            "delta": "+125% fanout error"
          },
          "highlightRows": [
            0,
            1,
            2
          ]
        },
        {
          "id": "pre-agg",
          "label": "Pre-Aggregate CTE (Fixed)",
          "sqlSnippet": "WITH items AS (SELECT order_id, COUNT(*) AS item_cnt FROM line_items GROUP BY 1) SELECT SUM(o.order_total) FROM orders o LEFT JOIN items USING (order_id);",
          "outputColumns": [
            "order_id",
            "item_cnt",
            "order_total"
          ],
          "outputRows": [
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
          "status": "ok",
          "metricReadout": {
            "label": "Reported Revenue",
            "value": "$160",
            "delta": "Exact grain preserved"
          }
        }
      ]
    },
  },
  "dag-pipeline-flow": {
    exampleSlug: "backfill",
    config: {
      "archetype": "dag-pipeline-flow",
      "caption": "Replaying historical partitions safely requires idempotent partition overwrites so downstream marts never double-count.",
      "nodes": [
        {
          "id": "raw",
          "label": "raw_events",
          "layer": "Source"
        },
        {
          "id": "stg",
          "label": "stg_events",
          "layer": "Staging"
        },
        {
          "id": "fct",
          "label": "fct_orders",
          "layer": "Mart"
        },
        {
          "id": "bi",
          "label": "exec_metrics",
          "layer": "Serving"
        }
      ],
      "edges": [
        {
          "from": "raw",
          "to": "stg"
        },
        {
          "from": "stg",
          "to": "fct"
        },
        {
          "from": "fct",
          "to": "bi"
        }
      ],
      "scenarios": [
        {
          "id": "append-bug",
          "label": "Append Backfill (Duplicates)",
          "nodeStates": {
            "raw": "healthy",
            "stg": "replaying",
            "fct": "failed",
            "bi": "degraded"
          },
          "summaryMetric": {
            "label": "Duplicate Rows",
            "value": "+14,200"
          },
          "explanation": "Re-running without partition replace appends duplicate rows into fct_orders."
        },
        {
          "id": "partition-replace",
          "label": "Idempotent Partition Replace",
          "nodeStates": {
            "raw": "healthy",
            "stg": "replaying",
            "fct": "healthy",
            "bi": "healthy"
          },
          "summaryMetric": {
            "label": "Duplicate Rows",
            "value": "0"
          },
          "explanation": "Atomic delete+insert on the target date window yields identical totals on replay."
        }
      ]
    },
  },
  "curve-slider-sim": {
    exampleSlug: "adstock-diminishing-returns",
    config: {
      "archetype": "curve-slider-sim",
      "caption": "Higher carryover stretches spend impact across weeks while lower Hill half-saturation causes marginal ROAS to flatten earlier.",
      "xLabel": "Weekly Spend ($k)",
      "yLabel": "Incremental Revenue ($k)",
      "xRange": [
        0,
        200
      ],
      "yRange": [
        0,
        400
      ],
      "formulaId": "adstock-hill",
      "sliders": [
        {
          "id": "decay",
          "label": "Adstock Decay (theta)",
          "min": 0,
          "max": 0.9,
          "step": 0.05,
          "defaultValue": 0.5
        },
        {
          "id": "halfSat",
          "label": "Half-Saturation ($k)",
          "min": 20,
          "max": 160,
          "step": 10,
          "defaultValue": 80,
          "unit": "k"
        },
        {
          "id": "slope",
          "label": "Hill Slope (beta)",
          "min": 0.5,
          "max": 3,
          "step": 0.1,
          "defaultValue": 1.6
        }
      ],
      "readouts": [
        {
          "id": "mroas",
          "label": "Marginal ROAS at $100k",
          "unit": "x"
        },
        {
          "id": "carryoverWeeks",
          "label": "90% Carryover Horizon",
          "unit": "wks"
        }
      ]
    },
  },
  "ab-stat-calculator": {
    exampleSlug: "cuped-variance-reduction",
    config: {
      "archetype": "ab-stat-calculator",
      "caption": "Adjusting post-experiment outcomes by a correlated pre-experiment covariate shrinks variance by (1 - rho^2), cutting required sample size.",
      "calculatorId": "cuped-variance",
      "sliders": [
        {
          "id": "rho",
          "label": "Pre/Post Correlation (rho)",
          "min": 0,
          "max": 0.9,
          "step": 0.05,
          "defaultValue": 0.65
        },
        {
          "id": "mde",
          "label": "Min Detectable Effect",
          "min": 0.5,
          "max": 10,
          "step": 0.5,
          "defaultValue": 2,
          "unit": "%"
        },
        {
          "id": "baselineN",
          "label": "Base Sample / Variant",
          "min": 1000,
          "max": 50000,
          "step": 1000,
          "defaultValue": 20000
        }
      ],
      "toggles": [
        {
          "id": "enableCuped",
          "label": "Apply CUPED Adjustment",
          "defaultChecked": true
        }
      ],
      "verdictLabels": {
        "pass": "Variance reduced — faster experiment",
        "fail": "Low covariate correlation — minimal gain"
      }
    },
  },
  "matrix-grid-explorer": {
    exampleSlug: "partition-pruning",
    config: {
      "archetype": "matrix-grid-explorer",
      "caption": "Filtering on the raw partition column lets the engine skip irrelevant micro-partitions; wrapping it in a function forces a full scan.",
      "rowLabels": [
        "Jan",
        "Feb",
        "Mar"
      ],
      "colLabels": [
        "W1",
        "W2",
        "W3",
        "W4"
      ],
      "colorScale": "status",
      "modes": [
        {
          "id": "sargable",
          "label": "WHERE event_date >= '2026-03-15'",
          "cells": [
            [
              {
                "value": 0,
                "display": "Skip",
                "detail": "Pruned via min/max metadata",
                "state": "pruned"
              },
              {
                "value": 0,
                "display": "Skip",
                "detail": "Pruned",
                "state": "pruned"
              },
              {
                "value": 0,
                "display": "Skip",
                "detail": "Pruned",
                "state": "pruned"
              },
              {
                "value": 0,
                "display": "Skip",
                "detail": "Pruned",
                "state": "pruned"
              }
            ],
            [
              {
                "value": 0,
                "display": "Skip",
                "detail": "Pruned",
                "state": "pruned"
              },
              {
                "value": 0,
                "display": "Skip",
                "detail": "Pruned",
                "state": "pruned"
              },
              {
                "value": 0,
                "display": "Skip",
                "detail": "Pruned",
                "state": "pruned"
              },
              {
                "value": 0,
                "display": "Skip",
                "detail": "Pruned",
                "state": "pruned"
              }
            ],
            [
              {
                "value": 0,
                "display": "Skip",
                "detail": "Pruned",
                "state": "pruned"
              },
              {
                "value": 0,
                "display": "Skip",
                "detail": "Pruned",
                "state": "pruned"
              },
              {
                "value": 1,
                "display": "Scan",
                "detail": "Matched range",
                "state": "active"
              },
              {
                "value": 1,
                "display": "Scan",
                "detail": "Matched range",
                "state": "active"
              }
            ]
          ],
          "summaryReadout": {
            "label": "Partitions Scanned",
            "value": "2 / 12 (83% pruned)"
          }
        },
        {
          "id": "wrapped",
          "label": "WHERE DATE_TRUNC('day', event_date) >= ...",
          "cells": [
            [
              {
                "value": 1,
                "display": "Scan",
                "detail": "Function disables pruning",
                "state": "warn"
              },
              {
                "value": 1,
                "display": "Scan",
                "detail": "Full scan",
                "state": "warn"
              },
              {
                "value": 1,
                "display": "Scan",
                "detail": "Full scan",
                "state": "warn"
              },
              {
                "value": 1,
                "display": "Scan",
                "detail": "Full scan",
                "state": "warn"
              }
            ],
            [
              {
                "value": 1,
                "display": "Scan",
                "detail": "Full scan",
                "state": "warn"
              },
              {
                "value": 1,
                "display": "Scan",
                "detail": "Full scan",
                "state": "warn"
              },
              {
                "value": 1,
                "display": "Scan",
                "detail": "Full scan",
                "state": "warn"
              },
              {
                "value": 1,
                "display": "Scan",
                "detail": "Full scan",
                "state": "warn"
              }
            ],
            [
              {
                "value": 1,
                "display": "Scan",
                "detail": "Full scan",
                "state": "warn"
              },
              {
                "value": 1,
                "display": "Scan",
                "detail": "Full scan",
                "state": "warn"
              },
              {
                "value": 1,
                "display": "Scan",
                "detail": "Full scan",
                "state": "warn"
              },
              {
                "value": 1,
                "display": "Scan",
                "detail": "Full scan",
                "state": "warn"
              }
            ]
          ],
          "summaryReadout": {
            "label": "Partitions Scanned",
            "value": "12 / 12 (0% pruned)"
          }
        }
      ]
    },
  },
  "token-context-meter": {
    exampleSlug: "context-rot",
    config: {
      "archetype": "token-context-meter",
      "caption": "As raw tool logs crowd the middle of the window, instruction recall drops; structured compaction restores signal density.",
      "maxTokens": 128000,
      "presets": [
        {
          "id": "bloated",
          "label": "Uncompacted History (92% full)",
          "segments": [
            {
              "label": "System",
              "tokens": 4000,
              "kind": "system"
            },
            {
              "label": "Raw Tool Logs",
              "tokens": 88000,
              "kind": "noise"
            },
            {
              "label": "Turns",
              "tokens": 22000,
              "kind": "history"
            },
            {
              "label": "Output",
              "tokens": 4000,
              "kind": "output"
            }
          ],
          "recallScorePct": 61,
          "note": "Stale JSON payloads bury earlier constraints."
        },
        {
          "id": "compacted",
          "label": "Compacted State (24% full)",
          "segments": [
            {
              "label": "System",
              "tokens": 4000,
              "kind": "system"
            },
            {
              "label": "Distilled Facts",
              "tokens": 9000,
              "kind": "retrieval"
            },
            {
              "label": "Recent Turns",
              "tokens": 14000,
              "kind": "history"
            },
            {
              "label": "Output",
              "tokens": 4000,
              "kind": "output"
            }
          ],
          "recallScorePct": 96,
          "note": "High signal-to-noise ratio keeps constraint adherence sharp."
        }
      ]
    },
  },
  "agent-loop-tracer": {
    exampleSlug: "agent-loop-budget",
    config: {
      "archetype": "agent-loop-tracer",
      "caption": "Without a max-step cap and repeat-error circuit breaker, a failing tool call burns tokens indefinitely.",
      "budgetMaxSteps": 4,
      "scenarios": [
        {
          "id": "guarded",
          "label": "With Circuit Breaker",
          "steps": [
            {
              "step": 1,
              "actor": "planner",
              "action": "Generate SQL query",
              "status": "ok",
              "tokens": 620,
              "latencyMs": 410
            },
            {
              "step": 2,
              "actor": "tool",
              "action": "Execute query -> column missing",
              "status": "retry",
              "tokens": 280,
              "latencyMs": 190
            },
            {
              "step": 3,
              "actor": "tool",
              "action": "Retry identical query -> same error",
              "status": "blocked",
              "tokens": 290,
              "latencyMs": 180
            },
            {
              "step": 4,
              "actor": "guardrail",
              "action": "Halt: 2 identical errors, escalate to user",
              "status": "halted",
              "tokens": 120,
              "latencyMs": 20
            }
          ],
          "outcome": {
            "passed": true,
            "summary": "Stopped safely at 1,310 tokens."
          }
        },
        {
          "id": "unguarded",
          "label": "No Loop Cap",
          "steps": [
            {
              "step": 1,
              "actor": "planner",
              "action": "Generate SQL query",
              "status": "ok",
              "tokens": 620,
              "latencyMs": 410
            },
            {
              "step": 2,
              "actor": "tool",
              "action": "Execute query -> column missing",
              "status": "retry",
              "tokens": 280,
              "latencyMs": 190
            },
            {
              "step": 3,
              "actor": "tool",
              "action": "Retry #2 -> same error",
              "status": "retry",
              "tokens": 940,
              "latencyMs": 420
            },
            {
              "step": 4,
              "actor": "tool",
              "action": "Retry #3..#20 -> runaway spend",
              "status": "blocked",
              "tokens": 18400,
              "latencyMs": 9200
            }
          ],
          "outcome": {
            "passed": false,
            "summary": "Runaway loop burned >20k tokens."
          }
        }
      ]
    },
  },
  "schema-contract-validator": {
    exampleSlug: "data-contract",
    config: {
      "archetype": "schema-contract-validator",
      "caption": "Additive nullable columns pass CI cleanly; renaming or widening a contracted column fails before merge.",
      "baselineSchema": [
        {
          "field": "order_id",
          "type": "STRING",
          "required": true,
          "constraint": "unique"
        },
        {
          "field": "amount_cents",
          "type": "INT64",
          "required": true,
          "constraint": ">= 0"
        },
        {
          "field": "currency",
          "type": "STRING",
          "required": true,
          "constraint": "ISO-4217"
        }
      ],
      "mutations": [
        {
          "id": "add-nullable",
          "label": "Add nullable promo_code",
          "diffSummary": "+ promo_code: STRING (nullable)",
          "severity": "compatible",
          "failingChecks": [],
          "downstreamImpact": "Zero downstream models broken."
        },
        {
          "id": "rename-amount",
          "label": "Rename amount_cents -> amount",
          "diffSummary": "~ amount_cents -> amount: FLOAT64",
          "severity": "breaking",
          "failingChecks": [
            "Missing required column: amount_cents",
            "Type changed to FLOAT64"
          ],
          "downstreamImpact": "Blocks PR: 11 downstream revenue models and 2 ML features depend on amount_cents."
        }
      ]
    },
  },
  "distribution-drift-lab": {
    exampleSlug: "concept-drift",
    config: {
      "archetype": "distribution-drift-lab",
      "caption": "Shift the current feature distribution relative to training baseline and watch Population Stability Index (PSI) cross alert thresholds.",
      "metricLabel": "Order Value Decile Distribution",
      "baselineBins": [
        12,
        18,
        22,
        19,
        13,
        8,
        5,
        3
      ],
      "binLabels": [
        "$0-25",
        "$25-50",
        "$50-75",
        "$75-100",
        "$100-150",
        "$150-200",
        "$200-300",
        "$300+"
      ],
      "sliders": [
        {
          "id": "meanShift",
          "label": "Mean Shift",
          "min": -3,
          "max": 3,
          "step": 0.5,
          "defaultValue": 1.5
        },
        {
          "id": "tailInflate",
          "label": "Tail Inflation",
          "min": 0,
          "max": 1,
          "step": 0.1,
          "defaultValue": 0.2
        }
      ],
      "statLabel": "PSI",
      "alertThreshold": 0.2
    },
  },
  "funnel-flow-sankey": {
    exampleSlug: "funnel-conversion-window",
    config: {
      "archetype": "funnel-flow-sankey",
      "caption": "Shortening the conversion window excludes slower buyers and changes apparent funnel conversion without any product change.",
      "modes": [
        {
          "id": "24h",
          "label": "24-Hour Window",
          "steps": [
            {
              "label": "Visit",
              "count": 10000,
              "pctOfStart": 100
            },
            {
              "label": "Signup",
              "count": 1800,
              "pctOfStart": 18
            },
            {
              "label": "Activated",
              "count": 540,
              "pctOfStart": 5.4,
              "dropoffNote": "Excludes multi-day evaluators"
            }
          ],
          "headlineMetric": {
            "label": "End-to-End Conv.",
            "value": "5.4%"
          }
        },
        {
          "id": "14d",
          "label": "14-Day Window",
          "steps": [
            {
              "label": "Visit",
              "count": 10000,
              "pctOfStart": 100
            },
            {
              "label": "Signup",
              "count": 1800,
              "pctOfStart": 18
            },
            {
              "label": "Activated",
              "count": 990,
              "pctOfStart": 9.9,
              "dropoffNote": "Captures full B2B evaluation cycle"
            }
          ],
          "headlineMetric": {
            "label": "End-to-End Conv.",
            "value": "9.9%"
          }
        }
      ]
    },
  },
  "tree-hierarchy-split": {
    exampleSlug: "hierarchical-reconciliation",
    config: {
      "archetype": "tree-hierarchy-split",
      "caption": "Independent forecasts at Region and Store levels rarely add up; MinT reconciliation enforces coherence across the hierarchy.",
      "modes": [
        {
          "id": "unreconciled",
          "label": "Independent Forecasts (Incoherent)",
          "root": {
            "label": "Total Company",
            "value": "1,000 units",
            "children": [
              {
                "label": "East Region",
                "value": "620",
                "badge": "Sum = 1,090 != 1,000"
              },
              {
                "label": "West Region",
                "value": "470"
              }
            ]
          },
          "reconciliationNote": "Regional forecasts exceed company total by 90 units."
        },
        {
          "id": "mint",
          "label": "MinT Reconciled (Coherent)",
          "root": {
            "label": "Total Company",
            "value": "1,030 units",
            "children": [
              {
                "label": "East Region",
                "value": "590",
                "badge": "Coherent"
              },
              {
                "label": "West Region",
                "value": "440",
                "badge": "Coherent"
              }
            ]
          },
          "reconciliationNote": "Optimal trace-minimization borrows strength across levels and guarantees exact additivity."
        }
      ]
    },
  },
  "architecture-tradeoff-dial": {
    exampleSlug: "software-1-2-3",
    config: {
      "archetype": "architecture-tradeoff-dial",
      "caption": "Compare deterministic code (1.0), learned weights (2.0), and prompt/context-steered LLMs (3.0) across reliability, flexibility, and latency.",
      "axes": [
        "Determinism",
        "Ambiguity Handling",
        "Speed / Cost",
        "Auditability"
      ],
      "options": [
        {
          "id": "sw1",
          "label": "Software 1.0 (Explicit Code)",
          "scores": [
            98,
            15,
            95,
            95
          ],
          "bestFor": "Billing math, schema validation, access checks",
          "avoidWhen": "Inputs are unstructured natural language"
        },
        {
          "id": "sw2",
          "label": "Software 2.0 (Trained ML)",
          "scores": [
            75,
            60,
            85,
            65
          ],
          "bestFor": "High-volume scoring, churn propensity, demand forecasting",
          "avoidWhen": "No labeled history exists"
        },
        {
          "id": "sw3",
          "label": "Software 3.0 (LLM / Agents)",
          "scores": [
            40,
            95,
            45,
            50
          ],
          "bestFor": "Triage, synthesis, natural-language-to-SQL with guardrails",
          "avoidWhen": "Hard deterministic accounting rules"
        }
      ],
      "presets": [
        {
          "id": "revenue-calc",
          "label": "Recognized Revenue Calculation",
          "recommendedOptionId": "sw1",
          "rationale": "Exact rules require deterministic code, never LLM arithmetic."
        },
        {
          "id": "support-triage",
          "label": "Unstructured Ticket Triage",
          "recommendedOptionId": "sw3",
          "rationale": "High linguistic ambiguity favors Software 3.0 with structured outputs."
        }
      ]
    },
  },
  "eval-rubric-grader": {
    exampleSlug: "llm-as-a-judge",
    config: {
      "archetype": "eval-rubric-grader",
      "caption": "Binary pass/fail rubrics produce higher human-judge agreement (Cohen's kappa) than vague 1-to-5 Likert scales.",
      "cases": [
        {
          "id": "sql-answer",
          "prompt": "What was Q3 net revenue by region?",
          "outputExcerpt": "SELECT region, SUM(net_rev) FROM fct_orders WHERE quarter = '2026-Q3' GROUP BY 1",
          "rubricChecks": [
            {
              "criterion": "Uses net_rev (excludes refunds)",
              "humanPass": true,
              "judgePass": true
            },
            {
              "criterion": "Filters to Q3 2026 accurately",
              "humanPass": true,
              "judgePass": true
            },
            {
              "criterion": "Cites metric definition version",
              "humanPass": false,
              "judgePass": false,
              "failureMode": "Missing provenance"
            }
          ]
        }
      ],
      "strictModeToggleLabel": "Binary Rubric Mode (vs. 1-5 Likert)"
    },
  },
  "vector-retrieval-lab": {
    exampleSlug: "rag-chunking-hybrid-search",
    config: {
      "archetype": "vector-retrieval-lab",
      "caption": "Pure dense search misses exact SKU/error codes; blending BM25 + dense via Reciprocal Rank Fusion and a reranker lifts precision@k.",
      "queries": [
        {
          "id": "error-code",
          "queryText": "Fix Snowflake error 100038 numeric value not recognized",
          "candidates": [
            {
              "id": "c1",
              "snippet": "Error 100038 occurs when CAST encounters non-numeric strings; use TRY_TO_NUMBER.",
              "bm25Score": 0.96,
              "denseScore": 0.72,
              "rerankScore": 0.98,
              "relevant": true
            },
            {
              "id": "c2",
              "snippet": "Overview of Snowflake data types and floating-point precision.",
              "bm25Score": 0.24,
              "denseScore": 0.85,
              "rerankScore": 0.31,
              "relevant": false
            },
            {
              "id": "c3",
              "snippet": "Handling dirty CSV columns safely in staging models.",
              "bm25Score": 0.41,
              "denseScore": 0.78,
              "rerankScore": 0.74,
              "relevant": true
            }
          ]
        }
      ],
      "defaultAlpha": 0.5,
      "defaultTopK": 3
    },
  },
};
