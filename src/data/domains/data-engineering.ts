import type { LexiconTerm } from '../types';

/** Data Engineering (6 of 32 — Batch 1 migrates the v1 terms; new terms land in later batches). */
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
    term: "Change Data Capture — CDC",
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
  }
];
