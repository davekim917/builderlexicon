import type { LexiconTerm } from '../types';

/** Data Modeling & Architecture (2 of 32 — Batch 1 migrates the v1 terms; new terms land in later batches). */
export const DATA_MODELING_ARCHITECTURE_TERMS: LexiconTerm[] = [
  {
    slug: "table-grain",
    term: "Table Grain",
    aka: [
      "grain",
      "row grain",
      "granularity",
      "level of detail",
      "primary key grain"
    ],
    domain: "data-modeling-architecture",
    short: "The exact entity one row represents — decide it before any join, sum, or uniqueness test.",
    definition: "Table grain is the exact entity one row represents (e.g., one row per order vs. one row per order line item). Every join, sum, and uniqueness test depends on knowing the grain first.",
    voiceLineage: {
      primaryVoice: "Ralph Kimball · Dimensional Modeling",
      voiceId: "kimball-inmon-linstedt",
      traditionNote: "Rooted in the dimensional modeling tradition, where declaring the grain is the first design step and every fact must agree with it."
    },
    typicalValues: [
      "First line of every model YAML: `grain: one row per order_id`",
      "`unique` + `not_null` tests on the surrogate key",
      "Surrogate key via `dbt_utils.generate_surrogate_key([...grain columns])`"
    ],
    implementationNotes: [
      "Document grain in the first line of every model YAML (`grain: one row per order_id`).",
      "Enforce with a `unique` + `not_null` test on the surrogate key (`dbt_utils.generate_surrogate_key`).",
      "Aggregate child tables to the parent grain before joining; never sum a parent-level measure after joining to a finer grain."
    ],
    antiPatterns: [
      "Joining two tables at different grains without aggregating the child table first.",
      "Omitting uniqueness tests on the stated primary key, so duplicate rows ship silently.",
      "Summing an order-level column (order_total) on an order_item-level table."
    ],
    triggerPhrases: [
      "one row per",
      "grain",
      "double count",
      "double counting",
      "duplicate rows",
      "primary key",
      "order items",
      "order_items",
      "line items",
      "join",
      "revenue",
      "data model",
      "dimensional model",
      "fact table",
      "dbt model",
      "star schema",
      "unique key",
      "totals don't match"
    ],
    companionTerms: [
      "fanout-join",
      "metric-registry"
    ],
    relatedTerms: [
      "fanout-join",
      "semantic-layer",
      "scd-type-2",
      "metric-registry"
    ],
    promptRule: "One row per explicit entity; state the grain and enforce it with unique + not_null tests on the surrogate key.",
    promptAvoid: "joining mismatched grains without pre-aggregation.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "The same three orders stored at three grains: row count and SUM(order_total) change even though the business reality did not.",
      leftTable: {
        name: "orders",
        columns: [
          "order_id",
          "customer",
          "order_total"
        ],
        rows: [
          [
            "O-1",
            "ana",
            120
          ],
          [
            "O-2",
            "ben",
            200
          ],
          [
            "O-3",
            "cy",
            100
          ]
        ]
      },
      rightTable: {
        name: "order_items",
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
            "O-2",
            "C"
          ],
          [
            "O-2",
            "D"
          ],
          [
            "O-2",
            "E"
          ],
          [
            "O-3",
            "F"
          ]
        ]
      },
      modes: [
        {
          id: "order",
          label: "One row per order",
          sqlSnippet: "-- grain: one row per order_id\nSELECT order_id, order_total FROM orders;",
          outputColumns: [
            "order_id",
            "order_total"
          ],
          outputRows: [
            [
              "O-1",
              120
            ],
            [
              "O-2",
              200
            ],
            [
              "O-3",
              100
            ]
          ],
          status: "ok",
          metricReadout: {
            label: "SUM(order_total)",
            value: "$420",
            delta: "matches the business"
          }
        },
        {
          id: "item",
          label: "One row per item",
          sqlSnippet: "-- grain: one row per order item\nSELECT o.order_id, i.sku, o.order_total\nFROM orders o JOIN order_items i USING (order_id);",
          outputColumns: [
            "order_id",
            "sku",
            "order_total"
          ],
          outputRows: [
            [
              "O-1",
              "A",
              120
            ],
            [
              "O-1",
              "B",
              120
            ],
            [
              "O-2",
              "C",
              200
            ],
            [
              "O-2",
              "D",
              200
            ],
            [
              "O-2",
              "E",
              200
            ],
            [
              "O-3",
              "F",
              100
            ]
          ],
          status: "error",
          metricReadout: {
            label: "SUM(order_total)",
            value: "$940",
            delta: "+124% — order-level value repeated per item"
          },
          highlightRows: [
            0,
            1,
            2,
            3,
            4
          ]
        },
        {
          id: "item-discount",
          label: "One row per item × discount",
          sqlSnippet: "-- grain: one row per item per applied discount\nSELECT o.order_id, i.sku, d.code, o.order_total\nFROM orders o JOIN order_items i USING (order_id)\nLEFT JOIN item_discounts d USING (order_id, sku);",
          outputColumns: [
            "order_id",
            "sku",
            "discount",
            "order_total"
          ],
          outputRows: [
            [
              "O-1",
              "A",
              "10OFF",
              120
            ],
            [
              "O-1",
              "A",
              "FREESHIP",
              120
            ],
            [
              "O-1",
              "B",
              "10OFF",
              120
            ],
            [
              "O-2",
              "C",
              "VIP",
              200
            ],
            [
              "O-2",
              "D",
              "VIP",
              200
            ],
            [
              "O-2",
              "E",
              "VIP",
              200
            ],
            [
              "O-2",
              "E",
              "BUNDLE",
              200
            ],
            [
              "O-3",
              "F",
              "—",
              100
            ]
          ],
          status: "error",
          metricReadout: {
            label: "SUM(order_total)",
            value: "$1,260",
            delta: "+200% — grain finer than the measure"
          },
          highlightRows: [
            0,
            1,
            2,
            3,
            4,
            5,
            6
          ]
        }
      ]
    }
  },
  {
    slug: "scd-type-2",
    term: "Slowly Changing Dimension — SCD Type 2",
    aka: [
      "SCD2",
      "SCD Type 2",
      "type 2 dimension",
      "history table",
      "dbt snapshot",
      "valid_from valid_to"
    ],
    domain: "data-modeling-architecture",
    short: "Keep full attribute history with valid_from / valid_to rows so past facts join to past truth.",
    definition: "SCD Type 2 preserves the full history of a changing attribute (like a customer's pricing plan or region) by closing the old row with a valid_to timestamp and inserting a new row with valid_from. Facts join to the version that was valid at the event time, using a half-open interval on valid_from and valid_to.",
    voiceLineage: {
      primaryVoice: "Ralph Kimball · Dimensional Modeling",
      voiceId: "kimball-inmon-linstedt",
      traditionNote: "One of the slowly changing dimension techniques from dimensional modeling, chosen when history of an attribute must stay reportable."
    },
    typicalValues: [
      "Half-open intervals `[valid_from, valid_to)`",
      "`valid_to = '9999-12-31'` (or NULL) + `is_current = true` on the open row",
      "`dbt snapshot` with the timestamp strategy when `updated_at` is reliable"
    ],
    implementationNotes: [
      "Join facts with `f.event_at >= d.valid_from AND f.event_at < d.valid_to` — never on the natural key alone.",
      "Use half-open intervals with a far-future sentinel or NULL + is_current flag.",
      "Build with dbt snapshot; prefer timestamp strategy over check strategy when updated_at is trustworthy."
    ],
    antiPatterns: [
      "Joining a fact table to an SCD2 table on customer_id alone, fanning out across every historical version.",
      "Using inclusive BETWEEN, which double-matches rows on the boundary timestamp.",
      "Overwriting attributes in place (Type 1) when history matters for revenue attribution."
    ],
    triggerPhrases: [
      "history",
      "historical",
      "as of",
      "as-of",
      "point in time",
      "point-in-time",
      "plan change",
      "upgrade",
      "downgrade",
      "snapshot",
      "slowly changing",
      "scd",
      "track changes",
      "region change",
      "customer attributes"
    ],
    companionTerms: [
      "fanout-join",
      "table-grain"
    ],
    relatedTerms: [
      "table-grain",
      "fanout-join",
      "incremental-materialization",
      "data-leakage"
    ],
    promptRule: "Model changing attributes as SCD2 with half-open [valid_from, valid_to) and join facts on the interval, not the key alone.",
    promptAvoid: "key-only joins to history tables and inclusive BETWEEN boundaries.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "Customer C-7 moved from West to East on Feb 1. A key-only join doubles revenue, a Type 1 overwrite rewrites history, and an as-of join reports it as it happened.",
      leftTable: {
        name: "fct_orders",
        columns: [
          "order_id",
          "customer_id",
          "order_date",
          "revenue"
        ],
        rows: [
          [
            "O-1",
            "C-7",
            "2026-01-10",
            300
          ],
          [
            "O-2",
            "C-7",
            "2026-02-14",
            200
          ],
          [
            "O-3",
            "C-7",
            "2026-03-20",
            500
          ]
        ]
      },
      rightTable: {
        name: "dim_customer_scd2",
        columns: [
          "customer_id",
          "region",
          "valid_from",
          "valid_to"
        ],
        rows: [
          [
            "C-7",
            "West",
            "2025-06-01",
            "2026-02-01"
          ],
          [
            "C-7",
            "East",
            "2026-02-01",
            "9999-12-31"
          ]
        ]
      },
      modes: [
        {
          id: "key-only",
          label: "Join on customer_id only",
          sqlSnippet: "SELECT f.order_id, d.region, f.revenue\nFROM fct_orders f\nJOIN dim_customer_scd2 d ON d.customer_id = f.customer_id;",
          outputColumns: [
            "order_id",
            "region",
            "revenue"
          ],
          outputRows: [
            [
              "O-1",
              "West",
              300
            ],
            [
              "O-1",
              "East",
              300
            ],
            [
              "O-2",
              "West",
              200
            ],
            [
              "O-2",
              "East",
              200
            ],
            [
              "O-3",
              "West",
              500
            ],
            [
              "O-3",
              "East",
              500
            ]
          ],
          status: "error",
          metricReadout: {
            label: "Total revenue",
            value: "$2,000",
            delta: "+100% fanout across versions"
          },
          highlightRows: [
            0,
            1,
            2,
            3,
            4,
            5
          ]
        },
        {
          id: "type1",
          label: "Type 1 overwrite",
          sqlSnippet: "UPDATE dim_customer SET region = 'East' WHERE customer_id = 'C-7';\nSELECT f.order_id, d.region, f.revenue\nFROM fct_orders f JOIN dim_customer d USING (customer_id);",
          outputColumns: [
            "order_id",
            "region",
            "revenue"
          ],
          outputRows: [
            [
              "O-1",
              "East",
              300
            ],
            [
              "O-2",
              "East",
              200
            ],
            [
              "O-3",
              "East",
              500
            ]
          ],
          status: "warn",
          metricReadout: {
            label: "West revenue",
            value: "$0",
            delta: "January order re-credited to East"
          },
          highlightRows: [
            0
          ]
        },
        {
          id: "as-of",
          label: "As-of join (half-open)",
          sqlSnippet: "SELECT f.order_id, d.region, f.revenue\nFROM fct_orders f\nJOIN dim_customer_scd2 d\n  ON d.customer_id = f.customer_id\n AND f.order_date >= d.valid_from\n AND f.order_date <  d.valid_to;",
          outputColumns: [
            "order_id",
            "region",
            "revenue"
          ],
          outputRows: [
            [
              "O-1",
              "West",
              300
            ],
            [
              "O-2",
              "East",
              200
            ],
            [
              "O-3",
              "East",
              500
            ]
          ],
          status: "ok",
          metricReadout: {
            label: "Total revenue",
            value: "$1,000",
            delta: "West $300 · East $700, as it happened"
          }
        }
      ]
    }
  }
];
