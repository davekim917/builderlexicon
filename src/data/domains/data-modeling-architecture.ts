import type { LexiconTerm } from '../types';

/** Data Modeling & Architecture terms. Order must match this domain's rows in src/data/catalog.ts (tests/data.test.ts). */
export const DATA_MODELING_ARCHITECTURE_TERMS: LexiconTerm[] = [
  {
    slug: "table-grain",
    term: "Table grain",
    aka: [
      "grain",
      "row grain",
      "granularity",
      "level of detail",
      "primary key grain",
      "grain declaration",
      "one row per"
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
      "Aggregate children first for parent-grain output. For child-grain output, join parent attributes without summing repeated parent measures."
    ],
    antiPatterns: [
      "Joining child rows without aggregating first when the result needs one row per parent.",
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
    relatedTerms: ["semantic-layer", "scd-type-2", "header-line-allocation-grain", "data-profiling", "data-mart"],
    promptRule: "One row per explicit entity; state the grain and enforce it with unique + not_null tests on the surrogate key.",
    promptAvoid: "joins that change the intended grain or lead to double-counting.",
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
          sqlSnippet: "-- grain: one row per item per applied discount, or one row if none\nSELECT o.order_id, i.sku, d.code AS discount, o.order_total\nFROM orders o JOIN order_items i USING (order_id)\nLEFT JOIN item_discounts d USING (order_id, sku);",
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
    term: "Slowly changing dimension (SCD Type 2)",
    aka: [
      "SCD2",
      "SCD Type 2",
      "type 2 dimension",
      "history table",
      "dbt snapshot",
      "valid_from valid_to",
      "effective-dated dimension",
      "historical dimension"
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
      "Join facts with `f.customer_id = d.customer_id AND f.event_at >= d.valid_from AND (d.valid_to IS NULL OR f.event_at < d.valid_to)`.",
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
    relatedTerms: ["incremental-materialization", "data-leakage", "effective-date-gap-overlap"],
    promptRule: "Model changing attributes as SCD2. Join facts on the business key and half-open [valid_from, valid_to) interval, treating NULL ends as open.",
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
          sqlSnippet: "SELECT f.order_id, d.region, f.revenue\nFROM fct_orders f\nJOIN dim_customer_scd2 d\n  ON d.customer_id = f.customer_id\n AND f.order_date >= d.valid_from\n AND (d.valid_to IS NULL OR f.order_date < d.valid_to);",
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
    term: "Star schema",
    aka: ["star join schema", "dimensional star", "Kimball star", "fact and dimension model", "dimensional modeling"],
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
    term: "Snowflake schema",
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
      "Mirroring source normalization into the warehouse so product to subcategory to category to department costs four joins in every report.",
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
    term: "Fact vs. dimension tables",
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
    term: "Transaction fact table",
    aka: ["transaction grain fact", "atomic fact table", "event fact table", "transactional fact"],
    domain: "data-modeling-architecture",
    short: "One row per business event at the finest grain, such as each sale line, payment or refund.",
    definition: "A transaction fact table stores one row per discrete business event at the most atomic grain the source captures, with the event date, dimension keys and measures. Refunds are separate events, often with negative amounts. A correction can update an erroneous row or arrive as a signed adjustment. Because it keeps full detail it can answer any later roll-up, but it is sparse in time, so periods without events simply have no rows.",
    voiceLineage: {
      primaryVoice: "Ralph Kimball · Dimensional Modeling",
      voiceId: "kimball-inmon-linstedt",
      traditionNote: "One of the three core fact table types in Kimball's dimensional modeling, resting on the idea that the atomic event grain is the most flexible foundation and the hardest to outgrow.",
    },
    typicalValues: [
      "Grain: one row per event line (sale line, payment, refund), never per day or per customer",
      "Often append-only, with corrections recorded as reversing rows dated when the correction happened",
      "Measures often add across dimensions (quantity, amount), but unit prices do not",
      "Usually the largest tables in the warehouse; partition or cluster by event date",
    ],
    implementationNotes: [
      "Deduplicate against the target table before appending, or `merge` into it, on the full event or line key so retries stay idempotent. Define how to correct errors.",
      "Model refunds, cancellations and adjustments as their own rows with a `txn_type` and signed amount, dated on the adjustment date.",
      "Test uniqueness at the declared grain, such as `(txn_id, line_id)` for transactions with multiple lines.",
      "Partition or cluster on the event date so period queries prune.",
    ],
    antiPatterns: [
      "Running `UPDATE ... SET amount = 0` on a refunded sale, silently restating a period that was already reported.",
      "Pre-aggregating to daily totals at load, so line-level questions like basket size or discount depth become unanswerable.",
      "Overwriting a status column on the original row instead of emitting a new event for each status change.",
      "Appending on retry without deduplicating on the full event or line key, double-counting payments.",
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
    promptRule: "Store one row per atomic event or line, enforce its full key and choose a correction policy.",
    promptAvoid: "erasing a sale to record a refund or pre-aggregating events at load time.",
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
    term: "Periodic snapshot fact table",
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
    relatedTerms: ["accumulating-snapshot-fact", "table-grain", "time-travel-snapshots", "dbt-snapshot-check-vs-timestamp"],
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
    term: "Accumulating snapshot fact table",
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
    relatedTerms: ["periodic-snapshot-fact", "table-grain", "late-arriving-data", "dbt-snapshot-check-vs-timestamp"],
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
    term: "Factless fact table",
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
    term: "Conformed dimensions",
    aka: ["conformed dimension", "shared dimension", "conformed dims", "drill-across dimension"],
    domain: "data-modeling-architecture",
    short: "Dimensions with matching names and values for shared attributes let you compare facts across processes.",
    definition: "Dimensions conform when the attributes they share across fact tables have the same column names and value domains. Because sales, returns and inventory group by exactly the same product categories and calendar, each fact can be aggregated separately and the results merged row for row, which is called drilling across. Conformance is the integration glue of a dimensional warehouse; without it every mart becomes a silo with its own version of the truth.",
    voiceLineage: {
      primaryVoice: "Ralph Kimball · Dimensional Modeling",
      voiceId: "kimball-inmon-linstedt",
      traditionNote: "The integration backbone of Kimball's bus architecture, where agreeing on shared dimensions once lets independently built process marts combine into one coherent enterprise warehouse.",
    },
    typicalValues: [
      "Date, product, customer and location are conformed in nearly every warehouse",
      "A shrunken rollup (dim_month, dim_category) can have its own key if shared attributes keep the same names and value domains",
      "One owning model per conformed dimension; every mart references it rather than rebuilding it",
    ],
    implementationNotes: [
      "Build each conformed dimension once (`dim_product`) and have facts that identify a product reference its surrogate key through `ref('dim_product')`.",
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
    promptRule: "Build each shared dimension once, match shared attribute names and values across grains, and drill across by aggregating each fact separately.",
    promptAvoid: "per-mart copies of the same dimension or fact-to-fact joins.",
    demoConfig: {
      archetype: "tree-hierarchy-split",
      caption: "Return rate by category, drilled across the sales and returns marts (units): private product dimensions leave most categories unmatched; a conformed dim_product lines every one up.",
      modes: [
        {
          id: "private-dims",
          label: "Each mart's own product table",
          root: {
            label: "Return rate by category: sales mart full outer join returns mart",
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
    term: "Enterprise data warehouse bus matrix",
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
    relatedTerms: ["role-playing-dimension", "data-mesh-domain-ownership", "inmon-cif-3nf", "mixed-model-arts", "data-mart"],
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
    term: "Surrogate key vs. natural key",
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
      "Generate the key deterministically from source system plus natural key: `dbt_utils.generate_surrogate_key(['source', 'customer_id'])`. For Type 2 rows, add a stable version ID: `dbt_utils.generate_surrogate_key(['source', 'customer_id', 'version_id'])`.",
      "When loading the fact, look up the surrogate (for Type 2, the version effective at the fact's timestamp). Join downstream on it, never on natural keys.",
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
    relatedTerms: ["entity-resolution-mdm", "fanout-join", "conformed-dimension", "unique-not-null-tests", "primary-key"],
    promptRule: "Key every dimension row with a warehouse-owned surrogate, keep the source key as an attribute, and join facts on the surrogate.",
    promptAvoid: "joining facts to dimensions on source ids that can collide, change or repeat across versions.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "Web and POS both issue customer id 1001. Joining on the natural key fans each order across two customers; the surrogate key matches each order to one dimension row.",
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
    relatedTerms: ["bi-temporal-modeling", "upsert-merge-semantics", "dbt-snapshot-check-vs-timestamp", "conformed-dimension"],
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
    term: "Bridge table (many-to-many dimensions)",
    aka: ["bridge table", "multivalued dimension", "many-to-many dimension", "group bridge", "allocation bridge", "bridge table weighting factor", "allocation weight", "split credit"],
    domain: "data-modeling-architecture",
    short: "A table linking one fact to several dimension members, with weights so allocated totals still add up.",
    definition: "A bridge table resolves a many-to-many relationship between a fact and a dimension, such as a deal credited to several sales reps, a product in two categories or a hospital visit with several diagnoses. Each row pairs a group or fact key with one dimension member, usually with an allocation weight (weighting factor) that sums to 1 per group. Multiplying the measure by the weight before aggregating gives member totals that add back to the fact. Unweighted joins give an impact view, in which each member sees the full amount and members cannot be summed.",
    voiceLineage: {
      primaryVoice: "Ralph Kimball · Dimensional Modeling",
      voiceId: "kimball-inmon-linstedt",
      traditionNote: "Kimball's answer to multivalued dimensions, keeping the fact at its natural grain while making the allocation of shared credit an explicit, testable modeling choice.",
    },
    typicalValues: ["Weights sum to 1.0 per group or fact key, tested with a tolerance of 0.0001 to absorb rounding", "Default to an equal split (1/n) when the source gives no allocation rule", "Store weights as DECIMAL(9,6), not FLOAT", "Weighted report: SUM(amount × weight) adds back to the fact total; impact report: unweighted SUM, valid per member only"],
    implementationNotes: ["Keep the fact at one row per deal and build the bridge as (`deal_id`, `rep`, `allocation`), filling the weight from the business rule (commission split, primary category share) or 1/n.", "Multiply inside the aggregate: `SUM(f.amount * b.allocation)`.", "Fail the build unless this returns zero rows: `SELECT deal_id FROM bridge_deal_rep GROUP BY 1 HAVING ABS(SUM(allocation) - 1) > 0.0001`.", "Expose two named measures, weighted credit and influenced amount (for example `rep_influenced_revenue`), and suppress grand totals on the influenced one.", "Compute grand totals from the fact alone (or `COUNT(DISTINCT deal_id)`), never from the bridged result."],
    antiPatterns: ["Joining through the bridge and summing unweighted amounts, so a deal shared by two reps counts twice.", "Duplicating the fact row once per rep to avoid a bridge, which breaks the fact grain.", "Keeping only a primary rep and dropping the others, under-crediting shared work.", "Adding a member to a group without rebalancing the other weights, so weighted totals drift from the booked amount.", "Recomputing weights in every dashboard instead of storing them once on the bridge."],
    triggerPhrases: ["deal credited to multiple sales reps", "split credit between reps", "revenue double counted across reps", "rep totals exceed company total", "many to many between fact and dimension", "revenue inflated by bridge join", "multi-category product revenue", "multiple diagnoses per visit"],
    companionTerms: ["fanout-join", "table-grain", "fact-vs-dimension-table"],
    relatedTerms: ["chasm-trap", "factless-fact-table", "semantic-layer", "role-playing-dimension", "recursive-cte-cycle-guard"],
    promptRule: "Resolve many-to-many dimensions through a bridge with stored weights that sum to 1 per group, test that sum, and label weighted versus impact measures.",
    promptAvoid: "summing unweighted amounts through a bridge join and calling it a total",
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
    term: "Junk dimension",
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
    term: "Degenerate dimension",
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
    term: "Role-playing dimension",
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
    term: "Inmon corporate information factory (3NF)",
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
    term: "Data Vault 2.0 (hubs, links, satellites)",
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
      "In a subquery over staging, compute `ROW_NUMBER() OVER (PARTITION BY hk_customer ORDER BY load_dts) AS rn`. Insert rows `s` where `s.rn = 1 AND NOT EXISTS (SELECT 1 FROM hub_customer h WHERE h.hk_customer = s.hk_customer)`. Test hub key uniqueness.",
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
    term: "Mixed model arts (fit-for-purpose modeling)",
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
    term: "Conceptual, logical & physical models",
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
    term: "One big table (OBT) denormalization",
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
    term: "Medallion architecture (bronze / silver / gold)",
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
      "In silver, deduplicate retries by stable event ID and cast types. Build current order state separately using the source's version order.",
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
    term: "Data mesh & domain-oriented data products",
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
    term: "OLTP vs. OLAP workloads",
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
    relatedTerms: ["cdc-log-vs-query-polling", "read-after-write-consistency", "lakehouse-architecture", "schema-on-read-vs-write", "database-normalization-1nf-bcnf"],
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
    term: "Activity schema (entity-centric event stream)",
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
    term: "Additive, semi-additive & non-additive facts",
    aka: ["semi-additive measure", "balance facts", "inventory balance fact", "last non-empty", "non-additive ratio"],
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
    relatedTerms: ["metricflow-semantic-models", "transaction-fact-table", "fact-vs-dimension-table", "metric-registry", "non-additive-fact-ratio"],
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
    term: "Entity resolution & golden records",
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
    term: "Property graph data modeling",
    aka: ["property graph", "graph data model", "nodes and edges model", "labeled property graph", "graph database modeling"],
    domain: "data-modeling-architecture",
    short: "Entities as nodes and relationships as typed edges, so variable-depth traversals are first-class queries.",
    definition: "A property graph stores entities as labeled nodes and relationships as typed, directed edges, both carrying properties, and queries them by matching path patterns. It shines when questions follow relationships to an unknown or variable depth, such as supply chains, fraud rings or org hierarchies, where SQL needs recursive common table expressions. Fixed-depth questions over well-indexed keys are usually just as easy in relational tables, and very high-degree nodes stay expensive in any engine.",
    voiceLineage: {
      primaryVoice: "Martin Kleppmann · Data Models",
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
    relatedTerms: ["conceptual-logical-physical", "bridge-table-many-to-many", "schema-on-read-vs-write", "orchestration-dag-scheduling", "graph-database"],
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
    term: "Bi-temporal modeling (valid time vs. system time)",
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
      "Open-ended ranges on both axes use the far-future sentinel `9999-12-31`",
      "Current knowledge: `superseded_at = '9999-12-31'`; as-known-on: `recorded_at <= :d AND :d < superseded_at`",
      "Corrections insert rows and close system time; nothing is updated in place except `superseded_at`"
    ],
    implementationNotes: [
      "Add both ranges to the table and never update business columns in place.",
      "On correction, set `superseded_at = now()` on the old row and insert the corrected row with `recorded_at = now()`.",
      "Filter every read on both axes: valid time for the business date, system time for current or as-known knowledge.",
      "Expose two convenience views: `current_knowledge` and an as-known-on table function taking a date.",
      "Record the exact system-time cutoff each report queried, and reuse it to reproduce the report."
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
    term: "Schema-on-read vs. schema-on-write",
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
    relatedTerms: ["lakehouse-architecture", "dead-letter-queue", "etl-vs-elt", "oltp-vs-olap", "data-lake"],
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
    term: "Data lakehouse architecture",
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
      "Access policies defined in the catalog and enforced by integrated engines"
    ],
    implementationNotes: [
      "Pick one table format and one catalog for the platform and register every table there.",
      "Schedule compaction and snapshot expiry (`CALL system.rewrite_data_files(...)`, `expire_snapshots`) per table.",
      "Partition by the main filter column and let the table format track partitions instead of directory names.",
      "Grant access in the catalog, verify enforcement in each engine and block direct storage access that bypasses those grants.",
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
  },
  {
    slug: "mini-dimension-scd-type-4",
    term: "Mini-dimension (SCD Type 4)",
    aka: ["mini-dimension", "SCD Type 4", "profile dimension", "rapidly changing monster dimension"],
    domain: "data-modeling-architecture",
    short: "Split fast-churning bands (age band, credit tier) out of a big customer dimension so Type 2 history does not explode.",
    definition: "A mini-dimension moves a small set of volatile, low-cardinality attributes such as age band, credit tier or loyalty status out of a large customer dimension into their own table of distinct value combinations. The fact table carries the mini-dimension key captured at load time, so history is preserved on the fact while the core dimension keeps one stable row per customer. It is the fix when Type 2 versioning of a monthly-refreshed score would multiply a 10M-row dimension by every refresh.",
    voiceLineage: {
      primaryVoice: "Ralph Kimball · Dimensional Modeling",
      voiceId: "kimball-inmon-linstedt",
      traditionNote: "Comes from dimensional modeling's rapidly changing monster dimension pattern, which banding and splitting volatile attributes into a separate profile table was designed to tame."
    },
    typicalValues: [
      "Band continuous values first (income, age, score) so the mini-dimension stays at hundreds to low thousands of rows",
      "Candidate attributes change monthly or faster; attributes that change yearly stay Type 2 on the core dimension",
      "Store current_profile_key on the core dimension (Type 1 overwrite) for as-is reporting without touching facts"
    ],
    implementationNotes: [
      "Profile the change rate per attribute and move only the volatile, low-cardinality ones into the mini-dimension.",
      "Pre-generate every band combination (or insert new combinations on first sight) with a surrogate profile_key.",
      "Stamp profile_key onto each fact row at load time from the customer's profile as of the event date.",
      "Keep a Type 1 current_profile_key on the core dimension so dashboards can slice by today's band in one join."
    ],
    antiPatterns: [
      "Versioning a monthly credit score with Type 2 on a 10M-row customer dimension, multiplying it by every refresh.",
      "Putting raw continuous values (exact income, exact score) in the mini-dimension so it grows one row per customer.",
      "Joining facts to the profile via the customer's current key, which rewrites history to today's band."
    ],
    triggerPhrases: [
      "customer dimension too big",
      "scd2 table exploding",
      "credit score changes every month",
      "rapidly changing attributes",
      "age band history",
      "too many versions per customer"
    ],
    companionTerms: ["scd-type-2", "surrogate-vs-natural-key", "junk-dimension"],
    relatedTerms: ["scd-type-1-vs-type-3", "scd-type-6-hybrid", "fact-vs-dimension-table", "table-grain"],
    promptRule: "Move volatile banded attributes into a mini-dimension keyed on the fact at load time; keep one stable core row per customer.",
    promptAvoid: "Type 2 versioning of fast-changing scores on a large core dimension.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "Ana's age band and credit tier change three times in a year. Type 2 on the core dimension stores four Ana rows; a mini-dimension keeps one Ana row and records the band on each order instead.",
      leftTable: {
        name: "dim_customer_scd2 (every change versioned)",
        columns: ["customer_sk", "customer_id", "name", "age_band", "credit_tier", "valid_from"],
        rows: [
          [1, "C-1", "Ana", "25-34", "B", "2026-01-01"],
          [2, "C-1", "Ana", "25-34", "A", "2026-03-01"],
          [3, "C-1", "Ana", "35-44", "A", "2026-06-01"],
          [4, "C-1", "Ana", "35-44", "B", "2026-09-01"],
          [5, "C-2", "Ben", "45-54", "C", "2026-01-01"],
          [6, "C-2", "Ben", "45-54", "B", "2026-05-01"]
        ]
      },
      rightTable: {
        name: "dim_customer_profile (mini-dimension)",
        columns: ["profile_key", "age_band", "credit_tier"],
        rows: [
          [11, "25-34", "A"],
          [12, "25-34", "B"],
          [13, "35-44", "A"],
          [14, "35-44", "B"],
          [15, "45-54", "B"],
          [16, "45-54", "C"]
        ]
      },
      modes: [
        {
          id: "type2",
          label: "Type 2 on the core dimension",
          sqlSnippet: "SELECT customer_id, COUNT(*) AS versions\nFROM dim_customer_scd2\nGROUP BY customer_id;",
          outputColumns: ["customer_id", "versions"],
          outputRows: [["C-1", 4], ["C-2", 2]],
          status: "warn",
          metricReadout: { label: "Core rows per customer", value: "3.0", delta: "grows with every score refresh" }
        },
        {
          id: "mini",
          label: "Core dimension + mini-dimension (as-is)",
          sqlSnippet: "-- dim_customer: one row per customer, Type 1 current_profile_key\nSELECT c.customer_id, c.name, p.age_band, p.credit_tier\nFROM dim_customer c\nJOIN dim_customer_profile p ON p.profile_key = c.current_profile_key;",
          outputColumns: ["customer_id", "name", "age_band", "credit_tier"],
          outputRows: [["C-1", "Ana", "35-44", "B"], ["C-2", "Ben", "45-54", "B"]],
          status: "ok",
          metricReadout: { label: "Core rows per customer", value: "1.0", delta: "−67% rows" }
        },
        {
          id: "as-was",
          label: "Band at order time via fact.profile_key",
          sqlSnippet: "SELECT f.order_id, f.order_date, p.age_band, p.credit_tier\nFROM fct_orders f\nJOIN dim_customer_profile p USING (profile_key)\nWHERE f.customer_id = 'C-1';",
          outputColumns: ["order_id", "order_date", "age_band", "credit_tier"],
          outputRows: [["O-7", "2026-02-14", "25-34", "B"], ["O-9", "2026-07-02", "35-44", "A"]],
          status: "ok",
          metricReadout: { label: "History preserved", value: "on the fact", delta: "no core-row churn" }
        }
      ]
    }
  },
  {
    slug: "scd-type-6-hybrid",
    term: "SCD Type 6 (hybrid current + historical)",
    aka: ["SCD Type 6", "hybrid SCD", "Type 1+2+3 dimension", "current and historical attribute"],
    domain: "data-modeling-architecture",
    short: "Type 2 rows plus a current-value column overwritten on every version, so one join answers both as-was and as-is.",
    definition: "SCD Type 6 layers Type 1 and Type 3 behavior onto a Type 2 dimension: each version row keeps the attribute value that was true at the time, and a second current-value column is overwritten on every row for that business key whenever the attribute changes. A single join from the fact then supports both as-was reporting (group by the historical column) and as-is restated reporting (group by the current column). Without it, as-is questions need a second self-join back to the current row, which agents frequently get wrong.",
    voiceLineage: {
      primaryVoice: "Ralph Kimball · Dimensional Modeling",
      voiceId: "kimball-inmon-linstedt",
      traditionNote: "Named in the dimensional modeling tradition as the sum of Types 1, 2 and 3, built for organizations that must report the same facts under both historical and current hierarchies."
    },
    typicalValues: [
      "Column pairs per tracked attribute: territory_historical and territory_current",
      "Overwrite *_current on all versions of the key in the same MERGE that inserts the new Type 2 row",
      "Typical use: sales territory realignments, product category reorganizations, account ownership changes"
    ],
    implementationNotes: [
      "Add a *_current column next to each Type 2 attribute that needs as-is restatement.",
      "In the SCD MERGE, close the old version, insert the new one, then UPDATE *_current across every row of that natural key.",
      "Name the columns so intent is explicit to BI users and Text-to-SQL agents (historical vs current).",
      "Test that every version of a key carries the same *_current value."
    ],
    antiPatterns: [
      "Answering an as-is question by grouping on the historical column, so last year's bookings stay in the old territory.",
      "Self-joining the dimension to its current row with a missing is_current filter, multiplying fact rows.",
      "Updating *_current only on the newest row, leaving older versions with stale current values."
    ],
    triggerPhrases: [
      "territory realignment",
      "restate history to current territory",
      "as-is vs as-was",
      "report under current hierarchy",
      "old and new territory in one report",
      "current and historical value"
    ],
    companionTerms: ["scd-type-2", "scd-type-1-vs-type-3", "effective-date-gap-overlap"],
    relatedTerms: ["mini-dimension-scd-type-4", "surrogate-vs-natural-key", "bi-temporal-modeling", "conformed-dimension"],
    promptRule: "Keep the as-was value per Type 2 row and a *_current column overwritten across all versions so as-is and as-was need one join.",
    promptAvoid: "self-joining to the current dimension row to restate history.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "Rep R-7 moved from West to Central in April. Type 6 keeps both answers on one join: group by territory_hist for as-was, by territory_current for as-is.",
      leftTable: {
        name: "dim_rep (Type 6)",
        columns: ["rep_sk", "rep_id", "territory_hist", "territory_current", "valid_from", "valid_to"],
        rows: [
          [101, "R-7", "West", "Central", "2025-01-01", "2026-04-01"],
          [102, "R-7", "Central", "Central", "2026-04-01", "9999-12-31"],
          [103, "R-9", "East", "East", "2025-01-01", "9999-12-31"]
        ]
      },
      rightTable: {
        name: "fct_bookings",
        columns: ["booking_id", "rep_sk", "booking_date", "amount"],
        rows: [
          ["B-1", 101, "2026-02-10", 300],
          ["B-2", 101, "2026-03-05", 200],
          ["B-3", 102, "2026-05-20", 500],
          ["B-4", 103, "2026-05-22", 400]
        ]
      },
      modes: [
        {
          id: "as-was",
          label: "As-was (historical territory)",
          sqlSnippet: "SELECT d.territory_hist AS territory, SUM(f.amount) AS bookings\nFROM fct_bookings f JOIN dim_rep d USING (rep_sk)\nGROUP BY 1;",
          outputColumns: ["territory", "bookings"],
          outputRows: [["West", 500], ["Central", 500], ["East", 400]],
          status: "ok",
          metricReadout: { label: "West bookings (as-was)", value: "500" }
        },
        {
          id: "as-is",
          label: "As-is (current territory, same join)",
          sqlSnippet: "SELECT d.territory_current AS territory, SUM(f.amount) AS bookings\nFROM fct_bookings f JOIN dim_rep d USING (rep_sk)\nGROUP BY 1;",
          outputColumns: ["territory", "bookings"],
          outputRows: [["Central", 1000], ["East", 400]],
          status: "ok",
          metricReadout: { label: "Central bookings (as-is)", value: "1,000", delta: "1 join" }
        },
        {
          id: "type2-only",
          label: "Type 2 only: self-join to the current row",
          sqlSnippet: "SELECT cur.territory_hist AS territory, SUM(f.amount) AS bookings\nFROM fct_bookings f\nJOIN dim_rep d USING (rep_sk)\nJOIN dim_rep cur ON cur.rep_id = d.rep_id AND cur.valid_to = '9999-12-31'\nGROUP BY 1;",
          outputColumns: ["territory", "bookings"],
          outputRows: [["Central", 1000], ["East", 400]],
          status: "warn",
          metricReadout: { label: "Joins for as-is", value: "2", delta: "drop the current filter and rows fan out" }
        }
      ]
    }
  },
  {
    slug: "outrigger-dimension",
    term: "Outrigger dimension",
    aka: ["outrigger", "secondary dimension reference", "dimension-to-dimension key"],
    domain: "data-modeling-architecture",
    short: "A dimension referenced by another dimension; fine for a reused calendar or demographic table, harmful as a snowflake chain.",
    definition: "An outrigger is a secondary dimension referenced by a primary dimension, such as a customer's first-purchase date pointing to the shared date dimension or a county key pointing to a yearly demographics table. It is justified when the secondary table is large, maintained on a different cadence, or already exists as a conformed dimension. Used routinely, it becomes snowflaking: every query pays extra joins for attributes that should simply be flattened into the primary dimension.",
    voiceLineage: {
      primaryVoice: "Ralph Kimball · Dimensional Modeling",
      voiceId: "kimball-inmon-linstedt",
      traditionNote: "Dimensional modeling permits outriggers as a narrow, deliberate exception to flat dimensions, distinct from the routine normalization it discourages as snowflaking."
    },
    typicalValues: [
      "Justified: date roles on a dimension (first_purchase_date_key) pointing at the shared dim_date",
      "Justified: a separately sourced table refreshed yearly (census demographics) with thousands of rows",
      "Not justified: brand, manufacturer and category chains that rarely change and are always queried together",
      "Rule of thumb: at most one outrigger hop. The fact can reference the same dimension directly for a role at its grain"
    ],
    implementationNotes: [
      "Flatten low-volatility descriptive chains (brand, category, department) directly into the primary dimension.",
      "Use an outrigger only when the secondary table is conformed, large, or refreshed independently.",
      "Expose outrigger attributes through a view or semantic-layer join path so BI users never hand-write the hop.",
      "Document the outrigger in the model YAML so lineage tools and agents see the dimension-to-dimension edge."
    ],
    antiPatterns: [
      "Normalizing every product attribute into its own table, forcing four joins for a brand-by-department chart.",
      "Joining a fact to multiple outrigger rows for the same role, duplicating the fact in query results.",
      "Copying the full date dimension into the customer table instead of referencing the shared calendar."
    ],
    triggerPhrases: [
      "dimension references another dimension",
      "first purchase date on customer",
      "too many joins for product attributes",
      "should I snowflake this",
      "normalize the dimension",
      "dimension to dimension join"
    ],
    companionTerms: ["snowflake-schema", "star-schema", "role-playing-dimension"],
    relatedTerms: ["conformed-dimension", "centipede-fact-table-antipattern", "fact-vs-dimension-table", "ragged-variable-depth-hierarchy"],
    promptRule: "Flatten descriptive chains into the primary dimension; allow a single outrigger hop only to a conformed, large or independently maintained table.",
    promptAvoid: "snowflaking every attribute into its own lookup table.",
    demoConfig: {
      archetype: "tree-hierarchy-split",
      caption: "Same customer and product dimensions modeled three ways: a justified outrigger to shared tables, a harmful snowflake chain, and the flattened fix.",
      modes: [
        {
          id: "justified",
          label: "Justified outrigger",
          root: {
            label: "dim_customer",
            value: "2.1M rows",
            children: [
              { label: "Core attributes", value: "name, segment, region", badge: "in-dim", children: [{ label: "segment", value: "SMB" }, { label: "region", value: "West" }] },
              { label: "first_purchase_date_key to dim_date", value: "shared calendar", badge: "outrigger", children: [{ label: "fiscal_quarter", value: "FY26-Q3" }, { label: "is_holiday_week", value: "Y" }] },
              { label: "county_key to dim_county_demographics", value: "3,143 rows, refreshed yearly", badge: "outrigger", children: [{ label: "median_household_income", value: "71,200" }, { label: "urban_rural_code", value: "2" }] }
            ]
          },
          reconciliationNote: "Both outriggers point at tables that are conformed or maintained on their own cadence, so referencing them beats copying them. The fact reaches these customer attributes through dim_customer and can still carry its own date key to dim_date."
        },
        {
          id: "snowflake",
          label: "Harmful snowflake chain",
          root: {
            label: "dim_product",
            value: "48K rows",
            children: [
              { label: "brand_key to dim_brand", value: "+1 join", badge: "snowflake", children: [{ label: "manufacturer_key to dim_manufacturer", value: "+1 join" }, { label: "country_key to dim_country", value: "+1 join" }] },
              { label: "category_key to dim_category", value: "+1 join", badge: "snowflake", children: [{ label: "department_key to dim_department", value: "+1 join" }] }
            ]
          },
          reconciliationNote: "A brand-by-department chart now needs four joins (product, brand, category, department) for attributes that change a few times a year. BI tools and agents routinely miss a hop or join through the wrong path."
        },
        {
          id: "flattened",
          label: "Flattened primary dimension",
          root: {
            label: "dim_product",
            value: "48K rows, 0 extra joins",
            children: [
              { label: "Brand attributes", value: "brand_name, manufacturer, country", badge: "flattened", children: [{ label: "brand_name", value: "Northfield" }, { label: "manufacturer", value: "Acme Goods" }] },
              { label: "Category attributes", value: "category, department", badge: "flattened", children: [{ label: "category", value: "Cookware" }, { label: "department", value: "Home" }] }
            ]
          },
          reconciliationNote: "Denormalizing the chain costs a few redundant strings per row and removes every dimension-to-dimension join from analyst SQL."
        }
      ]
    }
  },
  {
    slug: "late-arriving-dimension-inferred",
    term: "Late-arriving dimension (inferred member)",
    aka: ["inferred member", "early-arriving fact", "placeholder dimension row", "late-arriving dimension"],
    domain: "data-modeling-architecture",
    short: "When a fact arrives before its customer or product exists, insert a flagged placeholder row instead of dropping the fact.",
    definition: "A late-arriving dimension occurs when a fact (an order) lands before its dimension record (the new customer from CRM) has been loaded. Rather than dropping the fact with an inner join or parking it on a generic Unknown key forever, the load inserts an inferred member: a placeholder dimension row with the natural key, default attributes and an is_inferred flag. When the real record arrives, the placeholder is updated in place, so facts already pointing at its surrogate key pick up the correct attributes with no fact reload.",
    voiceLineage: {
      primaryVoice: "Ralph Kimball · Dimensional Modeling",
      voiceId: "kimball-inmon-linstedt",
      traditionNote: "Part of dimensional modeling's ETL subsystem guidance, which treats early-arriving facts as normal and resolves them with inferred dimension members rather than rejected rows."
    },
    typicalValues: [
      "is_inferred flag on the dimension; monitor inferred share (alert if more than 1-2% of fact rows after 24h)",
      "Reserve -1 for genuinely missing keys (NULL source key), not for keys that will arrive later",
      "Update the inferred row in place (Type 1) on first real arrival, then resume normal Type 2 tracking"
    ],
    implementationNotes: [
      "Before the fact load, insert inferred rows for any natural key in staging that has no dimension row.",
      "Assign the inferred row a normal surrogate key so facts reference it permanently.",
      "On the dimension load, match on natural key and overwrite inferred rows in place, clearing is_inferred.",
      "Track the count and age of inferred members as a freshness signal for the upstream source."
    ],
    antiPatterns: [
      "Inner-joining facts to the dimension so orders from brand-new customers silently disappear.",
      "Mapping late keys to a shared -1 Unknown member, so revenue never re-attributes once the customer loads.",
      "Opening a new Type 2 version when the real record replaces the placeholder, leaving facts on the empty version."
    ],
    triggerPhrases: [
      "orders missing after join",
      "customer not in dimension yet",
      "revenue drops for new customers",
      "fact arrives before dimension",
      "unknown customer key",
      "inner join dropping rows"
    ],
    companionTerms: ["surrogate-vs-natural-key", "scd-type-2", "late-arriving-data"],
    relatedTerms: ["referential-integrity-test", "transaction-fact-table", "upsert-merge-semantics", "conformed-dimension"],
    promptRule: "Insert flagged inferred dimension members for unseen natural keys before loading facts, then overwrite them in place when the real record lands.",
    promptAvoid: "inner joins that drop early-arriving facts or permanent Unknown keys.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "Order O-3 belongs to customer C-9, who has not reached the warehouse yet. Inner joins drop it, a -1 key strands it, an inferred member keeps it and heals later.",
      leftTable: {
        name: "stg_orders",
        columns: ["order_id", "customer_id", "amount"],
        rows: [["O-1", "C-1", 100], ["O-2", "C-2", 250], ["O-3", "C-9", 80]]
      },
      rightTable: {
        name: "dim_customer",
        columns: ["customer_sk", "customer_id", "name", "is_inferred"],
        rows: [[1, "C-1", "Ana", "N"], [2, "C-2", "Ben", "N"]]
      },
      modes: [
        {
          id: "inner",
          label: "Inner join (drops the fact)",
          sqlSnippet: "SELECT o.order_id, d.customer_sk, o.amount\nFROM stg_orders o\nJOIN dim_customer d USING (customer_id);",
          outputColumns: ["order_id", "customer_sk", "amount"],
          outputRows: [["O-1", 1, 100], ["O-2", 2, 250]],
          status: "error",
          metricReadout: { label: "Revenue loaded", value: "350 of 430", delta: "−80 dropped" }
        },
        {
          id: "unknown",
          label: "Default to -1 Unknown",
          sqlSnippet: "SELECT o.order_id, COALESCE(d.customer_sk, -1) AS customer_sk, o.amount\nFROM stg_orders o\nLEFT JOIN dim_customer d USING (customer_id);",
          outputColumns: ["order_id", "customer_sk", "amount"],
          outputRows: [["O-1", 1, 100], ["O-2", 2, 250], ["O-3", -1, 80]],
          status: "warn",
          metricReadout: { label: "Revenue loaded", value: "430", delta: "O-3 stuck on Unknown forever" },
          highlightRows: [2]
        },
        {
          id: "inferred",
          label: "Insert inferred member, then join",
          sqlSnippet: "INSERT INTO dim_customer (customer_id, name, is_inferred)\nSELECT DISTINCT o.customer_id, 'Pending (inferred)', 'Y'\nFROM stg_orders o\nLEFT JOIN dim_customer d USING (customer_id)\nWHERE d.customer_id IS NULL;\n\nSELECT o.order_id, d.customer_sk, o.amount, d.is_inferred\nFROM stg_orders o JOIN dim_customer d USING (customer_id);",
          outputColumns: ["order_id", "customer_sk", "amount", "is_inferred"],
          outputRows: [["O-1", 1, 100, "N"], ["O-2", 2, 250, "N"], ["O-3", 3, 80, "Y"]],
          status: "ok",
          metricReadout: { label: "Revenue loaded", value: "430", delta: "C-9 row overwritten in place on arrival" },
          highlightRows: [2]
        }
      ]
    }
  },
  {
    slug: "ragged-variable-depth-hierarchy",
    term: "Hierarchy bridge table",
    aka: ["ragged hierarchy", "variable-depth hierarchy", "closure table", "hierarchy bridge", "parent-child hierarchy"],
    domain: "data-modeling-architecture",
    short: "Model uneven org charts or category trees with an ancestor-descendant bridge instead of a fixed number of self-joins.",
    definition: "A ragged hierarchy has branches of different depths, such as a category tree where Gift Cards sits at level 1 and Knives sits at level 4, or an org chart with uneven reporting lines. Hardcoding N self-joins or level_1..level_N columns silently drops or misplaces facts booked deeper or shallower than the assumed depth. A hierarchy bridge (closure table) stores one row per ancestor-descendant pair with the depth between them, so a roll-up to any node is a single equi-join and a SUM.",
    voiceLineage: {
      primaryVoice: "Ralph Kimball · Dimensional Modeling",
      voiceId: "kimball-inmon-linstedt",
      traditionNote: "Dimensional modeling handles variable-depth recursive hierarchies with a hierarchy bridge of every ancestor-descendant path, keeping roll-ups to plain joins that any BI tool can run."
    },
    typicalValues: [
      "Bridge rows = sum over nodes of (depth + 1); a 10K-node tree of depth 6 is well under 100K rows",
      "Columns: ancestor_key, descendant_key, depth_from_ancestor, is_leaf",
      "Include the zero-depth self row for every node so facts booked at a parent still roll up"
    ],
    implementationNotes: [
      "Build the bridge with a recursive CTE over the parent-child source table and rebuild it whenever the tree changes.",
      "Include a depth-0 row (node to itself) so facts on non-leaf nodes are counted.",
      "Roll up with SUM(f.measure) JOIN bridge ON b.descendant_key = f.node_key WHERE b.ancestor_key = :node.",
      "For flattened BI columns, pad short branches (repeat the last real level) rather than leaving NULL levels."
    ],
    antiPatterns: [
      "Hardcoding three self-joins for a category tree, so revenue booked at depth 1 or depth 4 disappears.",
      "Leaving level_3 and level_4 NULL for short branches, so GROUP BY level_4 shows a big NULL bucket.",
      "Omitting the depth-0 self row, dropping facts booked directly on parent nodes."
    ],
    triggerPhrases: [
      "org chart rollup",
      "category tree uneven depth",
      "recursive hierarchy",
      "parent child rollup",
      "hierarchy self join",
      "manager chain"
    ],
    companionTerms: ["bridge-table-many-to-many", "star-schema", "graph-data-modeling"],
    relatedTerms: ["outrigger-dimension", "conformed-dimension", "snowflake-schema", "role-playing-dimension"],
    promptRule: "Roll up variable-depth hierarchies through an ancestor-descendant bridge with depth-0 self rows; never hardcode a fixed number of self-joins.",
    promptAvoid: "fixed-depth self-joins and NULL-padded level columns.",
    demoConfig: {
      archetype: "tree-hierarchy-split",
      caption: "1,000 of revenue booked across a category tree of uneven depth. A fixed join that assumes level-2 leaves keeps 620; a closure-table bridge reconciles all 1,000.",
      modes: [
        {
          id: "fixed",
          label: "Hardcoded level-2 self-join",
          root: {
            label: "All categories",
            value: "620 of 1,000",
            children: [
              { label: "Apparel", value: "620", children: [{ label: "Shoes", value: "400" }, { label: "Tops", value: "220" }] },
              { label: "Home", value: "0", badge: "depth-4 facts dropped", children: [{ label: "Kitchen", value: "0" }] },
              { label: "Gift Cards", value: "0", badge: "depth-1 facts dropped" }
            ]
          },
          reconciliationNote: "The join assumes every fact is booked at level 2. Knives (level 4, 260) and Gift Cards (level 1, 120) never match, and nothing errors."
        },
        {
          id: "bridge",
          label: "Closure-table bridge",
          root: {
            label: "All categories",
            value: "1,000",
            children: [
              { label: "Apparel", value: "620", children: [{ label: "Shoes", value: "400" }, { label: "Tops", value: "220" }] },
              { label: "Home", value: "260", badge: "depth 4", children: [{ label: "Kitchen › Cookware › Knives", value: "260" }] },
              { label: "Gift Cards", value: "120", badge: "depth-0 self row", children: [{ label: "Booked on the node itself", value: "120" }] }
            ]
          },
          reconciliationNote: "One row per ancestor-descendant pair plus a self row per node: SUM(revenue) for any ancestor is one equi-join, and the total reconciles to 1,000."
        },
        {
          id: "padded",
          label: "Flattened level columns, padded",
          root: {
            label: "All categories",
            value: "1,000",
            children: [
              { label: "Apparel", value: "620", children: [{ label: "Apparel › Shoes › Shoes › Shoes", value: "400" }, { label: "Apparel › Tops › Tops › Tops", value: "220" }] },
              { label: "Home", value: "260", children: [{ label: "Home › Kitchen › Cookware › Knives", value: "260" }] },
              { label: "Gift Cards", value: "120", badge: "padded", children: [{ label: "Gift Cards › Gift Cards › Gift Cards › Gift Cards", value: "120" }] }
            ]
          },
          reconciliationNote: "For BI tools that need fixed level columns, repeat the last real level instead of NULL so every GROUP BY level_n still reconciles."
        }
      ]
    }
  },
  {
    slug: "header-line-allocation-grain",
    term: "Allocated facts",
    aka: ["header allocation", "order-level charge allocation", "allocated freight", "line-level allocation"],
    domain: "data-modeling-architecture",
    short: "Spread order-level shipping, tax and discounts down to lines by a stated rule instead of repeating them on every line.",
    definition: "Order headers carry measures at the order grain (shipping, order-level discount, tax), while order lines carry measures at the line grain. Joining header to lines repeats each header measure on every line, so any sum at the line grain inflates it by the line count. The fix is to allocate header measures to lines by an explicit rule (revenue share, quantity share, or weight), handle the rounding remainder, and keep the allocated columns additive so the line fact reconciles to the header.",
    voiceLineage: {
      primaryVoice: "Ralph Kimball · Dimensional Modeling",
      voiceId: "kimball-inmon-linstedt",
      traditionNote: "Dimensional modeling resolves header and line grain conflicts by allocating header facts down to the line so a single atomic fact table can be summed in any direction."
    },
    typicalValues: [
      "Allocate by line revenue share by default; use weight or volume share for freight when available",
      "Push the penny rounding remainder to the largest line so allocated sums equal the header exactly",
      "Reconciliation test: SUM(allocated_shipping) by order = header shipping, tolerance 0.00"
    ],
    implementationNotes: [
      "Agree the allocation rule per measure with finance and document it in the model YAML.",
      "Compute allocations with a window: header_amount * line_amount / SUM(line_amount) OVER (PARTITION BY order_id).",
      "Round to currency precision and assign the remainder to one deterministic line.",
      "Add a reconciliation test comparing allocated totals per order back to the header table."
    ],
    antiPatterns: [
      "Joining order_header to order_lines and summing shipping, inflating it by the number of lines.",
      "Dividing header amounts by line count when lines have very different values, distorting product margin.",
      "Allocating without handling rounding, so totals drift from finance by a few cents per order."
    ],
    triggerPhrases: [
      "shipping repeated on every line",
      "order discount per line item",
      "allocate freight to lines",
      "header and line grain",
      "tax inflated after join",
      "product margin with shipping"
    ],
    companionTerms: ["table-grain", "fanout-join", "transaction-fact-table"],
    relatedTerms: ["bridge-table-many-to-many", "degenerate-dimension", "non-additive-fact-ratio", "consolidated-fact-table"],
    promptRule: "Allocate header-grain measures down to lines by a documented rule with remainder handling, and test that line sums reconcile to the header.",
    promptAvoid: "repeating header measures on every line row.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "Order O-1 has three lines, 12 of shipping and a 30 discount. Joining the header repeats both on every line; allocating by revenue share reconciles to 20 of shipping charged in total.",
      leftTable: {
        name: "order_header",
        columns: ["order_id", "shipping", "order_discount"],
        rows: [["O-1", 12, 30], ["O-2", 8, 0]]
      },
      rightTable: {
        name: "order_lines",
        columns: ["order_id", "line", "sku", "line_amount"],
        rows: [["O-1", 1, "A", 100], ["O-1", 2, "B", 50], ["O-1", 3, "C", 150], ["O-2", 1, "D", 80]]
      },
      modes: [
        {
          id: "repeat",
          label: "Join header to lines",
          sqlSnippet: "SELECT l.order_id, l.line, l.line_amount, h.shipping, h.order_discount\nFROM order_lines l JOIN order_header h USING (order_id);",
          outputColumns: ["order_id", "line", "line_amount", "shipping", "order_discount"],
          outputRows: [["O-1", 1, 100, 12, 30], ["O-1", 2, 50, 12, 30], ["O-1", 3, 150, 12, 30], ["O-2", 1, 80, 8, 0]],
          status: "error",
          metricReadout: { label: "SUM(shipping)", value: "44", delta: "vs 20 charged" }
        },
        {
          id: "allocate",
          label: "Allocate by line revenue share",
          sqlSnippet: "SELECT l.order_id, l.line, l.line_amount,\n  ROUND(h.shipping * l.line_amount / SUM(l.line_amount) OVER (PARTITION BY l.order_id), 2) AS shipping_alloc,\n  ROUND(h.order_discount * l.line_amount / SUM(l.line_amount) OVER (PARTITION BY l.order_id), 2) AS discount_alloc\nFROM order_lines l JOIN order_header h USING (order_id);",
          outputColumns: ["order_id", "line", "line_amount", "shipping_alloc", "discount_alloc"],
          outputRows: [["O-1", 1, 100, 4, 10], ["O-1", 2, 50, 2, 5], ["O-1", 3, 150, 6, 15], ["O-2", 1, 80, 8, 0]],
          status: "ok",
          metricReadout: { label: "SUM(shipping_alloc)", value: "20", delta: "reconciles to headers" }
        },
        {
          id: "header-grain",
          label: "Report header measures at header grain",
          sqlSnippet: "SELECT SUM(shipping) AS shipping, SUM(order_discount) AS discount\nFROM order_header;",
          outputColumns: ["shipping", "discount"],
          outputRows: [[20, 30]],
          status: "ok",
          metricReadout: { label: "Shipping / discount", value: "20 / 30", delta: "no line split available" }
        }
      ]
    }
  },
  {
    slug: "non-additive-fact-ratio",
    term: "Non-additive fact (ratios & unit prices)",
    aka: ["non-additive fact", "ratio measure", "unit price measure"],
    domain: "data-modeling-architecture",
    short: "Store a ratio's numerator and denominator, not the ratio; AVG(margin_pct) and SUM(unit_price) are wrong at any roll-up.",
    definition: "Ratios, percentages and unit prices are non-additive: they cannot be summed, and a plain average across rows weights a tiny store the same as a flagship. The model should store the additive components (revenue and cost, extended amount and quantity) and compute the ratio at query time at the reporting grain. This is the specific case agents get wrong most often, emitting AVG(margin_pct) or SUM(unit_price) because the column exists.",
    voiceLineage: {
      primaryVoice: "Ralph Kimball · Dimensional Modeling",
      voiceId: "kimball-inmon-linstedt",
      traditionNote: "Dimensional modeling insists that facts be stored as fully additive components wherever possible, with ratios derived at query time rather than persisted as measures."
    },
    typicalValues: [
      "Margin % = (SUM(revenue) - SUM(cost)) / SUM(revenue), never AVG(margin_pct)",
      "Average selling price = SUM(extended_amount) / SUM(quantity), never AVG(unit_price)",
      "Conversion rate = SUM(conversions) / SUM(sessions) at the reporting grain"
    ],
    implementationNotes: [
      "Persist numerator and denominator columns on the fact; drop or hide stored ratio columns from BI.",
      "Define ratios once as derived metrics in the semantic layer (ratio type), not as columns.",
      "Add a lint or review rule flagging AVG() or SUM() over columns named *_pct, *_rate or unit_price.",
      "When a source only provides the ratio, also ingest its base (for example sessions) so it can be reweighted."
    ],
    antiPatterns: [
      "AVG(margin_pct) across stores, overstating chain margin because small high-margin stores count equally.",
      "SUM(unit_price) in a product roll-up, producing a meaningless number.",
      "Storing conversion rate per day and averaging the stored values into a monthly figure."
    ],
    triggerPhrases: [
      "average margin across stores",
      "avg of margin percent",
      "blended margin is wrong",
      "average selling price",
      "sum of percentages",
      "weighted average"
    ],
    companionTerms: ["semi-additive-facts", "metricflow-semantic-models", "table-grain"],
    relatedTerms: ["simpsons-paradox", "metric-registry", "pre-aggregation-rollup-cube", "header-line-allocation-grain"],
    promptRule: "Store additive numerator and denominator components and compute ratios at the reporting grain as SUM(num) / SUM(den).",
    promptAvoid: "AVG() over stored percentages or SUM() over unit prices.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "Two stores: a flagship at 40% margin and a kiosk at 70%. Averaging the stored percentage says 55%; recomputing from components gives the true 42.7%. Unit prices behave the same way.",
      leftTable: {
        name: "store_day",
        columns: ["store", "revenue", "cost", "margin_pct"],
        rows: [["Flagship", 1000, 600, 40], ["Kiosk", 100, 30, 70]]
      },
      rightTable: {
        name: "order_lines",
        columns: ["sku", "qty", "unit_price", "extended_amount"],
        rows: [["A", 10, 2, 20], ["B", 1, 50, 50]]
      },
      modes: [
        {
          id: "avg-ratio",
          label: "AVG(margin_pct)",
          sqlSnippet: "SELECT AVG(margin_pct) AS chain_margin_pct FROM store_day;",
          outputColumns: ["chain_margin_pct"],
          outputRows: [[55]],
          status: "error",
          metricReadout: { label: "Chain margin", value: "55.0%", delta: "+12.3 pts overstated" }
        },
        {
          id: "components",
          label: "Recompute from components",
          sqlSnippet: "SELECT ROUND(100.0 * (SUM(revenue) - SUM(cost)) / SUM(revenue), 1) AS chain_margin_pct\nFROM store_day;",
          outputColumns: ["chain_margin_pct"],
          outputRows: [[42.7]],
          status: "ok",
          metricReadout: { label: "Chain margin", value: "42.7%" }
        },
        {
          id: "avg-price",
          label: "AVG(unit_price) as selling price",
          sqlSnippet: "SELECT AVG(unit_price) AS avg_selling_price FROM order_lines;",
          outputColumns: ["avg_selling_price"],
          outputRows: [[26]],
          status: "error",
          metricReadout: { label: "Average selling price", value: "26.00", delta: "4x the true 6.36" }
        },
        {
          id: "asp",
          label: "SUM(extended) / SUM(qty)",
          sqlSnippet: "SELECT ROUND(SUM(extended_amount) / SUM(qty), 2) AS avg_selling_price\nFROM order_lines;",
          outputColumns: ["avg_selling_price"],
          outputRows: [[6.36]],
          status: "ok",
          metricReadout: { label: "Average selling price", value: "6.36" }
        }
      ]
    }
  },
  {
    slug: "consolidated-fact-table",
    term: "Consolidated fact table",
    aka: ["consolidated fact", "budget vs actual fact", "drill-across fact", "plan vs actual table"],
    domain: "data-modeling-architecture",
    short: "Pre-combine facts from two processes (budget and actuals) at a shared conformed grain instead of joining them in BI.",
    definition: "A consolidated fact table aligns measures from separate business processes, such as monthly budget by department and posted actuals by transaction, at a common grain and conformed dimensions, then stores them side by side. Building it with aggregate-then-union (or a full outer join on the conformed keys) keeps rows that exist in only one process. Joining the two raw facts directly in BI fans out the coarser one and silently drops non-matching rows.",
    voiceLineage: {
      primaryVoice: "Ralph Kimball · Dimensional Modeling",
      voiceId: "kimball-inmon-linstedt",
      traditionNote: "Dimensional modeling builds consolidated facts as a physical form of drilling across conformed dimensions, used when two processes are compared so often that a pre-joined table pays off."
    },
    typicalValues: [
      "Common grain is the coarser of the two (budget is often month x department x account)",
      "Aggregate each source to the shared grain, UNION ALL with zero-filled measures, then GROUP BY",
      "Variance columns (actual - budget) computed in the semantic layer, not stored"
    ],
    implementationNotes: [
      "Pick the shared grain and the conformed dimensions both processes support.",
      "Aggregate the finer fact (daily actuals) up to the shared grain before combining.",
      "Combine with UNION ALL plus GROUP BY (or FULL OUTER JOIN on every conformed key) so one-sided rows survive.",
      "Test that consolidated totals equal each source fact's total for the same period."
    ],
    antiPatterns: [
      "Inner-joining budget to daily actuals on month and department, repeating budget per transaction and losing unbudgeted spend.",
      "Building budget-vs-actual in a BI tool with a blended join that differs per dashboard.",
      "Consolidating at a grain one source does not have, inventing budget by product when budget is by department."
    ],
    triggerPhrases: [
      "budget vs actual",
      "plan vs actual report",
      "compare forecast to actuals",
      "join budget table to actuals",
      "variance to plan",
      "drill across two fact tables"
    ],
    companionTerms: ["conformed-dimension", "table-grain", "enterprise-bus-matrix"],
    relatedTerms: ["chasm-trap", "fanout-join", "periodic-snapshot-fact", "header-line-allocation-grain"],
    promptRule: "Aggregate each process to a shared conformed grain and combine with UNION ALL plus GROUP BY so one-sided rows survive.",
    promptAvoid: "joining raw facts from different processes at mismatched grains.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "Budget is monthly by department; actuals are daily postings. Joining them inflates budget to 300 and loses Ops entirely. Consolidating at month x department keeps every row: 280 budget and 275 actual.",
      leftTable: {
        name: "fct_budget",
        columns: ["month", "dept", "budget"],
        rows: [["2026-01", "Sales", 100], ["2026-01", "Ops", 80], ["2026-02", "Sales", 100]]
      },
      rightTable: {
        name: "fct_actuals",
        columns: ["posting_date", "dept", "actual"],
        rows: [["2026-01-05", "Sales", 60], ["2026-01-20", "Sales", 50], ["2026-02-11", "Sales", 95], ["2026-02-14", "Ops", 70]]
      },
      modes: [
        {
          id: "raw-join",
          label: "Join raw facts on month + dept",
          sqlSnippet: "SELECT b.month, b.dept, b.budget, a.actual\nFROM fct_budget b\nJOIN fct_actuals a\n  ON TO_CHAR(a.posting_date, 'YYYY-MM') = b.month AND a.dept = b.dept;",
          outputColumns: ["month", "dept", "budget", "actual"],
          outputRows: [["2026-01", "Sales", 100, 60], ["2026-01", "Sales", 100, 50], ["2026-02", "Sales", 100, 95]],
          status: "error",
          metricReadout: { label: "SUM(budget) / SUM(actual)", value: "300 / 205", delta: "true 280 / 275" },
          highlightRows: [1]
        },
        {
          id: "consolidated",
          label: "Aggregate, UNION ALL, GROUP BY",
          sqlSnippet: "SELECT month, dept, SUM(budget) AS budget, SUM(actual) AS actual\nFROM (\n  SELECT month, dept, budget, 0 AS actual FROM fct_budget\n  UNION ALL\n  SELECT TO_CHAR(posting_date, 'YYYY-MM'), dept, 0, actual FROM fct_actuals\n) x\nGROUP BY month, dept;",
          outputColumns: ["month", "dept", "budget", "actual"],
          outputRows: [["2026-01", "Ops", 80, 0], ["2026-01", "Sales", 100, 110], ["2026-02", "Ops", 0, 70], ["2026-02", "Sales", 100, 95]],
          status: "ok",
          metricReadout: { label: "SUM(budget) / SUM(actual)", value: "280 / 275", delta: "both sources reconcile" }
        }
      ]
    }
  },
  {
    slug: "centipede-fact-table-antipattern",
    term: "Centipede fact table anti-pattern",
    aka: ["centipede fact table", "over-normalized fact", "too many dimension keys"],
    domain: "data-modeling-architecture",
    short: "A fact table with 40+ keys to tiny dimensions; fold flags into junk dimensions and hierarchy levels into one dimension.",
    definition: "A centipede fact table carries dozens of foreign keys, one per small lookup (each flag, each hierarchy level, each status code), because every attribute was normalized into its own dimension. Queries need long join chains, BI models become unreadable, and wide fact rows waste storage. The fix is to collapse correlated low-cardinality flags into junk dimensions, fold hierarchy levels (day, month, quarter) into a single dimension, and keep only keys that represent genuinely independent dimensions.",
    voiceLineage: {
      primaryVoice: "Ralph Kimball · Dimensional Modeling",
      voiceId: "kimball-inmon-linstedt",
      traditionNote: "Dimensional modeling names the centipede as a design smell and prescribes junk dimensions and denormalized hierarchies to bring fact tables back to a handful of meaningful keys."
    },
    typicalValues: [
      "Most transaction facts need roughly 8-15 dimension keys; 25+ is a review trigger",
      "Separate keys for date, month and quarter of the same event are a centipede signature",
      "Five boolean flags with 32 combinations belong in one junk dimension, not five dimensions"
    ],
    implementationNotes: [
      "List every foreign key on the fact and group them by the real business dimension they describe.",
      "Merge hierarchy levels into one dimension (dim_date already holds month and quarter).",
      "Collapse low-cardinality flags and codes into a junk dimension keyed by their observed combinations.",
      "Re-point BI models to the consolidated keys and drop the redundant ones."
    ],
    antiPatterns: [
      "Generating one dimension table per source column because an agent normalized the schema mechanically.",
      "Keeping date_key, month_key and quarter_key on the same fact row.",
      "Adding a new dimension key for every new status flag instead of extending the junk dimension."
    ],
    triggerPhrases: [
      "fact table has too many foreign keys",
      "too many small dimension tables",
      "normalize every column",
      "star schema hard to read",
      "dozens of lookup tables",
      "flag tables everywhere"
    ],
    companionTerms: ["junk-dimension", "star-schema", "fact-vs-dimension-table"],
    relatedTerms: ["snowflake-schema", "outrigger-dimension", "one-big-table-obt", "degenerate-dimension"],
    promptRule: "Keep fact tables to keys for genuinely independent dimensions; fold hierarchy levels into one dimension and flags into junk dimensions.",
    promptAvoid: "a separate dimension key for every flag, code or hierarchy level.",
    demoConfig: {
      archetype: "architecture-tradeoff-dial",
      caption: "Four ways to carry 40 descriptive attributes around an order fact, scored on what analysts and engines feel. Pick a workload to see which shape wins.",
      axes: ["Query readability", "Join performance", "Attribute flexibility", "Load simplicity"],
      options: [
        { id: "centipede", label: "Centipede: 40+ tiny dimension keys", scores: [20, 25, 70, 30], bestFor: "Almost never; only as a transitional state before consolidation", avoidWhen: "Analysts or agents write SQL against the model" },
        { id: "consolidated", label: "Consolidated star with junk dimensions", scores: [85, 80, 75, 70], bestFor: "Governed BI marts with stable flags and hierarchies", avoidWhen: "Attributes are completely unknown and change weekly" },
        { id: "flattened", label: "Flags and levels flattened into core dimensions", scores: [85, 85, 55, 75], bestFor: "Small attribute sets that always travel with one dimension", avoidWhen: "Flags describe the transaction, not the customer or product" },
        { id: "obt", label: "One big table", scores: [90, 90, 40, 50], bestFor: "A single exploratory or ML feature extract", avoidWhen: "Many processes share the same conformed dimensions" }
      ],
      presets: [
        { id: "bi-mart", label: "Governed BI mart for finance and ops", recommendedOptionId: "consolidated", rationale: "Junk dimensions absorb the flags and dim_date absorbs the hierarchy levels, cutting the key count from 40+ to about 10." },
        { id: "customer-attrs", label: "Ten loyalty flags that describe the customer", recommendedOptionId: "flattened", rationale: "Customer-level flags belong on dim_customer; they never needed their own keys on the fact." },
        { id: "ml-extract", label: "One-off churn feature extract", recommendedOptionId: "obt", rationale: "A single denormalized extract is simplest when nothing else reuses its dimensions." }
      ]
    }
  },
  {
    slug: "point-in-time-pit-table",
    term: "Point-in-time (PIT) table",
    aka: ["PIT table", "point-in-time table", "snapshot key table", "satellite PIT"],
    domain: "data-modeling-architecture",
    short: "Precompute the latest load per satellite as of each snapshot so history queries use equi-joins, not BETWEEN.",
    definition: "A PIT table stores, for each hub key and snapshot date, each attached satellite's hash key and latest load timestamp at or before that cutoff. Business validity requires separate effective-date logic. Downstream history queries then equi-join each satellite on (hash key, load timestamp) instead of running a range join with BETWEEN or a correlated MAX subquery per satellite. It turns the most expensive pattern in Data Vault and multi-SCD2 querying into cheap, predictable joins, at the cost of one more table to rebuild on each load.",
    voiceLineage: {
      primaryVoice: "Dan Linstedt · Data Vault",
      voiceId: "kimball-inmon-linstedt",
      traditionNote: "Part of Data Vault 2.0's query-assistance structures, which add PIT and bridge tables in the business vault so raw satellites stay insert-only while marts stay fast."
    },
    typicalValues: [
      "Grain: one row per hub key per snapshot date (daily or month-end, matching reporting needs)",
      "One hash-key and load-timestamp pair per satellite; point missing history at the ghost record's pair, not NULL",
      "Rebuild or incrementally append after each satellite load; keep only the snapshot window marts need"
    ],
    implementationNotes: [
      "Generate the snapshot calendar (date spine) for the window your marts actually query.",
      "For each satellite, find the latest load timestamp at or before each snapshot date and store it with that row's hash key in the PIT row.",
      "Equi-join marts to each satellite on its own (hash key, load_dts) pair stored in the PIT table.",
      "Use a ghost record (zero key, default values) for snapshots before a satellite's first row so joins stay inner."
    ],
    antiPatterns: [
      "Joining every satellite with BETWEEN load_dts AND load_end_dts for every snapshot date, scanning full history repeatedly.",
      "Joining satellites on hash key only, picking up every version and multiplying rows.",
      "Joining to the latest satellite row, which rewrites history to current values."
    ],
    triggerPhrases: [
      "data vault queries slow",
      "multiple satellites history",
      "as of date across satellites",
      "range join between valid dates",
      "snapshot of customer state each day",
      "satellite join performance"
    ],
    companionTerms: ["data-vault-hub-link-sat", "date-spine-gap-filling", "asof-join"],
    relatedTerms: ["scd-type-2", "bi-temporal-modeling", "effective-date-gap-overlap", "periodic-snapshot-fact"],
    promptRule: "Precompute a PIT table of satellite hash keys and load timestamps per hub key and snapshot date, and equi-join satellites through it.",
    promptAvoid: "range joins across multiple satellites for every snapshot.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "Customer H1's city change was loaded in March and tier change in February. Joining the latest rows erases history; range joins are correct but expensive; a PIT table gives the same answer with equi-joins.",
      leftTable: {
        name: "sat_customer_address",
        columns: ["hk", "load_dts", "city"],
        rows: [["H1", "2026-01-01", "Austin"], ["H1", "2026-03-15", "Denver"]]
      },
      rightTable: {
        name: "sat_customer_tier",
        columns: ["hk", "load_dts", "tier"],
        rows: [["H1", "2026-01-01", "Silver"], ["H1", "2026-02-10", "Gold"]]
      },
      modes: [
        {
          id: "latest",
          label: "Join the latest satellite rows",
          sqlSnippet: "SELECT s.snapshot_date, a.city, t.tier\nFROM snapshots s\nJOIN latest_address a ON a.hk = s.hk\nJOIN latest_tier t ON t.hk = s.hk;",
          outputColumns: ["snapshot_date", "city", "tier"],
          outputRows: [["2026-02-01", "Denver", "Gold"], ["2026-03-01", "Denver", "Gold"], ["2026-04-01", "Denver", "Gold"]],
          status: "error",
          metricReadout: { label: "Snapshots with correct history", value: "1 of 3" }
        },
        {
          id: "range",
          label: "Range join per satellite",
          sqlSnippet: "-- load_end_dts: next row's load_dts, or 9999-12-31 for the latest row\nSELECT s.snapshot_date, a.city, t.tier\nFROM snapshots s\nJOIN sat_customer_address a ON a.hk = s.hk\n  AND s.snapshot_date >= a.load_dts AND s.snapshot_date < a.load_end_dts\nJOIN sat_customer_tier t ON t.hk = s.hk\n  AND s.snapshot_date >= t.load_dts AND s.snapshot_date < t.load_end_dts;",
          outputColumns: ["snapshot_date", "city", "tier"],
          outputRows: [["2026-02-01", "Austin", "Silver"], ["2026-03-01", "Austin", "Gold"], ["2026-04-01", "Denver", "Gold"]],
          status: "warn",
          metricReadout: { label: "Join type", value: "range join x 2 satellites", delta: "cost grows with history x snapshots" }
        },
        {
          id: "pit",
          label: "PIT table rows",
          sqlSnippet: "-- pit_customer: one row per hk per snapshot_date\n-- no ghost rows here, so satellite keys equal hk and are omitted\nSELECT snapshot_date, hk, address_ldts, tier_ldts\nFROM pit_customer;",
          outputColumns: ["snapshot_date", "hk", "address_ldts", "tier_ldts"],
          outputRows: [["2026-02-01", "H1", "2026-01-01", "2026-01-01"], ["2026-03-01", "H1", "2026-01-01", "2026-02-10"], ["2026-04-01", "H1", "2026-03-15", "2026-02-10"]],
          status: "ok",
          metricReadout: { label: "Precomputed versions", value: "3 snapshots x 2 satellites" }
        },
        {
          id: "pit-query",
          label: "Query through the PIT (equi-joins)",
          sqlSnippet: "SELECT p.snapshot_date, a.city, t.tier\nFROM pit_customer p\nJOIN sat_customer_address a ON a.hk = p.hk AND a.load_dts = p.address_ldts\nJOIN sat_customer_tier t ON t.hk = p.hk AND t.load_dts = p.tier_ldts;",
          outputColumns: ["snapshot_date", "city", "tier"],
          outputRows: [["2026-02-01", "Austin", "Silver"], ["2026-03-01", "Austin", "Gold"], ["2026-04-01", "Denver", "Gold"]],
          status: "ok",
          metricReadout: { label: "Join type", value: "equi-join on (hk, load_dts)", delta: "same answer as the range join" }
        }
      ]
    }
  },
  {
    slug: "fx-currency-conversion-grain",
    term: "Currency conversion",
    aka: ["FX conversion", "spot vs closing FX", "multi-currency reporting", "exchange rate timing"],
    domain: "data-modeling-architecture",
    short: "Convert P&L at the transaction-date spot or average FX and balances at period-end FX; never mix them or join rates loosely.",
    definition: "Multi-currency models need an explicit rule for which exchange rate applies to which measure: income-statement flows (revenue, cost) convert at the transaction-date spot or a period-average rate, while balance-sheet positions (receivables, inventory value) convert at the period-end closing rate. The FX table must be keyed by (rate_date, currency pair, rate_type) and joined on all three, or each transaction fans out across every rate in the period. Store both the original amount and currency so reports can be reconverted when the policy changes.",
    voiceLineage: {
      primaryVoice: "Ralph Kimball · Dimensional Modeling",
      voiceId: "kimball-inmon-linstedt",
      traditionNote: "Dimensional modeling handles multiple currencies by keeping the transaction currency on the fact alongside a standard reporting currency and a conversion-rate fact keyed by date and rate type."
    },
    typicalValues: [
      "Fact columns: amount_local, currency_code, amount_reporting, fx_rate_used, fx_rate_type",
      "P&L: transaction-date spot or month-average rate; balance sheet: month-end closing rate",
      "FX table grain: one row per rate_date x from_currency x to_currency x rate_type"
    ],
    implementationNotes: [
      "Agree the rate policy per measure with finance (spot, period average or closing) and document it.",
      "Build an FX dimension or fact with a unique key on (rate_date, from_ccy, to_ccy, rate_type) and test it.",
      "Fill weekend and holiday gaps by carrying the last published rate forward on a date spine.",
      "Persist local amount, currency and the rate used on the fact so any number can be audited and reconverted."
    ],
    antiPatterns: [
      "Joining FX on month alone, so each transaction matches every rate in the month and revenue multiplies.",
      "Converting historical revenue at today's rate, silently restating every prior period on each refresh.",
      "Applying the closing rate to P&L flows or the spot rate to balances, so reports never tie to the ledger."
    ],
    triggerPhrases: [
      "convert revenue to USD",
      "multi currency revenue",
      "exchange rate join",
      "numbers change when FX updates",
      "month end FX",
      "reporting currency"
    ],
    companionTerms: ["asof-join", "date-spine-gap-filling", "table-grain"],
    relatedTerms: ["fanout-join", "restatement-vs-immutable-ledger", "periodic-snapshot-fact", "semi-additive-facts"],
    promptRule: "Convert flows at transaction-date spot or average FX and balances at period-end FX, joining rates on date, currency pair and rate type.",
    promptAvoid: "loose FX joins on month and converting history at today's rate.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "Two 1,000 EUR sales in January. Spot conversion gives 2,140 USD; applying the closing rate understates revenue by 100; joining rates on month alone fans each sale out to three rows.",
      leftTable: {
        name: "fct_sales",
        columns: ["sale_id", "txn_date", "amount_eur"],
        rows: [["S-1", "2026-01-05", 1000], ["S-2", "2026-01-28", 1000]]
      },
      rightTable: {
        name: "fx_rates",
        columns: ["rate_date", "eur_usd", "rate_type"],
        rows: [["2026-01-05", 1.1, "spot"], ["2026-01-28", 1.04, "spot"], ["2026-01-31", 1.02, "closing"]]
      },
      modes: [
        {
          id: "spot",
          label: "Spot rate on the transaction date",
          sqlSnippet: "SELECT s.sale_id, s.amount_eur * r.eur_usd AS amount_usd\nFROM fct_sales s\nJOIN fx_rates r ON r.rate_date = s.txn_date AND r.rate_type = 'spot';",
          outputColumns: ["sale_id", "amount_usd"],
          outputRows: [["S-1", 1100], ["S-2", 1040]],
          status: "ok",
          metricReadout: { label: "January revenue (USD)", value: "2,140" }
        },
        {
          id: "closing",
          label: "Closing rate applied to P&L",
          sqlSnippet: "SELECT s.sale_id, s.amount_eur * r.eur_usd AS amount_usd\nFROM fct_sales s\nJOIN fx_rates r ON r.rate_date = '2026-01-31' AND r.rate_type = 'closing';",
          outputColumns: ["sale_id", "amount_usd"],
          outputRows: [["S-1", 1020], ["S-2", 1020]],
          status: "warn",
          metricReadout: { label: "January revenue (USD)", value: "2,040", delta: "−100 vs ledger" }
        },
        {
          id: "month-join",
          label: "Join rates on month only",
          sqlSnippet: "SELECT s.sale_id, s.amount_eur * r.eur_usd AS amount_usd\nFROM fct_sales s\nJOIN fx_rates r ON DATE_TRUNC('month', r.rate_date) = DATE_TRUNC('month', s.txn_date);",
          outputColumns: ["sale_id", "amount_usd"],
          outputRows: [["S-1", 1100], ["S-1", 1040], ["S-1", 1020], ["S-2", 1100], ["S-2", 1040], ["S-2", 1020]],
          status: "error",
          metricReadout: { label: "January revenue (USD)", value: "6,320", delta: "3x fanout" }
        }
      ]
    }
  },
  {
    slug: "fiscal-445-retail-calendar",
    term: "4-4-5 / 4-5-4 retail fiscal calendar",
    aka: ["4-5-4 calendar", "4-4-5 calendar", "retail calendar", "52/53-week fiscal year", "NRF calendar"],
    domain: "data-modeling-architecture",
    short: "Week-based fiscal months (4, 5, 4 weeks) keep the same weekday mix year over year; DATE_TRUNC('month') breaks retail comps.",
    definition: "Retail and many operating businesses report on a 52/53-week fiscal year split into quarters of 4-4-5, 4-5-4 or 5-4-4 weeks, so every fiscal month contains whole weeks and the same number of weekend days each year. Calendar months vary between 28 and 31 days and shift their weekend count year to year, which manufactures phantom comp growth or decline. The model needs a fiscal calendar dimension (fiscal year, period, week, 53rd-week flag) and comps that align on fiscal week, not on calendar month.",
    voiceLineage: {
      primaryVoice: "Ralph Kimball · Dimensional Modeling",
      voiceId: "kimball-inmon-linstedt",
      traditionNote: "Dimensional modeling treats the date dimension as a rich, precomputed calendar where fiscal periods, week numbers and comparable-period keys live as attributes instead of being derived in every query."
    },
    typicalValues: [
      "Fiscal quarter = 13 weeks; fiscal year = 52 weeks plus a 53rd week roughly every 5-6 years",
      "The 53rd week is excluded or restated when computing like-for-like YoY comps",
      "dim_date columns: fiscal_year, fiscal_period, fiscal_week, is_week_53, same_week_last_year_date"
    ],
    implementationNotes: [
      "Generate the fiscal calendar from the company's rule (year-end anchor and 4-4-5 vs 4-5-4 pattern) into dim_date.",
      "Add a comparable-date key (same fiscal week and weekday last year) for YoY comps.",
      "Flag the 53rd week and decide with finance whether comps drop it or compare it against week 1.",
      "Route every period filter through dim_date fiscal columns instead of DATE_TRUNC on the event date."
    ],
    antiPatterns: [
      "Comparing March this year to March last year with DATE_TRUNC('month'), ignoring an extra weekend day.",
      "Hardcoding fiscal period boundaries in SQL CASE statements that break in a 53-week year.",
      "Computing YoY growth for a 53-week year against a 52-week year without adjustment."
    ],
    triggerPhrases: [
      "fiscal calendar",
      "retail calendar",
      "year over year comps",
      "53 week year",
      "same store sales by month",
      "fiscal month"
    ],
    companionTerms: ["role-playing-dimension", "date-spine-gap-filling", "conformed-dimension"],
    relatedTerms: ["calendar-effects-trading-days", "timezone-normalization-utc-local", "cohort-vs-calendar-aggregation", "periodic-snapshot-fact"],
    promptRule: "Aggregate retail periods through a fiscal calendar dimension with whole-week months and a 53rd-week flag; compare YoY on fiscal weeks.",
    promptAvoid: "DATE_TRUNC('month') for retail comps.",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "Identical underlying demand in 2025 and 2026, with weekend days selling 1.6x a weekday. Calendar months show ±1.6-1.7% phantom YoY moves from the weekend mix alone; 4-5-4 fiscal months show none.",
      rowLabels: ["Feb", "Mar", "Apr", "May", "Jun", "Jul"],
      colLabels: ["Days", "Weekend days 2025 to 2026", "Phantom YoY"],
      colorScale: "status",
      modes: [
        {
          id: "calendar",
          label: "Calendar months (DATE_TRUNC)",
          cells: [
            [{ value: 28, display: "28", detail: "February 2025 and 2026 both have 28 days" }, { value: 0, display: "8 to 8", detail: "Same weekend count" }, { value: 0, display: "0.0%", detail: "No phantom change this month", state: "active" }],
            [{ value: 31, display: "31", detail: "31 days both years" }, { value: -1, display: "10 to 9", detail: "One fewer weekend day in March 2026", state: "warn" }, { value: -1.6, display: "−1.6%", detail: "Looks like a decline with flat demand", state: "warn" }],
            [{ value: 30, display: "30", detail: "30 days both years" }, { value: 0, display: "8 to 8", detail: "Same weekend count" }, { value: 0, display: "0.0%", detail: "No phantom change", state: "active" }],
            [{ value: 31, display: "31", detail: "31 days both years" }, { value: 1, display: "9 to 10", detail: "One extra weekend day in May 2026", state: "warn" }, { value: 1.6, display: "+1.6%", detail: "Looks like growth with flat demand", state: "warn" }],
            [{ value: 30, display: "30", detail: "30 days both years" }, { value: -1, display: "9 to 8", detail: "One fewer weekend day in June 2026", state: "warn" }, { value: -1.7, display: "−1.7%", detail: "Phantom decline", state: "warn" }],
            [{ value: 31, display: "31", detail: "31 days both years" }, { value: 0, display: "8 to 8", detail: "Same weekend count" }, { value: 0, display: "0.0%", detail: "No phantom change", state: "active" }]
          ],
          summaryReadout: { label: "Months with phantom YoY", value: "3 of 6" }
        },
        {
          id: "fiscal",
          label: "4-5-4 fiscal months",
          cells: [
            [{ value: 28, display: "28 (4 wks)", detail: "Fiscal Feb is 4 whole weeks" }, { value: 0, display: "8 to 8", detail: "Whole weeks fix the weekday mix" }, { value: 0, display: "0.0%", detail: "Like-for-like", state: "active" }],
            [{ value: 35, display: "35 (5 wks)", detail: "Fiscal Mar is 5 whole weeks" }, { value: 0, display: "10 to 10", detail: "Whole weeks fix the weekday mix" }, { value: 0, display: "0.0%", detail: "Like-for-like", state: "active" }],
            [{ value: 28, display: "28 (4 wks)", detail: "Fiscal Apr is 4 whole weeks" }, { value: 0, display: "8 to 8", detail: "Whole weeks fix the weekday mix" }, { value: 0, display: "0.0%", detail: "Like-for-like", state: "active" }],
            [{ value: 28, display: "28 (4 wks)", detail: "Fiscal May is 4 whole weeks" }, { value: 0, display: "8 to 8", detail: "Whole weeks fix the weekday mix" }, { value: 0, display: "0.0%", detail: "Like-for-like", state: "active" }],
            [{ value: 35, display: "35 (5 wks)", detail: "Fiscal Jun is 5 whole weeks" }, { value: 0, display: "10 to 10", detail: "Whole weeks fix the weekday mix" }, { value: 0, display: "0.0%", detail: "Like-for-like", state: "active" }],
            [{ value: 28, display: "28 (4 wks)", detail: "Fiscal Jul is 4 whole weeks" }, { value: 0, display: "8 to 8", detail: "Whole weeks fix the weekday mix" }, { value: 0, display: "0.0%", detail: "Like-for-like", state: "active" }]
          ],
          summaryReadout: { label: "Months with phantom YoY", value: "0 of 6" }
        }
      ]
    }
  },
  {
    slug: "timezone-normalization-utc-local",
    term: "Local business date",
    aka: ["business day timezone", "local date conversion", "UTC date boundary", "timezone normalization"],
    domain: "data-modeling-architecture",
    short: "Store timestamps in UTC but derive the reporting date in each store's or customer's local IANA time zone.",
    definition: "Casting a UTC timestamp to a date splits a local business day across two calendar dates: an evening sale in Los Angeles lands on tomorrow in UTC. Models should store event timestamps in UTC and derive the business date by converting to the location's IANA time zone (America/Los_Angeles, not a fixed offset) before truncating, so daylight-saving transitions are handled. The business date then becomes an explicit column joined to the date dimension, rather than a cast hidden in every query.",
    voiceLineage: {
      primaryVoice: "Joe Reis · Data Management",
      voiceId: "joe-reis",
      traditionNote: "Reflects the data engineering lifecycle view that time semantics are a data management undercurrent, decided once at ingestion and modeling rather than patched in each downstream report."
    },
    typicalValues: [
      "Store event_ts_utc (TIMESTAMP_TZ or UTC TIMESTAMP_NTZ) plus a location time zone column (IANA name)",
      "business_date = CAST(CONVERT_TIMEZONE('UTC', tz, event_ts_utc) AS DATE)",
      "Use IANA names, never fixed offsets like -08:00, so DST shifts are applied automatically"
    ],
    implementationNotes: [
      "Normalize all ingested timestamps to UTC at the staging layer and record the source time zone.",
      "Attach the reporting time zone to the entity that defines the business day (store, account, or customer).",
      "Materialize business_date in the fact model and join it to dim_date for every period filter.",
      "Test the conversion on DST transition dates in each reporting time zone."
    ],
    antiPatterns: [
      "CAST(created_at AS DATE) on UTC timestamps, moving US evening sales to the next day.",
      "Hardcoding a -8 hour offset, which drifts by an hour for half the year after DST starts.",
      "Relying on the warehouse session time zone, so the same query returns different dates per user."
    ],
    triggerPhrases: [
      "sales on the wrong day",
      "daily totals off near midnight",
      "timezone conversion",
      "utc to local date",
      "daylight saving bug",
      "store local time"
    ],
    companionTerms: ["event-time-vs-processing-time", "date-spine-gap-filling", "fiscal-445-retail-calendar"],
    relatedTerms: ["late-arriving-data", "bi-temporal-modeling", "calendar-effects-trading-days", "conformed-dimension"],
    promptRule: "Store UTC timestamps and derive business_date by converting to the entity's IANA time zone before truncating.",
    promptAvoid: "casting UTC timestamps to dates or hardcoding fixed offsets.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "Evening sales in Los Angeles and New York cross midnight UTC. Casting UTC to a date moves 200 of LA's Mar 6 sales to Mar 7; a fixed offset misplaces an order after the Mar 8 DST change.",
      leftTable: {
        name: "orders",
        columns: ["order_id", "store", "store_tz", "created_at_utc", "amount"],
        rows: [
          ["O-1", "LA", "America/Los_Angeles", "2026-03-06 23:30", 100],
          ["O-2", "LA", "America/Los_Angeles", "2026-03-07 03:15", 200],
          ["O-3", "NYC", "America/New_York", "2026-03-07 04:30", 50],
          ["O-4", "NYC", "America/New_York", "2026-03-07 14:00", 75],
          ["O-5", "LA", "America/Los_Angeles", "2026-03-09 07:30", 40]
        ]
      },
      modes: [
        {
          id: "utc-cast",
          label: "CAST(UTC timestamp AS DATE)",
          sqlSnippet: "SELECT CAST(created_at_utc AS DATE) AS sales_date, store, SUM(amount) AS sales\nFROM orders GROUP BY 1, 2;",
          outputColumns: ["sales_date", "store", "sales"],
          outputRows: [["2026-03-06", "LA", 100], ["2026-03-07", "LA", 200], ["2026-03-07", "NYC", 125], ["2026-03-09", "LA", 40]],
          status: "error",
          metricReadout: { label: "LA sales on Mar 6", value: "100", delta: "−200 moved to Mar 7" }
        },
        {
          id: "fixed-offset",
          label: "Fixed offsets (−8 LA, −5 NYC)",
          sqlSnippet: "SELECT CAST(DATEADD(hour, CASE store WHEN 'LA' THEN -8 ELSE -5 END, created_at_utc) AS DATE) AS sales_date,\n  store, SUM(amount) AS sales\nFROM orders GROUP BY 1, 2;",
          outputColumns: ["sales_date", "store", "sales"],
          outputRows: [["2026-03-06", "LA", 300], ["2026-03-06", "NYC", 50], ["2026-03-07", "NYC", 75], ["2026-03-08", "LA", 40]],
          status: "warn",
          metricReadout: { label: "Orders on the wrong day", value: "1", delta: "O-5 after DST" },
          highlightRows: [3]
        },
        {
          id: "iana",
          label: "Convert to IANA local time, then date",
          sqlSnippet: "SELECT CAST(CONVERT_TIMEZONE('UTC', store_tz, created_at_utc) AS DATE) AS business_date,\n  store, SUM(amount) AS sales\nFROM orders GROUP BY 1, 2;",
          outputColumns: ["business_date", "store", "sales"],
          outputRows: [["2026-03-06", "LA", 300], ["2026-03-06", "NYC", 50], ["2026-03-07", "NYC", 75], ["2026-03-09", "LA", 40]],
          status: "ok",
          metricReadout: { label: "LA sales on Mar 6", value: "300", delta: "DST handled" }
        }
      ]
    }
  },
  {
    slug: "effective-date-gap-overlap",
    term: "Non-overlapping effective date ranges",
    aka: ["half-open interval", "contiguous validity ranges", "SCD2 gap and overlap test", "valid_to equals next valid_from"],
    domain: "data-modeling-architecture",
    short: "Use non-overlapping [valid_from, valid_to) ranges for single-valued histories. Allow gaps when coverage stops.",
    definition: "For single-valued histories, each business key must have at most one version at any timestamp, which half-open intervals [valid_from, valid_to) make easy to enforce. When coverage is continuous, valid_to equals the next version's valid_from, and a far-future sentinel marks the open-ended row. When coverage can really stop, as with eligibility or employment, keep the gap instead of closing it. Closed intervals with BETWEEN double-match boundary timestamps, while valid_to set to the next valid_from minus one day leaves intraday gaps that drop facts.",
    voiceLineage: {
      primaryVoice: "Ralph Kimball · Dimensional Modeling",
      voiceId: "kimball-inmon-linstedt",
      traditionNote: "Extends dimensional modeling's Type 2 practice of paired effective and expiration timestamps, where precise interval boundaries are what make point-in-time fact joins exact."
    },
    typicalValues: [
      "Join predicate: fact_ts >= valid_from AND fact_ts < valid_to (never BETWEEN)",
      "For continuous, ongoing coverage: valid_to = LEAD(valid_from, 1, TIMESTAMP '9999-12-31 00:00:00') OVER (PARTITION BY key ORDER BY valid_from)",
      "Tests: zero overlaps per key. Require no gaps and one current row only for continuous, ongoing coverage"
    ],
    implementationNotes: [
      "Derive valid_to with LEAD() only for continuous coverage. Otherwise keep the actual end dates.",
      "Use the same timestamp precision for valid_from, valid_to and fact event times.",
      "Reject overlaps (valid_to > next valid_from). Check for gaps (valid_to < next valid_from) and one current row when the business requires them.",
      "Rebuild intervals for the affected key when a late correction is inserted between existing versions."
    ],
    antiPatterns: [
      "Joining with event_ts BETWEEN valid_from AND valid_to, so events at a change timestamp match two versions.",
      "Setting valid_to to the next valid_from minus one day, dropping events that occur on the final day after midnight.",
      "Inserting a backdated correction without re-closing the surrounding versions, creating overlaps."
    ],
    triggerPhrases: [
      "scd2 join duplicates",
      "rows dropped on change date",
      "between valid_from and valid_to",
      "overlapping effective dates",
      "gaps in history table",
      "two current rows"
    ],
    companionTerms: ["scd-type-2", "unique-not-null-tests", "asof-join"],
    relatedTerms: ["scd-type-6-hybrid", "point-in-time-pit-table", "bi-temporal-modeling", "fanout-join"],
    promptRule: "Use half-open [valid_from, valid_to) intervals. Reject overlaps for single-valued histories. Require continuity and a current row only where guaranteed.",
    promptAvoid: "BETWEEN joins and minus-one-day end dates.",
    demoConfig: {
      archetype: "schema-contract-validator",
      caption: "This dim_customer Type 2 contract requires continuous coverage from each customer's first version onward. Toggle each change to see which interval checks fail and what breaks downstream.",
      baselineSchema: [
        { field: "customer_sk", type: "INT64", required: true, constraint: "unique" },
        { field: "customer_id", type: "STRING", required: true, constraint: "business key" },
        { field: "valid_from", type: "TIMESTAMP", required: true, constraint: "inclusive lower bound" },
        { field: "valid_to", type: "TIMESTAMP", required: true, constraint: "exclusive; = next valid_from; 9999-12-31 if current" },
        { field: "is_current", type: "BOOLEAN", required: true, constraint: "exactly one TRUE per customer_id" }
      ],
      mutations: [
        {
          id: "half-open-lead",
          label: "Derive valid_to with LEAD() (half-open)",
          diffSummary: "valid_to = LEAD(valid_from, 1, TIMESTAMP '9999-12-31 00:00:00') OVER (PARTITION BY customer_id ORDER BY valid_from). Joins use >= valid_from AND < valid_to.",
          severity: "compatible",
          failingChecks: [],
          downstreamImpact: "Every fact within the customer's covered history matches one version. Boundary events attach to the new version."
        },
        {
          id: "between-join",
          label: "Switch fact joins to BETWEEN",
          diffSummary: "Join predicate becomes event_ts BETWEEN valid_from AND valid_to with valid_to = next valid_from.",
          severity: "breaking",
          failingChecks: ["fact_join_fanout: events at a change timestamp match 2 versions"],
          downstreamImpact: "Orders placed exactly at a plan-change timestamp appear twice, inflating revenue for those customers."
        },
        {
          id: "minus-one-day",
          label: "End versions at next valid_from minus 1 day",
          diffSummary: "valid_to = DATEADD(day, -1, next valid_from) on a TIMESTAMP column.",
          severity: "breaking",
          failingChecks: ["contiguous_versions: 1-day gap before every change", "fact_join_coverage < 100%"],
          downstreamImpact: "Events after midnight on the final day of each version find no dimension row and drop from inner joins."
        },
        {
          id: "backdated-correction",
          label: "Insert a backdated correction without re-closing",
          diffSummary: "A late CRM correction inserts a version with valid_from inside an existing version's interval.",
          severity: "breaking",
          failingChecks: ["no_overlapping_intervals", "single_version_per_timestamp"],
          downstreamImpact: "Facts in the overlap window join two versions; the affected key's history must be rebuilt."
        },
        {
          id: "two-current",
          label: "Concurrent loads leave two current rows",
          diffSummary: "Two MERGE runs each flag their new row is_current = TRUE.",
          severity: "warning",
          failingChecks: ["one_current_row_per_key"],
          downstreamImpact: "As-is reports that filter is_current = TRUE count the customer twice until the next load corrects it."
        }
      ]
    }
  },
  {
    slug: "restatement-vs-immutable-ledger",
    term: "Immutable accounting ledger vs. mutable state",
    aka: ["immutable ledger", "reversing entries", "append-only ledger", "delta adjustments"],
    domain: "data-modeling-architecture",
    short: "Record financial changes as new reversing or delta entries; overwriting rows silently restates closed periods.",
    definition: "A mutable state table stores only the latest value of each record, so a credit memo that reduces an invoice overwrites the amount and silently rewrites last month's revenue on the next refresh. An immutable ledger appends every change as a dated entry (invoice, credit, reversal), so closed periods stay reproducible and current state is derived by summing entries. Model financial facts as ledgers and treat current-state tables as views or snapshots computed from them.",
    voiceLineage: {
      primaryVoice: "Martin Kleppmann · Data Systems",
      voiceId: "martin-kleppmann",
      traditionNote: "Draws on the event-log view of data systems, where an immutable append-only log is the source of truth and mutable state is a derived, rebuildable projection of it."
    },
    typicalValues: [
      "Ledger columns: entry_id, document_id, posted_date, amount (signed), entry_type, reverses_entry_id",
      "Corrections post in the open period; closed periods change only through explicit restatement",
      "Current balance = SUM(amount) GROUP BY document_id"
    ],
    implementationNotes: [
      "Ingest source changes as append-only entries with a posted_date, never as in-place updates.",
      "Represent corrections as reversing entries (negative amounts) plus new entries, linked to the original.",
      "Derive current state and period totals from the ledger in views or snapshots.",
      "Lock closed periods and route any restatement through a documented adjustment process."
    ],
    antiPatterns: [
      "Upserting invoice amounts in place, so January revenue changes every time a credit memo arrives in February.",
      "Deleting cancelled transactions instead of posting reversals, losing the audit trail.",
      "Reporting closed periods from a current-state table that has no history."
    ],
    triggerPhrases: [
      "last month's revenue changed",
      "numbers change after close",
      "credit memo handling",
      "reconcile to the ledger",
      "overwrite vs append",
      "audit trail for adjustments"
    ],
    companionTerms: ["append-only-event-log", "bi-temporal-modeling", "upsert-merge-semantics"],
    relatedTerms: ["audit-trail-access-logging", "time-travel-snapshots", "fx-currency-conversion-grain", "transaction-fact-table"],
    promptRule: "Model financial changes as signed, dated ledger entries and derive current state from them; never overwrite posted amounts.",
    promptAvoid: "in-place updates that restate closed periods.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "INV-1 was billed at 1,000 in January and credited 200 in February. The mutable table now says January was 1,300; the ledger keeps 1,500 for January and books −200 in February.",
      leftTable: {
        name: "invoices_mutable (after overwrite)",
        columns: ["invoice_id", "invoice_date", "amount"],
        rows: [["INV-1", "2026-01-15", 800], ["INV-2", "2026-01-20", 500]]
      },
      rightTable: {
        name: "ledger_entries",
        columns: ["entry_id", "invoice_id", "posted_date", "amount", "entry_type"],
        rows: [["E1", "INV-1", "2026-01-15", 1000, "invoice"], ["E2", "INV-2", "2026-01-20", 500, "invoice"], ["E3", "INV-1", "2026-02-03", -200, "credit memo"]]
      },
      modes: [
        {
          id: "mutable",
          label: "Re-run January from the mutable table",
          sqlSnippet: "SELECT SUM(amount) AS jan_revenue\nFROM invoices_mutable\nWHERE invoice_date >= '2026-01-01' AND invoice_date < '2026-02-01';",
          outputColumns: ["jan_revenue"],
          outputRows: [[1300]],
          status: "error",
          metricReadout: { label: "January revenue (re-run)", value: "1,300", delta: "≠ 1,500 reported at close" }
        },
        {
          id: "ledger-period",
          label: "Period totals from the ledger",
          sqlSnippet: "SELECT TO_CHAR(posted_date, 'YYYY-MM') AS period, SUM(amount) AS revenue\nFROM ledger_entries GROUP BY 1;",
          outputColumns: ["period", "revenue"],
          outputRows: [["2026-01", 1500], ["2026-02", -200]],
          status: "ok",
          metricReadout: { label: "January / February", value: "1,500 / −200", delta: "closed period reproducible" }
        },
        {
          id: "ledger-state",
          label: "Current state derived from the ledger",
          sqlSnippet: "SELECT invoice_id, SUM(amount) AS balance\nFROM ledger_entries GROUP BY invoice_id;",
          outputColumns: ["invoice_id", "balance"],
          outputRows: [["INV-1", 800], ["INV-2", 500]],
          status: "ok",
          metricReadout: { label: "Matches mutable state", value: "yes", delta: "state is a projection" }
        }
      ]
    }
  },
  {
    slug: "polymorphic-association-trap",
    term: "Polymorphic association",
    aka: ["entity_type entity_id", "commentable_type", "generic foreign key"],
    domain: "data-modeling-architecture",
    short: "A (type, id) pair pointing at different tables; joining on id without filtering type silently collides IDs across entities.",
    definition: "Application frameworks often store references as a polymorphic pair such as commentable_type + commentable_id, where the id points at orders, tickets or users depending on the type value. The database cannot enforce the foreign key, and the same numeric id exists in several target tables, so a join on id alone attaches a ticket's comment to the order with the same number. In the warehouse, split polymorphic references into one typed column per target (or always filter on the type column in the join), and test referential integrity per type.",
    voiceLineage: {
      primaryVoice: "Joe Reis · Practical Data Modeling",
      voiceId: "joe-reis",
      traditionNote: "Fits the practical data modeling stance that application-database shortcuts must be reshaped deliberately when data moves into analytical models."
    },
    typicalValues: [
      "Join predicate always includes entity_type = 'Order' alongside the id match",
      "Staging pattern: pivot into order_id, ticket_id, user_id nullable columns with exactly one non-null",
      "Referential-integrity test per type value, not one test on the raw id column"
    ],
    implementationNotes: [
      "Profile the distinct type values and the target table for each.",
      "In staging, split the pair into one typed foreign-key column per target with a CHECK that exactly one is set.",
      "Where splitting is impossible, put the type filter inside the join condition, not in a later WHERE.",
      "Add relationship tests from each typed column to its parent table."
    ],
    antiPatterns: [
      "Joining comments to orders on commentable_id alone, attaching ticket comments to unrelated orders.",
      "Filtering `comments.commentable_type` in WHERE after `orders LEFT JOIN comments`, which drops orders without matching comments.",
      "Assuming ids are globally unique because they are integers from one application."
    ],
    triggerPhrases: [
      "entity_type entity_id",
      "commentable_type",
      "comments attached to wrong order",
      "generic foreign key",
      "rails polymorphic",
      "ids collide across tables"
    ],
    companionTerms: ["referential-integrity-test", "surrogate-vs-natural-key", "staging-intermediate-marts"],
    relatedTerms: ["fanout-join", "eav-entity-attribute-value-trap", "conceptual-logical-physical", "canonical-domain-entity-model"],
    promptRule: "Split polymorphic (type, id) references into typed foreign keys, or always include the type predicate in the join condition.",
    promptAvoid: "joining polymorphic ids without filtering the type column.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "Order 42 and ticket 42 share an id. Joining comments on id alone pins the ticket's refund question on Ana's order.",
      leftTable: {
        name: "comments",
        columns: ["comment_id", "commentable_type", "commentable_id", "body"],
        rows: [[1, "Order", 42, "arrived late"], [2, "Ticket", 42, "refund request"], [3, "Order", 7, "gift wrap"]]
      },
      rightTable: {
        name: "orders",
        columns: ["order_id", "customer"],
        rows: [[42, "ana"], [7, "ben"]]
      },
      modes: [
        {
          id: "id-only",
          label: "Join on id only",
          sqlSnippet: "SELECT c.comment_id, o.order_id, o.customer, c.body\nFROM comments c\nJOIN orders o ON o.order_id = c.commentable_id;",
          outputColumns: ["comment_id", "order_id", "customer", "body"],
          outputRows: [[1, 42, "ana", "arrived late"], [2, 42, "ana", "refund request"], [3, 7, "ben", "gift wrap"]],
          status: "error",
          metricReadout: { label: "Order comments", value: "3", delta: "1 ticket comment misattributed" },
          highlightRows: [1]
        },
        {
          id: "typed",
          label: "Type predicate in the join",
          sqlSnippet: "SELECT c.comment_id, o.order_id, o.customer, c.body\nFROM comments c\nJOIN orders o\n  ON o.order_id = c.commentable_id AND c.commentable_type = 'Order';",
          outputColumns: ["comment_id", "order_id", "customer", "body"],
          outputRows: [[1, 42, "ana", "arrived late"], [3, 7, "ben", "gift wrap"]],
          status: "ok",
          metricReadout: { label: "Order comments", value: "2" }
        },
        {
          id: "split",
          label: "Staging: split into typed keys",
          sqlSnippet: "SELECT comment_id,\n  CASE WHEN commentable_type = 'Order' THEN commentable_id END AS order_id,\n  CASE WHEN commentable_type = 'Ticket' THEN commentable_id END AS ticket_id\nFROM comments;",
          outputColumns: ["comment_id", "order_id", "ticket_id"],
          outputRows: [[1, 42, "NULL"], [2, "NULL", 42], [3, 7, "NULL"]],
          status: "ok",
          metricReadout: { label: "Enforceable foreign keys", value: "2", delta: "one per target" }
        }
      ]
    }
  },
  {
    slug: "golden-record-survivorship-rules",
    term: "Golden record survivorship rules",
    aka: ["survivorship rules", "field-level survivorship", "golden record precedence", "merge precedence rules"],
    domain: "data-modeling-architecture",
    short: "Pick each golden-record field by an explicit rule (recency, source trust, completeness), not by whole-record latest wins.",
    definition: "After entity matching groups duplicate records from CRM, billing and e-commerce, survivorship rules decide which value wins for each field of the golden record. Good rules are field-level and deterministic: the most recent verified email, the billing system's legal name, the most complete address, the earliest first-seen date. Whole-record latest wins overwrites good values with NULLs and partial updates from whichever source happened to sync last.",
    voiceLineage: {
      primaryVoice: "Joe Reis · Data Management",
      voiceId: "joe-reis",
      traditionNote: "Belongs to the data management undercurrent of the data engineering lifecycle, where master data quality comes from explicit, documented rules rather than load order."
    },
    typicalValues: [
      "Rule per field: recency (email, phone), source trust ranking (legal name from billing), completeness (address), min/max (first_seen_at)",
      "Tie-breakers declared explicitly: source rank, then updated_at, then source record id",
      "Keep lineage columns per field (email_source, email_updated_at) for audit and debugging"
    ],
    implementationNotes: [
      "Write the survivorship rule for each golden-record field with the business owner and store it as configuration.",
      "Implement rules with ordered window functions per field (ROW_NUMBER over the match group by rule order).",
      "Exclude NULL and placeholder values (unknown, n/a, test@) before ranking.",
      "Persist per-field source lineage and rerun deterministically when a new source record joins the group."
    ],
    antiPatterns: [
      "Taking the whole most recent record, so a sparse web signup erases the verified phone from billing.",
      "Using COALESCE in arbitrary source order, so precedence changes whenever the SQL is refactored.",
      "Letting placeholder values such as n/a or 000-0000 win because they are non-null and recent."
    ],
    triggerPhrases: [
      "which value wins when merging",
      "golden record",
      "merge duplicate customers",
      "crm vs billing conflict",
      "master data precedence",
      "best value per field"
    ],
    companionTerms: ["entity-resolution-mdm", "deterministic-vs-probabilistic-matching", "data-stewardship-ownership"],
    relatedTerms: ["identity-stitching-anon-auth", "canonical-domain-entity-model", "data-quality-dimensions", "qualify-deduplication"],
    promptRule: "Build golden records with explicit, field-level survivorship rules and deterministic tie-breakers, keeping per-field source lineage.",
    promptAvoid: "whole-record latest-wins merges.",
    demoConfig: {
      archetype: "tree-hierarchy-split",
      caption: "Three source records for one customer. Field-level rules keep the verified email, billing's phone and the complete address; latest-record-wins erases two of them.",
      modes: [
        {
          id: "field-level",
          label: "Field-level survivorship",
          root: {
            label: "Golden record G-1001",
            value: "3 source records merged",
            children: [
              { label: "email", value: "ana.k@mail.example", badge: "most recent verified", children: [{ label: "CRM (2023-04)", value: "ana@old.example" }, { label: "Shop (2026-02, verified)", value: "ana.k@mail.example" }] },
              { label: "phone", value: "+1 555 0142", badge: "source trust: billing > CRM > shop", children: [{ label: "Billing", value: "+1 555 0142" }, { label: "Shop", value: "NULL" }] },
              { label: "address", value: "12 Elm St, Apt 4, Austin TX 78701", badge: "most complete", children: [{ label: "Billing", value: "12 Elm St, Apt 4, Austin TX 78701" }, { label: "Shop", value: "12 Elm St" }] },
              { label: "first_seen_at", value: "2021-06-03", badge: "earliest", children: [{ label: "CRM", value: "2021-06-03" }, { label: "Shop", value: "2026-02-11" }] }
            ]
          },
          reconciliationNote: "Each field has its own rule and tie-breaker, so the golden record is reproducible and every value can be traced to its source."
        },
        {
          id: "latest-wins",
          label: "Whole-record latest wins",
          root: {
            label: "Golden record G-1001",
            value: "copied from Shop (2026-02)",
            children: [
              { label: "email", value: "ana.k@mail.example", badge: "ok by luck" },
              { label: "phone", value: "NULL", badge: "lost", children: [{ label: "Billing value discarded", value: "+1 555 0142" }] },
              { label: "address", value: "12 Elm St", badge: "degraded", children: [{ label: "Complete billing address discarded", value: "Apt 4, Austin TX 78701" }] },
              { label: "first_seen_at", value: "2026-02-11", badge: "wrong", children: [{ label: "True first seen", value: "2021-06-03" }] }
            ]
          },
          reconciliationNote: "The newest record was a sparse web signup. Copying it wholesale erased the phone, truncated the address and made a five-year customer look new."
        }
      ]
    }
  },
  {
    slug: "deterministic-vs-probabilistic-matching",
    term: "Deterministic vs. probabilistic entity matching",
    aka: ["fuzzy matching", "Fellegi-Sunter", "record linkage scoring", "match threshold", "householding"],
    domain: "data-modeling-architecture",
    short: "Exact-key rules versus weighted similarity scores with merge and review thresholds for customer deduplication.",
    definition: "Deterministic matching links records only when exact keys agree (normalized email, tax id, loyalty number); it is precise and explainable but misses typos, moved addresses and shared households. Probabilistic matching, in the Fellegi-Sunter tradition, sums agreement and disagreement weights across fields into a match score and applies two thresholds: auto-merge above the upper one, clerical review between them, non-match below. Most production pipelines run deterministic rules first and send the remainder through probabilistic scoring with thresholds tuned on labeled pairs.",
    voiceLineage: {
      primaryVoice: "Joe Reis · Data Management",
      voiceId: "joe-reis",
      traditionNote: "Placed in the data management undercurrent, where identity and master data are treated as engineered, measurable processes rather than one-off cleanup scripts."
    },
    typicalValues: [
      "Deterministic first pass on normalized email, phone (E.164) or government or loyalty IDs",
      "Probabilistic: blocking keys (postcode, name initial) to keep candidate pairs tractable",
      "Two thresholds: auto-merge above the upper, clerical review between, reject below; tune on 500-1,000 labeled pairs"
    ],
    implementationNotes: [
      "Normalize fields first (case, whitespace, phone format, address standardization) for both methods.",
      "Run exact-key rules and lock those links before probabilistic scoring.",
      "Block candidate pairs, score field agreement with m/u weights, and route by the two thresholds.",
      "Re-estimate weights and thresholds when a new source joins, since its noise shifts the score distribution."
    ],
    antiPatterns: [
      "Using a single fuzzy-similarity cutoff with no review band, auto-merging different people named J Smith.",
      "Comparing every record to every other record without blocking, so the job never finishes at scale.",
      "Treating email equality as identity when shared family or role addresses are common."
    ],
    triggerPhrases: [
      "fuzzy match customers",
      "dedupe customers without an id",
      "match threshold",
      "same person different spelling",
      "household matching",
      "record linkage"
    ],
    companionTerms: ["entity-resolution-mdm", "golden-record-survivorship-rules", "identity-stitching-anon-auth"],
    relatedTerms: ["precision-recall-threshold", "data-quality-dimensions", "qualify-deduplication", "surrogate-vs-natural-key"],
    promptRule: "Match on normalized exact keys first, then score remaining blocked pairs probabilistically with separate auto-merge and review thresholds.",
    promptAvoid: "one fuzzy cutoff with no review band or blocking.",
    demoConfig: {
      archetype: "distribution-drift-lab",
      caption: "Candidate pairs by match weight: non-matches left, true matches right. Above 10 auto-merges; 0 to 10 goes to review. Shift scores left to mimic a messier source: matches slide into review and KS trips the re-tune alert.",
      metricLabel: "Candidate pairs by Fellegi-Sunter match weight (13,760 pairs)",
      baselineBins: [5200, 3100, 900, 300, 260, 1400, 2600],
      binLabels: ["< -10", "-10 to -5", "-5 to 0", "0 to 5", "5 to 10", "10 to 15", "> 15"],
      sliders: [
        { id: "meanShift", label: "Noisier source (bins of weight lost)", min: -2, max: 0, step: 0.25, defaultValue: 0 },
        { id: "spread", label: "Field agreement variance", min: 0.5, max: 1.5, step: 0.1, defaultValue: 1 }
      ],
      toggles: [{ id: "showReference", label: "Show tuned-month distribution", defaultChecked: true }],
      statLabel: "KS",
      alertThreshold: 0.15
    }
  },
  {
    slug: "eav-entity-attribute-value-trap",
    term: "Entity-attribute-value model (EAV)",
    aka: ["EAV", "entity attribute value", "key-value attribute table", "open schema table"],
    domain: "data-modeling-architecture",
    short: "Narrow (entity, attribute, value) rows trade typed columns for flexibility; analytics then needs pivots, casts and guesswork.",
    definition: "An EAV table stores each attribute as a row (entity_id, attribute_name, value_text), which lets applications add custom fields without schema changes. In analytics it is a trap: every query must pivot attribute names into columns, cast string values to types, and guess which attribute names are current, and neither the warehouse optimizer nor a Text-to-SQL agent can see the real schema. Keep EAV at the landing layer if the source requires it, then extract typed columns for the known attributes and a JSON column for the long tail.",
    voiceLineage: {
      primaryVoice: "Joe Reis · Practical Data Modeling",
      voiceId: "joe-reis",
      traditionNote: "Reflects practical, fit-for-purpose data modeling, which tolerates flexible source shapes but insists the analytical layer exposes explicit, typed structures."
    },
    typicalValues: [
      "Promote attributes present on more than about 20% of entities or used in any metric to typed columns",
      "Long-tail attributes go into a single JSON/VARIANT column with a documented key list",
      "Every promoted attribute gets a type, accepted values or range test, and a description"
    ],
    implementationNotes: [
      "Profile attribute_name frequency, value types and usage before modeling.",
      "Pivot frequently used attributes into typed columns in staging with explicit casts and TRY_CAST failure tests.",
      "Pack the remaining attributes into a JSON column per entity rather than leaving the EAV table exposed.",
      "Maintain an attribute registry (name, type, owner, status) so renamed or retired attributes are visible."
    ],
    antiPatterns: [
      "Exposing the raw EAV table to BI, so every chart needs a hand-written pivot and string cast.",
      "Summing value_text cast to numeric across attributes with mixed units.",
      "Letting an agent query EAV directly, where it cannot discover attribute names or types from the schema."
    ],
    triggerPhrases: [
      "custom fields table",
      "attribute name value table",
      "pivot key value rows",
      "eav",
      "dynamic attributes",
      "sparse attributes"
    ],
    companionTerms: ["json-variant-promotion", "schema-on-read-vs-write", "staging-intermediate-marts"],
    relatedTerms: ["polymorphic-association-trap", "semantic-twin-ai-ready-schema", "one-big-table-obt", "nested-struct-array-modeling"],
    promptRule: "Pivot frequently used EAV attributes into typed columns and pack the long tail into one JSON column; never expose raw EAV to BI or agents.",
    promptAvoid: "querying raw entity-attribute-value tables in analytics.",
    demoConfig: {
      archetype: "architecture-tradeoff-dial",
      caption: "Four shapes for a product catalog with a few core and thousands of sparse vendor attributes. Pick a workload to see which shape fits.",
      axes: ["Query simplicity", "Type safety", "Schema flexibility", "Scan performance", "Agent readability"],
      options: [
        { id: "eav", label: "Raw EAV rows", scores: [15, 10, 95, 25, 15], bestFor: "Landing a source that already stores custom fields this way", avoidWhen: "Anything downstream queries attributes by name" },
        { id: "wide", label: "Wide typed columns", scores: [90, 90, 30, 85, 90], bestFor: "A stable, known attribute set used in metrics", avoidWhen: "Attributes number in the thousands and are mostly empty" },
        { id: "json", label: "JSON/VARIANT column", scores: [65, 45, 90, 60, 50], bestFor: "Long-tail attributes queried occasionally", avoidWhen: "Hot attributes drive filters, joins or metrics" },
        { id: "hybrid", label: "Typed core + JSON long tail", scores: [80, 75, 80, 75, 80], bestFor: "Catalogs with a known core and an open tail", avoidWhen: "The source schema is fully stable and small" }
      ],
      presets: [
        { id: "catalog", label: "Product catalog with 3,000 sparse vendor attributes", recommendedOptionId: "hybrid", rationale: "Promote the 20-40 attributes used in filters and metrics; keep the rest in JSON." },
        { id: "finance", label: "Finance metrics consumed by BI", recommendedOptionId: "wide", rationale: "A small, stable set of measures needs types, tests and descriptions, not flexibility." },
        { id: "landing", label: "Raw landing of a SaaS custom-fields API", recommendedOptionId: "eav", rationale: "Land it as the source sends it; reshape in staging before anything queries it." }
      ]
    }
  },
  {
    slug: "nested-struct-array-modeling",
    term: "Nested and repeated fields",
    aka: ["ARRAY of STRUCT", "UNNEST modeling", "denormalized nested schema"],
    domain: "data-modeling-architecture",
    short: "Store child rows as ARRAY<STRUCT> inside the parent to skip joins; aggregate each array separately to avoid cross products.",
    definition: "Columnar warehouses and table formats (BigQuery, Snowflake VARIANT, Iceberg and Parquet) can store an order's line items as a repeated array of structs inside the order row, so line-level aggregates need no join and the order grain is preserved. Queries use UNNEST (or LATERAL FLATTEN) to expand the array when needed. The classic failure is unnesting two sibling arrays in the same FROM clause, which produces a cross product of lines and shipments and inflates every sum.",
    voiceLineage: {
      primaryVoice: "Joe Reis · Practical Data Modeling",
      voiceId: "joe-reis",
      traditionNote: "Aligns with fit-for-purpose modeling, which picks nested, denormalized or normalized shapes based on how the engine stores data and how the data is read."
    },
    typicalValues: [
      "Nest children that are always read with the parent and bounded in size (order lines, not a user's lifetime events)",
      "Aggregate each array in its own correlated subquery: (SELECT SUM(qty) FROM UNNEST(line_items))",
      "Keep a flat line-level model as well if many consumers filter or join at line grain"
    ],
    implementationNotes: [
      "Choose nesting for one-to-few child relationships that are read together and written together.",
      "Document the grain as one row per parent with repeated children, and name arrays as plurals.",
      "Aggregate each repeated field independently, then join the aggregates at the parent grain.",
      "Expose a flattened view for BI tools that cannot handle arrays."
    ],
    antiPatterns: [
      "CROSS JOIN UNNEST(line_items) and UNNEST(shipments) together, multiplying lines by shipments.",
      "Nesting unbounded child collections such as every event per user, creating huge rows.",
      "Flattening arrays early and then re-aggregating, losing the parent grain the nesting protected."
    ],
    triggerPhrases: [
      "unnest arrays",
      "nested json columns",
      "repeated fields bigquery",
      "lateral flatten",
      "line items inside order",
      "totals inflated after unnest"
    ],
    companionTerms: ["table-grain", "fanout-join", "schema-on-read-vs-write"],
    relatedTerms: ["json-variant-promotion", "one-big-table-obt", "columnar-vs-row-storage", "eav-entity-attribute-value-trap"],
    promptRule: "Nest bounded child collections as ARRAY<STRUCT> at the parent grain and aggregate each array in its own subquery.",
    promptAvoid: "unnesting two sibling arrays in one FROM clause.",
    demoConfig: {
      archetype: "tree-hierarchy-split",
      caption: "One order with three line items and two shipments. Nested arrays keep the order grain; unnesting both arrays together turns 3 lines into 6 rows.",
      modes: [
        {
          id: "nested",
          label: "Nested order row",
          root: {
            label: "orders (1 row per order)",
            value: "order O-1, total 300",
            children: [
              { label: "customer STRUCT", value: "id C-1, tier Gold", badge: "struct" },
              { label: "line_items ARRAY<STRUCT>", value: "3 elements", badge: "repeated", children: [{ label: "A x 2", value: "100" }, { label: "B x 1", value: "50" }, { label: "C x 3", value: "150" }] },
              { label: "shipments ARRAY<STRUCT>", value: "2 elements", badge: "repeated", children: [{ label: "SH-1", value: "lines A, B" }, { label: "SH-2", value: "line C" }] }
            ]
          },
          reconciliationNote: "SELECT (SELECT SUM(amount) FROM UNNEST(line_items)) returns 300 with no join and the order grain intact."
        },
        {
          id: "double-unnest",
          label: "Unnest both arrays in one FROM",
          root: {
            label: "orders x line_items x shipments",
            value: "6 rows, SUM(amount) = 600",
            children: [
              { label: "SH-1", value: "300", badge: "every line repeated", children: [{ label: "A", value: "100" }, { label: "B", value: "50" }, { label: "C", value: "150" }] },
              { label: "SH-2", value: "300", badge: "every line repeated", children: [{ label: "A", value: "100" }, { label: "B", value: "50" }, { label: "C", value: "150" }] }
            ]
          },
          reconciliationNote: "FROM orders, UNNEST(line_items), UNNEST(shipments) is a cross product: revenue doubles. Aggregate each array separately."
        },
        {
          id: "normalized",
          label: "Normalized tables + join",
          root: {
            label: "orders JOIN order_lines",
            value: "3 rows, SUM(amount) = 300",
            children: [
              { label: "orders", value: "1 row", badge: "parent" },
              { label: "order_lines", value: "3 rows", badge: "child", children: [{ label: "A", value: "100" }, { label: "B", value: "50" }, { label: "C", value: "150" }] }
            ]
          },
          reconciliationNote: "Correct and portable, but every line-level question pays a join; nesting removes it for read-together data."
        }
      ]
    }
  },
  {
    slug: "json-variant-promotion",
    term: "Promoting JSON fields",
    aka: ["VARIANT column promotion", "JSON path extraction", "promote JSON fields", "typed column from JSON"],
    domain: "data-modeling-architecture",
    short: "Promote hot JSON/VARIANT paths into typed, tested columns for pruning, governance and AI readability; keep the raw payload.",
    definition: "Landing raw JSON in a VARIANT or JSON column absorbs upstream change, but every query that parses payload paths pays extraction cost, loses min/max pruning, and hides the schema from catalogs, masking policies and Text-to-SQL agents. Promotion extracts frequently queried or governed paths into typed physical columns with tests, while keeping the raw payload for replay. Contract tests on the promoted columns catch the classic failure: an upstream rename turns a promoted column silently NULL.",
    voiceLineage: {
      primaryVoice: "Joe Reis · Practical Data Modeling",
      voiceId: "joe-reis",
      traditionNote: "Follows the lifecycle view of schema-on-read at ingestion and deliberate schema-on-write at serving, deciding per field when flexibility should give way to structure."
    },
    typicalValues: [
      "Promote paths used in filters, joins, metrics or masking policies, or read by most queries",
      "Promoted columns: TRY_CAST with a failure-rate test (alert above 0.1%) and a not_null test where expected",
      "Keep payload VARIANT alongside promoted columns for replay and new fields"
    ],
    implementationNotes: [
      "Profile query logs and key frequency to find hot payload paths.",
      "Extract them in staging with explicit types and TRY_CAST, and add tests for NULL and cast-failure rates.",
      "Tag promoted PII columns so masking and access policies apply to them.",
      "Re-check promoted paths when the producer changes versions, ideally under a data contract."
    ],
    antiPatterns: [
      "Parsing payload:user.id in every downstream query instead of promoting it once.",
      "Promoting columns with hard casts that fail the whole load when one record sends a string.",
      "Promoting without NULL-rate tests, so an upstream rename makes the column silently empty."
    ],
    triggerPhrases: [
      "json column slow",
      "variant column",
      "extract fields from json",
      "parse payload in every query",
      "semi-structured data model",
      "json field became null"
    ],
    companionTerms: ["schema-on-read-vs-write", "data-contract", "model-contracts-enforced"],
    relatedTerms: ["eav-entity-attribute-value-trap", "nested-struct-array-modeling", "pii-classification-tagging", "schema-evolution-compatibility", "unstructured-payload-contract"],
    promptRule: "Promote hot or governed JSON paths into typed columns with cast-failure and NULL-rate tests, keeping the raw payload.",
    promptAvoid: "parsing the same JSON paths in every downstream query.",
    demoConfig: {
      archetype: "schema-contract-validator",
      caption: "A billing-event staging model with promoted columns over a raw VARIANT payload. Toggle upstream changes to see which pass, which warn and which break promoted columns.",
      baselineSchema: [
        { field: "event_id", type: "STRING", required: true, constraint: "unique" },
        { field: "event_ts", type: "TIMESTAMP_NTZ", required: true },
        { field: "payload", type: "VARIANT", required: true, constraint: "raw JSON as received" },
        { field: "user_id", type: "STRING", required: true, constraint: "promoted from payload:user.id" },
        { field: "plan_tier", type: "STRING", required: true, constraint: "accepted: free | pro | enterprise" },
        { field: "amount_cents", type: "NUMBER(18,0)", required: true, constraint: "TRY_CAST failure rate < 0.1%" }
      ],
      mutations: [
        {
          id: "new-key",
          label: "Upstream adds payload.utm.campaign",
          diffSummary: "New nested key appears in the payload.",
          severity: "compatible",
          failingChecks: [],
          downstreamImpact: "Lands in payload with no column change; promote it later if it becomes hot."
        },
        {
          id: "promote-os",
          label: "Promote payload:device.os",
          diffSummary: "Add typed column device_os, read by most product queries.",
          severity: "compatible",
          failingChecks: [],
          downstreamImpact: "Queries filter a typed column with pruning instead of parsing JSON per row."
        },
        {
          id: "rename-user",
          label: "Upstream renames user.id to user.uuid",
          diffSummary: "payload:user.id is absent from new events.",
          severity: "breaking",
          failingChecks: ["user_id not_null: 100% NULL since deploy"],
          downstreamImpact: "Without the test, joins to dim_user would silently drop every new event."
        },
        {
          id: "string-amount",
          label: "Amount sent as string 12.50 instead of integer cents",
          diffSummary: "payload:amount changes type and unit.",
          severity: "breaking",
          failingChecks: ["amount_cents TRY_CAST failure rate 38% (> 0.1%)"],
          downstreamImpact: "Revenue would drop 38% or misread dollars as cents; the load halts before publish."
        },
        {
          id: "new-tier",
          label: "New plan_tier value team",
          diffSummary: "plan_tier receives a value outside the accepted list.",
          severity: "warning",
          failingChecks: ["accepted_values: plan_tier = team"],
          downstreamImpact: "Tier reports show an unmapped bucket until the accepted list and dim_plan are updated."
        }
      ]
    }
  },
  {
    slug: "multi-tenant-isolation-modeling",
    term: "Multi-tenant data isolation patterns",
    aka: ["multi-tenancy", "tenant isolation", "schema per tenant", "pooled vs siloed tenants"],
    domain: "data-modeling-architecture",
    short: "Shared tables with tenant_id + RLS, schema-per-tenant or database-per-tenant: trade cost and cross-tenant reach for safety.",
    definition: "B2B analytics must keep each customer's data visible only to that customer while still supporting internal cross-tenant analysis. Pooled models put every tenant in shared tables keyed by tenant_id and enforce isolation with row-level security; schema-per-tenant and database-per-tenant give stronger isolation and per-tenant customization at higher operational cost and much harder cross-tenant queries. The choice is driven by contractual isolation and residency requirements, tenant count, and how much internal benchmarking you need.",
    voiceLineage: {
      primaryVoice: "Joe Reis · Data Architecture",
      voiceId: "joe-reis",
      traditionNote: "Fits the data architecture practice of choosing reversible, cost-aware designs where security and isolation are undercurrents decided up front rather than retrofitted."
    },
    typicalValues: [
      "Pooled: tenant_id leading every key and clustering key, RLS policy on every shared table",
      "Siloed (schema or database per tenant) usually only for tens to low hundreds of large tenants",
      "Isolation test: query as each tenant role and assert zero rows from other tenants"
    ],
    implementationNotes: [
      "Make tenant_id part of every primary key, join key and clustering key in pooled tables.",
      "Enforce isolation in the warehouse with row access policies bound to the session role, not in BI filters.",
      "Automate per-tenant provisioning (schemas, grants, deploys) before choosing a siloed model.",
      "Run automated cross-tenant leakage tests in CI for every new model that exposes tenant data."
    ],
    antiPatterns: [
      "Relying on a dashboard filter for tenant isolation, so any direct query or export leaks other tenants.",
      "Joining pooled tables without tenant_id in the join key, matching ids across tenants.",
      "Choosing database-per-tenant for thousands of small tenants, making every migration a thousand-step deploy."
    ],
    triggerPhrases: [
      "multi tenant analytics",
      "customer facing dashboards",
      "tenant_id",
      "schema per customer",
      "isolate customer data",
      "embedded analytics security"
    ],
    companionTerms: ["row-level-security-rls", "least-privilege-data-access", "surrogate-vs-natural-key"],
    relatedTerms: ["rbac-vs-abac", "data-mesh-domain-ownership", "compute-storage-separation", "serving-layer-denormalization", "data-residency-sovereignty-routing"],
    promptRule: "Choose pooled, schema-per-tenant or database-per-tenant from isolation, residency and tenant-count requirements, and enforce isolation in the warehouse.",
    promptAvoid: "tenant isolation implemented only as a BI filter.",
    demoConfig: {
      archetype: "architecture-tradeoff-dial",
      caption: "Three isolation patterns scored for a B2B analytics product. Pick a tenant profile to see the recommended pattern.",
      axes: ["Isolation strength", "Cost efficiency", "Cross-tenant analytics", "Low ops overhead", "Per-tenant customization"],
      options: [
        { id: "pooled", label: "Shared tables + tenant_id + RLS", scores: [60, 95, 95, 90, 30], bestFor: "Many small and mid-size tenants with standard schemas", avoidWhen: "Contracts require physical isolation or per-tenant residency" },
        { id: "schema", label: "Schema per tenant", scores: [75, 60, 50, 50, 70], bestFor: "Tens to hundreds of tenants needing custom fields", avoidWhen: "Tenant count is in the thousands" },
        { id: "database", label: "Database or account per tenant", scores: [95, 30, 20, 25, 90], bestFor: "Regulated enterprise tenants with residency or key-management terms", avoidWhen: "You need routine cross-tenant benchmarking" }
      ],
      presets: [
        { id: "smb", label: "5,000 SMB tenants plus internal benchmarking", recommendedOptionId: "pooled", rationale: "Pooled tables keep cost and migrations flat across thousands of tenants; RLS enforces isolation." },
        { id: "custom", label: "200 mid-market tenants with custom fields", recommendedOptionId: "schema", rationale: "Per-tenant schemas allow extensions without polluting shared tables, at manageable ops cost." },
        { id: "regulated", label: "Healthcare tenant with a data-residency clause", recommendedOptionId: "database", rationale: "Physical separation and per-tenant keys satisfy residency and audit terms that RLS cannot." }
      ]
    }
  },
  {
    slug: "soft-delete-tombstone-modeling",
    term: "Soft delete",
    aka: ["deleted_at", "tombstone record", "is_active flag"],
    domain: "data-modeling-architecture",
    short: "Filter soft-deleted rows in current-state views, but keep them in history joins so past revenue does not vanish.",
    definition: "Applications often mark records deleted with a deleted_at timestamp or is_deleted flag instead of removing them, and CDC tools emit tombstones for hard deletes. Analytics models must apply two different rules: current-state outputs (active catalog, active users) filter deleted rows, while historical facts keep joining to them so revenue from a discontinued SKU or a closed account stays attributed. Agents commonly do the opposite, forgetting the filter on current lists and applying it to history joins.",
    voiceLineage: {
      primaryVoice: "Joe Reis · Practical Data Modeling",
      voiceId: "joe-reis",
      traditionNote: "Reflects practical modeling's rule that source-system deletion semantics must be made explicit in the analytical layer instead of inherited implicitly."
    },
    typicalValues: [
      "Dimension columns: is_deleted BOOLEAN, deleted_at TIMESTAMP (NULL while active)",
      "Current-state views filter WHERE deleted_at IS NULL; fact joins do not",
      "CDC hard deletes: convert tombstones to soft-delete rows in staging instead of deleting dimension rows"
    ],
    implementationNotes: [
      "Standardize soft-delete columns in staging, converting CDC delete events into deleted_at values.",
      "Keep deleted members in dimensions so historical facts retain valid foreign keys.",
      "Publish separate current-state models (dim_product_active) for lists and counts of active entities.",
      "Test that no fact row loses its dimension match after a deletion upstream."
    ],
    antiPatterns: [
      "Listing all products without WHERE deleted_at IS NULL, showing discontinued SKUs as active.",
      "Filtering deleted SKUs out before joining facts, erasing their historical revenue.",
      "Hard-deleting dimension rows on a CDC delete, orphaning historical facts."
    ],
    triggerPhrases: [
      "deleted_at is null",
      "deleted products still showing",
      "revenue disappeared after delete",
      "soft delete",
      "cdc delete events",
      "inactive users counted"
    ],
    companionTerms: ["scd-type-2", "change-data-capture", "referential-integrity-test"],
    relatedTerms: ["right-to-erasure-gdpr", "late-arriving-dimension-inferred", "upsert-merge-semantics", "transaction-fact-table"],
    promptRule: "Filter soft-deleted rows only in current-state outputs; keep deleted members in dimensions and history joins.",
    promptAvoid: "dropping deleted entities before joining historical facts.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "SKU B was discontinued in March after selling 30 in February. Forget the filter and B shows as active; apply it to history and its revenue vanishes. The fix applies each rule in its own place.",
      leftTable: {
        name: "dim_sku",
        columns: ["sku", "name", "deleted_at"],
        rows: [["A", "Mug", "NULL"], ["B", "Tee", "2026-03-01"], ["C", "Cap", "NULL"]]
      },
      rightTable: {
        name: "fct_sales",
        columns: ["sale_id", "sku", "sale_date", "amount"],
        rows: [[1, "A", "2026-01-10", 20], [2, "B", "2026-02-14", 30], [3, "C", "2026-03-02", 15]]
      },
      modes: [
        {
          id: "no-filter",
          label: "Active catalog without the filter",
          sqlSnippet: "SELECT sku, name FROM dim_sku;",
          outputColumns: ["sku", "name"],
          outputRows: [["A", "Mug"], ["B", "Tee"], ["C", "Cap"]],
          status: "error",
          metricReadout: { label: "Active SKUs shown", value: "3", delta: "1 discontinued SKU listed" },
          highlightRows: [1]
        },
        {
          id: "filtered-history",
          label: "Filter applied to the history join",
          sqlSnippet: "SELECT s.sku, SUM(f.amount) AS revenue\nFROM fct_sales f JOIN dim_sku s USING (sku)\nWHERE s.deleted_at IS NULL\nGROUP BY s.sku;",
          outputColumns: ["sku", "revenue"],
          outputRows: [["A", 20], ["C", 15]],
          status: "error",
          metricReadout: { label: "Historical revenue", value: "35", delta: "−30 for SKU B" }
        },
        {
          id: "current-view",
          label: "Current-state view filters",
          sqlSnippet: "SELECT sku, name FROM dim_sku WHERE deleted_at IS NULL;",
          outputColumns: ["sku", "name"],
          outputRows: [["A", "Mug"], ["C", "Cap"]],
          status: "ok",
          metricReadout: { label: "Active SKUs", value: "2" }
        },
        {
          id: "history-keeps",
          label: "History join keeps deleted members",
          sqlSnippet: "SELECT s.sku, s.deleted_at IS NOT NULL AS is_deleted, SUM(f.amount) AS revenue\nFROM fct_sales f JOIN dim_sku s USING (sku)\nGROUP BY 1, 2;",
          outputColumns: ["sku", "is_deleted", "revenue"],
          outputRows: [["A", "false", 20], ["B", "true", 30], ["C", "false", 15]],
          status: "ok",
          metricReadout: { label: "Historical revenue", value: "65", delta: "reconciles" }
        }
      ]
    }
  },
  {
    slug: "canonical-domain-entity-model",
    term: "Canonical tables",
    aka: ["canonical model", "core entity layer", "shared domain entities", "single definition of customer"],
    domain: "data-modeling-architecture",
    short: "One shared, governed model per business entity (Customer, Order) that every mart filters instead of redefining it.",
    definition: "A canonical domain entity model is a single, governed table per core business entity, at a declared grain, with the identifiers, lifecycle dates and named classification flags every consumer needs. Marts and metrics filter that entity by flags (is_paying, is_active_90d) rather than re-deriving who counts as a customer from raw sources. Without it, marketing, finance and product each build their own Customer, and the resulting numbers disagree for reasons nobody can trace.",
    voiceLineage: {
      primaryVoice: "Joe Reis · Data Architecture",
      voiceId: "joe-reis",
      traditionNote: "Comes from the data architecture practice of anchoring shared business concepts in one well-owned layer so downstream use cases diverge by documented filters, not by duplicated logic."
    },
    typicalValues: [
      "One core model per entity: core.customer, core.order, core.subscription, each with a declared grain and owner",
      "Classification flags as documented boolean columns with definitions in the model YAML",
      "Marts reference core entities via ref(); direct reads of raw sources from marts fail CI"
    ],
    implementationNotes: [
      "Inventory every existing definition of the entity across marts and dashboards and reconcile them with owners.",
      "Build the core entity with one row per business key and explicit lifecycle columns (first_seen_at, churned_at).",
      "Express each team's definition as a named flag or semantic-layer filter on the core entity.",
      "Enforce that marts depend on the core model through lineage checks or dbt model access rules."
    ],
    antiPatterns: [
      "Each mart deriving customers from raw orders with slightly different filters and dedupe logic.",
      "Adding team-specific columns to the core entity until it becomes a dumping ground with no owner.",
      "Publishing the core entity without a declared grain, so some consumers treat it as one row per account."
    ],
    triggerPhrases: [
      "customer count differs by team",
      "single source of truth for customer",
      "everyone defines customer differently",
      "shared entity model",
      "conflicting definitions of order",
      "core layer"
    ],
    companionTerms: ["conformed-dimension", "metric-registry", "staging-intermediate-marts"],
    relatedTerms: ["semantic-layer", "golden-record-survivorship-rules", "data-product-port-interface", "metric-drift-bi-sprawl"],
    promptRule: "Model each core business entity once at a declared grain with named classification flags, and make every mart filter it instead of redefining it.",
    promptAvoid: "per-mart re-derivations of shared entities from raw sources.",
    demoConfig: {
      archetype: "tree-hierarchy-split",
      caption: "Three teams report January customers. Without a canonical entity the numbers drift for untraceable reasons; with one, they differ only by named, documented flags.",
      modes: [
        {
          id: "per-mart",
          label: "Each mart redefines Customer",
          root: {
            label: "Customers, January 2026",
            value: "3 unreconcilable answers",
            children: [
              { label: "Marketing mart", value: "48,210", badge: "drift", children: [{ label: "Logic", value: "distinct emails in CRM export" }, { label: "Dedupe", value: "lowercase email only" }] },
              { label: "Finance mart", value: "31,050", badge: "drift", children: [{ label: "Logic", value: "accounts with a paid invoice" }, { label: "Dedupe", value: "billing account id" }] },
              { label: "Product mart", value: "39,900", badge: "drift", children: [{ label: "Logic", value: "users with a login in 90 days" }, { label: "Dedupe", value: "user id, no account rollup" }] }
            ]
          },
          reconciliationNote: "Different sources, different dedupe keys and different grains: nobody can explain the gaps, so every meeting starts with whose number is right."
        },
        {
          id: "canonical",
          label: "Canonical core.customer + flags",
          root: {
            label: "core.customer (one row per customer_id)",
            value: "52,400 rows",
            children: [
              { label: "is_marketable", value: "48,210", badge: "flag", children: [{ label: "Definition", value: "consented, reachable email" }] },
              { label: "is_paying", value: "31,050", badge: "flag", children: [{ label: "Definition", value: "paid invoice in period" }] },
              { label: "is_active_90d", value: "39,900", badge: "flag", children: [{ label: "Definition", value: "login in trailing 90 days" }] }
            ]
          },
          rollup: "none",
          reconciliationNote: "Same entity, same grain, same dedupe. The three numbers still differ, but by documented flags anyone can read and audit."
        }
      ]
    }
  },
  {
    slug: "serving-layer-denormalization",
    term: "Selective denormalization",
    aka: ["denormalization budget", "wide serving marts", "serving layer design", "normalize upstream denormalize downstream", "denormalization"],
    domain: "data-modeling-architecture",
    short: "Keep upstream models normalized and denormalize only at the serving layer, sized to the BI and AI workloads that read it.",
    definition: "A denormalization budget is an explicit decision about where wide, pre-joined tables live and how many of them you are willing to maintain. The usual pattern is normalized or star-shaped core models upstream, then a limited number of wide marts or OBTs at the serving layer for latency-sensitive dashboards and Text-to-SQL agents, each derived from the core and never edited independently. Spending the budget everywhere creates dozens of overlapping wide tables whose definitions drift apart.",
    voiceLineage: {
      primaryVoice: "Joe Reis · Practical Data Modeling",
      voiceId: "joe-reis",
      traditionNote: "An application of mixed model arts, which treats normalization and denormalization as tools chosen per layer and workload rather than as competing ideologies."
    },
    typicalValues: [
      "Wide serving tables only for named consumers (a dashboard, an agent, an export) with an owner and SLA",
      "Every serving table is built from core models via ref(), never from raw sources",
      "Review trigger: two serving tables sharing most columns and grain should be merged"
    ],
    implementationNotes: [
      "Keep the core layer at stable grains (star schema or normalized entities) as the single place logic lives.",
      "Create a wide serving table only when a named workload needs its latency or simplicity.",
      "Generate serving tables from core models and test that their totals reconcile to the core.",
      "Track serving-table usage and retire unused ones on a schedule."
    ],
    antiPatterns: [
      "Building a new wide table for every dashboard request, each with slightly different joins and filters.",
      "Putting business logic only in the wide serving table so the core cannot reproduce its numbers.",
      "Pointing Text-to-SQL agents at normalized core tables with dozens of joins when a curated wide view exists."
    ],
    triggerPhrases: [
      "too many wide tables",
      "dashboard too slow with joins",
      "should we denormalize",
      "wide table for the ai agent",
      "normalize or denormalize",
      "one table per dashboard"
    ],
    companionTerms: ["mixed-model-arts", "one-big-table-obt", "staging-intermediate-marts"],
    relatedTerms: ["star-schema", "semantic-layer", "pre-aggregation-rollup-cube", "semantic-twin-ai-ready-schema", "database-normalization-1nf-bcnf"],
    promptRule: "Keep logic in normalized or star core models and denormalize only into owned serving tables built from the core for named workloads.",
    promptAvoid: "one-off wide tables with their own business logic per dashboard.",
    demoConfig: {
      archetype: "architecture-tradeoff-dial",
      caption: "Four serving strategies over the same core models. Pick a consumer profile to see where the denormalization budget should go.",
      axes: ["Dashboard latency", "Maintainability", "Compute efficiency", "Text-to-SQL accuracy", "Change agility"],
      options: [
        { id: "star-only", label: "Star schema only", scores: [60, 85, 70, 55, 80], bestFor: "Analysts fluent in joins and a capable BI semantic model", avoidWhen: "Sub-second dashboards or agents must query directly" },
        { id: "star-plus-marts", label: "Star core + a few owned wide marts", scores: [85, 75, 75, 80, 70], bestFor: "Mixed BI and AI consumers with a handful of hot workloads", avoidWhen: "No one owns or retires the wide marts" },
        { id: "obt-everywhere", label: "OBT for every use case", scores: [90, 30, 45, 75, 30], bestFor: "A single team with one dominant workload", avoidWhen: "Several teams need consistent definitions" },
        { id: "semantic", label: "Semantic layer over the star", scores: [75, 85, 70, 85, 75], bestFor: "Governed metrics consumed by many tools and agents", avoidWhen: "Consumers bypass the semantic layer with raw SQL" }
      ],
      presets: [
        { id: "exec-dash", label: "Executive dashboards with strict latency SLAs", recommendedOptionId: "star-plus-marts", rationale: "Spend the budget on a few owned wide marts derived from the core; keep logic upstream." },
        { id: "agents", label: "Text-to-SQL agent across many metrics", recommendedOptionId: "semantic", rationale: "Agents hit governed metric definitions instead of guessing joins or picking among drifting wide tables." },
        { id: "small-team", label: "One analyst, one product, one main dashboard", recommendedOptionId: "obt-everywhere", rationale: "With one consumer and one owner, the maintenance cost of a single wide table stays small." }
      ]
    }
  },
  {
    slug: "semantic-twin-ai-ready-schema",
    term: "AI-ready schema",
    aka: ["semantic naming", "self-describing columns", "LLM-readable schema"],
    domain: "data-modeling-architecture",
    short: "Name columns with entity, meaning, unit and grain (net_revenue_usd) and describe them, so agents pick right first try.",
    definition: "Text-to-SQL agents choose tables and columns mostly from names, descriptions and a few sample values, so cryptic ERP names (c_amt_02), duplicate tables (orders, orders_final, orders_v2) and unitless measures make them guess. AI-ready naming encodes entity, meaning, unit or currency, and time zone in names (net_revenue_usd, ordered_at_utc), declares grain in the table description, and removes or deprecates near-duplicate tables from the agent's view. It is a cheap, high-leverage complement to a semantic layer, not a replacement for one.",
    voiceLineage: {
      primaryVoice: "Joe Reis · Data Management",
      voiceId: "joe-reis",
      traditionNote: "Extends the data management undercurrent of metadata and discoverability to a new consumer: language models that read the catalog the way a new analyst would."
    },
    typicalValues: [
      "Column suffixes for units and time: _usd, _cents, _pct, _at_utc, _date, is_ or has_ for booleans",
      "Table description states grain in its first sentence: One row per order line",
      "One canonical table per concept exposed to agents; deprecated copies hidden from the agent's schema"
    ],
    implementationNotes: [
      "Adopt a naming convention (prefixes for layer, suffixes for unit and type) and lint for it in CI.",
      "Rename or alias cryptic source columns in staging, keeping the source name in the column description.",
      "Write descriptions for every agent-visible table and column, including grain, filters and exclusions.",
      "Scope the agent to a curated schema of canonical models and validate it with a set of golden questions."
    ],
    antiPatterns: [
      "Exposing raw ERP tables with columns like c_amt_02 and c_amt_03 and expecting the agent to infer net vs gross.",
      "Keeping orders, orders_final and orders_v2 visible, so the agent picks a different one per question.",
      "Naming a column amount without currency or unit, so cents and dollars get summed together."
    ],
    triggerPhrases: [
      "text to sql picks wrong table",
      "make warehouse ai ready",
      "column naming convention",
      "agent misreads columns",
      "cryptic erp column names",
      "llm sql accuracy"
    ],
    companionTerms: ["schema-linking-text-to-sql", "semantic-layer", "golden-queries"],
    relatedTerms: ["canonical-domain-entity-model", "data-catalog-vs-governance", "serving-layer-denormalization", "json-variant-promotion"],
    promptRule: "Expose agents only to canonical tables whose names and descriptions state entity, meaning, unit, time zone and grain.",
    promptAvoid: "cryptic source column names and duplicate tables in the agent's schema.",
    demoConfig: {
      archetype: "schema-contract-validator",
      caption: "An agent-facing fct_orders contract. Toggle changes to see which naming lint checks fail and what a Text-to-SQL agent would get wrong.",
      baselineSchema: [
        { field: "order_id", type: "STRING", required: true, constraint: "unique; grain: one row per order" },
        { field: "ordered_at_utc", type: "TIMESTAMP", required: true, constraint: "UTC" },
        { field: "net_revenue_usd", type: "NUMERIC(18,2)", required: true, constraint: "excludes tax, shipping, refunds" },
        { field: "customer_id", type: "STRING", required: true, constraint: "FK core.customer" },
        { field: "is_test_order", type: "BOOLEAN", required: true, constraint: "exclude from metrics" }
      ],
      mutations: [
        {
          id: "add-described",
          label: "Add gross_revenue_usd with description",
          diffSummary: "New column with unit suffix and a description distinguishing it from net revenue.",
          severity: "compatible",
          failingChecks: [],
          downstreamImpact: "Agent can choose net vs gross from names and descriptions alone."
        },
        {
          id: "raw-erp",
          label: "Expose raw ERP column c_amt_02",
          diffSummary: "Source column passed through unrenamed and undocumented.",
          severity: "breaking",
          failingChecks: ["naming lint: no meaning or unit in name", "description missing"],
          downstreamImpact: "The agent has no signal whether c_amt_02 is net, gross or tax, so revenue questions become a guess."
        },
        {
          id: "unitless",
          label: "Add column named amount",
          diffSummary: "Measure without currency or unit suffix; values are in cents.",
          severity: "warning",
          failingChecks: ["naming lint: missing unit suffix"],
          downstreamImpact: "Likely to be summed with dollar columns, producing totals 100x too large."
        },
        {
          id: "duplicate-table",
          label: "Publish orders_final next to fct_orders",
          diffSummary: "A second order table with overlapping columns becomes agent-visible.",
          severity: "warning",
          failingChecks: ["catalog lint: duplicate concept in agent schema"],
          downstreamImpact: "The agent alternates between tables across questions and returns inconsistent numbers."
        }
      ]
    }
  },
  {
    slug: "kappa-vs-lambda-architecture",
    term: "Kappa vs. lambda architecture",
    aka: ["Lambda architecture", "Kappa architecture", "batch and speed layer", "stream-first architecture"],
    domain: "data-modeling-architecture",
    short: "Lambda runs separate batch and streaming code paths; Kappa uses one replayable stream path. Prefer one path unless forced.",
    definition: "Lambda architecture computes results twice, in a batch layer for completeness and a speed layer for low latency, then merges them at query time; the cost is two codebases that must produce identical logic and constantly drift. Kappa architecture keeps a single stream-processing path over a durable, replayable log and reprocesses history by replaying the log through a new version of the job. With modern lakehouse tables and incremental engines, most teams can run one code path and reserve dual paths for genuinely different latency and correctness requirements.",
    voiceLineage: {
      primaryVoice: "Martin Kleppmann · Stream Processing",
      voiceId: "martin-kleppmann",
      traditionNote: "Rooted in the distributed-systems view that a durable, replayable log can serve as both the source of truth and the reprocessing mechanism, making a separate batch layer optional."
    },
    typicalValues: [
      "Kappa needs log retention (or tiered storage) at least as long as the longest reprocessing window",
      "Lambda's real cost: every logic change shipped and tested twice, plus a reconciliation job between layers",
      "A common middle path: one incremental job on a lakehouse table serving both minute-level and historical reads"
    ],
    implementationNotes: [
      "Write down the latency and correctness requirement per consumer before picking an architecture.",
      "If choosing Kappa, keep the source log durable and replayable and version the processing job.",
      "If Lambda is unavoidable, generate both paths from shared logic and run a daily reconciliation check.",
      "Reprocess by running a new job version from the log offset into a new table, then switch readers."
    ],
    antiPatterns: [
      "Building separate Spark batch and Flink streaming jobs for the same metric, then debugging why they disagree.",
      "Choosing Kappa with seven days of log retention, making any longer backfill impossible.",
      "Adding a speed layer for a dashboard that refreshes hourly."
    ],
    triggerPhrases: [
      "real time and batch pipelines",
      "speed layer",
      "streaming and batch disagree",
      "reprocess history in streaming",
      "lambda architecture",
      "one pipeline for both"
    ],
    companionTerms: ["batch-vs-streaming", "append-only-event-log", "exactly-once-semantics"],
    relatedTerms: ["lakehouse-architecture", "backfill", "watermarking", "materialized-view-refresh-strategy"],
    promptRule: "Prefer one replayable processing path over a durable log; add a separate batch layer only for requirements the stream path cannot meet.",
    promptAvoid: "duplicate batch and streaming codebases for the same logic.",
    demoConfig: {
      archetype: "architecture-tradeoff-dial",
      caption: "Three processing architectures scored on what they cost to run and change. Pick a requirement to see the recommended shape.",
      axes: ["Single code path", "Reprocessing ease", "Result consistency", "Latency", "Cost efficiency"],
      options: [
        { id: "lambda", label: "Lambda (batch + speed layers)", scores: [20, 60, 45, 90, 40], bestFor: "Sub-second views plus complex batch logic that streaming engines cannot express", avoidWhen: "One team must keep both paths identical" },
        { id: "kappa", label: "Kappa (single replayable stream)", scores: [90, 75, 85, 85, 65], bestFor: "Event-driven products needing seconds of latency and occasional replays", avoidWhen: "Log retention cannot cover the reprocessing window" },
        { id: "incremental-batch", label: "Incremental micro-batch on a lakehouse", scores: [95, 90, 90, 45, 85], bestFor: "Analytics tolerating minutes of latency", avoidWhen: "Consumers need sub-minute reactions" }
      ],
      presets: [
        { id: "fraud", label: "Fraud scoring within seconds, monthly model retrains", recommendedOptionId: "kappa", rationale: "One stream job serves live scoring; replaying the log rebuilds features after a logic change." },
        { id: "bi", label: "BI dashboards refreshed every 15 minutes", recommendedOptionId: "incremental-batch", rationale: "Minute-level incremental models on lakehouse tables meet the SLA with one code path." },
        { id: "legacy", label: "Sub-second counters plus heavy nightly ML joins", recommendedOptionId: "lambda", rationale: "Only when the two latency tiers need logic one engine cannot express is the dual-path cost justified." }
      ]
    }
  },
  {
    slug: "zero-etl-federated-query",
    term: "Zero-ETL & federated query tradeoffs",
    aka: ["zero-ETL", "federated query", "query in place", "data virtualization"],
    domain: "data-modeling-architecture",
    short: "Querying operational databases or shared tables in place avoids pipelines but can hammer OLTP and slow large joins.",
    definition: "Zero-ETL integrations and federated queries let the warehouse read operational databases, SaaS shares or open table formats in place instead of copying data through pipelines. They shine for freshness and small lookups, and managed replication variants copy data without hand-built jobs. They fail when analytical scans hit a production OLTP primary, when large cross-system joins pull millions of rows over the network, or when governance and history (SCD, snapshots) are still needed, which in-place reads do not provide.",
    voiceLineage: {
      primaryVoice: "Joe Reis · Data Architecture",
      voiceId: "joe-reis",
      traditionNote: "Reflects the lifecycle view that ingestion choices trade freshness, cost and coupling, and that skipping a pipeline moves those costs rather than removing them."
    },
    typicalValues: [
      "Federate to read replicas, never to the OLTP primary",
      "Good fit: small dimension lookups, freshness-critical operational views, exploratory access",
      "Poor fit: multi-million-row joins across systems, history tracking, heavy recurring BI workloads"
    ],
    implementationNotes: [
      "Classify each use case by freshness need, query volume and join size before choosing in-place access.",
      "Point federated connections at replicas or managed zero-ETL replicas with resource limits.",
      "Snapshot or replicate data that needs history, testing or heavy recurring joins.",
      "Monitor source load and query latency from federated workloads and set alerts."
    ],
    antiPatterns: [
      "Running hourly BI dashboards as federated queries against the production primary database.",
      "Joining a large federated table to warehouse facts, pulling the entire remote table every run.",
      "Assuming zero-ETL removes the need for SCD history, data tests or contracts."
    ],
    triggerPhrases: [
      "query postgres directly from warehouse",
      "zero etl",
      "skip the pipeline",
      "federated query slow",
      "real time without etl",
      "query production database"
    ],
    companionTerms: ["oltp-vs-olap", "change-data-capture", "etl-vs-elt"],
    relatedTerms: ["read-after-write-consistency", "lakehouse-architecture", "freshness-sla", "compute-storage-separation"],
    promptRule: "Use federated or zero-ETL access for fresh, small or exploratory reads on replicas; replicate data that needs history, tests or heavy joins.",
    promptAvoid: "analytical scans against OLTP primaries.",
    demoConfig: {
      archetype: "architecture-tradeoff-dial",
      caption: "Four ways to get operational data into analytics. Pick a use case to see which access pattern fits.",
      axes: ["Data freshness", "OLTP safety", "Large-join performance", "Low pipeline maintenance", "History and governance"],
      options: [
        { id: "federated", label: "Federated query to a read replica", scores: [95, 60, 25, 90, 20], bestFor: "Fresh, small lookups and exploration", avoidWhen: "Recurring heavy joins or history are required" },
        { id: "zero-etl", label: "Managed zero-ETL replication", scores: [85, 85, 75, 80, 45], bestFor: "Near-real-time copies without hand-built jobs", avoidWhen: "You need SCD history or transformations at load" },
        { id: "cdc", label: "CDC into warehouse models", scores: [75, 90, 85, 50, 90], bestFor: "Governed analytics with history and tests", avoidWhen: "The team cannot operate a CDC pipeline" },
        { id: "shared-tables", label: "Shared open tables queried in place", scores: [80, 95, 80, 75, 70], bestFor: "Lakehouse data already in Iceberg or Delta", avoidWhen: "The source is an OLTP database, not a table format" }
      ],
      presets: [
        { id: "support", label: "Support agents need live order status", recommendedOptionId: "federated", rationale: "Small, fresh lookups against a replica need no pipeline." },
        { id: "finance", label: "Finance reporting with history and audit", recommendedOptionId: "cdc", rationale: "History, tests and contracts require data in modeled warehouse tables." },
        { id: "lake", label: "Product events already in Iceberg", recommendedOptionId: "shared-tables", rationale: "Querying the open tables in place avoids copies without touching any OLTP system." }
      ]
    }
  },
  {
    slug: "materialized-view-refresh-strategy",
    term: "Materialized view",
    aka: ["incremental MV refresh", "dynamic table refresh", "MV staleness"],
    domain: "data-modeling-architecture",
    short: "Know whether an MV refreshes incrementally or fully, which operators break incremental refresh, and how stale it may be.",
    definition: "Materialized views precompute query results, but engines differ sharply in how they refresh: some apply only changed base rows (incremental), others recompute the full result on every refresh, and many silently fall back to full recompute when the definition uses unsupported operators such as window functions, outer joins, non-deterministic functions or certain aggregates. Base-table schema changes can also invalidate an MV. Choosing an MV therefore means checking the engine's incremental rules, the refresh trigger and the acceptable staleness, not just writing CREATE MATERIALIZED VIEW.",
    voiceLineage: {
      primaryVoice: "Joe Reis · Storage & Serving",
      voiceId: "joe-reis",
      traditionNote: "Belongs to the serving stage of the data engineering lifecycle, where precomputation trades storage and refresh cost for query latency and must be chosen with the engine's mechanics in view."
    },
    typicalValues: [
      "Incremental-friendly: single-table filters and SUM/COUNT aggregates over append-mostly bases",
      "Often forces full recompute or is unsupported: window functions, outer joins, DISTINCT over large sets, non-deterministic functions",
      "PostgreSQL REFRESH MATERIALIZED VIEW recomputes fully; CONCURRENTLY needs a unique index"
    ],
    implementationNotes: [
      "Check the engine documentation for which operators keep the MV incremental before writing it.",
      "Split complex logic: an incremental MV for the aggregate, a regular model or view for windowing on top.",
      "Set and monitor a staleness target (lag between base data and MV) as a freshness SLA.",
      "Include MVs in lineage and schema-change impact checks so base-table changes do not silently invalidate them."
    ],
    antiPatterns: [
      "Adding a window function to an MV and discovering refresh cost jumped because it now recomputes fully.",
      "Assuming an MV is always current when it refreshes on a schedule or lags behind base tables.",
      "Stacking MVs on MVs without checking whether the engine supports it or how staleness compounds."
    ],
    triggerPhrases: [
      "materialized view slow to refresh",
      "mv refresh cost",
      "incremental refresh not working",
      "dynamic table",
      "materialized view stale",
      "precompute dashboard query"
    ],
    companionTerms: ["incremental-materialization", "freshness-sla", "view-vs-table-vs-ephemeral"],
    relatedTerms: ["window-function-framing", "pre-aggregation-rollup-cube", "kappa-vs-lambda-architecture", "impact-analysis-blast-radius"],
    promptRule: "Check the engine's incremental-refresh rules and staleness behavior before using a materialized view; keep unsupported operators in a layer above it.",
    promptAvoid: "window functions or outer joins inside MVs expected to refresh incrementally.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "Two materialized views over orders and refunds feeding a dashboard. Switch scenarios to see incremental refresh, a window function forcing full recompute, a breaking base change and staleness.",
      nodes: [
        { id: "orders", label: "orders (base)", layer: "Base tables", defaultLatencyMs: 0 },
        { id: "refunds", label: "refunds (base)", layer: "Base tables", defaultLatencyMs: 0 },
        { id: "mv_daily", label: "mv_daily_revenue (SUM, GROUP BY)", layer: "Materialized views", defaultLatencyMs: 4000 },
        { id: "mv_rank", label: "mv_customer_totals (feeds top-customer rank)", layer: "Materialized views", defaultLatencyMs: 90000 },
        { id: "dash", label: "Revenue dashboard", layer: "Serving", defaultLatencyMs: 300 }
      ],
      edges: [
        { from: "orders", to: "mv_daily" },
        { from: "refunds", to: "mv_daily" },
        { from: "orders", to: "mv_rank" },
        { from: "mv_daily", to: "dash" },
        { from: "mv_rank", to: "dash" }
      ],
      scenarios: [
        {
          id: "incremental",
          label: "Incremental refresh healthy",
          nodeStates: { orders: "healthy", refunds: "healthy", mv_daily: "healthy", mv_rank: "healthy", dash: "healthy" },
          summaryMetric: { label: "Rows reprocessed per refresh", value: "~12K changed rows" },
          explanation: "Both MVs hold only SUM/COUNT aggregates and apply changed base rows; the RANK() over customer totals runs in a regular view on top."
        },
        {
          id: "window-full",
          label: "Window function added to the MV",
          nodeStates: { orders: "healthy", refunds: "healthy", mv_daily: "healthy", mv_rank: "degraded", dash: "degraded" },
          summaryMetric: { label: "Rows reprocessed per refresh", value: "~480M (full recompute)" },
          explanation: "Moving RANK() inside mv_customer_totals makes the engine recompute it in full on every refresh, multiplying cost and delaying the dashboard."
        },
        {
          id: "schema-break",
          label: "Base column renamed",
          nodeStates: { orders: "degraded", refunds: "healthy", mv_daily: "failed", mv_rank: "failed", dash: "skipped" },
          summaryMetric: { label: "Views invalidated", value: "2 of 2 on orders" },
          explanation: "Renaming orders.amount invalidates both MVs; without lineage checks the dashboard serves the last good result until someone notices."
        },
        {
          id: "stale",
          label: "Refresh lag beyond SLA",
          nodeStates: { orders: "healthy", refunds: "replaying", mv_daily: "degraded", mv_rank: "healthy", dash: "degraded" },
          summaryMetric: { label: "MV staleness", value: "95 min vs 15 min SLA" },
          explanation: "A refunds backfill floods the change stream; incremental refresh falls behind and the dashboard shows pre-refund revenue."
        }
      ]
    }
  },
  {
    slug: "pre-aggregation-rollup-cube",
    term: "Aggregate fact table",
    aka: ["rollup table", "pre-aggregation", "summary table", "aggregate table", "OLAP cube"],
    domain: "data-modeling-architecture",
    short: "Summary tables at coarser grains make dashboards fast; additive measures roll up exactly, distinct counts need sketches.",
    definition: "A pre-aggregated rollup stores measures already summed at coarser grains (day x region, month x product category) so dashboards read thousands of rows instead of billions. Additive measures such as revenue and units roll up exactly from any rollup to any coarser one. Distinct counts, medians and ratios do not: summing daily distinct users into a monthly total overstates it, so rollups must store mergeable sketches or numerator and denominator components, or route those metrics back to the base fact.",
    voiceLineage: {
      primaryVoice: "Ralph Kimball · Dimensional Modeling",
      voiceId: "kimball-inmon-linstedt",
      traditionNote: "Comes from dimensional modeling's aggregate navigation practice, where shrunken dimensions and aggregate fact tables accelerate queries without changing their answers."
    },
    typicalValues: [
      "Rollup grain chosen from dashboard filters (often day x 3-5 dimensions)",
      "Additive measures stored as SUMs; ratios stored as numerator and denominator",
      "Distinct counts stored as HLL sketches (approximate) or served from the base fact (exact)"
    ],
    implementationNotes: [
      "Pick rollup grains from actual dashboard query patterns, not every possible dimension combination.",
      "Store only additive components, and HLL sketch columns for distinct-count metrics.",
      "Route queries to the coarsest rollup that answers them via a semantic layer or aggregate-aware BI.",
      "Reconcile rollup totals to the base fact on every build."
    ],
    antiPatterns: [
      "Summing daily distinct user counts into weekly or monthly active users.",
      "Averaging a stored daily conversion percentage at month level.",
      "Building rollups for every dimension combination, recreating the base fact's size with none of its flexibility."
    ],
    triggerPhrases: [
      "dashboard too slow",
      "summary table",
      "monthly active users from daily",
      "aggregate table",
      "rollup distinct users",
      "pre aggregate for bi"
    ],
    companionTerms: ["hyperloglog-distinct-sketch", "semi-additive-facts", "semantic-layer"],
    relatedTerms: ["non-additive-fact-ratio", "materialized-view-refresh-strategy", "serving-layer-denormalization", "headless-bi"],
    promptRule: "Pre-aggregate only additive components and mergeable sketches, and route distinct counts and ratios accordingly.",
    promptAvoid: "summing stored distinct counts or averaging stored ratios across rollup levels.",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "Distinct buyers by region and month. Revenue rolls up exactly; summing stored distinct counts overstates Jan-Feb by up to 65%; merging HLL sketches lands within about 1%.",
      rowLabels: ["North", "South", "All regions"],
      colLabels: ["Jan", "Feb", "Jan-Feb"],
      colorScale: "status",
      modes: [
        {
          id: "revenue",
          label: "SUM(revenue) rollup (additive)",
          cells: [
            [{ value: 120, display: "120K", detail: "Base rollup", state: "active" }, { value: 130, display: "130K", detail: "Base rollup", state: "active" }, { value: 250, display: "250K", detail: "120K + 130K, exact", state: "active" }],
            [{ value: 80, display: "80K", detail: "Base rollup", state: "active" }, { value: 90, display: "90K", detail: "Base rollup", state: "active" }, { value: 170, display: "170K", detail: "80K + 90K, exact", state: "active" }],
            [{ value: 200, display: "200K", detail: "Sum of regions, exact", state: "active" }, { value: 220, display: "220K", detail: "Sum of regions, exact", state: "active" }, { value: 420, display: "420K", detail: "Exact", state: "active" }]
          ],
          summaryReadout: { label: "Cells exact", value: "9 of 9" }
        },
        {
          id: "summed-distinct",
          label: "SUM of stored distinct buyers",
          cells: [
            [{ value: 1000, display: "1,000", detail: "Exact from base", state: "active" }, { value: 1100, display: "1,100", detail: "Exact from base", state: "active" }, { value: 2100, display: "2,100", detail: "True 1,400: repeat buyers counted in both months (+50%)", state: "warn" }],
            [{ value: 700, display: "700", detail: "Exact from base", state: "active" }, { value: 750, display: "750", detail: "Exact from base", state: "active" }, { value: 1450, display: "1,450", detail: "True 950 (+53%)", state: "warn" }],
            [{ value: 1700, display: "1,700", detail: "True 1,620: 80 buyers bought in both regions (+5%)", state: "warn" }, { value: 1850, display: "1,850", detail: "True 1,780 (+4%)", state: "warn" }, { value: 3550, display: "3,550", detail: "True 2,150 (+65%)", state: "warn" }]
          ],
          summaryReadout: { label: "Worst overstatement", value: "+65% (all regions, Jan-Feb)" }
        },
        {
          id: "hll",
          label: "Merged HLL sketches",
          cells: [
            [{ value: 1006, display: "1,006", detail: "Estimate, true 1,000 (+0.6%)", state: "active" }, { value: 1094, display: "1,094", detail: "Estimate, true 1,100 (−0.5%)", state: "active" }, { value: 1409, display: "1,409", detail: "Merged sketch, true 1,400 (+0.6%)", state: "active" }],
            [{ value: 703, display: "703", detail: "Estimate, true 700 (+0.4%)", state: "active" }, { value: 744, display: "744", detail: "Estimate, true 750 (−0.8%)", state: "active" }, { value: 958, display: "958", detail: "Merged sketch, true 950 (+0.8%)", state: "active" }],
            [{ value: 1611, display: "1,611", detail: "Merged sketch, true 1,620 (−0.6%)", state: "active" }, { value: 1792, display: "1,792", detail: "Merged sketch, true 1,780 (+0.7%)", state: "active" }, { value: 2141, display: "2,141", detail: "Merged sketch, true 2,150 (−0.4%)", state: "active" }]
          ],
          summaryReadout: { label: "Worst error", value: "±0.8% (illustrative sketch at precision 14)" }
        }
      ]
    }
  },
  {
    slug: "hyperloglog-distinct-sketch",
    term: "HyperLogLog",
    aka: ["HLL sketch", "approximate distinct count", "APPROX_COUNT_DISTINCT"],
    domain: "data-modeling-architecture",
    short: "A few-KB sketch estimating distinct counts with about 1.04/√m error that merges across days and segments exactly.",
    definition: "HyperLogLog hashes each value and keeps, in m registers, the longest run of leading zeros seen; the combined registers estimate cardinality with relative standard error of about 1.04/√m. Because two sketches merge by taking the register-wise maximum, a rollup can store one sketch per day and segment and answer distinct counts for any date range or segment union without rescanning raw rows. It trades exactness for mergeability and tiny storage, so it suits dashboards and trend metrics, not billing or compliance counts.",
    voiceLineage: {
      primaryVoice: "Martin Kleppmann · Data Systems",
      voiceId: "martin-kleppmann",
      traditionNote: "Fits the data-systems tradition of choosing algorithms by their guarantees, where probabilistic structures trade bounded error for memory and mergeability at scale."
    },
    typicalValues: [
      "Precision p uses m = 2^p registers: p = 12 gives about 1.6% error, p = 14 about 0.8%",
      "Sketch size is roughly kilobytes per row (about 12-16 KB at p = 14), regardless of cardinality",
      "Merge sketches with the engine's HLL merge or union function; never sum their estimates"
    ],
    implementationNotes: [
      "Store sketches (not estimates) in rollup tables at the finest grain dashboards need.",
      "Use the same precision and hash function for every sketch you plan to merge.",
      "Estimate at query time after merging sketches across the requested days or segments.",
      "Label HLL-backed metrics as approximate and keep an exact COUNT(DISTINCT) path for audits."
    ],
    antiPatterns: [
      "Summing per-day approximate distinct counts instead of merging their sketches.",
      "Mixing sketches built with different precision or hash settings, which cannot be merged correctly.",
      "Using HLL counts for invoices, payouts or compliance reporting that require exact numbers."
    ],
    triggerPhrases: [
      "count distinct too slow",
      "approximate distinct count",
      "unique users across date ranges",
      "mergeable distinct",
      "hll",
      "monthly active users rollup"
    ],
    companionTerms: ["pre-aggregation-rollup-cube", "semi-additive-facts", "query-cost-attribution"],
    relatedTerms: ["non-additive-fact-ratio", "data-skew-hot-partition", "columnar-vs-row-storage", "identity-stitching-anon-auth"],
    promptRule: "Store HLL sketches at the finest rollup grain, merge them across ranges and segments, and label the results approximate.",
    promptAvoid: "summing approximate distinct counts or using HLL for exact-count obligations.",
    demoConfig: {
      archetype: "curve-slider-sim",
      caption: "Relative standard error by precision p (m = 2^p registers). Theory is 1.04/√m: about 1.6% at p = 12, 0.8% at p = 14, 0.2% at p = 18. Each +1 p doubles memory and cuts error by √2. Duplicate IDs add a floor no precision removes.",
      xLabel: "Precision p (registers = 2^p)",
      yLabel: "Relative standard error (%)",
      xRange: [10, 18],
      yRange: [0, 4],
      formulaId: "scaling-law",
      sliders: [
        { id: "amplitude", label: "Error at p = 18 (%)", min: 0.1, max: 0.5, step: 0.01, defaultValue: 0.2 },
        { id: "alpha", label: "Error decay per +1 p (log10; theory 0.15)", min: 0.1, max: 0.2, step: 0.01, defaultValue: 0.15 },
        { id: "irreducible", label: "Floor from unstitched duplicate IDs (%)", min: 0, max: 1, step: 0.05, defaultValue: 0 }
      ],
      presets: [
        { label: "Theory (1.04/√m)", values: { amplitude: 0.2, alpha: 0.15, irreducible: 0 } },
        { label: "Device IDs not stitched to users", values: { amplitude: 0.2, alpha: 0.15, irreducible: 0.5 } }
      ],
      readouts: [
        { id: "lossAtEnd", label: "Error at p = 18", unit: "%" },
        { id: "gainLastDecade", label: "Error removed by the last +1 p", unit: "pts" }
      ]
    }
  },
  {
    slug: "data-product-port-interface",
    term: "Data product input/output ports",
    aka: ["output port", "input port", "data product interface", "published dataset contract"],
    domain: "data-modeling-architecture",
    short: "Consumers read a data product only through versioned output ports with SLAs, never through its internal staging tables.",
    definition: "In data mesh terms, a data product exposes explicit output ports (versioned tables, views or streams with a schema contract, owner and SLA) and declares the input ports it consumes from other products. Everything else, including staging and intermediate models, is private and free to change. When consumers couple directly to another domain's internal tables, every refactor becomes a cross-team outage; ports turn that coupling into a contract with versioning and deprecation windows.",
    voiceLineage: {
      primaryVoice: "Joe Reis · Data Architecture",
      voiceId: "joe-reis",
      traditionNote: "Draws on data mesh as interpreted in data architecture practice, where domain-owned products expose stable, contract-bound interfaces and hide their internals."
    },
    typicalValues: [
      "Output port = versioned name (orders_v2) + schema contract + owner + freshness SLA",
      "Breaking changes ship as a new version with a deprecation window (commonly 60-90 days) for the old one",
      "Internal models marked private (dbt access: private or protected); cross-project refs only to public models"
    ],
    implementationNotes: [
      "List each product's consumers and publish one or more output ports that cover their needs.",
      "Enforce contracts on output ports (column types, constraints) and mark internal models non-referenceable.",
      "Version ports on breaking change and run old and new in parallel through a deprecation window.",
      "Register ports with owners and SLAs in the catalog so consumers discover them instead of internals."
    ],
    antiPatterns: [
      "Another team's dashboard reading stg_orders directly, so a column rename breaks it overnight.",
      "Changing an output port's schema in place without a new version or notice period.",
      "Publishing ports without owners or SLAs, so consumers cannot tell what they can depend on."
    ],
    triggerPhrases: [
      "other teams depend on our staging tables",
      "data product interface",
      "output port",
      "version a shared table",
      "breaking change for consumers",
      "data mesh contract"
    ],
    companionTerms: ["data-mesh-domain-ownership", "dbt-mesh-public-models", "data-contract"],
    relatedTerms: ["model-contracts-enforced", "semantic-versioning-datasets", "data-deprecation-sunset-protocol", "canonical-domain-entity-model"],
    promptRule: "Expose data products only through versioned, contract-enforced output ports with owners and SLAs; keep internal models private.",
    promptAvoid: "consumers coupling to another domain's staging or intermediate tables.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "An orders data product with internal models, two output ports and three consumers, one of which reads staging directly. Switch scenarios to see what ports protect.",
      nodes: [
        { id: "src", label: "Orders service DB", layer: "Source" },
        { id: "stg", label: "stg_orders (private)", layer: "Internal" },
        { id: "core", label: "int_orders_enriched (private)", layer: "Internal" },
        { id: "port_v2", label: "orders_v2 (output port)", layer: "Output ports" },
        { id: "port_v1", label: "orders_v1 (deprecated port)", layer: "Output ports" },
        { id: "mkt", label: "Marketing attribution (input port)", layer: "Consumers" },
        { id: "fin", label: "Finance revenue (input port)", layer: "Consumers" },
        { id: "adhoc", label: "Ad-hoc dashboard on staging", layer: "Consumers" }
      ],
      edges: [
        { from: "src", to: "stg" },
        { from: "stg", to: "core" },
        { from: "core", to: "port_v2" },
        { from: "core", to: "port_v1" },
        { from: "port_v2", to: "mkt" },
        { from: "port_v1", to: "fin" },
        { from: "stg", to: "adhoc" }
      ],
      scenarios: [
        {
          id: "steady",
          label: "Steady state",
          nodeStates: { src: "healthy", stg: "healthy", core: "healthy", port_v2: "healthy", port_v1: "healthy", mkt: "healthy", fin: "healthy", adhoc: "healthy" },
          summaryMetric: { label: "Consumers on ports", value: "2 of 3" },
          explanation: "Everything works, but the ad-hoc dashboard is coupled to a private staging table."
        },
        {
          id: "refactor",
          label: "Staging refactor (column renames)",
          nodeStates: { src: "healthy", stg: "replaying", core: "healthy", port_v2: "healthy", port_v1: "healthy", mkt: "healthy", fin: "healthy", adhoc: "failed" },
          summaryMetric: { label: "Consumers broken", value: "1 (the one off-port)" },
          explanation: "Ports keep their contracts while internals change; only the consumer reading staging breaks."
        },
        {
          id: "sunset-v1",
          label: "v1 port sunset after deprecation window",
          nodeStates: { src: "healthy", stg: "healthy", core: "healthy", port_v2: "healthy", port_v1: "skipped", mkt: "healthy", fin: "degraded", adhoc: "healthy" },
          summaryMetric: { label: "Migration status", value: "finance still on v1" },
          explanation: "The deprecation window ended before finance migrated; the catalog's consumer list should have flagged this weeks earlier."
        },
        {
          id: "source-outage",
          label: "Source outage",
          nodeStates: { src: "failed", stg: "skipped", core: "skipped", port_v2: "degraded", port_v1: "degraded", mkt: "degraded", fin: "degraded", adhoc: "degraded" },
          summaryMetric: { label: "Port SLA", value: "freshness breached, consumers alerted" },
          explanation: "Ports carry freshness SLAs, so consumers get a contract-level alert instead of silently stale numbers."
        }
      ]
    }
  },
  {
    slug: "database-normalization-1nf-bcnf",
    term: "Database normalization (1NF to BCNF)",
    aka: [
      "normal forms",
      "third normal form (3NF)",
      "Boyce-Codd normal form",
      "functional dependency",
      "update anomaly"
    ],
    domain: "data-modeling-architecture",
    short: "Split a table when a nontrivial dependency has a left side that is not a superkey.",
    definition: "Normalization splits tables so that each fact is stored once, using functional dependencies (a value of X always determines one value of Y) and candidate keys. Without it, one fact sits in many rows: an update can miss some copies, a new product cannot be saved until someone orders it, and deleting the last order erases the product. To decide, list every dependency and check its left side. In Boyce-Codd normal form (BCNF), the left side of every nontrivial dependency is a superkey, so any other dependency marks a table to split.",
    voiceLineage: {
      primaryVoice: "Bill Inmon · Relational Design",
      voiceId: "kimball-inmon-linstedt",
      traditionNote: "Relational design, later carried into enterprise warehousing, stores each fact once so that a change has exactly one place to happen."
    },
    typicalValues: [
      "1NF: each cell holds a single value, so no comma-separated lists of IDs in a column.",
      "2NF and 3NF: every non-key column depends on the whole candidate key, not on part of it and not through another non-key column.",
      "BCNF: for every nontrivial dependency X -> Y, X is a superkey. If (student, course) determines instructor and instructor determines course, the table is in 3NF but not BCNF.",
      "Aim for BCNF in transactional schemas. Stop at 3NF when the BCNF split would lose a dependency you need the keys to enforce."
    ],
    implementationNotes: [
      "Write down the candidate keys and each functional dependency as a business rule, such as product_id -> product_name. Sample data can disprove a dependency but cannot prove one.",
      "For each nontrivial dependency whose left side is not a superkey, put the left side and the columns it determines in a new table keyed by the left side.",
      "Keep the left side in the original table as a foreign key. A two-way split is lossless when the shared columns are a key of at least one of the two tables.",
      "Resolve conflicting copies before the backfill, then join the new tables and compare the result with the cleaned original in both directions.",
      "Enforce the result with PRIMARY KEY, UNIQUE, NOT NULL and FOREIGN KEY constraints."
    ],
    antiPatterns: [
      "Adding an auto-increment id and calling the table normalized. The dependency product_id -> product_name is still there, so the copies can still disagree.",
      "Storing a list of tag IDs in one text column, so the database cannot enforce foreign keys on them and lookups need string matching.",
      "Splitting a table on columns that are not a key of either part, so the join back creates rows that never existed.",
      "Removing the price charged from order lines because products has a price. The charged price is a fact about the sale, so a later price change rewrites old orders.",
      "Copying customer email into every order row to save a join, so an address change leaves old and new values side by side."
    ],
    triggerPhrases: [
      "same data repeated in many rows",
      "when should I split a table",
      "updated the name but some rows still show the old one",
      "what is the difference between 3NF and BCNF",
      "can't add a product until it has an order",
      "is my database schema normalized"
    ],
    companionTerms: ["surrogate-vs-natural-key", "oltp-vs-olap", "zero-downtime-schema-migration"],
    relatedTerms: [
      "inmon-cif-3nf",
      "one-big-table-obt",
      "serving-layer-denormalization",
      "eav-entity-attribute-value-trap",
      "conceptual-logical-physical"
    ],
    promptRule: "List candidate keys and functional dependencies first. In transactional schemas, split on nontrivial dependencies whose left side is not a superkey, but stop at 3NF if BCNF would lose a dependency you need. Enforce keys with constraints.",
    promptAvoid: "copying one entity's attributes into another entity's rows, or splitting tables without a shared key",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "The key of order_items is (order_id, product_id), but product_name depends on product_id alone. A rename reached one of three rows, so product 10 now has two names.",
      leftTable: {
        name: "order_items",
        columns: ["order_id", "product_id", "qty", "product_name"],
        rows: [
          [1, 10, 2, "Desk Lamp"],
          [2, 10, 1, "LED Desk Lamp"],
          [2, 20, 1, "Oak Shelf"],
          [3, 10, 4, "Desk Lamp"]
        ]
      },
      rightTable: {
        name: "products",
        columns: ["product_id", "product_name"],
        rows: [
          [10, "LED Desk Lamp"],
          [20, "Oak Shelf"],
          [30, "Floor Mat"]
        ]
      },
      modes: [
        {
          id: "repeated-name",
          label: "Name repeated on every line",
          sqlSnippet: "SELECT product_id, product_name, SUM(qty) AS units\nFROM order_items\nGROUP BY product_id, product_name\nORDER BY product_id, product_name;",
          outputColumns: ["product_id", "product_name", "units"],
          outputRows: [
            [10, "Desk Lamp", 6],
            [10, "LED Desk Lamp", 1],
            [20, "Oak Shelf", 1]
          ],
          status: "error",
          metricReadout: {
            label: "Names for product 10",
            value: "2",
            delta: "7 units split into 6 and 1"
          },
          highlightRows: [0, 1]
        },
        {
          id: "find-violation",
          label: "Find rows that break the rule",
          sqlSnippet: "-- Rule: product_id -> product_name\nSELECT product_id, COUNT(DISTINCT product_name) AS names\nFROM order_items\nGROUP BY product_id\nHAVING COUNT(DISTINCT product_name) > 1;",
          outputColumns: ["product_id", "names"],
          outputRows: [
            [10, 2]
          ],
          status: "warn",
          metricReadout: {
            label: "Products with conflicting names",
            value: "1",
            delta: "Fix before the split"
          },
          highlightRows: [0]
        },
        {
          id: "split-table",
          label: "Name stored once in products",
          sqlSnippet: "-- order_items.product_name is no longer read and can be dropped\nSELECT p.product_id, p.product_name,\n       COALESCE(SUM(i.qty), 0) AS units\nFROM products p\nLEFT JOIN order_items i ON i.product_id = p.product_id\nGROUP BY p.product_id, p.product_name\nORDER BY p.product_id;",
          outputColumns: ["product_id", "product_name", "units"],
          outputRows: [
            [10, "LED Desk Lamp", 7],
            [20, "Oak Shelf", 1],
            [30, "Floor Mat", 0]
          ],
          status: "ok",
          metricReadout: {
            label: "Names for product 10",
            value: "1",
            delta: "Product 30 exists before its first order"
          },
          highlightRows: [0]
        }
      ]
    }
  },
  {
    slug: "data-lake",
    term: "Data lake",
    aka: ["datalake", "raw data lake", "cloud data lake", "object storage data lake"],
    domain: "data-modeling-architecture",
    short: "A data lake stores large amounts of data in its original formats for later analysis.",
    definition: "A data lake is a shared store for raw data from many sources, often built on object storage. It can hold database exports, application logs and images before anyone decides how to analyze them. Without a catalog and named owners, people struggle to find the right files or understand their contents. Choose a lake when keeping the original data will let you answer new questions or repeat earlier processing.",
    voiceLineage: {
      primaryVoice: "Ralph Kimball · Data lake",
      voiceId: "kimball-inmon-linstedt",
      traditionNote: "The data warehousing tradition distinguishes preserving source records from preparing data that analysts can interpret and trust."
    },
    typicalValues: [
      "Keep original files in a raw area and publish processed copies separately.",
      "Organize raw paths by source, dataset and arrival date, such as raw/shop/orders/2026-04-15/.",
      "Give each catalog entry an owner, storage location, file format and description of the contents."
    ],
    implementationNotes: [
      "List the source datasets and identify who can explain each one.",
      "Define a consistent path convention before loading files into object storage.",
      "Preserve the original files and record when each batch arrived.",
      "Register each dataset in a searchable catalog with its location, format and known schema.",
      "Ask an analyst to find and read a sample using the catalog alone."
    ],
    antiPatterns: [
      "Putting unrelated exports in a shared folder makes it hard to tell which files belong together.",
      "Overwriting raw files with cleaned versions removes the original inputs needed to repeat processing.",
      "Cataloging column names without their meanings leaves analysts guessing about units and business rules.",
      "Leaving ownership blank gives readers nobody to contact when a source changes."
    ],
    triggerPhrases: [
      "where should we store raw data",
      "keep original files for future analysis",
      "organize a data lake in object storage",
      "nobody knows what is in our buckets",
      "how to stop a data lake becoming a data swamp",
      "data lake vs lakehouse"
    ],
    companionTerms: ["schema-on-read-vs-write", "data-catalog-vs-governance", "data-stewardship-ownership"],
    relatedTerms: [
      "lakehouse-architecture",
      "data-warehouse",
      "medallion-architecture",
      "data-retention-lifecycle",
      "partition-pruning"
    ],
    promptRule: "Keep original files under predictable source and dataset paths. Register each dataset with its owner, location, format and field meanings before publishing it for reuse.",
    promptAvoid: "unlabeled file dumps, missing owners and overwriting raw inputs with transformed data",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "The same three exports arrive in both modes. Check which datasets have a known source, a documented format and someone who can explain them.",
      rowLabels: ["orders.csv", "events.json", "refunds.csv"],
      colLabels: ["Source", "Format documented", "Owner"],
      colorScale: "status",
      modes: [
        {
          id: "file-dump",
          label: "Files only",
          cells: [
            [
              {
                value: 1,
                display: "Shop",
                detail: "The shop export folder identifies the source.",
                state: "active"
              },
              {
                value: 0,
                display: "Missing",
                detail: "The file extension gives no explanation of the columns or amount units.",
                state: "warn"
              },
              {
                value: 0,
                display: "Unknown",
                detail: "No team is listed for order questions.",
                state: "warn"
              }
            ],
            [
              {
                value: 0,
                display: "Unknown",
                detail: "The filename does not identify the application.",
                state: "warn"
              },
              {
                value: 0,
                display: "Missing",
                detail: "Readers cannot tell how individual events are encoded without opening the file.",
                state: "warn"
              },
              {
                value: 0,
                display: "Unknown",
                detail: "No team is listed for event changes.",
                state: "warn"
              }
            ],
            [
              {
                value: 0,
                display: "Unknown",
                detail: "The export could come from the shop or the payment processor.",
                state: "warn"
              },
              {
                value: 0,
                display: "Missing",
                detail: "The refund amount units are undocumented.",
                state: "warn"
              },
              {
                value: 0,
                display: "Unknown",
                detail: "No team is listed for refund questions.",
                state: "warn"
              }
            ]
          ],
          summaryReadout: {
            label: "Datasets with all three details",
            value: "0 of 3"
          }
        },
        {
          id: "cataloged",
          label: "Files with catalog entries",
          cells: [
            [
              {
                value: 1,
                display: "Shop",
                detail: "The catalog points to raw/shop/orders/.",
                state: "active"
              },
              {
                value: 1,
                display: "CSV",
                detail: "Each row represents an order. Amounts are in cents.",
                state: "active"
              },
              {
                value: 1,
                display: "Commerce",
                detail: "The Commerce team maintains the order export.",
                state: "active"
              }
            ],
            [
              {
                value: 1,
                display: "Mobile app",
                detail: "The catalog points to raw/mobile/events/.",
                state: "active"
              },
              {
                value: 1,
                display: "JSON",
                detail: "Each file contains a JSON array of application events.",
                state: "active"
              },
              {
                value: 1,
                display: "Mobile",
                detail: "The Mobile team maintains the event descriptions.",
                state: "active"
              }
            ],
            [
              {
                value: 1,
                display: "Payments",
                detail: "The catalog points to raw/payments/refunds/.",
                state: "active"
              },
              {
                value: 1,
                display: "CSV",
                detail: "Each row represents a refund. Amounts are in cents.",
                state: "active"
              },
              {
                value: 1,
                display: "Billing",
                detail: "The Billing team maintains the refund export.",
                state: "active"
              }
            ]
          ],
          summaryReadout: {
            label: "Datasets with all three details",
            value: "3 of 3"
          }
        }
      ]
    }
  },
  {
    slug: "data-mart",
    term: "Data mart",
    aka: ["datamart", "departmental data mart", "dependent data mart", "independent data mart"],
    domain: "data-modeling-architecture",
    short: "A data mart is a set of analytical tables for a particular team or business subject.",
    definition: "A data mart gives people working on a subject such as sales or inventory a focused set of tables for reporting. It helps when a team repeatedly needs the same subset of a larger collection of data. If each team defines shared measures independently, reports can disagree even when they use the same orders. Keep the team's questions local and reuse common definitions for anything teams compare.",
    voiceLineage: {
      primaryVoice: "Ralph Kimball · Data mart",
      voiceId: "kimball-inmon-linstedt",
      traditionNote: "Dimensional modeling organizes reporting around business processes and connects them through shared dimensions and consistently defined measures."
    },
    typicalValues: [
      "A sales mart might contain an order-line table with product, customer and date tables.",
      "A dependent mart draws from an existing data warehouse.",
      "An independent mart draws directly from source systems and needs explicit checks against other teams' definitions.",
      "Give different names to measures with different inclusion rules, such as submitted orders and paid orders."
    ],
    implementationNotes: [
      "Name the users, business subject and recurring questions the mart will serve.",
      "Write down what each row represents before choosing columns or totals.",
      "Identify the customer, product and date definitions already used by other teams.",
      "Build the subject tables from shared inputs and reuse the agreed calculations for common measures.",
      "Compare shared totals across marts for the same period and investigate every difference."
    ],
    antiPatterns: [
      "Copying the entire warehouse into each mart makes the team's relevant tables harder to find.",
      "Implementing paid orders separately in each mart lets different payment rules produce conflicting counts.",
      "Mixing order totals and order lines in one table can count an order's value repeatedly.",
      "Assigning different product categories in each mart makes category totals impossible to compare reliably."
    ],
    triggerPhrases: [
      "build a sales data mart",
      "give finance only the tables they need",
      "data mart vs data warehouse",
      "sales and finance order counts disagree",
      "how to share metrics across departments",
      "dependent vs independent data mart"
    ],
    companionTerms: ["conformed-dimension", "table-grain", "data-warehouse"],
    relatedTerms: [
      "inmon-cif-3nf",
      "star-schema",
      "enterprise-bus-matrix",
      "metric-drift-bi-sprawl",
      "staging-intermediate-marts"
    ],
    promptRule: "Scope the mart to named business questions and declare what each row represents. Reuse shared dimensions and metric definitions, then reconcile common totals with other marts.",
    promptAvoid: "department-specific calculations under shared metric names and tables that mix levels of detail",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "Finance counts only paid orders. The sales mart excludes cancellations but still counts a pending order, reporting 3 paid orders instead of 2.",
      leftTable: {
        name: "orders",
        columns: ["order_id", "status"],
        rows: [
          [41, "paid"],
          [42, "pending"],
          [43, "paid"],
          [44, "cancelled"]
        ]
      },
      modes: [
        {
          id: "local-definition",
          label: "Sales mart's local rule",
          sqlSnippet: "SELECT COUNT(*) AS paid_orders\nFROM orders\nWHERE status <> 'cancelled';",
          outputColumns: ["paid_orders"],
          outputRows: [
            [3]
          ],
          status: "error",
          metricReadout: {
            label: "Difference from finance",
            value: "+1 order",
            delta: "Pending order 42 counted"
          },
          highlightRows: [0]
        },
        {
          id: "shared-definition",
          label: "Shared paid-order rule",
          sqlSnippet: "SELECT COUNT(*) AS paid_orders\nFROM orders\nWHERE status = 'paid';",
          outputColumns: ["paid_orders"],
          outputRows: [
            [2]
          ],
          status: "ok",
          metricReadout: {
            label: "Difference from finance",
            value: "0 orders",
            delta: "Both count orders 41 and 43"
          }
        }
      ]
    }
  },
  {
    slug: "data-warehouse",
    term: "Data warehouse",
    aka: ["data warehousing", "DWH", "enterprise data warehouse", "EDW"],
    domain: "data-modeling-architecture",
    short: "A data warehouse combines data from multiple systems in a central database for reporting and analysis.",
    definition: "A data warehouse is a central database that brings records from different systems together so people can analyze them over time. Running large reports on the database that handles customer transactions can slow the application. A warehouse earns its upkeep when reports need consistent history across systems or heavy queries need separate resources. If reports only read current data from one application, a read replica may be enough.",
    voiceLineage: {
      primaryVoice: "Ralph Kimball · Data warehouse",
      voiceId: "kimball-inmon-linstedt",
      traditionNote: "Data warehousing brings records from separate business processes into a consistent historical view for analysis."
    },
    typicalValues: [
      "Consider a read replica for reports on one application when a delay in seeing updates is acceptable.",
      "Consider a warehouse when reports repeatedly combine sources such as orders, payments and refunds.",
      "Set the refresh schedule from the maximum delay report users can tolerate.",
      "Keep historical records needed for comparisons that current application rows cannot answer."
    ],
    implementationNotes: [
      "List the reports, source systems, history and freshness each report requires.",
      "Measure whether reporting queries interfere with application transactions.",
      "Choose a separate reporting store if the workload or integration needs justify maintaining it.",
      "Load source records and reconcile identifiers, units and business definitions across systems.",
      "Check totals against each source and show report users when the data was last refreshed."
    ],
    antiPatterns: [
      "Running recurring full-history scans on the production database can slow customer transactions.",
      "Building a warehouse for a single lightweight report adds a loading process that someone must maintain.",
      "Copying tables without reconciling units can combine cents and dollars into meaningless totals.",
      "Replacing historical records with current values makes earlier business states impossible to reconstruct from those records.",
      "Hiding the last successful load time lets readers mistake stale results for current figures."
    ],
    triggerPhrases: [
      "when do we need a data warehouse",
      "dashboard queries slowing down production",
      "combine billing and order data for reporting",
      "read replica vs data warehouse",
      "report on historical customer data",
      "move analytics off the application database"
    ],
    companionTerms: ["oltp-vs-olap", "etl-vs-elt", "data-mart"],
    relatedTerms: [
      "inmon-cif-3nf",
      "data-lake",
      "read-replica-routing-staleness",
      "freshness-sla",
      "reconciliation-control-total"
    ],
    promptRule: "Check source count, history needs and reporting load before adding a warehouse. If justified, isolate analytical queries, reconcile source definitions and expose the last successful refresh.",
    promptAvoid: "heavy reports on the transaction database or a warehouse with no clear integration, history or workload need",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "An application takes orders while analysts run two reports. Compare where each workload runs before and after loading order and payment history into a warehouse.",
      rowLabels: ["Save a new order", "Analyze order history", "Compare orders and payments"],
      colLabels: ["Orders database", "Payments database", "Warehouse"],
      colorScale: "status",
      modes: [
        {
          id: "live-reports",
          label: "Reports query live systems",
          cells: [
            [
              {
                value: 1,
                display: "Write",
                detail: "Checkout saves the order in the application database.",
                state: "active"
              },
              {
                value: 0,
                display: "Idle",
                detail: "This operation only saves the order.",
                state: "pruned"
              },
              {
                value: 0,
                display: "Unused",
                detail: "No warehouse is involved in checkout.",
                state: "pruned"
              }
            ],
            [
              {
                value: 1,
                display: "Scan",
                detail: "The historical report reads the same database that handles checkout.",
                state: "warn"
              },
              {
                value: 0,
                display: "Idle",
                detail: "This report only needs orders.",
                state: "pruned"
              },
              {
                value: 0,
                display: "Unused",
                detail: "The report reads the operational source directly.",
                state: "pruned"
              }
            ],
            [
              {
                value: 1,
                display: "Read",
                detail: "The report retrieves orders from the live application.",
                state: "warn"
              },
              {
                value: 1,
                display: "Read",
                detail: "The same report retrieves payment records from the live billing system.",
                state: "warn"
              },
              {
                value: 0,
                display: "Unused",
                detail: "The reporting tool combines the source results itself.",
                state: "pruned"
              }
            ]
          ],
          summaryReadout: {
            label: "Reports querying live systems",
            value: "2 of 2"
          }
        },
        {
          id: "warehouse-reports",
          label: "Reports query loaded history",
          cells: [
            [
              {
                value: 1,
                display: "Write",
                detail: "Checkout continues to save orders in the application database.",
                state: "active"
              },
              {
                value: 0,
                display: "Idle",
                detail: "This operation only saves the order.",
                state: "pruned"
              },
              {
                value: 0,
                display: "Unused",
                detail: "Checkout does not depend on the warehouse.",
                state: "pruned"
              }
            ],
            [
              {
                value: 0,
                display: "No report",
                detail: "A separate loading process supplies order history to the warehouse.",
                state: "pruned"
              },
              {
                value: 0,
                display: "Idle",
                detail: "This report only needs orders.",
                state: "pruned"
              },
              {
                value: 1,
                display: "Scan",
                detail: "The historical report scans the loaded order records.",
                state: "active"
              }
            ],
            [
              {
                value: 0,
                display: "No report",
                detail: "The report uses the order records from the latest load.",
                state: "pruned"
              },
              {
                value: 0,
                display: "No report",
                detail: "The report uses the payment records from the latest load.",
                state: "pruned"
              },
              {
                value: 1,
                display: "Join",
                detail: "The warehouse matches loaded orders and payments using a reconciled order identifier.",
                state: "active"
              }
            ]
          ],
          summaryReadout: {
            label: "Reports querying live systems",
            value: "0 of 2"
          }
        }
      ]
    }
  },
  {
    slug: "foreign-key",
    term: "Foreign key",
    aka: ["FK", "foreign key constraint", "referential constraint", "SQL REFERENCES"],
    domain: "data-modeling-architecture",
    short: "A foreign key links a row to a matching key in a related table.",
    definition: "A foreign key is a column or group of columns that refers to a key in a related table, such as an order's customer ID. An enforced foreign key stops an order from pointing to a customer who does not exist. Decide whether the link is required and what should happen to existing orders when someone deletes a customer.",
    voiceLineage: {
      primaryVoice: "Ralph Kimball · Foreign key",
      voiceId: "kimball-inmon-linstedt",
      traditionNote: "Relational modeling makes relationships explicit through keys, which dimensional models use to connect business events to their descriptive context."
    },
    typicalValues: [
      "In PostgreSQL, use customer_id integer NOT NULL REFERENCES customers(id) when every order needs a customer.",
      "Use ON DELETE RESTRICT to block deletion of a parent that still has dependent rows.",
      "Use ON DELETE CASCADE when dependent rows should disappear with their parent.",
      "Use ON DELETE SET NULL for an optional link when the child row should survive and the column accepts NULL."
    ],
    implementationNotes: [
      "Choose a primary or unique key on the parent table and matching column types on the child table.",
      "Check existing child rows for missing parents and resolve invalid references before adding the constraint.",
      "Declare the foreign key with REFERENCES and add NOT NULL if the relationship is mandatory.",
      "Choose the delete action explicitly and test it with a parent that has child rows.",
      "In PostgreSQL, check for an index on the child key and add one when parent deletes or key updates would otherwise require costly scans."
    ],
    antiPatterns: [
      "Naming a column customer_id without declaring a constraint lets invalid customer IDs enter the table.",
      "Leaving a required foreign key nullable lets rows omit the relationship.",
      "Applying ON DELETE CASCADE to customer orders can erase order history when a customer is deleted.",
      "Assuming PostgreSQL automatically indexes the referencing columns can leave parent deletes scanning a large child table.",
      "Choosing ON DELETE SET NULL for a NOT NULL column causes deletion to fail when a child row refers to the parent."
    ],
    triggerPhrases: [
      "how to link two tables in SQL",
      "prevent orders with missing customers",
      "foreign key constraint violation",
      "should I index a foreign key in PostgreSQL",
      "cascade vs restrict on delete",
      "can a foreign key be null",
      "stop deleting customers with orders"
    ],
    companionTerms: ["primary-key", "referential-integrity-test", "referential-orphan-rate"],
    relatedTerms: [
      "polymorphic-association-trap",
      "database-normalization-1nf-bcnf",
      "surrogate-vs-natural-key",
      "fact-vs-dimension-table",
      "composite-index-leftmost-prefix"
    ],
    promptRule: "Declare an enforced foreign key to a unique parent key. Set nullability and delete behavior from the relationship, check child-side indexing and test missing parents and parent deletion.",
    promptAvoid: "ID columns without constraints, accidental cascading deletes and assuming the child key is automatically indexed",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "Customer 7 has order 41. Customer 9 does not exist. Each PostgreSQL operation starts from this same state, and the business requires every order to retain a valid customer.",
      rowLabels: ["Insert order 42 for customer 7", "Insert order 43 for customer 9", "Delete customer 7"],
      colLabels: ["Operation", "Orders left", "Orders missing a customer"],
      colorScale: "status",
      modes: [
        {
          id: "no-constraint",
          label: "Customer ID without a foreign key",
          cells: [
            [
              {
                value: 1,
                display: "Allowed",
                detail: "Customer 7 exists, so the new reference is valid.",
                state: "active"
              },
              {
                value: 2,
                display: "2",
                detail: "Orders 41 and 42 both refer to customer 7.",
                state: "active"
              },
              {
                value: 0,
                display: "0",
                detail: "Both orders have a matching customer.",
                state: "active"
              }
            ],
            [
              {
                value: 1,
                display: "Allowed",
                detail: "The database has no constraint checking whether customer 9 exists.",
                state: "warn"
              },
              {
                value: 2,
                display: "2",
                detail: "Orders 41 and 43 remain in the table.",
                state: "warn"
              },
              {
                value: 1,
                display: "1",
                detail: "Order 43 refers to missing customer 9.",
                state: "warn"
              }
            ],
            [
              {
                value: 1,
                display: "Allowed",
                detail: "Nothing prevents the deletion of customer 7.",
                state: "warn"
              },
              {
                value: 1,
                display: "1",
                detail: "Order 41 remains after its customer is deleted.",
                state: "warn"
              },
              {
                value: 1,
                display: "1",
                detail: "Order 41 now points to a missing customer.",
                state: "warn"
              }
            ]
          ],
          summaryReadout: {
            label: "Operations leaving an invalid reference",
            value: "2 of 3"
          }
        },
        {
          id: "restricted-foreign-key",
          label: "Foreign key with ON DELETE RESTRICT",
          cells: [
            [
              {
                value: 1,
                display: "Allowed",
                detail: "The foreign key finds customer 7.",
                state: "active"
              },
              {
                value: 2,
                display: "2",
                detail: "Orders 41 and 42 both refer to customer 7.",
                state: "active"
              },
              {
                value: 0,
                display: "0",
                detail: "Both references are valid.",
                state: "active"
              }
            ],
            [
              {
                value: 0,
                display: "Blocked",
                detail: "REFERENCES customers(id) rejects the missing customer ID.",
                state: "active"
              },
              {
                value: 1,
                display: "1",
                detail: "Only the original order 41 remains.",
                state: "active"
              },
              {
                value: 0,
                display: "0",
                detail: "The invalid order was never inserted.",
                state: "active"
              }
            ],
            [
              {
                value: 0,
                display: "Blocked",
                detail: "ON DELETE RESTRICT prevents deletion while order 41 refers to customer 7.",
                state: "active"
              },
              {
                value: 1,
                display: "1",
                detail: "Order 41 and customer 7 both remain.",
                state: "active"
              },
              {
                value: 0,
                display: "0",
                detail: "Order 41 still has a matching customer.",
                state: "active"
              }
            ]
          ],
          summaryReadout: {
            label: "Operations leaving an invalid reference",
            value: "0 of 3"
          }
        }
      ]
    }
  },
  {
    slug: "primary-key",
    term: "Primary key",
    aka: ["PK", "SQL primary key", "composite primary key", "row identifier"],
    domain: "data-modeling-architecture",
    short: "A primary key is the column or set of columns that uniquely identifies each row in a table.",
    definition: "A primary key is the identifier a database table declares for its rows. Each key must be unique, and none of its columns may contain a null value. Without a reliable identifier, an update meant for one record can change several. Choose a key that stays the same when someone edits the record.",
    voiceLineage: {
      primaryVoice: "Ralph Kimball · Primary key",
      voiceId: "kimball-inmon-linstedt",
      traditionNote: "Relational data modeling gives each record a dependable identity so other tables can refer to it as its attributes change."
    },
    typicalValues: [
      "Use a generated customer_id when customer names and email addresses can change.",
      "Use PRIMARY KEY (order_id, line_no) when line numbers are permanent and unique within each order.",
      "A PostgreSQL table can have one primary key and additional UNIQUE constraints for other identifiers."
    ],
    implementationNotes: [
      "List the fields that could distinguish every record, including records the application may create later.",
      "Reject candidates that can be missing, reused or edited during ordinary business operations.",
      "Declare PRIMARY KEY on the chosen column or combination of columns in the table definition.",
      "Use the complete key in single-record lookups, updates and references from other tables.",
      "Test that duplicate keys and null key components are rejected and that a lookup returns the intended record."
    ],
    antiPatterns: [
      "Using a customer's email address as the primary key makes an email change affect every reference to that key.",
      "Checking uniqueness only in application code leaves other database writers free to insert duplicates.",
      "Using only the line number from a composite order-line key can update lines belonging to other orders.",
      "Adding a generated ID without enforcing a required business uniqueness rule allows duplicate business records with different IDs."
    ],
    triggerPhrases: [
      "how do I identify a row in SQL",
      "what should the primary key be",
      "can a primary key have two columns",
      "should I use email as a primary key",
      "update changed more than one row",
      "primary key vs unique constraint"
    ],
    companionTerms: ["table-grain", "surrogate-vs-natural-key", "foreign-key"],
    relatedTerms: [
      "unique-not-null-tests",
      "referential-integrity-test",
      "database-normalization-1nf-bcnf",
      "composite-index-leftmost-prefix"
    ],
    promptRule: "Choose a stable identifier and enforce it with PRIMARY KEY in the database. Use every key column when reading or changing a single record.",
    promptAvoid: "mutable identifiers, application-only uniqueness checks and lookups using part of a composite key",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "Find line 1 of order 104. The primary key is (order_id, line_no), so searching by line number alone also returns a line from order 105.",
      leftTable: {
        name: "order_lines",
        columns: ["order_id", "line_no", "item", "quantity"],
        rows: [
          [104, 1, "Notebook", 2],
          [104, 2, "Pencil", 4],
          [105, 1, "Envelope", 6]
        ]
      },
      modes: [
        {
          id: "partial-key",
          label: "Use the line number alone",
          sqlSnippet: "SELECT order_id, line_no, item, quantity\nFROM order_lines\nWHERE line_no = 1\nORDER BY order_id;",
          outputColumns: ["order_id", "line_no", "item", "quantity"],
          outputRows: [
            [104, 1, "Notebook", 2],
            [105, 1, "Envelope", 6]
          ],
          status: "error",
          metricReadout: {
            label: "Matching rows",
            value: "2",
            delta: "1 unintended match"
          },
          highlightRows: [1]
        },
        {
          id: "complete-key",
          label: "Use the complete primary key",
          sqlSnippet: "SELECT order_id, line_no, item, quantity\nFROM order_lines\nWHERE order_id = 104 AND line_no = 1\nORDER BY order_id;",
          outputColumns: ["order_id", "line_no", "item", "quantity"],
          outputRows: [
            [104, 1, "Notebook", 2]
          ],
          status: "ok",
          metricReadout: {
            label: "Matching rows",
            value: "1",
            delta: "Only the requested line"
          }
        }
      ]
    }
  }
];
