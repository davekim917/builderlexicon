import type { LexiconTerm } from '../types';

/** Data Modeling & Architecture (32 of 32 — v1 terms migrated in Batch 1; Core Data Stack completed in Batch 2). */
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
    term: "Slowly Changing Dimension (SCD Type 2)",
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
  },
  {
    slug: "star-schema",
    term: "Star Schema",
    aka: ["star join schema", "dimensional star", "Kimball star", "fact and dimension model"],
    domain: "data-modeling-architecture",
    short: "A central fact table joined one hop to flat, denormalized dimension tables for fast, simple analytics.",
    definition: "A star schema puts one business-process fact table at the center, holding foreign keys and numeric measures at a declared grain, surrounded by denormalized dimension tables that each join in a single hop. Every descriptive attribute a user filters or groups by lives on a dimension, so queries follow one predictable fact-to-dimension join pattern that BI tools and columnar engines handle well. It trades some redundancy in dimension rows for query simplicity and consistent drill paths.",
    voiceLineage: {
      primaryVoice: "Ralph Kimball · Dimensional Modeling",
      voiceId: "kimball-inmon-linstedt",
      traditionNote: "Central to Ralph Kimball's dimensional modeling tradition, where the star is the delivered shape: one fact per business process, flat dimensions, and joins that never go deeper than one hop.",
    },
    typicalValues: [
      "Every dimension joins to the fact in exactly one hop",
      "One fact table per business process at one declared grain; facts commonly carry somewhere around 5–15 dimension keys",
      "Facts hold keys, degenerate IDs and numeric measures; descriptive text lives on dimensions",
      "Dimensions are usually far smaller than the fact (thousands to low millions of rows against a fact that grows with every event)",
    ],
    implementationNotes: [
      "Declare the grain first (`-- grain: one row per order line`), then list only the dimensions that are true at that grain.",
      "Build each dimension with a surrogate key (`customer_key`) and flatten hierarchies into columns (`category`, `subcategory`, `brand`) rather than separate tables.",
      "Give the fact only foreign keys plus measures, and add a `relationships` test from every fact key to its dimension.",
      "Seed an unknown-member row (`customer_key = -1`) in each dimension so missing or late keys don't drop fact rows on inner joins.",
      "Expose the star to BI or a semantic layer as fact-to-dimension joins only; drill across facts through shared dimensions, never fact to fact.",
    ],
    antiPatterns: [
      "Pointing dashboards at the normalized OLTP schema so every report rebuilds six to eight joins through customer, address and product tables.",
      "Mixing two grains (orders and order lines) in one fact table, so header-level measures double-count.",
      "Joining one fact directly to another (sales to returns on product_id) instead of drilling across conformed dimensions.",
      "Leaving descriptive strings such as customer_name or category on the fact, where they can't be corrected or filtered consistently.",
    ],
    triggerPhrases: [
      "design a star schema for reporting",
      "lay out fact and dimension tables",
      "reporting queries need too many joins",
      "model the warehouse for BI dashboards",
      "kimball style dimensional model",
      "central fact table with dimensions",
    ],
    companionTerms: ["fact-vs-dimension-table", "table-grain", "conformed-dimension"],
    relatedTerms: ["snowflake-schema", "one-big-table-obt", "oltp-vs-olap", "enterprise-bus-matrix", "surrogate-vs-natural-key"],
    promptRule: "Model each business process as one fact table at a declared grain, with flat dimensions joined in a single hop.",
    promptAvoid: "reporting off normalized OLTP tables or joining facts directly to each other.",
    demoConfig: {
      archetype: "tree-hierarchy-split",
      caption: "One question (sales by customer region, product category and fiscal quarter) against a star versus the raw 3NF source: compare total joins and depth per branch.",
      modes: [
        {
          id: "star",
          label: "Star schema",
          root: {
            label: "fct_sales · grain: order line",
            value: "3 joins",
            children: [
              {
                label: "dim_customer",
                value: "1 join",
                badge: "✓ depth 1",
                children: [
                  { label: "customer_name", value: "Ana Ruiz" },
                  { label: "segment", value: "Loyalty" },
                  { label: "region", value: "West" },
                ],
              },
              {
                label: "dim_product",
                value: "1 join",
                badge: "✓ depth 1",
                children: [
                  { label: "product_name", value: "Trail Shoe" },
                  { label: "subcategory", value: "Running" },
                  { label: "category", value: "Footwear" },
                ],
              },
              {
                label: "dim_date",
                value: "1 join",
                badge: "✓ depth 1",
                children: [
                  { label: "calendar_date", value: "2026-12-05" },
                  { label: "fiscal_quarter", value: "FY27-Q2" },
                  { label: "is_holiday_week", value: "false" },
                ],
              },
            ],
          },
          reconciliationNote: "Three dimensions, three one-hop joins: every attribute the question needs is a column on a dimension joined straight to the fact.",
        },
        {
          id: "oltp-3nf",
          label: "Raw 3NF source",
          root: {
            label: "order_lines · normalized OLTP",
            value: "eight joins",
            children: [
              {
                label: "Customer region path",
                value: "4 joins",
                badge: "depth 4",
                children: [
                  { label: "orders", value: "via order_id" },
                  { label: "customers", value: "via customer_id" },
                  { label: "addresses", value: "via billing_address_id" },
                  { label: "regions", value: "via region_id" },
                ],
              },
              {
                label: "Product category path",
                value: "3 joins",
                badge: "depth 3",
                children: [
                  { label: "products", value: "via product_id" },
                  { label: "subcategories", value: "via subcategory_id" },
                  { label: "categories", value: "via category_id" },
                ],
              },
              {
                label: "Fiscal quarter path",
                value: "1 join",
                badge: "depth 2, reuses orders",
                children: [{ label: "fiscal_calendar", value: "via orders.order_date" }],
              },
            ],
          },
          reconciliationNote: "Same answer, eight joins up to four deep; every report rebuilds these paths, and joining all addresses instead of the billing one silently fans out.",
        },
      ],
    },
  },
  {
    slug: "snowflake-schema",
    term: "Snowflake Schema",
    aka: ["snowflaked dimension", "normalized dimensions", "outrigger dimension", "snowflake model"],
    domain: "data-modeling-architecture",
    short: "A star whose dimensions are normalized into sub-tables, trading extra joins for less repeated dimension text.",
    definition: "A snowflake schema normalizes one or more dimensions of a star into a chain of related tables, such as product to subcategory to category, so each attribute value is stored once. It saves a little dimension storage and can simplify maintaining a shared hierarchy, but every query that groups by a higher level pays extra joins and BI users face a harder model. Dimensional practice favors flat dimensions and allows a single outrigger hop only when a large, shared or independently maintained attribute set justifies it.",
    voiceLineage: {
      primaryVoice: "Ralph Kimball · Dimensional Modeling",
      voiceId: "kimball-inmon-linstedt",
      traditionNote: "Seen from the Kimball side as a usually unnecessary normalization of a star, because dimensions are small next to facts and extra joins cost more in usability than repeated text costs in storage.",
    },
    typicalValues: [
      "Flattening a three-level product hierarchy removes two joins from every category-level query",
      "Repeated hierarchy text on a flat dimension is usually a small cost, since dimensions are small and columnar compression handles repeated values well",
      "Keep dimensions at depth 1; allow depth 2 only through a deliberate outrigger such as shared geography",
    ],
    implementationNotes: [
      "Flatten hierarchies in the dimension build: `SELECT p.*, s.subcategory_name, c.category_name FROM products p JOIN subcategories s USING (subcategory_id) JOIN categories c USING (category_id)`.",
      "Keep normalization joins inside staging or intermediate models so BI queries see one flat dimension.",
      "When several dimensions share a hierarchy (geography for stores and customers), build it once as an outrigger and reference it by key.",
      "Test that each flattened level is functionally dependent: every subcategory maps to exactly one category (`COUNT(DISTINCT category_name) = 1` grouped by subcategory).",
    ],
    antiPatterns: [
      "Mirroring source normalization into the warehouse so product → subcategory → category → department costs four joins in every report.",
      "Snowflaking a dimension of a few thousand rows to save storage that was never a real cost.",
      "Chaining outriggers off outriggers until the semantic layer has to encode multi-hop join paths.",
      "Flattening a hierarchy without checking that each child maps to one parent, silently duplicating dimension rows.",
    ],
    triggerPhrases: [
      "should I normalize dimension tables",
      "product category in a separate table",
      "star or snowflake for the warehouse",
      "dimension hierarchy split into tables",
      "too many joins to reach the category",
      "outrigger table for shared geography",
    ],
    companionTerms: ["star-schema", "fact-vs-dimension-table"],
    relatedTerms: ["inmon-cif-3nf", "one-big-table-obt", "conformed-dimension", "columnar-vs-row-storage"],
    promptRule: "Flatten dimension hierarchies into one table per dimension and allow at most one outrigger hop for a large shared attribute set.",
    promptAvoid: "mirroring source normalization into multi-hop dimension chains that every query must rejoin.",
    demoConfig: {
      archetype: "tree-hierarchy-split",
      caption: "fct_sales with product, store and date dimensions in three shapes: watch total joins and branch depth as the product hierarchy is snowflaked or geography becomes a shared outrigger.",
      modes: [
        {
          id: "star-flat",
          label: "Star (flattened)",
          root: {
            label: "fct_sales",
            value: "3 joins",
            children: [
              {
                label: "dim_product",
                value: "1 join",
                badge: "✓ depth 1 · 50K rows",
                children: [
                  { label: "product_name", value: "column" },
                  { label: "subcategory", value: "column, text repeated" },
                  { label: "category", value: "column, text repeated" },
                  { label: "department", value: "column, text repeated" },
                ],
              },
              {
                label: "dim_store",
                value: "1 join",
                badge: "✓ depth 1",
                children: [
                  { label: "store_name", value: "column" },
                  { label: "city", value: "column" },
                  { label: "region", value: "column" },
                ],
              },
              { label: "dim_date", value: "1 join", badge: "✓ depth 1" },
            ],
          },
          reconciliationNote: "Category and department text repeat across product rows, a minor cost that compression mostly absorbs; every group-by is one hop.",
        },
        {
          id: "snowflaked",
          label: "Snowflaked product",
          root: {
            label: "fct_sales",
            value: "six joins",
            children: [
              {
                label: "product hierarchy chain",
                value: "4 joins",
                badge: "depth 4",
                children: [
                  { label: "dim_product", value: "hop 1 · 50K rows" },
                  { label: "dim_subcategory", value: "hop 2 · 400 rows" },
                  { label: "dim_category", value: "hop 3 · 40 rows" },
                  { label: "dim_department", value: "hop 4 · 6 rows" },
                ],
              },
              { label: "dim_store", value: "1 join", badge: "✓ depth 1" },
              { label: "dim_date", value: "1 join", badge: "✓ depth 1" },
            ],
          },
          reconciliationNote: "Sales by department now needs four joins on the product branch, just to avoid repeating a few short strings.",
        },
        {
          id: "outrigger",
          label: "Star + shared outrigger",
          root: {
            label: "fct_sales",
            value: "4 joins",
            children: [
              { label: "dim_product", value: "1 join", badge: "✓ depth 1 · flattened" },
              {
                label: "dim_store with outrigger",
                value: "2 joins",
                badge: "✓ depth 2 · deliberate",
                children: [
                  { label: "dim_store", value: "hop 1" },
                  { label: "dim_geography", value: "hop 2 · shared with dim_customer" },
                ],
              },
              { label: "dim_date", value: "1 join", badge: "✓ depth 1" },
            ],
          },
          reconciliationNote: "One deliberate snowflake: geography is maintained once and shared by store and customer dimensions, for a single extra hop.",
        },
      ],
    },
  },
  {
    slug: "fact-vs-dimension-table",
    term: "Fact vs. Dimension Tables",
    aka: ["facts and dimensions", "measures vs attributes", "fact table", "dimension table"],
    domain: "data-modeling-architecture",
    short: "Facts record measurable business events at a grain; dimensions hold the context you filter and group by.",
    definition: "A fact table records measurements of a business process, one row per event or period at a declared grain, carrying numeric measures and foreign keys. A dimension table holds the descriptive who, what, where and when attributes that give those measures context and supply filters, groupings and labels. The working test for any column: if users aggregate it, it belongs on the fact; if they filter, group or label by it, it belongs on a dimension.",
    voiceLineage: {
      primaryVoice: "Ralph Kimball · Dimensional Modeling",
      voiceId: "kimball-inmon-linstedt",
      traditionNote: "Kimball's dimensional modeling splits every analytic dataset into measurements and context, a division that keeps measures additive and lets descriptive attributes change without rewriting event-sized tables.",
    },
    typicalValues: [
      "Facts are narrow and tall: keys plus a handful of numeric measures, growing with event volume",
      "Dimensions are wide and short: often dozens of descriptive columns, growing with the number of entities",
      "Column rule: aggregated means fact measure; filtered, grouped or labeled means dimension attribute",
      "Numeric but descriptive values (list price, package weight) usually sit on the dimension unless they vary per event",
    ],
    implementationNotes: [
      "Classify every source column before modeling: measure, foreign key, degenerate identifier, or descriptive attribute.",
      "Move descriptive text off the fact into dimensions keyed by surrogate keys (`customer_key`, `product_key`, `date_key`).",
      "Keep event-specific numbers (`quantity`, `net_amount`, `discount_amount`) on the fact and entity properties (`segment`, `category`, `list_price`) on the dimension.",
      "Add `not_null` and `relationships` tests on every fact foreign key to its dimension.",
    ],
    antiPatterns: [
      "Copying customer_segment or category onto every fact row, so a reclassification means rewriting millions of rows.",
      "Storing a measure such as order_total on a dimension, where joins repeat it and SUM double-counts.",
      "Treating every numeric column as a measure, including codes like zip_code or store_number.",
      "Building one dimension per source table instead of per business entity, scattering one customer across several dims.",
    ],
    triggerPhrases: [
      "which columns go on the fact table",
      "difference between fact and dimension",
      "is this column a measure or attribute",
      "wide table with repeated customer names",
      "where to put customer segment in the model",
    ],
    companionTerms: ["star-schema", "table-grain", "degenerate-dimension"],
    relatedTerms: ["transaction-fact-table", "semi-additive-facts", "surrogate-vs-natural-key", "scd-type-2"],
    promptRule: "Put aggregatable measures and foreign keys on the fact and every descriptive attribute on a dimension keyed by surrogate key.",
    promptAvoid: "copying descriptive attributes onto fact rows or measures onto dimensions.",
    demoConfig: {
      archetype: "tree-hierarchy-split",
      caption: "The same sales data as one wide table versus a fact plus dimensions: see which columns are measurements, which are context, and where a customer's segment change has to be written.",
      modes: [
        {
          id: "wide",
          label: "One wide table",
          root: {
            label: "sales_report_wide · 12M rows",
            value: "measures and context mixed",
            children: [
              { label: "quantity, net_amount", value: "measures", badge: "✓ fact columns" },
              { label: "customer_name, customer_segment", value: "repeated on every line", badge: "segment change rewrites history" },
              { label: "product_name, category, brand", value: "repeated on every line", badge: "belongs on dim_product" },
              { label: "order_date as text", value: "no fiscal or holiday attributes", badge: "belongs on dim_date" },
            ],
          },
          reconciliationNote: "Context lives on 12M event rows, so moving one customer to a new segment means rewriting every line they ever bought.",
        },
        {
          id: "fact-dims",
          label: "Fact + dimensions",
          root: {
            label: "fct_sales",
            value: "keys and measures only",
            children: [
              {
                label: "Measures",
                value: "quantity, net_amount, discount_amount",
                badge: "✓ aggregated",
              },
              {
                label: "dim_customer",
                value: "via customer_key",
                badge: "✓ segment change is one row",
                children: [
                  { label: "customer_name", value: "text" },
                  { label: "customer_segment", value: "text, tracked as SCD2" },
                ],
              },
              {
                label: "dim_product",
                value: "via product_key",
                badge: "✓ context",
                children: [
                  { label: "product_name", value: "text" },
                  { label: "category", value: "text" },
                  { label: "brand", value: "text" },
                ],
              },
              {
                label: "dim_date",
                value: "via date_key",
                badge: "✓ context",
                children: [
                  { label: "fiscal_quarter", value: "FY27-Q2" },
                  { label: "is_holiday_week", value: "boolean" },
                ],
              },
            ],
          },
          reconciliationNote: "The fact holds only what is measured; a segment change touches dim_customer alone and every report picks it up.",
        },
      ],
    },
  },
  {
    slug: "transaction-fact-table",
    term: "Transaction Fact Table",
    aka: ["transaction grain fact", "atomic fact table", "event fact table", "transactional fact"],
    domain: "data-modeling-architecture",
    short: "One immutable row per business event at the finest grain, such as each sale line, payment or refund.",
    definition: "A transaction fact table stores one row per discrete business event at the most atomic grain the source captures, with the event date, dimension keys and measures. Rows are insert-only: a correction or refund arrives as a new event, often with a negative amount, rather than an update to the original row. Because it keeps full detail it can answer any later roll-up, but it is sparse in time, so periods without events simply have no rows.",
    voiceLineage: {
      primaryVoice: "Ralph Kimball · Dimensional Modeling",
      voiceId: "kimball-inmon-linstedt",
      traditionNote: "One of the three core fact table types in Kimball's dimensional modeling, resting on the idea that the atomic event grain is the most flexible foundation and the hardest to outgrow.",
    },
    typicalValues: [
      "Grain: one row per event line (sale line, payment, refund), never per day or per customer",
      "Insert-only; corrections land as reversing rows dated when the correction happened",
      "Measures are fully additive across every dimension (quantity, amount)",
      "Usually the largest tables in the warehouse; partition or cluster by event date",
    ],
    implementationNotes: [
      "Load by append, or by `merge` keyed on the source event id so retries stay idempotent, and never `UPDATE` historical amounts.",
      "Model refunds, cancellations and adjustments as their own rows with a `txn_type` and signed amount, dated on the adjustment date.",
      "Enforce a `unique` test on the source event id (`txn_id`) so replays cannot duplicate events.",
      "Partition or cluster on the event date so period queries prune.",
    ],
    antiPatterns: [
      "Running `UPDATE ... SET amount = 0` on a refunded sale, silently restating a period that was already reported.",
      "Pre-aggregating to daily totals at load, so line-level questions like basket size or discount depth become unanswerable.",
      "Overwriting a status column on the original row instead of emitting a new event for each status change.",
      "Appending on retry without deduplicating on the event id, double-counting payments.",
    ],
    triggerPhrases: [
      "how to record refunds in the fact table",
      "one row per sales transaction",
      "update the sale row when refunded",
      "last month's sales changed after a refund",
      "store every payment event in the warehouse",
    ],
    companionTerms: ["table-grain", "append-only-event-log", "fact-vs-dimension-table"],
    relatedTerms: ["periodic-snapshot-fact", "accumulating-snapshot-fact", "upsert-merge-semantics", "late-arriving-data"],
    promptRule: "Store one insert-only row per business event at atomic grain and record corrections as new signed rows.",
    promptAvoid: "updating historical amounts in place or pre-aggregating events at load time.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "Order O-2 is refunded on Dec 3. Updating the original row rewrites Dec 1; appending a reversing event keeps Dec 1 at 160 and books the -60 on the day it happened.",
      leftTable: {
        name: "fct_sales_txn",
        columns: ["txn_id", "order_id", "txn_date", "txn_type", "amount"],
        rows: [
          ["T-1", "O-1", "2026-12-01", "sale", 100],
          ["T-2", "O-2", "2026-12-01", "sale", 60],
          ["T-3", "O-3", "2026-12-02", "sale", 80],
        ],
      },
      modes: [
        {
          id: "update-in-place",
          label: "UPDATE the original sale",
          sqlSnippet: "UPDATE fct_sales_txn SET amount = 0 WHERE order_id = 'O-2';\nSELECT txn_date, SUM(amount) AS sales FROM fct_sales_txn GROUP BY 1 ORDER BY 1;",
          outputColumns: ["txn_date", "sales"],
          outputRows: [
            ["2026-12-01", 100],
            ["2026-12-02", 80],
          ],
          status: "error",
          metricReadout: { label: "Dec 1 sales (already reported)", value: "100", delta: "was 160: a closed day restated, refund invisible" },
          highlightRows: [0],
        },
        {
          id: "append-reversal",
          label: "Append a reversing event",
          sqlSnippet: "INSERT INTO fct_sales_txn VALUES ('T-4', 'O-2', '2026-12-03', 'refund', -60);\nSELECT txn_date, SUM(amount) AS sales FROM fct_sales_txn GROUP BY 1 ORDER BY 1;",
          outputColumns: ["txn_date", "sales"],
          outputRows: [
            ["2026-12-01", 160],
            ["2026-12-02", 80],
            ["2026-12-03", -60],
          ],
          status: "ok",
          metricReadout: { label: "Dec 1 sales (already reported)", value: "160", delta: "unchanged; the -60 refund lands on Dec 3 (net 180 either way)" },
          highlightRows: [2],
        },
      ],
    },
  },
  {
    slug: "periodic-snapshot-fact",
    term: "Periodic Snapshot Fact Table",
    aka: ["periodic snapshot", "daily snapshot fact", "balance snapshot", "end-of-period snapshot"],
    domain: "data-modeling-architecture",
    short: "One row per entity per period capturing a level or balance, written whether or not anything happened.",
    definition: "A periodic snapshot fact table records the state of something at regular intervals, one row per entity per period, such as units on hand per SKU per day or balance per account at month end. It is dense by design: a row exists even when no transaction occurred, so a point-in-time question reads one period instead of replaying history. Its level measures add across entities within a period but not across periods.",
    voiceLineage: {
      primaryVoice: "Ralph Kimball · Dimensional Modeling",
      voiceId: "kimball-inmon-linstedt",
      traditionNote: "The second of Kimball's three fact table types, pairing the sparse transaction grain with a dense, regular picture of status so point-in-time levels become a lookup rather than a reconstruction.",
    },
    typicalValues: [
      "Grain: one row per entity per period (SKU × store × day, account × month end)",
      "Row count is predictable: entities × periods, regardless of activity",
      "Common periods: daily for inventory and pipeline, month end for balances and subscriptions",
      "Across time, report the period-end or average level, never the SUM",
    ],
    implementationNotes: [
      "Build from a date spine cross-joined to the active entity list, then left join the computed level so idle entities still get a row.",
      "Compute incrementally: the prior period's snapshot plus this period's net transactions, appended as the new period.",
      "Write each period as an idempotent partition overwrite (`insert_overwrite` on `snapshot_date`) so reruns never duplicate a day.",
      "Declare the period and the level measures in the model YAML so BI and the semantic layer use period-end or average, not SUM across dates.",
    ],
    antiPatterns: [
      "Filtering the transaction table to one day and presenting the net movement as the balance.",
      "Replaying the full transaction history with a running SUM inside every dashboard query.",
      "Writing rows only for entities with activity, leaving gaps that read as zero stock.",
      "Summing on_hand across 30 daily snapshots and calling it monthly inventory.",
    ],
    triggerPhrases: [
      "inventory on hand by day",
      "month end balance per account",
      "build a daily snapshot table",
      "point in time stock level",
      "balance missing on days without transactions",
      "track status every day even without activity",
    ],
    companionTerms: ["semi-additive-facts", "transaction-fact-table", "date-spine-gap-filling"],
    relatedTerms: ["accumulating-snapshot-fact", "table-grain", "time-travel-snapshots", "idempotent-snapshot-capture"],
    promptRule: "Write one row per entity per period with the period-end level, including idle entities, built incrementally from the prior snapshot.",
    promptAvoid: "deriving balances by filtering or re-summing the transaction table in every query.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "Units on hand per SKU on Dec 3: filtering transactions loses idle SKU B, replaying history is right but rescans everything, and the daily snapshot reads one dense period.",
      leftTable: {
        name: "fct_inventory_txn",
        columns: ["sku", "txn_date", "qty_change"],
        rows: [
          ["A", "2026-12-01", 50],
          ["B", "2026-12-01", 30],
          ["B", "2026-12-02", -10],
          ["A", "2026-12-03", -20],
        ],
      },
      rightTable: {
        name: "fct_inventory_daily",
        columns: ["snapshot_date", "sku", "on_hand"],
        rows: [
          ["2026-12-01", "A", 50],
          ["2026-12-01", "B", 30],
          ["2026-12-02", "A", 50],
          ["2026-12-02", "B", 20],
          ["2026-12-03", "A", 30],
          ["2026-12-03", "B", 20],
        ],
      },
      modes: [
        {
          id: "filter-day",
          label: "Filter transactions to Dec 3",
          sqlSnippet: "SELECT sku, SUM(qty_change) AS on_hand FROM fct_inventory_txn\nWHERE txn_date = '2026-12-03' GROUP BY sku;",
          outputColumns: ["sku", "on_hand"],
          outputRows: [["A", -20]],
          status: "error",
          metricReadout: { label: "On hand Dec 3", value: "-20 units", delta: "B missing (no activity); A shows movement, not level" },
          highlightRows: [0],
        },
        {
          id: "replay-history",
          label: "Running SUM over history",
          sqlSnippet: "SELECT sku, SUM(qty_change) AS on_hand FROM fct_inventory_txn\nWHERE txn_date <= '2026-12-03' GROUP BY sku ORDER BY sku;",
          outputColumns: ["sku", "on_hand"],
          outputRows: [
            ["A", 30],
            ["B", 20],
          ],
          status: "warn",
          metricReadout: { label: "On hand Dec 3", value: "50 units", delta: "correct, but rescans all history on every query" },
        },
        {
          id: "daily-snapshot",
          label: "Read the daily snapshot",
          sqlSnippet: "SELECT sku, on_hand FROM fct_inventory_daily\nWHERE snapshot_date = '2026-12-03' ORDER BY sku;",
          outputColumns: ["sku", "on_hand"],
          outputRows: [
            ["A", 30],
            ["B", 20],
          ],
          status: "ok",
          metricReadout: { label: "On hand Dec 3", value: "50 units", delta: "one period read; B has a row despite no Dec 3 activity" },
          highlightRows: [1],
        },
      ],
    },
  },
  {
    slug: "accumulating-snapshot-fact",
    term: "Accumulating Snapshot Fact Table",
    aka: ["accumulating snapshot", "pipeline fact table", "milestone fact", "workflow fact table"],
    domain: "data-modeling-architecture",
    short: "One row per process instance, such as an order, with milestone dates and lags filled in as it moves along.",
    definition: "An accumulating snapshot fact table has one row per instance of a process with a defined start and finish, such as an order moving from placed to packed to shipped. Each milestone gets its own date column and the row is updated in place as milestones complete, so lags between steps and the open backlog become simple column arithmetic. It is the one standard fact type routinely updated after insert, which makes its load a merge rather than an append.",
    voiceLineage: {
      primaryVoice: "Ralph Kimball · Dimensional Modeling",
      voiceId: "kimball-inmon-linstedt",
      traditionNote: "The third of Kimball's fact table types, designed for workflows with a predictable sequence of milestones, where one evolving row per instance beats reassembling it from scattered events.",
    },
    typicalValues: [
      "Grain: one row per process instance (order, claim, application), keyed by its identifier",
      "A handful of milestone date columns (often 3–8) plus lag measures such as days_to_pack and days_to_ship",
      "Unreached milestones stay NULL in the date column, with the date key pointing to an explicit not-yet-happened row",
      "Loaded by MERGE on the instance key, touching only rows that are still open",
    ],
    implementationNotes: [
      "Pivot milestone events into columns: `MIN(CASE WHEN milestone = 'shipped' THEN event_date END) AS shipped_date` grouped by `order_id`.",
      "Load with `MERGE ... WHEN MATCHED THEN UPDATE` on the instance key, restricted to incomplete rows so closed instances stop being rewritten.",
      "Precompute lags on the row (`DATEDIFF('day', ordered_date, shipped_date)`) so BI averages a column instead of joining events.",
      "Keep the underlying transaction or event fact as well; the snapshot shows current state, not the full event history.",
    ],
    antiPatterns: [
      "Self-joining the event log with inner joins, so every unfinished order silently drops out of lag and backlog reports.",
      "Inserting a new row per milestone into the snapshot, turning it into a duplicate-laden event table.",
      "Rebuilding the whole table every run when only open instances can change.",
      "Writing a sentinel date such as 1900-01-01 into a milestone column, so DATEDIFF lags go wildly negative.",
    ],
    triggerPhrases: [
      "order fulfillment pipeline table",
      "time between order and shipment",
      "track milestones for each order",
      "how long orders sit in each stage",
      "open orders not shipped yet",
      "update the order row as status changes",
    ],
    companionTerms: ["transaction-fact-table", "upsert-merge-semantics", "role-playing-dimension"],
    relatedTerms: ["periodic-snapshot-fact", "table-grain", "late-arriving-data", "idempotent-snapshot-capture"],
    promptRule: "Keep one row per process instance with a date column per milestone and precomputed lags, updated by MERGE as milestones complete.",
    promptAvoid: "reconstructing pipelines with inner self-joins on the event log that drop unfinished instances.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "Fulfillment lag from the event log versus an accumulating snapshot: the self-join drops open orders, while one row per order shows the backlog and is updated in place when O-2 ships.",
      leftTable: {
        name: "order_events",
        columns: ["order_id", "milestone", "event_date"],
        rows: [
          ["O-1", "ordered", "2026-12-01"],
          ["O-1", "packed", "2026-12-02"],
          ["O-1", "shipped", "2026-12-03"],
          ["O-2", "ordered", "2026-12-02"],
          ["O-2", "packed", "2026-12-04"],
          ["O-3", "ordered", "2026-12-03"],
        ],
      },
      rightTable: {
        name: "fct_order_fulfillment",
        columns: ["order_id", "ordered_date", "packed_date", "shipped_date"],
        rows: [
          ["O-1", "2026-12-01", "2026-12-02", "2026-12-03"],
          ["O-2", "2026-12-02", "2026-12-04", "NULL"],
          ["O-3", "2026-12-03", "NULL", "NULL"],
        ],
      },
      modes: [
        {
          id: "event-self-join",
          label: "Self-join the event log",
          sqlSnippet: "SELECT o.order_id, DATEDIFF('day', o.event_date, s.event_date) AS days_to_ship\nFROM order_events o JOIN order_events s ON s.order_id = o.order_id\n  AND o.milestone = 'ordered' AND s.milestone = 'shipped';",
          outputColumns: ["order_id", "days_to_ship"],
          outputRows: [["O-1", 2]],
          status: "error",
          metricReadout: { label: "Orders in the lag report", value: "1 of 3", delta: "inner join drops O-2 and O-3; the open backlog disappears" },
        },
        {
          id: "snapshot-read",
          label: "Read the accumulating snapshot",
          sqlSnippet: "SELECT order_id, DATEDIFF('day', ordered_date, packed_date) AS days_to_pack,\n  DATEDIFF('day', ordered_date, shipped_date) AS days_to_ship\nFROM fct_order_fulfillment;",
          outputColumns: ["order_id", "days_to_pack", "days_to_ship"],
          outputRows: [
            ["O-1", 1, 2],
            ["O-2", 2, "NULL"],
            ["O-3", "NULL", "NULL"],
          ],
          status: "ok",
          metricReadout: { label: "Orders in the lag report", value: "3 of 3", delta: "one row per order; unfinished milestones visible as NULL" },
          highlightRows: [1, 2],
        },
        {
          id: "merge-milestone",
          label: "MERGE when O-2 ships",
          sqlSnippet: "MERGE INTO fct_order_fulfillment t\nUSING (SELECT 'O-2' AS order_id, DATE '2026-12-05' AS shipped_date) s ON t.order_id = s.order_id\nWHEN MATCHED THEN UPDATE SET shipped_date = s.shipped_date;\nSELECT * FROM fct_order_fulfillment;",
          outputColumns: ["order_id", "ordered_date", "packed_date", "shipped_date"],
          outputRows: [
            ["O-1", "2026-12-01", "2026-12-02", "2026-12-03"],
            ["O-2", "2026-12-02", "2026-12-04", "2026-12-05"],
            ["O-3", "2026-12-03", "NULL", "NULL"],
          ],
          status: "ok",
          metricReadout: { label: "Rows after O-2 ships", value: "3", delta: "same row updated in place; no new row per milestone" },
          highlightRows: [1],
        },
      ],
    },
  },
  {
    slug: "factless-fact-table",
    term: "Factless Fact Table",
    aka: ["factless fact", "coverage table", "coverage fact", "event-only fact"],
    domain: "data-modeling-architecture",
    short: "A fact table of dimension keys with no numeric measures, recording that an event or eligibility occurred.",
    definition: "A factless fact table records an intersection of dimensions at a grain without any numeric measure, either an event that happened (a student attended a class) or a coverage condition (a product was on promotion in a store on a day). Its measure is the row itself, counted with COUNT(*). Coverage tables are what make questions about things that did not happen answerable, because an activity fact has no rows for non-events.",
    voiceLineage: {
      primaryVoice: "Ralph Kimball · Dimensional Modeling",
      voiceId: "kimball-inmon-linstedt",
      traditionNote: "A Kimball dimensional pattern for recording events and eligibility as pure key intersections, so absence can be detected by comparing what was possible against what actually happened.",
    },
    typicalValues: [
      "Columns are dimension keys only (date, store, product, promotion), sometimes plus a constant `event_count = 1`",
      "The measure is COUNT(*) or COUNT(DISTINCT key)",
      "Coverage grain should match the activity fact it is compared against (day × store × product)",
    ],
    implementationNotes: [
      "Load coverage from the source of eligibility (promotion calendar, enrollment, assignment) at the same grain as the activity fact.",
      "Find non-events with an anti-join: `LEFT JOIN fct_sales s ON ... WHERE s.sku IS NULL`, or an `EXCEPT` on the key columns.",
      "Add a `unique` test on the full key combination; duplicates inflate every COUNT(*).",
      "Optionally add `event_count = 1` so BI tools that expect a numeric measure can SUM it.",
    ],
    antiPatterns: [
      "Searching the sales fact for unsold promoted items, when zero-sale events never produce a sales row.",
      "Padding the sales fact with zero-unit rows for every eligible product, bloating it with non-events.",
      "Storing coverage at a coarser grain (promotion × week) than sales (store × SKU × day), so the anti-join misfires.",
      "Hard-coding the promoted SKU list into report SQL instead of modeling coverage.",
    ],
    triggerPhrases: [
      "which promoted products did not sell",
      "track attendance with no measures",
      "table with only foreign keys",
      "find events that did not happen",
      "promotion coverage by store and day",
      "count eligibility without amounts",
    ],
    companionTerms: ["transaction-fact-table", "fact-vs-dimension-table"],
    relatedTerms: ["table-grain", "bridge-table-many-to-many", "enterprise-bus-matrix", "date-spine-gap-filling"],
    promptRule: "Model events or eligibility without measures as a keys-only fact and find non-events by anti-joining coverage to activity.",
    promptAvoid: "searching the measured activity fact alone for things that did not happen.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "Which promoted products sold nothing on Dec 5? The sales fact has no rows for non-events; the keys-only coverage table counts promotion slots, and an anti-join exposes the two that never sold.",
      leftTable: {
        name: "fct_promo_coverage",
        columns: ["promo_date", "store", "sku"],
        rows: [
          ["2026-12-05", "S1", "A"],
          ["2026-12-05", "S1", "B"],
          ["2026-12-05", "S2", "A"],
          ["2026-12-05", "S2", "C"],
        ],
      },
      rightTable: {
        name: "fct_sales",
        columns: ["sale_date", "store", "sku", "units"],
        rows: [
          ["2026-12-05", "S1", "A", 12],
          ["2026-12-05", "S2", "A", 7],
          ["2026-12-05", "S2", "D", 3],
        ],
      },
      modes: [
        {
          id: "sales-only",
          label: "Sales fact only",
          sqlSnippet: "SELECT store, sku, SUM(units) AS units FROM fct_sales\nWHERE sku IN ('A', 'B', 'C') GROUP BY 1, 2 ORDER BY 1, 2;",
          outputColumns: ["store", "sku", "units"],
          outputRows: [
            ["S1", "A", 12],
            ["S2", "A", 7],
          ],
          status: "error",
          metricReadout: { label: "Promoted store-SKUs with zero sales", value: "none visible", delta: "zero-sale events never produce a sales row" },
        },
        {
          id: "count-coverage",
          label: "COUNT(*) the coverage",
          sqlSnippet: "SELECT store, COUNT(*) AS promoted_skus FROM fct_promo_coverage\nGROUP BY store ORDER BY store;",
          outputColumns: ["store", "promoted_skus"],
          outputRows: [
            ["S1", 2],
            ["S2", 2],
          ],
          status: "ok",
          metricReadout: { label: "Promotion slots", value: "4", delta: "the row count is the only measure" },
        },
        {
          id: "anti-join",
          label: "Anti-join coverage to sales",
          sqlSnippet: "SELECT c.store, c.sku FROM fct_promo_coverage c LEFT JOIN fct_sales s\n  ON s.sale_date = c.promo_date AND s.store = c.store AND s.sku = c.sku\nWHERE s.sku IS NULL ORDER BY 1, 2;",
          outputColumns: ["store", "sku"],
          outputRows: [
            ["S1", "B"],
            ["S2", "C"],
          ],
          status: "ok",
          metricReadout: { label: "Promoted store-SKUs with zero sales", value: "2 of 4", delta: "B at S1 and C at S2 sold nothing on promotion" },
          highlightRows: [0, 1],
        },
      ],
    },
  },
  {
    slug: "conformed-dimension",
    term: "Conformed Dimensions",
    aka: ["conformed dimension", "shared dimension", "conformed dims", "drill-across dimension"],
    domain: "data-modeling-architecture",
    short: "One shared dimension with the same keys and values, reused by every fact so processes can be compared.",
    definition: "A conformed dimension is a single dimension, or a strict subset of one, shared with identical keys, column names and attribute values by every fact table that references it. Because sales, returns and inventory group by exactly the same product categories and calendar, each fact can be aggregated separately and the results merged row for row, which is called drilling across. Conformance is the integration glue of a dimensional warehouse; without it every mart becomes a silo with its own version of the truth.",
    voiceLineage: {
      primaryVoice: "Ralph Kimball · Dimensional Modeling",
      voiceId: "kimball-inmon-linstedt",
      traditionNote: "The integration backbone of Kimball's bus architecture, where agreeing on shared dimensions once lets independently built process marts combine into one coherent enterprise warehouse.",
    },
    typicalValues: [
      "Date, product, customer and location are conformed in nearly every warehouse",
      "A shrunken rollup (dim_month, dim_category) conforms only when its keys and values are an exact subset of the base dimension",
      "One owning model per conformed dimension; every mart references it rather than rebuilding it",
    ],
    implementationNotes: [
      "Build each conformed dimension once (`dim_product`) and have every fact reference its surrogate key through `ref('dim_product')`.",
      "Drill across by aggregating each fact separately to the shared attribute, then full-outer-joining the aggregates on that attribute; never join facts row to row.",
      "Derive shrunken dimensions (`dim_category`) from the base dimension with `SELECT DISTINCT`, not from a separate source list.",
      "Test that every fact's product key resolves in the shared dimension (`relationships` to `dim_product.product_key`).",
    ],
    antiPatterns: [
      "Letting each mart or dashboard build its own customer or product table with slightly different keys and labels.",
      "Joining the sales fact directly to the returns fact on product_id, fanning out both measures.",
      "Patching labels in report SQL (`CASE WHEN category = 'Coats' THEN 'Outerwear'`) instead of conforming upstream.",
      "Building a monthly rollup from its own calendar table whose fiscal months differ from dim_date.",
    ],
    triggerPhrases: [
      "numbers don't match between data marts",
      "combine sales and returns by category",
      "same customer table across reports",
      "shared dimensions across fact tables",
      "categories differ between dashboards",
      "drill across two fact tables",
    ],
    companionTerms: ["enterprise-bus-matrix", "star-schema", "surrogate-vs-natural-key"],
    relatedTerms: ["chasm-trap", "fanout-join", "semantic-layer", "entity-resolution-mdm", "role-playing-dimension"],
    promptRule: "Build each shared dimension once with one set of keys and values, reference it from every fact, and drill across by aggregating each fact separately.",
    promptAvoid: "per-mart copies of the same dimension or fact-to-fact joins.",
    demoConfig: {
      archetype: "tree-hierarchy-split",
      caption: "Return rate by category, drilled across the sales and returns marts (units): private product dimensions leave most categories unmatched; a conformed dim_product lines every one up.",
      modes: [
        {
          id: "private-dims",
          label: "Each mart's own product table",
          root: {
            label: "Return rate by category: sales mart ⨝ returns mart",
            value: "labels don't line up",
            children: [
              { label: "Outerwear", value: "sales 3,000 · returns none", badge: "unmatched: returns mart says Coats" },
              { label: "Coats", value: "sales none · returns 240", badge: "unmatched" },
              { label: "Footwear", value: "sales 2,000 · returns 160", badge: "✓ 8.0%" },
              { label: "Accessories", value: "sales 1,000 · returns none", badge: "unmatched: split differently" },
              { label: "Bags", value: "sales none · returns 60", badge: "unmatched" },
              { label: "Jewelry", value: "sales none · returns 30", badge: "unmatched" },
            ],
          },
          reconciliationNote: "Each mart built its own product table, so only Footwear matches; 330 of 490 returned units cannot be paired with sales.",
        },
        {
          id: "conformed",
          label: "Conformed dim_product",
          root: {
            label: "Return rate by category: drill-across on dim_product.category",
            value: "one shared category list",
            children: [
              { label: "Outerwear", value: "sales 3,000 · returns 240", badge: "✓ 8.0%" },
              { label: "Footwear", value: "sales 2,000 · returns 160", badge: "✓ 8.0%" },
              {
                label: "Accessories",
                value: "sales 1,000 · returns 90",
                badge: "✓ 9.0%",
                children: [
                  { label: "Bags (subcategory)", value: "returns 60" },
                  { label: "Jewelry (subcategory)", value: "returns 30" },
                ],
              },
            ],
          },
          reconciliationNote: "Both facts carry dim_product keys, so each is aggregated to the same category list and merged row for row: all 490 returned units pair with sales.",
        },
      ],
    },
  },
  {
    slug: "enterprise-bus-matrix",
    term: "Enterprise Data Warehouse Bus Matrix",
    aka: ["bus matrix", "EDW bus matrix", "bus architecture", "process-dimension matrix"],
    domain: "data-modeling-architecture",
    short: "A grid of business processes against shared dimensions that plans which conformed dimensions each fact uses.",
    definition: "The enterprise bus matrix is a planning grid with one row per business process, each becoming one or more fact tables, and one column per conformed dimension, marked wherever a process uses that dimension at its grain. It makes the integration plan visible before anything is built: heavily marked columns are the dimensions to conform first, and rows can ship one at a time as independent marts that still combine. It doubles as a governance artifact for spotting a team about to build a private copy of a shared dimension.",
    voiceLineage: {
      primaryVoice: "Ralph Kimball · Dimensional Modeling",
      voiceId: "kimball-inmon-linstedt",
      traditionNote: "Kimball's bus architecture planning tool, which lets an enterprise warehouse be delivered one business process at a time while shared dimensions keep every increment integrated.",
    },
    typicalValues: [
      "Rows are business processes (orders, shipments, returns, inventory), not departments or reports",
      "Date is marked on nearly every row; product or customer usually on most",
      "Build order: columns by how many rows share them, rows by business value and source readiness",
      "Each row records its grain so a mark means the dimension is true at that grain",
    ],
    implementationNotes: [
      "List business processes from source-system events, not from report requests, and state each row's grain.",
      "Mark a dimension only if it is true at that row's grain, noting role-playing variants (order date and ship date) in the cell.",
      "Build the most-shared columns (date, product, customer) as conformed dimensions before the second mart ships.",
      "Keep the matrix in the repo as YAML or markdown and check new fact models against it in code review, flagging any new private dimension.",
    ],
    antiPatterns: [
      "Organizing rows by department or dashboard, so one process appears twice with different dimensions.",
      "Letting each new mart create its own customer or product table because nothing shows the shared one exists.",
      "Marking a dimension on a row whose grain cannot support it, such as customer on a store × SKU × day inventory snapshot.",
      "Treating the matrix as a one-time document that drifts away from the dbt project.",
    ],
    triggerPhrases: [
      "plan the data warehouse roadmap",
      "which dimensions should be shared",
      "map business processes to dimensions",
      "roadmap for building data marts",
      "integrate marts built by different teams",
      "warehouse design grid of processes",
    ],
    companionTerms: ["conformed-dimension", "star-schema", "table-grain"],
    relatedTerms: ["role-playing-dimension", "data-mesh-domain-ownership", "inmon-cif-3nf", "mixed-model-arts"],
    promptRule: "Map every business process against shared dimensions before building marts, and build the most-shared dimensions as conformed first.",
    promptAvoid: "building marts one dashboard at a time with private copies of shared dimensions.",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "Business processes (rows) against conformed dimensions (columns): the planned bus shares every marked dimension, while the as-built warehouse hides four private copies that break drill-across. Click a cell.",
      rowLabels: ["Retail sales", "Online orders", "Returns", "Inventory snapshot", "Promotion coverage"],
      colLabels: ["Date", "Product", "Store", "Customer", "Promotion"],
      colorScale: "status",
      modes: [
        {
          id: "planned-bus",
          label: "Planned bus (conformed)",
          cells: [
            [{ value: 1, display: "✓", detail: "Conformed dim_date: sale date at the register.", state: "active" }, { value: 1, display: "✓", detail: "Conformed dim_product: product sold on each line.", state: "active" }, { value: 1, display: "✓", detail: "Conformed dim_store: store where the sale rang up.", state: "active" }, { value: 1, display: "✓", detail: "Conformed dim_customer: loyalty customer when the card is scanned.", state: "active" }, { value: 1, display: "✓", detail: "Conformed dim_promotion: promotion applied to the line.", state: "active" }],
            [{ value: 1, display: "✓", detail: "Conformed dim_date: order date.", state: "active" }, { value: 1, display: "✓", detail: "Conformed dim_product: product on the order line.", state: "active" }, { value: 0, display: "—", detail: "Not used: no physical store at this grain.", state: "pruned" }, { value: 1, display: "✓", detail: "Conformed dim_customer: shopper placing the order.", state: "active" }, { value: 1, display: "✓", detail: "Conformed dim_promotion: promo code applied at checkout.", state: "active" }],
            [{ value: 1, display: "✓", detail: "Conformed dim_date: return date.", state: "active" }, { value: 1, display: "✓", detail: "Conformed dim_product: product returned.", state: "active" }, { value: 1, display: "✓", detail: "Conformed dim_store: store that accepted the return.", state: "active" }, { value: 1, display: "✓", detail: "Conformed dim_customer: customer making the return.", state: "active" }, { value: 0, display: "—", detail: "Not used: promotions are not tracked on returns.", state: "pruned" }],
            [{ value: 1, display: "✓", detail: "Conformed dim_date: snapshot date.", state: "active" }, { value: 1, display: "✓", detail: "Conformed dim_product: product on hand.", state: "active" }, { value: 1, display: "✓", detail: "Conformed dim_store: store holding the stock.", state: "active" }, { value: 0, display: "—", detail: "Not used: customer is not true at the store × SKU × day grain.", state: "pruned" }, { value: 0, display: "—", detail: "Not used: promotion is not true at the inventory grain.", state: "pruned" }],
            [{ value: 1, display: "✓", detail: "Conformed dim_date: day the promotion runs.", state: "active" }, { value: 1, display: "✓", detail: "Conformed dim_product: product on promotion.", state: "active" }, { value: 1, display: "✓", detail: "Conformed dim_store: store running the promotion.", state: "active" }, { value: 0, display: "—", detail: "Not used: coverage is not customer-specific.", state: "pruned" }, { value: 1, display: "✓", detail: "Conformed dim_promotion: promotion being run.", state: "active" }],
          ],
          summaryReadout: { label: "Conformed dimension usages", value: "20 of 20 · Date and Product shared by all 5 processes" },
        },
        {
          id: "as-built",
          label: "As built (stovepipe marts)",
          cells: [
            [{ value: 1, display: "✓", detail: "Conformed dim_date: sale date at the register.", state: "active" }, { value: 1, display: "✓", detail: "Conformed dim_product: product sold on each line.", state: "active" }, { value: 1, display: "✓", detail: "Conformed dim_store: store where the sale rang up.", state: "active" }, { value: 1, display: "✓", detail: "Conformed dim_customer: loyalty customer when the card is scanned.", state: "active" }, { value: 1, display: "✓", detail: "Conformed dim_promotion: promotion applied to the line.", state: "active" }],
            [{ value: 1, display: "✓", detail: "Conformed dim_date: order date.", state: "active" }, { value: 0.5, display: "copy", detail: "Private copy: web_sku catalog with its own product IDs, so online orders cannot drill across to retail sales.", state: "warn" }, { value: 0, display: "—", detail: "Not used: no physical store at this grain.", state: "pruned" }, { value: 0.5, display: "copy", detail: "Private copy: web user_id instead of the shared customer_key.", state: "warn" }, { value: 1, display: "✓", detail: "Conformed dim_promotion: promo code applied at checkout.", state: "active" }],
            [{ value: 1, display: "✓", detail: "Conformed dim_date: return date.", state: "active" }, { value: 0.5, display: "copy", detail: "Private copy: returns-only category list (Coats instead of Outerwear).", state: "warn" }, { value: 1, display: "✓", detail: "Conformed dim_store: store that accepted the return.", state: "active" }, { value: 1, display: "✓", detail: "Conformed dim_customer: customer making the return.", state: "active" }, { value: 0, display: "—", detail: "Not used: promotions are not tracked on returns.", state: "pruned" }],
            [{ value: 0.5, display: "copy", detail: "Private copy: separate fiscal calendar table whose periods differ from dim_date.", state: "warn" }, { value: 1, display: "✓", detail: "Conformed dim_product: product on hand.", state: "active" }, { value: 1, display: "✓", detail: "Conformed dim_store: store holding the stock.", state: "active" }, { value: 0, display: "—", detail: "Not used: customer is not true at the store × SKU × day grain.", state: "pruned" }, { value: 0, display: "—", detail: "Not used: promotion is not true at the inventory grain.", state: "pruned" }],
            [{ value: 1, display: "✓", detail: "Conformed dim_date: day the promotion runs.", state: "active" }, { value: 1, display: "✓", detail: "Conformed dim_product: product on promotion.", state: "active" }, { value: 1, display: "✓", detail: "Conformed dim_store: store running the promotion.", state: "active" }, { value: 0, display: "—", detail: "Not used: coverage is not customer-specific.", state: "pruned" }, { value: 1, display: "✓", detail: "Conformed dim_promotion: promotion being run.", state: "active" }],
          ],
          summaryReadout: { label: "Conformed dimension usages", value: "16 of 20 · 4 private copies block drill-across" },
        },
      ],
    },
  },
  {
    slug: "surrogate-vs-natural-key",
    term: "Surrogate Key vs. Natural Key",
    aka: ["surrogate key", "natural key", "business key", "warehouse key", "SK vs NK"],
    domain: "data-modeling-architecture",
    short: "Warehouse-assigned keys for dimension rows versus the source system's own identifiers, and when each belongs.",
    definition: "A natural key is the identifier the source system uses, such as a customer number or SKU code, while a surrogate key is a meaningless key the warehouse assigns to each dimension row. Dimensions keep the natural key as an attribute but join to facts on the surrogate, which insulates the warehouse from source re-keying, collisions between source systems and multiple history versions of one entity. Surrogates also allow an explicit unknown-member row for facts that arrive without a valid reference.",
    voiceLineage: {
      primaryVoice: "Ralph Kimball · Dimensional Modeling",
      voiceId: "kimball-inmon-linstedt",
      traditionNote: "A Kimball dimensional design rule that every dimension owns its primary key, keeping the warehouse independent of operational identifiers and able to hold several versions of one business entity.",
    },
    typicalValues: [
      "Surrogate: an integer sequence or a deterministic hash of (source system, natural key, version) columns",
      "Natural key kept on the dimension as an attribute, unique per source among current rows",
      "A reserved unknown-member key (commonly -1) for missing or late references",
      "Hash keys reproduce across rebuilds; sequences need a persisted key map to stay stable",
    ],
    implementationNotes: [
      "Generate the key deterministically from source system plus natural key: `dbt_utils.generate_surrogate_key(['source', 'customer_id'])`.",
      "Look the surrogate up from the dimension when loading the fact, and join downstream on it, never on natural keys.",
      "Test `unique` on the surrogate and on (source, natural key) for current rows.",
      "Insert an unknown member (`customer_key = -1`) and coalesce failed lookups to it so inner joins never drop facts.",
    ],
    antiPatterns: [
      "Using the source integer id as the dimension key when two systems (web and POS) issue overlapping ids.",
      "Generating surrogates with `ROW_NUMBER()` on each full rebuild, so keys shift and existing fact rows point at the wrong customer.",
      "Joining a fact to an SCD2 dimension on the natural key, fanning out one fact row per historical version.",
      "Exposing surrogate keys to business users as if they carried meaning.",
    ],
    triggerPhrases: [
      "use the source id as primary key",
      "customer ids collide across systems",
      "generate a key for the dimension table",
      "revenue doubled after merging two sources",
      "which key to join fact to dimension",
      "crm id versus warehouse id",
    ],
    companionTerms: ["surrogate-key-hashing", "scd-type-2", "star-schema"],
    relatedTerms: ["entity-resolution-mdm", "fanout-join", "conformed-dimension", "unique-not-null-tests"],
    promptRule: "Key every dimension row with a warehouse-owned surrogate, keep the source key as an attribute, and join facts on the surrogate.",
    promptAvoid: "joining facts to dimensions on source ids that can collide, change or repeat across versions.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "Web and POS both issue customer id 1001. Joining on the natural key fans each order across two customers; the surrogate key gives one dimension row per real customer.",
      leftTable: {
        name: "dim_customer",
        columns: ["customer_key", "source", "customer_id", "name"],
        rows: [
          [1, "web", 1001, "ana"],
          [2, "pos", 1001, "raj"],
          [3, "web", 1002, "ben"],
        ],
      },
      rightTable: {
        name: "fct_orders",
        columns: ["customer_key", "source", "customer_id", "amount"],
        rows: [
          [1, "web", 1001, 50],
          [2, "pos", 1001, 70],
          [3, "web", 1002, 30],
        ],
      },
      modes: [
        {
          id: "natural-key",
          label: "Join on customer_id",
          sqlSnippet: "SELECT c.name, SUM(f.amount) AS revenue FROM fct_orders f\nJOIN dim_customer c ON f.customer_id = c.customer_id GROUP BY 1 ORDER BY 1;",
          outputColumns: ["name", "revenue"],
          outputRows: [
            ["ana", 120],
            ["ben", 30],
            ["raj", 120],
          ],
          status: "error",
          metricReadout: { label: "Total revenue", value: "270", delta: "+80% over the true 150: id 1001 collides across web and POS" },
          highlightRows: [0, 2],
        },
        {
          id: "composite-natural",
          label: "Join on (source, customer_id)",
          sqlSnippet: "SELECT c.name, SUM(f.amount) AS revenue FROM fct_orders f\nJOIN dim_customer c ON f.source = c.source AND f.customer_id = c.customer_id\nGROUP BY 1 ORDER BY 1;",
          outputColumns: ["name", "revenue"],
          outputRows: [
            ["ana", 50],
            ["ben", 30],
            ["raj", 70],
          ],
          status: "warn",
          metricReadout: { label: "Total revenue", value: "150", delta: "right today; fans out again once dim_customer keeps SCD2 versions" },
        },
        {
          id: "surrogate-key",
          label: "Join on customer_key",
          sqlSnippet: "SELECT c.name, SUM(f.amount) AS revenue FROM fct_orders f\nJOIN dim_customer c ON f.customer_key = c.customer_key GROUP BY 1 ORDER BY 1;",
          outputColumns: ["name", "revenue"],
          outputRows: [
            ["ana", 50],
            ["ben", 30],
            ["raj", 70],
          ],
          status: "ok",
          metricReadout: { label: "Total revenue", value: "150", delta: "one dimension row per real customer and version" },
        },
      ],
    },
  },
  {
    slug: "scd-type-1-vs-type-3",
    term: "SCD Type 1 vs. Type 3",
    aka: ["SCD Type 1", "SCD Type 3", "overwrite dimension attribute", "prior value column"],
    domain: "data-modeling-architecture",
    short: "Type 1 overwrites a changed attribute and loses history; Type 3 keeps the prior value in a second column.",
    definition: "Type 1 and Type 3 are the two lightweight ways to handle a changed dimension attribute. Type 1 overwrites the value in place, so every past fact now reports under the new value, which is right for corrections and attributes nobody analyzes historically. Type 3 adds a prior-value column (prior_region next to region), so reports can switch between the current and the previous view of all history, at the cost of remembering only one previous value and not which value applied when each fact happened.",
    voiceLineage: {
      primaryVoice: "Ralph Kimball · Dimensional Modeling",
      voiceId: "kimball-inmon-linstedt",
      traditionNote: "Part of Kimball's slowly changing dimension techniques, which make the treatment of history an explicit per-attribute design decision instead of an accident of how the load was written.",
    },
    typicalValues: [
      "Type 1 for corrections (typos, fixed birthdates) and attributes with no historical reporting value",
      "Type 3 for a single planned reorganization (sales territory realignment) where old and new views are needed side by side",
      "Type 3 holds exactly one previous value per column; a second change overwrites it",
      "Choose per attribute: one dimension often mixes Type 1 and Type 2 columns",
    ],
    implementationNotes: [
      "Type 1: `MERGE ... WHEN MATCHED AND t.region <> s.region THEN UPDATE SET region = s.region`.",
      "Type 3: add `prior_region` (optionally `region_changed_at`) and run `UPDATE SET prior_region = region, region = s.region` only when the value actually changes.",
      "Record the type per column in the model YAML (`meta: {scd_type: 1}`) so consumers know which reports restate.",
      "Refresh any aggregate grouped by a Type 1 attribute after an overwrite, because it now restates history.",
    ],
    antiPatterns: [
      "Overwriting an analytically important attribute (region, segment) with Type 1 by default, silently restating last quarter's numbers.",
      "Shifting region into prior_region on every load run, so an unchanged reload wipes the real previous value.",
      "Using Type 3 for attributes that change often, where each new change destroys the earlier one.",
      "Reading Type 3's prior column as the value in effect when each fact happened; that requires Type 2.",
    ],
    triggerPhrases: [
      "overwrite customer attribute in dimension",
      "keep the previous region value",
      "sales territory realignment reporting",
      "old and new region side by side",
      "past reports changed after dimension update",
      "should I just update the dimension row",
    ],
    companionTerms: ["scd-type-2", "surrogate-vs-natural-key"],
    relatedTerms: ["bi-temporal-modeling", "upsert-merge-semantics", "idempotent-snapshot-capture", "conformed-dimension"],
    promptRule: "Choose the SCD type per attribute: Type 1 for corrections, Type 3 for one previous-value view, and state which reports restate.",
    promptAvoid: "overwriting analytically important attributes by default and silently restating history.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "ben moves from West to East in December. Type 1 overwrites region and rewrites past regional totals; Type 3 keeps prior_region so the current and prior views both stay queryable.",
      leftTable: {
        name: "dim_customer",
        columns: ["customer_key", "customer_id", "name", "region"],
        rows: [
          [1, "C-1", "ana", "West"],
          [2, "C-2", "ben", "West"],
          [3, "C-3", "cy", "East"],
        ],
      },
      rightTable: {
        name: "fct_sales",
        columns: ["customer_key", "sale_month", "amount"],
        rows: [
          [1, "2026-10", 100],
          [2, "2026-10", 200],
          [3, "2026-11", 50],
          [2, "2026-12", 80],
        ],
      },
      modes: [
        {
          id: "type-1",
          label: "Type 1: overwrite region",
          sqlSnippet: "UPDATE dim_customer SET region = 'East' WHERE customer_id = 'C-2';\nSELECT c.region, SUM(f.amount) AS sales FROM fct_sales f\nJOIN dim_customer c USING (customer_key) GROUP BY 1 ORDER BY 1;",
          outputColumns: ["region", "sales"],
          outputRows: [
            ["East", 330],
            ["West", 100],
          ],
          status: "warn",
          metricReadout: { label: "West sales, Oct–Dec", value: "100", delta: "October's report said West 300; ben's 200 moved to East retroactively" },
          highlightRows: [0],
        },
        {
          id: "type-3",
          label: "Type 3: add prior_region",
          sqlSnippet: "ALTER TABLE dim_customer ADD COLUMN prior_region STRING;\nUPDATE dim_customer SET prior_region = region, region = 'East' WHERE customer_id = 'C-2';\nSELECT c.region, COALESCE(c.prior_region, c.region) AS prior_view, SUM(f.amount) AS sales\nFROM fct_sales f JOIN dim_customer c USING (customer_key) GROUP BY 1, 2 ORDER BY 1, 2;",
          outputColumns: ["region", "prior_view", "sales"],
          outputRows: [
            ["East", "East", 50],
            ["East", "West", 280],
            ["West", "West", 100],
          ],
          status: "ok",
          metricReadout: { label: "West sales: current view / prior view", value: "100 / 380", delta: "both views queryable; the December sale also counts as West in the prior view" },
          highlightRows: [1],
        },
      ],
    },
  },
  {
    slug: "bridge-table-many-to-many",
    term: "Bridge Table (Many-to-Many Dimensions)",
    aka: ["bridge table", "multivalued dimension", "group bridge", "allocation bridge", "many-to-many dimension"],
    domain: "data-modeling-architecture",
    short: "A table linking one fact to several dimension members, with weights so allocated totals still add up.",
    definition: "A bridge table resolves a many-to-many relationship between a fact and a dimension, such as a deal credited to several sales reps or a hospital visit with several diagnoses. Each row pairs a group or fact key with one dimension member, usually with an allocation weight that sums to 1 per group. Weighted joins produce totals that add back to the fact, while unweighted joins produce an impact view in which each member sees the full amount and members cannot be summed.",
    voiceLineage: {
      primaryVoice: "Ralph Kimball · Dimensional Modeling",
      voiceId: "kimball-inmon-linstedt",
      traditionNote: "Kimball's answer to multivalued dimensions, keeping the fact at its natural grain while making the allocation of shared credit an explicit, testable modeling choice.",
    },
    typicalValues: [
      "Allocation weights sum to exactly 1.0 per group or fact key",
      "Weighted report: SUM(amount × weight) adds back to the fact total",
      "Impact report: unweighted SUM per member, valid per member but never summed across members",
    ],
    implementationNotes: [
      "Keep the fact at one row per deal and build the bridge as (`deal_id`, `rep`, `allocation`).",
      "Test that weights sum to 1: `SELECT deal_id FROM bridge_deal_rep GROUP BY 1 HAVING ABS(SUM(allocation) - 1) > 0.0001` must return zero rows.",
      "Expose two named measures in the semantic layer, weighted credit and influenced amount, so nobody picks one by accident.",
      "Compute grand totals from the fact alone (or `COUNT(DISTINCT deal_id)`), never from the bridged result.",
    ],
    antiPatterns: [
      "Joining through the bridge and summing unweighted amounts, inflating totals by the number of members per group.",
      "Duplicating the fact row once per rep to avoid a bridge, which breaks the fact grain.",
      "Keeping only a primary rep and dropping the others, under-crediting shared work.",
      "Allocations that don't sum to 1, so weighted totals drift away from the booked amount.",
    ],
    triggerPhrases: [
      "deal credited to multiple sales reps",
      "many to many between fact and dimension",
      "revenue double counted across reps",
      "split credit between team members",
      "multiple diagnoses per visit",
      "allocation weight per group member",
    ],
    companionTerms: ["fanout-join", "table-grain", "fact-vs-dimension-table"],
    relatedTerms: ["chasm-trap", "factless-fact-table", "semantic-layer", "role-playing-dimension"],
    promptRule: "Resolve many-to-many dimensions through a bridge whose allocation weights sum to 1 per group, and label weighted versus impact measures.",
    promptAvoid: "summing unweighted amounts through a bridge join and calling it a total.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "Three deals worth 200, two of them shared between reps. Summing through the bridge unweighted credits 340; weighting by allocation adds back to 200; the impact view is valid per rep but not additive.",
      leftTable: {
        name: "fct_deals",
        columns: ["deal_id", "amount"],
        rows: [
          ["D-1", 100],
          ["D-2", 60],
          ["D-3", 40],
        ],
      },
      rightTable: {
        name: "bridge_deal_rep",
        columns: ["deal_id", "rep", "allocation"],
        rows: [
          ["D-1", "ana", 0.5],
          ["D-1", "ben", 0.5],
          ["D-2", "ana", 1.0],
          ["D-3", "ben", 0.25],
          ["D-3", "cy", 0.75],
        ],
      },
      modes: [
        {
          id: "unweighted",
          label: "Unweighted SUM through bridge",
          sqlSnippet: "SELECT b.rep, SUM(f.amount) AS credit FROM fct_deals f\nJOIN bridge_deal_rep b USING (deal_id) GROUP BY 1 ORDER BY 1;",
          outputColumns: ["rep", "credit"],
          outputRows: [
            ["ana", 160],
            ["ben", 140],
            ["cy", 40],
          ],
          status: "error",
          metricReadout: { label: "Sum of rep credit", value: "340", delta: "+70% over 200 in deals: shared deals counted once per rep" },
          highlightRows: [0, 1, 2],
        },
        {
          id: "weighted",
          label: "Weighted by allocation",
          sqlSnippet: "SELECT b.rep, SUM(f.amount * b.allocation) AS credit FROM fct_deals f\nJOIN bridge_deal_rep b USING (deal_id) GROUP BY 1 ORDER BY 1;",
          outputColumns: ["rep", "credit"],
          outputRows: [
            ["ana", 110],
            ["ben", 60],
            ["cy", 30],
          ],
          status: "ok",
          metricReadout: { label: "Sum of rep credit", value: "200", delta: "adds back to the fact total" },
        },
        {
          id: "impact",
          label: "Impact view (per rep only)",
          sqlSnippet: "SELECT b.rep, COUNT(DISTINCT f.deal_id) AS deals, SUM(f.amount) AS influenced\nFROM fct_deals f JOIN bridge_deal_rep b USING (deal_id) GROUP BY 1 ORDER BY 1;",
          outputColumns: ["rep", "deals", "influenced"],
          outputRows: [
            ["ana", 2, 160],
            ["ben", 2, 140],
            ["cy", 1, 40],
          ],
          status: "warn",
          metricReadout: { label: "Amount ben influenced", value: "140", delta: "valid per rep as impact; never total this column" },
        },
      ],
    },
  },
  {
    slug: "junk-dimension",
    term: "Junk Dimension",
    aka: ["garbage dimension", "flag dimension", "profile dimension", "transaction indicator dimension"],
    domain: "data-modeling-architecture",
    short: "One small dimension of leftover low-cardinality flag combinations, replacing many flag columns or tiny dims.",
    definition: "A junk dimension gathers miscellaneous low-cardinality flags and indicators, such as payment type, gift flag and channel, into one dimension whose rows are combinations of those values. The fact then carries a single key instead of several flag columns or several tiny one-column dimensions. Building it from the combinations actually observed keeps it small as flags are added, while a full Cartesian product is only reasonable when every flag has very few values.",
    voiceLineage: {
      primaryVoice: "Ralph Kimball · Dimensional Modeling",
      voiceId: "kimball-inmon-linstedt",
      traditionNote: "A pragmatic Kimball dimensional technique for leftover indicators that fit no natural dimension, trading a cluttered fact or a swarm of tiny dimensions for one compact profile table.",
    },
    typicalValues: [
      "Good candidates: flags and codes with a handful of values each (yes/no, channel, payment type)",
      "Row count equals observed combinations, usually far fewer than the full Cartesian product",
      "Keep free text and high-cardinality codes out; they belong on a real dimension or as a degenerate dimension",
    ],
    implementationNotes: [
      "Build from observed combinations: `SELECT DISTINCT payment_type, is_gift, channel FROM stg_orders`, appending new combinations incrementally.",
      "Key it with a deterministic hash of the flag values (`dbt_utils.generate_surrogate_key(['payment_type', 'is_gift', 'channel'])`) so keys survive rebuilds.",
      "Look the key up while loading the fact by joining on every flag column, after coalescing NULL flags to an explicit `'n/a'`.",
      "Give flags readable labels in the dimension (`'Gift'` / `'Not gift'`) so BI filters explain themselves.",
    ],
    antiPatterns: [
      "Precomputing a full Cartesian product of many flags, creating millions of combinations that never occur.",
      "Creating one tiny dimension per flag, adding a foreign key to the fact for every yes/no indicator.",
      "Generating junk keys with `ROW_NUMBER()` on each rebuild, silently remapping existing fact rows.",
      "Joining on flag columns that contain NULL, which never match and drop fact rows.",
    ],
    triggerPhrases: [
      "too many flag columns on the fact",
      "where to put yes no indicators",
      "lots of tiny dimension tables",
      "combine low cardinality attributes",
      "miscellaneous flags in dimensional model",
      "order attributes that fit no dimension",
    ],
    companionTerms: ["degenerate-dimension", "fact-vs-dimension-table", "surrogate-key-hashing"],
    relatedTerms: ["star-schema", "surrogate-vs-natural-key", "null-propagation-three-valued"],
    promptRule: "Collect leftover low-cardinality flags into one junk dimension of observed combinations with a deterministic hash key.",
    promptAvoid: "one tiny dimension per flag or a full Cartesian product of many flags.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "Three order flags. A Cartesian junk dimension makes 12 rows, 7 never seen; observed combinations make 5; the fact then carries one order_profile_key instead of three flag columns.",
      leftTable: {
        name: "stg_orders",
        columns: ["order_id", "payment_type", "is_gift", "channel", "amount"],
        rows: [
          ["O-1", "card", "N", "web", 50],
          ["O-2", "card", "N", "web", 20],
          ["O-3", "wallet", "Y", "web", 35],
          ["O-4", "card", "N", "store", 60],
          ["O-5", "cash", "N", "store", 15],
          ["O-6", "card", "Y", "store", 40],
        ],
      },
      rightTable: {
        name: "dim_order_profile",
        columns: ["order_profile_key", "payment_type", "is_gift", "channel"],
        rows: [
          [1, "card", "N", "store"],
          [2, "card", "N", "web"],
          [3, "card", "Y", "store"],
          [4, "cash", "N", "store"],
          [5, "wallet", "Y", "web"],
        ],
      },
      modes: [
        {
          id: "cartesian",
          label: "Cartesian product of flags",
          sqlSnippet: "SELECT * FROM (SELECT DISTINCT payment_type FROM stg_orders)\nCROSS JOIN (SELECT DISTINCT is_gift FROM stg_orders)\nCROSS JOIN (SELECT DISTINCT channel FROM stg_orders) ORDER BY 1, 2, 3;",
          outputColumns: ["payment_type", "is_gift", "channel"],
          outputRows: [
            ["card", "N", "store"],
            ["card", "N", "web"],
            ["card", "Y", "store"],
            ["card", "Y", "web"],
            ["cash", "N", "store"],
            ["cash", "N", "web"],
            ["cash", "Y", "store"],
            ["cash", "Y", "web"],
            ["wallet", "N", "store"],
            ["wallet", "N", "web"],
            ["wallet", "Y", "store"],
            ["wallet", "Y", "web"],
          ],
          status: "warn",
          metricReadout: { label: "Junk dimension rows", value: "12 (7 never occur)", delta: "fine at 3 small flags; 10 flags of 5 values each would be ~9.8M rows" },
          highlightRows: [3, 5, 6, 7, 8, 9, 10],
        },
        {
          id: "observed",
          label: "Observed combinations",
          sqlSnippet: "SELECT DISTINCT payment_type, is_gift, channel FROM stg_orders ORDER BY 1, 2, 3;",
          outputColumns: ["payment_type", "is_gift", "channel"],
          outputRows: [
            ["card", "N", "store"],
            ["card", "N", "web"],
            ["card", "Y", "store"],
            ["cash", "N", "store"],
            ["wallet", "Y", "web"],
          ],
          status: "ok",
          metricReadout: { label: "Junk dimension rows", value: "5 of 12 possible", delta: "grows only when a new combination actually appears" },
        },
        {
          id: "load-fact",
          label: "Load fact with one profile key",
          sqlSnippet: "SELECT o.order_id, j.order_profile_key, o.amount FROM stg_orders o\nJOIN dim_order_profile j USING (payment_type, is_gift, channel) ORDER BY 1;",
          outputColumns: ["order_id", "order_profile_key", "amount"],
          outputRows: [
            ["O-1", 2, 50],
            ["O-2", 2, 20],
            ["O-3", 5, 35],
            ["O-4", 1, 60],
            ["O-5", 4, 15],
            ["O-6", 3, 40],
          ],
          status: "ok",
          metricReadout: { label: "Flag columns on fct_orders", value: "1 key (was 3 flags)", delta: "6 of 6 orders matched a profile; total 220 unchanged" },
        },
      ],
    },
  },
  {
    slug: "degenerate-dimension",
    term: "Degenerate Dimension",
    aka: ["DD", "order number on fact", "transaction number dimension", "invoice number key"],
    domain: "data-modeling-architecture",
    short: "An identifier such as an order or invoice number kept on the fact with no dimension table behind it.",
    definition: "A degenerate dimension is a dimension key on the fact table, typically an operational control number such as an order, invoice or ticket number, that has no attributes of its own because the header's interesting attributes already live on other dimensions. It stays on the fact so line-level rows can be grouped back into their parent transaction, counted distinctly and traced to the source. Building a separate table for it adds a join and a table as large as the number of transactions without adding information.",
    voiceLineage: {
      primaryVoice: "Ralph Kimball · Dimensional Modeling",
      voiceId: "kimball-inmon-linstedt",
      traditionNote: "A Kimball dimensional convention for header identifiers, recognizing that once a transaction's attributes are carried by other dimensions, the number itself still matters for grouping and traceability.",
    },
    typicalValues: [
      "Common examples: order_number, invoice_number, ticket_id, receipt_number",
      "Lives on line-grain transaction facts, often part of the fact's natural key (order_number, line_number)",
      "Transaction counts use COUNT(DISTINCT order_number), not COUNT(*)",
    ],
    implementationNotes: [
      "Carry the header identifier down to the line-grain fact: `SELECT l.*, h.order_number FROM order_lines l JOIN order_headers h USING (order_id)`.",
      "Test uniqueness of (`order_number`, `line_number`) on the fact.",
      "Define transaction metrics as `COUNT(DISTINCT order_number)` and `SUM(amount) / COUNT(DISTINCT order_number)` in the semantic layer.",
      "Cluster the fact on the degenerate key if users frequently look up a single transaction.",
    ],
    antiPatterns: [
      "Dropping the order number from a line-grain fact, so orders can only be approximated by counting lines.",
      "Creating a one-column dim_order holding nothing but order_number, adding a join for no new information.",
      "Parking header attributes (channel, payment type) on a per-order dim_order instead of real or junk dimensions.",
      "Computing average order value with COUNT(*) on a line-grain fact.",
    ],
    triggerPhrases: [
      "order number on the fact table",
      "invoice number has no attributes",
      "count orders from line items",
      "average order value from order lines",
      "do I need a dim_order table",
      "transaction id in the fact table",
    ],
    companionTerms: ["fact-vs-dimension-table", "table-grain", "junk-dimension"],
    relatedTerms: ["transaction-fact-table", "fanout-join", "star-schema"],
    promptRule: "Keep header identifiers like order_number on the line-grain fact as a degenerate dimension and count transactions with COUNT(DISTINCT).",
    promptAvoid: "dropping transaction ids from line facts or building attribute-less dimension tables for them.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "Six order lines across three orders: counting rows treats lines as orders and halves average order value; the order_number kept on the fact counts and groups orders with no extra join.",
      leftTable: {
        name: "fct_order_lines",
        columns: ["line_id", "order_number", "sku", "amount"],
        rows: [
          ["L-1", "SO-1001", "A", 40],
          ["L-2", "SO-1001", "B", 20],
          ["L-3", "SO-1002", "A", 40],
          ["L-4", "SO-1003", "C", 15],
          ["L-5", "SO-1003", "D", 25],
          ["L-6", "SO-1003", "B", 20],
        ],
      },
      modes: [
        {
          id: "count-lines",
          label: "COUNT(*) as orders",
          sqlSnippet: "SELECT COUNT(*) AS orders, ROUND(SUM(amount) / COUNT(*), 2) AS avg_order_value\nFROM fct_order_lines;",
          outputColumns: ["orders", "avg_order_value"],
          outputRows: [[6, 26.67]],
          status: "error",
          metricReadout: { label: "Average order value", value: "26.67", delta: "-50%: lines counted as orders" },
          highlightRows: [0],
        },
        {
          id: "count-distinct",
          label: "COUNT(DISTINCT order_number)",
          sqlSnippet: "SELECT COUNT(DISTINCT order_number) AS orders,\n  ROUND(SUM(amount) / COUNT(DISTINCT order_number), 2) AS avg_order_value FROM fct_order_lines;",
          outputColumns: ["orders", "avg_order_value"],
          outputRows: [[3, 53.33]],
          status: "ok",
          metricReadout: { label: "Average order value", value: "53.33", delta: "160 across 3 real orders" },
        },
        {
          id: "group-by-dd",
          label: "GROUP BY order_number (no join)",
          sqlSnippet: "SELECT order_number, COUNT(*) AS lines, SUM(amount) AS order_total\nFROM fct_order_lines GROUP BY 1 ORDER BY 1;",
          outputColumns: ["order_number", "lines", "order_total"],
          outputRows: [
            ["SO-1001", 2, 60],
            ["SO-1002", 1, 40],
            ["SO-1003", 3, 60],
          ],
          status: "ok",
          metricReadout: { label: "Basket size", value: "1–3 lines per order", delta: "grouped on the fact itself; no dim_order needed" },
        },
      ],
    },
  },
  {
    slug: "role-playing-dimension",
    term: "Role-Playing Dimension",
    aka: ["role playing date", "dimension roles", "aliased dimension", "multiple date roles"],
    domain: "data-modeling-architecture",
    short: "One physical dimension, usually date, joined to a fact several times under roles like order and ship date.",
    definition: "A role-playing dimension is a single physical dimension referenced several times by one fact through different foreign keys, each reference playing a distinct role, such as order date, ship date and delivery date all pointing at dim_date. Each role is exposed as its own alias or view with role-prefixed column names, so users can filter shipped-in-December independently of ordered-in-December. Keeping one physical table guarantees every role uses the same calendar, while separate copies drift.",
    voiceLineage: {
      primaryVoice: "Ralph Kimball · Dimensional Modeling",
      voiceId: "kimball-inmon-linstedt",
      traditionNote: "A Kimball dimensional technique that lets one conformed dimension serve several roles in the same fact, separating the physical table from its logical uses through views or aliases.",
    },
    typicalValues: [
      "Date is the classic case: order and fulfillment facts often carry two to five date roles",
      "Other common roles: origin and destination airport, bill-to and ship-to customer, buyer and seller",
      "One physical table, one view or alias per role with prefixed columns (ship_fiscal_quarter)",
    ],
    implementationNotes: [
      "Join once per role with distinct aliases: `JOIN dim_date od ON f.order_date_key = od.date_key JOIN dim_date sd ON f.ship_date_key = sd.date_key`.",
      "Publish role views (`SELECT date_key AS ship_date_key, fiscal_quarter AS ship_fiscal_quarter FROM dim_date`) so BI fields are unambiguous.",
      "Declare each role as its own dimension path in the semantic layer so every metric names the date it filters on.",
      "Add a `relationships` test from each role key to `dim_date.date_key`.",
    ],
    antiPatterns: [
      "Copying dim_date into a physical table per role, which drift apart when one calendar gets fixed.",
      "Joining dim_date once and filtering every role through that join, so shipped-in-December silently means ordered-in-December.",
      "Exposing three BI fields all named fiscal_quarter and leaving users to guess the role.",
      "Joining with `ON d.date_key IN (f.order_date_key, f.ship_date_key)`, fanning each fact out once per matching role.",
    ],
    triggerPhrases: [
      "order date and ship date both join to date",
      "multiple date columns on fact table",
      "same dimension joined twice",
      "shipped in december report looks wrong",
      "bill to and ship to customer",
      "separate date table per role",
    ],
    companionTerms: ["conformed-dimension", "accumulating-snapshot-fact", "star-schema"],
    relatedTerms: ["enterprise-bus-matrix", "semantic-layer", "metricflow-semantic-models", "fanout-join"],
    promptRule: "Join one physical dimension once per role under distinct aliases or views with role-prefixed columns.",
    promptAvoid: "physical copies per role or one shared join that answers every role with the same key.",
    demoConfig: {
      archetype: "tree-hierarchy-split",
      caption: "One calendar used as order, ship and delivery date: physical copies drift, a single shared join answers every role with the order date, and aliased role views give each date its own key.",
      modes: [
        {
          id: "physical-copies",
          label: "Three physical date tables",
          root: {
            label: "fct_orders · three date keys",
            value: "three calendars to keep in sync",
            children: [
              { label: "dim_order_date (copy)", value: "FY27-Q2 starts Nov 1", badge: "fiscal fix applied" },
              { label: "dim_ship_date (copy)", value: "FY27-Q2 starts Oct 1", badge: "stale fiscal calendar" },
              { label: "dim_delivery_date (copy)", value: "FY27-Q2 starts Oct 1", badge: "stale fiscal calendar" },
            ],
          },
          reconciliationNote: "A fiscal-calendar fix landed in only one copy, so orders and shipments for the same quarter now disagree.",
        },
        {
          id: "single-join",
          label: "One shared join (bug)",
          root: {
            label: "fct_orders ⨝ dim_date ON order_date_key",
            value: "one join serving three roles",
            children: [
              { label: "Orders placed in Dec", value: "1,200", badge: "✓ order role" },
              { label: "Orders shipped in Dec", value: "1,200", badge: "wrong: filtered on order date" },
              { label: "Orders delivered in Dec", value: "1,200", badge: "wrong: filtered on order date" },
            ],
          },
          reconciliationNote: "The report reuses the order-date join for every role, so the shipped and delivered counts silently repeat the order count.",
        },
        {
          id: "role-views",
          label: "One dim_date, three role views",
          root: {
            label: "fct_orders",
            value: "one calendar, three roles",
            children: [
              {
                label: "dim_date AS order_date",
                value: "1,200 placed in Dec",
                badge: "✓ via order_date_key",
                children: [{ label: "order_fiscal_quarter", value: "FY27-Q2" }],
              },
              {
                label: "dim_date AS ship_date",
                value: "1,050 shipped in Dec",
                badge: "✓ via ship_date_key",
                children: [{ label: "ship_fiscal_quarter", value: "FY27-Q2" }],
              },
              {
                label: "dim_date AS delivery_date",
                value: "980 delivered in Dec",
                badge: "✓ via delivery_date_key",
                children: [{ label: "delivery_fiscal_quarter", value: "FY27-Q2" }],
              },
            ],
          },
          reconciliationNote: "Each role joins the same dim_date under its own alias with prefixed columns, so all roles share one calendar and filter their own key.",
        },
      ],
    },
  },
  {
    slug: "inmon-cif-3nf",
    term: "Inmon Corporate Information Factory (3NF)",
    aka: ["Inmon EDW", "CIF", "3NF enterprise warehouse", "top-down data warehouse", "hub-and-spoke EDW"],
    domain: "data-modeling-architecture",
    short: "Integrate all sources into one normalized enterprise warehouse first, then feed departmental marts from it.",
    definition: "The Corporate Information Factory builds a single integrated, subject-oriented enterprise warehouse in third normal form, then derives dependent dimensional marts from it for reporting. Integration and business rules are resolved once, centrally, so every mart starts from the same reconciled customer, product and account. The cost is a long runway before the first dashboard and a normalized core that analysts rarely query directly.",
    voiceLineage: {
      primaryVoice: "Bill Inmon · Enterprise DW",
      voiceId: "kimball-inmon-linstedt",
      traditionNote: "The top-down enterprise warehouse tradition: model the whole business as integrated normalized subject areas first and treat dimensional marts as downstream projections, the counterpoint to bottom-up bus-architecture delivery."
    },
    typicalValues: [
      "Core EDW in third normal form, organized by subject area (customer, product, account, order)",
      "Dependent marts are rebuilt from the EDW, never loaded straight from sources",
      "Integration rules (key mapping, code harmonization) live in one layer, not in each mart",
      "Commonly paired with an operational data store for near-real-time integrated lookups"
    ],
    implementationNotes: [
      "Model subject areas as normalized entities with enforced primary and foreign keys before building any mart.",
      "Centralize source-to-enterprise key mapping in cross-reference tables (`xref_customer(source_system, source_id, customer_id)`).",
      "Build marts as star schemas selected from the EDW (`CREATE TABLE mart.fct_sales AS SELECT … FROM edw.order_line JOIN edw.customer …`).",
      "Keep history in the EDW with effective-dated rows so marts can be rebuilt for any period.",
      "Deliver one subject area end to end early so the program shows value before the full enterprise model is done."
    ],
    antiPatterns: [
      "Pointing BI tools directly at the 3NF core and writing ten-join queries for every dashboard.",
      "Loading marts straight from source systems, which reintroduces the inconsistent definitions the EDW exists to remove.",
      "Attempting the complete enterprise model before shipping anything, so the program stalls for quarters.",
      "Calling a staging copy of source tables a 3NF EDW when no cross-source integration has been done."
    ],
    triggerPhrases: [
      "single version of the truth warehouse",
      "top-down enterprise data warehouse",
      "inmon versus kimball",
      "normalized enterprise warehouse design",
      "integrate every source system first",
      "corporate information factory"
    ],
    companionTerms: ["star-schema", "conformed-dimension", "entity-resolution-mdm"],
    relatedTerms: ["data-vault-hub-link-sat", "enterprise-bus-matrix", "mixed-model-arts", "conceptual-logical-physical", "surrogate-vs-natural-key"],
    promptRule: "Integrate sources into a normalized, subject-oriented core with central key mapping, then build dimensional marts from that core.",
    promptAvoid: "loading marts directly from sources or pointing BI at the 3NF core.",
    demoConfig: {
      archetype: "architecture-tradeoff-dial",
      caption: "Pick a workload preset and move the priority sliders to see when a top-down 3NF warehouse beats a Kimball bus or a Data Vault, and what it costs in time to first dashboard.",
      axes: ["Enterprise integration", "Time to first dashboard", "BI query simplicity", "Absorbing new sources", "Audit & lineage"],
      options: [
        { id: "kimball", label: "Kimball bus (conformed stars)", scores: [70, 85, 90, 50, 55], bestFor: "Incremental delivery of business-process marts tied together by conformed dimensions", avoidWhen: "Dozens of conflicting sources must be reconciled before any reporting is trusted" },
        { id: "inmon", label: "Inmon CIF (3NF EDW + marts)", scores: [90, 25, 45, 45, 80], bestFor: "One integrated enterprise core feeding many dependent marts", avoidWhen: "The business needs dashboards this quarter or sources reshape frequently" },
        { id: "vault", label: "Data Vault + marts", scores: [70, 35, 30, 90, 95], bestFor: "Many volatile sources and strict, insert-only audit history", avoidWhen: "A small team with a handful of stable sources" }
      ],
      presets: [
        { id: "dept-dashboards", label: "Sales and finance dashboards this quarter", recommendedOptionId: "kimball", rationale: "Speed to value and simple BI queries dominate; conformed customer and date dimensions keep the two marts consistent." },
        { id: "enterprise-core", label: "Bank-wide customer and account view", recommendedOptionId: "inmon", rationale: "Many systems describe the same customer differently; resolving that once in an integrated normalized core is the whole point." },
        { id: "volatile-sources", label: "New sources monthly, full audit trail", recommendedOptionId: "vault", rationale: "Hubs and satellites absorb new or reshaped sources without refactoring and keep every load reproducible." }
      ]
    }
  },
  {
    slug: "data-vault-hub-link-sat",
    term: "Data Vault 2.0 (Hubs, Links, Satellites)",
    aka: ["Data Vault", "DV2", "raw vault", "hub link satellite", "business vault"],
    domain: "data-modeling-architecture",
    short: "Business-key hubs, relationship links and insert-only satellites, so new sources plug in without refactors.",
    definition: "Data Vault separates what is stable from what changes: hubs hold unique business keys, links hold relationships between hubs, and satellites hold descriptive attributes with full insert-only history per source. Because new sources add satellites rather than altering existing tables, the raw vault absorbs change and stays auditable. Business rules and query-friendly shapes are applied downstream in a business vault and in dimensional marts.",
    voiceLineage: {
      primaryVoice: "Dan Linstedt · Data Vault",
      voiceId: "kimball-inmon-linstedt",
      traditionNote: "An enterprise warehousing method that splits keys, relationships and context into separate insert-only structures, trading query convenience for auditability and resilience to source change."
    },
    typicalValues: [
      "Every hub, link and satellite row carries `load_dts` and `record_source`",
      "Hash keys from normalized business keys, for example `MD5(UPPER(TRIM(customer_no)))`",
      "Satellites detect change with a `hashdiff` over descriptive columns and insert only when it differs",
      "Usually one satellite per source system and rate of change, not one per entity"
    ],
    implementationNotes: [
      "Identify true business keys first; hub on the key the business uses, not a source system's surrogate id.",
      "Load hubs with insert-only dedup: `INSERT INTO hub_customer SELECT … WHERE hk_customer NOT IN (SELECT hk_customer FROM hub_customer)`.",
      "Compute `hashdiff` over the satellite's descriptive columns and insert a new row only when it changes from the latest one.",
      "Keep soft business rules out of the raw vault; apply them in business-vault tables or point-in-time (PIT) and bridge helpers.",
      "Serve consumers from star-schema marts or views built on PIT tables, never from raw hubs and satellites."
    ],
    antiPatterns: [
      "Creating one hub per source system for the same business concept, which defeats integration.",
      "Updating satellite rows in place, destroying the audit history the method exists to keep.",
      "Exposing raw hubs, links and satellites to analysts, who then write twelve-join queries.",
      "Hashing business keys without normalizing case and whitespace, producing duplicate hub rows.",
      "Choosing Data Vault for two stable sources and a small team, where the table count is pure overhead."
    ],
    triggerPhrases: [
      "hubs links and satellites",
      "data vault model design",
      "audit every source change",
      "insert only warehouse history",
      "adding sources breaks the model",
      "hash keys for business keys"
    ],
    companionTerms: ["surrogate-key-hashing", "inmon-cif-3nf", "star-schema"],
    relatedTerms: ["bi-temporal-modeling", "mixed-model-arts", "surrogate-vs-natural-key", "entity-resolution-mdm", "scd-type-2"],
    promptRule: "Hub on normalized business keys, relate hubs with links, keep insert-only per-source satellites with hashdiff, and serve marts downstream.",
    promptAvoid: "source-keyed hubs, in-place satellite updates and querying the raw vault directly.",
    demoConfig: {
      archetype: "tree-hierarchy-split",
      caption: "The same customer and order data as one wide source table, as a raw vault, after adding a second source, and with the common source-keyed-hub mistake. Watch the table counts and badges.",
      modes: [
        {
          id: "source-shaped",
          label: "Wide source table",
          root: {
            label: "crm_orders (as delivered)",
            value: "one wide table",
            children: [
              { label: "Business keys", value: "2 columns", children: [{ label: "customer_no", value: "CRM customer number" }, { label: "order_no", value: "order number" }] },
              { label: "Customer attributes", value: "5 columns", badge: "overwritten on change", children: [{ label: "name, email, segment, region, tier", value: "old values lost" }] },
              { label: "Order attributes", value: "5 columns", badge: "different change rate", children: [{ label: "status, amount, currency, channel, ordered_at", value: "updated as status moves" }] },
              { label: "Load metadata", value: "2 columns", children: [{ label: "extracted_at, batch_id", value: "overwritten each load" }] }
            ]
          },
          reconciliationNote: "Keys, two change rates and load metadata share one row, so an email change overwrites the old value and nothing records which load changed it."
        },
        {
          id: "raw-vault",
          label: "Raw vault",
          root: {
            label: "Raw vault: customer + order",
            value: "5 tables",
            children: [
              { label: "Hubs", value: "2 tables", badge: "business keys ✓", children: [{ label: "hub_customer", value: "hk_customer, customer_no, load_dts, record_source" }, { label: "hub_order", value: "hk_order, order_no, load_dts, record_source" }] },
              { label: "Links", value: "1 table", children: [{ label: "link_customer_order", value: "hk_customer_order, hk_customer, hk_order, load_dts" }] },
              { label: "Satellites", value: "2 tables", badge: "insert-only ✓", children: [{ label: "sat_customer_crm", value: "hk_customer, load_dts, hashdiff, name, email, segment" }, { label: "sat_order_crm", value: "hk_order, load_dts, hashdiff, status, amount" }] }
            ]
          },
          reconciliationNote: "Keys, relationships and descriptive history are separated; every attribute change is a new satellite row stamped with load_dts and record_source."
        },
        {
          id: "add-source",
          label: "Add a web-shop source",
          root: {
            label: "Raw vault after onboarding the shop",
            value: "6 tables",
            children: [
              { label: "Hubs", value: "2 tables", badge: "unchanged ✓", children: [{ label: "hub_customer", value: "shop rows map to the same customer_no" }, { label: "hub_order", value: "unchanged" }] },
              { label: "Links", value: "1 table", badge: "unchanged ✓", children: [{ label: "link_customer_order", value: "shop orders add rows, not columns" }] },
              { label: "Satellites", value: "3 tables", badge: "one new sat ✓", children: [{ label: "sat_customer_crm", value: "unchanged" }, { label: "sat_order_crm", value: "unchanged" }, { label: "sat_customer_shop", value: "new: loyalty_tier, marketing_opt_in" }] }
            ]
          },
          reconciliationNote: "The new source adds one satellite and new rows; no existing table is altered, so downstream loads keep running."
        },
        {
          id: "source-key-hubs",
          label: "Hubs per source key (mistake)",
          root: {
            label: "Vault keyed on source ids",
            value: "one customer, two hubs",
            children: [
              { label: "Hubs", value: "3 tables", badge: "customer split in two", children: [{ label: "hub_customer_crm", value: "keyed on crm_id" }, { label: "hub_customer_shop", value: "keyed on shop_user_id" }, { label: "hub_order", value: "hk_order, order_no" }] },
              { label: "Links", value: "1 table", children: [{ label: "link_customer_order", value: "points at the CRM hub only" }] },
              { label: "Satellites", value: "3 tables", children: [{ label: "sat_customer_crm", value: "hangs off hub_customer_crm" }, { label: "sat_customer_shop", value: "hangs off hub_customer_shop" }, { label: "sat_order_crm", value: "hk_order, hashdiff, status" }] }
            ]
          },
          reconciliationNote: "Hubbing on each system's surrogate id gives one business concept two hubs; integration moves into ad hoc mapping joins in every mart."
        }
      ]
    }
  },
  {
    slug: "mixed-model-arts",
    term: "Mixed Model Arts (Fit-for-Purpose Modeling)",
    aka: ["fit-for-purpose modeling", "polyglot data modeling", "use-case-driven modeling", "MMA data modeling"],
    domain: "data-modeling-architecture",
    short: "Pick the modeling shape per use case (star, vault, wide table, event stream) instead of one dogma.",
    definition: "Mixed Model Arts treats relational, dimensional, Data Vault, wide-table and event-stream modeling as tools to be combined, chosen by the question each consumer asks. A single platform commonly holds an auditable integration layer, conformed star schemas for reporting, wide feature tables for ML and an event stream for journey analysis. The discipline is deciding deliberately, documenting why, and keeping shared definitions consistent across the shapes.",
    voiceLineage: {
      primaryVoice: "Joe Reis · Practical Data Modeling",
      voiceId: "joe-reis",
      traditionNote: "A pragmatic modeling stance that borrows from every established school and picks the shape per workload, reacting against both modeling dogma and the abandonment of modeling altogether."
    },
    typicalValues: [
      "Start from the consumer question and access pattern, then pick the shape",
      "One shared integration layer, several purpose-built serving shapes on top",
      "Shared entities (customer, product, date) keep one key and one definition across every shape",
      "Write the chosen technique and the reason in each model's docs"
    ],
    implementationNotes: [
      "List consumers and their dominant questions (KPI slicing, ML training, sequence analysis, audit) before designing tables.",
      "Keep integration in one layer (normalized or vault) and derive star, wide and event shapes from it with `ref()`-style lineage.",
      "Reuse one surrogate key per shared entity across stars, wide tables and activity streams so they can be joined back.",
      "Add a `meta: {modeling_pattern: star | obt | activity | vault}` tag to model YAML so reviewers can check fit.",
      "Revisit the choice when a consumer's access pattern changes rather than bolting new columns onto the wrong shape."
    ],
    antiPatterns: [
      "Forcing every use case into a star schema, including event-sequence questions that need ordered activity data.",
      "Building one giant wide table per team with private definitions of the same metric.",
      "Mixing patterns ad hoc with no shared keys, so the star, the feature table and the event stream disagree on who a customer is.",
      "Skipping modeling entirely and letting each dashboard query raw source tables."
    ],
    triggerPhrases: [
      "which data model should i use",
      "star schema or one big table",
      "one modeling approach for everything",
      "modeling for bi and ml",
      "pick the right data model",
      "data modeling is dead"
    ],
    companionTerms: ["star-schema", "one-big-table-obt", "activity-schema", "conceptual-logical-physical"],
    relatedTerms: ["data-vault-hub-link-sat", "inmon-cif-3nf", "graph-data-modeling", "conformed-dimension", "table-grain"],
    promptRule: "Pick the modeling shape per consumer question and access pattern, and keep shared entity keys and definitions identical across shapes.",
    promptAvoid: "one-size-fits-all modeling dogma or unmodeled raw-table querying.",
    demoConfig: {
      archetype: "architecture-tradeoff-dial",
      caption: "Switch the use-case preset and the recommended shape changes: star for shared KPIs, wide table for ML features, activity stream for journeys, vault for messy integration.",
      axes: ["BI query simplicity", "Conformed cross-team metrics", "Source change absorption", "Wide ML feature tables", "Behavioral sequence analysis"],
      options: [
        { id: "star", label: "Dimensional star schema", scores: [85, 90, 55, 60, 40], bestFor: "Shared KPIs sliced by conformed dimensions", avoidWhen: "The question is about ordered sequences of customer behavior" },
        { id: "vault", label: "Data Vault", scores: [25, 70, 95, 25, 20], bestFor: "Integrating many changing sources with full audit history", avoidWhen: "Analysts need to query it directly" },
        { id: "obt", label: "One Big Table", scores: [95, 40, 25, 90, 35], bestFor: "One grain, one consumer, ML training sets", avoidWhen: "Several teams need the same metric at different grains" },
        { id: "activity", label: "Activity stream", scores: [45, 55, 60, 45, 95], bestFor: "Journey and funnel questions across many event types", avoidWhen: "Finance needs balance-sheet style snapshots" }
      ],
      presets: [
        { id: "exec-kpis", label: "Company KPIs shared by finance and sales", recommendedOptionId: "star", rationale: "Both teams slice the same revenue by the same customer and date dimensions; conformance matters more than any single query's convenience." },
        { id: "churn-features", label: "Churn model training table", recommendedOptionId: "obt", rationale: "A model wants one row per customer-month with every feature as a column, derived from the governed layer." },
        { id: "journey", label: "Pages viewed before a first purchase", recommendedOptionId: "activity", rationale: "Ordered, cross-event questions are natural on one time-ordered activity stream and painful across many fact tables." },
        { id: "acquisitions", label: "Integrating three acquired CRMs", recommendedOptionId: "vault", rationale: "Three shifting sources with overlapping customers need insert-only, source-tagged history before any mart is trustworthy." }
      ]
    }
  },
  {
    slug: "conceptual-logical-physical",
    term: "Conceptual, Logical & Physical Models",
    aka: ["conceptual model", "logical data model", "physical data model", "three levels of data modeling", "CDM LDM PDM"],
    domain: "data-modeling-architecture",
    short: "Agree on business entities first, then platform-neutral attributes and keys, then engine-specific tables.",
    definition: "Data models are refined in three passes: a conceptual model names business entities and how they relate, a logical model adds attributes, keys and cardinality without committing to a technology, and a physical model maps that design onto a specific engine with types, keys, partitioning and materialization. Each level answers a different audience, from business stakeholders to engineers. Skipping straight to physical tables is how teams end up with columns nobody can define.",
    voiceLineage: {
      primaryVoice: "Joe Reis · Practical Data Modeling",
      voiceId: "joe-reis",
      traditionNote: "The classic three-level progression of data modeling, reframed for modern analytics teams as a way to anchor tables in agreed business meaning before optimizing for any engine."
    },
    typicalValues: [
      "Conceptual: a handful of entities and verbs on one page, reviewed with business owners",
      "Logical: every attribute has a definition, a key role and a cardinality",
      "Physical: types, clustering or partition keys and materialization chosen per engine",
      "One conceptual model can map to several physical models (OLTP schema, warehouse star, event stream)"
    ],
    implementationNotes: [
      "Run a short session with domain owners to name entities and relationships (`Customer places Order`) before writing any SQL.",
      "Write the logical model as entity and attribute definitions with keys in a shared doc or model YAML descriptions.",
      "Derive physical tables from the logical model and record the mapping (`dim_customer` implements `Customer`).",
      "Choose physical details last: types, `CLUSTER BY`, surrogate keys and table versus view materialization.",
      "Keep column descriptions in model YAML so the logical meaning travels with the physical table."
    ],
    antiPatterns: [
      "Generating warehouse DDL straight from source tables with no agreed entity definitions.",
      "Putting engine-specific types and partitioning into what is presented as a business-facing model.",
      "Treating the physical model as the only model, so a migration to another engine loses the design intent.",
      "Leaving cardinality implicit, so many-to-many relationships surface later as fanout bugs."
    ],
    triggerPhrases: [
      "where do i start data modeling",
      "conceptual versus logical model",
      "nobody knows what this column means",
      "entity relationship diagram first",
      "logical model before ddl",
      "design tables from business requirements"
    ],
    companionTerms: ["table-grain", "mixed-model-arts", "star-schema"],
    relatedTerms: ["inmon-cif-3nf", "bridge-table-many-to-many", "surrogate-vs-natural-key", "fact-vs-dimension-table"],
    promptRule: "Name entities and relationships first, define attributes and keys platform-neutrally second, and only then choose engine-specific tables and types.",
    promptAvoid: "writing DDL from source tables before entities and definitions are agreed.",
    demoConfig: {
      archetype: "tree-hierarchy-split",
      caption: "Step through the same order-to-cash model at conceptual, logical and physical levels, then see what happens when a team skips straight to tables.",
      modes: [
        {
          id: "conceptual",
          label: "Conceptual",
          root: {
            label: "Order-to-cash (conceptual)",
            value: "entities and relationships",
            children: [
              { label: "Customer", value: "places Orders" },
              { label: "Order", value: "belongs to one Customer, contains Products" },
              { label: "Product", value: "appears on many Orders" }
            ]
          },
          reconciliationNote: "Names and relationships only, agreed with business owners; no attributes, keys or technology yet."
        },
        {
          id: "logical",
          label: "Logical",
          root: {
            label: "Order-to-cash (logical)",
            value: "attributes, keys, cardinality",
            children: [
              { label: "Customer", value: "PK customer_id", children: [{ label: "email", value: "required, unique" }, { label: "segment", value: "enumerated: smb, mid, enterprise" }] },
              { label: "Order", value: "PK order_id, FK customer_id", children: [{ label: "ordered_at", value: "timestamp, required" }, { label: "status", value: "enumerated" }] },
              { label: "Order Line", value: "PK order_id + line_no", badge: "resolves many-to-many ✓", children: [{ label: "product_id", value: "FK to Product" }, { label: "quantity", value: "positive integer" }] },
              { label: "Product", value: "PK product_id", children: [{ label: "sku", value: "required, unique" }] }
            ]
          },
          reconciliationNote: "Platform-neutral: every attribute has a definition and key role, and Order Line resolves the Order-to-Product many-to-many."
        },
        {
          id: "physical",
          label: "Physical (Snowflake)",
          root: {
            label: "Order-to-cash (physical)",
            value: "tables, types, clustering",
            children: [
              { label: "dim_customer", value: "customer_sk NUMBER, email VARCHAR, segment VARCHAR" },
              { label: "fct_order_line", value: "grain: one order line", badge: "grain declared ✓", children: [{ label: "order_date", value: "DATE, CLUSTER BY key" }, { label: "net_amount", value: "NUMBER(12,2)" }] },
              { label: "dim_product", value: "product_sk NUMBER, sku VARCHAR" }
            ]
          },
          reconciliationNote: "Engine-specific choices: surrogate keys, types, clustering and a dimensional shape; Order folds into the order-line fact grain."
        },
        {
          id: "tables-first",
          label: "Tables first (skipped levels)",
          root: {
            label: "Order-to-cash (DDL copied from source)",
            value: "source-named tables, no model",
            children: [
              { label: "tbl_cust_v2", value: "cust_id, cust_typ, flag_a", badge: "meaning unknown" },
              { label: "ord_hdr", value: "ord_id, cust_ref, amt", badge: "amt includes tax?" },
              { label: "ord_dtl_new", value: "ord_id, itm, qty", badge: "duplicate of ord_dtl?" }
            ]
          },
          reconciliationNote: "Without an agreed conceptual and logical model nobody can say whether cust_typ is a segment or a tier, so every consumer guesses differently."
        }
      ]
    }
  },
  {
    slug: "one-big-table-obt",
    term: "One Big Table (OBT) Denormalization",
    aka: ["OBT", "wide table", "flat table", "denormalized table", "big wide table"],
    domain: "data-modeling-architecture",
    short: "Pre-join facts and dimension attributes into one wide table at one grain so consumers query without joins.",
    definition: "One Big Table flattens a fact and its dimension attributes into a single wide table at a declared grain, so BI tools, notebooks and ML pipelines read it with no joins. Columnar warehouses make wide tables cheap to scan because only referenced columns are read. The trade-off is that attribute changes force rewrites, and the table only answers questions at its own grain, so it works best as a serving layer built from a governed model.",
    voiceLineage: {
      primaryVoice: "Joe Reis · Practical Data Modeling",
      voiceId: "joe-reis",
      traditionNote: "A pragmatic denormalization pattern that gained ground once columnar cloud warehouses made wide scans cheap, framed as a serving shape chosen deliberately rather than a replacement for modeling."
    },
    typicalValues: [
      "Exactly one declared grain per wide table (one row per order, or per customer-day)",
      "Built from conformed facts and dimensions, not from raw sources",
      "Usually rebuilt in full or by partition, since dimension attribute changes touch historical rows",
      "Columnar engines read only the referenced columns, so width costs storage more than scan time"
    ],
    implementationNotes: [
      "State the grain in the model YAML and enforce it with `unique` and `not_null` tests on the grain key.",
      "Build the wide table from the star: `SELECT f.*, c.segment, c.region, p.category FROM fct_orders f JOIN dim_customer c USING (customer_sk) JOIN dim_product p USING (product_sk)`.",
      "Decide whether dimension attributes are as-of-event (join SCD2 on the event date) or current, and name columns accordingly.",
      "Partition or cluster by the main filter date so full refreshes can run partition by partition.",
      "Keep metrics at other grains out; build a second wide table rather than mixing grains in one."
    ],
    antiPatterns: [
      "Putting order-level and line-level measures in one wide table, so SUM double counts.",
      "Building the wide table straight from raw sources with no star or integration layer underneath.",
      "Mixing current and as-of-event attributes in the same table without saying which is which.",
      "Copying the same metric logic into several team-specific wide tables until the numbers diverge."
    ],
    triggerPhrases: [
      "just give me one flat table",
      "denormalize everything into one table",
      "wide table for the dashboard",
      "too many joins for analysts",
      "flat table for ml features",
      "one big table versus star schema"
    ],
    companionTerms: ["table-grain", "star-schema", "fanout-join"],
    relatedTerms: ["mixed-model-arts", "scd-type-2", "columnar-vs-row-storage", "semantic-layer", "view-vs-table-vs-ephemeral"],
    promptRule: "Build wide tables at one declared grain from a governed star, and state whether each attribute is current or as-of-event.",
    promptAvoid: "mixing grains in one wide table or building it straight from raw sources.",
    demoConfig: {
      archetype: "architecture-tradeoff-dial",
      caption: "Compare a pure wide table, a pure star and a star with wide serving tables on top; switch presets to see when flattening helps and when it bites.",
      axes: ["Analyst query simplicity", "Attribute change handling", "Multi-grain metric safety", "ML feature readiness", "Pipeline simplicity"],
      options: [
        { id: "hybrid", label: "Star core + wide serving tables", scores: [90, 80, 80, 85, 40], bestFor: "Governed definitions with flat tables for BI and ML consumers", avoidWhen: "One small team where a second layer is pure overhead" },
        { id: "obt", label: "One Big Table only", scores: [95, 30, 30, 90, 75], bestFor: "A single team, a single grain, a single dashboard or model", avoidWhen: "Attributes change often or metrics live at several grains" },
        { id: "star", label: "Star schema only", scores: [75, 85, 85, 55, 65], bestFor: "Many metrics at several grains sliced by shared dimensions", avoidWhen: "Consumers cannot or will not write joins and there is no semantic layer" }
      ],
      presets: [
        { id: "governed-serving", label: "Governed core with BI and ML consumers", recommendedOptionId: "hybrid", rationale: "Keep one star for definitions and history, then publish wide tables per grain so consumers never join." },
        { id: "single-team", label: "One team, one dashboard, order grain", recommendedOptionId: "obt", rationale: "With one grain and one consumer, a wide table is the simplest thing that is correct." },
        { id: "many-grains", label: "Order and line metrics, changing attributes", recommendedOptionId: "star", rationale: "Separate facts per grain and SCD dimensions prevent double counting and expensive rewrites when attributes change." }
      ]
    }
  },
  {
    slug: "medallion-architecture",
    term: "Medallion Architecture (Bronze / Silver / Gold)",
    aka: ["medallion", "bronze silver gold", "multi-hop architecture", "raw cleaned curated layers"],
    domain: "data-modeling-architecture",
    short: "Land raw data untouched (bronze), clean and conform it (silver), then publish business-ready tables (gold).",
    definition: "Medallion architecture organizes a lakehouse into three refinement layers: bronze keeps source data as delivered, silver deduplicates, types, validates and conforms it, and gold publishes business-level aggregates and marts. Because bronze retains the raw history, any bug in silver or gold logic can be fixed and replayed without going back to the source. The layers are a convention for quality and replayability, not a data model in themselves.",
    voiceLineage: {
      primaryVoice: "Joe Reis · Lakehouse Patterns",
      voiceId: "joe-reis",
      traditionNote: "A layering convention popularized on lakehouse platforms that restates the long-standing raw, cleaned and presentation staging tiers in lifecycle terms of progressive refinement and replay."
    },
    typicalValues: [
      "Bronze: append-only, schema-on-read or loose schema, with ingestion metadata (`_loaded_at`, `_source_file`)",
      "Silver: one row per business entity or event, deduplicated, typed and tested",
      "Gold: aggregates and marts shaped for a consumer, often dimensional",
      "Bronze retention set long enough to rebuild silver and gold from scratch"
    ],
    implementationNotes: [
      "Ingest into bronze without transformation and add ingestion columns (`_loaded_at`, `_source_file`, `_batch_id`).",
      "In silver, deduplicate retried deliveries with `QUALIFY ROW_NUMBER() OVER (PARTITION BY order_id ORDER BY _loaded_at DESC) = 1` and cast types.",
      "Route rows that fail validation to a quarantine table instead of dropping them silently.",
      "Build gold only from silver, never from bronze, and declare each gold table's grain.",
      "Make silver and gold rebuilds idempotent so a logic fix can be replayed from bronze for any date range."
    ],
    antiPatterns: [
      "Cleaning and reshaping data on ingest so bronze no longer holds what the source actually sent.",
      "Letting gold tables read bronze directly, which skips deduplication and conformance.",
      "Treating bronze, silver and gold as the data model and skipping grain and entity design inside them.",
      "Adding extra numbered layers (silver_2, gold_final) instead of clear model responsibilities."
    ],
    triggerPhrases: [
      "bronze silver gold layers",
      "raw cleaned curated zones",
      "how to layer a lakehouse",
      "replay bad transformation from raw",
      "where should data cleaning happen",
      "multi-hop pipeline design"
    ],
    companionTerms: ["lakehouse-architecture", "staging-intermediate-marts", "idempotency"],
    relatedTerms: ["backfill", "schema-on-read-vs-write", "qualify-deduplication", "acid-table-formats", "data-engineering-lifecycle"],
    promptRule: "Keep bronze raw and append-only, clean and conform in silver, build gold only from silver, and make rebuilds replayable from bronze.",
    promptAvoid: "transforming on ingest or reading bronze directly into gold.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "Three scenarios on the same bronze, silver and gold graph: replaying a silver fix from bronze, gold skipping silver, and a bronze layer that cleaned data on ingest.",
      nodes: [
        { id: "src_ord", label: "orders_api", layer: "Source" },
        { id: "src_crm", label: "crm_export", layer: "Source" },
        { id: "brz_ord", label: "bronze_orders", layer: "Bronze" },
        { id: "brz_crm", label: "bronze_crm", layer: "Bronze" },
        { id: "slv_ord", label: "silver_orders", layer: "Silver" },
        { id: "slv_cust", label: "silver_cust", layer: "Silver" },
        { id: "gold", label: "gold_daily_rev", layer: "Gold" },
        { id: "dash", label: "revenue_dash", layer: "Serving" }
      ],
      edges: [
        { from: "src_ord", to: "brz_ord" },
        { from: "src_crm", to: "brz_crm" },
        { from: "brz_ord", to: "slv_ord" },
        { from: "brz_crm", to: "slv_cust" },
        { from: "slv_ord", to: "gold" },
        { from: "slv_cust", to: "gold" },
        { from: "gold", to: "dash" }
      ],
      scenarios: [
        {
          id: "replay-from-bronze",
          label: "Silver fix replayed from bronze",
          nodeStates: { src_ord: "healthy", src_crm: "healthy", brz_ord: "healthy", brz_crm: "healthy", slv_ord: "replaying", slv_cust: "healthy", gold: "replaying", dash: "healthy" },
          summaryMetric: { label: "Source re-extracts needed", value: "0" },
          explanation: "A timezone bug in silver_orders is fixed and silver plus gold are rebuilt from bronze; the dashboard keeps serving the old version until the rebuilt gold table is swapped in."
        },
        {
          id: "gold-reads-bronze",
          label: "Gold reads bronze (layer skipped)",
          nodeStates: { src_ord: "healthy", src_crm: "healthy", brz_ord: "healthy", brz_crm: "healthy", slv_ord: "skipped", slv_cust: "skipped", gold: "failed", dash: "degraded" },
          summaryMetric: { label: "Retried API deliveries in gold", value: "counted twice" },
          explanation: "Gold aggregates bronze directly, so retried order deliveries are never deduplicated and CRM customer ids are never conformed; daily revenue is inflated and region splits are wrong."
        },
        {
          id: "clean-on-ingest",
          label: "Bronze cleaned on ingest",
          nodeStates: { src_ord: "replaying", src_crm: "healthy", brz_ord: "failed", brz_crm: "healthy", slv_ord: "degraded", slv_cust: "healthy", gold: "degraded", dash: "degraded" },
          summaryMetric: { label: "History recoverable", value: "only the API's retention window" },
          explanation: "Bronze applied buggy cleaning at load time and kept no raw copy, so bronze itself is wrong; silver and gold inherit the bad values and the fix needs a re-extract from the orders API, which only retains recent history."
        }
      ]
    }
  },
  {
    slug: "data-mesh-domain-ownership",
    term: "Data Mesh & Domain-Oriented Data Products",
    aka: ["data mesh", "data products", "domain-owned data", "federated data ownership"],
    domain: "data-modeling-architecture",
    short: "Domain teams own and publish their data as products on a shared self-serve platform under federated governance.",
    definition: "Data mesh moves ownership of analytical data from a central team to the business domains that produce it, with each domain publishing data products that have owners, contracts and service levels. It depends on a self-serve platform that makes publishing cheap and on federated governance that keeps cross-domain keys and policies consistent. It is an organizational operating model as much as an architecture, and it only pays off when the central team has become the bottleneck.",
    voiceLineage: {
      primaryVoice: "Joe Reis · Data Architecture",
      voiceId: "joe-reis",
      traditionNote: "A socio-technical architecture that applies domain-driven design and product thinking to analytical data, discussed in lifecycle terms as an ownership and platform decision rather than a tool choice."
    },
    typicalValues: [
      "Every data product has a named owning team, a published contract and a freshness or quality objective",
      "A platform team provides templates for storage, CI, access control and catalog registration",
      "Global standards cover shared entity keys, identifiers, privacy classification and interoperability",
      "Usually considered once a central data team becomes the queue for many domains"
    ],
    implementationNotes: [
      "Start with one or two domains that already have engineering capacity and a clear consumer.",
      "Publish each product with an enforced schema contract and an owner in the catalog.",
      "Expose only public, versioned interfaces across domains and keep internal models private.",
      "Define global keys (customer, product) and policy tags centrally and check them in CI.",
      "Track product health (freshness, test pass rate, consumers) in one shared view."
    ],
    antiPatterns: [
      "Declaring a mesh by renaming schemas per department while one central team still builds everything.",
      "Letting each domain invent its own customer key, so cross-domain joins break.",
      "Adopting mesh in a small company with one data team, adding coordination cost with no bottleneck to remove.",
      "Publishing domain tables with no contract, owner or quality objective and calling them products."
    ],
    triggerPhrases: [
      "central data team is a bottleneck",
      "domains should own their data",
      "should we adopt data mesh",
      "data as a product ownership",
      "federated data governance model",
      "decentralize the data warehouse"
    ],
    companionTerms: ["data-contract", "dbt-mesh-public-models", "conformed-dimension"],
    relatedTerms: ["model-contracts-enforced", "lakehouse-architecture", "freshness-sla", "self-serve-analytics-guardrails", "de-undercurrents"],
    promptRule: "Assign each data product a domain owner, an enforced contract and a quality objective, and standardize shared keys and policies centrally.",
    promptAvoid: "renaming schemas per team and calling it a mesh, or adopting it without a platform or bottleneck.",
    demoConfig: {
      archetype: "architecture-tradeoff-dial",
      caption: "Compare a central data team, hub-and-spoke and a full data mesh; switch org-size presets to see where decentralizing ownership pays off and where it adds cost.",
      axes: ["Domain context & ownership", "Cross-domain consistency", "Scales with team count", "Low platform prerequisites", "Time to stand up"],
      options: [
        { id: "hub", label: "Hub-and-spoke (central platform, embedded analysts)", scores: [70, 75, 65, 55, 60], bestFor: "Growing orgs where domains need context but the platform is still forming", avoidWhen: "Dozens of domains already queue behind the hub" },
        { id: "central", label: "Central data team", scores: [35, 85, 30, 85, 85], bestFor: "Small companies and a single data team", avoidWhen: "The central backlog blocks many product teams" },
        { id: "mesh", label: "Data mesh (domain-owned products)", scores: [90, 55, 90, 20, 25], bestFor: "Many autonomous domains on a mature self-serve platform", avoidWhen: "There is no platform team or only one data team" }
      ],
      presets: [
        { id: "mid-size", label: "Eight product teams, platform still forming", recommendedOptionId: "hub", rationale: "Embedded analysts bring domain context while a central platform keeps keys and tooling consistent until self-serve matures." },
        { id: "small", label: "One data team of six people", recommendedOptionId: "central", rationale: "There is no bottleneck to remove; a central team is faster and more consistent." },
        { id: "large", label: "Forty domains blocked on a central queue", recommendedOptionId: "mesh", rationale: "Ownership has to move to the domains, and a mature platform makes publishing products cheap enough to work." }
      ]
    }
  },
  {
    slug: "oltp-vs-olap",
    term: "OLTP vs. OLAP Workloads",
    aka: ["OLTP vs OLAP", "transactional vs analytical", "operational vs analytical database", "row store vs warehouse"],
    domain: "data-modeling-architecture",
    short: "Transactional systems serve many small reads and writes; analytical systems scan and aggregate large history.",
    definition: "OLTP workloads issue many small, latency-sensitive reads and writes keyed by id, so they favor row-oriented storage, indexes and normalized schemas. OLAP workloads scan and aggregate millions of rows across few columns, so they favor columnar storage, compression and denormalized shapes. Running heavy analytics on the transactional primary competes with application traffic, which is why analytical copies are usually fed by CDC or batch loads.",
    voiceLineage: {
      primaryVoice: "Martin Kleppmann · Data Systems",
      voiceId: "martin-kleppmann",
      traditionNote: "The storage-engine view of data systems: access patterns, not data size alone, decide between row-oriented transactional engines and column-oriented analytical engines fed from them."
    },
    typicalValues: [
      "OLTP queries touch a few rows by primary key or index; OLAP queries scan many rows and few columns",
      "Analytical copies are commonly fed by log-based CDC or scheduled batch extracts",
      "Freshness of the analytical copy is a design choice: minutes for CDC, hours for batch",
      "Normalized schemas on the OLTP side, dimensional or wide shapes on the OLAP side"
    ],
    implementationNotes: [
      "Profile the query mix first: point lookups and single-row writes versus scans with `GROUP BY` over history.",
      "Replicate OLTP tables to the warehouse with log-based CDC rather than running reports on the primary.",
      "If reports must hit the OLTP database, route them to a read replica with statement timeouts.",
      "Model the analytical copy for scans (facts and dimensions or wide tables), not as a mirror of the app schema.",
      "Use a real-time OLAP store only when a user-facing feature needs seconds-fresh aggregates."
    ],
    antiPatterns: [
      "Pointing a BI tool at the production Postgres primary and slowing checkout during month-end reporting.",
      "Using the warehouse as an application backend for single-row lookups and writes.",
      "Mirroring the normalized app schema into the warehouse and calling it the analytics model.",
      "Adding indexes on every column of the OLTP database to make ad hoc reports faster."
    ],
    triggerPhrases: [
      "reports slowing down the app database",
      "run analytics on production postgres",
      "transactional versus analytical database",
      "warehouse too slow for app lookups",
      "real time dashboard on operational data",
      "should analytics hit the primary"
    ],
    companionTerms: ["columnar-vs-row-storage", "change-data-capture", "star-schema"],
    relatedTerms: ["cdc-log-vs-query-polling", "read-after-write-consistency", "lakehouse-architecture", "schema-on-read-vs-write"],
    promptRule: "Match the engine to the access pattern: row stores for keyed transactions, columnar engines fed by CDC for scans and aggregates.",
    promptAvoid: "running analytical scans on the transactional primary or point lookups on the warehouse.",
    demoConfig: {
      archetype: "architecture-tradeoff-dial",
      caption: "Switch between a checkout service, a quarterly analysis and a live customer-facing dashboard to see which engine fits each access pattern.",
      axes: ["Point read/write latency", "Large scan & aggregation", "Isolation from app traffic", "Analytics freshness", "Operational simplicity"],
      options: [
        { id: "olap", label: "Columnar warehouse (CDC or batch fed)", scores: [20, 95, 95, 55, 75], bestFor: "Ad hoc analysis and BI over long history", avoidWhen: "An application needs single-row reads and writes in milliseconds" },
        { id: "oltp", label: "Row-store OLTP database", scores: [95, 20, 10, 100, 85], bestFor: "Orders, payments and other keyed transactions", avoidWhen: "Analysts scan months of history on the same primary" },
        { id: "rtolap", label: "Real-time OLAP store (stream fed)", scores: [45, 85, 90, 85, 30], bestFor: "User-facing aggregates that must be seconds fresh", avoidWhen: "Hourly freshness is fine and nobody wants another system to run" }
      ],
      presets: [
        { id: "quarterly", label: "Quarterly revenue over two years of order lines", recommendedOptionId: "olap", rationale: "A large scan and aggregation with no user waiting is exactly what a columnar warehouse is for." },
        { id: "checkout", label: "Checkout service writing orders", recommendedOptionId: "oltp", rationale: "Single-row writes and keyed reads need a transactional row store with indexes and constraints." },
        { id: "live-usage", label: "Customer-facing usage dashboard, seconds fresh", recommendedOptionId: "rtolap", rationale: "Fresh aggregates under concurrent user load justify a stream-fed analytical store kept off the primary." }
      ]
    }
  },
  {
    slug: "activity-schema",
    term: "Activity Schema (Entity-Centric Event Stream)",
    aka: ["activity stream", "activity schema", "entity activity table", "single event stream model"],
    domain: "data-modeling-architecture",
    short: "Every customer action as rows in one time-ordered activity table; journeys become temporal self-joins.",
    definition: "Activity schema models one core entity, usually the customer, as a single time-ordered table of activities with a fixed set of columns such as timestamp, entity id, activity name, occurrence number and a small feature payload. Cross-event questions become temporal self-joins with relationships like first-ever, first-after or last-before, instead of joins across many fact tables. It trades the flexibility of bespoke facts for a uniform shape that makes journey and funnel questions consistent.",
    voiceLineage: {
      primaryVoice: "Joe Reis · Practical Data Modeling",
      voiceId: "joe-reis",
      traditionNote: "A practitioner-built alternative to many-fact dimensional designs for behavioral questions, discussed among pragmatic modeling techniques as one shape to reach for when sequence matters."
    },
    typicalValues: [
      "One row per entity, activity and timestamp with a fixed column set",
      "`activity_occurrence` numbers each entity's repeats of an activity (1 = first ever)",
      "`activity_repeated_at` holds the timestamp of the next same activity, enabling in-between queries",
      "Activity names are a controlled vocabulary of verb_object pairs (completed_order, viewed_offer)"
    ],
    implementationNotes: [
      "Build one model per activity that emits the standard columns, then `UNION ALL` them into the stream.",
      "Compute `activity_occurrence` with `ROW_NUMBER() OVER (PARTITION BY customer, activity ORDER BY ts)`.",
      "Answer first-after questions with a self-join on `o.ts > v.ts` plus `MIN(o.ts)`, anchored on the occurrence you mean.",
      "Cluster the stream by `activity` and `ts` so each query prunes to the activities it uses.",
      "Keep the feature payload small and typed; join richer attributes from dimensions when needed."
    ],
    antiPatterns: [
      "Joining two activities on customer alone, pairing every offer view with every order including orders that happened earlier.",
      "Forgetting to anchor on an occurrence, so repeat views multiply conversions.",
      "Dumping every source column into the feature payload until the stream becomes an untyped data lake.",
      "Using the activity stream for balance or inventory snapshots, which are states, not activities."
    ],
    triggerPhrases: [
      "what did customers do before buying",
      "first order after viewing an offer",
      "customer journey from event table",
      "single customer activity stream",
      "temporal join between events",
      "too many fact tables for funnels"
    ],
    companionTerms: ["table-grain", "funnel-conversion-window", "sessionization"],
    relatedTerms: ["mixed-model-arts", "transaction-fact-table", "append-only-event-log", "window-function-framing", "asof-join"],
    promptRule: "Model behavior as one entity-keyed activity stream and answer journeys with anchored temporal joins (first-ever, first-after, last-before).",
    promptAvoid: "joining activities on the entity key alone without time ordering or occurrence anchoring.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "Did customers order after their first offer view? A key-only self-join pairs every offer view with every order, including earlier ones; a first-after temporal join gives one honest answer per customer.",
      leftTable: {
        name: "activity_stream",
        columns: ["ts", "customer", "activity", "activity_occurrence"],
        rows: [
          ["2026-03-01", "C-1", "viewed_offer", 1],
          ["2026-03-02", "C-2", "completed_order", 1],
          ["2026-03-03", "C-1", "completed_order", 1],
          ["2026-03-04", "C-3", "viewed_offer", 1],
          ["2026-03-05", "C-2", "viewed_offer", 1],
          ["2026-03-09", "C-1", "viewed_offer", 2],
          ["2026-03-10", "C-1", "completed_order", 2]
        ]
      },
      modes: [
        {
          id: "key-only",
          label: "Join on customer only (bug)",
          sqlSnippet: "SELECT v.customer, v.ts AS view_ts, o.ts AS order_ts\nFROM activity_stream v JOIN activity_stream o\n  ON o.customer = v.customer AND o.activity = 'completed_order'\nWHERE v.activity = 'viewed_offer';",
          outputColumns: ["customer", "view_ts", "order_ts"],
          outputRows: [
            ["C-1", "2026-03-01", "2026-03-03"],
            ["C-1", "2026-03-01", "2026-03-10"],
            ["C-1", "2026-03-09", "2026-03-03"],
            ["C-1", "2026-03-09", "2026-03-10"],
            ["C-2", "2026-03-05", "2026-03-02"]
          ],
          status: "error",
          metricReadout: { label: "Customers counted as converted", value: "2 of 3", delta: "C-2 ordered before the view; C-1 appears 4 times" },
          highlightRows: [1, 2, 3, 4]
        },
        {
          id: "first-after",
          label: "First offer view, first order after",
          sqlSnippet: "SELECT v.customer, v.ts AS view_ts, MIN(o.ts) AS first_order_after FROM activity_stream v\nLEFT JOIN activity_stream o ON o.customer = v.customer AND o.activity = 'completed_order' AND o.ts > v.ts\nWHERE v.activity = 'viewed_offer' AND v.activity_occurrence = 1 GROUP BY 1, 2;",
          outputColumns: ["customer", "view_ts", "first_order_after"],
          outputRows: [
            ["C-1", "2026-03-01", "2026-03-03"],
            ["C-2", "2026-03-05", "NULL"],
            ["C-3", "2026-03-04", "NULL"]
          ],
          status: "ok",
          metricReadout: { label: "Customers converted after first offer view", value: "1 of 3", delta: "one row per customer, time-ordered" }
        }
      ]
    }
  },
  {
    slug: "semi-additive-facts",
    term: "Additive, Semi-Additive & Non-Additive Facts",
    aka: ["semi-additive measure", "non-additive measure", "additivity", "balance facts", "snapshot measures"],
    domain: "data-modeling-architecture",
    short: "Which measures sum across which dimensions: balances never sum over time, ratios never sum at all.",
    definition: "Additive facts such as sales amount can be summed across every dimension. Semi-additive facts such as account balances or inventory levels can be summed across some dimensions (accounts, stores) but not across time, where you take the period-end value or an average instead. Non-additive facts such as ratios, percentages and distinct counts cannot be summed at all and must be recomputed from additive components at the reporting grain.",
    voiceLineage: {
      primaryVoice: "Ralph Kimball · Dimensional Modeling",
      voiceId: "kimball-inmon-linstedt",
      traditionNote: "Part of dimensional modeling's fact-table discipline, which classifies every measure by the dimensions it may be summed across so roll-ups stay correct in any tool."
    },
    typicalValues: [
      "Balances, inventory on hand and headcount: sum across entities, take last or average across time",
      "Ratios and margins: store numerator and denominator, divide after aggregating",
      "Distinct counts: recompute at each grain rather than summing daily distinct counts",
      "Document additivity per measure in the semantic layer or model YAML"
    ],
    implementationNotes: [
      "Tag each measure in model YAML with its additivity (`additive`, `semi_additive: time`, `non_additive`).",
      "For balances over a period, filter to the last snapshot: `WHERE snapshot_date = (SELECT MAX(snapshot_date) FROM …)`.",
      "For average daily balance, sum across accounts per day first, then average the daily totals.",
      "Store ratio components (`gross_margin_amount`, `net_revenue`) and compute the ratio after aggregation.",
      "Define semi-additive measures in the semantic layer with a non-additive time dimension so BI tools cannot sum them across dates."
    ],
    antiPatterns: [
      "Summing daily account balances across a month and reporting the result as the month-end balance.",
      "Averaging per-store conversion rates instead of dividing total conversions by total sessions.",
      "Adding daily distinct-user counts to get monthly active users.",
      "Letting a BI tool apply a default SUM to every numeric column of a snapshot table."
    ],
    triggerPhrases: [
      "balance totals look way too high",
      "summing inventory across days",
      "month end balance is wrong",
      "average of percentages is off",
      "can i sum this measure",
      "daily active users summed to monthly"
    ],
    companionTerms: ["periodic-snapshot-fact", "table-grain", "semantic-layer"],
    relatedTerms: ["metricflow-semantic-models", "transaction-fact-table", "fact-vs-dimension-table", "metric-registry"],
    promptRule: "Classify every measure by additivity; take period-end or average for balances over time and recompute ratios from summed components.",
    promptAvoid: "summing balances across dates or summing ratios and distinct counts.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "Two accounts over three days of March. Summing balances across days triples the month-end number; the last snapshot or the average daily total are the correct reads.",
      leftTable: {
        name: "fct_account_balance_daily",
        columns: ["snapshot_date", "account_id", "balance"],
        rows: [
          ["2026-03-29", "A-1", 100],
          ["2026-03-29", "A-2", 50],
          ["2026-03-30", "A-1", 130],
          ["2026-03-30", "A-2", 50],
          ["2026-03-31", "A-1", 90],
          ["2026-03-31", "A-2", 60]
        ]
      },
      modes: [
        {
          id: "sum-over-time",
          label: "SUM across days (bug)",
          sqlSnippet: "SELECT account_id, SUM(balance) AS balance\nFROM fct_account_balance_daily GROUP BY 1;",
          outputColumns: ["account_id", "balance"],
          outputRows: [
            ["A-1", 320],
            ["A-2", 160]
          ],
          status: "error",
          metricReadout: { label: "Reported month-end balance", value: "480", delta: "+220% versus the true 150" },
          highlightRows: [0, 1]
        },
        {
          id: "period-end",
          label: "Last snapshot (period end)",
          sqlSnippet: "SELECT account_id, balance FROM fct_account_balance_daily\nWHERE snapshot_date = (SELECT MAX(snapshot_date) FROM fct_account_balance_daily);",
          outputColumns: ["account_id", "balance"],
          outputRows: [
            ["A-1", 90],
            ["A-2", 60]
          ],
          status: "ok",
          metricReadout: { label: "Month-end balance", value: "150", delta: "summed across accounts, not days" }
        },
        {
          id: "avg-daily",
          label: "Average daily total",
          sqlSnippet: "SELECT snapshot_date, SUM(balance) AS daily_total, AVG(SUM(balance)) OVER () AS avg_daily\nFROM fct_account_balance_daily GROUP BY 1 ORDER BY 1;",
          outputColumns: ["snapshot_date", "daily_total", "avg_daily"],
          outputRows: [
            ["2026-03-29", 150, 160],
            ["2026-03-30", 180, 160],
            ["2026-03-31", 150, 160]
          ],
          status: "ok",
          metricReadout: { label: "Average daily balance", value: "160", delta: "sum per day, then average" }
        }
      ]
    }
  },
  {
    slug: "entity-resolution-mdm",
    term: "Entity Resolution & Golden Records",
    aka: ["entity resolution", "master data management", "MDM", "identity resolution", "record linkage"],
    domain: "data-modeling-architecture",
    short: "Match records from many systems that describe the same real-world entity and merge them into one golden record.",
    definition: "Entity resolution decides which records across systems refer to the same real-world customer, product or supplier, using deterministic rules (normalized email, tax id) and sometimes probabilistic matching. Matched records share a cluster id in a cross-reference table, and survivorship rules pick each attribute of the golden record from the most trusted or most recent source. Master data management adds the stewardship process that reviews uncertain matches and keeps the golden record authoritative over time.",
    voiceLineage: {
      primaryVoice: "Joe Reis · Data Management",
      voiceId: "joe-reis",
      traditionNote: "A data management undercurrent concern: integrating identities across systems is treated as a governed, reviewable process with explicit match and survivorship rules rather than a one-off cleanup query."
    },
    typicalValues: [
      "Normalize before matching: `LOWER(TRIM(email))`, digits-only phone, standardized addresses",
      "Deterministic rules first (exact normalized email or tax id), probabilistic matching only for the remainder",
      "Uncertain matches go to a human review queue rather than auto-merge",
      "Keep a cross-reference table (source_system, source_id, cluster_id) so every source row maps to one golden id"
    ],
    implementationNotes: [
      "Normalize match keys in staging (`LOWER(TRIM(email))`, `REGEXP_REPLACE(phone, '[^0-9]', '')`).",
      "Generate candidate pairs by blocking on a cheap key (email domain, postcode) before comparing.",
      "Resolve pairs into clusters with connected components and persist them in an `entity_xref` table with the rule that matched.",
      "Apply survivorship per attribute: `MAX_BY(email, updated_at)` for recency, source priority for names.",
      "Keep cluster ids stable across runs so downstream facts do not change keys on every rebuild."
    ],
    antiPatterns: [
      "Counting distinct raw emails as distinct customers, splitting one person across case and whitespace variants.",
      "Auto-merging on name similarity alone, collapsing different people with common names.",
      "Overwriting source records with golden values, which destroys the lineage needed to undo a bad merge.",
      "Regenerating cluster ids on every run, so historical facts point at ids that no longer exist."
    ],
    triggerPhrases: [
      "same customer in multiple systems",
      "duplicate customers across sources",
      "customer count is too high",
      "match records without a shared id",
      "build a golden customer record",
      "merge crm and shop customers"
    ],
    companionTerms: ["surrogate-key-hashing", "conformed-dimension", "qualify-deduplication"],
    relatedTerms: ["data-vault-hub-link-sat", "inmon-cif-3nf", "surrogate-vs-natural-key", "graph-data-modeling"],
    promptRule: "Normalize match keys, persist matches in a cross-reference table with stable cluster ids, and choose golden attributes with explicit survivorship rules.",
    promptAvoid: "counting raw identifiers as entities or auto-merging on fuzzy names alone.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "Five source records describe two people. Raw emails count five customers, normalized emails count three, and the matched cross-reference plus survivorship rules produce two golden records.",
      leftTable: {
        name: "customer_records",
        columns: ["source", "source_id", "email", "name", "phone", "updated_at"],
        rows: [
          ["crm", "C-101", "Ana.Lopez@Mail.com", "Ana Lopez", "555-0101", "2026-01-05"],
          ["shop", "S-88", "ana.lopez@mail.com", "Ana L.", "555-0101", "2026-03-02"],
          ["support", "T-7", " ANA.LOPEZ@MAIL.COM ", "A. Lopez", "NULL", "2026-02-01"],
          ["crm", "C-140", "ben.ode@work.io", "Benjamin Ode", "555-0199", "2025-11-20"],
          ["shop", "S-91", "ben@mail.com", "Ben Ode", "555-0199", "2026-02-10"]
        ]
      },
      rightTable: {
        name: "entity_xref",
        columns: ["source_id", "cluster_id", "match_rule"],
        rows: [
          ["C-101", "G-1", "anchor"],
          ["S-88", "G-1", "email_norm"],
          ["T-7", "G-1", "email_norm"],
          ["C-140", "G-2", "anchor"],
          ["S-91", "G-2", "phone"]
        ]
      },
      modes: [
        {
          id: "raw-email",
          label: "Distinct raw email (bug)",
          sqlSnippet: "SELECT email, COUNT(*) AS records FROM customer_records GROUP BY email;",
          outputColumns: ["email", "records"],
          outputRows: [
            ["Ana.Lopez@Mail.com", 1],
            ["ana.lopez@mail.com", 1],
            [" ANA.LOPEZ@MAIL.COM ", 1],
            ["ben.ode@work.io", 1],
            ["ben@mail.com", 1]
          ],
          status: "error",
          metricReadout: { label: "Distinct customers", value: "5", delta: "+3 versus the 2 real people" },
          highlightRows: [0, 1, 2]
        },
        {
          id: "normalized-email",
          label: "Normalized email only",
          sqlSnippet: "SELECT LOWER(TRIM(email)) AS email_norm, COUNT(*) AS records\nFROM customer_records GROUP BY 1;",
          outputColumns: ["email_norm", "records"],
          outputRows: [
            ["ana.lopez@mail.com", 3],
            ["ben.ode@work.io", 1],
            ["ben@mail.com", 1]
          ],
          status: "warn",
          metricReadout: { label: "Distinct customers", value: "3", delta: "Ben still split: different emails, same phone" },
          highlightRows: [1, 2]
        },
        {
          id: "golden",
          label: "Cross-reference + survivorship",
          sqlSnippet: "SELECT x.cluster_id, MAX_BY(LOWER(TRIM(r.email)), r.updated_at) AS email,\n  MAX(IFF(r.source = 'crm', r.name, NULL)) AS name, COUNT(*) AS records\nFROM customer_records r JOIN entity_xref x USING (source_id) GROUP BY 1;",
          outputColumns: ["cluster_id", "email", "name", "records"],
          outputRows: [
            ["G-1", "ana.lopez@mail.com", "Ana Lopez", 3],
            ["G-2", "ben@mail.com", "Benjamin Ode", 2]
          ],
          status: "ok",
          metricReadout: { label: "Distinct customers", value: "2", delta: "latest email, CRM name wins" }
        }
      ]
    }
  },
  {
    slug: "graph-data-modeling",
    term: "Property Graph Data Modeling",
    aka: ["property graph", "graph data model", "nodes and edges model", "labeled property graph", "graph database modeling"],
    domain: "data-modeling-architecture",
    short: "Entities as nodes and relationships as typed edges, so variable-depth traversals are first-class queries.",
    definition: "A property graph stores entities as labeled nodes and relationships as typed, directed edges, both carrying properties, and queries them by matching path patterns. It shines when questions follow relationships to an unknown or variable depth, such as supply chains, fraud rings or org hierarchies, where SQL needs recursive common table expressions. Fixed-depth questions over well-indexed keys are usually just as easy in relational tables, and very high-degree nodes stay expensive in any engine.",
    voiceLineage: {
      primaryVoice: "Martin Kleppmann / Joe Reis",
      secondaryVoice: "Joe Reis · Practical Data Modeling",
      voiceId: "martin-kleppmann",
      traditionNote: "Grounded in the data-systems comparison of relational, document and graph models by access pattern, and in pragmatic modeling practice that picks a graph only when relationships themselves are the query."
    },
    typicalValues: [
      "Choose a graph model when path depth is variable or unknown at query time",
      "Fixed one-to-three-hop questions over indexed keys usually stay in SQL",
      "Edge types are verbs (PLACED, CONTAINS, SUPPLIED_BY) and carry properties such as since or weight",
      "Cap variable-length patterns (`*1..4`) and watch nodes with very high degree"
    ],
    implementationNotes: [
      "Start from the traversal questions, then name node labels and edge types to match them.",
      "Put properties used to filter traversals (dates, status) on edges, not only on nodes.",
      "Bound variable-length patterns: `MATCH (s:Supplier)-[:SOURCES_FROM*1..4]->(t:Supplier)`.",
      "In SQL, express the same walk with `WITH RECURSIVE` over an edge table and add a depth column plus a cycle guard.",
      "Keep the warehouse as the system of record and load graph projections from it when only some workloads need traversal."
    ],
    antiPatterns: [
      "Moving a whole warehouse into a graph database because the data has relationships.",
      "Writing unbounded variable-length patterns that explode through a hub node.",
      "Modeling relationships as node properties holding foreign-key lists, losing typed edges.",
      "Writing recursive CTEs with no depth cap or cycle check over data that can loop."
    ],
    triggerPhrases: [
      "should we use a graph database",
      "multi hop relationship query",
      "recursive query too slow",
      "supplier of supplier dependencies",
      "find connections between customers",
      "variable depth hierarchy query"
    ],
    companionTerms: ["mixed-model-arts", "entity-resolution-mdm", "oltp-vs-olap"],
    relatedTerms: ["conceptual-logical-physical", "bridge-table-many-to-many", "schema-on-read-vs-write", "orchestration-dag-scheduling"],
    promptRule: "Use a property graph when queries follow relationships to variable depth; bound traversals, type edges as verbs, and keep fixed-hop questions in SQL.",
    promptAvoid: "adopting a graph store for fixed-hop joins or writing unbounded traversals and recursive CTEs.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "One directed path from a customer to the sub-suppliers behind their orders. Real property graphs can contain cycles this view cannot draw; step through hops to see what each approach reaches and where cost lands.",
      nodes: [
        { id: "cust", label: "Customer C-17", layer: "Start node (:Customer)" },
        { id: "ord", label: "Order", layer: "Hop 1 via PLACED" },
        { id: "prod", label: "Product", layer: "Hop 2 via CONTAINS" },
        { id: "sup", label: "Supplier", layer: "Hop 3 via SUPPLIED_BY" },
        { id: "sub", label: "Sub-suppliers", layer: "Hops 4+ via SOURCES_FROM (variable depth)" }
      ],
      edges: [
        { from: "cust", to: "ord" },
        { from: "ord", to: "prod" },
        { from: "prod", to: "sup" },
        { from: "sup", to: "sub" }
      ],
      scenarios: [
        {
          id: "fixed-joins",
          label: "Fixed-depth SQL joins",
          nodeStates: { cust: "healthy", ord: "healthy", prod: "healthy", sup: "healthy", sub: "skipped" },
          summaryMetric: { label: "Supplier tiers reached", value: "1 of 3" },
          explanation: "Three equi-joins on indexed foreign keys (orders to order_lines to products to suppliers) are cheap and correct for fixed hops, but the query hard-codes depth, so tier-2 and tier-3 sub-suppliers never appear."
        },
        {
          id: "recursive-cte",
          label: "Recursive CTE in SQL",
          nodeStates: { cust: "healthy", ord: "healthy", prod: "healthy", sup: "healthy", sub: "degraded" },
          summaryMetric: { label: "Supplier tiers reached", value: "3 of 3 (2 recursive self-joins)" },
          explanation: "WITH RECURSIVE walks supplier_edges one level per iteration to reach tiers 2 and 3; results are complete, but each level is another self-join against the frontier and it needs a depth cap and cycle guard because supply chains can loop."
        },
        {
          id: "graph-traversal",
          label: "Variable-length graph pattern",
          nodeStates: { cust: "healthy", ord: "healthy", prod: "healthy", sup: "healthy", sub: "healthy" },
          summaryMetric: { label: "Supplier tiers reached", value: "3 of 3" },
          explanation: "A bounded pattern such as -[:SOURCES_FROM*1..4]-> follows stored adjacency outward from C-17, so work tracks the edges actually touched rather than the size of the edge table."
        },
        {
          id: "supernode",
          label: "Graph pattern hits a hub supplier",
          nodeStates: { cust: "healthy", ord: "healthy", prod: "healthy", sup: "degraded", sub: "degraded" },
          summaryMetric: { label: "Supplier tiers reached", value: "3 of 3, after expanding every hub edge" },
          explanation: "If C-17's product comes from a distributor linked to thousands of sub-suppliers, the traversal fans out at that hub; graph engines do not make supernodes cheap, so filter edge properties or cap depth."
        }
      ]
    }
  },
  {
    slug: "bi-temporal-modeling",
    term: "Bi-Temporal Modeling (Valid Time vs. System Time)",
    aka: ["bitemporal", "valid time and transaction time", "as-of-as-known", "system versioning", "temporal tables"],
    domain: "data-modeling-architecture",
    short: "Track when a fact was true and when the database knew it, so corrections never rewrite past reports.",
    definition: "Bi-temporal tables carry two independent time ranges per row: valid time, when the fact was true in the business, and system time, when the database recorded and later superseded that belief. Corrections close the old row's system-time range and insert a new row instead of overwriting, so you can ask both what was true on a date and what we believed on a date. This is what lets auditors reproduce an invoice or a regulatory report exactly as it was produced.",
    voiceLineage: {
      primaryVoice: "Joe Reis · Practical Data Modeling",
      voiceId: "joe-reis",
      traditionNote: "Draws on long-standing temporal database research and standard SQL system versioning, presented in practical modeling terms as the fix for history that must survive retroactive corrections."
    },
    typicalValues: [
      "Four columns: `valid_from`, `valid_to`, `recorded_at`, `superseded_at`, all half-open",
      "Open-ended ranges use a far-future sentinel such as `9999-12-31` or NULL",
      "Current knowledge: `superseded_at = '9999-12-31'`; as-known-on: `recorded_at <= :d AND :d < superseded_at`",
      "Corrections insert rows and close system time; nothing is updated in place except `superseded_at`"
    ],
    implementationNotes: [
      "Add both ranges to the table and never update business columns in place.",
      "On correction, set `superseded_at = now()` on the old row and insert the corrected row with `recorded_at = now()`.",
      "Filter every read on both axes: valid time for the business date, system time for current or as-known knowledge.",
      "Expose two convenience views: `current_knowledge` and an as-known-on table function taking a date.",
      "Reproduce past reports by pinning the system-time date to the report's run date."
    ],
    antiPatterns: [
      "Filtering on valid time only, so superseded and corrected rows both match and join results double.",
      "Overwriting a price in place when a correction arrives, making last month's invoices unexplainable.",
      "Treating `updated_at` as valid time, conflating when something changed in the business with when it was loaded.",
      "Using inclusive BETWEEN on both ranges, which double-matches rows at boundaries."
    ],
    triggerPhrases: [
      "reproduce the report as it was",
      "retroactive price correction",
      "what did we know at the time",
      "audit trail of corrections",
      "valid time and transaction time",
      "history changed after a fix"
    ],
    companionTerms: ["scd-type-2", "time-travel-snapshots", "asof-join"],
    relatedTerms: ["data-vault-hub-link-sat", "append-only-event-log", "late-arriving-data", "event-time-vs-processing-time"],
    promptRule: "Store valid time and system time as separate half-open ranges, correct by superseding rather than updating, and filter every read on both axes.",
    promptAvoid: "valid-time-only filters and in-place overwrites of corrected values.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "SKU-9's March price was recorded as 20, then corrected to 18 on 2026-03-15. Ask for the price on 2026-03-05 three ways and watch duplicates, current truth and the as-invoiced value appear.",
      leftTable: {
        name: "price_history",
        columns: ["sku", "price", "valid_from", "valid_to", "recorded_at", "superseded_at"],
        rows: [
          ["SKU-9", 22, "2026-01-01", "2026-03-01", "2025-12-20", "9999-12-31"],
          ["SKU-9", 20, "2026-03-01", "9999-12-31", "2026-02-25", "2026-03-15"],
          ["SKU-9", 18, "2026-03-01", "9999-12-31", "2026-03-15", "9999-12-31"]
        ]
      },
      modes: [
        {
          id: "valid-only",
          label: "Valid time only (bug)",
          sqlSnippet: "SELECT sku, price, recorded_at FROM price_history\nWHERE DATE '2026-03-05' >= valid_from AND DATE '2026-03-05' < valid_to;",
          outputColumns: ["sku", "price", "recorded_at"],
          outputRows: [
            ["SKU-9", 20, "2026-02-25"],
            ["SKU-9", 18, "2026-03-15"]
          ],
          status: "error",
          metricReadout: { label: "Prices returned for 2026-03-05", value: "2", delta: "any join on this doubles revenue" },
          highlightRows: [0, 1]
        },
        {
          id: "current-knowledge",
          label: "Current knowledge",
          sqlSnippet: "SELECT sku, price, recorded_at FROM price_history\nWHERE DATE '2026-03-05' >= valid_from AND DATE '2026-03-05' < valid_to\n  AND superseded_at = DATE '9999-12-31';",
          outputColumns: ["sku", "price", "recorded_at"],
          outputRows: [["SKU-9", 18, "2026-03-15"]],
          status: "ok",
          metricReadout: { label: "Price on 2026-03-05, as known today", value: "18", delta: "includes the correction" }
        },
        {
          id: "as-known-on",
          label: "As known on 2026-03-12",
          sqlSnippet: "SELECT sku, price, recorded_at FROM price_history\nWHERE DATE '2026-03-05' >= valid_from AND DATE '2026-03-05' < valid_to\n  AND DATE '2026-03-12' >= recorded_at AND DATE '2026-03-12' < superseded_at;",
          outputColumns: ["sku", "price", "recorded_at"],
          outputRows: [["SKU-9", 20, "2026-02-25"]],
          status: "ok",
          metricReadout: { label: "Price on the 2026-03-12 invoice run", value: "20", delta: "reproduced exactly for audit" }
        }
      ]
    }
  },
  {
    slug: "schema-on-read-vs-write",
    term: "Schema-on-Read vs. Schema-on-Write",
    aka: ["schema on read", "schema on write", "late binding schema", "raw JSON landing", "VARIANT columns"],
    domain: "data-modeling-architecture",
    short: "Enforce structure when data is loaded, or store it raw and impose structure when it is queried.",
    definition: "Schema-on-write validates and types data at load time, so bad records are rejected early and every query sees a predictable structure. Schema-on-read stores data as delivered, such as raw JSON files or semi-structured columns, and applies structure in each query, which absorbs new fields instantly and allows history to be reinterpreted later. Most modern platforms land raw data schema-on-read and then publish typed, contract-checked models schema-on-write for consumers.",
    voiceLineage: {
      primaryVoice: "Martin Kleppmann · Data Encoding",
      voiceId: "martin-kleppmann",
      traditionNote: "From the data-encoding view that every system has a schema, explicit or implicit, and the real choice is whether it is enforced by the writer at load time or interpreted by each reader at query time."
    },
    typicalValues: [
      "Raw landing in `VARIANT` (Snowflake), `JSON` (BigQuery) or files in object storage",
      "Typed, tested models on top for every consumer-facing table",
      "Schema evolution rules: additive fields compatible, renames and type changes breaking",
      "Keep raw payloads long enough to re-parse history when parsing logic changes"
    ],
    implementationNotes: [
      "Land raw payloads with ingestion metadata (`_loaded_at`, `_source`) into a semi-structured column.",
      "Parse into typed columns in a staging model: `payload:order_id::NUMBER`, `payload:amount::NUMBER(12,2)`.",
      "Enforce the typed model with a contract or tests so missing or mistyped fields fail CI, not dashboards.",
      "Alert on unknown new keys in raw payloads instead of silently ignoring them.",
      "For ledger-grade data, validate at the source boundary and reject bad records into a dead-letter table."
    ],
    antiPatterns: [
      "Letting dashboards query raw JSON directly, so every report parses fields differently.",
      "Casting with functions that return NULL on failure and never counting the NULLs produced.",
      "Enforcing a strict schema at ingestion for an exploratory feed, dropping new fields the team needed.",
      "Treating schema-on-read as no schema, with nobody owning the implied structure."
    ],
    triggerPhrases: [
      "store raw json and parse later",
      "source keeps adding new fields",
      "enforce schema at ingestion",
      "variant column versus typed columns",
      "load fails on schema changes",
      "should we validate on load"
    ],
    companionTerms: ["data-contract", "medallion-architecture", "model-contracts-enforced"],
    relatedTerms: ["lakehouse-architecture", "dead-letter-queue", "etl-vs-elt", "oltp-vs-olap"],
    promptRule: "Land raw payloads schema-on-read, then publish typed, contract-tested models schema-on-write for every consumer.",
    promptAvoid: "querying raw semi-structured data from dashboards or silently dropping unknown fields.",
    demoConfig: {
      archetype: "architecture-tradeoff-dial",
      caption: "Compare enforcing schema on load, parsing at query time, and landing raw then publishing typed models; switch presets for a ledger, a shifting partner feed and product events.",
      axes: ["Ingestion agility", "Query-time predictability", "Early bad-data detection", "Re-interpret history later", "Pipeline simplicity"],
      options: [
        { id: "hybrid", label: "Land raw, publish typed models", scores: [80, 80, 70, 85, 40], bestFor: "Shared data feeding BI and ML that still evolves", avoidWhen: "A tiny team with one stable feed and no need to re-parse" },
        { id: "write", label: "Schema-on-write", scores: [30, 90, 90, 30, 70], bestFor: "Ledgers and regulated feeds where bad records must be rejected at the door", avoidWhen: "Sources add or rename fields every sprint" },
        { id: "read", label: "Schema-on-read", scores: [95, 30, 20, 90, 85], bestFor: "Exploring new, shifting feeds before anyone depends on them", avoidWhen: "Many consumers need consistent numbers" }
      ],
      presets: [
        { id: "product-events", label: "Product events used by BI and ML", recommendedOptionId: "hybrid", rationale: "Raw landing absorbs app releases, while typed, tested models keep every consumer on the same parsed fields." },
        { id: "ledger", label: "Payments ledger for finance close", recommendedOptionId: "write", rationale: "Predictable types and early rejection of malformed records matter more than absorbing new fields." },
        { id: "partner-feed", label: "Exploring a new partner feed", recommendedOptionId: "read", rationale: "Nobody depends on it yet and fields keep shifting; store it raw and decide the structure once usage settles." }
      ]
    }
  },
  {
    slug: "lakehouse-architecture",
    term: "Data Lakehouse Architecture",
    aka: ["lakehouse", "open table format architecture", "lake plus warehouse", "Iceberg lakehouse", "Delta lakehouse"],
    domain: "data-modeling-architecture",
    short: "One copy of data in open table formats on object storage, shared by SQL, ML and streaming engines.",
    definition: "A lakehouse stores data in open columnar files on object storage and adds a table format such as Iceberg, Delta Lake or Hudi plus a catalog, which brings ACID transactions, schema evolution and time travel to the lake. Several engines can then read and write the same tables, so SQL analytics, ML training and streaming share one copy instead of syncing a lake and a warehouse. The cost is running table maintenance and catalog governance that a managed warehouse would otherwise hide.",
    voiceLineage: {
      primaryVoice: "Joe Reis · Fundamentals of DE",
      voiceId: "joe-reis",
      traditionNote: "Framed in the data engineering lifecycle as the convergence of lake storage and warehouse guarantees, made practical by open table formats that separate storage from any single compute engine."
    },
    typicalValues: [
      "Open table format (Iceberg, Delta Lake or Hudi) plus a shared catalog as the source of truth",
      "Routine maintenance: compaction, snapshot expiry and orphan-file cleanup on a schedule",
      "Multiple engines (Spark, Trino, Flink, warehouse external tables) against the same tables",
      "Access control enforced in the catalog, not per engine"
    ],
    implementationNotes: [
      "Pick one table format and one catalog for the platform and register every table there.",
      "Schedule compaction and snapshot expiry (`CALL system.rewrite_data_files(...)`, `expire_snapshots`) per table.",
      "Partition by the main filter column and let the table format track partitions instead of directory names.",
      "Grant access in the catalog so every engine enforces the same policies.",
      "Layer bronze, silver and gold tables inside the lakehouse rather than copying gold into a separate warehouse."
    ],
    antiPatterns: [
      "Writing plain Parquet folders with no table format and calling it a lakehouse, losing ACID and safe concurrent writes.",
      "Never expiring snapshots or compacting files, so metadata and small files grow until queries crawl.",
      "Letting two engines use different catalogs for the same tables, producing conflicting views of the data.",
      "Copying every gold table into a separate warehouse anyway, rebuilding the two-tier sync problem."
    ],
    triggerPhrases: [
      "lake or warehouse or both",
      "iceberg or delta for our platform",
      "one copy for bi and ml",
      "move off the data warehouse",
      "open table format architecture",
      "lake and warehouse out of sync"
    ],
    companionTerms: ["acid-table-formats", "medallion-architecture", "compute-storage-separation"],
    relatedTerms: ["compaction-small-files", "time-travel-snapshots", "schema-on-read-vs-write", "oltp-vs-olap", "data-mesh-domain-ownership"],
    promptRule: "Store shared tables once in an open table format under one catalog, schedule compaction and snapshot expiry, and let each engine read the same tables.",
    promptAvoid: "plain Parquet folders without a table format, or duplicating gold tables into a second warehouse.",
    demoConfig: {
      archetype: "architecture-tradeoff-dial",
      caption: "Compare a managed warehouse, a plain data lake, a lakehouse and the legacy lake-plus-warehouse copy; presets show where each wins and what the lakehouse costs to operate.",
      axes: ["SQL/BI performance", "ACID & governance", "Multi-engine openness", "ML & unstructured data", "Operational simplicity"],
      options: [
        { id: "lakehouse", label: "Lakehouse (open table format + catalog)", scores: [75, 80, 90, 85, 50], bestFor: "SQL, ML and streaming sharing one governed copy of data", avoidWhen: "A small SQL-only team with nobody to run table maintenance" },
        { id: "warehouse", label: "Managed cloud warehouse", scores: [90, 90, 30, 35, 90], bestFor: "BI-first teams that want storage and tuning handled for them", avoidWhen: "Several engines and ML pipelines must read the same tables directly" },
        { id: "lake", label: "Plain data lake (files only)", scores: [35, 20, 85, 95, 70], bestFor: "Cheap raw archives of logs, images and files read occasionally", avoidWhen: "Tables are updated concurrently or feed governed reporting" },
        { id: "two-tier", label: "Lake + warehouse copy", scores: [85, 60, 55, 85, 20], bestFor: "A transitional state during a migration", avoidWhen: "Keeping two copies in sync has become the main job" }
      ],
      presets: [
        { id: "multi-engine", label: "Spark ML, streaming and SQL BI on one copy", recommendedOptionId: "lakehouse", rationale: "Open tables under one catalog let every engine share data with ACID guarantees and no sync jobs." },
        { id: "sql-team", label: "SQL-only BI team, small platform team", recommendedOptionId: "warehouse", rationale: "Top query performance with no table maintenance to run outweighs engine openness nobody needs." },
        { id: "raw-archive", label: "Raw logs and images kept for occasional ML", recommendedOptionId: "lake", rationale: "Append-only files read in bulk by ML jobs need neither transactions nor a warehouse; plain object storage is enough." }
      ]
    }
  }
];
