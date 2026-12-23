import type { LexiconTerm } from '../types';

/** Data Engineering terms. Order must match this domain's rows in src/data/catalog.ts (tests/data.test.ts). */
export const DATA_ENGINEERING_TERMS: LexiconTerm[] = [
  {
    slug: "idempotency",
    term: "Idempotency",
    aka: [
      "idempotent pipeline",
      "safe retries",
      "rerunnable job",
      "exactly-once effect",
      "rerun-safe",
      "write-truncate-partition",
      "merge-idempotent"
    ],
    domain: "data-engineering",
    short: "Running a job once or five times for the same window yields the same destination state.",
    definition: "An idempotent pipeline produces the exact same destination state whether a job runs once, twice, or five times for the same time window — making retries and backfills safe. It is achieved by writing to an explicit logical partition or merging on a stable key rather than appending.",
    voiceLineage: {
      primaryVoice: "Joe Reis · Data Lifecycle",
      voiceId: "joe-reis",
      traditionNote: "Part of the data engineering lifecycle view that treats retries and reruns as normal operations, so every write must converge to the same state."
    },
    typicalValues: [
      "`DELETE FROM target WHERE event_date = :ds; INSERT ...` in one transaction",
      "Deterministic `MERGE` on a stable primary key",
      "Deterministic output file names per partition (overwrite, not append)"
    ],
    implementationNotes: [
      "Scope writes to an explicit logical partition and replace it atomically.",
      "Or MERGE on a stable primary key with deterministic update rules.",
      "Never depend on CURRENT_TIMESTAMP() as the partition boundary."
    ],
    antiPatterns: [
      "Bare `INSERT INTO` scripts that append on every scheduler retry.",
      "Append-only Parquet writes with random UUID filenames.",
      "Using the wall clock instead of the logical run date to pick the partition."
    ],
    triggerPhrases: [
      "retry",
      "retries",
      "rerun",
      "re-run",
      "duplicates",
      "duplicate rows",
      "pipeline",
      "etl",
      "elt",
      "job",
      "scheduler",
      "airflow",
      "dagster",
      "cron",
      "insert into",
      "append",
      "load data",
      "ingest",
      "incremental"
    ],
    companionTerms: [
      "backfill",
      "late-arriving-data"
    ],
    relatedTerms: ["incremental-materialization", "change-data-capture", "spot-preemption-checkpointing"],
    promptRule: "Make every write idempotent: replace an explicit logical partition or MERGE on a stable key.",
    promptAvoid: "bare INSERT/append writes that duplicate data on retry.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "A scheduler retries the same daily load three times; only partition replace or MERGE keeps the target at 1,200 rows.",
      nodes: [
        {
          id: "sched",
          label: "scheduler retry",
          layer: "Orchestration"
        },
        {
          id: "job",
          label: "load_orders",
          layer: "Compute",
          defaultLatencyMs: 42000
        },
        {
          id: "tgt",
          label: "fct_orders/2026-12-01",
          layer: "Storage"
        },
        {
          id: "bi",
          label: "daily_revenue",
          layer: "Serving"
        }
      ],
      edges: [
        {
          from: "sched",
          to: "job"
        },
        {
          from: "job",
          to: "tgt"
        },
        {
          from: "tgt",
          to: "bi"
        }
      ],
      scenarios: [
        {
          id: "append",
          label: "INSERT INTO on retry",
          nodeStates: {
            sched: "replaying",
            job: "healthy",
            tgt: "failed",
            bi: "degraded"
          },
          summaryMetric: {
            label: "Rows in partition",
            value: "3,600 (expected 1,200)"
          },
          explanation: "Each of the 3 attempts appends the same 1,200 rows, so daily revenue triples."
        },
        {
          id: "replace",
          label: "DELETE + INSERT partition",
          nodeStates: {
            sched: "replaying",
            job: "healthy",
            tgt: "healthy",
            bi: "healthy"
          },
          summaryMetric: {
            label: "Rows in partition",
            value: "1,200"
          },
          explanation: "Every attempt atomically replaces the logical-date partition: one run or three, the result is identical."
        },
        {
          id: "merge",
          label: "MERGE on order_id",
          nodeStates: {
            sched: "replaying",
            job: "healthy",
            tgt: "healthy",
            bi: "healthy"
          },
          summaryMetric: {
            label: "Rows in partition",
            value: "1,200"
          },
          explanation: "Upserting on a stable unique key turns duplicate deliveries into no-op updates."
        }
      ]
    }
  },
  {
    slug: "backfill",
    term: "Backfill",
    aka: [
      "historical reprocessing",
      "reload history",
      "catch-up run",
      "replay",
      "catchup-run",
      "partition-backfill"
    ],
    domain: "data-engineering",
    short: "Reprocess historical partitions after a fix — parameterized by logical date, with capped concurrency.",
    definition: "A backfill reprocesses historical time partitions after fixing a bug, adding a column, or changing business logic so past data matches the new rules. A safe backfill is parameterized by date range, idempotent per partition and throttled so it never starves live jobs.",
    voiceLineage: {
      primaryVoice: "Joe Reis · Data Lifecycle",
      voiceId: "joe-reis",
      traditionNote: "Rooted in the lifecycle practice of parameterizing jobs by logical date so history can be replayed after any logic change."
    },
    typicalValues: [
      "Parameterize by `logical_date` (`start_date`, `end_date`), never `NOW()`",
      "Cap concurrency at 2–4 parallel chunks",
      "Cascade refresh to downstream models in DAG order"
    ],
    implementationNotes: [
      "Every task takes the logical date range as input so any window can be replayed.",
      "Cap concurrency so the backfill does not starve live SLA jobs.",
      "Rebuild each downstream model for the dates its inputs affect. Rolling and cumulative calculations can extend the range."
    ],
    antiPatterns: [
      "Hardcoding `WHERE event_date = CURRENT_DATE - 1`, making historical backfills impossible without editing code.",
      "Launching a 365-partition backfill with unbounded concurrency during business hours.",
      "Backfilling one model and forgetting the downstream dependents."
    ],
    triggerPhrases: [
      "backfill",
      "reprocess",
      "historical data",
      "rerun history",
      "fix past data",
      "restate",
      "reload",
      "logic change",
      "new column",
      "current_date",
      "yesterday",
      "catch up"
    ],
    companionTerms: [
      "idempotency",
      "partition-pruning"
    ],
    relatedTerms: ["incremental-materialization", "freshness-sla", "asset-based-orchestration"],
    promptRule: "Parameterize every pipeline by logical date range and cap backfill concurrency; cascade downstream rebuilds.",
    promptAvoid: "hardcoded CURRENT_DATE - 1 filters that make history unreplayable.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "Replaying historical partitions safely requires idempotent partition overwrites so downstream marts never double-count.",
      nodes: [
        {
          id: "raw",
          label: "raw_events",
          layer: "Source"
        },
        {
          id: "stg",
          label: "stg_events",
          layer: "Staging"
        },
        {
          id: "fct",
          label: "fct_orders",
          layer: "Mart"
        },
        {
          id: "bi",
          label: "exec_metrics",
          layer: "Serving"
        }
      ],
      edges: [
        {
          from: "raw",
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
          id: "append-bug",
          label: "Append Backfill (Duplicates)",
          nodeStates: {
            raw: "healthy",
            stg: "replaying",
            fct: "failed",
            bi: "degraded"
          },
          summaryMetric: {
            label: "Duplicate Rows",
            value: "+14,200"
          },
          explanation: "Re-running without partition replace appends duplicate rows into fct_orders."
        },
        {
          id: "partition-replace",
          label: "Idempotent Partition Replace",
          nodeStates: {
            raw: "healthy",
            stg: "replaying",
            fct: "healthy",
            bi: "healthy"
          },
          summaryMetric: {
            label: "Duplicate Rows",
            value: "0"
          },
          explanation: "Atomic delete+insert on the target date window yields identical totals on replay."
        }
      ]
    }
  },
  {
    slug: "change-data-capture",
    term: "Change Data Capture (CDC)",
    aka: [
      "CDC",
      "log-based replication",
      "WAL streaming",
      "binlog-replication",
      "Debezium",
      "log-based-cdc"
    ],
    domain: "data-engineering",
    short: "Stream inserts, updates and deletes from the database log instead of polling updated_at.",
    definition: "CDC streams every INSERT, UPDATE, and DELETE directly from a database's transaction log (WAL/binlog) instead of polling tables with heavy SELECT queries, capturing hard deletes in near real time. Each change carries its operation type and log position, so consumers can apply updates and deletes in order and resume exactly where they stopped.",
    voiceLineage: {
      primaryVoice: "Martin Kleppmann · Event Logs",
      voiceId: "martin-kleppmann",
      traditionNote: "Comes from the distributed-systems view of the database log as the source of truth that downstream systems replay in order."
    },
    typicalValues: [
      "Preserve `_cdc_op` (c/u/d), `_cdc_lsn`, `_cdc_ts_ms`",
      "Deduplicate by latest LSN in staging",
      "Soft-delete downstream: `is_deleted = true`"
    ],
    implementationNotes: [
      "Land raw change events with operation, log sequence number and source timestamp.",
      "Deduplicate to the latest LSN per primary key in the staging layer.",
      "Propagate deletes as soft-delete flags rather than dropping rows silently."
    ],
    antiPatterns: [
      "Recommending `WHERE updated_at > last_run` polling for tables with hard deletes.",
      "Dropping the operation type, so deletes and updates become indistinguishable.",
      "Assuming connector log retention is infinite, so a long outage silently forces a full re-snapshot."
    ],
    triggerPhrases: [
      "replicate",
      "replication",
      "sync database",
      "sync postgres",
      "postgres",
      "mysql",
      "deletes",
      "hard delete",
      "real time",
      "real-time",
      "near real time",
      "streaming",
      "updated_at",
      "polling",
      "production database"
    ],
    companionTerms: [
      "idempotency",
      "scd-type-2"
    ],
    relatedTerms: ["late-arriving-data", "data-contract", "soft-delete-tombstone-modeling"],
    promptRule: "Replicate OLTP tables with log-based CDC, keep op/LSN/ts metadata, dedupe by latest LSN and soft-delete.",
    promptAvoid: "updated_at polling on tables that hard-delete.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "Order 1001 is hard-deleted upstream: polling never sees the delete, log-based CDC replays it, and a stalled connector shows why log retention matters.",
      nodes: [
        {
          id: "db",
          label: "orders (OLTP)",
          layer: "Source"
        },
        {
          id: "wal",
          label: "WAL / binlog",
          layer: "Log"
        },
        {
          id: "conn",
          label: "CDC connector",
          layer: "Ingestion"
        },
        {
          id: "raw",
          label: "raw_orders_cdc",
          layer: "Landing"
        },
        {
          id: "cur",
          label: "orders_current",
          layer: "Mart"
        }
      ],
      edges: [
        {
          from: "db",
          to: "wal"
        },
        {
          from: "wal",
          to: "conn"
        },
        {
          from: "conn",
          to: "raw"
        },
        {
          from: "raw",
          to: "cur"
        }
      ],
      scenarios: [
        {
          id: "polling",
          label: "Poll updated_at > last_run",
          nodeStates: {
            db: "healthy",
            wal: "skipped",
            conn: "degraded",
            raw: "degraded",
            cur: "failed"
          },
          summaryMetric: {
            label: "Ghost rows (deleted upstream)",
            value: "1"
          },
          explanation: "A hard-deleted row has no updated_at to poll, so order 1001 lives on in orders_current forever."
        },
        {
          id: "log",
          label: "Log-based CDC (op c/u/d)",
          nodeStates: {
            db: "healthy",
            wal: "healthy",
            conn: "healthy",
            raw: "healthy",
            cur: "healthy"
          },
          summaryMetric: {
            label: "Ghost rows (deleted upstream)",
            value: "0"
          },
          explanation: "The DELETE is read from the log with op = 'd' and applied downstream, so current state matches the source."
        },
        {
          id: "stalled",
          label: "Connector paused 6 h",
          nodeStates: {
            db: "healthy",
            wal: "healthy",
            conn: "failed",
            raw: "degraded",
            cur: "degraded"
          },
          summaryMetric: {
            label: "Replication lag",
            value: "6 h"
          },
          explanation: "The connector resumes from its saved log position only if the log still retains those 6 hours; otherwise it must re-snapshot."
        }
      ]
    }
  },
  {
    slug: "freshness-sla",
    term: "Freshness SLA & Staleness",
    aka: [
      "freshness check",
      "staleness",
      "data SLA",
      "source freshness",
      "data latency SLO"
    ],
    domain: "data-engineering",
    short: "The maximum acceptable data age before alerting or blocking consumers — measured on event time.",
    definition: "A Freshness SLA defines the maximum acceptable age of data in a table before it is considered stale and triggers an alert or blocks downstream consumers. It is measured from the newest loaded record, not from job success, so a connector that runs green while loading nothing still trips it.",
    voiceLineage: {
      primaryVoice: "Joe Reis · DataOps Undercurrent",
      voiceId: "joe-reis",
      traditionNote: "Draws on the DataOps undercurrent, which treats data age as an observable service level rather than an assumption."
    },
    typicalValues: [
      "Tier-1 operational: 15–60 min",
      "Daily executive: loaded by 07:00 local",
      "warn_after / error_after thresholds, e.g. 2h / 6h"
    ],
    implementationNotes: [
      "Measure freshness on the event timestamp (MAX(loaded_at) AND MAX(event_at)), not on job success.",
      "Add a circuit breaker so stale tables block downstream publishes and agent answers.",
      "Alert on zero-row loads; an empty run can succeed with stale data."
    ],
    antiPatterns: [
      "Only monitoring job exit codes, missing stalls where a connector runs green while ingesting 0 rows.",
      "Letting an AI agent answer from a stale table without surfacing its age.",
      "Setting one global freshness threshold instead of per-table SLAs that match each source cadence."
    ],
    triggerPhrases: [
      "fresh",
      "freshness",
      "stale",
      "up to date",
      "up-to-date",
      "latency",
      "sla",
      "alert",
      "alerting",
      "monitoring",
      "pipeline failed",
      "data is late",
      "real time dashboard",
      "observability"
    ],
    companionTerms: [
      "data-contract",
      "late-arriving-data"
    ],
    relatedTerms: ["deterministic-guardrails", "backfill", "zero-etl-federated-query"],
    promptRule: "Define warn/error freshness SLAs on event timestamps and block stale data with a circuit breaker.",
    promptAvoid: "treating job success (exit code 0) as freshness.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "The connector reports success but has loaded 0 rows for 7 hours; only a freshness gate on MAX(loaded_at) stops the agent from answering with stale data.",
      nodes: [
        {
          id: "conn",
          label: "events_sync",
          layer: "Ingestion"
        },
        {
          id: "raw",
          label: "raw_events",
          layer: "Landing"
        },
        {
          id: "fct",
          label: "fct_sessions",
          layer: "Mart"
        },
        {
          id: "gate",
          label: "freshness check",
          layer: "Gate"
        },
        {
          id: "agent",
          label: "AI analyst",
          layer: "Serving"
        }
      ],
      edges: [
        {
          from: "conn",
          to: "raw"
        },
        {
          from: "raw",
          to: "fct"
        },
        {
          from: "fct",
          to: "gate"
        },
        {
          from: "gate",
          to: "agent"
        }
      ],
      scenarios: [
        {
          id: "silent",
          label: "Exit-code monitoring only",
          nodeStates: {
            conn: "degraded",
            raw: "degraded",
            fct: "degraded",
            gate: "skipped",
            agent: "failed"
          },
          summaryMetric: {
            label: "Data age at answer time",
            value: "7 h (SLA 2 h)"
          },
          explanation: "Every job is green, so the agent answers from 7-hour-old data and never says so."
        },
        {
          id: "gated",
          label: "warn_after 1 h · error_after 2 h",
          nodeStates: {
            conn: "degraded",
            raw: "degraded",
            fct: "degraded",
            gate: "failed",
            agent: "skipped"
          },
          summaryMetric: {
            label: "Data age at answer time",
            value: "7 h → blocked"
          },
          explanation: "MAX(loaded_at) is past error_after, so the gate blocks the answer and pages the owning team."
        },
        {
          id: "fresh",
          label: "Healthy sync",
          nodeStates: {
            conn: "healthy",
            raw: "healthy",
            fct: "healthy",
            gate: "healthy",
            agent: "healthy"
          },
          summaryMetric: {
            label: "Data age at answer time",
            value: "20 min"
          },
          explanation: "Data is inside its SLA, and the agent cites the as-of timestamp with its answer."
        }
      ]
    }
  },
  {
    slug: "partition-pruning",
    term: "Partition Pruning",
    aka: [
      "partition elimination",
      "predicate pushdown",
      "block pruning",
      "micro-partition pruning"
    ],
    domain: "data-engineering",
    short: "Filter directly on the partition column so the engine skips whole partitions — never wrap it in a function.",
    definition: "Partition pruning lets a query engine skip reading entire storage partitions (e.g., old dates) when a WHERE clause filters directly on the partition column, cutting scan cost and runtime by 10–100×. Pruning only works when the filter is sargable: a bare comparison on the partition or cluster column that the planner can match against file metadata.",
    voiceLineage: {
      primaryVoice: "Joe Reis · Storage & Serving",
      voiceId: "joe-reis",
      traditionNote: "Belongs to the storage and serving stage of the lifecycle, where physical layout decides how much data every query must read."
    },
    typicalValues: [
      "Filter: `WHERE event_date >= '2026-11-01'` (bare column)",
      "Partitions ≥100 MB–1 GB each",
      "Transform the literal, not the column"
    ],
    implementationNotes: [
      "Never wrap the partition column in CAST, DATE_TRUNC, or CONVERT_TIMEZONE inside WHERE.",
      "Transform the literal bound instead (compute the date range in the literal).",
      "Partition by day/month only when partitions are large enough to avoid tiny-file overhead."
    ],
    antiPatterns: [
      "Filtering with `DATE(event_ts) = '2026-12-01'`, disabling pruning.",
      "Using `TO_CHAR(event_date, 'YYYY-MM') = '2026-12'` on BigQuery/Snowflake/Iceberg.",
      "Partitioning a small table by day, producing thousands of tiny files that cost more to list than to scan."
    ],
    triggerPhrases: [
      "slow query",
      "query is slow",
      "expensive query",
      "cost",
      "bigquery cost",
      "snowflake credits",
      "scan",
      "partition",
      "partitioned",
      "date filter",
      "optimize",
      "performance",
      "warehouse bill"
    ],
    companionTerms: [
      "incremental-materialization",
      "backfill"
    ],
    relatedTerms: ["late-arriving-data", "idempotency", "over-partitioning-cardinality"],
    promptRule: "Filter on the bare partition column and transform the literal bound so the engine can prune.",
    promptAvoid: "wrapping partition columns in DATE()/DATE_TRUNC()/TO_CHAR() in WHERE.",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "Filtering on the raw partition column lets the engine skip irrelevant micro-partitions; wrapping it in a function forces a full scan.",
      rowLabels: [
        "Jan",
        "Feb",
        "Mar"
      ],
      colLabels: [
        "W1",
        "W2",
        "W3",
        "W4"
      ],
      colorScale: "status",
      modes: [
        {
          id: "sargable",
          label: "WHERE event_date >= '2026-03-15'",
          cells: [
            [
              {
                value: 0,
                display: "Skip",
                detail: "Pruned via min/max metadata",
                state: "pruned"
              },
              {
                value: 0,
                display: "Skip",
                detail: "Pruned",
                state: "pruned"
              },
              {
                value: 0,
                display: "Skip",
                detail: "Pruned",
                state: "pruned"
              },
              {
                value: 0,
                display: "Skip",
                detail: "Pruned",
                state: "pruned"
              }
            ],
            [
              {
                value: 0,
                display: "Skip",
                detail: "Pruned",
                state: "pruned"
              },
              {
                value: 0,
                display: "Skip",
                detail: "Pruned",
                state: "pruned"
              },
              {
                value: 0,
                display: "Skip",
                detail: "Pruned",
                state: "pruned"
              },
              {
                value: 0,
                display: "Skip",
                detail: "Pruned",
                state: "pruned"
              }
            ],
            [
              {
                value: 0,
                display: "Skip",
                detail: "Pruned",
                state: "pruned"
              },
              {
                value: 0,
                display: "Skip",
                detail: "Pruned",
                state: "pruned"
              },
              {
                value: 1,
                display: "Scan",
                detail: "Matched range",
                state: "active"
              },
              {
                value: 1,
                display: "Scan",
                detail: "Matched range",
                state: "active"
              }
            ]
          ],
          summaryReadout: {
            label: "Partitions Scanned",
            value: "2 / 12 (83% pruned)"
          }
        },
        {
          id: "wrapped",
          label: "WHERE DATE_TRUNC('day', event_date) >= ...",
          cells: [
            [
              {
                value: 1,
                display: "Scan",
                detail: "Function disables pruning",
                state: "warn"
              },
              {
                value: 1,
                display: "Scan",
                detail: "Full scan",
                state: "warn"
              },
              {
                value: 1,
                display: "Scan",
                detail: "Full scan",
                state: "warn"
              },
              {
                value: 1,
                display: "Scan",
                detail: "Full scan",
                state: "warn"
              }
            ],
            [
              {
                value: 1,
                display: "Scan",
                detail: "Full scan",
                state: "warn"
              },
              {
                value: 1,
                display: "Scan",
                detail: "Full scan",
                state: "warn"
              },
              {
                value: 1,
                display: "Scan",
                detail: "Full scan",
                state: "warn"
              },
              {
                value: 1,
                display: "Scan",
                detail: "Full scan",
                state: "warn"
              }
            ],
            [
              {
                value: 1,
                display: "Scan",
                detail: "Full scan",
                state: "warn"
              },
              {
                value: 1,
                display: "Scan",
                detail: "Full scan",
                state: "warn"
              },
              {
                value: 1,
                display: "Scan",
                detail: "Full scan",
                state: "warn"
              },
              {
                value: 1,
                display: "Scan",
                detail: "Full scan",
                state: "warn"
              }
            ]
          ],
          summaryReadout: {
            label: "Partitions Scanned",
            value: "12 / 12 (0% pruned)"
          }
        }
      ]
    }
  },
  {
    slug: "late-arriving-data",
    term: "Late-Arriving Data",
    aka: [
      "late events",
      "out-of-order events",
      "watermark",
      "event time vs ingestion time",
      "arrival lag"
    ],
    domain: "data-engineering",
    short: "Events that land hours or days after they happened — size your lookback to measured p99 lag.",
    definition: "Late-arriving data consists of events whose real-world event_time is hours or days earlier than their ingestion_time (e.g., mobile offline syncs or delayed payment webhooks). Pipelines must track both timestamps and reprocess a lookback window sized to the observed arrival lag, or late events are silently dropped.",
    voiceLineage: {
      primaryVoice: "Martin Kleppmann · Stream Processing",
      voiceId: "martin-kleppmann",
      traditionNote: "Rooted in stream processing, which separates event time from processing time and expects stragglers to arrive after their window closes."
    },
    typicalValues: [
      "Lookback ≥ p99 arrival lag",
      "Web/mobile: 24–72 hours",
      "Billing/settlements: 7–14 days"
    ],
    implementationNotes: [
      "Track both event_at and ingested_at on every event.",
      "Measure p95/p99 arrival lag empirically, then set the incremental lookback ≥ p99.",
      "Reprocess the lookback window idempotently on every run."
    ],
    antiPatterns: [
      "Filtering incremental runs on `event_at >= CURRENT_DATE - 1`, permanently dropping events that arrive 36 hours late.",
      "Using ingestion time as event time in reports.",
      "Choosing a lookback window by guesswork instead of measuring the p99 gap between event_time and ingestion_time."
    ],
    triggerPhrases: [
      "late",
      "late arriving",
      "late-arriving",
      "delayed events",
      "webhook",
      "webhooks",
      "mobile events",
      "offline",
      "incremental",
      "event time",
      "out of order",
      "watermark",
      "events",
      "tracking data",
      "payments"
    ],
    companionTerms: [
      "incremental-materialization",
      "idempotency"
    ],
    relatedTerms: ["change-data-capture", "freshness-sla", "vintage-data-point-in-time-ts"],
    promptRule: "Track event_at and ingested_at; set the incremental lookback ≥ measured p99 arrival lag.",
    promptAvoid: "event_at >= CURRENT_DATE - 1 filters that drop late events forever.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "Mobile events sync up to 4 days late; a yesterday-only filter loses 16% of them, while a lookback sized to the p99 lag captures 99.6%.",
      nodes: [
        {
          id: "app",
          label: "mobile app (offline)",
          layer: "Source"
        },
        {
          id: "ingest",
          label: "raw_events",
          layer: "Landing"
        },
        {
          id: "inc",
          label: "fct_events (incremental)",
          layer: "Transform"
        },
        {
          id: "rpt",
          label: "daily_engagement",
          layer: "Serving"
        }
      ],
      edges: [
        {
          from: "app",
          to: "ingest"
        },
        {
          from: "ingest",
          to: "inc"
        },
        {
          from: "inc",
          to: "rpt"
        }
      ],
      scenarios: [
        {
          id: "yesterday",
          label: "event_at >= CURRENT_DATE - 1",
          nodeStates: {
            app: "healthy",
            ingest: "healthy",
            inc: "degraded",
            rpt: "degraded"
          },
          summaryMetric: {
            label: "Events captured",
            value: "84%"
          },
          explanation: "Events that sync 36 hours late fall outside yesterday's window and are never processed."
        },
        {
          id: "lookback",
          label: "4-day lookback on ingested_at",
          nodeStates: {
            app: "healthy",
            ingest: "healthy",
            inc: "replaying",
            rpt: "healthy"
          },
          summaryMetric: {
            label: "Events captured",
            value: "99.6%"
          },
          explanation: "Each run reprocesses the last 4 days of arrivals, a window at least as long as the measured p99 lag."
        }
      ]
    }
  },
  {
    slug: "data-engineering-lifecycle",
    term: "Data Engineering Lifecycle",
    aka: ["DE lifecycle", "generation to serving", "data lifecycle stages", "ingest-store-transform-serve"],
    domain: "data-engineering",
    short: "The five stages data moves through (generation, ingestion, storage, transformation, serving), designed as one system.",
    definition: "The data engineering lifecycle frames every pipeline as five connected stages: generation in source systems, ingestion, storage, transformation and serving to analytics, ML or operational consumers. Decisions at one stage constrain the others, so freshness, schema and cost requirements are traced backward from what serving needs. Treating the stages as one system keeps teams from optimizing a single tool while the end-to-end data product stays stale or broken.",
    voiceLineage: {
      primaryVoice: "Joe Reis · Fundamentals of DE",
      voiceId: "joe-reis",
      traditionNote: "Comes from the fundamentals-of-data-engineering school that moved the discipline away from tool lists toward a stable stage model, where every technology choice is judged by which lifecycle stage it serves."
    },
    typicalValues: [
      "Write the serving requirement first (freshness, grain, consumer) and derive ingestion cadence from it",
      "One named owner and one freshness target for every stage of a production pipeline",
      "Source-system changes reach ingestion owners before deploy, through a data contract or change review"
    ],
    implementationNotes: [
      "Draw the pipeline as generation → ingestion → storage → transformation → serving and name the owner, SLA and failure signal for each stage.",
      "Derive the ingestion schedule from the serving SLA: an hourly dashboard cannot sit on a nightly extract.",
      "Put schema-change detection at the ingestion boundary (contract checks or CDC schema registry) so a source rename fails loudly instead of silently stalling every later stage.",
      "Keep raw landed data in storage so transformation can be rebuilt without re-extracting from production sources."
    ],
    antiPatterns: [
      "Designing the transformation layer first and discovering the serving freshness need after launch.",
      "Pointing dashboards straight at the production OLTP database because ingestion was never designed.",
      "Choosing a tool per stage in isolation, leaving no one accountable for end-to-end freshness.",
      "Treating source-system schema as stable and never monitoring it."
    ],
    triggerPhrases: [
      "design a data platform from scratch",
      "end to end pipeline architecture",
      "where does this pipeline break",
      "who owns which part of the pipeline",
      "plan our data stack",
      "stages of a data pipeline"
    ],
    companionTerms: ["de-undercurrents", "freshness-sla", "data-contract"],
    relatedTerms: ["batch-vs-streaming", "etl-vs-elt", "orchestration-dag-scheduling", "medallion-architecture", "change-data-capture"],
    promptRule: "Trace requirements backward from serving through transformation, storage and ingestion to generation, and name an owner and SLA per stage.",
    promptAvoid: "designing one stage or tool in isolation without the serving freshness and source-change paths.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "Switch scenarios to see how a source rename or an ignored serving SLA ripples through all five lifecycle stages.",
      nodes: [
        { id: "gen", label: "orders_db (Postgres)", layer: "Generation" },
        { id: "ingest", label: "extract → raw.orders", layer: "Ingestion" },
        { id: "store", label: "lake / warehouse raw zone", layer: "Storage" },
        { id: "xform", label: "fct_orders", layer: "Transformation" },
        { id: "serve", label: "ops revenue dashboard", layer: "Serving" }
      ],
      edges: [
        { from: "gen", to: "ingest" },
        { from: "ingest", to: "store" },
        { from: "store", to: "xform" },
        { from: "xform", to: "serve" }
      ],
      scenarios: [
        {
          id: "designed",
          label: "Designed end to end",
          nodeStates: { gen: "healthy", ingest: "healthy", store: "healthy", xform: "healthy", serve: "healthy" },
          summaryMetric: { label: "Dashboard freshness", value: "45 min (target 60 min)" },
          explanation: "The dashboard's 60-minute target set a 15-minute CDC ingestion cadence, and every stage has an owner and an alert."
        },
        {
          id: "source-rename",
          label: "Unannounced source rename",
          nodeStates: { gen: "healthy", ingest: "failed", store: "skipped", xform: "skipped", serve: "degraded" },
          summaryMetric: { label: "Stages affected", value: "4 of 5" },
          explanation: "An app deploy renamed amount to amount_cents; ingestion fails, storage and transformation receive nothing new, and serving shows yesterday's numbers."
        },
        {
          id: "serving-ignored",
          label: "Serving SLA never traced back",
          nodeStates: { gen: "healthy", ingest: "degraded", store: "healthy", xform: "healthy", serve: "degraded" },
          summaryMetric: { label: "Dashboard freshness", value: "up to 24 h (target 60 min)" },
          explanation: "Ingestion was built as a nightly extract before anyone asked serving what it needed, so every later stage is correct but a day old."
        }
      ]
    }
  },
  {
    slug: "de-undercurrents",
    term: "Data Engineering Undercurrents",
    aka: ["DE undercurrents", "cross-cutting concerns", "security, DataOps, orchestration", "data platform hygiene"],
    domain: "data-engineering",
    short: "Concerns that cut across every lifecycle stage: security, data management, DataOps, architecture, orchestration, code.",
    definition: "Undercurrents are the practices that run beneath every lifecycle stage rather than belonging to one: security, data management, DataOps, data architecture, orchestration and software engineering. They are not alternatives to choose between but investments whose depth should match the stakes of the data. Pipelines that skip them work in a demo and then fail on access reviews, silent quality regressions or unreproducible deploys.",
    voiceLineage: {
      primaryVoice: "Joe Reis · Fundamentals of DE",
      voiceId: "joe-reis",
      traditionNote: "Part of the fundamentals-of-data-engineering model, which treats security, data management, DataOps, architecture, orchestration and software engineering as cross-cutting disciplines rather than separate pipeline steps."
    },
    typicalValues: [
      "Least-privilege roles per pipeline and per consumer group, reviewed on a fixed cadence",
      "Every production model has tests in CI plus freshness and volume monitors",
      "All pipeline code, config and infrastructure in version control with reviewed deploys",
      "Scale governance depth to data sensitivity: a throwaway analysis does not need a catalog entry"
    ],
    implementationNotes: [
      "Audit a pipeline against each undercurrent and record the gap: who can read it, what tests guard it, how it is scheduled, how it is deployed.",
      "Run transformations through an orchestrator (Airflow, Dagster) with retries, alerts and lineage instead of cron on a laptop or VM.",
      "Gate merges with CI that runs unit and data tests (`dbt build --select state:modified+`).",
      "Apply column masking or row access policies to PII at the warehouse layer, not in each dashboard."
    ],
    antiPatterns: [
      "Hardcoding warehouse credentials in a script or notebook committed to the repo.",
      "Shipping a pipeline with no tests, alerts or lineage because it worked on the first run.",
      "Granting one shared admin role to every service and analyst.",
      "Building a full governance platform for a one-off prototype, delaying delivery for no risk reduction."
    ],
    triggerPhrases: [
      "productionize this pipeline",
      "make the data platform enterprise ready",
      "security review for our data stack",
      "pipeline works but nobody trusts it",
      "data platform best practices checklist",
      "harden our data pipelines"
    ],
    companionTerms: ["data-engineering-lifecycle", "orchestration-dag-scheduling", "data-contract"],
    relatedTerms: ["freshness-sla", "slim-ci-state-defer", "blue-green-wap-deploy", "unique-not-null-tests", "self-serve-analytics-guardrails"],
    promptRule: "Check security, data management, DataOps, architecture, orchestration and software engineering for every pipeline, sized to the data's sensitivity.",
    promptAvoid: "hardcoded credentials, untested deploys and cron-only scheduling in production pipelines.",
    demoConfig: {
      archetype: "architecture-tradeoff-dial",
      caption: "Switch workloads to see how much undercurrent investment each warrants; raising security flips the pick to a governed platform, while scripts win only once the other priorities drop.",
      axes: ["Security & Access Control", "Data Management (lineage, catalog)", "DataOps & Orchestration", "Speed to First Delivery", "Low Operational Overhead"],
      options: [
        {
          id: "scripts",
          label: "Scripts + cron",
          scores: [20, 15, 15, 95, 90],
          bestFor: "One-off analyses and prototypes with no sensitive data",
          avoidWhen: "Anyone downstream relies on the output on a schedule"
        },
        {
          id: "orchestrated",
          label: "Orchestrated + tested",
          scores: [60, 60, 85, 65, 60],
          bestFor: "Recurring business reporting with clear owners and SLAs",
          avoidWhen: "Regulated or cross-team PII needs audited access and lineage"
        },
        {
          id: "governed",
          label: "Governed platform",
          scores: [92, 90, 80, 25, 25],
          bestFor: "Sensitive data shared across many teams and tools",
          avoidWhen: "A small team needs a quick answer this week"
        }
      ],
      presets: [
        {
          id: "exec-reporting",
          label: "Daily executive revenue reporting",
          recommendedOptionId: "orchestrated",
          rationale: "Leads on DataOps and orchestration: retries, alerts and CI tests protect a number leaders read every morning without a heavy governance build."
        },
        {
          id: "shared-pii",
          label: "Customer PII shared across 6 teams",
          recommendedOptionId: "governed",
          rationale: "Security and data management dominate: masking policies, audited roles and lineage justify the slower start."
        },
        {
          id: "spike",
          label: "One-week exploratory analysis",
          recommendedOptionId: "scripts",
          rationale: "Speed and low overhead win when the output is disposable and touches no sensitive data."
        }
      ]
    }
  },
  {
    slug: "batch-vs-streaming",
    term: "Batch vs. Stream Processing",
    aka: ["batch or streaming", "micro-batch", "real-time vs batch", "bounded vs unbounded data"],
    domain: "data-engineering",
    short: "Process data in scheduled bounded chunks or continuously as events arrive; pick by freshness need, not hype.",
    definition: "Batch processing runs over a bounded dataset on a schedule, while stream processing handles an unbounded sequence of events continuously as they arrive. Micro-batching sits between them, running small incremental batches every few minutes. The right choice follows from how stale the consumer can tolerate data being, weighed against the operational cost of always-on state, watermarks and replays.",
    voiceLineage: {
      primaryVoice: "Joe Reis · Data Lifecycle",
      secondaryVoice: "Martin Kleppmann · Stream Processing",
      voiceId: "joe-reis",
      traditionNote: "Bridges the lifecycle view, which picks processing mode from the serving freshness requirement, with the distributed-systems view that treats a batch as a stream that happens to be bounded."
    },
    typicalValues: [
      "Daily or hourly batch covers most finance and executive reporting",
      "Micro-batch every 1–15 minutes commonly serves operational dashboards",
      "True streaming earns its cost when decisions must happen within seconds (fraud checks, inventory holds, alerting)"
    ],
    implementationNotes: [
      "Write the freshness requirement in minutes per consumer before choosing an engine.",
      "Start with incremental batch or micro-batch (`dbt` incremental, Spark Structured Streaming `trigger(processingTime='5 minutes')`) and move to continuous streaming only when the SLA demands it.",
      "If streaming, design event-time windows, watermarks, checkpointing and replay from day one.",
      "Keep one transformation definition for backfill and live paths where the engine allows, instead of two diverging codebases."
    ],
    antiPatterns: [
      "Building a Flink or Kafka Streams job for a report people read once a day.",
      "Running a batch job every minute with full-table scans instead of an incremental or streaming design.",
      "Maintaining separate batch and streaming code paths that compute the same metric differently.",
      "Streaming with processing-time windows, so restarts and lag shift events into the wrong window."
    ],
    triggerPhrases: [
      "do we need real time data",
      "should this be streaming",
      "make the dashboard real time",
      "kafka or nightly job",
      "how fresh does the data need to be",
      "switch pipeline to streaming"
    ],
    companionTerms: ["freshness-sla", "watermarking", "event-time-vs-processing-time"],
    relatedTerms: ["exactly-once-semantics", "backpressure", "change-data-capture", "incremental-materialization", "late-arriving-data"],
    promptRule: "Choose batch, micro-batch or streaming from each consumer's freshness requirement in minutes, and default to the simplest mode that meets it.",
    promptAvoid: "streaming for daily-read reports, or per-minute full-scan batch jobs posing as real time.",
    demoConfig: {
      archetype: "architecture-tradeoff-dial",
      caption: "Switch workloads to compare batch, micro-batch and streaming; raising freshness alone moves the pick to micro-batch, and streaming wins only once simplicity and replay matter less.",
      axes: ["Freshness", "Operational Simplicity", "Compute Efficiency", "Easy Backfill & Replay", "Late-Data Correctness"],
      options: [
        {
          id: "batch",
          label: "Scheduled batch (daily / hourly)",
          scores: [15, 90, 85, 90, 85],
          bestFor: "Finance close, executive reporting, ML training sets",
          avoidWhen: "A decision must happen within minutes of the event"
        },
        {
          id: "micro",
          label: "Micro-batch (1–15 min)",
          scores: [65, 70, 70, 75, 75],
          bestFor: "Operational dashboards and near-real-time syncs",
          avoidWhen: "Sub-second reactions are required"
        },
        {
          id: "stream",
          label: "Continuous streaming",
          scores: [95, 35, 50, 45, 60],
          bestFor: "Fraud scoring, inventory holds, real-time alerting",
          avoidWhen: "Nobody acts on the data faster than hourly"
        }
      ],
      presets: [
        {
          id: "finance-close",
          label: "Month-end finance close",
          recommendedOptionId: "batch",
          rationale: "Correctness, replay and simplicity dominate; a few hours of latency costs nothing."
        },
        {
          id: "ops-dashboard",
          label: "Store ops dashboard (15-min target)",
          recommendedOptionId: "micro",
          rationale: "Minutes of freshness without running a stateful stream processor around the clock."
        },
        {
          id: "fraud",
          label: "Card fraud check at checkout",
          recommendedOptionId: "stream",
          rationale: "Freshness is the only axis that matters when the decision must land before the payment completes."
        }
      ]
    }
  },
  {
    slug: "write-ahead-log",
    term: "Write-Ahead Log (WAL)",
    aka: ["WAL", "redo log", "transaction log", "binlog", "commit log"],
    domain: "data-engineering",
    short: "Databases append every change to a durable log before touching data files, enabling crash recovery, replicas and CDC.",
    definition: "A write-ahead log records every change in an append-only, flushed log before the change is applied to the table's data pages. After a crash the database replays the log from the last checkpoint, so acknowledged commits survive even though in-memory pages were lost. The same log feeds physical replicas and log-based change data capture, which makes its retention settings a pipeline concern, not just a DBA one.",
    voiceLineage: {
      primaryVoice: "Martin Kleppmann · Distributed Systems",
      voiceId: "martin-kleppmann",
      traditionNote: "Rooted in the distributed-data-systems idea that the ordered log is the source of truth and tables, replicas and downstream streams are all derived views of it."
    },
    typicalValues: [
      "Postgres logical CDC requires `wal_level = logical` plus a replication slot per consumer",
      "`synchronous_commit = off` can lose up to roughly 3 × `wal_writer_delay` of acknowledged commits on crash (about 600 ms at the default)",
      "Cap slot retention with `max_slot_wal_keep_size` (Postgres 13+) so a stalled consumer cannot fill the disk"
    ],
    implementationNotes: [
      "Monitor replication slot lag (`pg_replication_slots`, `pg_current_wal_lsn()`) and alert before retained WAL threatens disk.",
      "Drop replication slots for retired CDC connectors; an inactive slot pins WAL forever.",
      "Leave `fsync` on in production; turning it off risks corruption, not just lost commits.",
      "Read changes from the log (Debezium, native logical replication) instead of polling tables, so deletes and intermediate updates are captured."
    ],
    antiPatterns: [
      "Disabling `fsync` or synchronous commit to speed up a bulk load and forgetting to restore it.",
      "Creating a CDC replication slot for a test connector and abandoning it.",
      "Assuming every change is visible by polling `updated_at`, missing deletes and rapid successive updates the WAL would have captured.",
      "Sizing database disk without accounting for WAL retained by lagging consumers."
    ],
    triggerPhrases: [
      "postgres disk filling up with wal",
      "replication slot growing",
      "crash recovery lost data",
      "debezium slot lag",
      "how does the database survive a crash",
      "binlog retention for cdc"
    ],
    companionTerms: ["change-data-capture", "append-only-event-log", "cdc-log-vs-query-polling"],
    relatedTerms: ["outbox-pattern", "read-after-write-consistency", "time-travel-snapshots", "exactly-once-semantics"],
    promptRule: "Treat the WAL as the durable source of change: keep it flushed on commit, monitor replication slot lag and drop unused slots.",
    promptAvoid: "fsync or synchronous_commit disabled in production, and abandoned replication slots.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "Commits land in the WAL before data pages; flip scenarios to see crash recovery, async-commit loss and an abandoned CDC slot.",
      nodes: [
        { id: "txn", label: "COMMIT order 1042", layer: "Client" },
        { id: "wal", label: "WAL segment (fsync)", layer: "Log" },
        { id: "pages", label: "dirty pages in memory", layer: "Buffer" },
        { id: "data", label: "table data files", layer: "Storage" },
        { id: "cdc", label: "replica + CDC slot", layer: "Downstream" }
      ],
      edges: [
        { from: "txn", to: "wal" },
        { from: "txn", to: "pages" },
        { from: "pages", to: "data" },
        { from: "wal", to: "data" },
        { from: "wal", to: "cdc" }
      ],
      scenarios: [
        {
          id: "normal",
          label: "Normal commit",
          nodeStates: { txn: "healthy", wal: "healthy", pages: "healthy", data: "healthy", cdc: "healthy" },
          summaryMetric: { label: "Acked commits at risk", value: "0" },
          explanation: "The commit is acknowledged only after its WAL record is flushed; dirty pages reach data files later at checkpoint."
        },
        {
          id: "crash",
          label: "Crash before checkpoint",
          nodeStates: { txn: "healthy", wal: "healthy", pages: "failed", data: "replaying", cdc: "healthy" },
          summaryMetric: { label: "Acked commits lost", value: "0 (redo from WAL)" },
          explanation: "Memory pages vanish in the crash, but recovery replays the WAL from the last checkpoint, so every acknowledged commit is restored."
        },
        {
          id: "async",
          label: "synchronous_commit = off",
          nodeStates: { txn: "degraded", wal: "degraded", pages: "failed", data: "replaying", cdc: "healthy" },
          summaryMetric: { label: "Acked commits lost", value: "those in the last ~600 ms" },
          explanation: "The client was told commit succeeded before the WAL tail was flushed; the crash discards that unflushed tail, though the database stays consistent."
        },
        {
          id: "stale-slot",
          label: "Abandoned CDC slot",
          nodeStates: { txn: "healthy", wal: "degraded", pages: "healthy", data: "healthy", cdc: "failed" },
          summaryMetric: { label: "Retained WAL", value: "180 GB and growing" },
          explanation: "A retired connector's replication slot still pins every WAL segment since it stopped, so the disk fills until the slot is dropped or capped."
        }
      ]
    }
  },
  {
    slug: "exactly-once-semantics",
    term: "At-Least-Once vs. Exactly-Once Semantics",
    aka: ["delivery guarantees", "exactly-once processing", "at-least-once delivery", "effectively once", "EOS"],
    domain: "data-engineering",
    short: "Whether a stream job can lose, duplicate or exactly preserve each event across crashes and retries.",
    definition: "Delivery semantics describe what happens to in-flight events when a consumer crashes: at-most-once may lose them, at-least-once may process them twice, and exactly-once makes each event affect the output once. In practice exactly-once is an end-to-end property built from replayable sources plus either idempotent writes keyed on a stable event id or a transaction that commits output and consumer offsets together. A broker setting alone cannot deliver it if the sink appends blindly.",
    voiceLineage: {
      primaryVoice: "Martin Kleppmann · Stream Processing",
      voiceId: "martin-kleppmann",
      traditionNote: "Grounded in the stream-processing argument that exactly-once is really effectively-once, achieved by making the effect of a replay idempotent or atomic rather than by preventing redelivery."
    },
    typicalValues: [
      "Default to at-least-once delivery plus an idempotent sink keyed on a stable event id",
      "Kafka producers: `enable.idempotence=true`; consumers of transactional topics: `isolation.level=read_committed`",
      "Kafka Streams `processing.guarantee=exactly_once_v2` covers Kafka-to-Kafka only, not external database sinks"
    ],
    implementationNotes: [
      "Commit consumer offsets only after the output write succeeds (write, then commit) to rule out silent loss.",
      "Make the sink idempotent: `MERGE INTO fct_payments t USING batch s ON t.payment_id = s.payment_id` instead of `INSERT`.",
      "Where the engine supports it, commit output and offsets atomically (Flink checkpointed two-phase-commit sinks, Kafka transactions, or a foreachBatch write keyed by batch id).",
      "Test by killing the consumer mid-batch and asserting row counts and sums match the source exactly."
    ],
    antiPatterns: [
      "Auto-committing offsets before the write, silently losing a batch on crash.",
      "Claiming exactly-once because the broker supports it while the sink does plain `INSERT`s.",
      "Deduplicating on a generated UUID created at processing time, which differs on every replay.",
      "Never testing crash-and-restart, so duplicates surface first in a finance reconciliation."
    ],
    triggerPhrases: [
      "duplicate events after consumer restart",
      "kafka consumer lost messages",
      "exactly once kafka to warehouse",
      "stream job double counted payments",
      "offset commit before write",
      "guarantee no duplicates in streaming"
    ],
    companionTerms: ["idempotency", "upsert-merge-semantics", "outbox-pattern"],
    relatedTerms: ["dead-letter-queue", "write-ahead-log", "batch-vs-streaming", "append-only-event-log"],
    promptRule: "Make stream sinks effectively-once: commit offsets after writing and key every write on a stable event id via MERGE or a transactional commit.",
    promptAvoid: "pre-write offset commits and blind INSERT sinks presented as exactly-once.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "A consumer crashes mid-batch with 60 payments in flight; each guarantee decides whether the sink ends with 9,940, 10,060 or exactly 10,000 rows.",
      nodes: [
        { id: "topic", label: "payments topic", layer: "Source" },
        { id: "job", label: "stream consumer", layer: "Compute" },
        { id: "offsets", label: "committed offsets", layer: "State" },
        { id: "sink", label: "fct_payments", layer: "Sink" },
        { id: "report", label: "settlement report", layer: "Serving" }
      ],
      edges: [
        { from: "topic", to: "job" },
        { from: "job", to: "offsets" },
        { from: "job", to: "sink" },
        { from: "sink", to: "report" }
      ],
      scenarios: [
        {
          id: "at-most",
          label: "Commit offsets, then write",
          nodeStates: { topic: "healthy", job: "replaying", offsets: "degraded", sink: "degraded", report: "degraded" },
          summaryMetric: { label: "Rows in fct_payments", value: "9,940 / 10,000 (60 lost)" },
          explanation: "Offsets for the 60-payment batch were committed before the crash interrupted the write, so the restart resumes after them and they are never written."
        },
        {
          id: "at-least-insert",
          label: "Write, then commit (plain INSERT)",
          nodeStates: { topic: "healthy", job: "replaying", offsets: "healthy", sink: "failed", report: "degraded" },
          summaryMetric: { label: "Rows in fct_payments", value: "10,060 / 10,000 (60 duplicates)" },
          explanation: "The batch was written but the crash hit before the offset commit, so the restart replays those 60 payments and INSERT appends them again."
        },
        {
          id: "at-least-merge",
          label: "Write, then commit (MERGE on payment_id)",
          nodeStates: { topic: "healthy", job: "replaying", offsets: "healthy", sink: "healthy", report: "healthy" },
          summaryMetric: { label: "Rows in fct_payments", value: "10,000 / 10,000" },
          explanation: "The same 60 payments are redelivered, but MERGE on the stable payment_id turns them into no-op updates."
        },
        {
          id: "transactional",
          label: "Rows + offsets in one transaction",
          nodeStates: { topic: "healthy", job: "replaying", offsets: "healthy", sink: "healthy", report: "healthy" },
          summaryMetric: { label: "Rows in fct_payments", value: "10,000 / 10,000" },
          explanation: "Output rows and offsets commit atomically, so the crashed batch rolls back as a unit and is processed once on restart."
        }
      ]
    }
  },
  {
    slug: "watermarking",
    term: "Event-Time Watermarking",
    aka: ["watermark", "allowed lateness", "event-time progress", "bounded out-of-orderness"],
    domain: "data-engineering",
    short: "A stream's running estimate that no older events remain, which decides when windows close and what counts as late.",
    definition: "A watermark is the stream processor's assertion that events with an event time older than some point are no longer expected, which lets it close windows, emit results and drop state. Set it too tight and late events are dropped or diverted; set it too loose and every result waits longer and state grows. The delay should come from the measured lateness distribution, with an explicit path for stragglers beyond it.",
    voiceLineage: {
      primaryVoice: "Martin Kleppmann · Stream Processing",
      voiceId: "martin-kleppmann",
      traditionNote: "Comes from stream-processing work on event-time semantics, which accepts that completeness can never be proven in an unbounded stream and makes the latency versus completeness trade explicit."
    },
    typicalValues: [
      "Set the watermark delay near the measured p95–p99 of event lateness, not a round guess",
      "Spark Structured Streaming: `.withWatermark(\"event_time\", \"10 minutes\")` before a windowed aggregation",
      "Flink: `WatermarkStrategy.forBoundedOutOfOrderness(Duration.ofMinutes(5))` plus allowed lateness or a late-data side output"
    ],
    implementationNotes: [
      "Measure lateness as `processed_at - event_time` per source and chart its p50, p95 and p99 before picking a delay.",
      "Route events behind the watermark to a side output or late table instead of discarding them silently.",
      "Emit a metric for late-dropped events per window and alert when it exceeds the agreed completeness target.",
      "For heavy-tailed sources (offline mobile sync), pair a short streaming watermark with a periodic batch restatement."
    ],
    antiPatterns: [
      "Hardcoding a watermark of a few seconds on a source whose p99 lateness is many minutes.",
      "Windowing on processing time and calling the result event-time correct.",
      "Dropping late events with no counter, so completeness loss is invisible.",
      "Setting an enormous watermark to avoid drops, then running out of state memory."
    ],
    triggerPhrases: [
      "stream window results missing events",
      "how long to wait for late events",
      "flink drops late records",
      "spark streaming withWatermark value",
      "windowed counts lower than batch",
      "tune allowed lateness"
    ],
    companionTerms: ["event-time-vs-processing-time", "late-arriving-data"],
    relatedTerms: ["batch-vs-streaming", "backpressure", "exactly-once-semantics", "freshness-sla"],
    promptRule: "Set the watermark delay from the measured lateness distribution and send events behind it to a side output with a drop counter.",
    promptAvoid: "guessed watermark delays and silently discarded late events.",
    demoConfig: {
      archetype: "curve-slider-sim",
      caption: "Drag the watermark right to capture more late events at the cost of waiting longer; heavier-tailed lateness pushes the p99 delay off the chart.",
      xLabel: "Watermark delay (minutes)",
      yLabel: "Events inside the watermark (%)",
      xRange: [0, 60],
      yRange: [0, 100],
      formulaId: "lateness-cdf",
      sliders: [
        { id: "medianLag", label: "Median lateness", min: 0.5, max: 10, step: 0.5, defaultValue: 2, unit: "min" },
        { id: "spread", label: "Lateness spread (tail weight)", min: 0.3, max: 2, step: 0.1, defaultValue: 1 },
        { id: "watermark", label: "Watermark delay", min: 1, max: 60, step: 1, defaultValue: 5, unit: "min" }
      ],
      presets: [
        { label: "Server clickstream (tight)", values: { medianLag: 0.5, spread: 0.5, watermark: 2 } },
        { label: "Watermark at measured p99", values: { medianLag: 2, spread: 1, watermark: 21 } },
        { label: "Mobile offline sync (heavy tail)", values: { medianLag: 4, spread: 1.8, watermark: 10 } }
      ],
      readouts: [
        { id: "completeness", label: "Events inside watermark", unit: "%" },
        { id: "droppedPct", label: "Late (dropped or diverted)", unit: "%" },
        { id: "delayFor95", label: "Delay needed for 95%", unit: "min" },
        { id: "delayFor99", label: "Delay needed for 99%", unit: "min" }
      ]
    }
  },
  {
    slug: "event-time-vs-processing-time",
    term: "Event Time vs. Processing Time",
    aka: ["event_time vs processed_at", "occurrence time vs arrival time", "business time vs system time", "processing-time skew"],
    domain: "data-engineering",
    short: "When something happened versus when the pipeline saw it; grouping by the wrong one moves events between days.",
    definition: "Event time is when an action happened at the source; processing time is when the pipeline ingested or computed it. The two diverge because of network delays, offline devices, retries and backlogs, and the gap is largest exactly at period boundaries. Business metrics should be bucketed by event time, with processing time kept to drive incremental loads and to tell how complete a period is.",
    voiceLineage: {
      primaryVoice: "Martin Kleppmann · Stream Processing",
      voiceId: "martin-kleppmann",
      traditionNote: "Rooted in stream-processing theory that separates the clock of the world from the clock of the machine, since results bucketed by arrival change whenever the pipeline slows down or replays."
    },
    typicalValues: [
      "Store both `event_time` (from the source) and `processed_at` (set by the pipeline) on every event row",
      "Bucket reported metrics by event time; filter incremental loads by processing time",
      "Treat a period as provisional until processing time passes the period end plus the measured p99 lateness"
    ],
    implementationNotes: [
      "Capture the source-side timestamp at generation and never overwrite it during ingestion.",
      "Aggregate with `GROUP BY DATE(event_time)` and load incrementally with `WHERE processed_at > :last_run` so late rows still reach their true day.",
      "Normalize event times to UTC at ingestion and convert to the reporting time zone only in the serving layer.",
      "Restate recent closed periods on a schedule, or flag them provisional, until lateness is covered."
    ],
    antiPatterns: [
      "Using `CURRENT_TIMESTAMP()` at load time as the event's date in reports.",
      "Defaulting a missing client timestamp to ingestion time without flagging it.",
      "Freezing yesterday's number at 01:00 and never restating it when offline events arrive later.",
      "Mixing device-local and UTC timestamps in one event_time column."
    ],
    triggerPhrases: [
      "revenue moves to the next day",
      "numbers change after midnight",
      "orders counted on the wrong date",
      "processed_at or created_at for reporting",
      "daily totals shift after the fact",
      "which timestamp should i group by"
    ],
    companionTerms: ["late-arriving-data", "watermarking"],
    relatedTerms: ["incremental-lookback-window", "bi-temporal-modeling", "batch-vs-streaming", "freshness-sla"],
    promptRule: "Bucket metrics by source event_time, drive incremental loads by processed_at, and keep both columns on every row.",
    promptAvoid: "grouping business metrics by load or processing timestamps.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "Same five sales, three groupings: by processing date Nov 30 shows 40, by event date it shows the true 115, and a 01:00 cutoff still misses the offline sale.",
      leftTable: {
        name: "events",
        columns: ["event_id", "event_time", "processed_at", "amount"],
        rows: [
          ["E1", "2026-11-30 23:58", "2026-11-30 23:59", 40],
          ["E2", "2026-11-30 23:59", "2026-12-01 00:03", 25],
          ["E3", "2026-12-01 00:10", "2026-12-01 00:11", 30],
          ["E4", "2026-11-30 22:15", "2026-12-01 02:40", 50],
          ["E5", "2026-12-01 09:00", "2026-12-01 09:01", 20]
        ]
      },
      modes: [
        {
          id: "processing",
          label: "GROUP BY processing date (bug)",
          sqlSnippet: "SELECT DATE(processed_at) AS day, COUNT(*) AS n_events, SUM(amount) AS revenue FROM events GROUP BY 1 ORDER BY 1;",
          outputColumns: ["day", "n_events", "revenue"],
          outputRows: [
            ["2026-11-30", 1, 40],
            ["2026-12-01", 4, 125]
          ],
          status: "error",
          metricReadout: { label: "Nov 30 revenue", value: "40", delta: "−75 versus event time (−65%)" },
          highlightRows: [0, 1]
        },
        {
          id: "event",
          label: "GROUP BY event date (correct)",
          sqlSnippet: "SELECT DATE(event_time) AS day, COUNT(*) AS n_events, SUM(amount) AS revenue FROM events GROUP BY 1 ORDER BY 1;",
          outputColumns: ["day", "n_events", "revenue"],
          outputRows: [
            ["2026-11-30", 3, 115],
            ["2026-12-01", 2, 50]
          ],
          status: "ok",
          metricReadout: { label: "Nov 30 revenue", value: "115", delta: "Sales land on the day they happened" }
        },
        {
          id: "frozen",
          label: "Event date, report frozen at 01:00",
          sqlSnippet: "SELECT DATE(event_time) AS day, COUNT(*) AS n_events, SUM(amount) AS revenue FROM events WHERE processed_at < '2026-12-01 01:00' GROUP BY 1 ORDER BY 1;",
          outputColumns: ["day", "n_events", "revenue"],
          outputRows: [
            ["2026-11-30", 2, 65],
            ["2026-12-01", 1, 30]
          ],
          status: "warn",
          metricReadout: { label: "Nov 30 revenue", value: "65", delta: "−50: E4 synced at 02:40, after the freeze" },
          highlightRows: [0]
        }
      ]
    }
  },
  {
    slug: "dead-letter-queue",
    term: "Dead-Letter Queue (DLQ)",
    aka: ["DLQ", "poison message queue", "error topic", "quarantine queue"],
    domain: "data-engineering",
    short: "A side queue that holds records a consumer cannot process, so one bad message neither halts nor silently vanishes.",
    definition: "A dead-letter queue receives records that fail parsing, validation or delivery after bounded retries, together with the error and source position. It keeps a single poison message from blocking a partition while still accounting for every record, unlike skip-and-log handling that drops data silently. A DLQ is only useful with an alert on its depth and a tested replay path back into the main flow once the cause is fixed.",
    voiceLineage: {
      primaryVoice: "Joe Reis · Ingestion Reliability",
      voiceId: "joe-reis",
      traditionNote: "Belongs to the ingestion-reliability practice of the lifecycle model, which assumes malformed input is inevitable and designs for quarantine, visibility and replay instead of crash or silent loss."
    },
    typicalValues: [
      "Bounded retries with backoff (commonly 3–5 attempts) before routing to the DLQ",
      "Alert on any non-zero DLQ depth for financial data; on a rate threshold for high-volume telemetry",
      "Kafka Connect: `errors.tolerance=all`, `errors.deadletterqueue.topic.name`, `errors.deadletterqueue.context.headers.enable=true`"
    ],
    implementationNotes: [
      "Wrap parse and validate steps so failures are caught per record and written to the DLQ with error message, source topic, partition and offset.",
      "Distinguish retryable errors (timeouts, throttling) from poison records (bad schema); retry the first, dead-letter the second.",
      "Alert on DLQ depth and age, and track the DLQ rate as a data quality metric.",
      "Build a replay job that re-reads DLQ records through the fixed parser into the main sink, idempotently."
    ],
    antiPatterns: [
      "Letting one malformed record crash the consumer, which restarts on the same offset forever.",
      "`try/except: pass` that logs and skips bad records with no count or quarantine.",
      "A DLQ nobody monitors, discovered months later holding thousands of orders.",
      "Replaying DLQ records with plain inserts, duplicating rows already loaded."
    ],
    triggerPhrases: [
      "consumer stuck on bad message",
      "poison pill message kafka",
      "malformed records crash the pipeline",
      "where do failed records go",
      "silently dropping bad events",
      "kafka connect error handling"
    ],
    companionTerms: ["exactly-once-semantics", "data-contract", "idempotency"],
    relatedTerms: ["backpressure", "freshness-sla", "write-ahead-log", "model-contracts-enforced"],
    promptRule: "Route records that fail after bounded retries to a DLQ with error context, alert on its depth and replay them idempotently after the fix.",
    promptAvoid: "crash-looping on poison messages or silently skipping bad records.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "312 of 104,000 orders carry a new currency format the parser rejects; compare crash-looping, silent skipping, quarantine and replay.",
      nodes: [
        { id: "src", label: "orders topic", layer: "Source" },
        { id: "parse", label: "parse + validate", layer: "Consumer" },
        { id: "stg", label: "stg_orders", layer: "Warehouse" },
        { id: "dlq", label: "orders.dlq", layer: "Quarantine" },
        { id: "replay", label: "triage + replay job", layer: "Ops" }
      ],
      edges: [
        { from: "src", to: "parse" },
        { from: "parse", to: "stg" },
        { from: "parse", to: "dlq" },
        { from: "dlq", to: "replay" },
        { from: "replay", to: "stg" }
      ],
      scenarios: [
        {
          id: "crash",
          label: "No DLQ: crash on bad record",
          nodeStates: { src: "healthy", parse: "failed", stg: "degraded", dlq: "skipped", replay: "skipped" },
          summaryMetric: { label: "Orders loaded", value: "58,210 / 104,000 (halted)" },
          explanation: "The first malformed record at offset 58,211 throws on every restart, so the partition stops and everything behind it waits."
        },
        {
          id: "skip",
          label: "Skip and log",
          nodeStates: { src: "healthy", parse: "healthy", stg: "degraded", dlq: "skipped", replay: "skipped" },
          summaryMetric: { label: "Orders loaded", value: "103,688 / 104,000 (312 vanished)" },
          explanation: "The consumer keeps moving but 312 orders exist only as log lines, and revenue is quietly understated."
        },
        {
          id: "quarantine",
          label: "DLQ + depth alert",
          nodeStates: { src: "healthy", parse: "healthy", stg: "healthy", dlq: "degraded", replay: "skipped" },
          summaryMetric: { label: "Orders loaded", value: "103,688 + 312 quarantined" },
          explanation: "Good records flow on time while the 312 failures sit in the DLQ with error context, and the depth alert pages the owner."
        },
        {
          id: "replay",
          label: "Fix parser, replay DLQ",
          nodeStates: { src: "healthy", parse: "healthy", stg: "healthy", dlq: "healthy", replay: "replaying" },
          summaryMetric: { label: "Orders loaded", value: "104,000 / 104,000" },
          explanation: "After the parser learns the new format, the replay job merges the 312 quarantined orders on order_id and drains the DLQ."
        }
      ]
    }
  },
  {
    slug: "backpressure",
    term: "Stream Backpressure",
    aka: ["back-pressure", "consumer lag", "flow control", "slow consumer"],
    domain: "data-engineering",
    short: "A slow stage signals upstream to slow down, so overload becomes bounded lag instead of crashes or dropped data.",
    definition: "Backpressure is the mechanism by which a slow downstream stage pushes back on its producers, either by pulling only what it can handle or by blocking upstream sends. As producer rate approaches consumer capacity, queueing latency rises steeply, and beyond capacity the backlog grows without limit. Backpressure keeps that overload from becoming out-of-memory crashes or dropped events, but it only buys time: sustained overload still needs more capacity or less work per event.",
    voiceLineage: {
      primaryVoice: "Martin Kleppmann · Distributed Systems",
      voiceId: "martin-kleppmann",
      traditionNote: "Draws on distributed-systems thinking about producers and consumers at different speeds, where a system must choose to buffer, drop or push back, and pushing back is the only option that bounds memory without losing data."
    },
    typicalValues: [
      "Keep steady-state consumer utilization well below saturation (often ≤ 70%) to leave headroom for spikes",
      "Alert on consumer lag trend (growing for N minutes), not a single absolute value",
      "Spark Structured Streaming caps intake per trigger with `maxOffsetsPerTrigger`; Kafka consumers bound each poll with `max.poll.records`"
    ],
    implementationNotes: [
      "Monitor consumer group lag per partition and its rate of change; a steadily rising slope means input exceeds capacity.",
      "Use pull-based or credit-based consumers (Kafka consumers, Flink network stack) rather than unbounded in-memory buffers.",
      "Find the bottleneck operator (Flink backpressure view, slowest task duration) before adding partitions or consumers.",
      "Scale consumers up to the partition count, and raise partitions ahead of growth if parallelism is capped."
    ],
    antiPatterns: [
      "Adding an unbounded in-memory queue between stages, turning overload into an out-of-memory crash.",
      "Scaling consumers beyond the topic's partition count and expecting more throughput.",
      "Running consumers near 100% utilization in steady state, so any spike produces runaway lag.",
      "Making a synchronous external API call per event inside the hot path without batching."
    ],
    triggerPhrases: [
      "kafka consumer falling behind",
      "stream lag keeps growing",
      "consumer lag spikes at peak traffic",
      "flink job backpressured",
      "streaming job out of memory under load",
      "throughput collapses when traffic doubles"
    ],
    companionTerms: ["data-skew-hot-partition", "batch-vs-streaming"],
    relatedTerms: ["dead-letter-queue", "watermarking", "freshness-sla", "shuffling-network-spill"],
    promptRule: "Size stream consumers for headroom below saturation, rely on pull or credit-based backpressure, and alert on the consumer lag trend.",
    promptAvoid: "unbounded buffers, consumers beyond partition count and steady-state utilization near 100%.",
    demoConfig: {
      archetype: "curve-slider-sim",
      caption: "Push producer rate toward consumer capacity: latency bends sharply past ~90% utilization and becomes unbounded backlog once input exceeds capacity.",
      xLabel: "Producer rate (k events/s)",
      yLabel: "End-to-end latency (ms)",
      xRange: [0, 100],
      yRange: [0, 1000],
      formulaId: "queue-saturation",
      sliders: [
        { id: "capacity", label: "Consumer capacity", min: 10, max: 100, step: 5, defaultValue: 50, unit: "k events/s" },
        { id: "serviceMs", label: "Processing time", min: 5, max: 100, step: 5, defaultValue: 20, unit: "ms" },
        { id: "inputRate", label: "Producer rate", min: 0, max: 100, step: 1, defaultValue: 30, unit: "k events/s" },
        { id: "sloMs", label: "Latency SLO", min: 50, max: 1000, step: 50, defaultValue: 200, unit: "ms" }
      ],
      presets: [
        { label: "Steady state (60% utilized)", values: { capacity: 50, serviceMs: 20, inputRate: 30, sloMs: 200 } },
        { label: "Peak spike (96% utilized)", values: { capacity: 50, serviceMs: 20, inputRate: 48, sloMs: 200 } },
        { label: "Overload (backlog grows)", values: { capacity: 50, serviceMs: 20, inputRate: 65, sloMs: 200 } },
        { label: "Scaled-out consumers", values: { capacity: 100, serviceMs: 20, inputRate: 65, sloMs: 200 } }
      ],
      readouts: [
        { id: "utilization", label: "Consumer utilization", unit: "%" },
        { id: "latencyAtRate", label: "Latency at producer rate", unit: "ms" },
        { id: "maxRateAtSlo", label: "Max rate within SLO", unit: "k events/s" },
        { id: "backlogGrowth", label: "Backlog growth", unit: "k events/s" }
      ]
    }
  },
  {
    slug: "compaction-small-files",
    term: "Small-File Compaction",
    aka: ["small-files-problem", "file compaction", "OPTIMIZE", "rewrite_data_files", "bin-packing"],
    domain: "data-engineering",
    short: "Rewriting many tiny lake files into fewer large ones so queries stop paying per-file open and planning overhead.",
    definition: "Streaming and frequent incremental writes leave lakehouse tables with thousands of tiny data files per partition, and every query pays metadata, planning and file-open overhead for each one. Bin-packing compaction only merges small files toward a target size and is cheap enough to run often, while sort or Z-order compaction also reorders rows by chosen columns so min/max file statistics prune well, at several times the rewrite cost. Either way the rows are unchanged and the result commits as a new table snapshot, and the job must be scheduled to cover the partitions people actually query, usually the most recent ones, and followed by snapshot expiry so storage is reclaimed.",
    voiceLineage: {
      primaryVoice: "Joe Reis · Lakehouse Storage",
      voiceId: "joe-reis",
      traditionNote: "Part of the lakehouse storage practice in the lifecycle model, which treats physical file layout as an ongoing maintenance duty rather than a one-time load decision."
    },
    typicalValues: [
      "Target data files commonly in the 128 MB–1 GB range; Iceberg's default `write.target-file-size-bytes` is 512 MB",
      "Run compaction on recently written partitions at least daily for streaming-ingested tables",
      "Expire old snapshots after compaction (Iceberg `expire_snapshots`, Delta `VACUUM`) within your time-travel retention policy",
      "Bin-pack recent partitions daily; reserve sort/Z-order rewrites (Iceberg `strategy => 'sort'`, Delta `ZORDER BY`) for filter-heavy tables, weekly or less"
    ],
    implementationNotes: [
      "Delta Lake: `OPTIMIZE events WHERE event_date >= current_date() - INTERVAL 2 DAYS`, or enable optimized writes and auto compaction on the table.",
      "Iceberg: `CALL catalog.system.rewrite_data_files(table => 'db.events', where => 'event_date >= ...')`.",
      "Reduce file creation at the source: fewer, larger commits from streaming writers, and `repartition` by the partition column before writing in Spark.",
      "Track files per partition and average file size as table health metrics, and alert when the average drops sharply."
    ],
    antiPatterns: [
      "Committing a streaming micro-batch every few seconds with no compaction job at all.",
      "Compacting only partitions older than a week while every dashboard queries today.",
      "Running compaction without snapshot expiry, so storage doubles and old files linger forever.",
      "Over-partitioning by a high-cardinality column, creating thousands of tiny partitions that compaction cannot fix.",
      "Running a full sort or Z-order rewrite every hour on a streaming table when a bin-pack would do, paying to reorder rows that change again before the next run."
    ],
    triggerPhrases: [
      "too many small files in the lake",
      "delta table queries got slow",
      "iceberg table has thousands of files",
      "spark job writes tiny parquet files",
      "query planning takes longer than the scan",
      "when to run optimize"
    ],
    companionTerms: ["acid-table-formats", "time-travel-snapshots", "partition-pruning"],
    relatedTerms: ["clustering-z-ordering", "columnar-vs-row-storage", "batch-vs-streaming", "compute-storage-separation"],
    promptRule: "Schedule compaction to a target file size on the partitions people query, and expire old snapshots after each rewrite.",
    promptAvoid: "streaming writes with no compaction, or compaction that skips the newest partitions.",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "Each cell is one 6-hour slice of the events table; compare 10-second streaming commits, full compaction to ~430 MB files and compaction that skips today.",
      rowLabels: ["Dec 01", "Dec 02", "Dec 03 (today)"],
      colLabels: ["00–06h", "06–12h", "12–18h", "18–24h"],
      colorScale: "status",
      modes: [
        {
          id: "raw",
          label: "10-second commits, no compaction",
          cells: [
            [
              { value: 2160, display: "2,160 files", detail: "One file per commit, avg 0.6 MB", state: "warn" },
              { value: 2160, display: "2,160 files", detail: "avg 0.6 MB", state: "warn" },
              { value: 2160, display: "2,160 files", detail: "avg 0.6 MB", state: "warn" },
              { value: 2160, display: "2,160 files", detail: "avg 0.6 MB", state: "warn" }
            ],
            [
              { value: 2160, display: "2,160 files", detail: "avg 0.6 MB", state: "warn" },
              { value: 2160, display: "2,160 files", detail: "avg 0.6 MB", state: "warn" },
              { value: 2160, display: "2,160 files", detail: "avg 0.6 MB", state: "warn" },
              { value: 2160, display: "2,160 files", detail: "avg 0.6 MB", state: "warn" }
            ],
            [
              { value: 2160, display: "2,160 files", detail: "avg 0.6 MB", state: "warn" },
              { value: 2160, display: "2,160 files", detail: "avg 0.6 MB", state: "warn" },
              { value: 2160, display: "2,160 files", detail: "avg 0.6 MB", state: "warn" },
              { value: 2160, display: "2,160 files", detail: "avg 0.6 MB", state: "warn" }
            ]
          ],
          summaryReadout: { label: "Data files to open (3 days)", value: "25,920 (avg 0.6 MB)" }
        },
        {
          id: "compacted",
          label: "Daily compaction, all partitions",
          cells: [
            [
              { value: 3, display: "3 files", detail: "~1.3 GB rewritten to 3 files of ~430 MB", state: "active" },
              { value: 3, display: "3 files", detail: "~430 MB each", state: "active" },
              { value: 3, display: "3 files", detail: "~430 MB each", state: "active" },
              { value: 3, display: "3 files", detail: "~430 MB each", state: "active" }
            ],
            [
              { value: 3, display: "3 files", detail: "~430 MB each", state: "active" },
              { value: 3, display: "3 files", detail: "~430 MB each", state: "active" },
              { value: 3, display: "3 files", detail: "~430 MB each", state: "active" },
              { value: 3, display: "3 files", detail: "~430 MB each", state: "active" }
            ],
            [
              { value: 3, display: "3 files", detail: "~430 MB each", state: "active" },
              { value: 3, display: "3 files", detail: "~430 MB each", state: "active" },
              { value: 3, display: "3 files", detail: "~430 MB each", state: "active" },
              { value: 3, display: "3 files", detail: "~430 MB each", state: "active" }
            ]
          ],
          summaryReadout: { label: "Data files to open (3 days)", value: "36 (avg ~430 MB)" }
        },
        {
          id: "lagging",
          label: "Compaction skips today",
          cells: [
            [
              { value: 3, display: "3 files", detail: "Compacted", state: "active" },
              { value: 3, display: "3 files", detail: "Compacted", state: "active" },
              { value: 3, display: "3 files", detail: "Compacted", state: "active" },
              { value: 3, display: "3 files", detail: "Compacted", state: "active" }
            ],
            [
              { value: 3, display: "3 files", detail: "Compacted", state: "active" },
              { value: 3, display: "3 files", detail: "Compacted", state: "active" },
              { value: 3, display: "3 files", detail: "Compacted", state: "active" },
              { value: 3, display: "3 files", detail: "Compacted", state: "active" }
            ],
            [
              { value: 2160, display: "2,160 files", detail: "Job only rewrites partitions older than 1 day", state: "warn" },
              { value: 2160, display: "2,160 files", detail: "Not yet compacted", state: "warn" },
              { value: 2160, display: "2,160 files", detail: "Not yet compacted", state: "warn" },
              { value: 2160, display: "2,160 files", detail: "Not yet compacted", state: "warn" }
            ]
          ],
          summaryReadout: { label: "Data files to open (3 days)", value: "8,664 (8,640 in today's partition)" }
        }
      ]
    }
  },
  {
    slug: "columnar-vs-row-storage",
    term: "Columnar vs. Row-Oriented Storage",
    aka: ["column store vs row store", "columnar format", "Parquet vs row store", "OLAP storage layout"],
    domain: "data-engineering",
    short: "Row stores keep each record together for fast lookups and writes; column stores keep each column together for scans.",
    definition: "A row-oriented store lays out all fields of a record contiguously, which makes single-record reads, inserts and updates cheap and suits transactional workloads. A columnar store lays out each column contiguously, so analytic queries read only the columns they reference and similar values compress tightly. The layout should follow the dominant access pattern, and mixed workloads usually pair a row store for writes with a columnar copy for analytics.",
    voiceLineage: {
      primaryVoice: "Martin Kleppmann · Storage Engines",
      voiceId: "martin-kleppmann",
      traditionNote: "Grounded in the storage-engine view of data systems, where physical layout on disk is chosen to fit the access pattern, splitting transaction processing and analytics into different engines."
    },
    typicalValues: [
      "Transactional apps (point reads, single-row writes): row store such as Postgres or MySQL",
      "Analytics over many rows and few columns: columnar warehouse or Parquet in a lake",
      "Columnar compression on low-cardinality columns commonly reaches several-fold reductions; measure on your own data"
    ],
    implementationNotes: [
      "Replicate OLTP tables into a columnar warehouse or lakehouse via CDC instead of running heavy analytics on the primary.",
      "Select only needed columns in analytic SQL; `SELECT *` forfeits most of the columnar advantage.",
      "Batch writes into columnar tables (micro-batches or bulk loads) instead of single-row inserts and updates.",
      "Write lake data as Parquet or ORC, not CSV or JSON, once it leaves the landing zone."
    ],
    antiPatterns: [
      "Running wide aggregations over a year of events directly on the production Postgres primary.",
      "Issuing row-by-row `UPDATE` statements against a columnar warehouse table in a loop.",
      "`SELECT *` from a wide columnar table to compute one metric.",
      "Storing analytical lake data as CSV or JSON indefinitely."
    ],
    triggerPhrases: [
      "analytics queries slow on postgres",
      "should we use parquet",
      "why is the warehouse fast at aggregates",
      "single row updates slow in snowflake",
      "row store or column store",
      "reporting queries hurting the app database"
    ],
    companionTerms: ["oltp-vs-olap", "partition-pruning"],
    relatedTerms: ["compaction-small-files", "clustering-z-ordering", "change-data-capture", "lakehouse-architecture"],
    promptRule: "Match storage layout to access pattern: row stores for point reads and writes, columnar stores for scans and aggregates, connected by CDC.",
    promptAvoid: "heavy analytics on the OLTP primary and row-at-a-time updates in columnar warehouses.",
    demoConfig: {
      archetype: "architecture-tradeoff-dial",
      caption: "Switch workloads to see why checkout writes belong in a row store, year-long aggregates in a column store, and live ops views in a hybrid.",
      axes: ["Point Lookups & Single-Row Writes", "Large Scans & Aggregates", "Compression", "Frequent In-Place Updates", "Operational Simplicity"],
      options: [
        {
          id: "row",
          label: "Row store (Postgres, MySQL)",
          scores: [95, 25, 30, 90, 85],
          bestFor: "Checkout, account updates, any app backend",
          avoidWhen: "Queries aggregate millions of rows across a few columns"
        },
        {
          id: "columnar",
          label: "Columnar (warehouse, Parquet)",
          scores: [20, 95, 90, 25, 80],
          bestFor: "BI, metrics, ML feature scans over history",
          avoidWhen: "The workload is high-rate single-row writes and updates"
        },
        {
          id: "hybrid",
          label: "Row store + columnar replica (HTAP)",
          scores: [75, 75, 65, 70, 35],
          bestFor: "Operational analytics that must read seconds-fresh transactional data",
          avoidWhen: "The team cannot run two engines and the sync between them"
        }
      ],
      presets: [
        {
          id: "checkout",
          label: "Checkout order writes",
          recommendedOptionId: "row",
          rationale: "Point lookups, single-row inserts and in-place updates are exactly what a row layout is built for."
        },
        {
          id: "revenue-history",
          label: "Revenue by region over 2 years",
          recommendedOptionId: "columnar",
          rationale: "Large scans of a few columns with heavy compression favor a columnar engine by a wide margin."
        },
        {
          id: "live-ops",
          label: "Live ops view on seconds-fresh orders",
          recommendedOptionId: "hybrid",
          rationale: "Needs both fresh transactional writes and aggregate reads, worth the extra engine only if the team can operate it."
        }
      ]
    }
  },
  {
    slug: "clustering-z-ordering",
    term: "Clustering & Z-Ordering",
    aka: ["cluster key", "Z-order", "liquid clustering", "data skipping", "sort order"],
    domain: "data-engineering",
    short: "Co-locating rows with similar key values in the same files so min/max metadata lets queries skip most files.",
    definition: "Clustering sorts or groups table data by chosen columns so each file or micro-partition covers a narrow range of those values, letting the engine skip files whose min/max statistics cannot match a filter. A linear sort makes filters on its leading column very selective but does little for the second column. Z-ordering interleaves several columns so filters on any of them skip a good share of files, trading some selectivity on the first column for balance.",
    voiceLineage: {
      primaryVoice: "Joe Reis · Storage Optimization",
      voiceId: "joe-reis",
      traditionNote: "Comes from the storage-optimization practice in the lifecycle model, where physical data layout is tuned to the filters consumers actually run rather than to load order."
    },
    typicalValues: [
      "Cluster on 1–4 columns that appear most often in selective filters and joins; BigQuery allows up to 4 clustering columns",
      "Z-order or multi-column clustering pays off on high-cardinality filter columns; low-cardinality columns gain little",
      "Re-check clustering health periodically (Snowflake `SYSTEM$CLUSTERING_INFORMATION`) because new writes arrive unsorted"
    ],
    implementationNotes: [
      "Pull the top filter columns from query history before picking keys.",
      "Snowflake: `ALTER TABLE events CLUSTER BY (event_date, customer_id)`; BigQuery: `CLUSTER BY customer_id` in the table DDL.",
      "Delta: `OPTIMIZE events ZORDER BY (customer_id, event_date)`, or liquid clustering with `CLUSTER BY` on newer Databricks runtimes.",
      "If the table is partitioned by date, leave that column out of the Z-order list; partitioning already isolates it."
    ],
    antiPatterns: [
      "Clustering on a column no query filters by, paying reclustering compute for nothing.",
      "Z-ordering on six or more columns, diluting the benefit for every one of them.",
      "Wrapping the clustered column in a function in WHERE clauses so file statistics cannot be used.",
      "Assuming ingest order clusters the data when files arrive from parallel, interleaved sources."
    ],
    triggerPhrases: [
      "query scans the whole table despite filter",
      "which column should i cluster by",
      "z-order or partition",
      "snowflake clustering key choice",
      "filter by customer still slow",
      "bytes scanned too high on filtered query"
    ],
    companionTerms: ["partition-pruning", "compaction-small-files"],
    relatedTerms: ["columnar-vs-row-storage", "acid-table-formats", "data-skew-hot-partition", "query-cost-attribution"],
    promptRule: "Cluster or Z-order on the high-cardinality columns that dominate query filters, and filter on those raw columns so file statistics can skip data.",
    promptAvoid: "clustering keys chosen without query history, or too many Z-order columns.",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "Six data files, three queries: insert order scans everything, a date sort helps only date filters, and Z-ordering skips files for both columns.",
      rowLabels: ["file-01", "file-02", "file-03", "file-04", "file-05", "file-06"],
      colLabels: ["Q1 customer_id = 4821", "Q2 event_date = Dec 05", "Q3 both filters"],
      colorScale: "status",
      modes: [
        {
          id: "unclustered",
          label: "Insert order (unclustered)",
          cells: [
            [
              { value: 1, display: "Scan", detail: "cust 1–10,000 · Dec 01–06: range overlaps every filter", state: "warn" },
              { value: 1, display: "Scan", detail: "cust 1–10,000 · Dec 01–06", state: "warn" },
              { value: 1, display: "Scan", detail: "cust 1–10,000 · Dec 01–06", state: "warn" }
            ],
            [
              { value: 1, display: "Scan", detail: "cust 1–10,000 · Dec 01–06", state: "warn" },
              { value: 1, display: "Scan", detail: "cust 1–10,000 · Dec 01–06", state: "warn" },
              { value: 1, display: "Scan", detail: "cust 1–10,000 · Dec 01–06", state: "warn" }
            ],
            [
              { value: 1, display: "Scan", detail: "cust 1–10,000 · Dec 01–06", state: "warn" },
              { value: 1, display: "Scan", detail: "cust 1–10,000 · Dec 01–06", state: "warn" },
              { value: 1, display: "Scan", detail: "cust 1–10,000 · Dec 01–06", state: "warn" }
            ],
            [
              { value: 1, display: "Scan", detail: "cust 1–10,000 · Dec 01–06", state: "warn" },
              { value: 1, display: "Scan", detail: "cust 1–10,000 · Dec 01–06", state: "warn" },
              { value: 1, display: "Scan", detail: "cust 1–10,000 · Dec 01–06", state: "warn" }
            ],
            [
              { value: 1, display: "Scan", detail: "cust 1–10,000 · Dec 01–06", state: "warn" },
              { value: 1, display: "Scan", detail: "cust 1–10,000 · Dec 01–06", state: "warn" },
              { value: 1, display: "Scan", detail: "cust 1–10,000 · Dec 01–06", state: "warn" }
            ],
            [
              { value: 1, display: "Scan", detail: "cust 1–10,000 · Dec 01–06", state: "warn" },
              { value: 1, display: "Scan", detail: "cust 1–10,000 · Dec 01–06", state: "warn" },
              { value: 1, display: "Scan", detail: "cust 1–10,000 · Dec 01–06", state: "warn" }
            ]
          ],
          summaryReadout: { label: "File reads (3 queries)", value: "18 / 18 (nothing skipped)" }
        },
        {
          id: "date-sort",
          label: "CLUSTER BY (event_date)",
          cells: [
            [
              { value: 1, display: "Scan", detail: "cust 1–10,000 · Dec 01: customer range still overlaps", state: "warn" },
              { value: 0, display: "Skip", detail: "Dec 01 only", state: "pruned" },
              { value: 0, display: "Skip", detail: "Dec 01 only", state: "pruned" }
            ],
            [
              { value: 1, display: "Scan", detail: "cust 1–10,000 · Dec 02", state: "warn" },
              { value: 0, display: "Skip", detail: "Dec 02 only", state: "pruned" },
              { value: 0, display: "Skip", detail: "Dec 02 only", state: "pruned" }
            ],
            [
              { value: 1, display: "Scan", detail: "cust 1–10,000 · Dec 03", state: "warn" },
              { value: 0, display: "Skip", detail: "Dec 03 only", state: "pruned" },
              { value: 0, display: "Skip", detail: "Dec 03 only", state: "pruned" }
            ],
            [
              { value: 1, display: "Scan", detail: "cust 1–10,000 · Dec 04", state: "warn" },
              { value: 0, display: "Skip", detail: "Dec 04 only", state: "pruned" },
              { value: 0, display: "Skip", detail: "Dec 04 only", state: "pruned" }
            ],
            [
              { value: 1, display: "Scan", detail: "cust 1–10,000 · Dec 05", state: "warn" },
              { value: 1, display: "Scan", detail: "Dec 05 matches", state: "active" },
              { value: 1, display: "Scan", detail: "Dec 05 matches; customer range overlaps", state: "active" }
            ],
            [
              { value: 1, display: "Scan", detail: "cust 1–10,000 · Dec 06", state: "warn" },
              { value: 0, display: "Skip", detail: "Dec 06 only", state: "pruned" },
              { value: 0, display: "Skip", detail: "Dec 06 only", state: "pruned" }
            ]
          ],
          summaryReadout: { label: "File reads (3 queries)", value: "8 / 18 (Q1 still reads 6 / 6)" }
        },
        {
          id: "zorder",
          label: "ZORDER BY (customer_id, event_date)",
          cells: [
            [
              { value: 1, display: "Scan", detail: "cust 1–5,000 · Dec 01–02", state: "active" },
              { value: 0, display: "Skip", detail: "Dec 01–02 excludes Dec 05", state: "pruned" },
              { value: 0, display: "Skip", detail: "Date range excludes Dec 05", state: "pruned" }
            ],
            [
              { value: 0, display: "Skip", detail: "cust 5,001–10,000 excludes 4821", state: "pruned" },
              { value: 0, display: "Skip", detail: "Dec 01–02", state: "pruned" },
              { value: 0, display: "Skip", detail: "Both ranges exclude", state: "pruned" }
            ],
            [
              { value: 1, display: "Scan", detail: "cust 1–5,000 · Dec 03–04", state: "active" },
              { value: 0, display: "Skip", detail: "Dec 03–04", state: "pruned" },
              { value: 0, display: "Skip", detail: "Date range excludes Dec 05", state: "pruned" }
            ],
            [
              { value: 0, display: "Skip", detail: "cust 5,001–10,000", state: "pruned" },
              { value: 0, display: "Skip", detail: "Dec 03–04", state: "pruned" },
              { value: 0, display: "Skip", detail: "Both ranges exclude", state: "pruned" }
            ],
            [
              { value: 1, display: "Scan", detail: "cust 1–5,000 · Dec 05–06", state: "active" },
              { value: 1, display: "Scan", detail: "Dec 05–06 matches", state: "active" },
              { value: 1, display: "Scan", detail: "Only file matching both ranges", state: "active" }
            ],
            [
              { value: 0, display: "Skip", detail: "cust 5,001–10,000", state: "pruned" },
              { value: 1, display: "Scan", detail: "Dec 05–06 matches", state: "active" },
              { value: 0, display: "Skip", detail: "Customer range excludes 4821", state: "pruned" }
            ]
          ],
          summaryReadout: { label: "File reads (3 queries)", value: "6 / 18 (Q1 3, Q2 2, Q3 1)" }
        }
      ]
    }
  },
  {
    slug: "etl-vs-elt",
    term: "ETL vs. ELT",
    aka: ["extract transform load", "extract load transform", "EtLT", "transform before or after load"],
    domain: "data-engineering",
    short: "Transform data before loading it into the warehouse (ETL) or load raw data first and transform inside it (ELT).",
    definition: "ETL transforms data in a separate engine before loading only the shaped result, while ELT lands raw data in the warehouse or lakehouse and transforms it there with SQL. ELT keeps raw history replayable and lets analysts change logic without re-extracting, at the price of more warehouse compute and raw sensitive data at rest. Many teams run a hybrid, often called EtLT, doing light in-flight cleanup such as PII hashing and type fixes before load and all business logic after.",
    voiceLineage: {
      primaryVoice: "Joe Reis · Transformation Layer",
      voiceId: "joe-reis",
      traditionNote: "Rooted in the lifecycle view of where transformation should live, which shifted toward loading raw data first once cloud warehouses made storage cheap and compute elastic."
    },
    typicalValues: [
      "Default to ELT for analytics: land raw, transform with versioned SQL models",
      "Mask, hash or drop regulated fields before load when raw PII may not rest in the warehouse",
      "Pre-aggregate in flight only when the raw volume is far larger than any consumer will ever query"
    ],
    implementationNotes: [
      "Land source data unchanged in a raw schema with load metadata (`_loaded_at`, source file or offset).",
      "Put business logic in version-controlled SQL models (dbt) layered staging → intermediate → marts.",
      "Apply in-flight transforms only for privacy, type safety or volume reduction, and document each one.",
      "Keep raw retention long enough to rebuild marts after a logic change."
    ],
    antiPatterns: [
      "Encoding business rules in an ingestion tool's UI where they cannot be versioned, tested or replayed.",
      "Loading raw PII into the warehouse under ELT without masking policies or access controls.",
      "Discarding raw data after transformation, so a logic bug can never be backfilled.",
      "Re-extracting from production sources every time a metric definition changes."
    ],
    triggerPhrases: [
      "transform before loading or after",
      "should we use etl or elt",
      "where should business logic live",
      "load raw data into the warehouse",
      "mask pii before the warehouse",
      "fivetran plus dbt or custom etl"
    ],
    companionTerms: ["staging-intermediate-marts", "data-engineering-lifecycle"],
    relatedTerms: ["medallion-architecture", "reverse-etl", "schema-on-read-vs-write", "backfill"],
    promptRule: "Load raw data first and keep business logic in versioned SQL models, applying in-flight transforms only for privacy, typing or volume.",
    promptAvoid: "business logic hidden in ingestion tools and discarded raw data.",
    demoConfig: {
      archetype: "architecture-tradeoff-dial",
      caption: "Switch workloads: regulated PII favors light in-flight masking (EtLT), fast-moving analytics favors ELT, and huge sensor feeds favor classic ETL.",
      axes: ["Time to New Use Case", "Raw-Data Replayability", "Warehouse Compute Efficiency", "Pre-Load Privacy Control", "Pipeline Simplicity"],
      options: [
        {
          id: "etl",
          label: "ETL (transform, then load)",
          scores: [30, 25, 85, 90, 45],
          bestFor: "Huge raw volumes where only aggregates are ever needed",
          avoidWhen: "Analysts change logic often and need history replayed"
        },
        {
          id: "elt",
          label: "ELT (load raw, transform in warehouse)",
          scores: [90, 95, 45, 30, 80],
          bestFor: "Analytics teams iterating on models and metrics",
          avoidWhen: "Regulated fields may not rest in raw form"
        },
        {
          id: "etlt",
          label: "EtLT (light cleanup, then ELT)",
          scores: [80, 85, 55, 85, 60],
          bestFor: "Mixed data where PII must be masked but logic still evolves",
          avoidWhen: "No sensitive fields exist and the extra in-flight step adds nothing"
        }
      ],
      presets: [
        {
          id: "pii",
          label: "Customer PII must be masked before landing",
          recommendedOptionId: "etlt",
          rationale: "Hashing PII in flight keeps privacy control high while business logic stays replayable in the warehouse."
        },
        {
          id: "iterating",
          label: "Analytics team changes metrics weekly",
          recommendedOptionId: "elt",
          rationale: "Raw replayability and time to new use case dominate; logic changes become SQL edits plus a backfill."
        },
        {
          id: "sensors",
          label: "Sensor feed, only hourly rollups needed",
          recommendedOptionId: "etl",
          rationale: "Aggregating before load saves the most warehouse credits when nobody will query raw readings."
        }
      ]
    }
  },
  {
    slug: "reverse-etl",
    term: "Reverse ETL & Operational Analytics",
    aka: ["reverse etl", "data activation", "operational analytics", "warehouse-to-SaaS sync"],
    domain: "data-engineering",
    short: "Syncing modeled warehouse tables back into CRMs, ad platforms and apps so operational teams can act on them.",
    definition: "Reverse ETL reads curated warehouse models and writes them into operational tools such as a CRM, support desk or ad platform, so the business acts on the same definitions analysts report on. It is a serving-layer workload with production consequences: the destination has rate limits, its own record keys and users who edit the same fields. Reliable syncs diff against the last successful state, upsert on a stable external id and treat the destination API as an unreliable network dependency.",
    voiceLineage: {
      primaryVoice: "Joe Reis · Serving Layer",
      voiceId: "joe-reis",
      traditionNote: "Extends the serving stage of the data engineering lifecycle past dashboards, treating operational systems as first-class consumers that need the same keys, contracts and freshness guarantees as BI."
    },
    typicalValues: [
      "Sync only changed rows: diff the model against the last synced state instead of pushing the full table every run",
      "Destination API quotas, not warehouse compute, usually set the cadence; CRM field syncs commonly run every 15–60 minutes",
      "One owning warehouse model per destination field; the sync tool's field mapping should hold no business logic"
    ],
    implementationNotes: [
      "Build a dedicated sync model (`rpt_crm_account_sync`) with one row per destination object and a stable `external_id` that matches the CRM key.",
      "Hash each row (`MD5(TO_JSON(OBJECT_CONSTRUCT(*)))` in Snowflake, `FARM_FINGERPRINT(TO_JSON_STRING(t))` in BigQuery) and send only rows whose hash changed since the last successful sync.",
      "Upsert on the external id in the destination; never create records on every run.",
      "Gate the sync on upstream tests and freshness checks so a broken model cannot overwrite good CRM values.",
      "Log per-row API rejections to a rejects table and alert on the reject rate, not just on job success."
    ],
    antiPatterns: [
      "Running the sync on a fixed schedule even when the upstream model failed its tests, pushing nulls into live CRM fields.",
      "Full-table pushes every run that exhaust the destination's API quota and throttle other integrations.",
      "Matching destination records on email or name instead of a stable external id, creating duplicate contacts.",
      "Putting lead-scoring or segment rules in the sync tool's mapping UI, where they are unversioned and untested."
    ],
    triggerPhrases: [
      "push warehouse data into salesforce",
      "sync lead scores to the crm",
      "crm fields got overwritten with nulls",
      "send customer segments to ad platforms",
      "activate warehouse data in hubspot",
      "sales team wants warehouse metrics in their tools"
    ],
    companionTerms: ["data-contract", "freshness-sla", "upsert-merge-semantics"],
    relatedTerms: ["semantic-layer", "idempotency", "blue-green-wap-deploy", "exposure-downstream-tracking"],
    promptRule: "Sync reverse-ETL models by upserting only changed rows on a stable external id, gated on upstream tests.",
    promptAvoid: "full-table pushes or matching on mutable fields that duplicate or blank out CRM records.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "A schema change breaks the LTV model: an ungated full push blanks every CRM account, a test-gated diff sync holds back and keeps the last good values live.",
      nodes: [
        { id: "src", label: "raw_orders", layer: "Source" },
        { id: "mart", label: "fct_customer_ltv", layer: "Mart" },
        { id: "tests", label: "ltv tests", layer: "Quality" },
        { id: "sync", label: "crm_ltv_sync", layer: "Activation" },
        { id: "crm", label: "CRM account.ltv", layer: "Destination" },
        { id: "ads", label: "high-LTV audience", layer: "Destination" }
      ],
      edges: [
        { from: "src", to: "mart" },
        { from: "mart", to: "tests" },
        { from: "tests", to: "sync" },
        { from: "sync", to: "crm" },
        { from: "sync", to: "ads" }
      ],
      scenarios: [
        {
          id: "ungated",
          label: "Cron-driven full push",
          nodeStates: { src: "healthy", mart: "failed", tests: "failed", sync: "healthy", crm: "failed", ads: "degraded" },
          summaryMetric: { label: "CRM accounts overwritten", value: "48,210 (every account, ltv = NULL)" },
          explanation: "A renamed source column makes ltv NULL; tests fail, but the 15-minute cron sync runs anyway, blanks LTV on every CRM account and empties the high-LTV ad audience."
        },
        {
          id: "gated",
          label: "Test-gated diff sync (bad model)",
          nodeStates: { src: "healthy", mart: "failed", tests: "failed", sync: "skipped", crm: "healthy", ads: "healthy" },
          summaryMetric: { label: "CRM accounts overwritten", value: "0 (sync skipped, last good values kept)" },
          explanation: "The sync depends on the test task, so a failed test skips it; sales keeps yesterday's correct LTV while the model is fixed."
        },
        {
          id: "normal",
          label: "Test-gated diff sync (healthy)",
          nodeStates: { src: "healthy", mart: "healthy", tests: "healthy", sync: "healthy", crm: "healthy", ads: "healthy" },
          summaryMetric: { label: "Rows sent to CRM", value: "1,140 changed of 48,210" },
          explanation: "With tests green, the row-hash diff sends only accounts whose LTV changed, well inside the destination's API quota."
        }
      ]
    }
  },
  {
    slug: "orchestration-dag-scheduling",
    term: "DAG Orchestration & Task Dependencies",
    aka: ["workflow orchestration", "task dependencies", "airflow dag", "dagster assets", "pipeline scheduling"],
    domain: "data-engineering",
    short: "Declaring tasks and their upstream dependencies so a scheduler runs, retries and skips them in the right order.",
    definition: "An orchestrator models a pipeline as a directed acyclic graph in which each task runs when its declared upstream dependencies satisfy its trigger rule. The graph, not wall-clock timing, carries correctness: a mart scheduled for 06:00 because ingestion usually finishes by 05:45 silently reads partial data on the day ingestion runs late. Good DAGs declare every real dependency, parameterize tasks by logical date, and define what downstream tasks do on failure, retry and skip.",
    voiceLineage: {
      primaryVoice: "Joe Reis · Orchestration Undercurrent",
      voiceId: "joe-reis",
      traditionNote: "Orchestration is one of the lifecycle undercurrents, where explicit dependency graphs replace cron timing guesses as the way ingestion, transformation and serving steps coordinate."
    },
    typicalValues: [
      "Retries with backoff on transient tasks (commonly 2–3 attempts); no automatic retries on tasks that are not idempotent",
      "Every task keyed by the logical date or partition key (`{{ ds }}`), never by the wall clock",
      "Cross-DAG handoffs expressed as data-aware triggers (Airflow assets, Dagster asset dependencies) rather than matched cron times"
    ],
    implementationNotes: [
      "Declare an edge (`extract >> transform >> publish`, or asset `deps=[...]`) for every table a task reads, not only the ones that are usually late.",
      "Pass the logical date into each task and write to that partition so retries and catch-up runs stay idempotent.",
      "Use `all_success` when every input is required, `none_failed` when skips are acceptable, and `all_done` for cleanup.",
      "Cap concurrency with pools or `max_active_runs` so a backfill cannot starve the daily run.",
      "Alert on the completion deadline of the final serving task, not only on individual task failures."
    ],
    antiPatterns: [
      "Staggered cron schedules (ingest at 05:00, transform at 06:00) that assume upstream finishes in time instead of declaring the dependency.",
      "One giant task that runs every SQL file in sequence, so any failure forces a full rerun and hides which step broke.",
      "Using `all_done` on a publish task that must never refresh dashboards after an upstream failure.",
      "Tasks that compute their date with `datetime.now()`, so retries and backfills write to the wrong partition."
    ],
    triggerPhrases: [
      "dashboard refreshed before the load finished",
      "jobs run out of order",
      "cron jobs stepping on each other",
      "how do I chain airflow tasks",
      "downstream ran even though upstream failed",
      "set up dependencies between pipelines"
    ],
    companionTerms: ["idempotency", "backfill", "sensor-vs-event-driven-trigger"],
    relatedTerms: ["freshness-sla", "dbt-dag-ref-lineage", "dead-letter-queue", "data-engineering-lifecycle"],
    promptRule: "Declare every upstream dependency as a DAG edge and parameterize each task by its logical date.",
    promptAvoid: "staggered cron timings or permissive trigger rules standing in for real dependencies.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "Payments ingestion runs late or fails: with staggered crons fct_revenue publishes partial revenue, with declared edges and `all_success` it waits or stays blocked and the dashboard stays correct.",
      nodes: [
        { id: "ingOrders", label: "ingest_orders", layer: "Ingest" },
        { id: "ingPay", label: "ingest_payments", layer: "Ingest" },
        { id: "fct", label: "fct_revenue", layer: "Transform" },
        { id: "dq", label: "revenue_checks", layer: "Quality" },
        { id: "dash", label: "revenue_dashboard", layer: "Serving" }
      ],
      edges: [
        { from: "ingOrders", to: "fct" },
        { from: "ingPay", to: "fct" },
        { from: "fct", to: "dq" },
        { from: "dq", to: "dash" }
      ],
      scenarios: [
        {
          id: "cron",
          label: "Staggered cron, payments late",
          nodeStates: { ingOrders: "healthy", ingPay: "degraded", fct: "failed", dq: "skipped", dash: "degraded" },
          summaryMetric: { label: "Revenue published", value: "Partial: 06:00 run missed late payments" },
          explanation: "Payments ingestion finished at 06:40; the 06:00 cron for fct_revenue fired anyway, the check task was never wired in, and the dashboard showed revenue without the late payments."
        },
        {
          id: "declared",
          label: "Declared edges, payments late",
          nodeStates: { ingOrders: "healthy", ingPay: "degraded", fct: "healthy", dq: "healthy", dash: "healthy" },
          summaryMetric: { label: "Revenue published", value: "Complete at 06:52" },
          explanation: "fct_revenue waits for both ingest tasks, so the late payments load delays the refresh by 52 minutes instead of corrupting it."
        },
        {
          id: "upstreamFailed",
          label: "Declared edges, payments fail",
          nodeStates: { ingOrders: "healthy", ingPay: "failed", fct: "skipped", dq: "skipped", dash: "skipped" },
          summaryMetric: { label: "Revenue published", value: "Not refreshed: yesterday's complete day kept" },
          explanation: "Payments ingestion fails after 3 retries; with all_success trigger rules every downstream task is marked upstream_failed and the dashboard keeps the last complete day."
        }
      ]
    }
  },
  {
    slug: "sensor-vs-event-driven-trigger",
    term: "Polling Sensors vs. Event-Driven Triggers",
    aka: ["airflow sensor", "deferrable operator", "event-driven pipeline", "file arrival trigger", "poke vs reschedule"],
    domain: "data-engineering",
    short: "Waiting for upstream data by repeatedly checking for it, versus starting work when the upstream emits an event.",
    definition: "A polling sensor checks on an interval whether a file, partition or table update exists, holding or repeatedly claiming a worker slot while it waits; an event-driven trigger starts the downstream run when the producer emits a notification or the orchestrator records an asset update. Polling is simple and works against any system you can query, but it trades latency against wasted checks and can starve worker capacity. Event-driven triggers react in seconds and cost nothing while idle, yet depend on the producer reliably emitting events and need a fallback for missed ones.",
    voiceLineage: {
      primaryVoice: "Joe Reis · Orchestration Undercurrent",
      voiceId: "joe-reis",
      traditionNote: "Sits in the orchestration undercurrent of the lifecycle, where choosing to pull for readiness or be pushed a signal sets latency, idle worker cost and how tightly producer and consumer are coupled."
    },
    typicalValues: [
      "Sensor check intervals commonly 1–5 minutes, always with an explicit timeout",
      "Airflow sensors in `mode='reschedule'` or deferrable form release the worker slot between checks",
      "Event-driven setups still keep a scheduled reconciliation pass (commonly daily) to catch dropped notifications"
    ],
    implementationNotes: [
      "Prefer deferrable sensors (`deferrable=True`) or `mode='reschedule'` over `poke` for any wait longer than a few minutes.",
      "Always set `timeout` and decide `soft_fail` explicitly so a missing file pages someone instead of waiting forever.",
      "Route object-storage notifications (S3 via EventBridge, GCS via Pub/Sub) to a queue the orchestrator consumes, and key each run on the object path to dedupe repeated events.",
      "Model cross-pipeline handoffs as asset or dataset updates so the consumer triggers on the producer's successful materialization.",
      "Wait for a completion marker (`_SUCCESS` or a manifest) rather than the first data file, then run a reconciliation check for partitions that landed without an event."
    ],
    antiPatterns: [
      "Dozens of `poke`-mode sensors holding worker slots for hours and starving real tasks.",
      "Sensors with no timeout that wait indefinitely on a file that will never arrive.",
      "Event-triggered runs with no dedupe key, so a redelivered notification launches two concurrent loads of the same file.",
      "Triggering on the first file of a multi-file drop, so the job reads a half-written upload."
    ],
    triggerPhrases: [
      "airflow sensors eating all worker slots",
      "start the job when the file lands",
      "pipeline waits forever for upstream",
      "trigger dag when s3 file arrives",
      "stop polling for new data",
      "kick off downstream when upstream finishes"
    ],
    companionTerms: ["orchestration-dag-scheduling", "freshness-sla", "idempotency"],
    relatedTerms: ["dead-letter-queue", "batch-vs-streaming", "outbox-pattern", "change-data-capture"],
    promptRule: "Trigger downstream work from producer events or asset updates; where polling is unavoidable, use deferrable sensors with timeouts.",
    promptAvoid: "poke-mode sensors without timeouts that hold worker slots or wait forever.",
    demoConfig: {
      archetype: "architecture-tradeoff-dial",
      caption: "Weigh latency, idle worker cost, simplicity and missed-signal resilience to see when polling a bucket beats pushed events, and when asset-aware scheduling beats both.",
      axes: ["Low latency", "Idle worker efficiency", "Simplicity", "Missed-signal resilience"],
      options: [
        { id: "poke", label: "Poke-mode sensor", scores: [55, 15, 90, 85], bestFor: "Waits of a few minutes on a lightly loaded scheduler", avoidWhen: "Many sensors wait for hours and hold worker slots" },
        { id: "deferrable", label: "Deferrable / reschedule sensor", scores: [50, 80, 70, 85], bestFor: "Polling an external bucket or API you cannot get events from", avoidWhen: "Sub-minute reaction is required" },
        { id: "event", label: "Event-driven trigger", scores: [95, 95, 45, 45], bestFor: "Reacting within seconds to object uploads or producer messages", avoidWhen: "The producer cannot emit events reliably and no reconciliation pass exists" },
        { id: "asset", label: "Asset-aware scheduling", scores: [80, 90, 75, 70], bestFor: "Handoffs between pipelines inside the same orchestrator", avoidWhen: "The upstream producer lives outside your orchestrator" }
      ],
      presets: [
        { id: "inOrchestrator", label: "Handoff between two pipelines in one orchestrator", recommendedOptionId: "asset", rationale: "The orchestrator already knows when the upstream asset materialized, so the consumer triggers on success with no polling and no external event plumbing." },
        { id: "vendorDrop", label: "Vendor drops a file at an unknown time each night", recommendedOptionId: "deferrable", rationale: "You cannot get events from the vendor's bucket, so poll, but release the worker between checks and set a timeout that pages someone." },
        { id: "uploads", label: "Process customer uploads within seconds", recommendedOptionId: "event", rationale: "Bucket notifications start work immediately; dedupe on object path and keep a reconciliation pass for dropped notifications." }
      ]
    }
  },
  {
    slug: "data-skew-hot-partition",
    term: "Partition Skew & Hot Keys",
    aka: ["data skew", "hot partition", "hot key", "straggler task", "skewed join"],
    domain: "data-engineering",
    short: "One key or partition holds far more rows than the rest, so a single task or shard does most of the work.",
    definition: "Hash or range partitioning only spreads load evenly when the key values themselves are evenly distributed. A whale customer, a NULL or placeholder key, or a monotonically increasing timestamp concentrates rows in one partition, so one task runs for an hour while the other 199 finish in a minute, or one Kafka partition lags while the rest sit idle. Detect skew by comparing per-partition row counts or task durations against the median, then fix it at the key: salt hot keys, handle NULLs separately, or choose a higher-cardinality partition key.",
    voiceLineage: {
      primaryVoice: "Martin Kleppmann · Partitioning",
      voiceId: "martin-kleppmann",
      traditionNote: "Grounded in distributed-systems partitioning practice, where throughput is set by the busiest partition rather than the average one, so key choice matters more than cluster size."
    },
    typicalValues: [
      "Spark AQE treats a shuffle partition as skewed when it exceeds 5x the median and 256 MB (`skewedPartitionFactor` and `skewedPartitionThresholdInBytes` defaults)",
      "A max-to-median task duration ratio of roughly 3–5x or more in the Spark UI is a common skew signal",
      "Salting a hot key into N sub-keys (commonly 8–64) spreads it across N tasks at the cost of a second aggregation step"
    ],
    implementationNotes: [
      "Profile the key before partitioning on it: `SELECT customer_id, COUNT(*) FROM orders GROUP BY 1 ORDER BY 2 DESC LIMIT 20`.",
      "Keep AQE skew-join handling on (`spark.sql.adaptive.skewJoin.enabled=true`) and confirm in the Spark UI that skewed partitions were split.",
      "Salt hot join keys: add `FLOOR(RAND() * N)` as a salt on the large side, replicate the small side across all N salt values, join on key plus salt, then re-aggregate.",
      "Route NULL or placeholder keys (`-1`, `'unknown'`) around the join instead of letting them all hash to one reducer.",
      "For streams, avoid keying topics on low-cardinality fields and monitor lag per partition, not only per consumer group."
    ],
    antiPatterns: [
      "Adding executors or a larger warehouse to a job whose runtime is set by one straggler task.",
      "Partitioning a table or topic by `country` or `status`, where one value carries most of the traffic.",
      "Joining on a key with millions of NULLs, which all land on the same reducer.",
      "Salting both sides of a join with independent random values, which silently drops matches.",
      "Monitoring only the average partition size, which hides one partition at 20x the median."
    ],
    triggerPhrases: [
      "one spark task takes forever",
      "stuck at 199 of 200 tasks",
      "one kafka partition lagging",
      "job slow even with more executors",
      "join hangs on one key",
      "uneven partition sizes"
    ],
    companionTerms: ["shuffling-network-spill", "partition-pruning", "clustering-z-ordering"],
    relatedTerms: ["backpressure", "compute-storage-separation", "compaction-small-files", "concept-drift"],
    promptRule: "Profile key cardinality and per-partition row counts before choosing a partition key, and salt or isolate hot keys.",
    promptAvoid: "scaling compute to fix a straggler, or partitioning on low-cardinality or NULL-heavy keys.",
    demoConfig: {
      archetype: "distribution-drift-lab",
      caption: "Grey bars are rows per partition under an even hash; push a hot key onto p6–p7 or tilt key ranges and watch PSI against the even baseline cross the skew alert.",
      metricLabel: "Rows per shuffle partition (hash on customer_id) — skew monitor",
      baselineBins: [125, 125, 125, 125, 125, 125, 125, 125],
      binLabels: ["p0", "p1", "p2", "p3", "p4", "p5", "p6", "p7"],
      sliders: [
        { id: "tailInflate", label: "Hot-key rows hashing to p6–p7", min: 0, max: 4, step: 0.25, defaultValue: 0.25 },
        { id: "skew", label: "Key-range tilt (monotonic keys)", min: 0, max: 4, step: 0.5, defaultValue: 0 }
      ],
      toggles: [{ id: "showReference", label: "Show even-hash baseline", defaultChecked: true }],
      statLabel: "PSI",
      alertThreshold: 0.2
    }
  },
  {
    slug: "shuffling-network-spill",
    term: "Distributed Shuffle & Disk Spill",
    aka: ["shuffle", "spill to disk", "exchange operator", "remote spill", "wide transformation"],
    domain: "data-engineering",
    short: "Repartitioning rows across the network for joins and aggregations, and spilling to disk when they outgrow memory.",
    definition: "A shuffle happens whenever a distributed engine must regroup rows by key for a join, GROUP BY, DISTINCT or window function, so every worker writes its rows into buckets that other workers read over the network. When a task's shuffle input does not fit in memory, the engine spills to local disk and, in warehouses such as Snowflake, eventually to remote storage, which can slow a query dramatically. Cutting shuffled bytes through early filters, column pruning, pre-aggregation and broadcast joins usually matters more than adding memory.",
    voiceLineage: {
      primaryVoice: "Martin Kleppmann · Batch Execution",
      voiceId: "martin-kleppmann",
      traditionNote: "Comes from the batch-processing lineage of MapReduce and its dataflow successors, where the sort-and-redistribute step between stages dominates cost and is the main target of query design."
    },
    typicalValues: [
      "`spark.sql.shuffle.partitions` defaults to 200; with AQE on, Spark coalesces small partitions toward the 64 MB advisory size",
      "Broadcast joins skip the shuffle when one side is small; Spark's auto-broadcast threshold defaults to 10 MB",
      "Any remote spill in a Snowflake query profile is worth fixing before resizing the warehouse"
    ],
    implementationNotes: [
      "Read the query profile or Spark UI first: find `Exchange` nodes, shuffle read and write bytes, and memory or disk spill per stage.",
      "Filter rows and select only needed columns before the join so less data crosses the network.",
      "Pre-aggregate the large side to the join grain, or broadcast the small side (`/*+ BROADCAST(dim_customer) */`).",
      "Size shuffle partitions so each task handles a manageable slice (commonly around 100–200 MB), or let AQE coalesce them.",
      "Only after shrinking shuffled bytes, scale memory or warehouse size and confirm in the profile that spill disappeared."
    ],
    antiPatterns: [
      "`SELECT *` into a join, shuffling wide columns that nothing downstream uses.",
      "Adding `DISTINCT` to hide a fanout, which adds a second full shuffle.",
      "Bumping warehouse size to fix remote spill caused by an exploding join.",
      "Hard-coding `spark.sql.shuffle.partitions=2000` for every job regardless of data volume."
    ],
    triggerPhrases: [
      "query spilling to remote storage",
      "spark job spills to disk",
      "shuffle read is huge",
      "join stage takes most of the runtime",
      "bytes spilled in query profile",
      "out of memory during group by"
    ],
    companionTerms: ["data-skew-hot-partition", "compute-storage-separation", "fanout-join"],
    relatedTerms: ["columnar-vs-row-storage", "partition-pruning", "clustering-z-ordering", "query-cost-attribution"],
    promptRule: "Cut shuffled bytes first by filtering, projecting, pre-aggregating or broadcasting, then confirm spill is gone in the profile.",
    promptAvoid: "resizing compute or adding DISTINCT before checking the profile for shuffle volume and spill.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "Run the same orders-to-customers join three ways and watch the exchange: shuffling every column spills to remote storage, while broadcast or pre-aggregation keeps the join in memory.",
      nodes: [
        { id: "scanOrders", label: "scan orders", layer: "Scan" },
        { id: "scanCust", label: "scan dim_customer", layer: "Scan" },
        { id: "exchange", label: "shuffle exchange", layer: "Exchange" },
        { id: "join", label: "hash join", layer: "Join" },
        { id: "agg", label: "aggregate", layer: "Aggregate" },
        { id: "out", label: "result", layer: "Output" }
      ],
      edges: [
        { from: "scanOrders", to: "exchange" },
        { from: "scanCust", to: "exchange" },
        { from: "exchange", to: "join" },
        { from: "join", to: "agg" },
        { from: "agg", to: "out" }
      ],
      scenarios: [
        {
          id: "shuffleAll",
          label: "Shuffle both sides, all columns",
          nodeStates: { scanOrders: "healthy", scanCust: "healthy", exchange: "degraded", join: "failed", agg: "degraded", out: "degraded" },
          summaryMetric: { label: "Shuffle write · spill · runtime", value: "410 GB · 38 GB remote · 41 min" },
          explanation: "Both tables are repartitioned on customer_id with every column; join tasks exceed memory, spill to local disk and then remote storage, and the query crawls."
        },
        {
          id: "broadcast",
          label: "Project columns + broadcast dim_customer",
          nodeStates: { scanOrders: "healthy", scanCust: "healthy", exchange: "skipped", join: "healthy", agg: "healthy", out: "healthy" },
          summaryMetric: { label: "Shuffle write · spill · runtime", value: "0 GB · none · 3 min" },
          explanation: "Selecting only the 4 needed columns and broadcasting the small customer dimension with a hint removes the join shuffle; each worker joins its own orders in memory."
        },
        {
          id: "preAgg",
          label: "Pre-aggregate orders, then join",
          nodeStates: { scanOrders: "healthy", scanCust: "healthy", exchange: "healthy", join: "healthy", agg: "healthy", out: "healthy" },
          summaryMetric: { label: "Shuffle write · spill · runtime", value: "2.1 GB · none · 5 min" },
          explanation: "Aggregating orders to customer grain before the join shrinks shuffled bytes from 410 GB to 2.1 GB, so no task spills."
        }
      ]
    }
  },
  {
    slug: "upsert-merge-semantics",
    term: "Atomic MERGE / Upsert Semantics",
    aka: ["upsert", "merge into", "insert on conflict", "idempotent merge"],
    domain: "data-engineering",
    short: "One atomic statement that updates matching keys and inserts new ones, so properly guarded reloads are idempotent.",
    definition: "MERGE compares a source batch to a target on a key and, in one transaction, updates rows that match, inserts rows that do not, and optionally deletes rows flagged as removed. Its correctness depends on the source having exactly one row per merge key and on a rule for which version wins; duplicate source keys either raise a multiple-match error on update or get inserted twice. Done right, MERGE makes incremental loads idempotent, whereas a bare INSERT, or a separate UPDATE then INSERT, duplicates rows or exposes half-applied batches.",
    voiceLineage: {
      primaryVoice: "Joe Reis · Ingestion & Storage",
      voiceId: "joe-reis",
      traditionNote: "Belongs to the ingestion and storage stages of the lifecycle, where loads must converge to one row per key however often a batch is replayed, making keyed atomic writes the default over appends."
    },
    typicalValues: [
      "Deduplicate the source to one row per key (latest by `updated_at` or sequence) before every MERGE",
      "Guard updates and deletes with `s.updated_at > t.updated_at` (or a version number) so older records never win",
      "Snowflake and BigQuery both reject a MERGE where one target row matches several source rows on update; treat that as a data bug, not a setting to disable"
    ],
    implementationNotes: [
      "Dedupe the batch: `QUALIFY ROW_NUMBER() OVER (PARTITION BY order_id ORDER BY updated_at DESC) = 1`.",
      "Write one statement: `MERGE INTO tgt USING src ON tgt.order_id = src.order_id WHEN MATCHED AND src.op IN ('I','U') AND src.updated_at > tgt.updated_at THEN UPDATE ... WHEN NOT MATCHED AND src.op IN ('I','U') THEN INSERT ...`.",
      "For deletes, add `WHEN MATCHED AND src.op = 'D' AND src.updated_at > tgt.updated_at THEN UPDATE SET is_deleted = TRUE, updated_at = src.updated_at`, and insert unmatched deletes as tombstone rows. Set `is_deleted = FALSE` when a newer insert or update arrives. Hide tombstones from readers and keep them while older events can replay.",
      "Add a target partition predicate to the `ON` clause only when no batch row, including deletes and replays, can match a key in an excluded partition.",
      "Run a uniqueness test on the target key after every load."
    ],
    antiPatterns: [
      "Plain `INSERT INTO target SELECT * FROM batch` for an incremental load, duplicating every changed row.",
      "MERGE on an undeduplicated source, then turning off the nondeterministic-merge error to make it pass.",
      "Separate `UPDATE` and `INSERT` statements outside one transaction, so readers see half-applied batches.",
      "Unconditional `WHEN MATCHED THEN UPDATE`, letting a late, older record overwrite a newer one."
    ],
    triggerPhrases: [
      "insert or update if exists",
      "duplicate rows after incremental load",
      "merge statement fails on duplicates",
      "upsert into snowflake",
      "keep only the latest version of each record",
      "update existing rows and add new ones"
    ],
    companionTerms: ["idempotency", "qualify-deduplication", "change-data-capture"],
    relatedTerms: ["incremental-materialization", "acid-table-formats", "scd-type-2", "late-arriving-data"],
    promptRule: "Use one atomic MERGE on a deduplicated source. Check operations and versions, and retain deletion versions against replay.",
    promptAvoid: "append INSERTs, split UPDATE plus INSERT, or MERGE on a source with duplicate keys.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "Apply one late, duplicate-laden batch three ways: append duplicates keys, a naive MERGE regresses O-3 and double-inserts O-4, a deduped guarded MERGE leaves one correct row per order.",
      leftTable: {
        name: "dim_orders (target)",
        columns: ["order_id", "status", "updated_at"],
        rows: [
          ["O-1", "placed", "12-01 09:00"],
          ["O-2", "placed", "12-01 09:05"],
          ["O-3", "shipped", "12-01 10:00"]
        ]
      },
      rightTable: {
        name: "batch_1202 (source)",
        columns: ["order_id", "status", "updated_at"],
        rows: [
          ["O-2", "shipped", "12-02 08:00"],
          ["O-3", "placed", "12-01 09:30"],
          ["O-4", "placed", "12-02 08:10"],
          ["O-4", "cancelled", "12-02 08:40"]
        ]
      },
      modes: [
        {
          id: "append",
          label: "INSERT INTO (append)",
          sqlSnippet: "INSERT INTO dim_orders SELECT * FROM batch_1202;",
          outputColumns: ["order_id", "status", "updated_at"],
          outputRows: [
            ["O-1", "placed", "12-01 09:00"],
            ["O-2", "placed", "12-01 09:05"],
            ["O-3", "shipped", "12-01 10:00"],
            ["O-2", "shipped", "12-02 08:00"],
            ["O-3", "placed", "12-01 09:30"],
            ["O-4", "placed", "12-02 08:10"],
            ["O-4", "cancelled", "12-02 08:40"]
          ],
          status: "error",
          metricReadout: { label: "Orders with wrong state", value: "3 of 4", delta: "O-2, O-3, O-4 each have 2 rows" },
          highlightRows: [3, 4, 5, 6]
        },
        {
          id: "naiveMerge",
          label: "MERGE, no dedupe or guard",
          sqlSnippet: "MERGE INTO dim_orders t USING batch_1202 s ON t.order_id = s.order_id\nWHEN MATCHED THEN UPDATE SET status = s.status, updated_at = s.updated_at\nWHEN NOT MATCHED THEN INSERT VALUES (s.order_id, s.status, s.updated_at);",
          outputColumns: ["order_id", "status", "updated_at"],
          outputRows: [
            ["O-1", "placed", "12-01 09:00"],
            ["O-2", "shipped", "12-02 08:00"],
            ["O-3", "placed", "12-01 09:30"],
            ["O-4", "placed", "12-02 08:10"],
            ["O-4", "cancelled", "12-02 08:40"]
          ],
          status: "error",
          metricReadout: { label: "Orders with wrong state", value: "2 of 4", delta: "O-3 regressed to an older status; O-4 inserted twice" },
          highlightRows: [2, 3, 4]
        },
        {
          id: "guardedMerge",
          label: "Dedupe + version-guarded MERGE",
          sqlSnippet: "MERGE INTO dim_orders t USING (SELECT * FROM batch_1202 QUALIFY ROW_NUMBER() OVER (PARTITION BY order_id ORDER BY updated_at DESC) = 1) s ON t.order_id = s.order_id\nWHEN MATCHED AND s.updated_at > t.updated_at THEN UPDATE SET status = s.status, updated_at = s.updated_at\nWHEN NOT MATCHED THEN INSERT VALUES (s.order_id, s.status, s.updated_at);",
          outputColumns: ["order_id", "status", "updated_at"],
          outputRows: [
            ["O-1", "placed", "12-01 09:00"],
            ["O-2", "shipped", "12-02 08:00"],
            ["O-3", "shipped", "12-01 10:00"],
            ["O-4", "cancelled", "12-02 08:40"]
          ],
          status: "ok",
          metricReadout: { label: "Orders with wrong state", value: "0 of 4", delta: "One row per key, newest version wins" },
          highlightRows: [1, 3]
        }
      ]
    }
  },
  {
    slug: "append-only-event-log",
    term: "Immutable Append-Only Event Log",
    aka: ["event log", "event sourcing", "append-only table", "immutable ledger", "commit log"],
    domain: "data-engineering",
    short: "Record every change as a new immutable event and derive current state from the log instead of updating rows in place.",
    definition: "An append-only event log stores each fact that happened (order placed, item added, refund issued) as a new immutable record with its own id and sequence, and never updates or deletes past entries. Current state becomes a view computed by folding the log, so audits and point-in-time questions come for free and any derived table can be rebuilt by replaying. The cost is that every consumer must deduplicate redelivered events and fold deltas correctly, or it will double-count or misread state.",
    voiceLineage: {
      primaryVoice: "Martin Kleppmann · Event Logs",
      voiceId: "martin-kleppmann",
      traditionNote: "Draws on the log-centric view of data systems, where an ordered immutable sequence of events is the source of truth and tables, caches and indexes are materialized views derived from it."
    },
    typicalValues: [
      "Every event carries a unique `event_id`, an entity key and a per-entity sequence or log offset for ordering",
      "Corrections are new compensating events (refund, reversal), never UPDATE or DELETE on history",
      "Current-state views order by sequence or offset, not by ingestion time"
    ],
    implementationNotes: [
      "Model the table as `(event_id, entity_id, event_type, payload, event_ts, seq)` and grant writers INSERT only.",
      "Deduplicate redelivered events on `event_id` before folding: `QUALIFY ROW_NUMBER() OVER (PARTITION BY event_id ORDER BY seq) = 1`.",
      "Fold delta events with `SUM` per entity; for snapshot-style events take the latest per entity by `seq`.",
      "Rebuild derived tables by replaying the log when logic changes, instead of patching them in place.",
      "Decide up front how erasure requests are honored (crypto-shredding or tombstones plus compaction)."
    ],
    antiPatterns: [
      "Summing amounts straight over the log without deduplicating redelivered events.",
      "Treating the latest event per key as current state when events are deltas, not snapshots.",
      "Picking the latest version by `MAX(event_ts)`, which breaks when events share a timestamp or arrive out of order.",
      "Fixing a bad event with an in-place UPDATE, destroying the audit trail the log exists to keep."
    ],
    triggerPhrases: [
      "keep full history of changes",
      "audit trail of every update",
      "event sourcing for orders",
      "rebuild state from events",
      "never overwrite records",
      "order totals double counted from events"
    ],
    companionTerms: ["change-data-capture", "exactly-once-semantics", "qualify-deduplication"],
    relatedTerms: ["write-ahead-log", "outbox-pattern", "time-travel-snapshots", "bi-temporal-modeling", "activity-schema"],
    promptRule: "Append immutable events with a unique id and sequence, dedupe on event_id, then fold deltas per entity to derive state.",
    promptAvoid: "in-place updates to history, or aggregating raw events without dedupe.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "Fold one order event log three ways: summing raw events double-counts a redelivered event, taking only the latest event misreads deltas as state, deduping then summing gives 140.",
      leftTable: {
        name: "order_events",
        columns: ["event_id", "order_id", "event_type", "amount", "seq"],
        rows: [
          ["e1", "O-1", "placed", 80, 1],
          ["e2", "O-1", "item_added", 20, 2],
          ["e2", "O-1", "item_added", 20, 2],
          ["e3", "O-2", "placed", 50, 1],
          ["e4", "O-2", "refunded", -50, 2],
          ["e5", "O-3", "placed", 40, 1]
        ]
      },
      modes: [
        {
          id: "rawSum",
          label: "SUM over raw log",
          sqlSnippet: "SELECT order_id, SUM(amount) AS order_value FROM order_events GROUP BY 1;",
          outputColumns: ["order_id", "order_value"],
          outputRows: [
            ["O-1", 120],
            ["O-2", 0],
            ["O-3", 40]
          ],
          status: "error",
          metricReadout: { label: "Total order value", value: "160", delta: "+20 from redelivered e2" },
          highlightRows: [0]
        },
        {
          id: "latestOnly",
          label: "Latest event per order",
          sqlSnippet: "SELECT order_id, event_type, amount AS order_value FROM order_events\nQUALIFY ROW_NUMBER() OVER (PARTITION BY order_id ORDER BY seq DESC) = 1;",
          outputColumns: ["order_id", "event_type", "order_value"],
          outputRows: [
            ["O-1", "item_added", 20],
            ["O-2", "refunded", -50],
            ["O-3", "placed", 40]
          ],
          status: "error",
          metricReadout: { label: "Total order value", value: "10", delta: "Deltas misread as current state" },
          highlightRows: [0, 1]
        },
        {
          id: "dedupeFold",
          label: "Dedupe on event_id, then fold",
          sqlSnippet: "WITH e AS (SELECT * FROM order_events QUALIFY ROW_NUMBER() OVER (PARTITION BY event_id ORDER BY seq) = 1)\nSELECT order_id, SUM(amount) AS order_value FROM e GROUP BY 1;",
          outputColumns: ["order_id", "order_value"],
          outputRows: [
            ["O-1", 100],
            ["O-2", 0],
            ["O-3", 40]
          ],
          status: "ok",
          metricReadout: { label: "Total order value", value: "140", delta: "Each event counted exactly once" }
        }
      ]
    }
  },
  {
    slug: "acid-table-formats",
    term: "Open ACID Table Formats (Iceberg / Delta)",
    aka: ["apache iceberg", "delta lake", "apache hudi", "open table format", "lakehouse table format"],
    domain: "data-engineering",
    short: "A metadata layer over Parquet files in object storage that adds atomic commits, snapshots and schema evolution.",
    definition: "Open table formats such as Apache Iceberg, Delta Lake and Apache Hudi turn a directory of Parquet files into a transactional table by tracking which files belong to each committed snapshot in a metadata log. That gives object storage atomic multi-file commits, isolation between concurrent readers and writers, MERGE and DELETE, schema and partition evolution, and time travel, while letting several engines read the same data. The trade-off against a managed warehouse table is operational: someone must run compaction, snapshot expiry and orphan-file cleanup, and pick a catalog every engine agrees on.",
    voiceLineage: {
      primaryVoice: "Joe Reis · Lakehouse Architecture",
      voiceId: "joe-reis",
      traditionNote: "Part of the lakehouse branch of the lifecycle, which moves warehouse guarantees such as atomic commits and schema enforcement into open file and metadata standards so storage outlives any single engine."
    },
    typicalValues: [
      "Iceberg expires snapshots older than 5 days by default (`history.expire.max-snapshot-age-ms`); Delta's VACUUM retention defaults to 7 days",
      "Target data files commonly in the 128 MB to 1 GB range; streaming writers need scheduled compaction to avoid small files",
      "Copy-on-write suits read-heavy tables with rare updates; merge-on-read suits frequent row-level changes at the cost of read-time merging"
    ],
    implementationNotes: [
      "Pick one catalog (an Iceberg REST catalog, Glue, Unity Catalog) as the source of truth so every engine resolves the same current snapshot.",
      "Schedule maintenance: `rewrite_data_files` or `OPTIMIZE` for compaction, `expire_snapshots` or `VACUUM` for retention, plus orphan-file removal.",
      "Use the format's `MERGE INTO` for upserts and set copy-on-write or merge-on-read per table based on update frequency.",
      "Use partition transforms (`PARTITIONED BY (days(event_ts))` in Iceberg) so queries never depend on the physical layout.",
      "Pin reproducible reads to a snapshot id or version instead of the moving head."
    ],
    antiPatterns: [
      "Writing Parquet files directly into a table directory, bypassing the commit log so readers miss them or see torn writes.",
      "Never expiring snapshots, so metadata and storage grow without bound.",
      "Running VACUUM with a retention shorter than the longest-running reader or stream lag, breaking in-flight queries.",
      "Two engines registering the same table in different catalogs and diverging on the current snapshot."
    ],
    triggerPhrases: [
      "iceberg or delta for our lake",
      "parquet files on s3 need updates and deletes",
      "concurrent writers corrupting the data lake",
      "choose a lakehouse table format",
      "add merge support to the data lake",
      "query the same table from spark and snowflake"
    ],
    companionTerms: ["time-travel-snapshots", "compaction-small-files", "compute-storage-separation"],
    relatedTerms: ["lakehouse-architecture", "upsert-merge-semantics", "schema-on-read-vs-write", "medallion-architecture"],
    promptRule: "Write lake tables through an open table format and a single catalog, and schedule compaction and snapshot expiry.",
    promptAvoid: "raw Parquet directories with hand-rolled overwrites, or a table format with no maintenance plan.",
    demoConfig: {
      archetype: "architecture-tradeoff-dial",
      caption: "Weigh multi-engine access, row-level updates, operational load and streaming fit to see when Iceberg, Delta, Hudi or a managed warehouse table fits, and why raw Parquet rarely does.",
      axes: ["Multi-engine interoperability", "Row-level update efficiency", "Operational simplicity", "Streaming ingest fit"],
      options: [
        { id: "rawParquet", label: "Raw Parquet directories", scores: [70, 5, 60, 30], bestFor: "Write-once archives that are only ever read in full", avoidWhen: "Anything needs updates, deletes or concurrent writers" },
        { id: "iceberg", label: "Apache Iceberg", scores: [95, 70, 50, 70], bestFor: "One table shared by several engines through a common catalog", avoidWhen: "Nobody owns compaction and snapshot expiry" },
        { id: "delta", label: "Delta Lake", scores: [75, 75, 65, 75], bestFor: "Spark-centric lakehouses with frequent MERGE workloads", avoidWhen: "Most readers are engines with weaker Delta support" },
        { id: "hudi", label: "Apache Hudi", scores: [60, 85, 40, 90], bestFor: "High-volume record-level upsert streams with indexed keys", avoidWhen: "The team wants the simplest operational footprint" },
        { id: "managed", label: "Managed warehouse table", scores: [30, 80, 95, 60], bestFor: "A single warehouse engine and a small platform team", avoidWhen: "Other engines must read the data without copying it" }
      ],
      presets: [
        { id: "sparkMerge", label: "Spark lakehouse with frequent MERGEs", recommendedOptionId: "delta", rationale: "Balanced update efficiency, streaming support and tooling make Delta the lowest-friction choice when Spark does most reads and writes." },
        { id: "multiEngine", label: "Spark, Trino and Snowflake read one table", recommendedOptionId: "iceberg", rationale: "Broad engine support behind one catalog lets each engine read the same snapshot without copies." },
        { id: "upsertStream", label: "CDC stream upserting millions of keys", recommendedOptionId: "hudi", rationale: "Record-level indexing and merge-on-read are built for continuous keyed upserts." },
        { id: "smallTeam", label: "Small team, one warehouse engine", recommendedOptionId: "managed", rationale: "If no other engine needs the files, a managed table removes compaction and catalog work entirely." }
      ]
    }
  },
  {
    slug: "time-travel-snapshots",
    term: "Table Snapshots & Time Travel",
    aka: ["time travel", "table snapshot", "AT / BEFORE query", "versioned table", "point-in-time restore"],
    domain: "data-engineering",
    short: "Querying or restoring a table as it existed at an earlier version or timestamp, within a retention window.",
    definition: "Warehouses and open table formats keep the files behind earlier table versions for a retention window, so you can query a table as of a timestamp or snapshot id, diff two versions, or restore after a bad write. That turns many incidents from a full reload into a quick metadata rollback, and it makes reads reproducible by pinning a model or training set to a snapshot. It is not a backup: the window is bounded, retention cleanup permanently removes older versions, and in Snowflake rebuilding a table with `CREATE OR REPLACE` severs live-table history (whereas Delta Lake and Iceberg preserve prior snapshots).",
    voiceLineage: {
      primaryVoice: "Joe Reis · Lakehouse Storage",
      voiceId: "joe-reis",
      traditionNote: "Comes from the lakehouse storage tradition, where immutable data files plus versioned metadata make every commit addressable, so recovery and reproducibility become metadata operations rather than reloads."
    },
    typicalValues: [
      "Snowflake time travel defaults to 1 day and can be raised to as much as 90 days on Enterprise edition and above",
      "BigQuery's time travel window is 7 days by default and configurable between 2 and 7 days",
      "Delta and Iceberg history lasts until VACUUM or snapshot expiry removes it (defaults of 7 and 5 days respectively)"
    ],
    implementationNotes: [
      "Before a risky backfill or MERGE, record the current version (`DESCRIBE HISTORY` in Delta, the `snapshots` metadata table in Iceberg, a timestamp in Snowflake).",
      "Diff before restoring: `SELECT * FROM fct_orders AT(OFFSET => -3600) EXCEPT SELECT * FROM fct_orders`.",
      "Roll back with `RESTORE TABLE fct_orders TO VERSION AS OF 41` (Delta), `CALL system.rollback_to_snapshot(...)` (Iceberg) or a zero-copy `CLONE ... AT(TIMESTAMP => ...)` (Snowflake).",
      "After a rollback, rebuild every downstream model that read the bad version.",
      "Set retention to cover your incident-detection lag, and keep real backups for anything older."
    ],
    antiPatterns: [
      "Recovering from a bad load by rerunning the whole pipeline when a snapshot rollback would take seconds.",
      "Assuming time travel reaches last month after VACUUM or snapshot expiry has already run.",
      "Rolling back a table without rebuilding downstream models built from the bad version.",
      "Rebuilding Snowflake tables with `CREATE OR REPLACE` on every run, which replaces the table object and severs point-in-time queries on the live table (unlike Delta Lake and Iceberg, which preserve prior snapshots)."
    ],
    triggerPhrases: [
      "undo a bad load",
      "restore table to yesterday",
      "someone deleted rows by mistake",
      "query table as of last week",
      "roll back a bad merge",
      "what did this table look like before the backfill"
    ],
    companionTerms: ["acid-table-formats", "backfill", "blue-green-wap-deploy"],
    relatedTerms: ["append-only-event-log", "idempotency", "bi-temporal-modeling", "data-diff-pr-validation"],
    promptRule: "Record the snapshot before risky writes, diff against it, and on failure roll back and rebuild downstream models.",
    promptAvoid: "treating time travel as a backup, or rebuilding tables in ways that sever their history.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "A bad MERGE lands as fct_orders v42; compare a full reload, a restore to v41 with targeted rebuilds, and a restore attempted after retention already removed v41.",
      nodes: [
        { id: "stg", label: "stg_orders", layer: "Staging" },
        { id: "fct", label: "fct_orders", layer: "Mart" },
        { id: "rev", label: "daily_revenue", layer: "Mart" },
        { id: "feat", label: "churn_features", layer: "ML" },
        { id: "dash", label: "exec_dashboard", layer: "Serving" }
      ],
      edges: [
        { from: "stg", to: "fct" },
        { from: "fct", to: "rev" },
        { from: "fct", to: "feat" },
        { from: "rev", to: "dash" }
      ],
      scenarios: [
        {
          id: "badWrite",
          label: "Bad MERGE lands (v42)",
          nodeStates: { stg: "healthy", fct: "failed", rev: "degraded", feat: "degraded", dash: "degraded" },
          summaryMetric: { label: "fct_orders state", value: "v42 · 12,400 rows with doubled amount" },
          explanation: "A MERGE with a bad join doubles amount on 12,400 rows; daily_revenue, churn_features and the exec dashboard all pick it up on their next run."
        },
        {
          id: "fullReload",
          label: "Recover by full reload",
          nodeStates: { stg: "replaying", fct: "replaying", rev: "replaying", feat: "replaying", dash: "degraded" },
          summaryMetric: { label: "Recovery path", value: "Rebuild from staging: hours of compute" },
          explanation: "Without using history, the fix is to reprocess every order from staging and rebuild everything downstream, while the dashboard stays wrong."
        },
        {
          id: "restore",
          label: "Restore v41 + rebuild dependents",
          nodeStates: { stg: "healthy", fct: "healthy", rev: "replaying", feat: "replaying", dash: "replaying" },
          summaryMetric: { label: "Recovery path", value: "Metadata restore + 2 targeted rebuilds" },
          explanation: "RESTORE TABLE fct_orders TO VERSION AS OF 41 is a metadata commit; only the two direct dependents rebuild, and the dashboard refreshes once daily_revenue lands."
        },
        {
          id: "expired",
          label: "Restore after retention expired",
          nodeStates: { stg: "replaying", fct: "failed", rev: "degraded", feat: "degraded", dash: "degraded" },
          summaryMetric: { label: "Recovery path", value: "v41 files vacuumed: full reload required" },
          explanation: "The bug was noticed 9 days later; VACUUM's 7-day retention had already deleted v41's data files, so time travel cannot help and staging must be reprocessed."
        }
      ]
    }
  },
  {
    slug: "read-after-write-consistency",
    term: "Consistency Models & Eventual Consistency",
    aka: ["eventual consistency", "read-after-write", "read your writes", "strong consistency", "replica lag"],
    domain: "data-engineering",
    short: "What a read is guaranteed to see after a write: the latest value, your own writes, or eventually converging replicas.",
    definition: "A consistency model is the contract between writers and readers about which writes a read can observe. Linearizable or strong consistency makes the system behave like a single copy; read-your-writes guarantees a client sees its own updates; eventual consistency only promises replicas converge once writes stop, so a read from a lagging replica can return stale or out-of-order data. Pipelines run into this when they extract from database read replicas, check a search index or cache right after writing, or consume from systems whose metadata lags the write.",
    voiceLineage: {
      primaryVoice: "Martin Kleppmann · Replication",
      voiceId: "martin-kleppmann",
      traditionNote: "Rooted in distributed-data replication theory, which treats consistency as a spectrum of guarantees, each paid for with latency, availability or coordination cost."
    },
    typicalValues: [
      "Read replicas are usually asynchronous, so lag ranges from milliseconds to minutes under load; measure it rather than assume it",
      "Amazon S3 has provided strong read-after-write consistency for object writes and listings since December 2020",
      "Reads that must see a just-committed write go to the primary, or wait until the replica has replayed past that write's log position"
    ],
    implementationNotes: [
      "Extract from a Postgres replica only with a lag check (`now() - pg_last_xact_replay_timestamp()`) and a high-water mark that trails it.",
      "For read-your-writes in apps, pin a session to the primary briefly after it writes, or carry the commit LSN and wait for the replica to reach it.",
      "Make consumers tolerate reordering by upserting on key with a version column instead of trusting arrival order.",
      "Record each source's consistency guarantee and expected replica lag in its data contract."
    ],
    antiPatterns: [
      "Incremental extracts from a lagging replica with `updated_at > last_run`, permanently skipping rows committed during the lag.",
      "Writing to a database, immediately reading a cache or search index to confirm, then retrying on the stale miss and double-writing.",
      "Assuming a replicated cluster is strongly consistent because it is sold as one product.",
      "Forcing strong reads on every analytic query, paying latency where slightly stale data is harmless."
    ],
    triggerPhrases: [
      "data missing right after insert",
      "read replica returns stale data",
      "user updated profile but still sees old value",
      "extract from replica is missing rows",
      "eventual consistency issues",
      "writes not visible immediately"
    ],
    companionTerms: ["change-data-capture", "outbox-pattern", "freshness-sla"],
    relatedTerms: ["write-ahead-log", "exactly-once-semantics", "late-arriving-data", "oltp-vs-olap"],
    promptRule: "State the consistency guarantee each read needs and route it to the primary, a lag-checked replica, or an eventual store accordingly.",
    promptAvoid: "assuming replicas, caches or indexes reflect a write the moment it commits.",
    demoConfig: {
      archetype: "architecture-tradeoff-dial",
      caption: "Pick a read path per workload: strong reads buy freshness with latency and availability, eventual replicas buy scale with staleness, session or lag-bounded reads sit between.",
      axes: ["Read freshness", "Low read latency", "Write availability", "Read scale-out"],
      options: [
        { id: "strong", label: "Strong (primary or quorum reads)", scores: [100, 45, 40, 30], bestFor: "Balances, inventory reservations, anything that must never show a stale value", avoidWhen: "High-volume reads can tolerate seconds of staleness" },
        { id: "readYourWrites", label: "Read-your-writes (session pinning)", scores: [80, 75, 75, 65], bestFor: "Users who must see their own edits immediately", avoidWhen: "Different users must all see one global latest value" },
        { id: "boundedStaleness", label: "Bounded staleness (replica + lag check)", scores: [65, 85, 85, 85], bestFor: "Analytics extracts and reports from OLTP replicas", avoidWhen: "The lag bound cannot be measured or enforced" },
        { id: "eventual", label: "Eventual (async replicas, caches)", scores: [30, 95, 95, 95], bestFor: "Catalog pages, feeds and counters where staleness is harmless", avoidWhen: "Readers act on the value as if it were current" }
      ],
      presets: [
        { id: "extract", label: "Warehouse extract from an OLTP database", recommendedOptionId: "boundedStaleness", rationale: "Read from a replica to protect the primary, but trail the high-water mark behind measured replica lag so no committed row is skipped." },
        { id: "transfer", label: "Account balance shown after a transfer", recommendedOptionId: "strong", rationale: "A stale balance invites double-spending, so freshness outweighs read latency here." },
        { id: "profileEdit", label: "User edits a profile, then reloads", recommendedOptionId: "readYourWrites", rationale: "Only the writer needs to see the change instantly; pinning that session keeps everyone else on fast replicas." },
        { id: "catalog", label: "Product catalog page reads", recommendedOptionId: "eventual", rationale: "Seconds of staleness are invisible to shoppers, while scale-out and latency drive the experience." }
      ]
    }
  },
  {
    slug: "outbox-pattern",
    term: "Transactional Outbox Pattern",
    aka: ["outbox table", "transactional outbox", "dual-write problem", "outbox relay"],
    domain: "data-engineering",
    short: "Write the business row and its event in one database transaction, then relay the event to the broker afterward.",
    definition: "The outbox pattern avoids the dual-write problem, where a service commits to its database and separately publishes to a broker, and a crash between the two leaves them disagreeing. Instead the service inserts the event into an outbox table in the same local transaction as the business change, and a relay, often log-based CDC such as Debezium, publishes outbox rows to the broker. Delivery becomes at-least-once and in commit order, so consumers must still deduplicate on the event id.",
    voiceLineage: {
      primaryVoice: "Martin Kleppmann · Distributed Systems",
      voiceId: "martin-kleppmann",
      traditionNote: "Follows the distributed-systems principle of deriving downstream state from one durable log instead of coordinating two writes, so the database commit is the single atomic source of truth."
    },
    typicalValues: [
      "Outbox columns: `event_id`, `aggregate_type`, `aggregate_id`, `event_type`, `payload`, `created_at`",
      "Broker message key = `aggregate_id`, so all events for one entity stay ordered within a partition",
      "With a log-based relay, outbox rows can be deleted right after insert; with a polling relay, prune published rows on a schedule"
    ],
    implementationNotes: [
      "In one transaction: `INSERT INTO orders ...; INSERT INTO outbox (event_id, aggregate_id, event_type, payload) VALUES (...); COMMIT;`.",
      "Relay with log-based CDC (Debezium's outbox event router) rather than a polling query, to preserve commit order and avoid missed rows.",
      "Key broker messages by aggregate id and carry the event id for consumer dedupe.",
      "Make consumers idempotent by recording processed `event_id`s or upserting by key with a version check.",
      "Version the payload schema in a registry and treat the outbox shape as a data contract."
    ],
    antiPatterns: [
      "Publishing to Kafka in the request handler after the database commit, losing the event whenever the process dies in between.",
      "Publishing before committing, so consumers act on orders that later roll back.",
      "Polling the outbox with `WHERE created_at > :last`, missing rows from transactions that commit out of timestamp order.",
      "Consumers that assume exactly-once delivery from the relay and double-apply redelivered events."
    ],
    triggerPhrases: [
      "publish event after saving to database",
      "kafka and postgres out of sync",
      "events lost when service crashes",
      "dual write problem",
      "reliably emit domain events",
      "order saved but event never sent"
    ],
    companionTerms: ["change-data-capture", "exactly-once-semantics", "idempotency"],
    relatedTerms: ["append-only-event-log", "write-ahead-log", "cdc-log-vs-query-polling", "dead-letter-queue", "data-contract"],
    promptRule: "Insert the event into an outbox table in the same transaction as the state change, and relay it to the broker via CDC.",
    promptAvoid: "dual writes to the database and the broker from application code.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "Crash the order service mid-request and compare dual writes, publish-before-commit and the outbox: only the outbox keeps the database and topic in agreement.",
      nodes: [
        { id: "svc", label: "order service", layer: "App" },
        { id: "orders", label: "orders table", layer: "OLTP" },
        { id: "outbox", label: "outbox table", layer: "OLTP" },
        { id: "relay", label: "CDC relay", layer: "Relay" },
        { id: "topic", label: "orders topic", layer: "Broker" },
        { id: "billing", label: "billing consumer", layer: "Consumer" }
      ],
      edges: [
        { from: "svc", to: "orders" },
        { from: "svc", to: "outbox" },
        { from: "svc", to: "topic" },
        { from: "outbox", to: "relay" },
        { from: "relay", to: "topic" },
        { from: "topic", to: "billing" }
      ],
      scenarios: [
        {
          id: "dualWrite",
          label: "Dual write, crash after commit",
          nodeStates: { svc: "failed", orders: "healthy", outbox: "skipped", relay: "skipped", topic: "degraded", billing: "degraded" },
          summaryMetric: { label: "Orders without an event", value: "312 after one pod crash" },
          explanation: "The handler commits each order, then publishes directly to the topic; a pod crash between the two leaves 312 committed orders that billing never hears about."
        },
        {
          id: "publishFirst",
          label: "Publish first, commit rolls back",
          nodeStates: { svc: "failed", orders: "healthy", outbox: "skipped", relay: "skipped", topic: "degraded", billing: "failed" },
          summaryMetric: { label: "Phantom events", value: "47 orders billed but never committed" },
          explanation: "Events go out before the transaction commits; when 47 commits roll back on a constraint error, billing has already charged orders that do not exist."
        },
        {
          id: "outbox",
          label: "Outbox + CDC relay",
          nodeStates: { svc: "healthy", orders: "healthy", outbox: "healthy", relay: "healthy", topic: "healthy", billing: "healthy" },
          summaryMetric: { label: "Orders without an event", value: "0" },
          explanation: "The order row and its outbox row commit atomically; the relay reads them from the write-ahead log in commit order, so every committed order is published and no rolled-back one is."
        },
        {
          id: "relayRestart",
          label: "Outbox, relay restarts mid-batch",
          nodeStates: { svc: "healthy", orders: "healthy", outbox: "healthy", relay: "replaying", topic: "degraded", billing: "healthy" },
          summaryMetric: { label: "Duplicates applied", value: "0 (58 redelivered, deduped on event_id)" },
          explanation: "The relay resumes from its last committed log offset and republishes 58 events; billing skips event_ids it has already processed."
        }
      ]
    }
  },
  {
    slug: "cdc-log-vs-query-polling",
    term: "Log-Based CDC vs. Query-Based Polling",
    aka: ["log-based cdc", "query-based cdc", "updated_at polling", "debezium vs polling", "incremental extract"],
    domain: "data-engineering",
    short: "Reading changes from the database's transaction log versus repeatedly querying tables for recently updated rows.",
    definition: "Query-based capture polls a source table with a predicate such as updated_at greater than the last high-water mark, which is easy to set up but misses hard deletes, collapses intermediate updates between polls, and depends on every writer maintaining the timestamp. Log-based CDC tails the database's write-ahead log or binlog and emits every insert, update and delete in commit order with low latency and little load on the tables. Its cost is operational: replication privileges, replication slots or binlog retention that must be monitored, and a plan for initial snapshots and schema changes.",
    voiceLineage: {
      primaryVoice: "Martin Kleppmann · Change Data Capture",
      secondaryVoice: "Joe Reis · Ingestion Patterns",
      voiceId: "martin-kleppmann",
      traditionNote: "Bridges the event-log view of databases, where the replication log is the authoritative change stream, with lifecycle ingestion practice that weighs source impact, completeness and operational burden."
    },
    typicalValues: [
      "Polling intervals commonly 5–60 minutes; every change between polls collapses into the latest version",
      "Postgres logical replication slots retain WAL until consumed, so a stalled slot can fill the primary's disk; alert on slot lag",
      "Overlap the polling high-water mark by a safety window (commonly a few minutes) to catch late-committing transactions, then dedupe"
    ],
    implementationNotes: [
      "Polling: `WHERE updated_at > :hwm - INTERVAL '10 minutes'` with an index on `updated_at`, then MERGE on the primary key.",
      "Under polling, detect hard deletes with soft-delete flags or a periodic full primary-key comparison.",
      "Log-based: set `wal_level = logical` (Postgres) or `binlog_format = ROW` (MySQL), create a dedicated replication user and slot, and run Debezium or a managed connector.",
      "Monitor replication slot lag and connector health, and drop abandoned slots.",
      "Take a consistent initial snapshot, then stream from the log position recorded at snapshot time."
    ],
    antiPatterns: [
      "Polling on an `updated_at` column that some writers never set, silently skipping their changes.",
      "Using `> last_max` with no overlap, missing rows from transactions that committed after the poll but carry earlier timestamps.",
      "Presenting updated_at polling as complete CDC when it cannot see deletes.",
      "Leaving a replication slot attached to a stopped connector until retained WAL fills the primary's disk."
    ],
    triggerPhrases: [
      "incremental load misses deleted rows",
      "updated_at based extraction",
      "should we use debezium",
      "replicate postgres to the warehouse",
      "extract only changed rows from mysql",
      "replication slot filling disk"
    ],
    companionTerms: ["change-data-capture", "upsert-merge-semantics", "write-ahead-log"],
    relatedTerms: ["outbox-pattern", "late-arriving-data", "read-after-write-consistency", "batch-vs-streaming"],
    promptRule: "Use log-based CDC when deletes, intermediate states or low latency matter; otherwise give polling an overlap window and explicit delete handling.",
    promptAvoid: "updated_at polling presented as complete CDC, or unmonitored replication slots.",
    demoConfig: {
      archetype: "architecture-tradeoff-dial",
      caption: "Compare updated_at polling, polling plus full key diffs, and WAL-based CDC on completeness, source load, latency and setup effort; deletes and intermediate updates are where polling falls short.",
      axes: ["Change completeness", "Low source impact", "Low latency", "Setup simplicity"],
      options: [
        { id: "poll", label: "Query polling on updated_at", scores: [40, 50, 30, 95], bestFor: "Small, append-mostly tables refreshed a few times a day", avoidWhen: "Rows are hard-deleted or intermediate states matter" },
        { id: "pollDiff", label: "Polling + periodic full key diff", scores: [70, 30, 30, 75], bestFor: "Sources where replication access is impossible but deletes must be caught", avoidWhen: "Tables are large enough that full key scans hurt the source" },
        { id: "logCdc", label: "Log-based CDC (WAL / binlog)", scores: [95, 85, 90, 40], bestFor: "Mirroring OLTP tables with deletes, low latency and full change history", avoidWhen: "No one can monitor slots, connectors and schema changes" }
      ],
      presets: [
        { id: "mirror", label: "Mirror an OLTP database into the warehouse", recommendedOptionId: "logCdc", rationale: "Every insert, update and delete arrives in commit order with minimal load on production tables." },
        { id: "reference", label: "Small reference table refreshed nightly", recommendedOptionId: "poll", rationale: "Rare changes and no deletes make the operational cost of log-based capture hard to justify." },
        { id: "noReplication", label: "Legacy source, no replication access, deletes matter", recommendedOptionId: "pollDiff", rationale: "Without log access, a scheduled key comparison is the only way to see hard deletes; accept the extra source load." }
      ]
    }
  },
  {
    slug: "compute-storage-separation",
    term: "Separation of Compute and Storage",
    aka: ["decoupled compute and storage", "elastic warehouses", "virtual warehouses", "shared-storage architecture"],
    domain: "data-engineering",
    short: "Data lives once in shared object storage while independently sized compute clusters start, scale and pause on demand.",
    definition: "Cloud warehouses and lakehouses store data once in durable object storage and attach independent compute clusters that read it, so storage grows without buying compute and each workload gets its own right-sized, pausable cluster. Isolation keeps a heavy backfill from slowing executive dashboards, and auto-suspend means idle clusters consume no compute credits. The trade-offs are cold caches after resume, network reads instead of local disk, and spend that grows quietly with every cluster teams leave running.",
    voiceLineage: {
      primaryVoice: "Joe Reis · Cloud Data Architecture",
      voiceId: "joe-reis",
      traditionNote: "Reflects the cloud architecture shift in the lifecycle from coupled shared-nothing appliances to elastic compute over shared storage, which turns capacity planning into workload isolation and cost governance."
    },
    typicalValues: [
      "One warehouse or cluster per workload class (ELT, BI, data science) so none queues behind another",
      "Auto-suspend commonly 60–300 seconds for BI and ad hoc warehouses; longer when cache warmth matters",
      "Each Snowflake warehouse size step doubles credit consumption while running, so resize only when the profile shows spill or the workload is too big for the size"
    ],
    implementationNotes: [
      "Create one warehouse per workload: `CREATE WAREHOUSE transform_wh WAREHOUSE_SIZE = 'MEDIUM' AUTO_SUSPEND = 60 AUTO_RESUME = TRUE`.",
      "Use multi-cluster scale-out for BI concurrency spikes instead of a permanently larger size.",
      "Attach resource monitors or budgets with credit quotas and alerts to every warehouse.",
      "Tag queries by job and team (`ALTER SESSION SET QUERY_TAG = ...`) so credit usage can be attributed.",
      "Keep shared data in an open table format when several engines need it, so the compute choice stays independent of storage."
    ],
    antiPatterns: [
      "One shared, always-on large warehouse for ELT, BI and notebooks, so a backfill queues every dashboard.",
      "Auto-suspend disabled or set to hours, burning credits on idle clusters.",
      "Sizing up a warehouse to fix concurrency queuing that multi-cluster scale-out would solve.",
      "Copying the same data into every team's cluster instead of sharing one storage layer."
    ],
    triggerPhrases: [
      "dashboards slow during etl runs",
      "warehouse credits keep climbing",
      "separate warehouse for bi and transforms",
      "idle cluster still burning credits",
      "scale compute without moving data",
      "queries queued behind a backfill"
    ],
    companionTerms: ["query-cost-attribution", "acid-table-formats", "shuffling-network-spill"],
    relatedTerms: ["lakehouse-architecture", "columnar-vs-row-storage", "oltp-vs-olap", "data-skew-hot-partition"],
    promptRule: "Isolate workloads on separately sized, auto-suspending compute over shared storage, with credit budgets and query tags.",
    promptAvoid: "one always-on shared cluster, or sizing up to fix queuing or skew.",
    demoConfig: {
      archetype: "architecture-tradeoff-dial",
      caption: "Set priorities for isolation, credit efficiency, cache warmth and simplicity to see when per-workload warehouses, serverless compute or a coupled cluster fits; cost is in credits, not currency.",
      axes: ["Workload isolation", "Credit efficiency", "Cache warmth", "Operational simplicity"],
      options: [
        { id: "coupled", label: "Coupled shared-nothing cluster", scores: [25, 35, 95, 60], bestFor: "Steady, round-the-clock serving where a hot local cache dominates latency", avoidWhen: "Load is bursty or workloads compete for the same nodes" },
        { id: "sharedAlwaysOn", label: "One always-on shared warehouse", scores: [20, 30, 85, 85], bestFor: "A single small team with one light workload", avoidWhen: "ELT and BI run at the same time" },
        { id: "perWorkload", label: "Warehouse per workload, auto-suspend", scores: [90, 85, 45, 70], bestFor: "Mixed ELT, BI and notebook workloads on one platform", avoidWhen: "Nobody owns warehouse sizing and credit budgets" },
        { id: "serverless", label: "Serverless per-query compute", scores: [80, 80, 30, 95], bestFor: "Spiky, infrequent ad hoc queries with no capacity planning", avoidWhen: "Latency-sensitive dashboards need a warm cache" }
      ],
      presets: [
        { id: "mixed", label: "ELT, BI and notebooks on one platform", recommendedOptionId: "perWorkload", rationale: "Separate auto-suspending warehouses stop backfills from queuing dashboards and charge credits only while each workload runs." },
        { id: "spiky", label: "A few ad hoc queries scattered through the day", recommendedOptionId: "serverless", rationale: "Paying credits per query avoids idle clusters and removes sizing decisions entirely." },
        { id: "steadyServing", label: "Round-the-clock low-latency serving", recommendedOptionId: "coupled", rationale: "Constant load never idles the cluster, so cache warmth matters more than elasticity." }
      ]
    }
  },
  {
    slug: "cursor-vs-offset-pagination",
    term: "Cursor vs. Offset Pagination",
    aka: ["keyset pagination", "seek pagination", "next_cursor token", "page-number pagination"],
    domain: "data-engineering",
    short: "Page live APIs by cursor or a unique (updated_at, id) keyset; OFFSET skips or repeats rows when data shifts mid-extract.",
    definition: "Offset pagination asks for rows 1,001–2,000 of a sorted result, so any insert or delete ahead of the read position shifts every later row and the extractor silently skips or re-reads records. Cursor (keyset) pagination instead asks for rows after the last seen sort key, usually an opaque provider token or a unique (updated_at, id) pair, so concurrent writes cannot move the page boundary. For extraction from live SaaS APIs or OLTP tables, cursor pagination with a deterministic tie-breaker is the default, and offset is only safe against a frozen snapshot.",
    voiceLineage: {
      primaryVoice: "Joe Reis · Ingestion & Extraction",
      voiceId: "joe-reis",
      traditionNote: "Fits the lifecycle view of ingestion as a contract with a source system that keeps changing underneath the extractor, so every read must name a stable position rather than a row count."
    },
    typicalValues: [
      "Keyset order on a unique pair such as `(updated_at, id)`, never `updated_at` alone",
      "Provider page caps of 100–1,000 records are common; use the documented maximum instead of guessing",
      "Persist the last cursor after each committed page so a crash resumes mid-extract"
    ],
    implementationNotes: [
      "Prefer the provider's opaque `next_cursor` / `starting_after` token over computing `page` or `offset` yourself.",
      "For SQL sources, page with `WHERE (updated_at, id) > (:last_ts, :last_id) ORDER BY updated_at, id LIMIT :n`.",
      "Commit the cursor checkpoint only after the page lands in staging, so a retry re-reads at most one page.",
      "Dedupe on the primary key in staging, since an at-least-once retry can replay the final page."
    ],
    antiPatterns: [
      "Looping `?page=1..N` over an endpoint sorted by `created_at DESC` while new records stream in.",
      "Keyset paging on `updated_at` alone, so rows sharing one timestamp at a page boundary are lost.",
      "Counting total pages up front and stopping at that number even though records were added mid-run.",
      "Using `OFFSET 500000` on a large table, which forces the database to scan and discard every earlier row."
    ],
    triggerPhrases: [
      "api extract missing records",
      "pagination skips rows",
      "duplicate records across pages",
      "offset pagination slow on a big table",
      "how to paginate a rest api in a pipeline",
      "next page token"
    ],
    companionTerms: ["high-watermark-incremental", "idempotency", "api-rate-limit-backoff"],
    relatedTerms: ["checkpoint-restartability", "change-data-capture", "cdc-log-vs-query-polling", "upsert-merge-semantics"],
    promptRule: "Paginate extracts with the provider cursor or a unique (updated_at, id) keyset, and checkpoint the cursor after each committed page.",
    promptAvoid: "OFFSET or page-number loops over data that changes during the extract.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "Extract 48,000 orders while the source keeps writing (40 inserts, 12 deletes mid-run): compare page numbers, a timestamp-only keyset and a unique cursor.",
      nodes: [
        { id: "api", label: "orders API (live writes)", layer: "Source" },
        { id: "pager", label: "paginator", layer: "Ingestion", defaultLatencyMs: 1800 },
        { id: "ckpt", label: "cursor checkpoint", layer: "Orchestration" },
        { id: "stage", label: "stg_orders", layer: "Storage" },
        { id: "recon", label: "source vs staging row count", layer: "Quality" }
      ],
      edges: [
        { from: "api", to: "pager" },
        { from: "pager", to: "ckpt" },
        { from: "pager", to: "stage" },
        { from: "stage", to: "recon" }
      ],
      scenarios: [
        {
          id: "offset",
          label: "?page=N (offset)",
          nodeStates: { api: "healthy", pager: "degraded", ckpt: "healthy", stage: "failed", recon: "failed" },
          summaryMetric: { label: "Rows off vs source", value: "12 skipped, 40 duplicated" },
          explanation: "Inserts ahead of the read position pushed already-read rows onto the next page (40 duplicates), while deletes pulled 12 unread rows back behind it (skipped)."
        },
        {
          id: "tsOnly",
          label: "keyset on updated_at only",
          nodeStates: { api: "healthy", pager: "degraded", ckpt: "healthy", stage: "degraded", recon: "failed" },
          summaryMetric: { label: "Rows off vs source", value: "7 skipped (timestamp ties)" },
          explanation: "A bulk update stamped 9 orders with the same second; `updated_at > :last_ts` dropped the 7 that fell after the page edge."
        },
        {
          id: "keyset",
          label: "keyset on (updated_at, id)",
          nodeStates: { api: "healthy", pager: "healthy", ckpt: "healthy", stage: "healthy", recon: "healthy" },
          summaryMetric: { label: "Rows off vs source", value: "0 skipped, 0 duplicated" },
          explanation: "Each request asks for rows after the last unique key, so writes elsewhere cannot move the boundary; new rows arrive in the next incremental run."
        }
      ]
    }
  },
  {
    slug: "api-rate-limit-backoff",
    term: "Exponential Backoff with Jitter",
    aka: ["retry with jitter", "429 backoff", "full jitter", "Retry-After handling"],
    domain: "data-engineering",
    short: "Retry 429s and 5xx with randomized, growing waits so workers spread out instead of stampeding a throttled API.",
    definition: "When a SaaS API throttles with HTTP 429 or fails with a 5xx, every retry adds load to a system that is already saturated. Exponential backoff doubles the wait after each failure up to a cap, and jitter randomizes each wait so hundreds of workers stop retrying in lockstep. Combined with honoring the Retry-After header and a shared client-side limiter below the published quota, it turns a throttling event into a short slowdown instead of a retry storm or a temporary key ban.",
    voiceLineage: {
      primaryVoice: "Joe Reis · Ingestion & Extraction",
      voiceId: "joe-reis",
      traditionNote: "Reflects the lifecycle stance that source systems are shared, rate-limited dependencies whose limits belong in the ingestion design rather than in an incident review."
    },
    typicalValues: [
      "Full jitter: `sleep = random(0, min(cap, base * 2^attempt))`, base 0.5–1 s, cap 30–60 s",
      "5–8 attempts before parking the request in a retry queue or failing the task",
      "Shared token bucket at 70–80% of the documented quota",
      "Always honor `Retry-After` when the provider sends it"
    ],
    implementationNotes: [
      "Classify errors: retry 429, 502, 503, 504 and timeouts; fail fast on 400, 401, 403 and 404.",
      "Apply full jitter so concurrent workers desynchronize instead of retrying on the same tick.",
      "Share one rate limiter across every worker that uses the same API key, not one per thread.",
      "Make each retried request idempotent (an idempotency key or a GET), so a retried POST cannot create duplicates.",
      "Track attempts and throttle rate per endpoint, and alert when retries exceed a few percent of calls."
    ],
    antiPatterns: [
      "A `while True: try/except: sleep(1)` loop that hammers a throttled endpoint every second.",
      "Exponential backoff without jitter, so 200 workers all retry at exactly 1, 2, 4 and 8 seconds.",
      "Retrying 400 or 401 responses that will never succeed.",
      "Each of 32 parallel workers enforcing the full quota independently, multiplying the real request rate by 32."
    ],
    triggerPhrases: [
      "api returns 429 too many requests",
      "rate limited by the salesforce api",
      "retry loop got our api key banned",
      "how to retry failed api calls",
      "thundering herd on retries",
      "extract job keeps hitting the rate limit"
    ],
    companionTerms: ["cursor-vs-offset-pagination", "idempotency", "concurrency-pools-rate-limits"],
    relatedTerms: ["checkpoint-restartability", "dead-letter-queue", "backpressure", "freshness-sla"],
    promptRule: "Retry only retryable API errors with capped exponential backoff and full jitter, honor Retry-After, and share one rate limiter per API key.",
    promptAvoid: "fixed-interval retry loops, unjittered backoff and per-thread quotas that multiply the real request rate.",
    demoConfig: {
      archetype: "curve-slider-sim",
      caption: "Retries count against the quota: once the attempted rate (first tries plus retries) passes the API limit, throttled calls pile up faster than they clear.",
      xLabel: "Attempted request rate incl. retries (req/s)",
      yLabel: "Mean request latency (ms)",
      xRange: [0, 100],
      yRange: [0, 3000],
      formulaId: "queue-saturation",
      sliders: [
        { id: "capacity", label: "API quota", min: 10, max: 100, step: 5, defaultValue: 50, unit: "req/s" },
        { id: "serviceMs", label: "Server time per call", min: 50, max: 500, step: 50, defaultValue: 200, unit: "ms" },
        { id: "inputRate", label: "Attempted rate (incl. retries)", min: 0, max: 100, step: 1, defaultValue: 30, unit: "req/s" },
        { id: "sloMs", label: "Per-call latency budget", min: 200, max: 3000, step: 100, defaultValue: 1000, unit: "ms" }
      ],
      presets: [
        { label: "Backoff + jitter (60% of quota)", values: { capacity: 50, serviceMs: 200, inputRate: 30, sloMs: 1000 } },
        { label: "Shared limiter at 80% of quota", values: { capacity: 50, serviceMs: 200, inputRate: 40, sloMs: 1000 } },
        { label: "Tight retry loop (retries double the rate)", values: { capacity: 50, serviceMs: 200, inputRate: 75, sloMs: 1000 } },
        { label: "32 workers × full quota each", values: { capacity: 50, serviceMs: 200, inputRate: 100, sloMs: 1000 } }
      ],
      readouts: [
        { id: "utilization", label: "Quota utilization", unit: "%" },
        { id: "latencyAtRate", label: "Latency at attempted rate", unit: "ms" },
        { id: "maxRateAtSlo", label: "Max rate within budget", unit: "req/s" },
        { id: "backlogGrowth", label: "Calls throttled (429)", unit: "req/s" }
      ]
    }
  },
  {
    slug: "high-watermark-incremental",
    term: "High-Watermark Incremental Load",
    aka: ["incremental extract", "watermark column", "last_modified cursor", "delta load"],
    domain: "data-engineering",
    short: "Pull only rows changed since the saved high-water mark, with a (updated_at, id) tie-breaker and an overlap window.",
    definition: "A high-watermark load stores the largest change timestamp it has extracted and next time pulls only rows above it, turning a full-table read into a small delta. A strict `updated_at > :hwm` filter alone silently drops rows that share the boundary timestamp or that commit late carrying an earlier timestamp. A safe version compares a compound (updated_at, id) key, re-reads an overlap window behind the mark, and dedupes by primary key on load.",
    voiceLineage: {
      primaryVoice: "Joe Reis · Ingestion & Extraction",
      voiceId: "joe-reis",
      traditionNote: "Comes from the lifecycle practice of treating incremental ingestion as a resumable cursor over the source, where the saved position must be unambiguous and safe to replay."
    },
    typicalValues: [
      "Overlap window of 5–60 minutes for OLTP sources, sized to the longest open transaction",
      "Filter with `>=` on `(updated_at, id)` plus dedupe, never `>` on a non-unique timestamp alone",
      "Advance the stored watermark only after the load commits"
    ],
    implementationNotes: [
      "Take the next watermark as `MAX(updated_at)` from the extracted batch, not from the wall clock.",
      "Filter with `updated_at >= :hwm - INTERVAL '15 minutes'` and dedupe on the primary key with `ROW_NUMBER()` or MERGE.",
      "Store the watermark in a state table updated in the same transaction as the load.",
      "Confirm the source column is indexed and set on every write, including bulk updates and triggers.",
      "Use CDC instead when hard deletes must be captured, since a watermark query never sees deleted rows."
    ],
    antiPatterns: [
      "`WHERE updated_at > (SELECT MAX(updated_at) FROM target)` with no overlap or tie-breaker.",
      "Setting the next watermark to `NOW()` instead of the maximum value actually read.",
      "Trusting an `updated_at` column the application does not touch on bulk updates.",
      "Expecting a watermark extract to propagate hard deletes."
    ],
    triggerPhrases: [
      "incremental load missing rows",
      "only load new records",
      "rows with the same timestamp dropped",
      "last modified date extract",
      "delta load from postgres",
      "incremental sync skipped updates"
    ],
    companionTerms: ["cursor-vs-offset-pagination", "late-arriving-data", "upsert-merge-semantics"],
    relatedTerms: ["change-data-capture", "cdc-log-vs-query-polling", "idempotency", "incremental-lookback-window"],
    promptRule: "Extract incrementally from a stored (updated_at, id) watermark with an overlap window, dedupe on the primary key, and advance the mark only after commit.",
    promptAvoid: "a bare updated_at > MAX(updated_at) filter or a watermark taken from the wall clock.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "The last run saved a watermark of 10:00:00 after loading 101–102; three ties and one late commit sit at or behind that mark.",
      leftTable: {
        name: "src.orders (watermark = 10:00:00, last id = 102)",
        columns: ["order_id", "updated_at", "status", "in_last_run"],
        rows: [
          [101, "09:59:58", "paid", "yes"],
          [102, "10:00:00", "paid", "yes"],
          [103, "10:00:00", "shipped", "no"],
          [104, "10:00:00", "paid", "no"],
          [105, "10:00:03", "paid", "no"],
          [106, "09:59:59", "refunded", "no (committed 10:00:05)"]
        ]
      },
      modes: [
        {
          id: "strict",
          label: "updated_at > :hwm",
          sqlSnippet: "SELECT order_id, updated_at, status\nFROM src.orders\nWHERE updated_at > '10:00:00';",
          outputColumns: ["order_id", "updated_at", "status"],
          outputRows: [[105, "10:00:03", "paid"]],
          status: "error",
          metricReadout: { label: "Changed rows missed", value: "3 of 4", delta: "103, 104 tied; 106 late commit" }
        },
        {
          id: "tiebreak",
          label: "(updated_at, id) > (:hwm, :last_id)",
          sqlSnippet: "SELECT order_id, updated_at, status\nFROM src.orders\nWHERE (updated_at, order_id) > ('10:00:00', 102)\nORDER BY updated_at, order_id;",
          outputColumns: ["order_id", "updated_at", "status"],
          outputRows: [[103, "10:00:00", "shipped"], [104, "10:00:00", "paid"], [105, "10:00:03", "paid"]],
          status: "warn",
          metricReadout: { label: "Changed rows missed", value: "1 of 4", delta: "106 committed behind the mark" }
        },
        {
          id: "overlap",
          label: "15-min overlap + MERGE dedupe",
          sqlSnippet: "MERGE INTO stg_orders t USING (\n  SELECT * FROM src.orders\n  WHERE updated_at >= TIMESTAMP '10:00:00' - INTERVAL '15 minutes'\n) s ON t.order_id = s.order_id\nWHEN MATCHED AND s.updated_at > t.updated_at THEN UPDATE ...\nWHEN NOT MATCHED THEN INSERT ...;",
          outputColumns: ["order_id", "updated_at", "merge_action"],
          outputRows: [
            [101, "09:59:58", "no-op (already loaded)"],
            [106, "09:59:59", "insert"],
            [102, "10:00:00", "no-op (already loaded)"],
            [103, "10:00:00", "insert"],
            [104, "10:00:00", "insert"],
            [105, "10:00:03", "insert"]
          ],
          status: "ok",
          metricReadout: { label: "Changed rows missed", value: "0 of 4", delta: "re-read rows merge as no-ops" },
          highlightRows: [1, 3, 4, 5]
        }
      ]
    }
  },
  {
    slug: "webhook-deduplication-window",
    term: "Webhook Deduplication Window",
    aka: ["webhook idempotency", "event_id dedupe", "at-least-once webhook delivery", "replayed webhook"],
    domain: "data-engineering",
    short: "Webhook providers retry and reorder deliveries, so key each event by provider ID and drop repeats within a bounded window.",
    definition: "Webhook providers promise at-least-once delivery: a slow response, a timeout or a provider-side retry sends the same event again, sometimes hours later and out of order. A deduplication window records each provider event ID on arrival and discards repeats seen within a retention period that covers the provider's full retry schedule. Ordering is handled separately, by comparing the event's own version or creation time before applying it, because arrival order says nothing about occurrence order.",
    voiceLineage: {
      primaryVoice: "Martin Kleppmann · Ingestion & Extraction",
      voiceId: "martin-kleppmann",
      traditionNote: "Follows the distributed-systems view that an unreliable network forces a choice between losing messages and duplicating them, so receivers must make duplicate delivery harmless."
    },
    typicalValues: [
      "Dedupe retention at least the provider's retry horizon (often up to 72 hours; some providers retry for days)",
      "Unique constraint or `SET NX` on `provider_event_id`, written before any side effect runs",
      "Acknowledge with 2xx within a few seconds and process asynchronously to avoid timeout re-sends"
    ],
    implementationNotes: [
      "Persist the raw payload and event ID to a durable inbox table first, then return 2xx.",
      "Enforce uniqueness with `INSERT ... ON CONFLICT (provider_event_id) DO NOTHING` or a keyed cache with a TTL.",
      "Apply a state change only when the event's version or `created` time is newer than what is stored.",
      "Verify the provider signature before deduping, so forged events cannot poison the dedupe table.",
      "Reconcile against the provider's events API on a schedule, since webhooks can also be dropped."
    ],
    antiPatterns: [
      "Processing the webhook synchronously, timing out, and receiving the same event again while the first attempt still runs.",
      "Deduping on a payload hash, which misses retries whose delivery metadata differs.",
      "A 10-minute dedupe TTL against a provider that retries for three days.",
      "Applying events in arrival order, so a delayed `subscription.updated` overwrites a newer cancellation."
    ],
    triggerPhrases: [
      "duplicate webhook events",
      "stripe webhook received twice",
      "webhooks arriving out of order",
      "idempotent webhook handler",
      "dedupe incoming events",
      "customer charged twice after webhook retry"
    ],
    companionTerms: ["idempotency", "exactly-once-semantics", "poison-pill-quarantine"],
    relatedTerms: ["dead-letter-queue", "event-time-vs-processing-time", "outbox-pattern", "upsert-merge-semantics"],
    promptRule: "Persist webhooks to an inbox keyed by provider event ID with retention covering the full retry horizon, and apply only newer versions.",
    promptAvoid: "synchronous handlers, payload-hash dedupe, short TTLs and arrival-order updates.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "1,200 unique subscription events arrive with provider retries; compare no dedupe, a 72-hour event-ID window and a 10-minute TTL.",
      nodes: [
        { id: "provider", label: "billing provider", layer: "Source" },
        { id: "recv", label: "webhook receiver", layer: "Ingestion", defaultLatencyMs: 120 },
        { id: "inbox", label: "inbox (event_id unique)", layer: "Storage" },
        { id: "worker", label: "async processor", layer: "Compute" },
        { id: "subs", label: "subscriptions table", layer: "Serving" }
      ],
      edges: [
        { from: "provider", to: "recv" },
        { from: "recv", to: "inbox" },
        { from: "inbox", to: "worker" },
        { from: "worker", to: "subs" }
      ],
      scenarios: [
        {
          id: "noDedupe",
          label: "No dedupe, synchronous handler",
          nodeStates: { provider: "replaying", recv: "degraded", inbox: "skipped", worker: "healthy", subs: "failed" },
          summaryMetric: { label: "State changes applied", value: "1,342 for 1,200 unique events" },
          explanation: "Handler timeouts triggered provider retries, and every retry re-ran the side effects: 142 duplicate state changes."
        },
        {
          id: "window72h",
          label: "event_id unique, 72 h window",
          nodeStates: { provider: "replaying", recv: "healthy", inbox: "healthy", worker: "healthy", subs: "healthy" },
          summaryMetric: { label: "State changes applied", value: "1,200 for 1,200 unique events" },
          explanation: "Retries hit the unique constraint and are acknowledged without reprocessing; version checks reject stale reorderings."
        },
        {
          id: "ttl10m",
          label: "10-minute dedupe TTL",
          nodeStates: { provider: "replaying", recv: "healthy", inbox: "degraded", worker: "healthy", subs: "degraded" },
          summaryMetric: { label: "State changes applied", value: "1,231 for 1,200 unique events" },
          explanation: "31 retries arrived after their IDs expired from the 10-minute cache and were processed as new events."
        }
      ]
    }
  },
  {
    slug: "schema-inference-drift-trap",
    term: "Schema Inference Drift Trap",
    aka: ["inferred schema flip", "type inference drift", "schema autodetect", "JSON type coercion"],
    domain: "data-engineering",
    short: "Auto-inferred CSV/JSON types follow each batch's sample, so a column flips INT to STRING or a field vanishes mid-pipeline.",
    definition: "Readers that infer schema from a sample of each file (Spark `inferSchema`, warehouse autodetect, pandas defaults) choose types from whatever values that batch happens to contain. One batch with a blank, a leading-zero ZIP code or an unseen field yields a different schema than yesterday's, which either breaks the load, widens a column to STRING or silently drops the field. The fix is to declare an explicit schema at the raw boundary, keep unexpected values in a rescue or variant column, and treat type changes as contract events.",
    voiceLineage: {
      primaryVoice: "Joe Reis · Ingestion & Extraction",
      voiceId: "joe-reis",
      traditionNote: "Applies the lifecycle principle that the ingestion boundary is where source assumptions must be made explicit, because every downstream stage inherits whatever types arrive there."
    },
    typicalValues: [
      "Declared schemas for every production raw source; inference only for one-off exploration",
      "A rescue column (`_rescued_data`) or VARIANT for unknown or mistyped values instead of dropping them",
      "IDs, ZIP codes and phone numbers always read as STRING"
    ],
    implementationNotes: [
      "Pin the schema in code or a registry (`spark.read.schema(ddl)`, an explicit warehouse table schema, Auto Loader `schemaHints`).",
      "Enable a rescue column so values that do not match the declared type are kept rather than nulled.",
      "Alert on new columns and type changes in raw, then evolve the declared schema deliberately.",
      "Diff each batch's observed schema against the registered one and log the result."
    ],
    antiPatterns: [
      "`inferSchema=true` on a production feed whose first file happened to contain no nulls.",
      "Letting a ZIP code column infer as INTEGER and strip leading zeros.",
      "Allowing autodetect to widen a numeric column to STRING, breaking downstream `SUM()` casts.",
      "Ignoring a missing field because the inferred schema simply no longer lists it."
    ],
    triggerPhrases: [
      "column type changed from int to string",
      "csv load inferred the wrong types",
      "json fields disappeared after load",
      "leading zeros stripped from zip codes",
      "schema autodetect broke the pipeline",
      "spark inferschema in production"
    ],
    companionTerms: ["schema-evolution-compatibility", "data-contract", "poison-pill-quarantine"],
    relatedTerms: ["schema-registry-enforcement", "schema-on-read-vs-write", "breaking-vs-non-breaking-change", "dead-letter-queue", "schema-less-property-type-drift"],
    promptRule: "Declare explicit schemas for raw sources, keep unexpected values in a rescue column, and alert on type or column changes.",
    promptAvoid: "relying on per-batch schema inference or autodetect in production loads.",
    demoConfig: {
      archetype: "schema-contract-validator",
      caption: "The declared raw schema for an orders feed; each mutation is what per-batch inference produced from one unusual file.",
      baselineSchema: [
        { field: "order_id", type: "BIGINT", required: true, constraint: "unique" },
        { field: "customer_zip", type: "STRING", required: true, constraint: "length = 5, leading zeros kept" },
        { field: "amount", type: "DECIMAL(12,2)", required: true, constraint: ">= 0" },
        { field: "coupon_code", type: "STRING", required: false },
        { field: "created_at", type: "TIMESTAMP", required: true }
      ],
      mutations: [
        {
          id: "zipInt",
          label: "Batch infers customer_zip as integer",
          diffSummary: "customer_zip: STRING → BIGINT (02134 becomes 2134)",
          severity: "breaking",
          failingChecks: ["type match: customer_zip", "length(customer_zip) = 5"],
          downstreamImpact: "ZIPs with a leading zero stop joining to the geo dimension, so whole regions vanish from regional reports."
        },
        {
          id: "amountString",
          label: "One 'N/A' widens amount to string",
          diffSummary: "amount: DECIMAL(12,2) → STRING",
          severity: "breaking",
          failingChecks: ["type match: amount", "amount >= 0 (cast fails)"],
          downstreamImpact: "Revenue models fail on SUM(amount), or a lenient cast turns 'N/A' into null and understates revenue."
        },
        {
          id: "couponMissing",
          label: "Batch with no coupons drops the column",
          diffSummary: "coupon_code: absent from inferred schema",
          severity: "warning",
          failingChecks: ["column present: coupon_code"],
          downstreamImpact: "Promo attribution sees all-null coupons for the batch instead of a load error."
        },
        {
          id: "newField",
          label: "New optional field gift_note",
          diffSummary: "+ gift_note STRING (nullable)",
          severity: "compatible",
          failingChecks: [],
          downstreamImpact: "Lands in the rescue column until the declared schema is updated; nothing downstream breaks."
        }
      ]
    }
  },
  {
    slug: "poison-pill-quarantine",
    term: "Poison-Pill Record Quarantine",
    aka: ["poison message", "bad record quarantine", "side output for bad rows", "skip and park"],
    domain: "data-engineering",
    short: "Route one unprocessable record to a quarantine table and keep going, instead of crashing or stalling the stream or batch.",
    definition: "A poison pill is a record the consumer can never process, such as malformed JSON, an impossible enum or a value that throws inside a UDF, so every retry fails the same way. In a stream it blocks the partition indefinitely because the consumer cannot commit past it, and in a batch it fails the whole load. Quarantine catches the failure per record, writes the raw bytes with the error and source position to a side table, and lets the remaining records proceed, with an alert when the quarantine rate crosses a threshold.",
    voiceLineage: {
      primaryVoice: "Martin Kleppmann · Ingestion & Extraction",
      voiceId: "martin-kleppmann",
      traditionNote: "Grows out of log-based stream processing, where one unprocessable message at a fixed offset halts every message behind it unless the consumer can set it aside deliberately."
    },
    typicalValues: [
      "Alert when quarantined records exceed roughly 0.1–1% of a batch or partition window",
      "Store raw payload, error, topic/partition/offset or file/line, and pipeline version",
      "Retry transient errors a bounded number of times before classifying a record as poison"
    ],
    implementationNotes: [
      "Wrap parsing and per-record transforms and emit failures to a side output (Flink side outputs, Spark `badRecordsPath`, a Kafka DLQ topic).",
      "Separate transient failures such as timeouts from deterministic ones such as parse errors, and quarantine only the latter.",
      "Commit the source offset after quarantining so the consumer moves on.",
      "Build a replay path that re-ingests repaired records from quarantine by key.",
      "Halt the job if the quarantine rate spikes, since that signals a breaking upstream change rather than a stray record."
    ],
    antiPatterns: [
      "Letting the consumer crash-loop on the same offset while lag on that partition grows without bound.",
      "Catching every exception and dropping the record with only a log line.",
      "Quarantining with no rate threshold, so an upstream schema break quietly diverts 100% of rows.",
      "Storing only the error string without the raw payload, which makes replay impossible."
    ],
    triggerPhrases: [
      "one bad record crashes the job",
      "consumer stuck on a malformed message",
      "skip bad rows and continue",
      "kafka consumer keeps restarting",
      "quarantine invalid records",
      "batch fails on one corrupt line"
    ],
    companionTerms: ["dead-letter-queue", "schema-inference-drift-trap", "circuit-breaker-data-pipeline"],
    relatedTerms: ["consumer-group-rebalancing", "exactly-once-semantics", "webhook-deduplication-window", "data-quality-dimensions"],
    promptRule: "Quarantine deterministic per-record failures with raw payload and source offset, commit past them, and halt when the quarantine rate crosses a threshold.",
    promptAvoid: "crash-looping on one record, silently dropping bad rows, or quarantining without a rate alarm.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "One malformed order sits at offset 88,412 on partition 3; compare crashing on it, quarantining it, and a producer change that breaks most records.",
      nodes: [
        { id: "topic", label: "orders topic (partition 3)", layer: "Source" },
        { id: "consumer", label: "parse + enrich", layer: "Compute", defaultLatencyMs: 15 },
        { id: "quarantine", label: "quarantine_orders", layer: "Storage" },
        { id: "sink", label: "fct_orders", layer: "Storage" },
        { id: "alert", label: "quarantine-rate alarm", layer: "Quality" }
      ],
      edges: [
        { from: "topic", to: "consumer" },
        { from: "consumer", to: "sink" },
        { from: "consumer", to: "quarantine" },
        { from: "quarantine", to: "alert" }
      ],
      scenarios: [
        {
          id: "crash",
          label: "No handling: crash on parse error",
          nodeStates: { topic: "healthy", consumer: "failed", quarantine: "skipped", sink: "degraded", alert: "skipped" },
          summaryMetric: { label: "Partition 3 lag", value: "Growing, stuck at offset 88,412" },
          explanation: "Every restart re-reads the same malformed message, throws and never commits, so every order behind it stalls."
        },
        {
          id: "quarantine",
          label: "Quarantine and commit",
          nodeStates: { topic: "healthy", consumer: "healthy", quarantine: "healthy", sink: "healthy", alert: "healthy" },
          summaryMetric: { label: "Quarantined", value: "1 of 120,000 records" },
          explanation: "The bad record lands with its offset and error, the consumer commits past it, and the rate stays far below the 0.5% alarm."
        },
        {
          id: "upstreamBreak",
          label: "Producer ships a breaking change",
          nodeStates: { topic: "healthy", consumer: "failed", quarantine: "degraded", sink: "skipped", alert: "healthy" },
          summaryMetric: { label: "Quarantined", value: "61% of the last 10 minutes" },
          explanation: "The 0.5% alarm trips and halts the job before most orders disappear into quarantine: this is a contract break to fix upstream, not stray poison."
        }
      ]
    }
  },
  {
    slug: "micro-batch-vs-continuous",
    term: "Micro-Batch vs. Continuous Streaming",
    aka: ["trigger interval", "record-at-a-time streaming", "continuous processing", "Spark trigger vs Flink"],
    domain: "data-engineering",
    short: "Micro-batches run a small job every trigger interval (seconds of latency); continuous engines process each event on arrival.",
    definition: "Micro-batch engines such as Spark Structured Streaming collect input for a trigger interval and then run a small batch job, so end-to-end latency is bounded below by the interval plus job overhead. Continuous, record-at-a-time engines such as Flink or Kafka Streams push each event through long-running stateful operators, reaching millisecond latency at the cost of more operational state to manage. The choice follows from the latency SLA and the team's operational depth: freshness targets measured in minutes are met by micro-batches, while fraud scoring or alerting under a second needs a continuous engine.",
    voiceLineage: {
      primaryVoice: "Martin Kleppmann · Ingestion & Extraction",
      voiceId: "martin-kleppmann",
      traditionNote: "Draws on stream-processing theory that treats batching as a latency and throughput dial rather than a separate paradigm, since both engines process unbounded input incrementally."
    },
    typicalValues: [
      "Micro-batch triggers of 1 s–5 min; a practical end-to-end floor of around a second",
      "Continuous engines: tens to hundreds of milliseconds p99 with tuned checkpoint intervals",
      "Most BI freshness targets of 5 minutes or more do not need continuous processing"
    ],
    implementationNotes: [
      "Write the latency SLA as a number (p95 seconds from event to queryable) before picking an engine.",
      "Set the Spark trigger deliberately, e.g. `trigger(processingTime='30 seconds')`; the default fires back to back and writes tiny files.",
      "Measure latency from event time to queryable in the sink, not processing time per batch.",
      "Use `trigger(availableNow=True)` on a schedule when you want streaming state handling at batch cost."
    ],
    antiPatterns: [
      "Standing up a Flink cluster for a dashboard that refreshes every 15 minutes.",
      "Promising sub-second latency from a micro-batch pipeline with a 30-second trigger.",
      "Leaving the default back-to-back trigger on a lakehouse sink and generating thousands of tiny files.",
      "Comparing engines on per-batch processing time while ignoring checkpoint and commit overhead."
    ],
    triggerPhrases: [
      "spark streaming vs flink",
      "do we really need real time",
      "trigger interval for structured streaming",
      "sub-second latency pipeline",
      "near real time vs real time",
      "streaming job latency too high"
    ],
    companionTerms: ["batch-vs-streaming", "freshness-sla", "compaction-small-files"],
    relatedTerms: ["watermarking", "exactly-once-semantics", "backpressure", "stream-table-duality"],
    promptRule: "Pick micro-batch or continuous streaming from a numeric end-to-end latency SLA, and set the trigger interval explicitly.",
    promptAvoid: "continuous engines for minute-level freshness, or sub-second promises from micro-batch triggers.",
    demoConfig: {
      archetype: "architecture-tradeoff-dial",
      caption: "Weigh latency against throughput, operational load and reuse of batch code to see when micro-batches, continuous operators or plain scheduled batches fit.",
      axes: ["Low latency", "Throughput efficiency", "Operational simplicity", "Batch code reuse"],
      options: [
        { id: "microBatch", label: "Micro-batch (Spark, 30 s trigger)", scores: [50, 85, 75, 90], bestFor: "Minute-level freshness for lakehouse tables and streaming ELT", avoidWhen: "The SLA is under one second" },
        { id: "continuous", label: "Continuous operators (Flink / Kafka Streams)", scores: [95, 75, 40, 35], bestFor: "Fraud scoring, alerting and per-event enrichment under a second", avoidWhen: "Nobody on the team can operate stateful streaming jobs and checkpoints" },
        { id: "availableNow", label: "Incremental trigger run on a schedule", scores: [30, 96, 85, 90], bestFor: "Streaming state handling at batch cost for 15–60 minute freshness", avoidWhen: "Consumers expect data within a couple of minutes" },
        { id: "scheduledBatch", label: "Scheduled batch every 30 min", scores: [10, 95, 95, 100], bestFor: "Freshness targets of half an hour or more", avoidWhen: "Late or out-of-order events need stateful handling" }
      ],
      presets: [
        { id: "fraud", label: "Card-fraud scoring, < 500 ms p99", recommendedOptionId: "continuous", rationale: "Only record-at-a-time operators keep per-event latency under a second; a micro-batch trigger alone exceeds the budget." },
        { id: "bi5min", label: "Ops dashboard, 5-minute freshness", recommendedOptionId: "microBatch", rationale: "A 30–60 second trigger meets the SLA with ordinary Spark skills and far less operational state." },
        { id: "hourly", label: "Finance tables, hourly freshness", recommendedOptionId: "availableNow", rationale: "An incremental trigger on a schedule processes only new data and shuts down between runs." }
      ]
    }
  },
  {
    slug: "change-feed-tombstone-handling",
    term: "CDC Tombstone & Soft-Delete Handling",
    aka: ["delete propagation", "op=d events", "tombstone records", "hard delete capture"],
    domain: "data-engineering",
    short: "Apply CDC delete events and Kafka tombstones downstream, or deleted source rows live on in every warehouse table.",
    definition: "Log-based CDC tools such as Debezium emit a delete event with `op = 'd'` and the prior row image, followed by a tombstone (a null-value message for the key) so compacted topics can drop that key. Pipelines that only upsert the latest after-image ignore both, leaving deleted customers, orders or PII in the warehouse indefinitely. Correct handling either hard-deletes the target row in the MERGE or records a soft-delete flag with a deletion timestamp, and every consuming model filters soft-deleted rows.",
    voiceLineage: {
      primaryVoice: "Martin Kleppmann · Ingestion & Extraction",
      voiceId: "martin-kleppmann",
      traditionNote: "Rests on the event-log view in which a deletion is itself an event that must flow downstream like any other change, not an absence the consumer is left to infer."
    },
    typicalValues: [
      "MERGE branch `WHEN MATCHED AND s.op = 'd' THEN DELETE`, or `SET is_deleted = true, deleted_at = s.ts_ms`",
      "Keep tombstones in compacted topics for at least `delete.retention.ms` (default 24 h) so slow consumers still see them",
      "Reconcile source and target keys per range on a schedule to catch missed deletes"
    ],
    implementationNotes: [
      "Carry `op` and the source log position through staging; never collapse changes to the after-image only.",
      "Treat null-value tombstones as deletes for their key, or filter them explicitly when the delete event already applied.",
      "Hard-delete where erasure obligations apply; soft-delete where history and audit matter, and filter `is_deleted` in marts.",
      "Order events per key by log position (LSN or binlog offset) before applying, so an earlier update cannot resurrect a deleted row.",
      "Run a periodic anti-join between a source key snapshot and the target to find orphans."
    ],
    antiPatterns: [
      "`MERGE ... WHEN MATCHED THEN UPDATE` with no delete branch, so deletes never propagate.",
      "Discarding tombstones as parse errors because their value is null.",
      "Soft-deleting in the base table but never filtering `is_deleted` in downstream marts.",
      "Deduping changes by latest `updated_at`, which ignores delete events that carry no after-image."
    ],
    triggerPhrases: [
      "deleted rows still in the warehouse",
      "cdc not handling deletes",
      "debezium delete events",
      "how to propagate hard deletes",
      "kafka messages with null value",
      "gdpr deletes not reaching the warehouse"
    ],
    companionTerms: ["change-data-capture", "upsert-merge-semantics", "kafka-log-compaction"],
    relatedTerms: ["right-to-erasure-gdpr", "cdc-log-vs-query-polling", "high-watermark-incremental", "append-only-event-log"],
    promptRule: "Carry the CDC op through staging and apply deletes explicitly with a MERGE delete branch or a soft-delete flag filtered in every mart.",
    promptAvoid: "upserting after-images only, or treating tombstones as malformed messages.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "Customer 8 was deleted at the source; the change feed carries an op='d' event and a tombstone. Compare three ways of applying it.",
      leftTable: {
        name: "cdc.customers_changes (Debezium)",
        columns: ["customer_id", "op", "email", "lsn"],
        rows: [
          [7, "c", "ana@example.com", 1001],
          [8, "c", "raj@example.com", 1002],
          [7, "u", "ana.r@example.com", 1010],
          [8, "d", "(before image only)", 1015],
          [8, "tombstone", "(null value)", 1016]
        ]
      },
      rightTable: {
        name: "dim_customers before apply",
        columns: ["customer_id", "email", "is_deleted"],
        rows: [
          [7, "ana@example.com", "false"],
          [8, "raj@example.com", "false"]
        ]
      },
      modes: [
        {
          id: "upsertOnly",
          label: "Upsert after-images only",
          sqlSnippet: "MERGE INTO dim_customers t\nUSING latest_after_images s  -- op='d' rows dropped: no after-image\n  ON t.customer_id = s.customer_id\nWHEN MATCHED THEN UPDATE SET email = s.email\nWHEN NOT MATCHED THEN INSERT (customer_id, email) VALUES (s.customer_id, s.email);",
          outputColumns: ["customer_id", "email", "is_deleted"],
          outputRows: [[7, "ana.r@example.com", "false"], [8, "raj@example.com", "false"]],
          status: "error",
          metricReadout: { label: "Deleted customers still live", value: "1", delta: "customer 8, with PII" },
          highlightRows: [1]
        },
        {
          id: "hardDelete",
          label: "MERGE with delete branch",
          sqlSnippet: "MERGE INTO dim_customers t\nUSING latest_change_per_key s ON t.customer_id = s.customer_id\nWHEN MATCHED AND s.op = 'd' THEN DELETE\nWHEN MATCHED THEN UPDATE SET email = s.email\nWHEN NOT MATCHED AND s.op <> 'd' THEN INSERT (customer_id, email) VALUES (s.customer_id, s.email);",
          outputColumns: ["customer_id", "email", "is_deleted"],
          outputRows: [[7, "ana.r@example.com", "false"]],
          status: "ok",
          metricReadout: { label: "Deleted customers still live", value: "0" }
        },
        {
          id: "softDelete",
          label: "Soft-delete flag",
          sqlSnippet: "MERGE INTO dim_customers t\nUSING latest_change_per_key s ON t.customer_id = s.customer_id\nWHEN MATCHED AND s.op = 'd' THEN UPDATE SET is_deleted = true, deleted_at = s.ts\nWHEN MATCHED THEN UPDATE SET email = s.email;",
          outputColumns: ["customer_id", "email", "is_deleted"],
          outputRows: [[7, "ana.r@example.com", "false"], [8, "raj@example.com", "true"]],
          status: "warn",
          metricReadout: { label: "Deleted customers still live", value: "0 if every mart filters is_deleted", delta: "email retained for audit" },
          highlightRows: [1]
        }
      ]
    }
  },
  {
    slug: "deletion-vectors-merge-on-read",
    term: "Merge-on-Read vs. Copy-on-Write",
    aka: ["copy-on-write", "merge-on-read", "deletion vectors", "position delete files", "MoR vs CoW"],
    domain: "data-engineering",
    short: "Copy-on-write rewrites whole files per update for fast reads; merge-on-read logs deletes and pays at read time.",
    definition: "Lakehouse table formats apply row-level updates and deletes in one of two ways. Copy-on-write rewrites every data file that contains a changed row, so writes are expensive but readers scan clean files. Merge-on-read records changes as deletion vectors or delete files beside the data, so a single-row update touches kilobytes instead of gigabytes, but every reader must merge those deletes until compaction folds them back in.",
    voiceLineage: {
      primaryVoice: "Joe Reis · Lakehouse & Storage",
      voiceId: "joe-reis",
      traditionNote: "Sits within the lakehouse storage practice of matching the physical write strategy to the workload, with update frequency and read latency as the two dials that decide file layout."
    },
    typicalValues: [
      "Copy-on-write for tables updated a few times a day and read constantly by BI",
      "Merge-on-read (Iceberg `write.merge.mode=merge-on-read`, Delta deletion vectors) for CDC upserts and erasure deletes touching < 1% of rows per commit",
      "Compact merge-on-read tables when delete files pile up or scan times climb noticeably"
    ],
    implementationNotes: [
      "Set the mode per table and per operation: Iceberg exposes `write.delete.mode`, `write.update.mode` and `write.merge.mode` separately.",
      "Enable deletion vectors on Delta tables that receive frequent MERGE or DELETE (`delta.enableDeletionVectors = true`).",
      "Schedule compaction on merge-on-read tables so delete files are applied and retired.",
      "Confirm every reading engine supports deletion vectors or position deletes before switching a shared table."
    ],
    antiPatterns: [
      "Copy-on-write on a CDC table receiving MERGE every 5 minutes, rewriting gigabytes to change a few hundred rows.",
      "Merge-on-read with no compaction, so dashboards merge thousands of delete files on every scan.",
      "Switching a shared table to deletion vectors without checking that older readers can apply them.",
      "Handling each single-customer erasure request by rewriting whole partitions under copy-on-write."
    ],
    triggerPhrases: [
      "merge into is slow on a delta table",
      "copy on write vs merge on read",
      "should we enable deletion vectors",
      "gdpr deletes rewrite whole files",
      "iceberg row level deletes",
      "cdc upserts expensive on the lakehouse"
    ],
    companionTerms: ["acid-table-formats", "compaction-small-files", "upsert-merge-semantics"],
    relatedTerms: ["change-data-capture", "right-to-erasure-gdpr", "vacuum-snapshot-expiration", "time-travel-snapshots"],
    promptRule: "Use copy-on-write for read-heavy, rarely updated tables and merge-on-read with scheduled compaction for high-churn upsert or delete workloads.",
    promptAvoid: "copy-on-write on streaming upsert tables, or merge-on-read without compaction.",
    demoConfig: {
      archetype: "architecture-tradeoff-dial",
      caption: "Weigh write cost, read speed, small-update latency and engine compatibility to choose a row-level update strategy for a lakehouse table.",
      axes: ["Write efficiency", "Read speed", "Small-update latency", "Engine compatibility"],
      options: [
        { id: "cow", label: "Copy-on-write", scores: [20, 95, 20, 95], bestFor: "BI tables updated a few times a day and scanned constantly", avoidWhen: "Frequent MERGE or row-level deletes touch a tiny fraction of rows" },
        { id: "mor", label: "Merge-on-read / deletion vectors", scores: [90, 55, 90, 65], bestFor: "Occasional targeted deletes on very large tables", avoidWhen: "No compaction is scheduled, or some readers cannot apply delete files" },
        { id: "morCompact", label: "Merge-on-read + nightly compaction", scores: [80, 85, 85, 65], bestFor: "High-churn CDC tables that also serve dashboards", avoidWhen: "There is no compute budget for regular compaction" }
      ],
      presets: [
        { id: "bi", label: "Finance mart rebuilt twice a day", recommendedOptionId: "cow", rationale: "Writes are rare and reads are constant, so paying the rewrite cost up front keeps every scan clean." },
        { id: "cdc", label: "CDC upserts every 5 minutes, dashboards on top", recommendedOptionId: "morCompact", rationale: "Deletion vectors make each upsert cheap, and nightly compaction keeps read-side merge cost bounded." },
        { id: "erasure", label: "Ad-hoc erasure deletes on a 40 TB events table", recommendedOptionId: "mor", rationale: "Each request marks a handful of rows in a deletion vector instead of rewriting gigabyte-scale files." }
      ]
    }
  },
  {
    slug: "metadata-manifest-pruning",
    term: "Manifest & Min/Max Statistics Pruning",
    aka: ["data skipping", "file skipping", "min/max stats pruning", "zone maps", "manifest pruning"],
    domain: "data-engineering",
    short: "Engines skip files whose min/max column stats exclude the filter, which only works when values are clustered in files.",
    definition: "Iceberg manifests, Delta transaction logs and Parquet footers store per-file and per-row-group minimum and maximum values for each column. A query with `WHERE customer_id = 'C-4521'` can skip every file whose range excludes that value without opening it. When the column holds random UUIDs or rows land in arbitrary order, every file's range spans nearly the whole domain, nothing can be skipped and the query degrades into a full scan.",
    voiceLineage: {
      primaryVoice: "Joe Reis · Lakehouse & Storage",
      voiceId: "joe-reis",
      traditionNote: "Belongs to the storage and serving stage of the lifecycle, where metadata about files acts as an index that only pays off when the physical layout cooperates."
    },
    typicalValues: [
      "Healthy layouts skip 90%+ of files for selective filters on the clustering column",
      "Delta collects stats on the first 32 columns by default (`delta.dataSkippingNumIndexedCols`)",
      "Random UUIDv4 keys yield near-zero skipping; time-ordered keys (UUIDv7, ULID) or sorting restore it"
    ],
    implementationNotes: [
      "Read files scanned versus total in the query profile before tuning anything.",
      "Sort or cluster on the columns used in selective filters so each file covers a narrow range.",
      "Compare values in the column's stored type; casting the column or comparing a DATE to a string defeats the stats.",
      "On wide tables, configure which columns collect stats instead of relying on column order."
    ],
    antiPatterns: [
      "Expecting `WHERE user_uuid = ...` to prune on a table written in arrival order with random UUIDs.",
      "Storing dates as strings like '12/01/2026', whose lexical min/max ranges are meaningless.",
      "Filtering on column 40 of a wide Delta table that only collects stats on the first 32.",
      "Wrapping the filtered column in a function so the engine cannot compare it with file stats."
    ],
    triggerPhrases: [
      "query scans every file",
      "data skipping not working",
      "iceberg query not pruning files",
      "filter on uuid is slow",
      "parquet min max statistics",
      "files scanned equals total files"
    ],
    companionTerms: ["clustering-z-ordering", "partition-pruning", "predicate-pushdown-busting"],
    relatedTerms: ["liquid-clustering", "parquet-row-group-sizing", "columnar-vs-row-storage", "acid-table-formats"],
    promptRule: "Cluster or sort files on selective filter columns and filter them in their stored type so min/max statistics can skip files.",
    promptAvoid: "expecting file skipping on randomly ordered keys, string-typed dates or function-wrapped columns.",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "Six files of a customers table and the filter customer_id = 'C-4521': only narrow, non-overlapping ranges let the engine skip files.",
      rowLabels: ["file 1", "file 2", "file 3", "file 4", "file 5", "file 6"],
      colLabels: ["min customer_id", "max customer_id", "Scan for C-4521?"],
      colorScale: "status",
      modes: [
        {
          id: "arrival",
          label: "Arrival order (random keys)",
          cells: [
            [{ value: 3, display: "C-0003", detail: "Arrival-order writes scatter keys across every file", state: "warn" }, { value: 9998, display: "C-9998", detail: "Range spans nearly the whole domain", state: "warn" }, { value: 1, display: "scan", detail: "C-0003..C-9998 contains C-4521", state: "warn" }],
            [{ value: 1, display: "C-0001", detail: "Wide range", state: "warn" }, { value: 9990, display: "C-9990", detail: "Wide range", state: "warn" }, { value: 1, display: "scan", detail: "Range contains the value", state: "warn" }],
            [{ value: 7, display: "C-0007", detail: "Wide range", state: "warn" }, { value: 9999, display: "C-9999", detail: "Wide range", state: "warn" }, { value: 1, display: "scan", detail: "Range contains the value", state: "warn" }],
            [{ value: 2, display: "C-0002", detail: "Wide range", state: "warn" }, { value: 9995, display: "C-9995", detail: "Wide range", state: "warn" }, { value: 1, display: "scan", detail: "Range contains the value", state: "warn" }],
            [{ value: 5, display: "C-0005", detail: "Wide range", state: "warn" }, { value: 9997, display: "C-9997", detail: "Wide range", state: "warn" }, { value: 1, display: "scan", detail: "Range contains the value", state: "warn" }],
            [{ value: 4, display: "C-0004", detail: "Wide range", state: "warn" }, { value: 9996, display: "C-9996", detail: "Wide range", state: "warn" }, { value: 1, display: "scan", detail: "Range contains the value", state: "warn" }]
          ],
          summaryReadout: { label: "Files opened", value: "6 of 6 (0% skipped)" }
        },
        {
          id: "sorted",
          label: "Sorted by customer_id",
          cells: [
            [{ value: 1, display: "C-0001", detail: "Sorted write: narrow range", state: "pruned" }, { value: 1667, display: "C-1667", detail: "Narrow range", state: "pruned" }, { value: 0, display: "skip", detail: "Max C-1667 < C-4521", state: "pruned" }],
            [{ value: 1668, display: "C-1668", detail: "Narrow range", state: "pruned" }, { value: 3334, display: "C-3334", detail: "Narrow range", state: "pruned" }, { value: 0, display: "skip", detail: "Max C-3334 < C-4521", state: "pruned" }],
            [{ value: 3335, display: "C-3335", detail: "Narrow range", state: "active" }, { value: 5001, display: "C-5001", detail: "Narrow range", state: "active" }, { value: 1, display: "scan", detail: "Only file whose range contains C-4521", state: "active" }],
            [{ value: 5002, display: "C-5002", detail: "Narrow range", state: "pruned" }, { value: 6668, display: "C-6668", detail: "Narrow range", state: "pruned" }, { value: 0, display: "skip", detail: "Min C-5002 > C-4521", state: "pruned" }],
            [{ value: 6669, display: "C-6669", detail: "Narrow range", state: "pruned" }, { value: 8335, display: "C-8335", detail: "Narrow range", state: "pruned" }, { value: 0, display: "skip", detail: "Min above the value", state: "pruned" }],
            [{ value: 8336, display: "C-8336", detail: "Narrow range", state: "pruned" }, { value: 9999, display: "C-9999", detail: "Narrow range", state: "pruned" }, { value: 0, display: "skip", detail: "Min above the value", state: "pruned" }]
          ],
          summaryReadout: { label: "Files opened", value: "1 of 6 (83% skipped)" }
        },
        {
          id: "wrapped",
          label: "Sorted, but WHERE LOWER(customer_id) = 'c-4521'",
          cells: [
            [{ value: 1, display: "C-0001", detail: "Stats exist for the raw column only", state: "warn" }, { value: 1667, display: "C-1667", detail: "Narrow range", state: "warn" }, { value: 1, display: "scan", detail: "LOWER() output has no stats to compare", state: "warn" }],
            [{ value: 1668, display: "C-1668", detail: "Narrow range", state: "warn" }, { value: 3334, display: "C-3334", detail: "Narrow range", state: "warn" }, { value: 1, display: "scan", detail: "Stats unusable", state: "warn" }],
            [{ value: 3335, display: "C-3335", detail: "Narrow range", state: "active" }, { value: 5001, display: "C-5001", detail: "Narrow range", state: "active" }, { value: 1, display: "scan", detail: "Contains the value", state: "active" }],
            [{ value: 5002, display: "C-5002", detail: "Narrow range", state: "warn" }, { value: 6668, display: "C-6668", detail: "Narrow range", state: "warn" }, { value: 1, display: "scan", detail: "Stats unusable", state: "warn" }],
            [{ value: 6669, display: "C-6669", detail: "Narrow range", state: "warn" }, { value: 8335, display: "C-8335", detail: "Narrow range", state: "warn" }, { value: 1, display: "scan", detail: "Stats unusable", state: "warn" }],
            [{ value: 8336, display: "C-8336", detail: "Narrow range", state: "warn" }, { value: 9999, display: "C-9999", detail: "Narrow range", state: "warn" }, { value: 1, display: "scan", detail: "Stats unusable", state: "warn" }]
          ],
          summaryReadout: { label: "Files opened", value: "6 of 6 (function hides the stats)" }
        }
      ]
    }
  },
  {
    slug: "vacuum-snapshot-expiration",
    term: "Vacuum & Snapshot Expiration Retention",
    aka: ["VACUUM", "expire_snapshots", "orphan file cleanup", "time-travel retention", "remove_orphan_files"],
    domain: "data-engineering",
    short: "Expire snapshots and delete unreferenced files on a window longer than any live reader, stream lag or time-travel promise.",
    definition: "Every commit to an Iceberg or Delta table leaves the files of earlier snapshots in storage so concurrent readers and time travel can still use them. Snapshot expiration and VACUUM delete files that no retained snapshot references, which is the only way storage stops growing after compaction and updates. The retention window must exceed the longest-running query, the furthest-behind streaming reader and any time-travel or rollback promise, or cleanup deletes files a live reader still needs.",
    voiceLineage: {
      primaryVoice: "Joe Reis · Lakehouse & Storage",
      voiceId: "joe-reis",
      traditionNote: "Part of the lakehouse storage practice that treats retention as an explicit policy balancing reproducibility against cost, never as a cleanup chore run on demand."
    },
    typicalValues: [
      "Delta `VACUUM` default retention 7 days; a safety check blocks shorter windows unless explicitly disabled",
      "Iceberg `expire_snapshots` with `older_than` of 3–7 days and `retain_last` of several snapshots",
      "Orphan-file cleanup only for files older than a few days, so in-flight writes are never removed"
    ],
    implementationNotes: [
      "Run expiration on a schedule after compaction (daily for busy tables) so rewritten files are actually reclaimed.",
      "Set retention above the longest streaming consumer lag and the longest batch query, then add margin.",
      "Leave Delta's retention safety check on; never disable it to force `RETAIN 0 HOURS` in production.",
      "Document time-travel guarantees per table so retention matches what audits and rollback runbooks assume."
    ],
    antiPatterns: [
      "`VACUUM events RETAIN 0 HOURS` while a streaming reader or long query still references old files.",
      "Never expiring snapshots, so storage grows with every compaction and MERGE.",
      "Running orphan-file cleanup with a minutes-old threshold and deleting files from a write still in progress.",
      "Promising 30-day time travel to auditors while VACUUM runs at 7 days."
    ],
    triggerPhrases: [
      "storage keeps growing after optimize",
      "vacuum retain 0 hours",
      "file not found error after vacuum",
      "how long to keep snapshots",
      "clean up orphan files in iceberg",
      "delta table storage cost too high"
    ],
    companionTerms: ["time-travel-snapshots", "compaction-small-files", "acid-table-formats"],
    relatedTerms: ["deletion-vectors-merge-on-read", "data-retention-lifecycle", "cold-tier-archival-lifecycle", "zero-copy-cloning"],
    promptRule: "Expire snapshots and vacuum on a schedule with retention longer than the slowest reader and every time-travel promise.",
    promptAvoid: "zero-hour vacuum, disabled retention checks, or never expiring snapshots.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "An events table takes MERGE every 15 minutes and nightly compaction; a stream reads it 6 hours behind and audit expects 30-day time travel.",
      nodes: [
        { id: "writer", label: "MERGE every 15 min", layer: "Ingestion" },
        { id: "table", label: "events (Delta)", layer: "Storage" },
        { id: "compact", label: "nightly OPTIMIZE", layer: "Compute" },
        { id: "vacuum", label: "VACUUM job", layer: "Orchestration" },
        { id: "reader", label: "stream reader (6 h behind)", layer: "Serving" },
        { id: "audit", label: "30-day audit time travel", layer: "Serving" }
      ],
      edges: [
        { from: "writer", to: "table" },
        { from: "table", to: "compact" },
        { from: "compact", to: "vacuum" },
        { from: "table", to: "reader" },
        { from: "table", to: "audit" }
      ],
      scenarios: [
        {
          id: "never",
          label: "No expiration",
          nodeStates: { writer: "healthy", table: "degraded", compact: "healthy", vacuum: "skipped", reader: "healthy", audit: "healthy" },
          summaryMetric: { label: "Stored bytes vs live data", value: "11.4× and climbing" },
          explanation: "Every compaction and MERGE leaves the replaced files behind; queries work but storage grows without bound."
        },
        {
          id: "zeroHours",
          label: "RETAIN 0 HOURS",
          nodeStates: { writer: "healthy", table: "healthy", compact: "healthy", vacuum: "healthy", reader: "failed", audit: "failed" },
          summaryMetric: { label: "Stored bytes vs live data", value: "1.0× (reader crashed)" },
          explanation: "Files still needed by the 6-hour-behind stream were deleted, so it fails with file-not-found errors, and time travel is gone."
        },
        {
          id: "sevenDays",
          label: "7-day retention",
          nodeStates: { writer: "healthy", table: "healthy", compact: "healthy", vacuum: "healthy", reader: "healthy", audit: "degraded" },
          summaryMetric: { label: "Stored bytes vs live data", value: "1.6×" },
          explanation: "Readers and rollback are safe, but the 30-day audit promise needs a longer window on this table or a separately archived snapshot."
        }
      ]
    }
  },
  {
    slug: "partition-evolution-hidden",
    term: "Hidden Partitioning & Partition Evolution",
    aka: ["hidden partitioning", "partition transforms", "partition evolution", "days(ts) partitioning"],
    domain: "data-engineering",
    short: "Partition by a transform like days(event_ts) so plain timestamp filters prune, and change the layout without a rewrite.",
    definition: "Hive-style tables partition on a physical column such as `event_date STRING`, so every query must filter that derived column explicitly or scan everything, and changing the layout means rewriting the table. Iceberg hidden partitioning records a transform of a source column, such as `days(event_ts)` or `bucket(16, user_id)`, and maps ordinary filters on `event_ts` to partitions automatically. Partition evolution then changes the spec going forward, for example from daily to hourly, without rewriting old data, and the planner prunes files under each spec correctly.",
    voiceLineage: {
      primaryVoice: "Joe Reis · Lakehouse & Storage",
      voiceId: "joe-reis",
      traditionNote: "Fits the lakehouse storage practice of moving physical layout decisions out of query authors' heads and into table metadata, so layout can change without breaking consumers."
    },
    typicalValues: [
      "`PARTITIONED BY (days(event_ts))` for most event tables; `hours()` only at very high daily volume",
      "`bucket(N, id)` for point lookups on high-cardinality keys, with N sized for files of hundreds of MB",
      "Evolve with `ALTER TABLE ... ADD PARTITION FIELD` / `DROP PARTITION FIELD`; existing files keep their original spec"
    ],
    implementationNotes: [
      "Filter on the source timestamp (`event_ts >= ...`) and let the engine derive partition pruning from the transform.",
      "Do not add a separate `event_date` string column just for partitioning on Iceberg tables.",
      "Evolve granularity as volume grows rather than rewriting history.",
      "On formats without hidden partitioning, use generated partition columns and confirm queries filter them."
    ],
    antiPatterns: [
      "Adding `event_date STRING` derived from `event_ts` and forcing every query to repeat a matching filter.",
      "Filtering only `event_ts` on a Hive-style table partitioned by `event_date` and getting a full scan.",
      "Rewriting a 50 TB table just to move from daily to hourly partitions.",
      "Partitioning by `hours(ts)` on a table that ingests a few GB a day, creating thousands of tiny partitions."
    ],
    triggerPhrases: [
      "query on timestamp not pruning partitions",
      "have to filter both event_date and event_ts",
      "change partitioning without a rewrite",
      "iceberg partition transform",
      "partition by day on a timestamp column",
      "hive partition column stored as a string date"
    ],
    companionTerms: ["partition-pruning", "acid-table-formats", "over-partitioning-cardinality"],
    relatedTerms: ["metadata-manifest-pruning", "predicate-pushdown-busting", "liquid-clustering", "dynamic-partition-pruning"],
    promptRule: "Partition with transforms of real columns (days(event_ts), bucket(n, id)) and evolve the spec in place instead of adding derived partition columns.",
    promptAvoid: "string date partition columns that every query must remember to filter, or full rewrites to change granularity.",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "Three analyst queries that filter only event_ts, against four daily partitions; cells show which partitions each query reads.",
      rowLabels: ["event_ts >= Dec 01", "event_ts on Dec 01 only", "event_ts Nov 30 12:00 to Dec 01 12:00"],
      colLabels: ["Nov 29", "Nov 30", "Dec 01", "Dec 02"],
      colorScale: "status",
      modes: [
        {
          id: "hive",
          label: "Hive-style event_date STRING",
          cells: [
            [{ value: 1, display: "read", detail: "Filter is on event_ts, not the partition column", state: "warn" }, { value: 1, display: "read", detail: "Full scan", state: "warn" }, { value: 1, display: "read", detail: "Needed", state: "active" }, { value: 1, display: "read", detail: "Needed", state: "active" }],
            [{ value: 1, display: "read", detail: "Full scan", state: "warn" }, { value: 1, display: "read", detail: "Full scan", state: "warn" }, { value: 1, display: "read", detail: "Needed", state: "active" }, { value: 1, display: "read", detail: "Full scan", state: "warn" }],
            [{ value: 1, display: "read", detail: "Full scan", state: "warn" }, { value: 1, display: "read", detail: "Needed", state: "active" }, { value: 1, display: "read", detail: "Needed", state: "active" }, { value: 1, display: "read", detail: "Full scan", state: "warn" }]
          ],
          summaryReadout: { label: "Partitions read (3 queries)", value: "12 of 12" }
        },
        {
          id: "hiveRemembered",
          label: "Hive-style + every query repeats event_date",
          cells: [
            [{ value: 0, display: "skip", detail: "Pruned by the extra event_date predicate", state: "pruned" }, { value: 0, display: "skip", detail: "Pruned", state: "pruned" }, { value: 1, display: "read", detail: "Needed", state: "active" }, { value: 1, display: "read", detail: "Needed", state: "active" }],
            [{ value: 0, display: "skip", detail: "Pruned", state: "pruned" }, { value: 0, display: "skip", detail: "Pruned", state: "pruned" }, { value: 1, display: "read", detail: "Needed", state: "active" }, { value: 0, display: "skip", detail: "Pruned", state: "pruned" }],
            [{ value: 0, display: "skip", detail: "Pruned", state: "pruned" }, { value: 1, display: "read", detail: "Needed", state: "active" }, { value: 1, display: "read", detail: "Needed", state: "active" }, { value: 0, display: "skip", detail: "Pruned", state: "pruned" }]
          ],
          summaryReadout: { label: "Partitions read (3 queries)", value: "5 of 12, only if nobody forgets" }
        },
        {
          id: "hidden",
          label: "Iceberg days(event_ts)",
          cells: [
            [{ value: 0, display: "skip", detail: "Transform maps the event_ts filter to partitions", state: "pruned" }, { value: 0, display: "skip", detail: "Pruned", state: "pruned" }, { value: 1, display: "read", detail: "Needed", state: "active" }, { value: 1, display: "read", detail: "Needed", state: "active" }],
            [{ value: 0, display: "skip", detail: "Pruned", state: "pruned" }, { value: 0, display: "skip", detail: "Pruned", state: "pruned" }, { value: 1, display: "read", detail: "Needed", state: "active" }, { value: 0, display: "skip", detail: "Pruned", state: "pruned" }],
            [{ value: 0, display: "skip", detail: "Pruned", state: "pruned" }, { value: 1, display: "read", detail: "Needed", state: "active" }, { value: 1, display: "read", detail: "Needed", state: "active" }, { value: 0, display: "skip", detail: "Pruned", state: "pruned" }]
          ],
          summaryReadout: { label: "Partitions read (3 queries)", value: "5 of 12, automatically" }
        }
      ]
    }
  },
  {
    slug: "over-partitioning-cardinality",
    term: "Over-Partitioning Cardinality Trap",
    aka: ["too many partitions", "high-cardinality partition key", "partition explosion", "metastore overload"],
    domain: "data-engineering",
    short: "Partitioning by user_id or a raw timestamp creates millions of tiny partitions, exploding file counts and metadata time.",
    definition: "Each partition value becomes at least one directory and one file per write, so partitioning by a high-cardinality key such as `user_id`, `order_id` or a raw timestamp produces millions of partitions holding kilobytes each. Planning then spends more time listing files and reading metadata than scanning data, metastores slow down, and compaction cannot help because each partition holds too little to merge. Partition only on low-cardinality columns that queries filter on, typically a day, and serve high-cardinality lookups with clustering, bucketing or sort order inside partitions.",
    voiceLineage: {
      primaryVoice: "Joe Reis · Lakehouse & Storage",
      voiceId: "joe-reis",
      traditionNote: "Comes from the lifecycle storage practice of sizing physical layout to data volume, where each partition must hold enough data to justify its metadata cost."
    },
    typicalValues: [
      "Aim for partitions of at least ~1 GB; well under 100 MB per partition is a warning sign",
      "Total partitions in the thousands to low tens of thousands, not millions",
      "Tables under roughly 1 TB often need no partitioning at all, just clustering"
    ],
    implementationNotes: [
      "Estimate rows and bytes per partition value before choosing a partition column.",
      "Partition by `days(ts)` or a coarse region, and cluster or bucket by the high-cardinality key inside.",
      "Track file count and average file size per partition as table health metrics.",
      "Fix an over-partitioned table with a one-time rewrite to a coarser spec rather than endless compaction."
    ],
    antiPatterns: [
      "`PARTITIONED BY (user_id)` on a table with 20 million users.",
      "Partitioning by a full timestamp down to the second.",
      "Nesting year/month/day/hour/customer partitions on a table that ingests a few GB a day.",
      "Treating partition count as free because object storage is cheap."
    ],
    triggerPhrases: [
      "millions of partitions",
      "partition by user id",
      "hive metastore is slow",
      "listing files takes forever",
      "too many tiny partitions",
      "should i partition this table"
    ],
    companionTerms: ["partition-pruning", "compaction-small-files", "liquid-clustering"],
    relatedTerms: ["partition-evolution-hidden", "data-skew-hot-partition", "clustering-z-ordering", "metadata-manifest-pruning"],
    promptRule: "Partition only on low-cardinality filter columns sized to roughly 1 GB per partition, and cluster or bucket high-cardinality keys inside.",
    promptAvoid: "partitioning by user_id, order_id or raw timestamps.",
    demoConfig: {
      archetype: "distribution-drift-lab",
      caption: "Grey bars are partition sizes for a daily-partitioned table; raise key cardinality and watch mass pile into tiny partitions until PSI crosses the alert.",
      metricLabel: "Share of partitions by size — partition-health monitor",
      baselineBins: [2, 3, 10, 35, 40, 10],
      binLabels: ["< 1 MB", "1–10 MB", "10–100 MB", "100 MB–1 GB", "1–5 GB", "> 5 GB"],
      sliders: [
        { id: "meanShift", label: "Finer partition key (shift toward tiny partitions)", min: -4, max: 0, step: 0.5, defaultValue: 0 },
        { id: "skew", label: "Long tail of near-empty keys", min: -4, max: 0, step: 0.5, defaultValue: 0 }
      ],
      toggles: [{ id: "showReference", label: "Show daily-partition baseline", defaultChecked: true }],
      statLabel: "PSI",
      alertThreshold: 0.25
    }
  },
  {
    slug: "parquet-row-group-sizing",
    term: "Parquet Row-Group & Dictionary Encoding",
    aka: ["row group size", "parquet block size", "dictionary encoding", "parquet page size"],
    domain: "data-engineering",
    short: "Row groups of ~64–128 MB (sized to reader workload) plus dictionary encoding balance pushdown, memory and scan speed.",
    definition: "A Parquet file is split into row groups, each holding one column chunk per column with its own min/max statistics, and each chunk is split into pages that may be dictionary encoded. Tiny row groups multiply footer metadata and per-chunk overhead and starve vectorized readers, while huge ones inflate writer and reader memory and make statistics too coarse to skip anything. Dictionary encoding shrinks low-cardinality columns dramatically but falls back to plain encoding once the dictionary page limit is exceeded, so sort order and cardinality both shape file size.",
    voiceLineage: {
      primaryVoice: "Martin Kleppmann · Lakehouse & Storage",
      voiceId: "martin-kleppmann",
      traditionNote: "Draws on storage-engine thinking about how on-disk layout decides what a reader can skip and how much it must buffer, where block size is a deliberate trade-off rather than a default."
    },
    typicalValues: [
      "Row groups of 128 MB (Iceberg/parquet-mr default) inside 128–512 MB files; DuckDB favors ~100K–1M rows for pruning and parallelism, while 256 MB–1 GB fits sequential HDFS/object-store full scans",
      "Data pages around 1 MB (`parquet.page.size` default)",
      "Dictionary page limit around 1 MB by default before a column falls back to plain encoding"
    ],
    implementationNotes: [
      "Size row groups to your storage and reader workload: ~128 MB (multiple groups per 256–512 MB file) for Iceberg/Spark/Trino or ~100K–1M rows for DuckDB pruning and parallelism, reserving larger groups for sequential full-scan storage.",
      "Sort on filter columns before writing so per-row-group statistics stay narrow.",
      "Inspect output with `pyarrow.parquet.ParquetFile(path).metadata` to verify row group counts, sizes and encodings.",
      "Tune writer memory and row group size together; a large row group per open partition writer can exhaust a task's memory."
    ],
    antiPatterns: [
      "Writing many tiny row groups because each small in-memory batch is flushed as its own group.",
      "Setting 1–2 GB row groups on selective Iceberg/DuckDB tables or while dozens of partition writers run per executor.",
      "Assuming dictionary encoding applies to a UUID column that silently fell back to plain.",
      "Writing unsorted data and expecting row-group statistics to skip anything."
    ],
    triggerPhrases: [
      "parquet row group size",
      "parquet files slow to read",
      "spark runs out of memory writing parquet",
      "dictionary encoding fallback",
      "optimize parquet file layout",
      "parquet footer metadata too large"
    ],
    companionTerms: ["columnar-vs-row-storage", "metadata-manifest-pruning", "compaction-small-files"],
    relatedTerms: ["file-compression-splittability", "clustering-z-ordering", "memory-spill-to-disk", "acid-table-formats"],
    promptRule: "Size Parquet row groups to the reader workload (~128 MB for Iceberg/Spark or ~100K–1M rows for DuckDB pruning), sorted on filter columns with dictionary encoding.",
    promptAvoid: "tiny flush-sized row groups, oversized 1–2 GB row groups on selective workloads, or unsorted writes that defeat statistics.",
    demoConfig: {
      archetype: "architecture-tradeoff-dial",
      caption: "Compare row-group sizes and dictionary settings on predicate pushdown, memory safety, scan throughput and compression.",
      axes: ["Predicate pushdown", "Memory safety", "Scan throughput", "Compression ratio"],
      options: [
        { id: "tiny", label: "5 MB row groups", scores: [70, 95, 30, 50], bestFor: "Small lookup files that are always read whole", avoidWhen: "Large scans or wide tables, where per-chunk overhead dominates" },
        { id: "balanced", label: "128 MB row groups + dictionary", scores: [85, 85, 90, 85], bestFor: "Default for Iceberg, Spark, Trino and DuckDB analytic tables", avoidWhen: "Writers run with very little memory per task" },
        { id: "huge", label: "1–2 GB row groups", scores: [40, 25, 85, 85], bestFor: "Rare single-pass sequential HDFS/object-store full scans", avoidWhen: "Readers filter selectively, run DuckDB/Iceberg pruning, or execute many concurrent tasks" },
        { id: "noDict", label: "Balanced size, dictionary off", scores: [80, 92, 92, 45], bestFor: "Very high-cardinality columns such as UUIDs, where dictionaries fall back anyway", avoidWhen: "Columns are low-cardinality, like status or country" }
      ],
      presets: [
        { id: "bi", label: "Selective BI filters on a sorted date column", recommendedOptionId: "balanced", rationale: "Mid-sized row groups keep statistics narrow enough to skip while giving vectorized readers long runs." },
        { id: "uuid", label: "Event payload dominated by UUID columns", recommendedOptionId: "noDict", rationale: "Dictionaries on unique values spend memory and then fall back to plain encoding anyway." },
        { id: "lookup", label: "2 MB country lookup read in full", recommendedOptionId: "tiny", rationale: "The file is read whole every time, so small groups cost nothing and keep memory minimal." }
      ]
    }
  },
  {
    slug: "liquid-clustering",
    term: "Liquid Clustering",
    aka: ["CLUSTER BY", "incremental clustering", "clustering keys", "Hilbert clustering"],
    domain: "data-engineering",
    short: "Incremental multi-column layout that replaces static partitions plus Z-ORDER, and lets you change keys without a rewrite.",
    definition: "Liquid clustering in Delta Lake organizes data files by a few clustering columns along a space-filling curve and clusters new data incrementally, instead of fixing a directory-based partition scheme and running full Z-ORDER rewrites. It tolerates skew because file boundaries follow data volume rather than fixed partition values, and the keys can be changed with `ALTER TABLE ... CLUSTER BY` without rewriting existing data. It suits tables with skewed tenants or shifting filter patterns, and Iceberg tables get comparable results from sort orders plus periodic sort compaction.",
    voiceLineage: {
      primaryVoice: "Joe Reis · Lakehouse & Storage",
      voiceId: "joe-reis",
      traditionNote: "Extends the lakehouse storage practice of treating layout as continuous maintenance, so the table can adapt its physical organization as data and query patterns shift."
    },
    typicalValues: [
      "1–4 clustering columns, taken from the most common selective filters",
      "Scheduled `OPTIMIZE` (or automatic optimization) so newly written data gets clustered",
      "Cannot be combined with partitioning or ZORDER on the same table; choose one layout strategy"
    ],
    implementationNotes: [
      "Create with `CREATE TABLE ... CLUSTER BY (event_date, tenant_id)` or convert an existing table with `ALTER TABLE ... CLUSTER BY`.",
      "Pick keys from query history: the columns most often in selective WHERE clauses and join keys.",
      "Schedule `OPTIMIZE` frequently enough for incremental clustering to keep up with ingest.",
      "Re-key with `ALTER TABLE ... CLUSTER BY` when filter patterns change; new and re-optimized data follow the new keys."
    ],
    antiPatterns: [
      "Partitioning by tenant and running weekly full Z-ORDER rewrites on a table dominated by one mega-tenant.",
      "Choosing six or more clustering keys, which dilutes locality for all of them.",
      "Enabling liquid clustering but never running OPTIMIZE, so new data stays unclustered.",
      "Clustering on a column nobody filters on because it used to be the partition key."
    ],
    triggerPhrases: [
      "liquid clustering vs partitioning",
      "replace z-order",
      "cluster by on a delta table",
      "skewed partitions by customer",
      "change the partition key without a rewrite",
      "best layout for a delta table"
    ],
    companionTerms: ["clustering-z-ordering", "compaction-small-files", "metadata-manifest-pruning"],
    relatedTerms: ["partition-pruning", "over-partitioning-cardinality", "partition-evolution-hidden", "data-skew-hot-partition"],
    promptRule: "Use liquid clustering on 1–4 common filter columns with scheduled OPTIMIZE instead of static partitions plus full Z-ORDER rewrites.",
    promptAvoid: "partitioning on skewed tenant keys, too many clustering keys, or clustering without OPTIMIZE.",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "A 12 TB multi-tenant events table where tenant A holds 62% of rows; compare files and bytes read for three common queries under each layout.",
      rowLabels: ["tenant A, last 7 days", "tenant K, last 7 days", "all tenants, Dec 01"],
      colLabels: ["Files read", "Data read"],
      colorScale: "status",
      modes: [
        {
          id: "partitioned",
          label: "PARTITION BY tenant + weekly ZORDER(event_date)",
          cells: [
            [{ value: 1900, display: "1,900 files", detail: "Recent days are not yet Z-ordered, so many files overlap the date filter", state: "warn" }, { value: 410, display: "410 GB", detail: "Roughly 3× the bytes actually needed", state: "warn" }],
            [{ value: 310, display: "310 files", detail: "Small tenant partition full of ~7 MB files", state: "warn" }, { value: 2.1, display: "2.1 GB", detail: "Tiny files dominate open cost", state: "warn" }],
            [{ value: 4800, display: "4,800 files", detail: "Must open every one of 30 tenant partitions", state: "warn" }, { value: 520, display: "520 GB", detail: "Date ordering only within each partition", state: "warn" }]
          ],
          summaryReadout: { label: "Files opened (3 queries)", value: "7,010" }
        },
        {
          id: "liquid",
          label: "CLUSTER BY (tenant_id, event_date)",
          cells: [
            [{ value: 290, display: "290 files", detail: "Clustered files cover narrow tenant and date ranges", state: "active" }, { value: 145, display: "145 GB", detail: "Close to the data actually needed", state: "active" }],
            [{ value: 6, display: "6 files", detail: "Small tenants share right-sized files", state: "active" }, { value: 1.4, display: "1.4 GB", detail: "No tiny-file overhead", state: "active" }],
            [{ value: 160, display: "160 files", detail: "Date is a clustering key across all tenants", state: "active" }, { value: 33, display: "33 GB", detail: "One day across tenants", state: "active" }]
          ],
          summaryReadout: { label: "Files opened (3 queries)", value: "456" }
        }
      ]
    }
  },
  {
    slug: "zero-copy-cloning",
    term: "Zero-Copy Cloning",
    aka: ["zero-copy clone", "shallow clone", "CREATE TABLE ... CLONE", "metadata clone"],
    domain: "data-engineering",
    short: "Clone a table or database by copying metadata pointers, not data, for instant QA copies that only pay for what changes.",
    definition: "A zero-copy clone creates a new table, schema or database that points at the same immutable files as the source, so it completes in seconds and adds no storage at creation. Writes to either side create new files only for the changed data and leave the other side untouched. Clones make it cheap to test migrations, backfills or model changes against full production data, but grant inheritance differs by platform and long-lived clones keep old files from being purged.",
    voiceLineage: {
      primaryVoice: "Joe Reis · Lakehouse & Storage",
      voiceId: "joe-reis",
      traditionNote: "Reflects the DataOps undercurrent of the lifecycle, where cheap, disposable copies of production data turn testing into a routine step rather than an expensive exception."
    },
    typicalValues: [
      "Snowflake `CREATE DATABASE qa CLONE prod`, Delta `SHALLOW CLONE`, BigQuery table clones",
      "Creation in seconds to minutes regardless of table size",
      "CI clones dropped within hours or days, since long-lived clones pin replaced source files"
    ],
    implementationNotes: [
      "Clone production into a per-PR schema, run the change, diff results against production, then drop the clone.",
      "Review grants after cloning, because platforms differ on which privileges a clone inherits.",
      "Clone at a point in time (`AT (TIMESTAMP => ...)` or a table version) to reproduce an incident.",
      "Tag clones with an owner and expiry and drop them automatically."
    ],
    antiPatterns: [
      "Running `CREATE TABLE qa_orders AS SELECT * FROM orders` on a 20 TB table for every test run.",
      "Keeping dozens of month-old clones that pin terabytes of files the source has already replaced.",
      "Assuming a Delta shallow clone survives VACUUM on its source, when it reads the source's files directly.",
      "Handing analysts broad access to a clone of a PII table without masking."
    ],
    triggerPhrases: [
      "copy a production table for testing",
      "clone a database in snowflake",
      "test a migration on prod data",
      "staging environment with real data",
      "delta shallow clone",
      "dev copy of the warehouse costs too much"
    ],
    companionTerms: ["time-travel-snapshots", "blue-green-wap-deploy", "shadow-pipeline-parallel-run"],
    relatedTerms: ["vacuum-snapshot-expiration", "compute-storage-separation", "data-diff-pr-validation", "dynamic-data-masking"],
    promptRule: "Test against zero-copy clones of production, review their grants, and drop them automatically after use.",
    promptAvoid: "physical CTAS copies for every test run, or clones left alive for months.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "A pull request needs the 20 TB orders table to test a model change; compare a physical copy, a zero-copy clone and clones nobody drops.",
      nodes: [
        { id: "prod", label: "prod.orders (20 TB)", layer: "Storage" },
        { id: "clone", label: "ci_pr_482.orders", layer: "Storage" },
        { id: "build", label: "build models on the copy", layer: "Compute" },
        { id: "diff", label: "data diff vs prod", layer: "Quality" },
        { id: "cleanup", label: "drop copy after merge", layer: "Orchestration" }
      ],
      edges: [
        { from: "prod", to: "clone" },
        { from: "clone", to: "build" },
        { from: "build", to: "diff" },
        { from: "diff", to: "cleanup" }
      ],
      scenarios: [
        {
          id: "ctas",
          label: "Full physical copy (CTAS)",
          nodeStates: { prod: "healthy", clone: "degraded", build: "healthy", diff: "healthy", cleanup: "healthy" },
          summaryMetric: { label: "Setup time / extra storage", value: "3 h 40 min / 20 TB" },
          explanation: "Copying every byte makes each PR wait hours and duplicates storage for data the test never changes."
        },
        {
          id: "clone",
          label: "Zero-copy clone",
          nodeStates: { prod: "healthy", clone: "healthy", build: "healthy", diff: "healthy", cleanup: "healthy" },
          summaryMetric: { label: "Setup time / extra storage", value: "40 s / 1.2 GB written by the test" },
          explanation: "The clone shares production files; only the rows the test rewrites become new storage, and dropping it frees them."
        },
        {
          id: "forgotten",
          label: "Clones never dropped",
          nodeStates: { prod: "healthy", clone: "degraded", build: "skipped", diff: "skipped", cleanup: "failed" },
          summaryMetric: { label: "Storage pinned by 37 stale clones", value: "6.8 TB" },
          explanation: "Old clones still reference files the source has since rewritten, so purges cannot reclaim them until the clones are dropped."
        }
      ]
    }
  },
  {
    slug: "broadcast-vs-shuffle-join",
    term: "Broadcast vs. Sort-Merge Shuffle Join",
    aka: ["broadcast hash join", "sort-merge join", "map-side join", "BROADCAST hint"],
    domain: "data-engineering",
    short: "Ship a small dimension to every executor instead of shuffling a 500M-row fact across the network to join it.",
    definition: "A sort-merge (shuffle) join repartitions both inputs by the join key across the network, sorts them and merges matching keys, which scales to two large tables but costs a full shuffle of each. A broadcast hash join copies the small side to every executor and probes it locally, so the large fact table never moves. The engine picks a broadcast only when it believes the small side fits under a size threshold, so stale statistics, filters it cannot estimate or a forced hint on a large table produce either needless shuffles or out-of-memory failures.",
    voiceLineage: {
      primaryVoice: "Martin Kleppmann · Distributed Compute",
      voiceId: "martin-kleppmann",
      traditionNote: "Draws on the batch-processing analysis of distributed joins, where the dominant cost is moving data between machines and the cheapest join is the one that moves the least."
    },
    typicalValues: [
      "Spark `spark.sql.autoBroadcastJoinThreshold` defaults to 10 MB; raising it to tens or low hundreds of MB is common for dimensions",
      "Broadcast tables must fit in driver and executor memory several times over",
      "A shuffle join of a 500M-row fact often writes hundreds of GB of shuffle data"
    ],
    implementationNotes: [
      "Check the physical plan (`EXPLAIN` or the Spark UI) for `BroadcastHashJoin` versus `SortMergeJoin` before tuning anything.",
      "Keep table statistics fresh (`ANALYZE TABLE ... COMPUTE STATISTICS`) so the optimizer can see that the dimension is small.",
      "Hint deliberately with `/*+ BROADCAST(d) */` when the small side is reliably small after filters.",
      "Filter and project the dimension before the join so the broadcast payload stays small."
    ],
    antiPatterns: [
      "Shuffling a 500M-row fact table to join a 2 MB store dimension because statistics are missing.",
      "Forcing a broadcast hint on a dimension that has grown to several GB, crashing the driver.",
      "Setting the broadcast threshold to -1 cluster-wide to silence one failure.",
      "Joining before filtering, so the broadcast side carries columns and rows the query never uses."
    ],
    triggerPhrases: [
      "spark join is slow",
      "huge shuffle on a small dimension join",
      "broadcast join out of memory",
      "sort merge join vs broadcast",
      "autobroadcastjointhreshold",
      "join a big table to a small lookup"
    ],
    companionTerms: ["shuffling-network-spill", "adaptive-query-execution", "data-skew-hot-partition"],
    relatedTerms: ["key-salting-skew-mitigation", "memory-spill-to-disk", "dynamic-partition-pruning", "compute-storage-separation"],
    promptRule: "Broadcast small, filtered dimensions and keep statistics current so large facts are never shuffled to join a lookup table.",
    promptAvoid: "shuffle joins against tiny dimensions, or forced broadcasts of tables that no longer fit in memory.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "Join a 500M-row orders fact to a 2 MB store dimension: compare a shuffle join, a broadcast join and a broadcast forced on a 6 GB table.",
      nodes: [
        { id: "fact", label: "fct_orders (500M rows)", layer: "Storage" },
        { id: "dim", label: "dim_store (2 MB)", layer: "Storage" },
        { id: "shuffleFact", label: "shuffle fact by store_id", layer: "Compute", defaultLatencyMs: 410000 },
        { id: "shuffleDim", label: "shuffle dim by store_id", layer: "Compute" },
        { id: "bcast", label: "broadcast dim to executors", layer: "Compute" },
        { id: "join", label: "join", layer: "Compute" },
        { id: "out", label: "orders_by_region", layer: "Serving" }
      ],
      edges: [
        { from: "fact", to: "shuffleFact" },
        { from: "dim", to: "shuffleDim" },
        { from: "dim", to: "bcast" },
        { from: "shuffleFact", to: "join" },
        { from: "shuffleDim", to: "join" },
        { from: "bcast", to: "join" },
        { from: "join", to: "out" }
      ],
      scenarios: [
        {
          id: "smj",
          label: "Sort-merge shuffle join (no stats)",
          nodeStates: { fact: "healthy", dim: "healthy", shuffleFact: "degraded", shuffleDim: "healthy", bcast: "skipped", join: "healthy", out: "healthy" },
          summaryMetric: { label: "Shuffle written / stage time", value: "212 GB / 9 min" },
          explanation: "Without statistics the optimizer cannot see the dimension is tiny, so it repartitions all 500M fact rows across the network."
        },
        {
          id: "broadcast",
          label: "Broadcast hash join",
          nodeStates: { fact: "healthy", dim: "healthy", shuffleFact: "skipped", shuffleDim: "skipped", bcast: "healthy", join: "healthy", out: "healthy" },
          summaryMetric: { label: "Shuffle written / stage time", value: "0 GB (2 MB broadcast) / 1 min 40 s" },
          explanation: "Each executor gets a copy of the dimension and joins its fact partitions locally, so the fact never crosses the network."
        },
        {
          id: "forced",
          label: "BROADCAST hint on a 6 GB table",
          nodeStates: { fact: "healthy", dim: "degraded", shuffleFact: "skipped", shuffleDim: "skipped", bcast: "failed", join: "failed", out: "skipped" },
          summaryMetric: { label: "Shuffle written / stage time", value: "Driver out of memory" },
          explanation: "The hinted table grew far past what the driver can collect and ship; the job fails instead of falling back to a shuffle."
        }
      ]
    }
  },
  {
    slug: "key-salting-skew-mitigation",
    term: "Key Salting for Join Skew",
    aka: ["salted join", "salting hot keys", "skew join mitigation", "NULL key skew"],
    domain: "data-engineering",
    short: "Split a hot join key (NULL or a mega-tenant) across N salted sub-keys so one task stops processing most of the data.",
    definition: "A hash-partitioned join or aggregation sends every row with the same key to the same task, so a hot key such as NULL, an 'unknown' placeholder or one giant tenant leaves a single task with most of the data while the rest finish idle. Salting appends a random suffix from 0 to N-1 to the hot key on the large side and replicates the matching rows on the small side N times, spreading the hot key across N tasks. Filter or separately handle NULL keys first, since they never match in an inner join, and salt only the keys that are actually hot.",
    voiceLineage: {
      primaryVoice: "Martin Kleppmann · Distributed Compute",
      voiceId: "martin-kleppmann",
      traditionNote: "Rooted in partitioning theory, where hash partitioning balances load only when keys are evenly popular and hot keys must be split deliberately by the application."
    },
    typicalValues: [
      "Salt factor N of 8–64 for the hot keys, sized so each salted slice is close to the median task size",
      "A key holding more than ~5–10× the median partition size is a salting candidate",
      "Spark AQE skew handling triggers when a partition exceeds `skewedPartitionFactor` (default 5) × the median and the byte threshold"
    ],
    implementationNotes: [
      "Profile key frequencies first (`GROUP BY key ORDER BY COUNT(*) DESC LIMIT 20`) to find the actual hot keys.",
      "Drop or route NULL join keys separately; in an inner join they produce no matches but still land on one task.",
      "On the large side add `salt = FLOOR(RAND() * N)`; on the small side explode each hot key into N rows with salt 0..N-1, then join on (key, salt).",
      "Try engine-native skew handling first (Spark AQE `skewJoin`) and salt manually only when it is not enough."
    ],
    antiPatterns: [
      "Joining on a column where 40% of rows are NULL and wondering why one task runs for an hour.",
      "Salting every key, multiplying the small side N times for no benefit.",
      "Adding executors to a skewed job, which only adds idle workers next to the one overloaded task.",
      "Salting an aggregation without a second pass to recombine the partial results per original key."
    ],
    triggerPhrases: [
      "one spark task takes forever",
      "join skew on null keys",
      "salting a join key",
      "executor out of memory on one partition",
      "199 of 200 tasks finished",
      "hot tenant slows the whole job"
    ],
    companionTerms: ["data-skew-hot-partition", "adaptive-query-execution", "broadcast-vs-shuffle-join"],
    relatedTerms: ["shuffling-network-spill", "memory-spill-to-disk", "partition-key-ordering-guarantee", "spill-safe-deduplication"],
    promptRule: "Profile key frequencies, route NULL keys separately, and salt only the hot keys across N buckets when engine skew handling is not enough.",
    promptAvoid: "scaling out a skewed job, salting every key, or leaving NULL keys in the shuffle.",
    demoConfig: {
      archetype: "distribution-drift-lab",
      caption: "Grey bars are an even spread of rows across 8 join tasks; slide the hot-key concentration from unsalted (NULL customer_id on t6–t7) toward fully salted.",
      metricLabel: "Rows per join task (hash on customer_id) — skew monitor",
      baselineBins: [125, 125, 125, 125, 125, 125, 125, 125],
      binLabels: ["t0", "t1", "t2", "t3", "t4", "t5", "t6", "t7"],
      sliders: [
        { id: "tailInflate", label: "Hot-key concentration (3 = unsalted, 0 = salted × 16)", min: 0, max: 4, step: 0.25, defaultValue: 3 },
        { id: "skew", label: "Mega-tenant tilt across key ranges", min: 0, max: 4, step: 0.5, defaultValue: 0 }
      ],
      toggles: [{ id: "showReference", label: "Show even-spread baseline", defaultChecked: true }],
      statLabel: "PSI",
      alertThreshold: 0.2
    }
  },
  {
    slug: "adaptive-query-execution",
    term: "Adaptive Query Execution (AQE)",
    aka: ["AQE", "runtime query re-optimization", "shuffle partition coalescing", "dynamic join switching"],
    domain: "data-engineering",
    short: "Re-plan a query between stages from real shuffle sizes: coalesce tiny partitions, switch to broadcast, split skew.",
    definition: "A static query plan is fixed at compile time from estimates, so a filter that keeps 1% of rows still gets a 200-partition shuffle and a sort-merge join sized for the unfiltered table. Adaptive query execution in Spark pauses at each shuffle boundary, reads the actual partition sizes and re-optimizes the rest of the plan. It coalesces small shuffle partitions, converts sort-merge joins to broadcast joins when one side turns out small, and splits oversized skewed partitions, which removes most manual tuning of shuffle partition counts.",
    voiceLineage: {
      primaryVoice: "Martin Kleppmann · Distributed Compute",
      voiceId: "martin-kleppmann",
      traditionNote: "Follows the batch-execution view that cost estimates made before data is seen are guesses, and that the materialized boundary between stages is the natural point to correct them."
    },
    typicalValues: [
      "Enabled by default since Spark 3.2 (`spark.sql.adaptive.enabled=true`)",
      "Advisory partition size around 64 MB (`spark.sql.adaptive.advisoryPartitionSizeInBytes`)",
      "Skew split when a partition is > 5× the median and above 256 MB (default `skewedPartitionFactor` and threshold)"
    ],
    implementationNotes: [
      "Confirm AQE is on and read the final plan in the Spark UI (`AdaptiveSparkPlan isFinalPlan=true`), not the initial one.",
      "Set a generous initial `spark.sql.shuffle.partitions` and let coalescing shrink it, rather than hand-tuning per job.",
      "Enable `spark.sql.adaptive.skewJoin.enabled` and check that skewed partitions are actually split.",
      "Remember AQE only acts at shuffle boundaries; it cannot fix a bad scan or a missing filter."
    ],
    antiPatterns: [
      "Hardcoding `spark.sql.shuffle.partitions=2000` on every job and disabling AQE, producing thousands of kilobyte-sized tasks.",
      "Reading the pre-execution plan and concluding the join was sort-merge when AQE switched it at runtime.",
      "Expecting AQE to repair a non-shuffle bottleneck such as a full scan without pruning.",
      "Turning AQE off globally because one job regressed instead of tuning that job."
    ],
    triggerPhrases: [
      "spark adaptive query execution",
      "too many small shuffle partitions",
      "how many shuffle partitions should i use",
      "spark plan changed at runtime",
      "aqe skew join",
      "join strategy switched to broadcast"
    ],
    companionTerms: ["broadcast-vs-shuffle-join", "key-salting-skew-mitigation", "shuffling-network-spill"],
    relatedTerms: ["memory-spill-to-disk", "dynamic-partition-pruning", "data-skew-hot-partition", "compute-storage-separation"],
    promptRule: "Leave Spark AQE on with skew-join handling, set a generous initial shuffle partition count, and read the final adaptive plan.",
    promptAvoid: "hardcoded shuffle partition counts with AQE disabled, or diagnosing from the pre-execution plan.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "A filter keeps 1% of 2 billion events before joining campaigns; compare a static plan, AQE re-planning at the shuffle, and a skewed key with skew handling off.",
      nodes: [
        { id: "scan", label: "scan fct_events (2B rows)", layer: "Storage" },
        { id: "filter", label: "filter (selectivity unknown at plan time)", layer: "Compute" },
        { id: "exchange", label: "shuffle exchange", layer: "Compute" },
        { id: "join", label: "join dim_campaign", layer: "Compute" },
        { id: "agg", label: "aggregate", layer: "Compute" },
        { id: "out", label: "campaign_daily", layer: "Serving" }
      ],
      edges: [
        { from: "scan", to: "filter" },
        { from: "filter", to: "exchange" },
        { from: "exchange", to: "join" },
        { from: "join", to: "agg" },
        { from: "agg", to: "out" }
      ],
      scenarios: [
        {
          id: "static",
          label: "AQE off: static plan",
          nodeStates: { scan: "healthy", filter: "healthy", exchange: "degraded", join: "degraded", agg: "healthy", out: "healthy" },
          summaryMetric: { label: "Join stage time", value: "14 min (2,000 tasks of ~3 MB)" },
          explanation: "The plan was sized for the unfiltered table: thousands of tiny shuffle tasks feed a sort-merge join even though one side is now 6 MB."
        },
        {
          id: "aqe",
          label: "AQE on",
          nodeStates: { scan: "healthy", filter: "healthy", exchange: "healthy", join: "healthy", agg: "healthy", out: "healthy" },
          summaryMetric: { label: "Join stage time", value: "3 min 50 s (coalesced to 96 tasks)" },
          explanation: "At the shuffle boundary AQE sees real sizes, coalesces partitions toward 64 MB and switches the join to broadcast."
        },
        {
          id: "skewOff",
          label: "AQE on, skew join disabled",
          nodeStates: { scan: "healthy", filter: "healthy", exchange: "healthy", join: "degraded", agg: "healthy", out: "degraded" },
          summaryMetric: { label: "Join stage time", value: "41 min (one 38 GB task)" },
          explanation: "One campaign holds most filtered rows; without skew splitting a single task processes 38 GB while the others sit idle."
        }
      ]
    }
  },
  {
    slug: "memory-spill-to-disk",
    term: "Operator Memory Spill to Disk",
    aka: ["disk spill", "bytes spilled to remote storage", "sort spill", "hash aggregate spill"],
    domain: "data-engineering",
    short: "When a sort, join or aggregate outgrows its memory it spills to disk and slows sharply; fix the data shape before scaling.",
    definition: "Sorts, hash joins, window functions and hash aggregates build in-memory structures per task, and when the data for one task exceeds its execution memory the engine writes intermediate runs to local disk and later merges them back. Local spill can make an operator several times slower, and warehouses that spill further to remote object storage slow down by an order of magnitude or more. The usual causes are oversized or skewed tasks, exploding joins and wide rows, so the fix is more and smaller partitions, earlier filtering and projection, or skew handling before buying bigger compute.",
    voiceLineage: {
      primaryVoice: "Martin Kleppmann · Distributed Compute",
      voiceId: "martin-kleppmann",
      traditionNote: "Draws on storage-engine and batch-execution analysis of external sorting and hashing, where performance falls off a cliff once working sets no longer fit in memory."
    },
    typicalValues: [
      "Spark UI 'Spill (Memory)' and 'Spill (Disk)' per stage; any sustained disk spill on a hot stage deserves a look",
      "Snowflake query profile: 'Bytes spilled to local storage' is a warning, 'to remote storage' is urgent",
      "Target shuffle partitions of roughly 100–200 MB so each task's working set fits"
    ],
    implementationNotes: [
      "Find the spilling operator in the query profile and check whether one task or all tasks spill.",
      "If one task spills, treat it as skew; if all do, raise the partition count or reduce rows and columns before the operator.",
      "Project only needed columns before sorts and joins, since wide rows multiply memory per row.",
      "Scale warehouse or executor memory only after the data shape is fixed, and confirm spill actually drops."
    ],
    antiPatterns: [
      "Doubling warehouse size for a query whose spill comes from one skewed join key.",
      "`SELECT *` into a window function over billions of rows, carrying 200 unused columns through the sort.",
      "Running a 20 GB shuffle in 8 partitions because the partition count was copied from a small job.",
      "Ignoring 'bytes spilled to remote storage' because the query eventually finishes."
    ],
    triggerPhrases: [
      "query spilling to disk",
      "bytes spilled to remote storage",
      "spark stage shows huge spill",
      "query 20x slower than yesterday",
      "should we size up the warehouse",
      "window function very slow on a big table"
    ],
    companionTerms: ["shuffling-network-spill", "key-salting-skew-mitigation", "warehouse-autoscaling-concurrency"],
    relatedTerms: ["adaptive-query-execution", "spill-safe-deduplication", "broadcast-vs-shuffle-join", "parquet-row-group-sizing"],
    promptRule: "Diagnose spill by operator and task, then fix skew, partition count and column width before adding memory or warehouse size.",
    promptAvoid: "scaling compute blindly to make spill go away.",
    demoConfig: {
      archetype: "curve-slider-sim",
      caption: "Illustrative spill curve: as data per task passes its execution memory, the share of operator input spilled climbs steeply; move the memory limit to see the cliff shift.",
      xLabel: "Data per task (GB)",
      yLabel: "Operator input spilled (%)",
      xRange: [0, 16],
      yRange: [0, 100],
      formulaId: "sigmoid-response",
      sliders: [
        { id: "midpoint", label: "Execution memory per task", min: 1, max: 12, step: 0.5, defaultValue: 4, unit: "GB" },
        { id: "steepness", label: "Cliff sharpness", min: 0.5, max: 3, step: 0.25, defaultValue: 1.5 }
      ],
      presets: [
        { label: "16 GB executor, 4 cores", values: { midpoint: 2.5, steepness: 1.5 } },
        { label: "16 GB executor, 2 cores", values: { midpoint: 5, steepness: 1.5 } },
        { label: "64 GB memory-optimized, 4 cores", values: { midpoint: 10, steepness: 1.5 } }
      ],
      readouts: [
        { id: "x90", label: "Task size where 90% spills", unit: "GB" },
        { id: "slopeAtMid", label: "Spill growth at the memory limit", unit: "% per GB" }
      ]
    }
  },
  {
    slug: "predicate-pushdown-busting",
    term: "Predicate Pushdown Busting",
    aka: ["non-sargable predicate", "function on partition column", "pruning defeated", "implicit cast scan"],
    domain: "data-engineering",
    short: "Wrapping a partition or cluster column in a function or cast (DATE(ts), LOWER(col)) stops the engine from pruning files.",
    definition: "Engines prune partitions and skip files by comparing a filter's literal directly against the column's partition values or min/max statistics. Writing `DATE(event_ts) = '2026-12-01'`, `LOWER(email) = ...` or comparing a STRING column with a number forces the engine to evaluate the expression on every row, so it reads everything and filters afterward. Rewrite filters as ranges on the raw column, store normalized values at write time, and match literal types to column types so the predicate reaches the scan.",
    voiceLineage: {
      primaryVoice: "Joe Reis · Distributed Compute",
      voiceId: "joe-reis",
      traditionNote: "Belongs to the lifecycle's serving-stage practice of writing queries that cooperate with the storage layout, since the cheapest bytes are the ones never read."
    },
    typicalValues: [
      "Range form: `event_ts >= '2026-12-01' AND event_ts < '2026-12-02'` instead of `DATE(event_ts) = '2026-12-01'`",
      "Partitions or files scanned should drop to a small fraction for selective filters; equal to total means pushdown failed",
      "Literal types matching column types (string IDs compared to string literals)"
    ],
    implementationNotes: [
      "Check partitions or files scanned versus total in the query profile for every heavy scheduled query.",
      "Rewrite function-wrapped filters as half-open ranges or equality on the raw column.",
      "Persist normalized columns (`email_lower`) at write time when case-insensitive lookups are common.",
      "Watch for implicit casts in joins and filters, such as a STRING `order_id` compared with an integer literal."
    ],
    antiPatterns: [
      "`WHERE DATE(event_ts) = CURRENT_DATE - 1` on a table partitioned by event_ts.",
      "`WHERE CAST(order_date AS STRING) LIKE '2026-12%'` to filter a month.",
      "Comparing a STRING `order_id` column with the number 12345, forcing a per-row cast.",
      "Filtering a view whose definition already wraps the partition column in a function."
    ],
    triggerPhrases: [
      "query scans the whole table despite a date filter",
      "partition pruning not working",
      "where date(timestamp) is slow",
      "bytes scanned too high",
      "filter not pushed down",
      "full table scan on a partitioned table"
    ],
    companionTerms: ["partition-pruning", "metadata-manifest-pruning", "dynamic-partition-pruning"],
    relatedTerms: ["partition-evolution-hidden", "clustering-z-ordering", "query-cost-attribution", "dag-idempotent-logical-date"],
    promptRule: "Filter partition and cluster columns with raw-column ranges and type-matched literals so predicates reach the scan.",
    promptAvoid: "functions or casts around partition, cluster or join key columns in WHERE clauses.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "Three years of events partitioned by days(event_ts) and clustered on email; the same intent written three ways, with what the scan actually reads.",
      leftTable: {
        name: "events layout (1,095 daily partitions, 8.4 TB)",
        columns: ["column", "type", "layout role"],
        rows: [
          ["event_ts", "TIMESTAMP", "partitioned by days(event_ts)"],
          ["email_lower", "STRING", "cluster key (normalized at write)"],
          ["order_id", "STRING", "min/max stats collected"]
        ]
      },
      modes: [
        {
          id: "wrapped",
          label: "DATE(event_ts) = '2026-12-01'",
          sqlSnippet: "SELECT COUNT(*) FROM events\nWHERE DATE(event_ts) = '2026-12-01';",
          outputColumns: ["scan metric", "value"],
          outputRows: [["partitions scanned", "1,095 of 1,095"], ["bytes scanned", "8.4 TB"], ["runtime", "6 min 12 s"]],
          status: "error",
          metricReadout: { label: "Bytes scanned", value: "8.4 TB", delta: "function hides the partition column" }
        },
        {
          id: "cast",
          label: "order_id = 12345 (number vs STRING)",
          sqlSnippet: "SELECT * FROM events\nWHERE event_ts >= '2026-12-01' AND event_ts < '2026-12-02'\n  AND order_id = 12345;  -- implicit cast per row",
          outputColumns: ["scan metric", "value"],
          outputRows: [["partitions scanned", "1 of 1,095"], ["files scanned", "212 of 212 in partition"], ["runtime", "14 s"]],
          status: "warn",
          metricReadout: { label: "Bytes scanned", value: "7.9 GB", delta: "partition pruned, file stats unused" }
        },
        {
          id: "range",
          label: "Half-open range + typed literal",
          sqlSnippet: "SELECT * FROM events\nWHERE event_ts >= '2026-12-01' AND event_ts < '2026-12-02'\n  AND order_id = '12345';",
          outputColumns: ["scan metric", "value"],
          outputRows: [["partitions scanned", "1 of 1,095"], ["files scanned", "3 of 212 in partition"], ["runtime", "1.2 s"]],
          status: "ok",
          metricReadout: { label: "Bytes scanned", value: "110 MB", delta: "partition and file stats both used" }
        }
      ]
    }
  },
  {
    slug: "dynamic-partition-pruning",
    term: "Dynamic Partition Pruning (DPP)",
    aka: ["DPP", "runtime partition pruning", "runtime filter", "join-based pruning"],
    domain: "data-engineering",
    short: "Prune fact partitions at runtime from a filtered dimension join, so a quarter filter on dim_date skips years of history.",
    definition: "Static pruning only works when the filter sits directly on the fact table's partition column, but analytical queries usually filter a dimension, such as `dim_date.fiscal_quarter = '2026-Q4'`, and join it to the fact. Dynamic partition pruning evaluates the filtered dimension first, collects the matching join keys and pushes them into the fact scan as a runtime filter, so only matching partitions are read. It needs the join key to be the fact's partition column with no casts or expressions in the join condition, and the engine must judge the dimension side selective enough to build the filter.",
    voiceLineage: {
      primaryVoice: "Joe Reis · Distributed Compute",
      voiceId: "joe-reis",
      traditionNote: "Fits the lifecycle's serving-stage concern with dimensional queries that filter on business attributes while storage is organized by technical keys."
    },
    typicalValues: [
      "Spark: `spark.sql.optimizer.dynamicPartitionPruning.enabled=true` (default since 3.0)",
      "Join directly on the fact partition column (`f.date_key = d.date_key`) with matching types",
      "Expect partitions scanned to drop from all history to the filtered window"
    ],
    implementationNotes: [
      "Partition the fact on the key used to join its most-filtered dimension, usually a date key.",
      "Keep the join condition a plain equality on matching types; casts or functions disable runtime filtering.",
      "Verify in the plan that a `dynamicpruningexpression` or runtime filter appears on the fact scan.",
      "When DPP cannot apply, push the dimension filter into the fact query as an explicit date range."
    ],
    antiPatterns: [
      "Joining `CAST(f.date_key AS STRING) = d.date_key_str`, which silently disables runtime pruning.",
      "Partitioning the fact by ingestion date while every query filters by business date through dim_date.",
      "Expecting a filter on a dimension attribute to prune when the fact is not partitioned on the join key.",
      "Turning a dimension filter into a correlated subquery the optimizer cannot convert into a runtime filter."
    ],
    triggerPhrases: [
      "filter on dimension does not prune fact",
      "query scans all partitions despite date filter on dim_date",
      "dynamic partition pruning spark",
      "runtime filter not applied",
      "star schema query slow",
      "fiscal quarter filter scans full history"
    ],
    companionTerms: ["partition-pruning", "predicate-pushdown-busting", "star-schema"],
    relatedTerms: ["broadcast-vs-shuffle-join", "adaptive-query-execution", "partition-evolution-hidden", "metadata-manifest-pruning"],
    promptRule: "Partition facts on the join key of their most-filtered dimension and join with plain, type-matched equality so runtime pruning applies.",
    promptAvoid: "casts or expressions in fact-to-dimension join conditions.",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "fct_sales is partitioned by quarter; the query filters dim_date.fiscal_quarter = '2026-Q4'. Cells show which fact partitions each plan reads.",
      rowLabels: ["2023", "2024", "2025", "2026"],
      colLabels: ["Q1", "Q2", "Q3", "Q4"],
      colorScale: "status",
      modes: [
        {
          id: "noDpp",
          label: "No runtime pruning",
          cells: [
            [{ value: 1, display: "read", detail: "Fact scanned before the join filters it", state: "warn" }, { value: 1, display: "read", detail: "Scanned", state: "warn" }, { value: 1, display: "read", detail: "Scanned", state: "warn" }, { value: 1, display: "read", detail: "Scanned", state: "warn" }],
            [{ value: 1, display: "read", detail: "Scanned", state: "warn" }, { value: 1, display: "read", detail: "Scanned", state: "warn" }, { value: 1, display: "read", detail: "Scanned", state: "warn" }, { value: 1, display: "read", detail: "Scanned", state: "warn" }],
            [{ value: 1, display: "read", detail: "Scanned", state: "warn" }, { value: 1, display: "read", detail: "Scanned", state: "warn" }, { value: 1, display: "read", detail: "Scanned", state: "warn" }, { value: 1, display: "read", detail: "Scanned", state: "warn" }],
            [{ value: 1, display: "read", detail: "Scanned", state: "warn" }, { value: 1, display: "read", detail: "Scanned", state: "warn" }, { value: 1, display: "read", detail: "Scanned", state: "warn" }, { value: 1, display: "read", detail: "Needed", state: "active" }]
          ],
          summaryReadout: { label: "Fact partitions read", value: "16 of 16" }
        },
        {
          id: "dpp",
          label: "DPP on f.date_key = d.date_key",
          cells: [
            [{ value: 0, display: "skip", detail: "Runtime filter from dim_date excludes it", state: "pruned" }, { value: 0, display: "skip", detail: "Pruned", state: "pruned" }, { value: 0, display: "skip", detail: "Pruned", state: "pruned" }, { value: 0, display: "skip", detail: "Pruned", state: "pruned" }],
            [{ value: 0, display: "skip", detail: "Pruned", state: "pruned" }, { value: 0, display: "skip", detail: "Pruned", state: "pruned" }, { value: 0, display: "skip", detail: "Pruned", state: "pruned" }, { value: 0, display: "skip", detail: "Pruned", state: "pruned" }],
            [{ value: 0, display: "skip", detail: "Pruned", state: "pruned" }, { value: 0, display: "skip", detail: "Pruned", state: "pruned" }, { value: 0, display: "skip", detail: "Pruned", state: "pruned" }, { value: 0, display: "skip", detail: "Pruned", state: "pruned" }],
            [{ value: 0, display: "skip", detail: "Pruned", state: "pruned" }, { value: 0, display: "skip", detail: "Pruned", state: "pruned" }, { value: 0, display: "skip", detail: "Pruned", state: "pruned" }, { value: 1, display: "read", detail: "Only matching date keys", state: "active" }]
          ],
          summaryReadout: { label: "Fact partitions read", value: "1 of 16" }
        },
        {
          id: "castJoin",
          label: "Join on CAST(f.date_key AS STRING)",
          cells: [
            [{ value: 1, display: "read", detail: "Cast in the join disables the runtime filter", state: "warn" }, { value: 1, display: "read", detail: "Scanned", state: "warn" }, { value: 1, display: "read", detail: "Scanned", state: "warn" }, { value: 1, display: "read", detail: "Scanned", state: "warn" }],
            [{ value: 1, display: "read", detail: "Scanned", state: "warn" }, { value: 1, display: "read", detail: "Scanned", state: "warn" }, { value: 1, display: "read", detail: "Scanned", state: "warn" }, { value: 1, display: "read", detail: "Scanned", state: "warn" }],
            [{ value: 1, display: "read", detail: "Scanned", state: "warn" }, { value: 1, display: "read", detail: "Scanned", state: "warn" }, { value: 1, display: "read", detail: "Scanned", state: "warn" }, { value: 1, display: "read", detail: "Scanned", state: "warn" }],
            [{ value: 1, display: "read", detail: "Scanned", state: "warn" }, { value: 1, display: "read", detail: "Scanned", state: "warn" }, { value: 1, display: "read", detail: "Scanned", state: "warn" }, { value: 1, display: "read", detail: "Needed", state: "active" }]
          ],
          summaryReadout: { label: "Fact partitions read", value: "16 of 16 (cast broke DPP)" }
        }
      ]
    }
  },
  {
    slug: "spill-safe-deduplication",
    term: "Spill-Safe Distributed Deduplication",
    aka: ["keyed dedupe", "ROW_NUMBER dedupe", "QUALIFY dedupe", "SELECT DISTINCT trap"],
    domain: "data-engineering",
    short: "Dedupe by business key with ROW_NUMBER() or QUALIFY, not SELECT DISTINCT * over wide rows that differ in load metadata.",
    definition: "`SELECT DISTINCT *` compares every column of every row, so on a wide table it shuffles and sorts the full row width, spills heavily and still keeps duplicates whose load metadata, such as an ingestion timestamp, differs. Keyed deduplication partitions only by the business key and keeps one row per key by a deterministic order, for example the latest `ingested_at`. Hashing the business columns into a compact key first further reduces shuffle width when no natural key exists.",
    voiceLineage: {
      primaryVoice: "Joe Reis · Distributed Compute",
      voiceId: "joe-reis",
      traditionNote: "Comes from the lifecycle's transformation-stage practice of defining duplicates by business identity rather than byte equality, which keeps dedupe both correct and cheap."
    },
    typicalValues: [
      "`QUALIFY ROW_NUMBER() OVER (PARTITION BY event_id ORDER BY ingested_at DESC) = 1`",
      "Dedupe on the narrowest key that defines identity; carry other columns only for the winning row",
      "Deterministic tie-breakers (`ingested_at DESC, _file_name, _row_offset`) so reruns pick the same row"
    ],
    implementationNotes: [
      "Define duplicate identity explicitly: a source primary key, event ID or a hash of business columns excluding load metadata.",
      "Use `QUALIFY` (or a filtered `ROW_NUMBER()` subquery) instead of `DISTINCT *`.",
      "Dedupe incrementally against only the new window plus a lookback, not the whole history on every run.",
      "Assert uniqueness of the key after dedupe with a test."
    ],
    antiPatterns: [
      "`SELECT DISTINCT *` on a 240-column raw table that includes `_ingested_at`, keeping every retry duplicate.",
      "`ROW_NUMBER()` ordered by a non-unique column, so reruns keep a different row each time.",
      "Re-deduping five years of history on every hourly run.",
      "Hashing all columns including load metadata, so the hash differs for true duplicates."
    ],
    triggerPhrases: [
      "select distinct not removing duplicates",
      "dedupe a huge table",
      "duplicate rows after retries",
      "remove duplicates keep latest",
      "distinct query spilling",
      "row_number dedupe pattern"
    ],
    companionTerms: ["qualify-deduplication", "idempotency", "memory-spill-to-disk"],
    relatedTerms: ["webhook-deduplication-window", "unique-not-null-tests", "shuffling-network-spill", "high-watermark-incremental"],
    promptRule: "Deduplicate on an explicit business key with ROW_NUMBER()/QUALIFY and a deterministic tie-breaker, then test key uniqueness.",
    promptAvoid: "SELECT DISTINCT * over wide rows or hashes that include load metadata.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "raw_events holds a retried re-ingest of e1 and an exact duplicate of e3 (240 columns in production; 5 shown).",
      leftTable: {
        name: "raw_events (240 columns, 5 shown)",
        columns: ["event_id", "user_id", "event_type", "payload_hash", "_ingested_at"],
        rows: [
          ["e1", "u1", "click", "a91f", "10:00:01"],
          ["e1", "u1", "click", "a91f", "10:05:12"],
          ["e2", "u2", "view", "77c0", "10:00:02"],
          ["e3", "u1", "purchase", "5d2e", "10:00:04"],
          ["e3", "u1", "purchase", "5d2e", "10:00:04"]
        ]
      },
      modes: [
        {
          id: "distinct",
          label: "SELECT DISTINCT *",
          sqlSnippet: "SELECT DISTINCT * FROM raw_events;",
          outputColumns: ["event_id", "event_type", "_ingested_at"],
          outputRows: [["e1", "click", "10:00:01"], ["e1", "click", "10:05:12"], ["e2", "view", "10:00:02"], ["e3", "purchase", "10:00:04"]],
          status: "error",
          metricReadout: { label: "Rows out (3 unique events)", value: "4", delta: "full-width sort spilled 1.9 TB in production" },
          highlightRows: [0, 1]
        },
        {
          id: "hashAll",
          label: "Hash of all columns",
          sqlSnippet: "SELECT * FROM raw_events\nQUALIFY ROW_NUMBER() OVER (PARTITION BY HASH(*) ORDER BY _ingested_at) = 1;",
          outputColumns: ["event_id", "event_type", "_ingested_at"],
          outputRows: [["e1", "click", "10:00:01"], ["e1", "click", "10:05:12"], ["e2", "view", "10:00:02"], ["e3", "purchase", "10:00:04"]],
          status: "warn",
          metricReadout: { label: "Rows out (3 unique events)", value: "4", delta: "hash includes _ingested_at" },
          highlightRows: [0, 1]
        },
        {
          id: "keyed",
          label: "ROW_NUMBER by event_id",
          sqlSnippet: "SELECT * FROM raw_events\nQUALIFY ROW_NUMBER() OVER (\n  PARTITION BY event_id ORDER BY _ingested_at DESC, _row_offset DESC\n) = 1;",
          outputColumns: ["event_id", "event_type", "_ingested_at"],
          outputRows: [["e1", "click", "10:05:12"], ["e2", "view", "10:00:02"], ["e3", "purchase", "10:00:04"]],
          status: "ok",
          metricReadout: { label: "Rows out (3 unique events)", value: "3", delta: "shuffle keyed on one column" }
        }
      ]
    }
  },
  {
    slug: "spot-preemption-checkpointing",
    term: "Spot Instance Preemption & Checkpointing",
    aka: ["spot interruption", "preemptible VMs", "checkpointing long jobs", "spot reclamation"],
    domain: "data-engineering",
    short: "Spot capacity can vanish mid-job, so checkpoint state and keep writes idempotent to resume instead of recomputing hours.",
    definition: "Spot and preemptible instances cost a fraction of on-demand capacity but can be reclaimed by the cloud provider with as little as a 30-second to 2-minute warning. A long Spark or Flink job that loses executors without checkpoints recomputes lost shuffle and state from the beginning, and a job whose sink appends output duplicates the partitions it already wrote. Running safely on spot means periodic checkpoints of stream state or batch stage outputs, on-demand drivers and coordinators, and idempotent overwrite-by-partition sinks so a restart converges to the same result.",
    voiceLineage: {
      primaryVoice: "Joe Reis · Distributed Compute",
      voiceId: "joe-reis",
      traditionNote: "Reflects the lifecycle's architecture undercurrent of designing for failure, where cheap but unreliable capacity is acceptable only when restarts are routine and safe."
    },
    typicalValues: [
      "Interruption notice of about 2 minutes on AWS and 30 seconds on GCP and Azure",
      "Flink or Spark streaming checkpoints every 1–10 minutes to durable object storage",
      "On-demand driver and core nodes; spot only for stateless or easily recomputed executors"
    ],
    implementationNotes: [
      "Keep the driver, job manager and shuffle-service nodes on on-demand capacity.",
      "Checkpoint streaming state to object storage at an interval matched to how much recompute you can tolerate.",
      "Break long batch jobs into stages that persist intermediate outputs, so a restart resumes at the last completed stage.",
      "Write sinks idempotently (overwrite the logical partition or MERGE) so a restarted task cannot duplicate output.",
      "Diversify spot instance types and zones to lower the chance of losing all executors at once."
    ],
    antiPatterns: [
      "Running a 4-hour job entirely on spot, driver included, with no intermediate persistence.",
      "Checkpointing streaming state to local executor disks that disappear with the instance.",
      "Appending output partitions, so the retried stage writes the same rows twice.",
      "Requesting a single spot instance type in one zone for the whole cluster."
    ],
    triggerPhrases: [
      "spot instances keep getting reclaimed",
      "job restarts from scratch after node loss",
      "preemptible vm interruption",
      "save costs with spot for spark",
      "flink checkpoint interval",
      "executor lost mid job"
    ],
    companionTerms: ["checkpoint-restartability", "idempotency", "exactly-once-semantics"],
    relatedTerms: ["compute-storage-separation", "atomic-swap-staging-table", "shuffling-network-spill", "cascade-failure-bulkhead"],
    promptRule: "Run spot workloads with on-demand drivers, durable checkpoints and idempotent partition-overwrite sinks so preemption only costs the last interval.",
    promptAvoid: "spot drivers, local-disk checkpoints or append-only sinks on interruptible capacity.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "A 3-hour sessionization job on spot executors loses capacity at 2 h 50 min; compare no checkpoints, 10-minute checkpoints and a restart with append writes.",
      nodes: [
        { id: "src", label: "read 3 TB clickstream", layer: "Storage" },
        { id: "sessionize", label: "sessionize (stateful)", layer: "Compute", defaultLatencyMs: 10200000 },
        { id: "ckpt", label: "checkpoint to object storage", layer: "Storage" },
        { id: "agg", label: "aggregate sessions", layer: "Compute" },
        { id: "sink", label: "write daily partitions", layer: "Serving" }
      ],
      edges: [
        { from: "src", to: "sessionize" },
        { from: "sessionize", to: "ckpt" },
        { from: "ckpt", to: "agg" },
        { from: "agg", to: "sink" }
      ],
      scenarios: [
        {
          id: "noCheckpoint",
          label: "Spot reclaim, no checkpoints",
          nodeStates: { src: "replaying", sessionize: "failed", ckpt: "skipped", agg: "skipped", sink: "skipped" },
          summaryMetric: { label: "Work recomputed", value: "2 h 50 min" },
          explanation: "Lost executors took their shuffle and state with them, so the job restarts from the raw read and blows its SLA."
        },
        {
          id: "checkpointed",
          label: "Checkpoint every 10 min",
          nodeStates: { src: "healthy", sessionize: "replaying", ckpt: "healthy", agg: "healthy", sink: "healthy" },
          summaryMetric: { label: "Work recomputed", value: "≤ 10 min" },
          explanation: "Replacement executors restore state from the last checkpoint and continue; the sink overwrites each partition, so output is identical."
        },
        {
          id: "appendSink",
          label: "Checkpointed, but sink appends",
          nodeStates: { src: "healthy", sessionize: "replaying", ckpt: "healthy", agg: "healthy", sink: "failed" },
          summaryMetric: { label: "Duplicate session rows", value: "1.4M in Dec 01 partition" },
          explanation: "The retried write stage appended rows it had already written before the reclaim; overwrite-by-partition would have made the restart safe."
        }
      ]
    }
  },
  {
    slug: "consumer-group-rebalancing",
    term: "Consumer Group Rebalancing & Lag",
    aka: ["consumer rebalance", "cooperative sticky assignor", "static group membership", "max.poll.interval.ms"],
    domain: "data-engineering",
    short: "Partitions move when consumers join, leave or stall; eager rebalances pause the whole group and replay uncommitted work.",
    definition: "A Kafka consumer group spreads a topic's partitions across its members, and any member joining, leaving, crashing or exceeding `max.poll.interval.ms` between polls triggers a rebalance that reassigns partitions. Under the classic eager protocol every consumer stops and gives up all its partitions, and records processed but not yet committed are reprocessed by the new owner, so rolling deploys and slow poll loops cause pauses, lag spikes and duplicates. Cooperative incremental rebalancing, static membership and committing on revocation shrink both the pause and the duplicate window.",
    voiceLineage: {
      primaryVoice: "Martin Kleppmann · Streaming Mechanics",
      voiceId: "martin-kleppmann",
      traditionNote: "Comes from the log-based messaging model, where partition ownership is the unit of parallelism and every change of ownership is a coordination event with delivery consequences."
    },
    typicalValues: [
      "`partition.assignment.strategy=CooperativeStickyAssignor` (or the newer broker-driven consumer protocol) to avoid stop-the-world rebalances",
      "Static membership via `group.instance.id`, with `session.timeout.ms` longer than a pod restart (often 45–120 s)",
      "Processing per poll well under `max.poll.interval.ms` (default 5 min), bounded with `max.poll.records`"
    ],
    implementationNotes: [
      "Commit offsets for processed records in `onPartitionsRevoked` before giving partitions up.",
      "Use static membership so a restarting pod reclaims its own partitions without a full rebalance.",
      "Bound work per poll (`max.poll.records`, or async processing with pause/resume) so slow batches do not get the consumer evicted.",
      "Monitor rebalance rate and lag per partition; frequent rebalances are a symptom, not noise.",
      "Keep processing idempotent, since some reprocessing across a rebalance is unavoidable with at-least-once delivery."
    ],
    antiPatterns: [
      "A blocking HTTP call per record inside the poll loop until the consumer exceeds `max.poll.interval.ms` and is evicted.",
      "Rolling-restarting 12 consumers under eager rebalancing, producing 12 stop-the-world pauses.",
      "Auto-committing offsets on a timer, so records are committed before processing finishes or reprocessed after it.",
      "Running more consumers than partitions and expecting more throughput."
    ],
    triggerPhrases: [
      "kafka consumer group keeps rebalancing",
      "lag spikes during deploys",
      "duplicate processing after a rebalance",
      "max poll interval exceeded",
      "consumer kicked out of the group",
      "cooperative sticky assignor"
    ],
    companionTerms: ["backpressure", "exactly-once-semantics", "partition-key-ordering-guarantee"],
    relatedTerms: ["poison-pill-quarantine", "idempotent-producer-fencing", "idempotency", "freshness-sla"],
    promptRule: "Use cooperative rebalancing with static membership, commit on revocation, and bound work per poll below max.poll.interval.ms.",
    promptAvoid: "eager rebalancing during rolling deploys, timer-based auto-commit, and slow per-record calls inside the poll loop.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "A 12-pod consumer group reads a 24-partition orders topic; compare a rolling deploy under eager and cooperative rebalancing, and a slow poll loop.",
      nodes: [
        { id: "topic", label: "orders topic (24 partitions)", layer: "Source" },
        { id: "coord", label: "group coordinator", layer: "Orchestration" },
        { id: "group", label: "consumer group (12 pods)", layer: "Compute" },
        { id: "commits", label: "offset commits", layer: "Storage" },
        { id: "sink", label: "orders_enriched", layer: "Serving" }
      ],
      edges: [
        { from: "topic", to: "group" },
        { from: "coord", to: "group" },
        { from: "group", to: "commits" },
        { from: "group", to: "sink" }
      ],
      scenarios: [
        {
          id: "eager",
          label: "Rolling deploy, eager rebalancing",
          nodeStates: { topic: "healthy", coord: "replaying", group: "degraded", commits: "degraded", sink: "degraded" },
          summaryMetric: { label: "Peak lag / records reprocessed", value: "1.8M / 42k" },
          explanation: "Each of 12 pod restarts revoked every partition from every member, and uncommitted work was redone by the new owners."
        },
        {
          id: "cooperative",
          label: "Cooperative sticky + static membership",
          nodeStates: { topic: "healthy", coord: "healthy", group: "healthy", commits: "healthy", sink: "healthy" },
          summaryMetric: { label: "Peak lag / records reprocessed", value: "60k / ~300 (in-flight only)" },
          explanation: "Restarting pods reclaim their own partitions within the session timeout while every other member keeps consuming."
        },
        {
          id: "slowPoll",
          label: "Slow poll loop (API call per record)",
          nodeStates: { topic: "healthy", coord: "replaying", group: "failed", commits: "degraded", sink: "degraded" },
          summaryMetric: { label: "Rebalances in the last hour", value: "38" },
          explanation: "Batches take longer than max.poll.interval.ms, so consumers are evicted, partitions move, and the next owner retries the same batch."
        }
      ]
    }
  },
  {
    slug: "tumbling-hopping-session-windows",
    term: "Tumbling, Hopping & Session Windows",
    aka: ["tumbling window", "hopping window", "sliding window", "session window", "gap timeout"],
    domain: "data-engineering",
    short: "Fixed, overlapping and inactivity-gap windows answer different questions; choose the window type that matches intent.",
    definition: "Tumbling windows cut time into fixed, non-overlapping buckets such as every 5 minutes, so each event lands in exactly one window. Hopping (sliding) windows have a fixed size but advance by a smaller step, such as 10-minute windows every minute, so each event counts in several overlapping windows and their totals must never be summed. Session windows have no fixed size: they group a key's events until a gap of inactivity longer than the timeout, so the gap setting directly decides how many sessions you count.",
    voiceLineage: {
      primaryVoice: "Martin Kleppmann · Streaming Mechanics",
      voiceId: "martin-kleppmann",
      traditionNote: "Grounded in stream-processing theory that defines windows over event time, where the window type is part of the query's meaning rather than a performance setting."
    },
    typicalValues: [
      "Tumbling: aligned buckets (1 min, 5 min, 1 h) for per-interval counts and rollups",
      "Hopping: the size-to-step ratio sets overlap; a 10-minute window with a 1-minute step puts each event in 10 windows",
      "Session gap of about 30 minutes is a common web default; measure the idle-gap distribution before choosing"
    ],
    implementationNotes: [
      "Write the business question first (per-interval totals, moving averages or activity bursts) and map it to tumbling, hopping or session windows.",
      "Never sum hopping-window outputs across windows, because overlapping windows count each event several times.",
      "Pick the session gap from the observed distribution of idle gaps per user, not a guess.",
      "Define allowed lateness with the window, since a late event can bridge and merge two session windows."
    ],
    antiPatterns: [
      "Feeding an hourly-totals dashboard from a hopping window and summing the overlapping windows.",
      "A 5-minute session gap in a product where 10-minute reading pauses are normal, inflating session counts.",
      "Processing-time windows for metrics that must align with when events actually happened.",
      "Recomputing a moving average by re-running tumbling aggregates for every window size."
    ],
    triggerPhrases: [
      "tumbling vs hopping window",
      "session window gap",
      "sliding window aggregation",
      "rolling 5 minute count in streaming",
      "how to define sessions in flink",
      "window totals look too high"
    ],
    companionTerms: ["watermarking", "event-time-vs-processing-time", "sessionization"],
    relatedTerms: ["stream-stream-join-ttl", "late-arriving-data", "micro-batch-vs-continuous", "stream-table-duality"],
    promptRule: "Pick tumbling, hopping or session windows from the business question, never sum overlapping windows, and set session gaps from measured idle time.",
    promptAvoid: "summing hopping-window totals or guessing session gap timeouts.",
    demoConfig: {
      archetype: "curve-slider-sim",
      caption: "Illustrative session-window curve: the share of real visits kept as one session rises with the gap timeout; a gap shorter than normal pauses splits visits and inflates counts.",
      xLabel: "Session gap timeout (minutes)",
      yLabel: "Real visits kept as one session (%)",
      xRange: [0, 60],
      yRange: [0, 100],
      formulaId: "sigmoid-response",
      sliders: [
        { id: "midpoint", label: "Typical idle pause inside a visit", min: 2, max: 40, step: 1, defaultValue: 12, unit: "min" },
        { id: "steepness", label: "How consistent pause lengths are", min: 0.05, max: 1, step: 0.05, defaultValue: 0.25 }
      ],
      presets: [
        { label: "News site (short pauses)", values: { midpoint: 5, steepness: 0.5 } },
        { label: "Docs or reading app", values: { midpoint: 14, steepness: 0.25 } },
        { label: "B2B dashboard left open", values: { midpoint: 30, steepness: 0.15 } }
      ],
      readouts: [
        { id: "x90", label: "Gap that keeps 90% of visits whole", unit: "min" },
        { id: "slopeAtMid", label: "Sensitivity at the typical pause", unit: "% per min" }
      ]
    }
  },
  {
    slug: "stream-table-duality",
    term: "Stream-Table Duality",
    aka: ["changelog stream", "KStream vs KTable", "upsert stream", "table as a stream of changes"],
    domain: "data-engineering",
    short: "A table is the latest value per key of a changelog stream, and a stream is a table's change history; joins must pick one.",
    definition: "Stream-table duality says a table is what you get by replaying a stream of changes keyed by primary key, and a stream is the sequence of changes that produced the table. In Kafka Streams and Flink this appears as KStream versus KTable, or append versus upsert streams: the same topic can be read as every event or as the latest value per key. Choosing wrongly changes results, because joining orders to a customer changelog as a stream matches only events that arrive close together, while joining to it as a table enriches every order with the customer's current state.",
    voiceLineage: {
      primaryVoice: "Martin Kleppmann · Streaming Mechanics",
      voiceId: "martin-kleppmann",
      traditionNote: "Central to the event-log tradition in which databases are treated as caches of a log, so any table can be rebuilt from its changelog and any change history can be published as a stream."
    },
    typicalValues: [
      "Read entity topics (customers, products) as tables keyed by ID, backed by compacted changelog topics",
      "Read fact-like topics (clicks, orders) as streams",
      "Stream-table joins look up current state; stream-stream joins need an explicit time bound"
    ],
    implementationNotes: [
      "Decide per topic whether consumers need every change (stream) or the latest state per key (table), and document it with the topic.",
      "Back table-semantics topics with log compaction so the table can be rebuilt from the topic.",
      "Use temporal (versioned) joins when the attribute's value at event time matters.",
      "Co-partition the stream and table on the join key with the same partition count."
    ],
    antiPatterns: [
      "Joining orders to the customer topic as a windowed stream, so customers who have not changed recently get no match.",
      "Reading a changelog topic as a stream and summing every update as if each were a new fact.",
      "Joining to the current customer table for a revenue-by-tier report that must reflect the tier at order time.",
      "Joining a stream and a table that are not co-partitioned on the key."
    ],
    triggerPhrases: [
      "kstream vs ktable",
      "enrich a stream with a lookup table",
      "stream table join in flink",
      "what is a changelog topic",
      "temporal join on a stream",
      "streaming join missing matches"
    ],
    companionTerms: ["kafka-log-compaction", "change-data-capture", "stream-stream-join-ttl"],
    relatedTerms: ["append-only-event-log", "event-time-vs-processing-time", "bi-temporal-modeling", "write-ahead-log"],
    promptRule: "Declare each topic as stream or table semantics, enrich events with stream-table or temporal joins, and co-partition on the join key.",
    promptAvoid: "windowed stream joins against slowly changing entity topics, or summing changelog updates as facts.",
    demoConfig: {
      archetype: "architecture-tradeoff-dial",
      caption: "Choose how to enrich an order stream with customer data: stream-stream, stream-table, temporal table join or an external lookup per event.",
      axes: ["Enrichment completeness", "Small state footprint", "Point-in-time correctness", "Operational simplicity"],
      options: [
        { id: "streamStream", label: "Stream–stream join (windowed)", scores: [40, 60, 85, 60], bestFor: "Correlating two event streams that occur close in time, such as impressions and clicks", avoidWhen: "One side is slowly changing entity state" },
        { id: "streamTable", label: "Stream–table join (KTable / upsert source)", scores: [95, 45, 55, 75], bestFor: "Enriching events with current entity attributes", avoidWhen: "The report needs the attribute value as of event time" },
        { id: "temporal", label: "Temporal (versioned) table join", scores: [90, 30, 95, 45], bestFor: "Enrichment that must use the value valid at event time, such as FX rates or list prices", avoidWhen: "State retention cannot hold enough versions" },
        { id: "lookup", label: "External database lookup per event", scores: [80, 95, 40, 55], bestFor: "Very large, rarely used reference data", avoidWhen: "Throughput is high and every event becomes a network round trip" }
      ],
      presets: [
        { id: "tier", label: "Tag each order with the customer's current tier", recommendedOptionId: "streamTable", rationale: "Every order needs the latest customer state regardless of when the customer last changed." },
        { id: "fx", label: "Convert order amounts at the FX rate valid at order time", recommendedOptionId: "temporal", rationale: "A versioned join returns the rate in effect at each order's event time, not today's rate." },
        { id: "clicks", label: "Match ad clicks to impressions within 30 minutes", recommendedOptionId: "streamStream", rationale: "Both sides are events related by time, so a bounded interval join is the natural fit." }
      ]
    }
  },
  {
    slug: "stream-stream-join-ttl",
    term: "Stateful Stream-Stream Join State TTL",
    aka: ["interval join", "join state retention", "state TTL", "windowed stream join"],
    domain: "data-engineering",
    short: "Use an event-time interval when matches have a time limit. Expire idle state only when losing that history is acceptable.",
    definition: "A stream-to-stream join must buffer each side's events even after a first match, because more matches can still arrive, so without a time bound the state store can grow until it exhausts memory or disk. An interval join, such as clicks within 30 minutes after an impression, combined with watermarks lets the engine evict buffered events once no match can still arrive. The bound is a business trade-off, since every match whose delay exceeds it is lost, so size it from the observed delay distribution between the paired events.",
    voiceLineage: {
      primaryVoice: "Martin Kleppmann · Streaming Mechanics",
      voiceId: "martin-kleppmann",
      traditionNote: "Follows stream-processing theory in which joining two unbounded inputs is only well defined, and only finite in memory, once a time relationship between them is declared."
    },
    typicalValues: [
      "Use the p99 delay as a starting point only when missing the remaining matches is acceptable",
      "Spark: watermarks on both inputs plus an event-time range condition; Flink: interval joins for time bounds, `table.exec.state.ttl` for idle state expiry",
      "Join state grows roughly with event rate × interval length"
    ],
    implementationNotes: [
      "Measure the delay distribution between the paired events before choosing the interval.",
      "Declare watermarks on both inputs and an explicit event-time range in the join condition so state can be evicted.",
      "Use processing-time idle TTL only if losing old matches or resetting aggregates is acceptable. Do not set it on lifetime totals, because an expired key restarts from zero.",
      "Monitor state store size and checkpoint duration; steady growth means state is not being evicted.",
      "Send matches that arrive after the bound to a batch reconciliation job if they still matter."
    ],
    antiPatterns: [
      "`impressions JOIN clicks ON ad_id` in Structured Streaming with no watermarks or time range.",
      "A 24-hour interval for convenience when 45 minutes meets the required match coverage, holding more state than needed.",
      "A 2-minute interval to save memory that silently drops a large share of conversions.",
      "Ignoring state size until the job dies with an out-of-memory error."
    ],
    triggerPhrases: [
      "streaming join out of memory",
      "rocksdb state keeps growing",
      "join impressions and clicks in a stream",
      "state ttl in flink",
      "watermark for a stream stream join",
      "streaming checkpoint size growing"
    ],
    companionTerms: ["watermarking", "stream-table-duality", "tumbling-hopping-session-windows"],
    relatedTerms: ["late-arriving-data", "event-time-vs-processing-time", "backpressure", "exactly-once-semantics"],
    promptRule: "Use watermarks and an event-time interval when matches have a time limit. Set TTL only when expiry preserves the required results.",
    promptAvoid: "unplanned state growth, arbitrary expiry, or intervals that discard required matches.",
    demoConfig: {
      archetype: "curve-slider-sim",
      caption: "Click delays after an impression follow a long-tailed distribution; the event-time join interval decides which clicks qualify and affects how much state is held.",
      xLabel: "Delay from impression to click (minutes)",
      yLabel: "Clicks matched within the interval (%)",
      xRange: [0, 180],
      yRange: [0, 100],
      formulaId: "lateness-cdf",
      sliders: [
        { id: "medianLag", label: "Median click delay", min: 1, max: 30, step: 1, defaultValue: 4, unit: "min" },
        { id: "spread", label: "Delay spread (tail weight)", min: 0.3, max: 2, step: 0.1, defaultValue: 1 },
        { id: "watermark", label: "Event-time join interval", min: 1, max: 180, step: 1, defaultValue: 30, unit: "min" }
      ],
      presets: [
        { label: "Tight interval to save memory (2 min)", values: { medianLag: 4, spread: 1, watermark: 2 } },
        { label: "Interval at measured p99 (45 min)", values: { medianLag: 4, spread: 1, watermark: 45 } },
        { label: "Convenience interval (3 h)", values: { medianLag: 4, spread: 1, watermark: 180 } }
      ],
      readouts: [
        { id: "completeness", label: "Clicks matched", unit: "%" },
        { id: "droppedPct", label: "Clicks lost past the bound", unit: "%" },
        { id: "delayFor99", label: "Interval needed for 99%", unit: "min" }
      ]
    }
  },
  {
    slug: "kafka-log-compaction",
    term: "Log Compaction (Keyed Retention)",
    aka: ["compacted topic", "cleanup.policy=compact", "latest value per key", "keyed retention"],
    domain: "data-engineering",
    short: "Compacted topics keep at least the latest record per key instead of deleting by age, so entity state can be rebuilt.",
    definition: "Time-based retention deletes whole log segments once they are older than `retention.ms`, which suits event streams but loses entity state for keys that have not changed recently. Log compaction (`cleanup.policy=compact`) instead retains at least the most recent record for every key and removes older values for that key in the background, so a new consumer can rebuild the full current table by reading the topic from the start. Deletes are written as tombstones that are themselves removed after `delete.retention.ms`, and compaction never guarantees exactly one record per key at any moment.",
    voiceLineage: {
      primaryVoice: "Martin Kleppmann · Streaming Mechanics",
      voiceId: "martin-kleppmann",
      traditionNote: "Embodies the event-log view that a keyed log can serve as a durable, replayable source of current state, not merely a time-limited buffer of events."
    },
    typicalValues: [
      "`cleanup.policy=compact` for entity and changelog topics, `delete` for event topics, `compact,delete` for both",
      "`delete.retention.ms` (default 24 h) controls how long tombstones survive",
      "`min.cleanable.dirty.ratio` (default 0.5) and `min.compaction.lag.ms` control how soon old values are cleaned"
    ],
    implementationNotes: [
      "Compact only topics whose key identifies an entity.",
      "Dedupe by key when materializing, because records not yet compacted can still be read.",
      "Delete keys with tombstones (null values) and keep `delete.retention.ms` longer than the slowest consumer's full replay.",
      "Never compact event topics where every occurrence matters."
    ],
    antiPatterns: [
      "Keeping customer state in a 7-day time-retention topic, so a rebuilt table loses every customer unchanged for a week.",
      "Enabling compaction on a clickstream topic and silently losing all but the last click per key.",
      "Producing to a compacted topic with null or random keys.",
      "Assuming a compacted topic holds exactly one record per key when you read it."
    ],
    triggerPhrases: [
      "kafka log compaction",
      "compacted topic vs retention",
      "rebuild state from a kafka topic",
      "cleanup policy compact",
      "keep the latest value per key in kafka",
      "customers missing after replaying the topic"
    ],
    companionTerms: ["stream-table-duality", "change-feed-tombstone-handling", "append-only-event-log"],
    relatedTerms: ["change-data-capture", "write-ahead-log", "compaction-small-files", "outbox-pattern"],
    promptRule: "Use compacted, keyed topics for entity state, delete with tombstones, and keep tombstone retention longer than any consumer's replay.",
    promptAvoid: "time-only retention for state topics, or compaction on event topics where every record matters.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "A customer-profile topic replayed from offset 0 to rebuild a table; c2 was deleted 3 days ago and c3 has not changed in 12 days.",
      leftTable: {
        name: "customer-profile topic (as produced)",
        columns: ["offset", "key", "value", "age"],
        rows: [
          [0, "c1", "tier=silver", "40 d"],
          [1, "c2", "tier=gold", "38 d"],
          [2, "c1", "tier=gold", "20 d"],
          [3, "c3", "tier=bronze", "12 d"],
          [4, "c2", "(tombstone)", "3 d"],
          [5, "c4", "tier=silver", "2 d"],
          [6, "c1", "tier=platinum", "1 d"]
        ]
      },
      modes: [
        {
          id: "timeRetention",
          label: "cleanup.policy=delete, 7-day retention",
          sqlSnippet: "-- topic config: cleanup.policy=delete, retention.ms=604800000\n-- consumer replays from earliest and keeps the last value per key",
          outputColumns: ["key", "rebuilt value"],
          outputRows: [["c1", "tier=platinum"], ["c4", "tier=silver"]],
          status: "error",
          metricReadout: { label: "Live customers lost on rebuild", value: "1", delta: "c3 aged out after 7 days" }
        },
        {
          id: "compacted",
          label: "cleanup.policy=compact",
          sqlSnippet: "-- topic config: cleanup.policy=compact, delete.retention.ms=86400000\n-- retained after cleaning: c3@3, c2 tombstone@4, c4@5, c1@6",
          outputColumns: ["key", "rebuilt value"],
          outputRows: [["c1", "tier=platinum"], ["c3", "tier=bronze"], ["c4", "tier=silver"]],
          status: "ok",
          metricReadout: { label: "Live customers lost on rebuild", value: "0", delta: "c2 removed by its tombstone" }
        },
        {
          id: "lateConsumer",
          label: "Compacted, but a cache resyncs after tombstone expiry",
          sqlSnippet: "-- a cache last synced 38 days ago, offline longer than delete.retention.ms (24 h)\n-- the c2 tombstone was purged before it caught up",
          outputColumns: ["key", "rebuilt value"],
          outputRows: [["c1", "tier=platinum"], ["c2", "tier=gold"], ["c3", "tier=bronze"], ["c4", "tier=silver"]],
          status: "warn",
          metricReadout: { label: "Live customers lost on rebuild", value: "0", delta: "deleted c2 survives in the stale cache" },
          highlightRows: [1]
        }
      ]
    }
  },
  {
    slug: "partition-key-ordering-guarantee",
    term: "Partition-Key Ordering Guarantee",
    aka: ["per-partition ordering", "message key ordering", "Kinesis shard ordering", "global ordering myth"],
    domain: "data-engineering",
    short: "Kafka and Kinesis order records only within one partition or shard, so events that must stay ordered need one key.",
    definition: "Kafka and Kinesis append each record to a single partition or shard chosen from its key, and consumers read each partition in order, but there is no ordering across partitions. Two events for the same order sent with different keys, or with no key, can be processed in either order, so `order_shipped` may be applied before `order_created`. Anything that must be processed in sequence needs the same partition key, and producers need idempotence so retries cannot reorder records within a partition.",
    voiceLineage: {
      primaryVoice: "Martin Kleppmann · Streaming Mechanics",
      voiceId: "martin-kleppmann",
      traditionNote: "Comes from the partitioned-log model, in which total order is affordable only within a partition and scalability comes precisely from giving up order across partitions."
    },
    typicalValues: [
      "Key by the entity whose events must stay ordered (order_id, account_id)",
      "Kafka's idempotent producer (default in clients 3.0+) keeps per-partition order with up to 5 in-flight requests",
      "Increasing a topic's partition count remaps keys to partitions and breaks order across the change"
    ],
    implementationNotes: [
      "Choose the partition key from the entity whose lifecycle events must be applied in order.",
      "Keep producer idempotence enabled so retries cannot reorder or duplicate records within a partition.",
      "Size partition counts up front; adding partitions later moves keys and breaks order for in-flight entities.",
      "When order across entities matters, sequence by event time or version in the consumer instead of trusting arrival order."
    ],
    antiPatterns: [
      "Producing with null keys and expecting the events of one order to arrive in sequence.",
      "Keying status events by `event_type`, sending the create and the ship for one order to different partitions.",
      "Adding partitions to a live topic without handling the keys that move.",
      "Assuming a consumer reading many partitions sees a global time order."
    ],
    triggerPhrases: [
      "kafka messages out of order",
      "event ordering across partitions",
      "how to choose a kafka partition key",
      "kinesis shard ordering",
      "global ordering in kafka",
      "update applied before the create"
    ],
    companionTerms: ["consumer-group-rebalancing", "idempotent-producer-fencing", "data-skew-hot-partition"],
    relatedTerms: ["exactly-once-semantics", "event-time-vs-processing-time", "append-only-event-log", "key-salting-skew-mitigation"],
    promptRule: "Key messages by the entity whose events must stay ordered, keep producer idempotence on, and never assume order across partitions.",
    promptAvoid: "null keys, event-type keys or partition-count changes on topics that need per-entity order.",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "Four lifecycle events for order 881 on a 6-partition topic; see which partition each lands on and whether the consumer applies them in order.",
      rowLabels: ["created", "paid", "shipped", "delivered"],
      colLabels: ["Partition", "Consumer sees it", "Applied in order?"],
      colorScale: "status",
      modes: [
        {
          id: "nullKey",
          label: "No key (sticky / round-robin)",
          cells: [
            [{ value: 2, display: "p2", detail: "Keyless records spread across partitions", state: "warn" }, { value: 3, display: "3rd", detail: "p2 consumer is lagging", state: "warn" }, { value: 0, display: "no", detail: "Arrives after shipped", state: "warn" }],
            [{ value: 0, display: "p0", detail: "Different partition", state: "warn" }, { value: 1, display: "1st", detail: "Applied to an order that does not exist yet", state: "warn" }, { value: 0, display: "no", detail: "Paid before created", state: "warn" }],
            [{ value: 1, display: "p1", detail: "Different partition", state: "warn" }, { value: 2, display: "2nd", detail: "Ships an unknown order", state: "warn" }, { value: 0, display: "no", detail: "Shipped before created", state: "warn" }],
            [{ value: 0, display: "p0", detail: "Same partition as paid by chance", state: "active" }, { value: 4, display: "4th", detail: "Last", state: "active" }, { value: 1, display: "yes", detail: "Correct by luck", state: "active" }]
          ],
          summaryReadout: { label: "Events applied out of order", value: "3 of 4" }
        },
        {
          id: "orderKey",
          label: "Key = order_id",
          cells: [
            [{ value: 5, display: "p5", detail: "hash(881) → p5", state: "active" }, { value: 1, display: "1st", detail: "Partition order preserved", state: "active" }, { value: 1, display: "yes", detail: "In order", state: "active" }],
            [{ value: 5, display: "p5", detail: "Same key, same partition", state: "active" }, { value: 2, display: "2nd", detail: "In order", state: "active" }, { value: 1, display: "yes", detail: "In order", state: "active" }],
            [{ value: 5, display: "p5", detail: "Same partition", state: "active" }, { value: 3, display: "3rd", detail: "In order", state: "active" }, { value: 1, display: "yes", detail: "In order", state: "active" }],
            [{ value: 5, display: "p5", detail: "Same partition", state: "active" }, { value: 4, display: "4th", detail: "In order", state: "active" }, { value: 1, display: "yes", detail: "In order", state: "active" }]
          ],
          summaryReadout: { label: "Events applied out of order", value: "0 of 4" }
        },
        {
          id: "typeKey",
          label: "Key = event_type",
          cells: [
            [{ value: 1, display: "p1", detail: "All 'created' events share a partition", state: "warn" }, { value: 2, display: "2nd", detail: "Behind a burst of created events", state: "warn" }, { value: 0, display: "no", detail: "Arrives after paid", state: "warn" }],
            [{ value: 4, display: "p4", detail: "All 'paid' events share a partition", state: "warn" }, { value: 1, display: "1st", detail: "Applied first", state: "warn" }, { value: 0, display: "no", detail: "Paid before created", state: "warn" }],
            [{ value: 3, display: "p3", detail: "Different partition", state: "active" }, { value: 3, display: "3rd", detail: "After created", state: "active" }, { value: 1, display: "yes", detail: "Correct by luck", state: "active" }],
            [{ value: 0, display: "p0", detail: "Different partition", state: "active" }, { value: 4, display: "4th", detail: "Last", state: "active" }, { value: 1, display: "yes", detail: "Correct by luck", state: "active" }]
          ],
          summaryReadout: { label: "Events applied out of order", value: "2 of 4, plus hot partitions" }
        }
      ]
    }
  },
  {
    slug: "idempotent-producer-fencing",
    term: "Idempotent Producer & Epoch Fencing",
    aka: ["enable.idempotence", "transactional.id fencing", "producer epoch", "zombie producer"],
    domain: "data-engineering",
    short: "Producer IDs, sequence numbers and epochs let brokers reject duplicate retries and writes from zombie producer instances.",
    definition: "When a producer's send times out it retries, and if the first attempt actually succeeded the broker would store the batch twice. Kafka's idempotent producer attaches a producer ID and per-partition sequence numbers so the broker discards duplicates caused by retries. For a producer restarted after a network partition, a stable transactional ID adds an epoch: the new instance bumps it, and any write or commit from the old zombie instance carrying the stale epoch is fenced off and rejected.",
    voiceLineage: {
      primaryVoice: "Martin Kleppmann · Streaming Mechanics",
      voiceId: "martin-kleppmann",
      traditionNote: "Draws on distributed-systems work on fencing tokens, where a monotonically increasing number lets storage reject requests from a node that wrongly believes it still holds a lease."
    },
    typicalValues: [
      "`enable.idempotence=true` (default in Kafka clients 3.0+) with `acks=all`",
      "A stable `transactional.id` per logical producer, such as per input partition or pod ordinal",
      "`max.in.flight.requests.per.connection` ≤ 5 to preserve ordering with idempotence"
    ],
    implementationNotes: [
      "Keep idempotence on with `acks=all`; do not trade it away for a little latency.",
      "Give each logical producer a stable `transactional.id` so a restarted instance fences its predecessor.",
      "Use transactions with `sendOffsetsToTransaction` for read-process-write loops that need exactly-once results.",
      "Treat `ProducerFencedException` as fatal: close that producer instead of retrying with it."
    ],
    antiPatterns: [
      "Setting `acks=1` and disabling idempotence for speed, then finding duplicate batches after broker failovers.",
      "Generating a random `transactional.id` on every restart, which never fences the zombie.",
      "Catching `ProducerFencedException` and retrying in a loop.",
      "Assuming producer idempotence deduplicates application-level resends across separate producer sessions."
    ],
    triggerPhrases: [
      "duplicate messages after producer retry",
      "kafka exactly once producer",
      "zombie producer",
      "producer fenced exception",
      "enable idempotence in kafka",
      "what is transactional id"
    ],
    companionTerms: ["exactly-once-semantics", "partition-key-ordering-guarantee", "dual-write-inconsistency"],
    relatedTerms: ["outbox-pattern", "idempotency", "consumer-group-rebalancing", "webhook-deduplication-window"],
    promptRule: "Keep producer idempotence with acks=all and give each logical producer a stable transactional.id so restarts fence zombies.",
    promptAvoid: "disabling idempotence, random transactional IDs, or retrying after a fencing error.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "A producer pod loses its network for 40 s and a replacement starts; compare idempotence off, idempotence on, and transactional fencing of the zombie.",
      nodes: [
        { id: "oldPod", label: "producer pod-3 (epoch 7)", layer: "Compute" },
        { id: "newPod", label: "replacement pod-3 (epoch 8)", layer: "Compute" },
        { id: "coord", label: "transaction coordinator", layer: "Orchestration" },
        { id: "broker", label: "broker, partition 5", layer: "Storage" },
        { id: "consumer", label: "read_committed consumer", layer: "Serving" }
      ],
      edges: [
        { from: "oldPod", to: "broker" },
        { from: "newPod", to: "broker" },
        { from: "coord", to: "broker" },
        { from: "broker", to: "consumer" }
      ],
      scenarios: [
        {
          id: "noIdempotence",
          label: "Idempotence off, retry after timeout",
          nodeStates: { oldPod: "replaying", newPod: "skipped", coord: "skipped", broker: "degraded", consumer: "failed" },
          summaryMetric: { label: "Duplicate or stale batches", value: "1 per lost ack (312 rows each)" },
          explanation: "The first send succeeded but its acknowledgement was lost, so the retry wrote the same batch again."
        },
        {
          id: "idempotent",
          label: "Idempotent producer",
          nodeStates: { oldPod: "replaying", newPod: "skipped", coord: "skipped", broker: "healthy", consumer: "healthy" },
          summaryMetric: { label: "Duplicate or stale batches", value: "0" },
          explanation: "The broker sees the same producer ID and sequence number on the retry and discards it."
        },
        {
          id: "fenced",
          label: "Zombie fenced by transactional.id",
          nodeStates: { oldPod: "failed", newPod: "healthy", coord: "healthy", broker: "healthy", consumer: "healthy" },
          summaryMetric: { label: "Duplicate or stale batches", value: "0 (epoch 7 rejected)" },
          explanation: "The replacement registered the same transactional ID and bumped the epoch, so the old pod's late commit is rejected."
        }
      ]
    }
  },
  {
    slug: "dual-write-inconsistency",
    term: "Dual-Write Problem",
    aka: ["dual write", "write to db and kafka", "non-atomic publish", "split write"],
    domain: "data-engineering",
    short: "Writing to a database and a message broker in one handler without a shared transaction leaves them silently out of sync.",
    definition: "A dual write updates two systems, such as Postgres and Kafka, from the same application handler with no transaction spanning both. If the process crashes, the broker times out or the database rolls back between the two writes, one system has the change and the other does not, and nothing reconciles them. The fix is to make one write the source of truth and derive the other from it, through a transactional outbox row written in the same database transaction or through CDC from the database log.",
    voiceLineage: {
      primaryVoice: "Martin Kleppmann · Streaming Mechanics",
      voiceId: "martin-kleppmann",
      traditionNote: "A recurring theme in the distributed-data tradition, which holds that derived systems stay consistent only when they follow a single ordered log of changes rather than independent writes."
    },
    typicalValues: [
      "Even a 0.01% failure rate between the two writes becomes thousands of mismatches a month at modest volume",
      "Outbox relay or CDC lag usually sub-second to a few seconds",
      "Scheduled count or checksum reconciliation between the database and downstream consumers"
    ],
    implementationNotes: [
      "Write the business row and an outbox row in the same database transaction.",
      "Publish outbox rows with a relay or CDC connector, such as Debezium's outbox event router.",
      "Make consumers idempotent on the event ID, since the relay delivers at least once.",
      "Reconcile downstream state against the database periodically to detect drift."
    ],
    antiPatterns: [
      "`db.commit(); kafka.send(event)` in a request handler, losing the event when the process dies between the calls.",
      "Publishing first and committing second, so consumers act on orders that were rolled back.",
      "Wrapping both calls in try/except and logging failures with no repair path.",
      "Counting on a distributed two-phase commit across a database and a broker that does not support it."
    ],
    triggerPhrases: [
      "write to postgres and kafka in the same request",
      "events missing for some orders",
      "database and kafka out of sync",
      "publish an event after commit",
      "dual write problem",
      "consumer saw an order that was rolled back"
    ],
    companionTerms: ["outbox-pattern", "change-data-capture", "idempotent-producer-fencing"],
    relatedTerms: ["exactly-once-semantics", "read-after-write-consistency", "write-ahead-log", "webhook-deduplication-window"],
    promptRule: "Never write to a database and a broker independently; publish through a transactional outbox or CDC and keep consumers idempotent.",
    promptAvoid: "commit-then-send or send-then-commit handlers.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "A checkout handler records an order and must notify fulfillment and analytics; compare two dual-write orderings with a transactional outbox over 30 days.",
      nodes: [
        { id: "handler", label: "checkout handler", layer: "Compute" },
        { id: "db", label: "orders (Postgres)", layer: "Storage" },
        { id: "outbox", label: "outbox table (same txn)", layer: "Storage" },
        { id: "relay", label: "outbox relay / CDC", layer: "Ingestion" },
        { id: "topic", label: "orders topic", layer: "Ingestion" },
        { id: "consumers", label: "fulfillment + analytics", layer: "Serving" }
      ],
      edges: [
        { from: "handler", to: "db" },
        { from: "handler", to: "outbox" },
        { from: "handler", to: "topic" },
        { from: "outbox", to: "relay" },
        { from: "relay", to: "topic" },
        { from: "topic", to: "consumers" }
      ],
      scenarios: [
        {
          id: "commitThenSend",
          label: "Commit, then send",
          nodeStates: { handler: "failed", db: "healthy", outbox: "skipped", relay: "skipped", topic: "degraded", consumers: "degraded" },
          summaryMetric: { label: "Mismatched orders (30 days)", value: "1,140 orders with no event" },
          explanation: "The commit succeeded but the process died or the send timed out before publishing, so fulfillment never heard about those orders."
        },
        {
          id: "sendThenCommit",
          label: "Send, then commit",
          nodeStates: { handler: "degraded", db: "degraded", outbox: "skipped", relay: "skipped", topic: "healthy", consumers: "failed" },
          summaryMetric: { label: "Mismatched orders (30 days)", value: "260 events for rolled-back orders" },
          explanation: "The event went out, then the transaction failed validation and rolled back, so consumers shipped orders that do not exist."
        },
        {
          id: "outbox",
          label: "Transactional outbox",
          nodeStates: { handler: "healthy", db: "healthy", outbox: "healthy", relay: "healthy", topic: "healthy", consumers: "healthy" },
          summaryMetric: { label: "Mismatched orders (30 days)", value: "0 (relay lag ~400 ms)" },
          explanation: "The order and its outbox row commit atomically; the relay publishes from the outbox, so the event exists exactly when the order does."
        }
      ]
    }
  },
  {
    slug: "asset-based-orchestration",
    term: "Asset-Based vs. Task-Based Orchestration",
    aka: ["software-defined assets", "data-aware scheduling", "declarative orchestration", "asset freshness policies"],
    domain: "data-engineering",
    short: "Declare the tables the orchestrator must keep fresh and let it derive runs, instead of wiring imperative task DAGs.",
    definition: "Task-based orchestration, as in classic Airflow DAGs, schedules functions, so the data those tasks produce is implicit and lineage, freshness and partial reruns must be reconstructed by hand. Asset-based orchestration, as in Dagster software-defined assets or Airflow assets, declares each table or file as a named asset with its upstream dependencies, partitions and freshness expectations, and the orchestrator derives what to run. That makes it possible to rematerialize one asset and its descendants, see stale assets directly, and trigger downstream work when an upstream asset updates rather than at a guessed clock time.",
    voiceLineage: {
      primaryVoice: "Joe Reis · Orchestration & Reliability",
      voiceId: "joe-reis",
      traditionNote: "Extends the lifecycle's orchestration undercurrent toward treating data products rather than jobs as the units an orchestrator manages and reports on."
    },
    typicalValues: [
      "One asset per persisted table or file, named exactly as in the warehouse",
      "Freshness expectations on serving assets, such as at most 2 hours stale by 08:00",
      "Daily or hourly partitioned assets so backfills target exact partitions"
    ],
    implementationNotes: [
      "Model each persisted table as an asset with explicit upstream assets rather than hidden reads inside tasks.",
      "Attach freshness policies to consumer-facing assets and alert on staleness, not just task failure.",
      "Trigger downstream assets on upstream materialization instead of staggered cron times.",
      "Partition assets by date so reruns and backfills select partitions, not task instances."
    ],
    antiPatterns: [
      "Scheduling a transform at 06:30 because the load usually finishes by 06:15.",
      "One task that reads and writes a dozen tables, hiding all lineage from the orchestrator.",
      "Treating a green task run as proof the table is fresh when it loaded zero rows.",
      "Rerunning an entire DAG to fix one downstream table."
    ],
    triggerPhrases: [
      "dagster assets vs airflow tasks",
      "software defined assets",
      "data aware scheduling",
      "rerun only the downstream tables",
      "lineage inside the orchestrator",
      "trigger a job when the upstream table updates"
    ],
    companionTerms: ["orchestration-dag-scheduling", "freshness-sla", "sensor-vs-event-driven-trigger"],
    relatedTerms: ["dynamic-task-mapping", "backfill", "column-level-lineage", "dbt-dag-ref-lineage"],
    promptRule: "Model pipelines as declared data assets with explicit upstreams, partitions and freshness policies, triggered by upstream materialization.",
    promptAvoid: "staggered cron timing between dependent tasks, or multi-table tasks that hide lineage.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "The orders load lands 40 minutes late one morning; compare a cron-staggered task DAG, asset-triggered runs and a targeted rebuild after a logic fix.",
      nodes: [
        { id: "raw", label: "raw.orders", layer: "Ingestion" },
        { id: "stg", label: "stg_orders", layer: "Transform" },
        { id: "fct", label: "fct_orders", layer: "Transform" },
        { id: "mart", label: "revenue_daily (fresh by 08:00)", layer: "Serving" },
        { id: "sync", label: "crm_account_sync", layer: "Serving" }
      ],
      edges: [
        { from: "raw", to: "stg" },
        { from: "stg", to: "fct" },
        { from: "fct", to: "mart" },
        { from: "fct", to: "sync" }
      ],
      scenarios: [
        {
          id: "cron",
          label: "Task DAG on staggered cron times",
          nodeStates: { raw: "degraded", stg: "degraded", fct: "degraded", mart: "failed", sync: "degraded" },
          summaryMetric: { label: "Stale tables at 08:00", value: "4, with every task green" },
          explanation: "Each task fired at its clock time before its upstream finished, so every downstream run processed yesterday's data and reported success."
        },
        {
          id: "assets",
          label: "Assets with data-aware triggers",
          nodeStates: { raw: "healthy", stg: "healthy", fct: "healthy", mart: "healthy", sync: "healthy" },
          summaryMetric: { label: "Stale tables at 08:00", value: "0 (revenue_daily fresh at 07:10)" },
          explanation: "Downstream assets materialize when their upstream asset updates, so a late load delays them instead of corrupting them."
        },
        {
          id: "rebuild",
          label: "Fix fct_orders logic, rebuild",
          nodeStates: { raw: "skipped", stg: "skipped", fct: "replaying", mart: "replaying", sync: "replaying" },
          summaryMetric: { label: "Assets rematerialized", value: "3 of 5" },
          explanation: "The orchestrator knows the asset graph, so it rebuilds only the changed asset and its descendants."
        }
      ]
    }
  },
  {
    slug: "dynamic-task-mapping",
    term: "Dynamic Task Mapping (Fan-Out)",
    aka: ["expand()", "fan-out tasks", "mapped tasks", "dynamic partitions"],
    domain: "data-engineering",
    short: "Create one task instance per item found at runtime (tenants, files, partitions) instead of hardcoding tasks at parse time.",
    definition: "Static DAGs define every task when the scheduler parses the file, so pipelines over a changing list of tenants, files or partitions either hardcode the list or loop inside one giant task that fails as a unit. Dynamic task mapping, such as Airflow's `.expand()` or Dagster dynamic outputs, generates one task instance per item from an upstream task's runtime output. Each mapped instance retries, logs and reruns independently and a downstream reduce step collects the results, but fan-out must be bounded with concurrency limits so a list of 5,000 items does not flood the scheduler or the source.",
    voiceLineage: {
      primaryVoice: "Joe Reis · Orchestration & Reliability",
      voiceId: "joe-reis",
      traditionNote: "Fits the lifecycle's orchestration undercurrent of letting pipelines follow the shape of the data, so new tenants or files need no code change to be processed."
    },
    typicalValues: [
      "Airflow caps mapped instances per task at 1,024 by default (`max_map_length`)",
      "Concurrency capped with `max_active_tis_per_dag` or a pool sized to the source",
      "Tiny items batched (for example 50 files per instance) when the list runs into the thousands"
    ],
    implementationNotes: [
      "Have an upstream task return the list (tenants, file keys, partitions) and map the worker task over it.",
      "Bound parallelism with pools or per-task concurrency limits sized to the source system.",
      "Batch items into chunks when per-instance overhead outweighs the work.",
      "Add a reduce task that validates all mapped outputs before publishing."
    ],
    antiPatterns: [
      "A `for tenant in tenants:` loop inside one task, so one tenant's failure reruns all 300.",
      "Regenerating DAG files from a database query at parse time to add a task per tenant.",
      "Mapping over 20,000 tiny files without batching and overwhelming the scheduler.",
      "Unbounded fan-out that opens hundreds of simultaneous connections to one production database."
    ],
    triggerPhrases: [
      "airflow expand dynamic tasks",
      "one task per tenant",
      "process an unknown number of files",
      "create tasks at runtime",
      "loop inside an airflow task",
      "dagster dynamic partitions"
    ],
    companionTerms: ["concurrency-pools-rate-limits", "orchestration-dag-scheduling", "checkpoint-restartability"],
    relatedTerms: ["asset-based-orchestration", "backfill", "connection-pool-exhaustion-elt", "idempotency"],
    promptRule: "Map one bounded, independently retryable task per runtime item, with pooled concurrency and a validating reduce step.",
    promptAvoid: "loops inside a single task or parse-time generated tasks for per-tenant work.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "Sync 300 tenants whose list changes daily; one tenant's API call fails once. Compare a loop in one task, mapped tasks with a pool, and unbounded mapping.",
      nodes: [
        { id: "list", label: "list tenants (runtime)", layer: "Orchestration" },
        { id: "pool", label: "pool: 16 slots", layer: "Orchestration" },
        { id: "sync", label: "sync_tenant[i] × 300", layer: "Compute" },
        { id: "reduce", label: "validate all tenants", layer: "Quality" },
        { id: "publish", label: "publish tenant_usage", layer: "Serving" }
      ],
      edges: [
        { from: "list", to: "sync" },
        { from: "pool", to: "sync" },
        { from: "sync", to: "reduce" },
        { from: "reduce", to: "publish" }
      ],
      scenarios: [
        {
          id: "loop",
          label: "for-loop inside one task",
          nodeStates: { list: "healthy", pool: "skipped", sync: "failed", reduce: "skipped", publish: "skipped" },
          summaryMetric: { label: "Rework after one tenant fails", value: "All 300 tenants rerun (2 h 10 min)" },
          explanation: "The loop is one task, so a single tenant's error fails it and the retry starts again from tenant 1."
        },
        {
          id: "mapped",
          label: "expand() with a 16-slot pool",
          nodeStates: { list: "healthy", pool: "healthy", sync: "replaying", reduce: "healthy", publish: "healthy" },
          summaryMetric: { label: "Rework after one tenant fails", value: "1 tenant retried (25 s)" },
          explanation: "Each tenant is its own task instance, so only the failed one retries while the pool keeps 16 running at a time."
        },
        {
          id: "unbounded",
          label: "expand() with no concurrency cap",
          nodeStates: { list: "healthy", pool: "skipped", sync: "degraded", reduce: "degraded", publish: "skipped" },
          summaryMetric: { label: "Peak source connections", value: "300 at once (limit 100)" },
          explanation: "Every instance launched together and exhausted the source's connection limit, so most failed and retried in waves."
        }
      ]
    }
  },
  {
    slug: "concurrency-pools-rate-limits",
    term: "Orchestration Concurrency Pools & Slots",
    aka: ["airflow pools", "task concurrency limits", "resource slots", "backfill throttling"],
    domain: "data-engineering",
    short: "Named slot pools cap how many tasks hit a shared resource at once, so backfills cannot saturate replicas or warehouses.",
    definition: "A pool is a named set of slots shared by every task that touches the same resource, such as a production read replica, a SaaS API key or a warehouse queue, and a task must hold a slot to run. Without pools, a backfill that launches 90 daily partitions at once sends 90 concurrent queries to a replica sized for a few dozen, so latency climbs, live pipelines time out and replication can fall behind. Sizing the pool to the resource's real capacity keeps utilization below saturation and turns overload into an orderly queue inside the orchestrator.",
    voiceLineage: {
      primaryVoice: "Joe Reis · Orchestration & Reliability",
      voiceId: "joe-reis",
      traditionNote: "Reflects the lifecycle's orchestration undercurrent, which treats shared sources and compute as finite capacity that pipelines must schedule against explicitly."
    },
    typicalValues: [
      "Pool size at roughly 50–70% of the resource's safe concurrency (connections, API quota, warehouse slots)",
      "One pool per shared resource, not a single global pool",
      "Backfills on a lower-priority pool or limited to `max_active_runs` of 2–4"
    ],
    implementationNotes: [
      "Create one pool per shared resource and assign every task that touches it, including ad hoc and backfill runs.",
      "Set `priority_weight` so live SLA tasks win slots over backfill tasks.",
      "Cap DAG-level parallelism for backfills with `max_active_runs` and `max_active_tasks`.",
      "Size pools from the resource's measured capacity and revisit them whenever it is resized."
    ],
    antiPatterns: [
      "Backfilling 90 days with no pool, launching every partition at once against a read replica.",
      "One global 128-slot pool shared by API extracts, warehouse transforms and replica reads.",
      "Giving backfill tasks the same priority as the 07:00 executive dashboard load.",
      "Sizing a pool from the number of workers instead of the downstream resource's capacity."
    ],
    triggerPhrases: [
      "backfill overloaded the database",
      "limit concurrent tasks in airflow",
      "airflow pools",
      "too many parallel queries against the replica",
      "warehouse queue timeouts during a backfill",
      "throttle pipeline concurrency"
    ],
    companionTerms: ["backfill", "dynamic-task-mapping", "connection-pool-exhaustion-elt"],
    relatedTerms: ["api-rate-limit-backoff", "cascade-failure-bulkhead", "warehouse-autoscaling-concurrency", "orchestration-dag-scheduling"],
    promptRule: "Assign every task that touches a shared resource to a pool sized below that resource's safe concurrency, with live work prioritized over backfills.",
    promptAvoid: "unpooled backfills, one global pool for every resource, or pool sizes based on worker count.",
    demoConfig: {
      archetype: "curve-slider-sim",
      caption: "Concurrent tasks querying a read replica: latency bends sharply as concurrency nears the replica's capacity, and live pipelines time out past it.",
      xLabel: "Concurrent tasks querying the replica",
      yLabel: "Mean query latency (ms)",
      xRange: [0, 100],
      yRange: [0, 5000],
      formulaId: "queue-saturation",
      sliders: [
        { id: "capacity", label: "Replica's safe concurrency", min: 10, max: 100, step: 5, defaultValue: 40, unit: "queries" },
        { id: "serviceMs", label: "Query time when idle", min: 100, max: 2000, step: 100, defaultValue: 500, unit: "ms" },
        { id: "inputRate", label: "Concurrent tasks launched", min: 0, max: 100, step: 1, defaultValue: 16, unit: "tasks" },
        { id: "sloMs", label: "Live-pipeline query timeout", min: 1000, max: 5000, step: 250, defaultValue: 3000, unit: "ms" }
      ],
      presets: [
        { label: "Pool of 16 slots", values: { capacity: 40, serviceMs: 500, inputRate: 16, sloMs: 3000 } },
        { label: "Pool at 70% (28 slots)", values: { capacity: 40, serviceMs: 500, inputRate: 28, sloMs: 3000 } },
        { label: "90-day backfill, no pool", values: { capacity: 40, serviceMs: 500, inputRate: 90, sloMs: 3000 } },
        { label: "Replica doubled, still no pool", values: { capacity: 80, serviceMs: 500, inputRate: 90, sloMs: 3000 } }
      ],
      readouts: [
        { id: "utilization", label: "Replica utilization", unit: "%" },
        { id: "latencyAtRate", label: "Latency at this concurrency", unit: "ms" },
        { id: "maxRateAtSlo", label: "Max concurrent tasks within timeout", unit: "tasks" },
        { id: "backlogGrowth", label: "Tasks beyond capacity", unit: "tasks" }
      ]
    }
  },
  {
    slug: "dag-idempotent-logical-date",
    term: "Logical Data Interval vs. Wall-Clock Date",
    aka: ["logical date", "data interval", "execution date", "ds macro", "data_interval_start"],
    domain: "data-engineering",
    short: "Filter by the run's logical data interval, never CURRENT_DATE or now(), so retries and backfills read the right window.",
    definition: "A logical data interval names the slice of data a run processes regardless of when it executes; in Airflow, `data_interval_start` and `data_interval_end` give its boundaries. Airflow 3 gives bare cron schedules a zero-length interval by default, so set `CronDataIntervalTimetable` when each run should cover a window. Code that uses `CURRENT_DATE()` or `datetime.now()` instead processes whatever day it is when the task runs, so a retry after midnight, a delayed run or a backfill of last March silently process the wrong window. Passing the interval into every query and overwriting that interval's output partition makes each run safe to rerun.",
    voiceLineage: {
      primaryVoice: "Joe Reis · Orchestration & Reliability",
      voiceId: "joe-reis",
      traditionNote: "A core lifecycle discipline in which pipelines are functions of a declared time window, which is what makes reruns, backfills and audits reproducible."
    },
    typicalValues: [
      "`WHERE event_ts >= '{{ data_interval_start }}' AND event_ts < '{{ data_interval_end }}'`",
      "Daily output partitions keyed by `{{ data_interval_start | ds }}`, never by today's date",
      "Zero `CURRENT_DATE`, `NOW()` or `datetime.now()` calls in pipeline logic, enforced by a lint"
    ],
    implementationNotes: [
      "Configure a nonempty data interval and pass its boundaries into SQL and Python as parameters.",
      "Write outputs to the partition named by `data_interval_start` so reruns overwrite the same slice.",
      "Reject wall-clock functions in transformation code with a CI lint.",
      "Test a task by running it for a historical interval and comparing with the original output."
    ],
    antiPatterns: [
      "`WHERE order_date = CURRENT_DATE - 1` in a daily job, so a retry after midnight skips a day.",
      "Naming output paths with `datetime.now()`, so a backfill writes every historical day into today's folder.",
      "Assuming Airflow's logical date always starts a nonempty window. On the default cron trigger timetable it equals the trigger time.",
      "Using wall-clock time in incremental filters, then wondering why backfills return nothing."
    ],
    triggerPhrases: [
      "backfill processed the wrong day",
      "airflow execution date vs run date",
      "current_date in a pipeline",
      "rerun loaded today instead of yesterday",
      "data interval start",
      "ds macro in airflow"
    ],
    companionTerms: ["backfill", "idempotency", "orchestration-dag-scheduling"],
    relatedTerms: ["late-arriving-data", "high-watermark-incremental", "checkpoint-restartability", "predicate-pushdown-busting"],
    promptRule: "Configure a nonempty data interval and drive query filters and output partitions from its boundaries.",
    promptAvoid: "CURRENT_DATE, NOW() or datetime.now() inside pipeline logic.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "With daily data intervals, the Dec 02 run fails and is retried at 00:20 on Dec 04. A separate 3-day backfill runs on Dec 19. Compare wall-clock and logical-interval filters.",
      leftTable: {
        name: "orders landing (rows by order_date)",
        columns: ["order_date", "rows"],
        rows: [
          ["2026-12-01", 48210],
          ["2026-12-02", 51006],
          ["2026-12-03", 49377],
          ["2026-12-18", 52114]
        ]
      },
      modes: [
        {
          id: "retryWallClock",
          label: "CURRENT_DATE - 1, retried after midnight",
          sqlSnippet: "-- logical date 2026-12-02, retried 2026-12-04 00:20\nINSERT OVERWRITE fct_orders PARTITION (ds = CURRENT_DATE - 1)\nSELECT * FROM orders WHERE order_date = CURRENT_DATE - 1;",
          outputColumns: ["partition written", "rows", "source day read"],
          outputRows: [["2026-12-03", 49377, "2026-12-03"]],
          status: "error",
          metricReadout: { label: "Days processed correctly", value: "0 of 1", delta: "Dec 02 never loaded" }
        },
        {
          id: "backfillWallClock",
          label: "CURRENT_DATE - 1 in a 3-day backfill",
          sqlSnippet: "-- backfill Dec 01–03, executed 2026-12-19\n-- each of the 3 runs evaluates CURRENT_DATE - 1 = 2026-12-18",
          outputColumns: ["partition written", "rows", "source day read"],
          outputRows: [["2026-12-18", 52114, "2026-12-18"], ["2026-12-18", 52114, "2026-12-18"], ["2026-12-18", 52114, "2026-12-18"]],
          status: "error",
          metricReadout: { label: "Days processed correctly", value: "0 of 3", delta: "3 runs overwrote one partition" }
        },
        {
          id: "logical",
          label: "data_interval_start / end",
          sqlSnippet: "INSERT OVERWRITE fct_orders PARTITION (ds = '{{ data_interval_start | ds }}')\nSELECT * FROM orders\nWHERE order_date >= '{{ data_interval_start | ds }}'\n  AND order_date <  '{{ data_interval_end | ds }}';",
          outputColumns: ["partition written", "rows", "source day read"],
          outputRows: [["2026-12-01", 48210, "2026-12-01"], ["2026-12-02", 51006, "2026-12-02"], ["2026-12-03", 49377, "2026-12-03"]],
          status: "ok",
          metricReadout: { label: "Days processed correctly", value: "3 of 3", delta: "same result whenever it runs" }
        }
      ]
    }
  },
  {
    slug: "cascade-failure-bulkhead",
    term: "Pipeline Bulkhead Isolation",
    aka: ["bulkhead pattern", "workload isolation", "tiered pipelines", "noisy neighbor isolation"],
    domain: "data-engineering",
    short: "Give Tier-1 pipelines their own pools, queues and compute so one runaway low-priority job cannot make them miss SLAs.",
    definition: "Borrowed from ship design, a bulkhead partitions shared resources so a failure in one compartment cannot flood the rest. In data platforms that means giving Tier-1 pipelines, such as executive reporting or customer-facing exports, their own worker queues, orchestrator pools, warehouse compute and credentials, separate from experimental, ad hoc or low-priority ingestion. Without it, a runaway backfill or a misconfigured connector consumes every shared slot or credit, and critical reports miss their SLAs even though nothing about them changed.",
    voiceLineage: {
      primaryVoice: "Joe Reis · Orchestration & Reliability",
      voiceId: "joe-reis",
      traditionNote: "Applies the lifecycle's architecture undercurrent of designing for failure, with isolation boundaries drawn deliberately according to business criticality."
    },
    typicalValues: [
      "2–3 tiers with explicit SLAs, for example Tier 1 by 07:00, Tier 2 by 10:00, Tier 3 best effort",
      "A dedicated warehouse or resource group and orchestrator pool for Tier 1",
      "Resource monitors, credit quotas or timeouts on low-tier compute so runaway jobs stop instead of spreading"
    ],
    implementationNotes: [
      "Define pipeline tiers with owners and SLAs before splitting infrastructure.",
      "Give Tier 1 its own orchestrator pool, worker queue and warehouse or resource group.",
      "Put quotas or timeouts on low-tier compute so it fails fast instead of starving others.",
      "Make Tier-1 pipelines depend only on monitored upstreams, including any lower-tier sources they read."
    ],
    antiPatterns: [
      "Running the CFO dashboard load on the same warehouse and pool as exploratory notebooks.",
      "A connector stuck in a retry loop holding every worker slot overnight.",
      "Isolating compute by tier while the Tier-1 model still depends on an unmonitored Tier-3 source.",
      "A separate warehouse for every pipeline, which wastes capacity without clarifying priorities."
    ],
    triggerPhrases: [
      "one job slowed down every pipeline",
      "executive dashboard missed its sla",
      "isolate critical pipelines",
      "noisy neighbor in the warehouse",
      "runaway query consumed all the credits",
      "separate workloads by priority"
    ],
    companionTerms: ["concurrency-pools-rate-limits", "freshness-sla", "compute-storage-separation"],
    relatedTerms: ["warehouse-autoscaling-concurrency", "circuit-breaker-data-pipeline", "impact-analysis-blast-radius", "orchestration-dag-scheduling"],
    promptRule: "Tier pipelines by business criticality and give Tier 1 its own pools, queues, compute and quotas.",
    promptAvoid: "running critical and experimental workloads on the same unbounded shared resources.",
    demoConfig: {
      archetype: "architecture-tradeoff-dial",
      caption: "Compare isolation strategies on Tier-1 SLA protection, resource efficiency, simplicity and blast-radius containment.",
      axes: ["Tier-1 SLA protection", "Resource efficiency", "Operational simplicity", "Blast-radius containment"],
      options: [
        { id: "shared", label: "Shared everything", scores: [20, 90, 95, 15], bestFor: "A small team with a handful of pipelines and no hard deadlines", avoidWhen: "Any pipeline has an executive or customer-facing deadline" },
        { id: "priority", label: "Shared compute with priority weights", scores: [55, 80, 75, 40], bestFor: "Moderate scale where queues rarely saturate", avoidWhen: "A single runaway job can still exhaust the shared resource" },
        { id: "bulkhead", label: "Tiered pools, queues and warehouses", scores: [90, 60, 55, 90], bestFor: "Platforms with Tier-1 SLAs alongside experimental and ad hoc work", avoidWhen: "Tiers have no agreed definitions or owners, so isolation just fragments capacity" },
        { id: "perTeam", label: "Fully separate stack per team", scores: [80, 30, 30, 95], bestFor: "Regulated or contractually isolated workloads", avoidWhen: "Teams share data and need common lineage" }
      ],
      presets: [
        { id: "exec", label: "Board revenue report due 07:00 beside ad hoc work", recommendedOptionId: "bulkhead", rationale: "Dedicated pools and compute keep a runaway notebook or backfill from touching the report's resources." },
        { id: "small", label: "Five-person team, 20 pipelines", recommendedOptionId: "shared", rationale: "Isolation overhead outweighs the risk until there are real SLAs and contention." },
        { id: "growing", label: "Growing team with occasional queue contention", recommendedOptionId: "priority", rationale: "Priority weights fix most contention cheaply; move to bulkheads when one job can starve the rest." }
      ]
    }
  },
  {
    slug: "checkpoint-restartability",
    term: "Stage Checkpointing & Partial Restart",
    aka: ["restart from failed step", "persisted intermediate outputs", "resumable pipeline", "stage-level retry"],
    domain: "data-engineering",
    short: "Persist each stage's output so a failed load or transform reruns from that stage, not from a costly metered extract.",
    definition: "A pipeline that extracts, transforms and loads inside a single in-memory task must start over from the extract when any later step fails, re-pulling gigabytes from a metered or rate-limited API. Checkpointing persists each stage's output to durable storage, such as raw files in object storage or a staging table, with a completion marker, so a retry resumes at the failed stage and reuses earlier outputs. It also makes failures cheaper to debug, since every intermediate result can be inspected, and lets transformation logic be fixed and rerun without touching the source.",
    voiceLineage: {
      primaryVoice: "Joe Reis · Orchestration & Reliability",
      voiceId: "joe-reis",
      traditionNote: "Follows the lifecycle practice of separating ingestion from transformation, so the raw landing zone becomes a durable checkpoint for every downstream stage."
    },
    typicalValues: [
      "Raw extracts landed unmodified in object storage, partitioned by logical date, before any transform",
      "A `_SUCCESS` marker or manifest written only after a stage's output is complete",
      "Raw landings kept for at least the backfill and debugging window (often 30–90 days)"
    ],
    implementationNotes: [
      "Split extract, transform and load into separate tasks with persisted outputs between them.",
      "Key each stage's output by logical date so a retry finds and reuses the right checkpoint.",
      "Skip a stage when its completion marker for that interval exists, unless the run is forced.",
      "Keep each stage idempotent so rerunning it over an existing checkpoint is safe."
    ],
    antiPatterns: [
      "One Python task that pulls 100 GB from an API, transforms it in memory and loads it, restarting from zero on a load error.",
      "Writing intermediate files without a completion marker, so a retry reuses a half-written checkpoint.",
      "Deleting raw landings right after the load, so a transform bug forces a full re-extract.",
      "Retrying the whole DAG when only the final publish step failed."
    ],
    triggerPhrases: [
      "pipeline restarts from the beginning on failure",
      "re-extracting data after a load failure",
      "resume from the failed step",
      "api extract is expensive to rerun",
      "save intermediate results in a pipeline",
      "retry only the failed task"
    ],
    companionTerms: ["idempotency", "spot-preemption-checkpointing", "atomic-swap-staging-table"],
    relatedTerms: ["api-rate-limit-backoff", "cursor-vs-offset-pagination", "etl-vs-elt", "dag-idempotent-logical-date"],
    promptRule: "Persist each pipeline stage's output with a completion marker, keyed by logical date, so retries resume at the failed stage.",
    promptAvoid: "monolithic extract-transform-load tasks that re-extract on any failure.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "A 100 GB metered API extract feeds a transform and a warehouse load; the load step fails. Compare a monolithic task, checkpointed stages and a checkpoint without a marker.",
      nodes: [
        { id: "extract", label: "extract 100 GB from metered API", layer: "Ingestion", defaultLatencyMs: 5400000 },
        { id: "raw", label: "raw landing (object storage)", layer: "Storage" },
        { id: "transform", label: "transform", layer: "Compute" },
        { id: "load", label: "load to warehouse", layer: "Storage" },
        { id: "publish", label: "publish marts", layer: "Serving" }
      ],
      edges: [
        { from: "extract", to: "raw" },
        { from: "raw", to: "transform" },
        { from: "transform", to: "load" },
        { from: "load", to: "publish" }
      ],
      scenarios: [
        {
          id: "monolith",
          label: "Single task, load fails",
          nodeStates: { extract: "replaying", raw: "skipped", transform: "replaying", load: "failed", publish: "skipped" },
          summaryMetric: { label: "Rework on retry", value: "1 h 30 min re-extract, API quota spent again" },
          explanation: "Nothing was persisted between steps, so the retry re-pulls all 100 GB just to redo a 6-minute load."
        },
        {
          id: "checkpointed",
          label: "Checkpointed stages, load fails",
          nodeStates: { extract: "skipped", raw: "healthy", transform: "skipped", load: "replaying", publish: "healthy" },
          summaryMetric: { label: "Rework on retry", value: "Load only (6 min)" },
          explanation: "Extract and transform outputs carry completion markers for this interval, so the retry starts at the load."
        },
        {
          id: "noMarker",
          label: "Checkpoint without a completion marker",
          nodeStates: { extract: "skipped", raw: "degraded", transform: "degraded", load: "degraded", publish: "degraded" },
          summaryMetric: { label: "Rows missing after retry", value: "31% (half-written landing reused)" },
          explanation: "The extract died mid-write, and with no marker the retry treated the partial landing as complete."
        }
      ]
    }
  },
  {
    slug: "atomic-swap-staging-table",
    term: "Atomic Staging-Table Swap",
    aka: ["table swap", "write-then-swap", "SWAP WITH", "blue-green table load"],
    domain: "data-engineering",
    short: "Build a full refresh in a staging table, validate it, then swap it in atomically so readers never see half-loaded data.",
    definition: "A full refresh that truncates the production table and then reloads it leaves a window, sometimes minutes or hours long, in which dashboards and downstream jobs read an empty or partial table. The atomic swap pattern builds the new version in a staging table, runs row-count and quality checks against it, and then exchanges it with the production table in a single metadata operation, such as Snowflake's `ALTER TABLE stg SWAP WITH prod`, a transactional rename or a view repoint. If validation fails the swap never happens, and readers keep the previous complete data.",
    voiceLineage: {
      primaryVoice: "Joe Reis · Orchestration & Reliability",
      voiceId: "joe-reis",
      traditionNote: "Comes from the lifecycle's serving-stage concern that consumers should only ever see complete, validated states of a dataset, never the process of building one."
    },
    typicalValues: [
      "Snowflake `ALTER TABLE fct_orders_stg SWAP WITH fct_orders`; Postgres renames inside one transaction; views repointed to a new version",
      "Swap gated on row count within a set tolerance of the previous load plus key uniqueness",
      "Previous version kept for one cycle for instant rollback"
    ],
    implementationNotes: [
      "Load into `<table>_stg` or a versioned table with the same schema as production.",
      "Run blocking checks on the staging table: row count versus the last load, uniqueness, not-null and freshness.",
      "Swap atomically only if every check passes; otherwise alert and leave production untouched.",
      "Re-apply grants where needed, since some swap and rename mechanisms do not carry privileges."
    ],
    antiPatterns: [
      "`TRUNCATE fct_orders; INSERT INTO fct_orders SELECT ...` during business hours.",
      "Dropping the production table and renaming staging in two statements outside a transaction.",
      "Swapping without validation, so an empty extract replaces a complete table.",
      "Forgetting grants after a swap, so BI service accounts suddenly get permission errors."
    ],
    triggerPhrases: [
      "dashboard showed an empty table during reload",
      "full refresh without downtime",
      "swap tables in snowflake",
      "truncate and reload causes gaps",
      "atomic table replace",
      "readers see half loaded data"
    ],
    companionTerms: ["blue-green-wap-deploy", "circuit-breaker-data-pipeline", "idempotency"],
    relatedTerms: ["checkpoint-restartability", "zero-copy-cloning", "view-vs-table-vs-ephemeral", "freshness-sla"],
    promptRule: "Rebuild full-refresh tables in staging, validate them, and swap atomically only when checks pass.",
    promptAvoid: "truncate-and-reload in place or unvalidated swaps.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "A nightly full refresh of fct_orders takes 23 minutes; compare an in-place truncate and reload, build-check-swap, and an empty extract caught by the checks.",
      nodes: [
        { id: "src", label: "source extract", layer: "Ingestion" },
        { id: "stg", label: "fct_orders_stg (build)", layer: "Storage", defaultLatencyMs: 1380000 },
        { id: "checks", label: "row count + uniqueness checks", layer: "Quality" },
        { id: "swap", label: "atomic swap", layer: "Orchestration" },
        { id: "prod", label: "fct_orders", layer: "Storage" },
        { id: "bi", label: "BI dashboards", layer: "Serving" }
      ],
      edges: [
        { from: "src", to: "stg" },
        { from: "stg", to: "checks" },
        { from: "checks", to: "swap" },
        { from: "swap", to: "prod" },
        { from: "prod", to: "bi" }
      ],
      scenarios: [
        {
          id: "truncate",
          label: "TRUNCATE + INSERT in place",
          nodeStates: { src: "healthy", stg: "skipped", checks: "skipped", swap: "skipped", prod: "degraded", bi: "failed" },
          summaryMetric: { label: "Minutes BI saw partial data", value: "23" },
          explanation: "Dashboards queried the production table while it was empty and then partly loaded, showing revenue far below reality."
        },
        {
          id: "swap",
          label: "Build, check, swap",
          nodeStates: { src: "healthy", stg: "healthy", checks: "healthy", swap: "healthy", prod: "healthy", bi: "healthy" },
          summaryMetric: { label: "Minutes BI saw partial data", value: "0" },
          explanation: "Readers see yesterday's complete table until the validated new version replaces it in one metadata operation."
        },
        {
          id: "emptyExtract",
          label: "Empty extract, checks block the swap",
          nodeStates: { src: "degraded", stg: "failed", checks: "healthy", swap: "skipped", prod: "healthy", bi: "healthy" },
          summaryMetric: { label: "Minutes BI saw partial data", value: "0 (stale but complete; alert sent)" },
          explanation: "The row-count check caught a zero-row build, so the swap never ran and the previous complete data stayed live."
        }
      ]
    }
  },
  {
    slug: "shadow-pipeline-parallel-run",
    term: "Shadow Pipeline Parallel Run",
    aka: ["parallel run", "shadow mode pipeline", "dual-run migration", "row-hash diff"],
    domain: "data-engineering",
    short: "Run old and new pipelines side by side on the same inputs and diff outputs by key and row hash before cutting over.",
    definition: "Migrating a pipeline to a new engine, tool or logic is risky because output differences often surface only on edge cases in production data. A shadow run executes the new pipeline in parallel with the old one on the same inputs for several cycles, writing to a separate schema, and compares outputs by primary key and row hash so every added, missing and changed row is counted and explained. Cutover happens only when the diff is empty or every remaining difference is a documented intentional fix, and the old pipeline stays available for rollback.",
    voiceLineage: {
      primaryVoice: "Joe Reis · Orchestration & Reliability",
      voiceId: "joe-reis",
      traditionNote: "Applies the lifecycle's DataOps undercurrent of proving changes on production data before consumers depend on them, treating a migration as an experiment with acceptance criteria."
    },
    typicalValues: [
      "Parallel runs across at least 1–2 full business cycles, including a month-end close",
      "Diff on primary key plus a hash of business columns, excluding load timestamps",
      "Acceptance: zero unexplained differences, with every explained one listed and signed off"
    ],
    implementationNotes: [
      "Write shadow outputs to a separate schema with identical table names and grain.",
      "Compare with a keyed full outer join or a data-diff tool, classifying rows as added, removed or changed.",
      "Exclude volatile metadata columns from the row hash.",
      "Triage differences by column to separate intended fixes from regressions, and record each decision.",
      "Cut consumers over by repointing views, keeping the old pipeline running briefly for rollback."
    ],
    antiPatterns: [
      "Comparing only total row counts and sums, which hides offsetting errors.",
      "Shadowing for one quiet weekday and missing month-end logic.",
      "Including `_loaded_at` in the hash so every row shows as changed.",
      "Decommissioning the old pipeline on cutover day with no rollback path."
    ],
    triggerPhrases: [
      "migrate a pipeline safely",
      "compare old and new pipeline outputs",
      "parallel run before cutover",
      "validate a migration to dbt",
      "row by row comparison of two tables",
      "zero downtime pipeline migration"
    ],
    companionTerms: ["data-diff-pr-validation", "zero-copy-cloning", "atomic-swap-staging-table"],
    relatedTerms: ["blue-green-wap-deploy", "golden-queries", "spill-safe-deduplication", "unique-not-null-tests"],
    promptRule: "Shadow-run migrated pipelines on the same inputs for full business cycles and require a keyed, row-hash diff with every difference explained before cutover.",
    promptAvoid: "cutting over on matching totals alone, or without a rollback path.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "Legacy and shadow outputs for four orders; the totals match exactly, but a keyed diff finds three row-level differences.",
      leftTable: {
        name: "v1.fct_orders (legacy)",
        columns: ["order_id", "net_revenue", "status"],
        rows: [
          [1001, 120.0, "shipped"],
          [1002, 75.5, "refunded"],
          [1003, 310.0, "shipped"],
          [1004, 42.0, "cancelled"]
        ]
      },
      rightTable: {
        name: "v2.fct_orders (shadow)",
        columns: ["order_id", "net_revenue", "status"],
        rows: [
          [1001, 120.0, "shipped"],
          [1002, 0.0, "refunded"],
          [1003, 310.0, "shipped"],
          [1005, 117.5, "shipped"]
        ]
      },
      modes: [
        {
          id: "totals",
          label: "Compare totals only",
          sqlSnippet: "SELECT 'v1' AS pipeline, COUNT(*) AS row_count, SUM(net_revenue) AS net_revenue FROM v1.fct_orders\nUNION ALL\nSELECT 'v2', COUNT(*), SUM(net_revenue) FROM v2.fct_orders;",
          outputColumns: ["pipeline", "rows", "net_revenue"],
          outputRows: [["v1", 4, 547.5], ["v2", 4, 547.5]],
          status: "warn",
          metricReadout: { label: "Verdict", value: "Totals match", delta: "hides 3 row-level differences" }
        },
        {
          id: "keyed",
          label: "Keyed diff with row hash",
          sqlSnippet: "SELECT COALESCE(a.order_id, b.order_id) AS order_id,\n  CASE WHEN a.order_id IS NULL THEN 'added in v2'\n       WHEN b.order_id IS NULL THEN 'missing in v2'\n       ELSE 'changed' END AS diff\nFROM v1.fct_orders a\nFULL OUTER JOIN v2.fct_orders b ON a.order_id = b.order_id\nWHERE a.order_id IS NULL OR b.order_id IS NULL\n   OR HASH(a.net_revenue, a.status) <> HASH(b.net_revenue, b.status);",
          outputColumns: ["order_id", "diff", "detail"],
          outputRows: [
            [1002, "changed", "net_revenue 75.50 → 0.00"],
            [1004, "missing in v2", "cancelled order not loaded"],
            [1005, "added in v2", "order absent from v1"]
          ],
          status: "error",
          metricReadout: { label: "Unexplained differences", value: "3 of 5 keys" }
        },
        {
          id: "triaged",
          label: "After triage and sign-off",
          sqlSnippet: "-- each difference classified with the owning analyst\nSELECT order_id, diff, decision FROM migration_diff_log WHERE run_date = '2026-12-02';",
          outputColumns: ["order_id", "diff", "decision"],
          outputRows: [
            [1002, "changed", "intended fix: refunds now net to zero"],
            [1004, "missing in v2", "regression: new filter drops cancelled orders"],
            [1005, "added in v2", "intended fix: late order v1 never captured"]
          ],
          status: "warn",
          metricReadout: { label: "Blocking regressions before cutover", value: "1", delta: "order 1004" },
          highlightRows: [1]
        }
      ]
    }
  },
  {
    slug: "warehouse-autoscaling-concurrency",
    term: "Warehouse Sizing vs. Multi-Cluster Scaling",
    aka: ["scale up vs scale out", "multi-cluster warehouse", "query queuing", "warehouse T-shirt size"],
    domain: "data-engineering",
    short: "Size up a warehouse when single queries are slow or spilling; add clusters when many queries queue at the same time.",
    definition: "Warehouse size (vertical scaling) gives each query more compute and memory, which helps one large query finish faster or stop spilling, and in Snowflake each size step doubles the credits consumed while running. Multi-cluster scaling (horizontal) adds identical clusters when concurrent queries start queuing, which helps many small queries but does nothing for one slow query. Query history shows which bottleneck you have, execution time or queued time, and sizing up to fix queuing pays double for capacity each query does not need.",
    voiceLineage: {
      primaryVoice: "Joe Reis · Warehouse Ops & Cost",
      voiceId: "joe-reis",
      traditionNote: "Part of the lifecycle's view of cloud compute as elastic but metered, where the scaling dimension must match the observed bottleneck rather than intuition."
    },
    typicalValues: [
      "Each Snowflake size step doubles credits while running (XS 1, S 2, M 4, L 8 credits an hour)",
      "Queued time above a few seconds at peak points to scale-out (start with a 1–3 cluster range)",
      "Remote spill or long execution time on single queries points to scale-up or query fixes"
    ],
    implementationNotes: [
      "Compare queued time with execution time in query history before changing anything.",
      "Enable multi-cluster auto-scaling with a minimum of 1 and a modest maximum for bursty BI.",
      "Size up only for queries that spill or are compute-bound, and confirm runtime drops roughly in proportion.",
      "Keep auto-suspend at 60–300 seconds so larger or extra clusters stop consuming credits when idle."
    ],
    antiPatterns: [
      "Moving a BI warehouse from M to XL because dashboards queue at 09:00.",
      "Adding clusters for a single slow transform that spills to remote storage.",
      "Leaving an oversized warehouse with a 30-minute auto-suspend running for sporadic queries.",
      "Changing warehouse size without checking whether queries actually got faster."
    ],
    triggerPhrases: [
      "should i size up the warehouse",
      "queries queued in snowflake",
      "multi cluster warehouse",
      "scale up vs scale out",
      "dashboards slow at peak",
      "warehouse credits too high"
    ],
    companionTerms: ["compute-storage-separation", "memory-spill-to-disk", "query-cost-attribution"],
    relatedTerms: ["cascade-failure-bulkhead", "result-cache-vs-disk-cache", "concurrency-pools-rate-limits", "clustering-depth-recluster-cost"],
    promptRule: "Scale warehouses on the measured bottleneck: size up for spilling or compute-bound queries, add clusters for queuing, and fix the query first.",
    promptAvoid: "sizing up to cure queuing, or adding clusters for one slow query.",
    demoConfig: {
      archetype: "architecture-tradeoff-dial",
      caption: "Pick the scaling move that matches the bottleneck; scores weigh single-query speed, concurrency headroom, credit efficiency, simplicity and workload isolation.",
      axes: ["Single-query speed", "Concurrency headroom", "Credit efficiency", "Operational simplicity", "Workload isolation"],
      options: [
        { id: "scaleUp", label: "Size up (M → L)", scores: [85, 45, 40, 90, 20], bestFor: "One heavy transform that spills or runs long", avoidWhen: "Many small queries are queuing at once" },
        { id: "scaleOut", label: "Multi-cluster, auto-scale 1–3", scores: [45, 90, 75, 75, 35], bestFor: "Bursts of short concurrent dashboard queries", avoidWhen: "A single query is slow regardless of load" },
        { id: "separate", label: "Separate warehouse per workload", scores: [60, 75, 70, 60, 95], bestFor: "ELT and BI contending on one warehouse", avoidWhen: "Nobody owns per-warehouse budgets" },
        { id: "fixQuery", label: "Fix the query first (pruning, joins)", scores: [75, 60, 95, 70, 30], bestFor: "Queries that scan or shuffle far more than they need", avoidWhen: "The query is already efficient and simply large" }
      ],
      presets: [
        { id: "peak", label: "BI queries queue for 40 s at 09:00", recommendedOptionId: "scaleOut", rationale: "The queries are small but simultaneous; extra clusters absorb the burst and shut down afterward." },
        { id: "spill", label: "Nightly 2-hour transform spills to remote storage", recommendedOptionId: "scaleUp", rationale: "More memory per query removes the spill; more clusters would leave the single query unchanged." },
        { id: "contention", label: "ELT and dashboards slow each other down", recommendedOptionId: "separate", rationale: "Isolating workloads removes contention and lets each warehouse be sized for its own pattern." }
      ]
    }
  },
  {
    slug: "result-cache-vs-disk-cache",
    term: "Result Cache vs. Local SSD Cache",
    aka: ["query result cache", "warehouse local cache", "cold vs warm benchmark", "USE_CACHED_RESULT"],
    domain: "data-engineering",
    short: "Repeated identical queries hit a free result cache or warm local SSD, so naive benchmarks measure caches, not queries.",
    definition: "Cloud warehouses keep layered caches: a result cache that returns the stored output of an identical query over unchanged data without using compute, a local SSD or memory cache on running compute that holds recently scanned data, and remote object storage underneath. A benchmark that runs the same query five times reports one cold run followed by near-instant cached runs, so the average says more about caching than about the query or the warehouse size. Valid comparisons disable the result cache, control warm versus cold local cache explicitly and report both.",
    voiceLineage: {
      primaryVoice: "Joe Reis · Warehouse Ops & Cost",
      voiceId: "joe-reis",
      traditionNote: "Fits the lifecycle's serving-stage attention to how storage tiers shape latency, where any measurement must name which tier actually answered."
    },
    typicalValues: [
      "Snowflake reuses query results for 24 hours (extended on reuse, up to 31 days) when the query text and data are unchanged",
      "BigQuery returns cached results for about 24 hours with zero bytes billed",
      "Disable for benchmarks: `ALTER SESSION SET USE_CACHED_RESULT = FALSE` (Snowflake) or `useQueryCache: false` (BigQuery)"
    ],
    implementationNotes: [
      "Turn off the result cache in benchmark sessions.",
      "Run each benchmark query cold (freshly resumed warehouse) and warm, and report both numbers.",
      "Keep dashboard queries deterministic; `CURRENT_TIMESTAMP()` and similar functions prevent result reuse.",
      "Weigh auto-suspend against local cache warmth for latency-sensitive warehouses."
    ],
    antiPatterns: [
      "Declaring a 20× speedup from a rewrite because the second run hit the result cache.",
      "Comparing warehouse sizes where one ran warm and the other cold.",
      "Adding `CURRENT_TIMESTAMP()` to every dashboard query and defeating the result cache.",
      "Assuming cached results can be stale, when they are invalidated as soon as underlying data changes."
    ],
    triggerPhrases: [
      "query is faster the second time",
      "benchmark a snowflake query",
      "disable the result cache",
      "bigquery cached results",
      "warm vs cold warehouse cache",
      "query took zero seconds"
    ],
    companionTerms: ["warehouse-autoscaling-concurrency", "compute-storage-separation", "query-cost-attribution"],
    relatedTerms: ["memory-spill-to-disk", "metadata-manifest-pruning", "golden-queries", "columnar-vs-row-storage"],
    promptRule: "Benchmark warehouse queries with the result cache disabled and report cold and warm runs separately.",
    promptAvoid: "averaging repeated runs of the same query as evidence of a speedup.",
    demoConfig: {
      archetype: "architecture-tradeoff-dial",
      caption: "The same query answered from three cache layers: compare latency, compute avoided, freshness and how valid a benchmark on each would be.",
      axes: ["Latency", "Compute avoided", "Freshness guarantee", "Benchmark validity"],
      options: [
        { id: "resultCache", label: "Result cache hit", scores: [100, 100, 90, 10], bestFor: "Repeated identical dashboard queries over unchanged data", avoidWhen: "You are measuring query or warehouse performance" },
        { id: "warmSsd", label: "Warm local SSD cache", scores: [80, 40, 100, 50], bestFor: "Steady workloads on a warehouse that stays running", avoidWhen: "The production pattern is a cold start after auto-suspend" },
        { id: "cold", label: "Cold scan from object storage", scores: [35, 5, 100, 95], bestFor: "Honest worst-case benchmarks and first-query-of-the-day latency", avoidWhen: "Dashboards need sub-second response" }
      ],
      presets: [
        { id: "benchmark", label: "Compare XS vs M for a nightly transform", recommendedOptionId: "cold", rationale: "The nightly job starts on a resumed warehouse, so only cold runs with the result cache off predict it." },
        { id: "dashboard", label: "Executive dashboard opened by 200 viewers", recommendedOptionId: "resultCache", rationale: "Identical deterministic queries over unchanged data should be answered from the result cache at no compute cost." },
        { id: "steady", label: "Analysts on an always-on warehouse", recommendedOptionId: "warmSsd", rationale: "A running warehouse keeps hot data on local SSD, so warm latency is what users actually experience." }
      ]
    }
  },
  {
    slug: "clustering-depth-recluster-cost",
    term: "Clustering Depth & Automatic Reclustering Cost",
    aka: ["clustering depth", "automatic clustering credits", "SYSTEM$CLUSTERING_INFORMATION", "recluster churn"],
    domain: "data-engineering",
    short: "Automatic reclustering keeps tables pruned but burns credits continuously on high-churn tables with poor cluster keys.",
    definition: "Clustering depth measures how many micro-partitions overlap for a given value of the cluster key, and a low average depth means queries filtering on that key prune well. Automatic clustering in Snowflake, or scheduled sort compaction elsewhere, rewrites data in the background to keep depth low, and every rewrite consumes compute. On tables where DML touches rows spread across the whole table, or where the key has very high cardinality, reclustering runs almost continuously and can cost more than the query savings it buys.",
    voiceLineage: {
      primaryVoice: "Joe Reis · Warehouse Ops & Cost",
      voiceId: "joe-reis",
      traditionNote: "Belongs to the lifecycle's storage practice of treating physical layout as a cost-benefit decision, where maintenance spend must be justified by measured query savings."
    },
    typicalValues: [
      "Average clustering depth near 1–2 on the key for well-pruned tables (`SYSTEM$CLUSTERING_INFORMATION`)",
      "Cluster keys of low-to-moderate cardinality, often a date plus one coarse dimension",
      "Automatic clustering credits reviewed against query credits saved at least monthly"
    ],
    implementationNotes: [
      "Check depth and overlap with `SYSTEM$CLUSTERING_INFORMATION('events', '(event_date)')` before and after enabling clustering.",
      "Choose keys that match common filters with modest cardinality, coarsening high-cardinality columns with expressions such as `DATE_TRUNC`.",
      "Compare automatic clustering credits with the query credits saved, and suspend clustering where it does not pay.",
      "Load data roughly in key order, such as appending by date, so natural clustering does most of the work."
    ],
    antiPatterns: [
      "Clustering a 30 TB table on a UUID column, causing endless background rewrites.",
      "Enabling automatic clustering on a table that receives random updates across five years of history.",
      "Never looking at clustering credits after turning the feature on.",
      "Clustering tables of a few GB where pruning gains are negligible."
    ],
    triggerPhrases: [
      "automatic clustering costs too much",
      "clustering depth in snowflake",
      "how to choose a cluster key",
      "reclustering credits",
      "table not pruning after clustering",
      "bill spike from automatic clustering"
    ],
    companionTerms: ["clustering-z-ordering", "metadata-manifest-pruning", "query-cost-attribution"],
    relatedTerms: ["liquid-clustering", "compaction-small-files", "warehouse-autoscaling-concurrency", "deletion-vectors-merge-on-read"],
    promptRule: "Enable automatic clustering only on modest-cardinality keys that match filters, and verify its credits against measured query savings.",
    promptAvoid: "clustering on UUIDs or high-churn tables without tracking the maintenance credits.",
    demoConfig: {
      archetype: "curve-slider-sim",
      caption: "Illustrative: recluster credits climb steeply once daily DML touches micro-partitions across the table; above 100% maintenance costs more than the queries it speeds up.",
      xLabel: "Micro-partitions touched by daily DML (%)",
      yLabel: "Recluster credits vs the table's query credits (%)",
      xRange: [0, 100],
      yRange: [0, 300],
      formulaId: "sigmoid-response",
      sliders: [
        { id: "midpoint", label: "Churn where recluster cost takes off", min: 5, max: 60, step: 5, defaultValue: 25, unit: "%" },
        { id: "steepness", label: "How abruptly cost rises", min: 0.05, max: 0.5, step: 0.05, defaultValue: 0.15 },
        { id: "ceiling", label: "Worst-case recluster spend vs query credits", min: 50, max: 300, step: 25, defaultValue: 150, unit: "%" }
      ],
      presets: [
        { label: "Append-only events clustered by date", values: { midpoint: 50, steepness: 0.15, ceiling: 50 } },
        { label: "CDC upserts across all history", values: { midpoint: 15, steepness: 0.2, ceiling: 150 } },
        { label: "Cluster key on a UUID", values: { midpoint: 5, steepness: 0.3, ceiling: 300 } }
      ],
      readouts: [
        { id: "atMid", label: "Recluster spend at that churn", unit: "%" },
        { id: "x90", label: "Churn reaching 90% of worst case", unit: "%" },
        { id: "slopeAtMid", label: "Extra spend per point of churn", unit: "%" }
      ]
    }
  },
  {
    slug: "file-compression-splittability",
    term: "Splittable vs. Non-Splittable Compression",
    aka: ["splittable compression", "single gzip file bottleneck", "zstd parquet", "bzip2 splittable"],
    domain: "data-engineering",
    short: "One giant .gz file can be read by only one core; splittable formats or many right-sized files let ingestion parallelize.",
    definition: "A gzip-compressed text file must be decompressed from the beginning, so a 50 GB `.csv.gz` is read by a single task no matter how large the cluster or warehouse is. Splittable options let many readers start at different offsets: block-compressed columnar formats such as Parquet or ORC with Snappy or Zstd, bzip2 for text, or simply many independently compressed files of moderate size. Choose compression for read parallelism as well as ratio, since gzip on plain text compresses well but serializes the load.",
    voiceLineage: {
      primaryVoice: "Martin Kleppmann · Warehouse Ops & Cost",
      voiceId: "martin-kleppmann",
      traditionNote: "Comes from storage and batch-processing analysis of how file encoding decides whether work can be divided among machines, which matters more than raw compression ratio at scale."
    },
    typicalValues: [
      "Compressed load files of roughly 100–250 MB each for warehouse bulk loads",
      "Parquet with Snappy (faster) or Zstd (smaller) as the default for lake data",
      "No single gzip file larger than a few GB; split before or during export"
    ],
    implementationNotes: [
      "Split large text exports into many files of 100–250 MB compressed before loading.",
      "Convert landed text to Parquet with Snappy or Zstd for anything read more than once.",
      "Check task parallelism in the load history or Spark UI; one task reading one huge file is the telltale sign.",
      "Unload with settings that write multiple files (for example `SINGLE = FALSE` with `MAX_FILE_SIZE`)."
    ],
    antiPatterns: [
      "Exporting a 50 GB table as one `.csv.gz` and loading it on an XL warehouse that reads it with one thread.",
      "Scaling up the cluster to speed up a load bottlenecked on one non-splittable file.",
      "Storing gzip-compressed JSON lines for a lake table read hundreds of times a day.",
      "Writing thousands of 1 MB compressed files, trading one bottleneck for per-file overhead."
    ],
    triggerPhrases: [
      "loading a large gzip file is slow",
      "copy into only uses one thread",
      "best compression for parquet",
      "split a large csv before loading",
      "spark reads a gz file with one task",
      "zstd vs snappy"
    ],
    companionTerms: ["parquet-row-group-sizing", "columnar-vs-row-storage", "compaction-small-files"],
    relatedTerms: ["etl-vs-elt", "cross-region-egress-locality", "cold-tier-archival-lifecycle", "compute-storage-separation"],
    promptRule: "Land and load data as many moderately sized files in splittable formats (Parquet with Snappy or Zstd) rather than single large gzip files.",
    promptAvoid: "multi-gigabyte single .gz files, or scaling compute to fix a non-splittable load.",
    demoConfig: {
      archetype: "architecture-tradeoff-dial",
      caption: "Compare file and compression choices for a 60 GB nightly export on read parallelism, ratio, decode speed, tool compatibility and single-file archival fit.",
      axes: ["Read parallelism", "Compression ratio", "Decode speed", "Tool compatibility", "Single-file archival fit"],
      options: [
        { id: "bigGzip", label: "One large .csv.gz", scores: [5, 75, 50, 95, 85], bestFor: "Small exports under a few hundred MB", avoidWhen: "Files reach gigabytes and loads must parallelize" },
        { id: "splitGzip", label: "Many 100–250 MB .csv.gz files", scores: [85, 75, 50, 95, 10], bestFor: "Warehouse bulk loads from text exports", avoidWhen: "Consumers need column pruning or typed schemas" },
        { id: "parquetZstd", label: "Parquet + Zstd", scores: [95, 85, 80, 85, 15], bestFor: "Lake tables and repeated analytical reads", avoidWhen: "A legacy consumer can only read CSV" },
        { id: "bzip2", label: "Single .csv.bz2", scores: [70, 85, 15, 70, 95], bestFor: "Archival text that must stay one file yet remain splittable", avoidWhen: "Decode speed matters" }
      ],
      presets: [
        { id: "vendorCsv", label: "Vendor can only send CSV, 60 GB a night", recommendedOptionId: "splitGzip", rationale: "Asking for many 100–250 MB gzip parts keeps their tooling and lets the load run on every core." },
        { id: "lake", label: "Lake table read by dozens of jobs", recommendedOptionId: "parquetZstd", rationale: "Columnar, splittable and compact, so every reader parallelizes and prunes columns." },
        { id: "archive", label: "Compliance archive kept as one file per day", recommendedOptionId: "bzip2", rationale: "Bzip2 stays splittable as a single file; slow decoding is acceptable for rare reads." }
      ]
    }
  },
  {
    slug: "cold-tier-archival-lifecycle",
    term: "Hot/Warm/Cold Storage Tiering",
    aka: ["storage tiering", "object lifecycle policy", "archive storage class", "hot warm cold storage"],
    domain: "data-engineering",
    short: "Lifecycle rules move aging raw data from hot to infrequent-access to archive tiers so history stops paying hot-tier rates.",
    definition: "Object stores offer storage classes that trade retrieval speed and cost for cheaper storage, from standard (hot) through infrequent-access (warm) to archive classes (cold) whose restores can take minutes to hours. Lifecycle policies transition objects between classes by age or access pattern and expire them at the end of retention, so raw landings and logs nobody queries stop occupying the hot tier. The trade-offs are minimum storage durations, request and retrieval fees and slow restores, so tiering must follow actual access patterns and replay needs.",
    voiceLineage: {
      primaryVoice: "Joe Reis · Warehouse Ops & Cost",
      voiceId: "joe-reis",
      traditionNote: "Part of the lifecycle's storage stage, which treats data temperature as a design input and expects cost to follow how often data is actually read."
    },
    typicalValues: [
      "Hot for the active query and backfill window (often 30–90 days), warm to about a year, archive beyond",
      "Infrequent-access and archive classes carry minimum storage durations (commonly 30, 90 or 180 days) and retrieval charges",
      "Intelligent-tiering classes when access is unpredictable"
    ],
    implementationNotes: [
      "Measure access per prefix (access logs or storage analytics) before writing rules.",
      "Keep the backfill and replay window in the hot tier and transition only data older than that.",
      "Add expiration rules that match the documented retention policy, not just transitions.",
      "Factor minimum storage durations and per-object transition fees into the transition ages you choose.",
      "Tier raw landings, logs and expired snapshots only; never archive data files that live Iceberg or Delta tables still reference."
    ],
    antiPatterns: [
      "Keeping four years of raw JSON landings in the standard tier because nobody wrote a lifecycle rule.",
      "Archiving after 7 days while backfills routinely reprocess 60 days.",
      "Applying archive transitions to a bucket that holds live table-format data files.",
      "Transitioning millions of tiny objects whose per-object fees exceed the storage savings."
    ],
    triggerPhrases: [
      "object storage costs keep growing",
      "move old data to archive storage",
      "lifecycle policy for raw data",
      "hot warm cold storage tiers",
      "archive old logs",
      "how long to keep raw landing data"
    ],
    companionTerms: ["data-retention-lifecycle", "vacuum-snapshot-expiration", "checkpoint-restartability"],
    relatedTerms: ["backfill", "compute-storage-separation", "cross-region-egress-locality", "file-compression-splittability"],
    promptRule: "Tier raw landings by measured access, keeping the backfill window hot and expiring data at the documented retention.",
    promptAvoid: "no lifecycle rules, archiving inside the backfill window, or tiering live table files.",
    demoConfig: {
      archetype: "tree-hierarchy-split",
      caption: "A 1.2 PB raw landing bucket holding 4 years of data; costs are an index where keeping everything in the hot tier = 100.",
      modes: [
        {
          id: "noPolicy",
          label: "No lifecycle policy",
          root: {
            label: "raw landing bucket (1.2 PB)",
            value: "cost index 100",
            children: [
              {
                label: "Standard (hot)",
                value: "1.2 PB · index 100",
                badge: "everything",
                children: [
                  { label: "Last 90 days", value: "75 TB, queried daily" },
                  { label: "90 days to 1 year", value: "230 TB, read by backfills" },
                  { label: "Older than 1 year", value: "895 TB, read about once a year" }
                ]
              }
            ]
          },
          reconciliationNote: "Every byte pays hot-tier rates even though three quarters of it is read about once a year."
        },
        {
          id: "tiered",
          label: "Tiered by measured access",
          root: {
            label: "raw landing bucket (1.2 PB)",
            value: "cost index 21",
            children: [
              { label: "Standard (hot)", value: "75 TB · index 6", badge: "backfill window", children: [{ label: "Last 90 days", value: "instant reads" }] },
              { label: "Infrequent access (warm)", value: "230 TB · index 10", children: [{ label: "90 days to 1 year", value: "instant reads, retrieval fee" }] },
              { label: "Archive (cold)", value: "895 TB · index 5", badge: "restore needed", children: [{ label: "Older than 1 year", value: "restores take hours" }] }
            ]
          },
          reconciliationNote: "Same 1.2 PB and same retention; the index falls from 100 to 21 while the 90-day backfill window stays instantly readable."
        },
        {
          id: "aggressive",
          label: "Archive after 7 days",
          root: {
            label: "raw landing bucket (1.2 PB)",
            value: "cost index 8 + restore fees",
            children: [
              { label: "Standard (hot)", value: "6 TB · index 0.5", children: [{ label: "Last 7 days", value: "instant reads" }] },
              { label: "Archive (cold)", value: "1,194 TB · index 7.5", badge: "backfills blocked", children: [{ label: "60-day backfill", value: "hours of restore plus retrieval fees" }] }
            ]
          },
          reconciliationNote: "Storage looks cheapest until a routine 60-day backfill must restore from archive, adding hours of delay and retrieval charges that erase the savings."
        }
      ]
    }
  },
  {
    slug: "cross-region-egress-locality",
    term: "Compute-Storage Region Locality & Egress",
    aka: ["data egress", "cross-region transfer", "compute-storage co-location", "inter-cloud data movement"],
    domain: "data-engineering",
    short: "Keep compute in the same region and cloud as its storage; cross-region and cross-cloud reads add egress fees and latency.",
    definition: "Cloud providers generally do not charge for data entering a region but do charge for data leaving it, whether to another region, another cloud or the internet. An ELT stack that stores raw data in one region, runs Spark or the warehouse in another and syncs results to a SaaS tool hosted elsewhere pays transfer fees on every scan and adds network latency to every query. Co-locating storage, compute and the main managed tools in one region, and replicating deliberately when another region is required, keeps those costs predictable.",
    voiceLineage: {
      primaryVoice: "Joe Reis · Warehouse Ops & Cost",
      voiceId: "joe-reis",
      traditionNote: "Reflects the lifecycle's architecture undercurrent, which treats where data lives relative to compute as a cost and reliability decision made up front rather than discovered on the bill."
    },
    typicalValues: [
      "Same-region transfer between storage and compute is usually free or nearly so; cross-region and internet egress are billed by the GB",
      "Replicate once into the compute region instead of reading remotely on every query",
      "Managed ELT, reverse-ETL and BI vendors' hosting regions checked before connecting them"
    ],
    implementationNotes: [
      "Inventory where every bucket, warehouse, Spark cluster and SaaS tool runs.",
      "Place compute in the storage region by default, and move or replicate data once when it must be read elsewhere.",
      "Tag and monitor data transfer cost separately so cross-region traffic is visible.",
      "Use in-region private endpoints so traffic does not leave through internet egress paths."
    ],
    antiPatterns: [
      "Running a Spark cluster in one region while the lake sits in another, scanning terabytes across regions every night.",
      "Pointing production dashboards in one cloud at external tables in another cloud's object storage.",
      "Picking a managed ELT vendor region without checking it against the warehouse region.",
      "Discovering egress only when it shows up as a top line item on the cloud bill."
    ],
    triggerPhrases: [
      "data transfer costs on the cloud bill",
      "cross region egress",
      "warehouse and storage in different regions",
      "multi cloud data architecture cost",
      "spark reading object storage from another region",
      "where should compute run"
    ],
    companionTerms: ["compute-storage-separation", "cold-tier-archival-lifecycle", "etl-vs-elt"],
    relatedTerms: ["reverse-etl", "file-compression-splittability", "query-cost-attribution", "warehouse-autoscaling-concurrency"],
    promptRule: "Co-locate storage, compute and managed tools in one region and replicate data deliberately when another region must read it.",
    promptAvoid: "routine cross-region or cross-cloud scans of production data.",
    demoConfig: {
      archetype: "architecture-tradeoff-dial",
      caption: "Compare placements of storage and compute on transfer cost avoided, latency, regional resilience, simplicity and cross-cloud migration flexibility.",
      axes: ["Transfer cost avoided", "Query latency", "Region-outage resilience", "Operational simplicity", "Cross-cloud migration flexibility"],
      options: [
        { id: "remoteRead", label: "Compute reads storage in another region", scores: [10, 30, 40, 80, 35], bestFor: "One-off investigations of small datasets", avoidWhen: "Scheduled jobs scan the remote data repeatedly" },
        { id: "colocated", label: "Storage and compute in one region", scores: [95, 95, 40, 90, 10], bestFor: "Most analytics platforms", avoidWhen: "Regulation requires data to stay in several regions" },
        { id: "replicated", label: "Replicate into each compute region", scores: [75, 90, 85, 55, 65], bestFor: "Multi-region teams or disaster-recovery requirements", avoidWhen: "Data changes so often that replication traffic exceeds remote reads" },
        { id: "multiCloud", label: "Storage in one cloud, compute in another", scores: [5, 40, 30, 45, 95], bestFor: "A time-boxed migration between clouds", avoidWhen: "It becomes the steady-state architecture" }
      ],
      presets: [
        { id: "default", label: "Single-region analytics team", recommendedOptionId: "colocated", rationale: "Co-location removes transfer fees and network latency with the least moving parts." },
        { id: "dr", label: "Must survive a full region outage", recommendedOptionId: "replicated", rationale: "Deliberate replication pays transfer once per change and keeps a readable copy in a second region." },
        { id: "migration", label: "Moving the warehouse to another cloud this quarter", recommendedOptionId: "multiCloud", rationale: "Accept cross-cloud transfer temporarily with an end date, and move bulk history once rather than query it remotely." }
      ]
    }
  },
  {
    slug: "connection-pool-exhaustion-elt",
    term: "ELT Connection Pool Exhaustion",
    aka: ["too many connections", "max_connections exhausted", "PgBouncer pooling", "source database overload"],
    domain: "data-engineering",
    short: "Parallel extract workers can exhaust a production database's max_connections; pool, cap and read from replicas instead.",
    definition: "Each ELT worker, sync job or mapped task opens its own database connections, so raising extract parallelism to finish faster can push a transactional Postgres or MySQL past `max_connections` and lock out the application itself. Even below the hard limit, every connection costs server memory, and contention rises steeply as active queries approach the database's real capacity. Safe extraction caps total connections across all workers, routes them through a pooler, reads from a replica or CDC stream rather than the primary, and schedules heavy pulls away from peak traffic.",
    voiceLineage: {
      primaryVoice: "Joe Reis · Warehouse Ops & Cost",
      voiceId: "joe-reis",
      traditionNote: "Comes from the lifecycle view that source systems belong to someone else, so ingestion must be a polite consumer of their capacity rather than a load test."
    },
    typicalValues: [
      "Postgres `max_connections` defaults to 100; production instances often run 200–500 behind a pooler",
      "Extract connections capped at a small fraction of the source's limit (often 10–20%)",
      "Bulk extracts from a read replica or CDC, not from the primary during business hours"
    ],
    implementationNotes: [
      "Set one connection budget for all extract workers and enforce it with a pooler or an orchestrator pool.",
      "Put PgBouncer or a managed database proxy in front of the source and route extracts through it.",
      "Point bulk extracts at a read replica, or switch to CDC so the primary only serves the application.",
      "Set statement timeouts and an application name on extract connections so DBAs can identify and limit them."
    ],
    antiPatterns: [
      "Mapping 300 tenant syncs in parallel, each opening its own connection to the primary.",
      "Holding connections open and idle between pages of a slow API-driven loop.",
      "Running full-table extracts against the primary at peak traffic.",
      "Answering `too many connections` errors by raising `max_connections` without adding memory or a pooler."
    ],
    triggerPhrases: [
      "too many connections error in postgres",
      "elt job overloads the production database",
      "max_connections reached",
      "extract from a read replica",
      "pgbouncer for etl",
      "app slows down during the data sync"
    ],
    companionTerms: ["concurrency-pools-rate-limits", "change-data-capture", "dynamic-task-mapping"],
    relatedTerms: ["cdc-log-vs-query-polling", "high-watermark-incremental", "backpressure", "oltp-vs-olap"],
    promptRule: "Cap total extract connections well below the source's limit, route them through a pooler, and extract from replicas or CDC.",
    promptAvoid: "one connection per parallel worker against the primary, or raising max_connections to hide overload.",
    demoConfig: {
      archetype: "curve-slider-sim",
      caption: "Extract connections share the source database with the application; latency bends sharply as active queries approach its capacity.",
      xLabel: "Concurrent extract connections",
      yLabel: "Mean query latency on the source (ms)",
      xRange: [0, 120],
      yRange: [0, 3000],
      formulaId: "queue-saturation",
      sliders: [
        { id: "capacity", label: "Source's active-query capacity", min: 10, max: 120, step: 5, defaultValue: 60, unit: "connections" },
        { id: "serviceMs", label: "Query time when idle", min: 20, max: 500, step: 10, defaultValue: 120, unit: "ms" },
        { id: "inputRate", label: "Extract connections opened", min: 0, max: 120, step: 1, defaultValue: 12, unit: "connections" },
        { id: "sloMs", label: "Application latency budget", min: 200, max: 3000, step: 100, defaultValue: 800, unit: "ms" }
      ],
      presets: [
        { label: "12 workers through a pooler", values: { capacity: 60, serviceMs: 120, inputRate: 12, sloMs: 800 } },
        { label: "Pooler cap of 24", values: { capacity: 60, serviceMs: 120, inputRate: 24, sloMs: 800 } },
        { label: "64 mapped tasks, one connection each", values: { capacity: 60, serviceMs: 120, inputRate: 64, sloMs: 800 } },
        { label: "Same 64 tasks on a 2× replica", values: { capacity: 120, serviceMs: 120, inputRate: 64, sloMs: 800 } }
      ],
      readouts: [
        { id: "utilization", label: "Source utilization", unit: "%" },
        { id: "latencyAtRate", label: "Latency at this concurrency", unit: "ms" },
        { id: "maxRateAtSlo", label: "Max connections within budget", unit: "connections" },
        { id: "backlogGrowth", label: "Connections beyond capacity", unit: "connections" }
      ]
    }
  },
  {
    slug: "secret-rotation-workload-identity",
    term: "Workload Identity & Short-Lived Credentials",
    aka: ["workload identity federation", "OIDC role assumption", "short-lived credentials", "keyless authentication"],
    domain: "data-engineering",
    short: "Authenticate pipelines with short-lived, federated workload identities instead of static service-account keys in configs.",
    definition: "Static credentials, such as service-account JSON keys, long-lived access keys or database passwords in pipeline configs, get copied into repositories, CI variables and laptops, are rarely rotated and cannot be scoped to a single run. Workload identity federation lets a pipeline exchange a token from its own runtime, such as a Kubernetes service account, a CI job's OIDC token or a cloud instance role, for temporary cloud credentials tied to one role. Credentials then expire on their own, nothing secret lives in code, and access can be audited per workload.",
    voiceLineage: {
      primaryVoice: "Joe Reis · Warehouse Ops & Cost",
      voiceId: "joe-reis",
      traditionNote: "Part of the lifecycle's security undercurrent, which treats credentials as infrastructure with owners, scope and expiry rather than strings pasted into config files."
    },
    typicalValues: [
      "Temporary credentials lasting 15 minutes to 1 hour (typical default session durations)",
      "One role per pipeline or workload, with least-privilege grants",
      "Zero long-lived keys in repositories, CI variables or orchestrator connections; remaining secrets in a vault with rotation"
    ],
    implementationNotes: [
      "Configure OIDC federation between the CI or orchestrator runtime and the cloud provider, mapping each workload to one role.",
      "Scope each role to the specific buckets, datasets and actions that pipeline needs.",
      "Replace static keys in orchestrator connections with role assumption, then delete the old keys.",
      "Keep unavoidable third-party tokens in a vault with automated rotation, referenced by path.",
      "Run secret scanning in CI to block committed keys."
    ],
    antiPatterns: [
      "Committing a service-account JSON key to the repo so the nightly job can run.",
      "One shared admin service account used by every pipeline and engineer.",
      "Never rotating a database password embedded in an orchestrator connection.",
      "Raising maximum session duration to 12 hours to avoid re-authenticating."
    ],
    triggerPhrases: [
      "service account key in config",
      "rotate pipeline credentials",
      "oidc from ci to the cloud",
      "workload identity federation",
      "remove hardcoded secrets",
      "least privilege for etl"
    ],
    companionTerms: ["least-privilege-data-access", "audit-trail-access-logging", "rbac-vs-abac"],
    relatedTerms: ["ai-data-access-governance", "de-undercurrents", "pii-classification-tagging", "data-engineering-lifecycle"],
    promptRule: "Authenticate pipelines through federated workload identity with short-lived, least-privilege role credentials and vault-referenced secrets.",
    promptAvoid: "static keys or passwords in repositories, configs or shared admin accounts.",
    demoConfig: {
      archetype: "schema-contract-validator",
      caption: "The credential contract every pipeline config must meet; each mutation is a change proposed in a pull request.",
      baselineSchema: [
        { field: "auth_method", type: "ENUM(oidc_federation, instance_role)", required: true, constraint: "no static keys" },
        { field: "role_id", type: "STRING", required: true, constraint: "one role per pipeline" },
        { field: "session_ttl", type: "DURATION", required: true, constraint: "<= 1 h" },
        { field: "scopes", type: "ARRAY<STRING>", required: true, constraint: "least privilege, no admin roles" },
        { field: "secret_ref", type: "STRING", required: false, constraint: "vault path only, never an inline value" }
      ],
      mutations: [
        {
          id: "staticKey",
          label: "Service-account JSON key added to the repo",
          diffSummary: "auth_method: oidc_federation → static_key; key committed in config/prod.json",
          severity: "breaking",
          failingChecks: ["auth_method in allowed set", "secret scan: private key detected"],
          downstreamImpact: "Anyone with repo access can act as the pipeline indefinitely, and rotation means hunting down every copy."
        },
        {
          id: "adminScope",
          label: "Role granted storage admin for convenience",
          diffSummary: "scopes: + storage.admin",
          severity: "breaking",
          failingChecks: ["no admin roles in scopes"],
          downstreamImpact: "A compromised pipeline could delete or exfiltrate every bucket instead of reading its own prefix."
        },
        {
          id: "longTtl",
          label: "Session TTL raised to 12 hours",
          diffSummary: "session_ttl: 1 h → 12 h",
          severity: "warning",
          failingChecks: ["session_ttl <= 1 h"],
          downstreamImpact: "A leaked token stays usable for half a day instead of expiring within the hour."
        },
        {
          id: "vaultRef",
          label: "Database password moved to a vault reference",
          diffSummary: "secret_ref: inline value → vault:kv/elt/postgres",
          severity: "compatible",
          failingChecks: [],
          downstreamImpact: "Rotation happens in the vault with no config change or redeploy."
        }
      ]
    }
  }
];
