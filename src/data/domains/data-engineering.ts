import type { LexiconTerm } from '../types';

/** Data Engineering (32 of 32 — v1 terms migrated in Batch 1; Core Data Stack completed in Batch 2). */
export const DATA_ENGINEERING_TERMS: LexiconTerm[] = [
  {
    slug: "idempotency",
    term: "Idempotency",
    aka: [
      "idempotent pipeline",
      "safe retries",
      "rerunnable job",
      "exactly-once effect"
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
    relatedTerms: [
      "backfill",
      "incremental-materialization",
      "change-data-capture",
      "late-arriving-data"
    ],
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
      "replay"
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
      "Plan the downstream cascade: every dependent model must be rebuilt for the same range."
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
    relatedTerms: [
      "idempotency",
      "incremental-materialization",
      "partition-pruning",
      "freshness-sla"
    ],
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
      "binlog replication",
      "Debezium"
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
    relatedTerms: [
      "idempotency",
      "late-arriving-data",
      "data-contract",
      "scd-type-2"
    ],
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
    relatedTerms: [
      "data-contract",
      "late-arriving-data",
      "deterministic-guardrails",
      "backfill"
    ],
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
    relatedTerms: [
      "incremental-materialization",
      "backfill",
      "late-arriving-data",
      "idempotency"
    ],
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
    relatedTerms: [
      "incremental-materialization",
      "idempotency",
      "change-data-capture",
      "freshness-sla"
    ],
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
      primaryVoice: "Joe Reis / Martin Kleppmann",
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
    aka: ["small files problem", "file compaction", "OPTIMIZE", "rewrite_data_files", "bin-packing"],
    domain: "data-engineering",
    short: "Rewriting many tiny lake files into fewer large ones so queries stop paying per-file open and planning overhead.",
    definition: "Streaming and frequent incremental writes leave lakehouse tables with thousands of tiny data files per partition, and every query pays metadata, planning and file-open overhead for each one. Compaction rewrites those files into fewer files near a target size without changing the rows, committing the result as a new table snapshot. It must be scheduled to cover the partitions people actually query, usually the most recent ones, and followed by snapshot expiry so storage is reclaimed.",
    voiceLineage: {
      primaryVoice: "Joe Reis · Lakehouse Storage",
      voiceId: "joe-reis",
      traditionNote: "Part of the lakehouse storage practice in the lifecycle model, which treats physical file layout as an ongoing maintenance duty rather than a one-time load decision."
    },
    typicalValues: [
      "Target data files commonly in the 128 MB–1 GB range; Iceberg's default `write.target-file-size-bytes` is 512 MB",
      "Run compaction on recently written partitions at least daily for streaming-ingested tables",
      "Expire old snapshots after compaction (Iceberg `expire_snapshots`, Delta `VACUUM`) within your time-travel retention policy"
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
      "Over-partitioning by a high-cardinality column, creating thousands of tiny partitions that compaction cannot fix."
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
    definition: "An orchestrator models a pipeline as a directed acyclic graph in which each task runs only after its declared upstream tasks succeed. The graph, not wall-clock timing, carries correctness: a mart scheduled for 06:00 because ingestion usually finishes by 05:45 silently reads partial data on the day ingestion runs late. Good DAGs declare every real dependency, parameterize tasks by logical date, and define what downstream tasks do on failure, retry and skip.",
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
      "Set `trigger_rule` deliberately: `all_success` for publish steps, `all_done` only for cleanup or alerting tasks.",
      "Cap concurrency with pools or `max_active_runs` so a backfill cannot starve the daily run.",
      "Alert on the completion deadline of the final serving task, not only on individual task failures."
    ],
    antiPatterns: [
      "Staggered cron schedules (ingest at 05:00, transform at 06:00) that assume upstream finishes in time instead of declaring the dependency.",
      "One giant task that runs every SQL file in sequence, so any failure forces a full rerun and hides which step broke.",
      "Using `all_done` or `none_failed` on a publish task, which refreshes dashboards after an upstream failure.",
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
      caption: "Payments ingestion runs late or fails: with staggered crons fct_revenue publishes partial revenue, with declared edges it waits or skips and the dashboard stays correct.",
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
    short: "One atomic statement that updates matching keys and inserts new ones, so reloads never duplicate or lose rows.",
    definition: "MERGE compares a source batch to a target on a key and, in one transaction, updates rows that match, inserts rows that do not, and optionally deletes rows flagged as removed. Its correctness depends on the source having exactly one row per merge key and on a rule for which version wins; duplicate source keys either raise a multiple-match error on update or get inserted twice. Done right, MERGE makes incremental loads idempotent, whereas a bare INSERT, or a separate UPDATE then INSERT, duplicates rows or exposes half-applied batches.",
    voiceLineage: {
      primaryVoice: "Joe Reis · Ingestion & Storage",
      voiceId: "joe-reis",
      traditionNote: "Belongs to the ingestion and storage stages of the lifecycle, where loads must converge to one row per key however often a batch is replayed, making keyed atomic writes the default over appends."
    },
    typicalValues: [
      "Deduplicate the source to one row per key (latest by `updated_at` or sequence) before every MERGE",
      "Guard updates with `s.updated_at > t.updated_at` (or a version number) so replayed older records never win",
      "Snowflake and BigQuery both reject a MERGE where one target row matches several source rows on update; treat that as a data bug, not a setting to disable"
    ],
    implementationNotes: [
      "Dedupe the batch: `QUALIFY ROW_NUMBER() OVER (PARTITION BY order_id ORDER BY updated_at DESC) = 1`.",
      "Write one statement: `MERGE INTO tgt USING src ON tgt.order_id = src.order_id WHEN MATCHED AND src.updated_at > tgt.updated_at THEN UPDATE ... WHEN NOT MATCHED THEN INSERT ...`.",
      "Handle CDC deletes explicitly with `WHEN MATCHED AND src.op = 'D' THEN DELETE`.",
      "Add a target partition predicate to the `ON` clause only when late updates can never touch older partitions.",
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
    promptRule: "Load incrementally with one atomic MERGE on a deduplicated source, guarded by a version or timestamp comparison.",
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
    definition: "Warehouses and open table formats keep the files behind earlier table versions for a retention window, so you can query a table as of a timestamp or snapshot id, diff two versions, or restore after a bad write. That turns many incidents from a full reload into a quick metadata rollback, and it makes reads reproducible by pinning a model or training set to a snapshot. It is not a backup: the window is bounded, retention cleanup permanently removes older versions, and rebuilding a table under the same name cuts off its history.",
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
      "Rebuilding tables with `CREATE OR REPLACE` on every run, so point-in-time queries on the live table cannot reach earlier versions."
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
      primaryVoice: "Martin Kleppmann / Joe Reis",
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
  }
];
