import type { LexiconTerm } from '../types';

/** Systems Design, Distributed Infra & Reliability terms. Order must match this domain's rows in src/data/catalog.ts (tests/data.test.ts). */
export const SYSTEMS_DESIGN_INFRA_TERMS: LexiconTerm[] = [
  {
    slug: "service-slo-error-budget",
    term: "SLIs, SLOs & Error Budgets",
    aka: ["service level objective", "service level indicator", "error budget policy", "burn-rate alerting", "nines of availability"],
    domain: "systems-design-infra",
    short: "Measure user-visible success as an SLI, set an SLO below 100%, and spend the gap as a budget for releases and risk.",
    definition: "A service level indicator (SLI) is a ratio of good events to valid events measured as close to the user as possible, such as the share of HTTP requests that return a non-5xx response within 300 ms at the load balancer. A service level objective (SLO) sets a target for that ratio over a rolling window, for example 99.9% over 28 days, and the error budget is the remaining 0.1%: about 40 minutes of full outage, or 1 failed request in every 1,000. Teams alert on burn rate, the speed at which the budget is being consumed, rather than on raw error spikes, and an agreed policy slows or freezes risky releases when the budget is spent. The target sits deliberately below 100% because users stop noticing improvements past a point, while every extra nine multiplies cost and slows delivery.",
    voiceLineage: {
      primaryVoice: "Google SRE · Service Level Objectives",
      voiceId: "hightower-google-sre",
      traditionNote: "Follows the site reliability practice of treating unreliability as a budget to spend deliberately on change, with product and operations agreeing on the target before an incident forces the question."
    },
    typicalValues: [
      "99.9% (about 40 minutes per 28 days) for most user-facing APIs; 99.99% only where every dependency underneath can support it.",
      "Fast-burn page at a 14.4× burn rate sustained for 1 hour (2% of a 30-day budget); slow-burn ticket at 6× over 6 hours (5%).",
      "Latency SLIs written as a threshold share, such as 99% of requests under 300 ms, never as an average."
    ],
    implementationNotes: [
      "Measure the SLI at the edge closest to users (load balancer logs or client telemetry), not from server-side success counters that miss requests the server never saw.",
      "Define valid events explicitly: exclude health checks and client-cancelled requests, but count 429s caused by your own mis-sized limits.",
      "Alert with multiwindow, multi-burn-rate rules that pair a long window with a short one, so pages fire fast on real burns and clear quickly after recovery.",
      "Write the error budget policy before you need it: who may approve a release when the budget is exhausted, and which reliability work takes priority.",
      "Keep internal SLOs tighter than any external SLA so the team reacts before contractual commitments are at risk."
    ],
    antiPatterns: [
      "Targeting 100%, which leaves no room for deploys and turns every blip into an emergency.",
      "Paging on CPU, memory or raw error counts instead of SLI burn, so pages fire without user impact and slow degradation goes unnoticed.",
      "Promising a target the dependency chain cannot meet: a service that calls five 99.9% dependencies in series cannot offer 99.99%.",
      "Publishing SLOs nobody acts on, so the budget is blown month after month with no change to release pace."
    ],
    triggerPhrases: [
      "how many nines should we target",
      "set up slo alerts",
      "error budget policy",
      "alert fatigue from paging on cpu",
      "burn rate alert",
      "what availability target should this api have",
      "we keep promising 99.99"
    ],
    companionTerms: ["structured-observability-unknown-unknowns", "canary-blue-green-rollout"],
    relatedTerms: ["dataset-sla-vs-slo-error-budget", "tail-latency-hedged-requests", "chaos-engineering-blast-radius", "data-incident-severity-runbook", "load-shedding-admission-control"],
    promptRule: "Define SLIs as good/valid event ratios measured near the user, set an SLO below 100% over a rolling window, and alert on multiwindow error-budget burn rate.",
    promptAvoid: "100% targets, cause-based CPU/memory paging and SLOs with no budget policy behind them.",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "Budget math for five availability targets. The same 20-minute full outage is a rounding error at 99% and blows the budget at 99.99%; a shorter window makes each incident weigh more.",
      rowLabels: ["99%", "99.5%", "99.9%", "99.95%", "99.99%"],
      colLabels: ["Error budget (full-outage minutes)", "One 20-min outage uses", "Release policy afterwards"],
      colorScale: "status",
      modes: [
        {
          id: "window-30d",
          label: "30-day rolling window",
          cells: [
            [
              { value: 432, display: "432 min (7.2 h)", detail: "1% of 43,200 minutes." },
              { value: 4.6, display: "4.6%", detail: "Barely registers against the budget." },
              { value: 1, display: "Keep shipping", detail: "Plenty of budget left for normal release risk." }
            ],
            [
              { value: 216, display: "216 min (3.6 h)", detail: "0.5% of 43,200 minutes." },
              { value: 9.3, display: "9.3%", detail: "Noticeable but well within budget." },
              { value: 1, display: "Keep shipping", detail: "Review the incident; no release change needed." }
            ],
            [
              { value: 43.2, display: "43.2 min", detail: "0.1% of 43,200 minutes, the common target for user-facing APIs." },
              { value: 46.3, display: "46.3%", detail: "Almost half the month's budget in one incident.", state: "warn" },
              { value: 0.5, display: "Ship with extra review", detail: "Policy typically asks for smaller, better-tested changes until the window rolls forward.", state: "warn" }
            ],
            [
              { value: 21.6, display: "21.6 min", detail: "0.05% of 43,200 minutes." },
              { value: 92.6, display: "92.6%", detail: "One incident nearly exhausts the budget.", state: "warn" },
              { value: 0, display: "Freeze risky releases", detail: "Remaining budget cannot absorb another bad deploy.", state: "warn" }
            ],
            [
              { value: 4.32, display: "4.3 min", detail: "0.01% of 43,200 minutes; roughly one failed health-check cycle." },
              { value: 463, display: "463% (blown)", detail: "The outage spent more than four months of budget.", state: "warn" },
              { value: 0, display: "Freeze and fix", detail: "Reliability work takes priority over features until the target is credible.", state: "warn" }
            ]
          ],
          summaryReadout: { label: "Targets that survive one 20-min outage", value: "4 of 5" }
        },
        {
          id: "window-7d",
          label: "7-day rolling window",
          cells: [
            [
              { value: 100.8, display: "100.8 min", detail: "1% of 10,080 minutes." },
              { value: 19.8, display: "19.8%", detail: "A fifth of the week's budget." },
              { value: 1, display: "Keep shipping", detail: "Budget remains for normal release risk." }
            ],
            [
              { value: 50.4, display: "50.4 min", detail: "0.5% of 10,080 minutes." },
              { value: 39.7, display: "39.7%", detail: "Large but survivable." },
              { value: 0.5, display: "Ship with extra review", detail: "Another incident this week would exhaust it.", state: "warn" }
            ],
            [
              { value: 10.08, display: "10.1 min", detail: "0.1% of 10,080 minutes." },
              { value: 198, display: "198% (blown)", detail: "A 7-day window cannot absorb a 20-minute outage at three nines.", state: "warn" },
              { value: 0, display: "Freeze risky releases", detail: "Budget negative until the incident ages out of the window.", state: "warn" }
            ],
            [
              { value: 5.04, display: "5.0 min", detail: "0.05% of 10,080 minutes." },
              { value: 397, display: "397% (blown)", detail: "Four weeks of budget in one incident.", state: "warn" },
              { value: 0, display: "Freeze and fix", detail: "Short windows punish every incident hard.", state: "warn" }
            ],
            [
              { value: 1.01, display: "1.0 min", detail: "0.01% of 10,080 minutes." },
              { value: 1984, display: "1,984% (blown)", detail: "Twenty weeks of budget spent.", state: "warn" },
              { value: 0, display: "Freeze and fix", detail: "This target is not credible for a service that has 20-minute outages.", state: "warn" }
            ]
          ],
          summaryReadout: { label: "Targets that survive one 20-min outage", value: "2 of 5" }
        }
      ]
    }
  },
  {
    slug: "high-cardinality-wide-events",
    term: "High-Cardinality Wide Events",
    aka: ["wide structured events", "canonical log lines", "arbitrarily wide events", "high-cardinality telemetry"],
    domain: "systems-design-infra",
    short: "Emit one wide, structured event per request per service, with high-cardinality fields like user, build and tenant.",
    definition: "A wide event is a single structured record emitted once per unit of work, usually per request per service, carrying every piece of context available when that work ends: route, status, duration, user and tenant ids, build sha, feature flags, region, host, query counts and downstream timings. High cardinality means many of those fields have huge numbers of distinct values, which is exactly what lets an engineer slice a latency spike down to one customer on one build behind one flag. Pre-aggregated metrics discard those dimensions at write time to keep time-series counts affordable, so they can confirm that p99 rose but not say for whom. Storing raw events in a columnar store and aggregating at query time keeps every dimension available for questions nobody planned.",
    voiceLineage: {
      primaryVoice: "Charity Majors · Wide Events",
      voiceId: "charity-majors",
      traditionNote: "Reflects the observability school that treats the raw, context-rich event as the source of truth and every metric or dashboard as a lossy view computed from it."
    },
    typicalValues: [
      "Hundreds of fields per event are normal; millions of distinct values in a field (user ids, trace ids) are expected, not a problem.",
      "One event per request per service hop, emitted at the end of the request with its final duration and status.",
      "Dynamic sampling that keeps every error and slow request, samples fast successes at 1-in-N, and stores N on each event for correct totals."
    ],
    implementationNotes: [
      "Create the event at request start, enrich it as the handler runs (user, tenant, flags, cache hits, query count), and emit it once in a finally block.",
      "Put deploy context on every event: build sha, deploy id, region, instance and feature-flag variants, so a regression can be tied to a change.",
      "Send events to a columnar backend that aggregates at query time; do not turn each field into a metric label.",
      "Sample dynamically by outcome and record the sample rate, so rare failures are always kept and counts can be re-weighted."
    ],
    antiPatterns: [
      "Adding user_id or request_id as a Prometheus label, which explodes the series count and the bill; that context belongs on events, not metric tags.",
      "Scattering dozens of unstructured log lines per request, so reconstructing one request takes grep and guesswork.",
      "Stripping fields at ingest to save cost, then lacking the one dimension that explains the next incident.",
      "Uniform random sampling that discards the rare errors you most need to see."
    ],
    triggerPhrases: [
      "p99 went up but we can't tell for which customers",
      "cardinality explosion in prometheus",
      "add user id to metrics",
      "too many log lines per request",
      "canonical log line",
      "slice latency by build and tenant",
      "structured logging per request"
    ],
    companionTerms: ["structured-observability-unknown-unknowns", "distributed-tracing-context-propagation"],
    relatedTerms: ["trace-observability-spans", "data-observability-five-pillars", "feature-flag-exposure-logging", "multi-tenant-noisy-neighbor-isolation", "service-slo-error-budget"],
    promptRule: "Emit one structured wide event per request per service with high-cardinality context (user, tenant, build, flags) and aggregate at query time.",
    promptAvoid: "high-cardinality metric labels, multi-line unstructured request logs and dropping dimensions at ingest.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "Checkout latency spiked after a deploy. The pre-aggregated metric confirms it; only raw wide events can be sliced until the cause is one tenant on one build.",
      leftTable: {
        name: "checkout_events (sample, last 15 min)",
        columns: ["tenant", "build", "region", "duration_ms", "status"],
        rows: [
          ["tenant-11", "a41f", "us-east", 180, 200],
          ["tenant-42", "b7c2", "us-east", 2400, 200],
          ["tenant-07", "a41f", "eu-west", 210, 200],
          ["tenant-42", "b7c2", "eu-west", 2650, 504],
          ["tenant-93", "a41f", "us-east", 165, 200],
          ["tenant-42", "b7c2", "us-east", 2310, 200],
          ["tenant-58", "b7c2", "us-east", 240, 200],
          ["tenant-11", "a41f", "eu-west", 190, 200]
        ]
      },
      modes: [
        {
          id: "metric",
          label: "Pre-aggregated latency metric",
          sqlSnippet: "-- only endpoint survives aggregation at write time\nSELECT endpoint, p99_ms\nFROM checkout_latency_1m\nWHERE ts > now() - interval '15 minutes';",
          outputColumns: ["endpoint", "p99_ms"],
          outputRows: [["/checkout", 2620]],
          status: "warn",
          metricReadout: { label: "What you learn", value: "p99 is high; for whom is unknown" }
        },
        {
          id: "by-build",
          label: "Group raw events by build",
          sqlSnippet: "SELECT build, count(*) AS n, round(avg(duration_ms)) AS avg_ms\nFROM checkout_events\nGROUP BY build\nORDER BY avg_ms DESC;",
          outputColumns: ["build", "n", "avg_ms"],
          outputRows: [
            ["b7c2", 4, 1900],
            ["a41f", 4, 186]
          ],
          status: "warn",
          metricReadout: { label: "Suspect", value: "build b7c2, yet one b7c2 tenant is fast" },
          highlightRows: [0]
        },
        {
          id: "by-tenant-build",
          label: "Group by tenant and build",
          sqlSnippet: "SELECT tenant, build, count(*) AS n, round(avg(duration_ms)) AS avg_ms\nFROM checkout_events\nGROUP BY tenant, build\nORDER BY avg_ms DESC;",
          outputColumns: ["tenant", "build", "n", "avg_ms"],
          outputRows: [
            ["tenant-42", "b7c2", 3, 2453],
            ["tenant-58", "b7c2", 1, 240],
            ["tenant-07", "a41f", 1, 210],
            ["tenant-11", "a41f", 2, 185],
            ["tenant-93", "a41f", 1, 165]
          ],
          status: "ok",
          metricReadout: { label: "Cause narrowed to", value: "tenant-42 on build b7c2 (3 of 3 slow)" },
          highlightRows: [0]
        }
      ]
    }
  },
  {
    slug: "service-circuit-breaker-bulkhead",
    term: "Circuit Breakers & Bulkhead Isolation",
    aka: ["service circuit breaker", "service bulkheads", "fail-fast dependency isolation", "per-dependency concurrency pools"],
    domain: "systems-design-infra",
    short: "Fail fast when a dependency is sick, and cap each dependency's share of threads so one slow call can't sink the service.",
    definition: "A circuit breaker wraps calls to a remote dependency and tracks recent failures and timeouts; when the failure rate crosses a threshold it opens and rejects calls immediately for a cool-down period, then lets a few trial requests through in a half-open state before closing again. Bulkheads partition resources such as worker threads, connection pools or concurrency permits per dependency, so a dependency that hangs can exhaust only its own compartment instead of every request thread in the process. Together they turn a slow downstream service, the most dangerous failure mode because callers queue behind it, into a fast, bounded, degraded response with a fallback. Without them, one stalled call path cascades upward until the whole service and its own callers time out.",
    voiceLineage: {
      primaryVoice: "Google SRE · Cascading Failures",
      voiceId: "hightower-google-sre",
      traditionNote: "Follows the reliability practice of designing for partial failure, where every dependency is assumed to go slow eventually and the caller limits how much of itself that slowness can consume."
    },
    typicalValues: [
      "Open at about 50% failures or timeouts over a rolling 10–30 s window, with a minimum of around 20 calls so a few errors at low traffic do not trip it.",
      "Open-state cool-down of 5–60 s, then a handful of half-open probe calls.",
      "Bulkhead size per dependency from Little's law: concurrent calls ≈ peak call rate × p99 latency, plus headroom."
    ],
    implementationNotes: [
      "Put a timeout on every remote call first; a breaker cannot count a call that never returns.",
      "Give each downstream dependency its own semaphore or pool, so recommendations can block at most its own permits, never checkout's.",
      "Define the fallback per call site: cached value, default, omitted page section or a clear error, so the breaker degrades the response instead of just throwing.",
      "Emit breaker state changes as events and alert on breakers stuck open, which can hide a dependency outage behind fallbacks."
    ],
    antiPatterns: [
      "One shared thread pool or HTTP client for every dependency, so a single slow service consumes all workers.",
      "A breaker that counts errors but not timeouts, so a hanging dependency never trips it.",
      "Retrying inside the breaker without a budget, hammering the dependency the breaker was meant to protect.",
      "Fallbacks that call another fragile dependency, moving the cascade instead of stopping it."
    ],
    triggerPhrases: [
      "one slow service took down the whole app",
      "thread pool exhausted waiting on a dependency",
      "cascading failure",
      "fail fast when downstream is down",
      "add a circuit breaker",
      "requests pile up behind a slow api"
    ],
    companionTerms: ["tail-latency-hedged-requests", "distributed-backpressure-flow-control"],
    relatedTerms: ["circuit-breaker-data-pipeline", "provider-fallback-circuit-breaker", "exponential-backoff-jitter", "load-shedding-admission-control", "cascade-failure-bulkhead"],
    promptRule: "Wrap every remote dependency in a timeout, a circuit breaker with a defined fallback, and a dedicated capped concurrency pool.",
    promptAvoid: "shared pools across dependencies, breakers that ignore timeouts and unbudgeted retries.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "Checkout calls payments and recommendations. When recommendations starts taking 8 s, a shared pool turns a cosmetic dependency into a checkout outage.",
      nodes: [
        { id: "gateway", label: "API gateway", layer: "Edge" },
        { id: "checkout", label: "checkout service", layer: "Service", defaultLatencyMs: 60 },
        { id: "recsSlots", label: "recommendations call slots", layer: "Bulkhead" },
        { id: "paySlots", label: "payments call slots", layer: "Bulkhead" },
        { id: "recs", label: "recommendations API (8 s)", layer: "Dependency", defaultLatencyMs: 8000 },
        { id: "payments", label: "payments API", layer: "Dependency", defaultLatencyMs: 150 }
      ],
      edges: [
        { from: "gateway", to: "checkout" },
        { from: "checkout", to: "recsSlots" },
        { from: "checkout", to: "paySlots" },
        { from: "recsSlots", to: "recs" },
        { from: "paySlots", to: "payments" }
      ],
      scenarios: [
        {
          id: "shared-pool",
          label: "One shared pool, no breaker",
          nodeStates: { gateway: "failed", checkout: "failed", recsSlots: "failed", paySlots: "failed", recs: "degraded", payments: "healthy" },
          summaryMetric: { label: "Checkout success rate", value: "12% (all 200 threads parked on recommendations)" },
          explanation: "Every request thread eventually blocks on the 8 s recommendations call, so payments calls cannot even be issued and the gateway times out."
        },
        {
          id: "bulkheads",
          label: "Bulkheads, no breaker",
          nodeStates: { gateway: "healthy", checkout: "degraded", recsSlots: "failed", paySlots: "healthy", recs: "degraded", payments: "healthy" },
          summaryMetric: { label: "Checkout success rate", value: "98%, p99 latency 2.1 s" },
          explanation: "The 20 recommendations slots fill and stay full, so only those requests wait on the 2 s timeout; payments keeps its own slots and orders still go through."
        },
        {
          id: "breaker-open",
          label: "Bulkheads plus open breaker",
          nodeStates: { gateway: "healthy", checkout: "healthy", recsSlots: "skipped", paySlots: "healthy", recs: "skipped", payments: "healthy" },
          summaryMetric: { label: "Checkout success rate", value: "99.9%, p99 180 ms (recs section hidden)" },
          explanation: "Past 50% failures the breaker opens, recommendations calls are rejected in microseconds, the page renders without them, and half-open probes detect recovery."
        }
      ]
    }
  },
  {
    slug: "distributed-backpressure-flow-control",
    term: "Distributed Backpressure & Queue Bounding",
    aka: ["bounded queues", "credit-based flow control", "pull-based consumption", "upstream load propagation"],
    domain: "systems-design-infra",
    short: "Bound every queue and push overload signals upstream, so a slow consumer slows producers instead of filling memory.",
    definition: "Backpressure is how a slow stage tells faster upstream stages to slow down: by blocking writes into a bounded buffer, by granting explicit credits that producers spend, or by letting consumers pull work at their own pace. In a distributed system every hop between services, brokers and workers has a buffer, and any unbounded one converts a sustained rate mismatch into growing latency and eventual memory exhaustion, often far from the real bottleneck. Bounding queues forces a decision at each edge: block the producer, shed or sample the excess, or spill to durable storage with a known lag budget. The right choice depends on whether the data can be dropped, can be delayed, or must arrive complete.",
    voiceLineage: {
      primaryVoice: "Martin Kleppmann · Flow Control",
      voiceId: "martin-kleppmann",
      traditionNote: "Draws on the stream-processing view that every buffer between producer and consumer is a policy decision, and an unbounded one merely postpones that decision until memory runs out."
    },
    typicalValues: [
      "Queue bound sized from the latency budget: max depth ≈ consumer throughput × acceptable queueing delay (2,000 msg/s × 5 s = 10,000).",
      "Credit windows of tens to thousands of messages per consumer, as in HTTP/2 and gRPC flow-control windows or Reactive Streams request(n).",
      "Alert on consumer lag age in seconds behind, not raw message counts."
    ],
    implementationNotes: [
      "Give every in-process channel, worker pool and client buffer an explicit maximum, and treat an unbounded queue in review like a missing timeout.",
      "Propagate pressure across hops: return 429 or 503 with Retry-After, pause partition fetches, or stop granting credits instead of buffering more.",
      "Choose the overflow policy per stream: block for payments, drop or sample for telemetry, spill to a durable log for clickstream that must be complete but can lag.",
      "Stamp messages with an enqueue time so queueing delay is measured per hop and you can see where the backlog actually forms."
    ],
    antiPatterns: [
      "Unbounded in-memory queues that hide a throughput mismatch until the process is OOM-killed and the buffered work is lost.",
      "Raising buffer sizes or scaling producers in response to lag, which delays the failure and makes it larger.",
      "Acknowledging messages on receipt and processing them asynchronously, which disables the broker's own flow control.",
      "Retrying rejected work immediately, turning a backpressure signal into a retry storm."
    ],
    triggerPhrases: [
      "consumer can't keep up with producer",
      "queue keeps growing until oom",
      "unbounded channel",
      "kafka consumer lag keeps rising",
      "slow down the producer",
      "memory blows up under load",
      "buffer overflow between services"
    ],
    companionTerms: ["service-circuit-breaker-bulkhead", "multi-tenant-noisy-neighbor-isolation"],
    relatedTerms: ["backpressure", "dead-letter-queue", "load-shedding-admission-control", "token-bucket-rate-limiting", "partition-key-ordering-guarantee"],
    promptRule: "Bound every queue and buffer, propagate overload upstream with blocking, credits or 429 with Retry-After, and choose drop, block or spill per stream explicitly.",
    promptAvoid: "unbounded in-memory queues, ack-on-receive processing and growing buffers in response to lag.",
    demoConfig: {
      archetype: "architecture-tradeoff-dial",
      caption: "A producer emits 5,000 events/s into a consumer that sustains 3,000. Five ways to handle the 2,000/s mismatch, scored for different kinds of stream.",
      axes: ["No data loss", "Producer stays fast", "Memory safety", "Freshness under overload", "Operational simplicity"],
      options: [
        { id: "unbounded", label: "Unbounded in-memory buffer", scores: [20, 95, 5, 15, 90], bestFor: "Short-lived scripts whose finite input fits in memory.", avoidWhen: "Any long-running service; a sustained mismatch ends in an OOM kill that loses everything buffered." },
        { id: "block", label: "Bounded queue, block the producer", scores: [95, 25, 95, 50, 75], bestFor: "Payments, orders and other records that must not be dropped and whose producers can wait.", avoidWhen: "The producer is a user-facing request path that cannot afford to stall." },
        { id: "drop", label: "Bounded queue, drop or sample excess", scores: [25, 95, 95, 90, 80], bestFor: "Metrics, traces and telemetry, where a fresh representative sample beats a stale complete set.", avoidWhen: "Each record has business meaning, such as an order or ledger entry." },
        { id: "credits", label: "Credit-based pull (consumer grants credits)", scores: [95, 60, 95, 60, 45], bestFor: "Service-to-service streams where consumers know their capacity, such as gRPC streams or reactive pipelines.", avoidWhen: "Many heterogeneous producers that cannot share one credit protocol." },
        { id: "spill", label: "Spill to a durable log, alert on lag", scores: [95, 85, 90, 30, 55], bestFor: "Clickstream and CDC that must be complete but can tolerate minutes of lag.", avoidWhen: "Consumers need sub-second freshness during spikes." }
      ],
      presets: [
        { id: "payments", label: "Payment events", recommendedOptionId: "block", rationale: "Every event is money; producers can wait a few hundred milliseconds, and nothing may be dropped." },
        { id: "telemetry", label: "Service telemetry", recommendedOptionId: "drop", rationale: "During overload a sampled, current view is more useful than a complete view that arrives an hour late." },
        { id: "clickstream", label: "Product clickstream", recommendedOptionId: "spill", rationale: "Analytics needs every event eventually but tolerates lag, so a durable log absorbs the spike without blocking the app." }
      ]
    }
  },
  {
    slug: "raft-consensus-leader-election",
    term: "Consensus, Raft & Leader Election",
    aka: ["Raft consensus", "quorum replication", "leader election", "split-brain prevention"],
    domain: "systems-design-infra",
    short: "A majority quorum agrees on one leader per term and one ordered log, so a minority failure never causes split brain.",
    definition: "Consensus lets a group of nodes agree on a single sequence of values even when some crash or are cut off, and Raft implements it by electing one leader per numbered term that appends entries to a replicated log and commits each entry once a majority has stored it. A node that stops hearing heartbeats starts an election after a randomized timeout and wins only with a majority of votes, which guarantees at most one leader per term and that any new leader already holds every committed entry. Because both elections and commits need a majority, a cluster of 2f + 1 nodes tolerates f failures, and a partitioned minority, including a deposed old leader, can neither elect a leader nor commit writes. Systems such as etcd and Consul use this to hold locks, configuration and metadata that must never diverge.",
    voiceLineage: {
      primaryVoice: "Martin Kleppmann · Consensus",
      voiceId: "martin-kleppmann",
      traditionNote: "Reflects the distributed-data view that leader election, locks and uniqueness constraints are all consensus problems in disguise, and that safety must hold even when clocks and networks misbehave."
    },
    typicalValues: [
      "3 or 5 voting members; 5 tolerates 2 failures, while 7 or more adds commit latency for little benefit.",
      "Heartbeats around every 100 ms with randomized election timeouts near 1 s (etcd defaults are 100 ms and 1,000 ms).",
      "Commit latency of one round trip from the leader to the slowest member of the fastest majority."
    ],
    implementationNotes: [
      "Use an existing system (etcd, Consul, ZooKeeper or a mature Raft library) for leader election and locks rather than writing consensus yourself.",
      "Pass the leader's term or lease revision as a fencing token on every write to shared resources, and have storage reject tokens older than the newest it has seen.",
      "Spread members across failure domains, such as three zones for three or five nodes, so losing one zone leaves a majority.",
      "Keep the consensus group small and use it for metadata; replicate bulk data separately under the elected leader's direction."
    ],
    antiPatterns: [
      "Even-sized clusters of 2 or 4 nodes, which add a failure point without raising the number of tolerated failures.",
      "Leader election with a TTL lock key and no fencing token, so a paused old leader wakes up and writes after a new one took over.",
      "Placing consensus members in distant regions on a hot write path, paying cross-region round trips on every commit.",
      "Treating a two-node active/passive pair with a heartbeat as safe failover, which split-brains on any network partition."
    ],
    triggerPhrases: [
      "split brain after network partition",
      "two nodes both think they are leader",
      "how many nodes for etcd",
      "distributed lock with redis",
      "leader election",
      "raft quorum",
      "failover wrote to both primaries"
    ],
    companionTerms: ["cap-pacelc-tradeoffs", "replication-lag-read-your-writes"],
    relatedTerms: ["write-ahead-log", "idempotent-producer-fencing", "append-only-event-log", "optimistic-vs-pessimistic-locking"],
    promptRule: "Use an existing consensus system with an odd-sized quorum spread across failure domains, and fence every leader write with its term or lease token.",
    promptAvoid: "hand-rolled leader election, TTL locks without fencing tokens and two-node heartbeat failover.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "A five-node Raft group across three zones. Writes commit on a majority, so the group survives two failures, and a partitioned old leader cannot commit anything.",
      nodes: [
        { id: "client", label: "client write", layer: "Client" },
        { id: "n1", label: "n1 leader (term 7)", layer: "Zone A", defaultLatencyMs: 1 },
        { id: "n2", label: "n2 follower", layer: "Zone B", defaultLatencyMs: 2 },
        { id: "n3", label: "n3 follower", layer: "Zone C", defaultLatencyMs: 2 },
        { id: "n4", label: "n4 follower", layer: "Zone B", defaultLatencyMs: 2 },
        { id: "n5", label: "n5 follower", layer: "Zone C", defaultLatencyMs: 2 },
        { id: "commit", label: "commit index advances", layer: "Replicated log" }
      ],
      edges: [
        { from: "client", to: "n1" },
        { from: "n1", to: "n2" },
        { from: "n1", to: "n3" },
        { from: "n1", to: "n4" },
        { from: "n1", to: "n5" },
        { from: "n2", to: "commit" },
        { from: "n3", to: "commit" },
        { from: "n4", to: "commit" },
        { from: "n5", to: "commit" }
      ],
      scenarios: [
        {
          id: "healthy",
          label: "All five healthy",
          nodeStates: { client: "healthy", n1: "healthy", n2: "healthy", n3: "healthy", n4: "healthy", n5: "healthy", commit: "healthy" },
          summaryMetric: { label: "Write acknowledged after", value: "3 of 5 stored (leader + 2 fastest followers)" },
          explanation: "The leader appends the entry, replicates it, and commits as soon as a majority has it on disk; slower followers catch up without delaying the client."
        },
        {
          id: "two-down",
          label: "Two followers lost",
          nodeStates: { client: "healthy", n1: "healthy", n2: "healthy", n3: "healthy", n4: "failed", n5: "failed", commit: "healthy" },
          summaryMetric: { label: "Writes still commit", value: "yes, 3 of 5 alive is a majority" },
          explanation: "With 2f + 1 = 5 nodes the group tolerates f = 2 failures; commits continue with n1, n2 and n3."
        },
        {
          id: "partition",
          label: "Zone A partitioned from the rest",
          nodeStates: { client: "healthy", n1: "failed", n2: "replaying", n3: "healthy", n4: "healthy", n5: "healthy", commit: "healthy" },
          summaryMetric: { label: "Leaders able to commit", value: "1 (n2, term 8); n1 commits nothing" },
          explanation: "n1 cannot reach a majority, so its writes never commit; the four connected nodes elect n2 for term 8, and when n1 rejoins it sees the higher term and steps down."
        },
        {
          id: "three-down",
          label: "Three nodes lost",
          nodeStates: { client: "failed", n1: "healthy", n2: "healthy", n3: "failed", n4: "failed", n5: "failed", commit: "failed" },
          summaryMetric: { label: "Writes committed", value: "0 (unavailable rather than inconsistent)" },
          explanation: "Two survivors are not a majority, so the group refuses writes instead of risking two divergent histories; it resumes when a third member returns."
        }
      ]
    }
  },
  {
    slug: "replication-lag-read-your-writes",
    term: "Replication Lag & Read-Your-Writes",
    aka: ["read-your-own-writes", "stale replica reads", "monotonic reads", "session consistency guarantees"],
    domain: "systems-design-infra",
    short: "Async replicas trail the leader, so route a user's reads to fresh-enough copies or their own write seems to vanish.",
    definition: "With asynchronous leader-follower replication, followers apply the leader's write-ahead log anywhere from milliseconds to minutes behind, and a read served by a lagging follower returns data as it was before recent writes. The visible bug is that a user saves a change, the next page load hits a replica, and the change appears lost; a second request to a different replica can even show newer data and then older data, breaking monotonic reads. Read-your-writes consistency fixes the first problem by routing a user's reads to the leader for a short window after they write, or to any replica whose applied log position is at least the position returned by that write. Pinning each session to one replica, or carrying the highest position it has seen, fixes the second.",
    voiceLineage: {
      primaryVoice: "Martin Kleppmann · Replication",
      voiceId: "martin-kleppmann",
      traditionNote: "Follows the replication-centric view that eventual consistency is only a promise about the indefinite future, so applications must state which session guarantees they need right now."
    },
    typicalValues: [
      "Normal async lag from single-digit to hundreds of milliseconds, spiking to minutes during bulk loads, long transactions or replica restarts.",
      "Leader-pinning window of a few seconds after a write, or until the replica's replay position passes the write's commit LSN.",
      "Alert when replica lag exceeds the window your read routing assumes, for example 1 s."
    ],
    implementationNotes: [
      "Return the commit position (Postgres LSN, MySQL GTID, a row version) from writes and keep it in the user's session or a cookie.",
      "Route a read to a replica only if its replay position (pg_last_wal_replay_lsn() in Postgres) is at or past the session's position; otherwise use the leader or wait briefly.",
      "Pin a session to one replica, or carry a high-water mark across requests, to guarantee monotonic reads behind a load balancer.",
      "Drop replicas from the read pool automatically when their lag exceeds a threshold instead of serving arbitrarily stale data."
    ],
    antiPatterns: [
      "Splitting reads and writes in an ORM or proxy by statement type alone, so the redirect right after a POST reads a stale replica.",
      "Masking stale reads with a sleep before the redirect, which fails whenever lag exceeds the sleep.",
      "Round-robin reads across replicas with different lag, so a comment appears, disappears and reappears.",
      "Running authorization or balance checks against a replica, letting a revoked permission or spent balance be used again."
    ],
    triggerPhrases: [
      "user saves profile but sees old data after refresh",
      "data disappears after redirect",
      "read replica returns stale data",
      "comment shows up then disappears",
      "replication lag",
      "route reads to replicas safely"
    ],
    companionTerms: ["raft-consensus-leader-election", "cap-pacelc-tradeoffs"],
    relatedTerms: ["read-after-write-consistency", "write-ahead-log", "cqrs-read-write-separation", "change-data-capture", "client-cache-stale-while-revalidate"],
    promptRule: "Return a commit position from every write and route that session's reads to the leader or to a replica whose replay position has caught up.",
    promptAvoid: "statement-type-only read/write splitting, sleep-before-redirect and round-robin reads across lagging replicas.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "Ana renames herself and is redirected to her profile. The read lands on a replica 1.4 s behind; gating on her write's LSN shows her the new name while others tolerate the lag.",
      leftTable: {
        name: "leader: profiles (at LSN 0/3A00F8)",
        columns: ["user_id", "display_name", "row_lsn"],
        rows: [
          ["u_81", "Ana Ruiz", "0/3A00F8"],
          ["u_82", "Bo Chen", "0/39FF10"]
        ]
      },
      rightTable: {
        name: "replica-2: profiles (replayed to 0/39FFE0, 1.4 s behind)",
        columns: ["user_id", "display_name", "row_lsn"],
        rows: [
          ["u_81", "Ana R.", "0/39F7A0"],
          ["u_82", "Bo Chen", "0/39FF10"]
        ]
      },
      modes: [
        {
          id: "any-replica",
          label: "Proxy sends the read to any replica",
          sqlSnippet: "-- routed to replica-2 because it is a SELECT\nSELECT display_name FROM profiles WHERE user_id = 'u_81';",
          outputColumns: ["display_name"],
          outputRows: [["Ana R."]],
          status: "error",
          metricReadout: { label: "Shown to the user who just saved", value: "old name (the write looks lost)" },
          highlightRows: [0]
        },
        {
          id: "lsn-gated",
          label: "Replica only if caught up to the session LSN",
          sqlSnippet: "-- session carries last_write_lsn = 0/3A00F8\nSELECT pg_last_wal_replay_lsn() >= '0/3A00F8'::pg_lsn AS caught_up;  -- false on replica-2\n-- so this read goes to the leader\nSELECT display_name FROM profiles WHERE user_id = 'u_81';",
          outputColumns: ["display_name"],
          outputRows: [["Ana Ruiz"]],
          status: "ok",
          metricReadout: { label: "Reads sent to the leader", value: "only Ana's, until replica-2 catches up" }
        },
        {
          id: "other-user",
          label: "Another user views Ana's profile via replica-2",
          sqlSnippet: "-- no session LSN: any healthy replica is acceptable\nSELECT display_name FROM profiles WHERE user_id = 'u_81';",
          outputColumns: ["display_name"],
          outputRows: [["Ana R."]],
          status: "warn",
          metricReadout: { label: "Staleness seen by others", value: "1.4 s, acceptable under eventual consistency" }
        }
      ]
    }
  },
  {
    slug: "consistent-hashing-ring",
    term: "Consistent Hashing & Virtual Nodes",
    aka: ["consistent hashing", "hash ring", "vnodes", "ring-based partitioning", "consistent hash ring"],
    domain: "systems-design-infra",
    short: "Map keys and nodes onto one hash ring so adding a node moves only about 1/N of keys, with virtual nodes to even out load.",
    definition: "Consistent hashing places both nodes and keys on the same circular hash space and assigns each key to the first node clockwise from it, so adding or removing a node reassigns only the keys on the neighboring arc, about 1/N of the total, instead of the near-total reshuffle caused by hash(key) mod N. With one point per node the arcs are uneven and a new node takes load from a single neighbor, so real systems give each physical node many virtual nodes scattered around the ring, which smooths load and spreads a joining or failing node's share across the whole cluster. Weighting the virtual-node count per machine handles mixed capacity. Caches, sharded key-value stores and load balancers rely on it so that scaling events do not flush most of the cache or move most of the data.",
    voiceLineage: {
      primaryVoice: "Martin Kleppmann · Partitioning",
      voiceId: "martin-kleppmann",
      traditionNote: "Fits the partitioning tradition that judges a scheme by how much data must move when membership changes and how evenly it spreads hot and cold keys."
    },
    typicalValues: [
      "100–256 virtual nodes per physical node keeps per-node load within roughly 5–10% of even.",
      "Adding the Nth node moves about 1/N of keys; mod-N hashing moves about (N−1)/N.",
      "Replicas placed on the next distinct physical nodes (or zones) clockwise, skipping virtual nodes of a machine already chosen."
    ],
    implementationNotes: [
      "Hash keys with a stable, well-mixed function (xxHash, MurmurHash3), never a language's default string hash, which can differ between processes.",
      "Assign virtual nodes in proportion to machine capacity so larger nodes own more of the ring.",
      "When choosing replicas, walk clockwise and skip positions owned by a physical node or zone already selected.",
      "Consider jump consistent hash or rendezvous hashing when nodes are numbered buckets and arbitrary removal is not needed."
    ],
    antiPatterns: [
      "Sharding with hash(key) % N, so adding one cache node invalidates most keys and stampedes the database.",
      "One ring position per node, leaving some nodes with two or three times the keys of others.",
      "Assuming even key distribution fixes hot keys; one very popular key still lands on one node and needs replication or key splitting.",
      "Clients computing the ring from different membership lists, so they disagree about which node owns a key."
    ],
    triggerPhrases: [
      "adding a cache node invalidated everything",
      "hash mod n resharding",
      "uneven load across shards",
      "how to shard a cache",
      "rebalance keys when a node joins",
      "hash ring"
    ],
    companionTerms: ["cache-stampede-singleflight", "multi-tenant-noisy-neighbor-isolation"],
    relatedTerms: ["data-skew-hot-partition", "partition-key-ordering-guarantee", "l7-load-balancing-health-checks", "raft-consensus-leader-election"],
    promptRule: "Partition keys with consistent hashing and many weighted virtual nodes per machine so membership changes move about 1/N of keys.",
    promptAvoid: "hash(key) mod N sharding and single-point-per-node rings.",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "1 million keys on four cache nodes, then a fifth joins. Mod-N reshuffles most keys; a one-point ring moves few but stays lopsided; virtual nodes move about a fifth and stay even.",
      rowLabels: ["Node A", "Node B", "Node C", "Node D", "Node E (new)"],
      colLabels: ["Share of keys, 4 nodes", "Share after E joins", "Keys that changed node"],
      colorScale: "status",
      modes: [
        {
          id: "mod-n",
          label: "hash(key) mod N",
          cells: [
            [
              { value: 25, display: "25%", detail: "Even split by construction." },
              { value: 20, display: "20%", detail: "Even again after the change." },
              { value: 80, display: "80% of its keys", detail: "A key stays put only when key mod 4 equals key mod 5.", state: "warn" }
            ],
            [
              { value: 25, display: "25%", detail: "Even split by construction." },
              { value: 20, display: "20%", detail: "Even again after the change." },
              { value: 80, display: "80% of its keys", detail: "Most cached values are now on the wrong node.", state: "warn" }
            ],
            [
              { value: 25, display: "25%", detail: "Even split by construction." },
              { value: 20, display: "20%", detail: "Even again after the change." },
              { value: 80, display: "80% of its keys", detail: "Most cached values are now on the wrong node.", state: "warn" }
            ],
            [
              { value: 25, display: "25%", detail: "Even split by construction." },
              { value: 20, display: "20%", detail: "Even again after the change." },
              { value: 80, display: "80% of its keys", detail: "Most cached values are now on the wrong node.", state: "warn" }
            ],
            [
              { value: 0, display: "0%", detail: "Not yet in the cluster." },
              { value: 20, display: "20%", detail: "Starts cold." },
              { value: 100, display: "all of its keys", detail: "Every key it owns is a miss." }
            ]
          ],
          summaryReadout: { label: "Keys moved in total", value: "80% (cache effectively flushed)" }
        },
        {
          id: "ring-one-point",
          label: "Ring, one point per node",
          cells: [
            [
              { value: 38, display: "38%", detail: "A long arc happened to precede A's point.", state: "warn" },
              { value: 22, display: "22%", detail: "E landed inside A's arc and took part of it." },
              { value: 42, display: "42% of its keys", detail: "All movement comes from the one neighbor." }
            ],
            [
              { value: 12, display: "12%", detail: "A short arc: B is underused.", state: "warn" },
              { value: 12, display: "12%", detail: "Unchanged." },
              { value: 0, display: "0%", detail: "Unaffected by the join." }
            ],
            [
              { value: 29, display: "29%", detail: "Above an even share." },
              { value: 29, display: "29%", detail: "Unchanged and now the hottest node.", state: "warn" },
              { value: 0, display: "0%", detail: "Unaffected by the join." }
            ],
            [
              { value: 21, display: "21%", detail: "Close to even by luck." },
              { value: 21, display: "21%", detail: "Unchanged." },
              { value: 0, display: "0%", detail: "Unaffected by the join." }
            ],
            [
              { value: 0, display: "0%", detail: "Not yet in the cluster." },
              { value: 16, display: "16%", detail: "Took one slice from A only." },
              { value: 100, display: "all of its keys", detail: "Every key it owns came from A." }
            ]
          ],
          summaryReadout: { label: "Keys moved in total", value: "16%, but load is still 2.4× uneven" }
        },
        {
          id: "ring-vnodes",
          label: "Ring, 256 virtual nodes each",
          cells: [
            [
              { value: 25.4, display: "25.4%", detail: "Many small arcs average out." },
              { value: 20.3, display: "20.3%", detail: "Gave up about a fifth of its keys." },
              { value: 20, display: "≈20% of its keys", detail: "Spread across E's 256 positions." }
            ],
            [
              { value: 24.6, display: "24.6%", detail: "Many small arcs average out." },
              { value: 19.8, display: "19.8%", detail: "Gave up about a fifth of its keys." },
              { value: 20, display: "≈20% of its keys", detail: "Spread across E's 256 positions." }
            ],
            [
              { value: 25.3, display: "25.3%", detail: "Many small arcs average out." },
              { value: 20.2, display: "20.2%", detail: "Gave up about a fifth of its keys." },
              { value: 20, display: "≈20% of its keys", detail: "Spread across E's 256 positions." }
            ],
            [
              { value: 24.7, display: "24.7%", detail: "Many small arcs average out." },
              { value: 19.7, display: "19.7%", detail: "Gave up about a fifth of its keys." },
              { value: 20, display: "≈20% of its keys", detail: "Spread across E's 256 positions." }
            ],
            [
              { value: 0, display: "0%", detail: "Not yet in the cluster." },
              { value: 20, display: "20.0%", detail: "Took a small slice from every node." },
              { value: 100, display: "all of its keys", detail: "Pulled evenly from A, B, C and D." }
            ]
          ],
          summaryReadout: { label: "Keys moved in total", value: "≈20%, spread across all four nodes" }
        }
      ]
    }
  },
  {
    slug: "distributed-tracing-context-propagation",
    term: "Distributed Tracing & Context Propagation",
    aka: ["W3C Trace Context", "traceparent header", "trace context propagation", "span links"],
    domain: "systems-design-infra",
    short: "Carry a trace id and parent span id across every hop, including queues, so one request's path stays one trace.",
    definition: "Distributed tracing records each unit of work as a span with a start time, duration and attributes, and stitches spans from different services into one trace by passing a trace id and parent span id with every outbound call. The W3C Trace Context standard carries this in a traceparent header, with tracestate for vendor data, and libraries such as OpenTelemetry inject it into HTTP and gRPC calls and extract it on the receiving side. Propagation breaks silently wherever context is not copied explicitly: message queues, thread pools, async callbacks, scheduled fan-outs and proxies that drop unknown headers, leaving orphaned partial traces. Asynchronous work that should not extend its parent's duration is connected with span links rather than a parent-child edge.",
    voiceLineage: {
      primaryVoice: "Charity Majors · Distributed Tracing",
      voiceId: "charity-majors",
      traditionNote: "Treats a trace as a wide event with a shape, where the value comes from following one real request across every boundary rather than from per-service averages."
    },
    typicalValues: [
      "traceparent format: version-traceid(32 hex)-parentid(16 hex)-flags, for example 00-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b7-01.",
      "Head sampling of 1–10% for healthy high-volume traffic, or tail sampling that keeps every error and slow trace.",
      "Span attributes named by OpenTelemetry semantic conventions, such as http.route, db.system and messaging.destination.name."
    ],
    implementationNotes: [
      "Use OpenTelemetry auto-instrumentation for HTTP, gRPC and database clients, then add manual spans only around meaningful internal work.",
      "Inject trace context into message headers on publish and extract it on consume; use a span link when the consumer runs long after the producer.",
      "Wrap executors and async tasks with context-aware helpers so the active span crosses thread and coroutine boundaries.",
      "Make the sampling decision once at the root and honor the sampled flag downstream, so traces are complete or absent, never fragmentary.",
      "Attach high-cardinality attributes (user, tenant, build) to spans so traces can be queried, not just viewed one at a time."
    ],
    antiPatterns: [
      "Each service starting its own trace because a queue or proxy stripped traceparent, leaving dozens of disconnected fragments.",
      "Independent per-service sampling, which yields traces missing random middle spans.",
      "A span for every function call, burying the critical path in noise and inflating cost.",
      "Logging a correlation id in some services but not carrying it through async jobs, so the slowest leg is the one nobody can see."
    ],
    triggerPhrases: [
      "traces are broken across the queue",
      "orphan spans in jaeger",
      "propagate trace id through kafka",
      "which service made the request slow",
      "traceparent header missing",
      "opentelemetry context propagation",
      "async job not in the trace"
    ],
    companionTerms: ["high-cardinality-wide-events", "tail-latency-hedged-requests"],
    relatedTerms: ["trace-observability-spans", "structured-observability-unknown-unknowns", "service-circuit-breaker-bulkhead", "transactional-outbox-relay"],
    promptRule: "Propagate W3C trace context through every HTTP, gRPC, queue and async boundary, decide sampling once at the root, and link async work with span links.",
    promptAvoid: "per-service sampling, queues or proxies that drop traceparent and per-function span spam.",
    demoConfig: {
      archetype: "tree-hierarchy-split",
      caption: "One checkout request across five services and a queue. With context propagated the slow leg is obvious; when a hop drops traceparent, the trace goes silent exactly where the time is spent.",
      modes: [
        {
          id: "propagated",
          label: "Context propagated everywhere",
          root: {
            label: "POST /checkout (trace 4bf9…)",
            value: "1,240 ms",
            children: [
              { label: "auth-svc", value: "14 ms" },
              {
                label: "cart-svc",
                value: "62 ms",
                children: [{ label: "postgres SELECT cart_items", value: "41 ms" }]
              },
              {
                label: "payment-svc",
                value: "1,120 ms",
                badge: "critical path",
                children: [
                  { label: "card-network API call", value: "1,040 ms" },
                  { label: "postgres INSERT payment", value: "9 ms" }
                ]
              },
              {
                label: "publish order.placed",
                value: "6 ms",
                children: [{ label: "email-worker (span link)", value: "380 ms, async" }]
              }
            ]
          },
          rollup: "none",
          reconciliationNote: "Every hop carries traceparent, so the card-network call shows up as 84% of checkout latency, and the email worker is linked without inflating the request's duration."
        },
        {
          id: "dropped",
          label: "Sidecar and queue drop traceparent",
          root: {
            label: "POST /checkout (trace 4bf9…)",
            value: "1,240 ms",
            children: [
              { label: "auth-svc", value: "14 ms" },
              {
                label: "cart-svc",
                value: "62 ms",
                children: [{ label: "postgres SELECT cart_items", value: "41 ms" }]
              },
              {
                label: "payment-svc",
                value: "1,120 ms",
                badge: "opaque",
                children: [{ label: "(no child spans)", value: "proxy stripped the header" }]
              },
              {
                label: "orphaned traces elsewhere",
                value: "2 unrelated roots",
                badge: "disconnected",
                children: [
                  { label: "card-network client span", value: "trace 9d01…" },
                  { label: "email-worker", value: "trace c7e2…" }
                ]
              }
            ]
          },
          reconciliationNote: "payment-svc shows 1,120 ms with no explanation because its outbound spans started new traces; the answer exists, just in traces nobody can find from this request."
        },
        {
          id: "per-service-sampling",
          label: "Each service samples 10% on its own",
          root: {
            label: "POST /checkout (trace 4bf9…, root sampled)",
            value: "1,240 ms",
            children: [
              { label: "auth-svc", value: "14 ms" },
              { label: "cart-svc", value: "not sampled", badge: "missing" },
              {
                label: "payment-svc",
                value: "1,120 ms",
                children: [{ label: "card-network API call", value: "dropped by its own sampler" }]
              }
            ]
          },
          reconciliationNote: "Independent dice at each hop mean only about 1 in 100 retained traces has both payment and card-network spans; honoring the root's sampled flag keeps traces whole."
        }
      ]
    }
  },
  {
    slug: "canary-blue-green-rollout",
    term: "Canary & Blue-Green Deployments",
    aka: ["canary release", "progressive delivery", "staged rollout", "automated canary analysis"],
    domain: "systems-design-infra",
    short: "Ship a new version to a small traffic slice or an idle twin stack first, compare it to baseline, and roll back fast.",
    definition: "A canary release routes a small, rising share of production traffic (often 1%, then 5%, 25%, 50% and 100%) to a new version while the rest stays on the current one, and promotes only if the canary's error rate, latency and saturation stay within bounds of a baseline at each stage. A blue-green deployment runs the new version as a complete idle copy of the environment and moves the router from blue to green in one step, which keeps rollback to a single switch back. Both shrink the blast radius of a bad build from all users to the slice exposed before detection, provided an automated analysis compares the canary against a concurrent baseline rather than against yesterday. Both also require old and new versions to run side by side against the same database and message formats.",
    voiceLineage: {
      primaryVoice: "Kelsey Hightower · Progressive Delivery",
      voiceId: "hightower-google-sre",
      traditionNote: "Follows the platform view that deploys should be boring, reversible events driven by declarative config and health signals rather than heroic manual cutovers."
    },
    typicalValues: [
      "Canary steps of 1% → 5% → 25% → 50% → 100%, with 10–30 minutes of bake time per step and longer for slow-burn signals.",
      "Rollback when the canary's error rate exceeds 2× baseline, its p99 latency exceeds 1.2× baseline, or any SLO burn alert fires.",
      "Blue-green keeps the previous stack warm for at least one bake period so rollback is a router flip."
    ],
    implementationNotes: [
      "Compare the canary with a baseline cohort started at the same time on the old version, so traffic mix and time-of-day effects cancel out.",
      "Drive promotion and rollback from automated analysis (Argo Rollouts, Flagger, Spinnaker with Kayenta) on SLI metrics, not a person watching dashboards.",
      "Make schema and message changes expand-then-contract so both versions can run together; a release that needs a breaking migration cannot be canaried.",
      "Assign canary traffic by a stable user hash rather than per request, so users do not bounce between versions and session bugs surface."
    ],
    antiPatterns: [
      "A five-minute canary at 1% on a low-traffic service, which sees too few requests to detect anything and promotes by default.",
      "Judging canary metrics against last week instead of a concurrent baseline.",
      "Blue-green switches that also run an irreversible migration, so flipping back to blue no longer works.",
      "Ignoring slow-burn signals such as memory growth or queue lag that appear only after the bake window."
    ],
    triggerPhrases: [
      "roll out to 5% of users first",
      "bad deploy took down everyone",
      "automatic rollback on errors",
      "blue green deployment",
      "canary analysis",
      "progressive delivery with argo rollouts",
      "how long should a canary run"
    ],
    companionTerms: ["service-slo-error-budget", "immutable-infrastructure-declarative-iac"],
    relatedTerms: ["blue-green-wap-deploy", "shadow-deployment-canary-ml", "zero-downtime-schema-migration", "feature-flag-exposure-logging", "chaos-engineering-blast-radius"],
    promptRule: "Roll out in traffic stages with bake time, promote or roll back automatically on canary-vs-concurrent-baseline SLI deltas, and keep versions schema-compatible.",
    promptAvoid: "big-bang deploys, canaries judged against last week and rollouts coupled to irreversible migrations.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "v42 ships with a bug on one payment path. A staged canary with automated analysis limits exposure to 5% for minutes; a big-bang deploy exposes everyone until a human notices.",
      nodes: [
        { id: "router", label: "traffic router", layer: "Edge" },
        { id: "current", label: "v41 (current)", layer: "Stable" },
        { id: "next", label: "v42 (new version)", layer: "Canary" },
        { id: "analysis", label: "canary vs. concurrent baseline", layer: "Analysis" },
        { id: "promote", label: "promote to 100%", layer: "Rollout" }
      ],
      edges: [
        { from: "router", to: "current" },
        { from: "router", to: "next" },
        { from: "current", to: "analysis" },
        { from: "next", to: "analysis" },
        { from: "analysis", to: "promote" }
      ],
      scenarios: [
        {
          id: "healthy",
          label: "Healthy release, staged canary",
          nodeStates: { router: "healthy", current: "healthy", next: "healthy", analysis: "healthy", promote: "healthy" },
          summaryMetric: { label: "Outcome", value: "promoted after 4 stages, no SLO burn" },
          explanation: "Each stage's error rate and p99 stay within bounds of the baseline cohort, so the rollout advances automatically."
        },
        {
          id: "bad-canary",
          label: "Bad release, staged canary",
          nodeStates: { router: "replaying", current: "healthy", next: "failed", analysis: "healthy", promote: "skipped" },
          summaryMetric: { label: "Users who hit the bad build", value: "≈5% for 12 minutes, then auto-rollback" },
          explanation: "v42 errors on a payment path; analysis sees the canary's error rate at 6× baseline during the 5% stage, halts promotion and shifts traffic back to v41."
        },
        {
          id: "big-bang",
          label: "Big-bang deploy",
          nodeStates: { router: "healthy", current: "skipped", next: "failed", analysis: "skipped", promote: "failed" },
          summaryMetric: { label: "Users who hit the bad build", value: "100% for 38 minutes until a manual redeploy" },
          explanation: "Everyone moves to v42 at once and nothing compares it to a baseline, so detection waits for support tickets."
        },
        {
          id: "stale-baseline",
          label: "Canary judged against last week",
          nodeStates: { router: "healthy", current: "healthy", next: "degraded", analysis: "degraded", promote: "failed" },
          summaryMetric: { label: "Regression caught", value: "no; a 0.4-point error lift hid in weekly noise" },
          explanation: "Without a concurrent baseline, normal week-over-week variation masks the regression and the bad build is promoted."
        }
      ]
    }
  },
  {
    slug: "chaos-engineering-blast-radius",
    term: "Chaos Engineering & Blast Radius Containment",
    aka: ["chaos experiments", "fault injection testing", "game days", "disaster recovery testing"],
    domain: "systems-design-infra",
    short: "Inject real faults in small, controlled experiments with a hypothesis and an abort switch, to find weaknesses first.",
    definition: "Chaos engineering runs deliberate fault-injection experiments, such as killing instances, adding latency to a dependency, dropping a zone or filling a disk, to test a stated hypothesis about steady-state behavior, typically that an SLI stays within its SLO while the fault is active. Blast radius containment limits each experiment to the smallest scope that could disprove the hypothesis, such as one host, one cell, or a small share of traffic or internal users, with automatic abort conditions tied to user-facing metrics. Scope widens only after smaller experiments pass and the fixes they prompted have shipped. The output is a list of weaknesses fixed before a real incident, not a demonstration that things break.",
    voiceLineage: {
      primaryVoice: "Google SRE · Resilience Testing",
      voiceId: "hightower-google-sre",
      traditionNote: "Reflects the reliability practice of rehearsing failure on purpose, on a schedule and at a controlled scale, so recovery paths are exercised before an outage depends on them."
    },
    typicalValues: [
      "Start at one instance or 1–2% of traffic in one cell; widen to a zone only after smaller runs pass.",
      "Abort automatically when the steady-state SLI degrades past a preset margin, such as success rate below 99.5% for 2 minutes.",
      "Game days at least quarterly for critical services, including a full zone or region evacuation."
    ],
    implementationNotes: [
      "Write the hypothesis and steady-state metric first, for example that losing one of three zones keeps checkout success above 99.9%.",
      "Wire the abort condition to the same SLI signals used for paging, and test that the abort actually removes the fault.",
      "Run experiments during staffed hours with on-call informed until the practice is mature.",
      "Turn every finding into a tracked fix, rerun the experiment to confirm it, then schedule it to recur."
    ],
    antiPatterns: [
      "Fleet-wide fault injection on the first run, turning an experiment into an outage.",
      "Experiments without an abort switch, or without on-call knowing one is live.",
      "Only ever killing instances, never injecting latency, partial failure or dependency brownouts, which cause most real cascades.",
      "Treating one passed experiment as permanent proof while configuration and dependencies keep drifting."
    ],
    triggerPhrases: [
      "chaos monkey in production",
      "test what happens if a zone goes down",
      "game day exercise",
      "fault injection",
      "are we resilient to dependency latency",
      "disaster recovery drill"
    ],
    companionTerms: ["service-slo-error-budget", "service-circuit-breaker-bulkhead"],
    relatedTerms: ["canary-blue-green-rollout", "data-incident-severity-runbook", "multi-tenant-noisy-neighbor-isolation", "graceful-shutdown-connection-draining"],
    promptRule: "Run fault-injection experiments with a written steady-state hypothesis, the smallest scope that can disprove it, and an automatic SLI-based abort.",
    promptAvoid: "fleet-wide first runs, experiments without abort conditions and instance-kill-only testing.",
    demoConfig: {
      archetype: "funnel-flow-sankey",
      caption: "The same experiment, 2 s of added latency on the payment dependency, at three scopes. Containment decides whether a weakness is found cheaply or shipped as an outage.",
      modes: [
        {
          id: "one-cell",
          label: "One cell, 2% of traffic, auto-abort",
          steps: [
            { label: "Checkout requests during the window", count: 500000, pctOfStart: 100 },
            { label: "Routed to the targeted cell", count: 10000, pctOfStart: 2, dropoffNote: "Scope limited to one cell." },
            { label: "Hit the injected latency", count: 10000, pctOfStart: 2 },
            { label: "Saw an error before the abort fired", count: 140, pctOfStart: 0.028, dropoffNote: "A retry without a deadline doubled payment load; abort fired in 90 s." }
          ],
          headlineMetric: { label: "Users hurt", value: "140 (0.03%); retry bug found and fixed" }
        },
        {
          id: "fleet-wide",
          label: "Fleet-wide, no stop condition",
          steps: [
            { label: "Checkout requests during the window", count: 500000, pctOfStart: 100 },
            { label: "Routed to targeted capacity", count: 500000, pctOfStart: 100, dropoffNote: "Every cell targeted at once." },
            { label: "Hit the injected latency", count: 500000, pctOfStart: 100 },
            { label: "Saw an error", count: 41000, pctOfStart: 8.2, dropoffNote: "The same retry bug, now everywhere, for the full 20 minutes." }
          ],
          headlineMetric: { label: "Users hurt", value: "41,000 (8.2%); the test became an incident" }
        },
        {
          id: "zone-after-fix",
          label: "After the fix, widened to one zone",
          steps: [
            { label: "Checkout requests during the window", count: 500000, pctOfStart: 100 },
            { label: "Routed to the targeted zone", count: 170000, pctOfStart: 34, dropoffNote: "Wider scope, earned by the passing cell run." },
            { label: "Hit the injected latency", count: 170000, pctOfStart: 34 },
            { label: "Saw an error", count: 20, pctOfStart: 0.004, dropoffNote: "Deadline-bounded retries held; hypothesis survives at zone scope." }
          ],
          headlineMetric: { label: "Users hurt", value: "20; hypothesis holds" }
        }
      ]
    }
  },
  {
    slug: "cap-pacelc-tradeoffs",
    term: "CAP & PACELC Consistency Tradeoffs",
    aka: ["CAP theorem", "PACELC theorem", "consistency-availability tradeoff", "tunable consistency"],
    domain: "systems-design-infra",
    short: "In a partition, pick consistency or availability; the rest of the time, pick latency or consistency, per operation.",
    definition: "The CAP theorem says that when a network partition separates replicas, a system must either refuse some requests to stay linearizable (consistent) or keep answering and risk returning stale or conflicting data (available). PACELC extends it to the normal case: else, when there is no partition, the tradeoff is between latency and consistency, because waiting for remote replicas to confirm costs round trips on every operation. Real systems sit at different points per operation, for example strongly consistent decrements for inventory and eventually consistent reads for product pages, and many offer tunable quorums or per-request consistency levels. The useful question is not which letters a database claims but which anomalies each operation can tolerate and what stronger guarantees cost in latency and availability.",
    voiceLineage: {
      primaryVoice: "Martin Kleppmann · Consistency Models",
      voiceId: "martin-kleppmann",
      traditionNote: "Echoes the distributed-data critique that two-letter CAP labels hide more than they reveal, and that consistency should be specified as concrete guarantees for each operation."
    },
    typicalValues: [
      "Synchronous cross-region replication adds at least one inter-region round trip per write, commonly 60–150 ms.",
      "Leaderless quorums with N = 3: W = 2, R = 2 so reads overlap the latest write; W = 1, R = 1 for the lowest latency and weakest guarantees.",
      "Partitions are rare, while the latency cost of strong consistency is paid on every request."
    ],
    implementationNotes: [
      "List each operation's tolerable anomalies (stale read, lost update, write skew, duplicate) before choosing a datastore or consistency level.",
      "Reserve linearizable operations, conditional writes or consensus for invariants such as uniqueness, balances and inventory; serve the rest from replicas or caches.",
      "When choosing availability, design conflict resolution explicitly: last-writer-wins only where losing a concurrent write is acceptable, CRDTs or application merges otherwise.",
      "Measure the latency of stronger consistency in your actual topology instead of assuming it."
    ],
    antiPatterns: [
      "Labeling a whole system CP or AP and assuming every operation inherits that guarantee.",
      "Last-writer-wins on concurrently edited records, silently discarding writes whenever clocks skew.",
      "Synchronous cross-region writes for data that tolerates seconds of staleness, paying latency on every request.",
      "Treating CA as a real option, as if partitions could be ruled out on a real network."
    ],
    triggerPhrases: [
      "cap theorem which database",
      "strong vs eventual consistency",
      "multi-region active-active writes",
      "lost updates across regions",
      "do we need linearizability",
      "tunable consistency quorum"
    ],
    companionTerms: ["raft-consensus-leader-election", "replication-lag-read-your-writes"],
    relatedTerms: ["read-after-write-consistency", "dual-write-inconsistency", "exactly-once-semantics", "consistent-hashing-ring", "optimistic-vs-pessimistic-locking"],
    promptRule: "Specify the tolerated anomalies per operation, use strong consistency only for invariants, and design explicit conflict resolution where availability wins.",
    promptAvoid: "system-wide CP/AP labels, default last-writer-wins and blanket synchronous cross-region writes.",
    demoConfig: {
      archetype: "architecture-tradeoff-dial",
      caption: "Five replication designs scored on what they guarantee during a partition and what they cost when the network is fine. The right one depends on the operation.",
      axes: ["Linearizable reads", "Available during partition", "Normal-case latency", "No conflict resolution needed", "Multi-region write locality"],
      options: [
        { id: "single-leader-sync", label: "Single leader, synchronous replica", scores: [90, 35, 55, 95, 15], bestFor: "Ledgers and orders in one region that need strict ordering and simple failover.", avoidWhen: "Users write from several continents and need local write latency." },
        { id: "consensus", label: "Consensus-replicated (Raft or Paxos groups)", scores: [100, 50, 35, 100, 30], bestFor: "Global invariants such as unique usernames, balances and inventory across regions.", avoidWhen: "Every operation is latency-sensitive and can tolerate staleness." },
        { id: "leaderless", label: "Leaderless quorum (Dynamo-style, tunable)", scores: [45, 90, 80, 40, 75], bestFor: "High-write data like carts, sessions and device state that should always accept writes.", avoidWhen: "An invariant forbids concurrent writes, such as stock that must never oversell." },
        { id: "async-multi-leader", label: "Async multi-leader (active-active)", scores: [20, 95, 95, 25, 95], bestFor: "Region-local writes with rare conflicts and an explicit merge rule.", avoidWhen: "Concurrent edits to the same record are common and last-writer-wins would lose data." },
        { id: "crdt", label: "CRDT-based replication", scores: [25, 95, 90, 90, 95], bestFor: "Collaborative documents, counters and sets where merges must be automatic and lossless.", avoidWhen: "Constraints span records, such as a balance that must stay non-negative." }
      ],
      presets: [
        { id: "inventory", label: "Inventory decrement across regions", recommendedOptionId: "consensus", rationale: "Overselling breaks an invariant, so pay the cross-region round trip on the decrement and serve stock reads from replicas." },
        { id: "cart", label: "Shopping cart that must always accept adds", recommendedOptionId: "leaderless", rationale: "A rejected add-to-cart loses revenue; accept concurrent versions and merge them on read." },
        { id: "collab", label: "Collaborative editing with offline clients", recommendedOptionId: "crdt", rationale: "Edits made offline must merge automatically without a coordinator or lost keystrokes." }
      ]
    }
  },
  {
    slug: "zero-trust-least-privilege",
    term: "Zero-Trust Networking & Least Privilege",
    aka: ["zero trust architecture", "BeyondCorp model", "service-to-service mTLS", "deny-by-default access"],
    domain: "systems-design-infra",
    short: "Authorize every request by verified identity, not network location, and give each workload only the access it needs.",
    definition: "Zero-trust networking drops the assumption that anything inside the corporate network or VPC is trusted: every request between users, services and data stores must carry a verifiable identity, typically an mTLS certificate or signed token issued to a workload, and is authorized against policy at each hop. Least privilege scopes each identity to the specific actions and resources it needs, with short-lived credentials, so a compromised pod or leaked key reaches one narrow slice instead of the whole environment. Together they shrink lateral movement, the step where an attacker who gains one foothold pivots across a flat network. In practice the pieces are workload identity (SPIFFE IDs, cloud IAM roles bound to service accounts), a mesh or proxy enforcing mTLS, and deny-by-default policies reviewed like code.",
    voiceLineage: {
      primaryVoice: "Kelsey Hightower · Zero Trust",
      voiceId: "hightower-google-sre",
      traditionNote: "Follows the cloud-native view that identity, not IP address, is the security perimeter, and that access rules belong in version-controlled policy rather than in network diagrams."
    },
    typicalValues: [
      "Workload certificates or tokens that live minutes to hours (SPIFFE SVIDs often around 1 hour) and rotate automatically.",
      "No long-lived static cloud keys inside workloads; federated or instance-bound identity instead.",
      "Policies scoped to named actions on named resources, with wildcards only as documented exceptions."
    ],
    implementationNotes: [
      "Issue every workload an identity from the platform (a Kubernetes service account federated to cloud IAM, or SPIFFE/SPIRE) instead of shipping secrets in environment variables.",
      "Enforce mTLS between services through a mesh or proxy, and authorize on the peer's identity, never its source IP.",
      "Start deny-by-default, generate least-privilege policies from observed access in audit logs, and review policy diffs in pull requests.",
      "Put human access behind an identity-aware proxy with device checks instead of a VPN that opens the whole network."
    ],
    antiPatterns: [
      "Trusting anything from the VPC CIDR or cluster network, so one compromised pod can call every internal API.",
      "One shared service account or IAM role with wildcard permissions for all services.",
      "Long-lived access keys baked into images or CI variables and never rotated.",
      "Turning on mTLS for encryption but authorizing nothing, so any workload holding a certificate can call any service."
    ],
    triggerPhrases: [
      "internal services trust each other by ip",
      "replace the vpn",
      "lock down service-to-service access",
      "least privilege iam policy",
      "mtls between microservices",
      "leaked cloud key blast radius",
      "zero trust"
    ],
    companionTerms: ["immutable-infrastructure-declarative-iac", "multi-tenant-noisy-neighbor-isolation"],
    relatedTerms: ["secret-rotation-workload-identity", "least-privilege-data-access", "least-privilege-tool-scoping", "webhook-hmac-replay-protection", "audit-trail-access-logging"],
    promptRule: "Authenticate every service call with a short-lived workload identity over mTLS, authorize named actions on named resources, and deny by default.",
    promptAvoid: "IP- or VPC-based trust, wildcard roles and long-lived static keys.",
    demoConfig: {
      archetype: "schema-contract-validator",
      caption: "An access policy for the orders service calling payments, checked against zero-trust rules: verified workload identity, named actions, scoped resources and short-lived credentials.",
      baselineSchema: [
        { field: "caller_identity", type: "spiffe://prod/ns/orders/sa/api", required: true, constraint: "verified via mTLS" },
        { field: "allowed_actions", type: "list<action>", required: true, constraint: "payments.charges.create only" },
        { field: "resource_scope", type: "resource path", required: true, constraint: "no wildcards" },
        { field: "credential_ttl", type: "duration", required: true, constraint: "≤ 1 h, auto-rotated" },
        { field: "network_source", type: "cidr", required: false, constraint: "never used for authorization" }
      ],
      mutations: [
        {
          id: "scoped-identity",
          label: "Orders API granted payments.charges.create via workload identity",
          diffSummary: "+ allow spiffe://prod/ns/orders/sa/api → payments.charges.create",
          severity: "compatible",
          failingChecks: [],
          downstreamImpact: "A compromised orders pod can create charges but cannot issue refunds, read stored cards or reach other services."
        },
        {
          id: "cidr-trust",
          label: "Allow all traffic from 10.0.0.0/8",
          diffSummary: "+ allow source 10.0.0.0/8 → payments:*",
          severity: "breaking",
          failingChecks: ["authorization by network location", "no caller identity checked"],
          downstreamImpact: "Any pod in the cluster, including a compromised build agent, can call every payments endpoint."
        },
        {
          id: "wildcard-role",
          label: "Grant payments:* on *",
          diffSummary: "~ allowed_actions = *, resource_scope = *",
          severity: "breaking",
          failingChecks: ["wildcard action", "wildcard resource"],
          downstreamImpact: "One leaked token can issue refunds and export customer payment records."
        },
        {
          id: "static-key",
          label: "Static access key in an environment variable",
          diffSummary: "~ credential_ttl = never; key not bound to a workload",
          severity: "warning",
          failingChecks: ["credential never expires", "credential usable from any machine"],
          downstreamImpact: "The key keeps working from a laptop or another account until someone notices and rotates it."
        },
        {
          id: "mtls-no-authz",
          label: "mTLS enabled, no authorization policy",
          diffSummary: "+ peer certificate verified; - per-action policy",
          severity: "warning",
          failingChecks: ["identity verified but never checked against policy"],
          downstreamImpact: "Traffic is encrypted, but any workload with a mesh certificate can call any payments endpoint."
        }
      ]
    }
  },
  {
    slug: "tail-latency-hedged-requests",
    term: "Tail Latency Amplification & Hedged Requests",
    aka: ["tail at scale", "fan-out latency amplification", "hedged requests", "backup requests"],
    domain: "systems-design-infra",
    short: "Fan-out turns rare slow calls into common slow requests; a backup request after the p95 delay cuts the tail cheaply.",
    definition: "When one user request fans out to many backends in parallel and must wait for all of them, its latency is the maximum of theirs, so a backend that is slow only 1% of the time makes about 63% of 100-way fan-out requests slow. Slow responses come from garbage-collection pauses, noisy neighbors, background compaction, queueing and packet retransmits, and they cannot be engineered away on every node. Hedged requests send a duplicate call to another replica when the first has not answered within roughly its p95 latency and take whichever reply arrives first, which cuts the tail sharply for a few percent of extra load. Hedging is safe only for idempotent reads, and only while the extra load does not push replicas toward saturation.",
    voiceLineage: {
      primaryVoice: "Google SRE · Tail Latency",
      voiceId: "hightower-google-sre",
      traditionNote: "Draws on large-scale serving experience that variability is unavoidable at fleet size, so systems should tolerate slow components rather than assume every node is fast."
    },
    typicalValues: [
      "P(request slow) = 1 − (1 − p)^N: with p = 1% per backend, N = 10 gives 9.6% and N = 100 gives 63%.",
      "Hedge delay near the backend's p95, costing about 5% extra calls.",
      "Cap outstanding hedges, for example at 10% of traffic, so hedging cannot amplify an overload."
    ],
    implementationNotes: [
      "Track p99 and p99.9 per backend and per fan-out width; averages hide the tail entirely.",
      "Hedge only idempotent, side-effect-free reads, and send the backup to a different replica or zone.",
      "Cancel the losing request when the first reply arrives and propagate cancellation so backends stop work.",
      "Shrink the fan-out itself where possible: fewer partitions per query, partial results at a deadline, or precomputed aggregates."
    ],
    antiPatterns: [
      "Optimizing mean latency while the p99 of a fan-out request is set by the slowest of many backends.",
      "Hedging writes or other non-idempotent calls, producing duplicate side effects.",
      "Unbounded hedging that doubles load during a slowdown, turning a tail problem into an overload.",
      "A hedge delay far below p95, which hedges most requests and wastes capacity."
    ],
    triggerPhrases: [
      "p99 latency much worse than p50",
      "fan-out request slow",
      "scatter gather latency",
      "hedged requests",
      "one slow shard makes every search slow",
      "tail latency"
    ],
    companionTerms: ["service-circuit-breaker-bulkhead", "distributed-tracing-context-propagation"],
    relatedTerms: ["service-slo-error-budget", "load-shedding-admission-control", "exponential-backoff-jitter", "multi-tenant-noisy-neighbor-isolation", "core-web-vitals-lcp-inp-cls"],
    promptRule: "Measure p99 per fan-out width, and hedge idempotent reads to another replica after about the p95 delay with a cap on outstanding hedges.",
    promptAvoid: "mean-latency targets for fan-out paths, hedged writes and unbounded hedging.",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "Each backend is slower than its p99 on 1% of calls, independently. Waiting for the slowest of N makes slowness the norm; hedging after the p95 delay restores the tail.",
      rowLabels: ["1 backend", "10 backends", "50 backends", "100 backends", "500 backends"],
      colLabels: ["Requests with a slow leg", "Extra backend calls", "Typical shape"],
      colorScale: "status",
      modes: [
        {
          id: "no-hedge",
          label: "Wait for every backend",
          cells: [
            [
              { value: 1, display: "1.0%", detail: "1 − 0.99¹." },
              { value: 0, display: "0%", detail: "One call per backend." },
              { value: 0, display: "single lookup", detail: "A key-value read." }
            ],
            [
              { value: 9.6, display: "9.6%", detail: "1 − 0.99¹⁰." },
              { value: 0, display: "0%", detail: "One call per backend." },
              { value: 0, display: "page of widgets", detail: "A dashboard calling ten services." }
            ],
            [
              { value: 39.5, display: "39.5%", detail: "1 − 0.99⁵⁰.", state: "warn" },
              { value: 0, display: "0%", detail: "One call per backend." },
              { value: 0, display: "sharded search", detail: "A query across 50 index shards." }
            ],
            [
              { value: 63.4, display: "63.4%", detail: "1 − 0.99¹⁰⁰: most requests now see a backend's p99.", state: "warn" },
              { value: 0, display: "0%", detail: "One call per backend." },
              { value: 0, display: "feed ranking fan-out", detail: "Candidates gathered from 100 partitions." }
            ],
            [
              { value: 99.3, display: "99.3%", detail: "1 − 0.99⁵⁰⁰: the backend p99 is effectively the request median.", state: "warn" },
              { value: 0, display: "0%", detail: "One call per backend." },
              { value: 0, display: "large scatter-gather", detail: "Analytics or index scans over 500 leaves." }
            ]
          ],
          summaryReadout: { label: "Slow requests at 100-way fan-out", value: "63%" }
        },
        {
          id: "hedge-p95",
          label: "Hedge to a second replica after p95",
          cells: [
            [
              { value: 0.01, display: "0.01%", detail: "A leg is slow only if primary and backup are both slow: about 0.01 × 0.01." },
              { value: 5, display: "≈5%", detail: "Backups are sent for the 5% of calls still pending at p95." },
              { value: 0, display: "single lookup", detail: "A key-value read." }
            ],
            [
              { value: 0.1, display: "0.1%", detail: "1 − 0.9999¹⁰." },
              { value: 5, display: "≈5%", detail: "Same per-call overhead at any width." },
              { value: 0, display: "page of widgets", detail: "A dashboard calling ten services." }
            ],
            [
              { value: 0.5, display: "0.5%", detail: "1 − 0.9999⁵⁰." },
              { value: 5, display: "≈5%", detail: "Same per-call overhead at any width." },
              { value: 0, display: "sharded search", detail: "A query across 50 index shards." }
            ],
            [
              { value: 1, display: "1.0%", detail: "1 − 0.9999¹⁰⁰: back to the single-backend tail." },
              { value: 5, display: "≈5%", detail: "Same per-call overhead at any width." },
              { value: 0, display: "feed ranking fan-out", detail: "Candidates gathered from 100 partitions." }
            ],
            [
              { value: 4.9, display: "4.9%", detail: "1 − 0.9999⁵⁰⁰: still far better than 99.3%.", state: "warn" },
              { value: 5, display: "≈5%", detail: "Same per-call overhead at any width." },
              { value: 0, display: "large scatter-gather", detail: "At this width, also cut fan-out or return partial results." }
            ]
          ],
          summaryReadout: { label: "Slow requests at 100-way fan-out", value: "1.0% for ≈5% more calls" }
        }
      ]
    }
  },
  {
    slug: "cache-stampede-singleflight",
    term: "Cache Stampede & Singleflight Coalescing",
    aka: ["cache stampede", "thundering herd on cache miss", "dogpile effect", "request coalescing", "probabilistic early expiration"],
    domain: "systems-design-infra",
    short: "When a hot key expires, let one caller rebuild it while the rest wait or serve stale, instead of all hitting the database.",
    definition: "A cache stampede happens when a popular cache entry expires or is evicted and every concurrent request misses at once, each recomputing the same expensive value against the database, which can overload the database and keep the cache empty while it struggles. Singleflight, or request coalescing, lets only the first caller for a key run the recomputation while concurrent callers for that key wait on the same in-flight result, turning thousands of identical queries into one per key per process. A short distributed lease extends this across instances, and serving the stale value while one worker refreshes in the background removes the wait entirely. Jittered TTLs and probabilistic early refresh stop many keys from expiring in the same instant, such as right after a deploy or cache restart.",
    voiceLineage: {
      primaryVoice: "Martin Kleppmann · Derived Data",
      voiceId: "martin-kleppmann",
      traditionNote: "Treats a cache as derived data whose rebuild path is part of the system's load profile, so the cost of recomputing it must be planned rather than discovered during an outage."
    },
    typicalValues: [
      "TTL jitter of ±10–20% so keys written together do not expire together.",
      "Stale-while-revalidate grace of seconds to minutes beyond the TTL for read-heavy keys.",
      "Origin queries for a hot key cut from one per concurrent miss to one per process, or one per cluster with a lease."
    ],
    implementationNotes: [
      "Wrap cache-miss loaders in a per-key singleflight (Go's golang.org/x/sync/singleflight, a promise map in Node, or a CDN's request collapsing).",
      "Store a soft expiry next to the value; once it passes, serve stale and trigger one background refresh guarded by a short lease (SET NX with a TTL).",
      "Add random jitter to TTLs, and warm critical keys after deploys or cache restarts instead of starting cold.",
      "Bound coalesced waits with a timeout and fall back to stale data rather than queueing every caller behind a stuck recomputation."
    ],
    antiPatterns: [
      "Delete-on-write invalidation of a hot key with no coalescing, so every write triggers a burst of identical rebuild queries.",
      "Identical fixed TTLs on keys populated in one batch, so they all expire in the same second.",
      "A rebuild lock with no expiry, so a crashed holder blocks the key indefinitely.",
      "Flushing a whole cache cluster during a deploy and letting production traffic warm it."
    ],
    triggerPhrases: [
      "database spikes when cache expires",
      "thundering herd on cache miss",
      "hot key expired and db fell over",
      "dogpile",
      "coalesce duplicate requests",
      "cache warmup after deploy",
      "redis restart overloaded postgres"
    ],
    companionTerms: ["consistent-hashing-ring", "distributed-backpressure-flow-control"],
    relatedTerms: ["client-cache-stale-while-revalidate", "result-cache-vs-disk-cache", "http-db-connection-pooling", "load-shedding-admission-control", "tail-latency-hedged-requests"],
    promptRule: "Coalesce concurrent cache misses per key, refresh hot keys behind a short lease while serving stale, and jitter TTLs.",
    promptAvoid: "uncoalesced cache-miss loaders, fixed batch TTLs and non-expiring rebuild locks.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "The home-feed key expires at peak. Without coalescing every request rebuilds it; singleflight collapses misses per pod, and a lease with stale serving collapses them to one.",
      nodes: [
        { id: "traffic", label: "5,000 concurrent feed requests", layer: "Clients" },
        { id: "cache", label: "redis key home_feed (expired)", layer: "Cache" },
        { id: "coalesce", label: "per-key singleflight / lease", layer: "App (40 pods)" },
        { id: "db", label: "feed query (800 ms)", layer: "Postgres", defaultLatencyMs: 800 },
        { id: "refilled", label: "cache repopulated", layer: "Cache" }
      ],
      edges: [
        { from: "traffic", to: "cache" },
        { from: "cache", to: "coalesce" },
        { from: "coalesce", to: "db" },
        { from: "db", to: "refilled" }
      ],
      scenarios: [
        {
          id: "stampede",
          label: "No coalescing",
          nodeStates: { traffic: "degraded", cache: "failed", coalesce: "skipped", db: "failed", refilled: "degraded" },
          summaryMetric: { label: "Feed queries hitting Postgres", value: "5,000 in 1 s (pool exhausted, timeouts)" },
          explanation: "Every miss runs the 800 ms query; the connection pool saturates, queries time out, and the key stays empty because no rebuild finishes."
        },
        {
          id: "singleflight",
          label: "Per-pod singleflight",
          nodeStates: { traffic: "healthy", cache: "degraded", coalesce: "healthy", db: "healthy", refilled: "healthy" },
          summaryMetric: { label: "Feed queries hitting Postgres", value: "40 (one per pod)" },
          explanation: "Callers on each pod share one in-flight query and wait about 800 ms; Postgres sees one query per pod instead of one per request."
        },
        {
          id: "lease-stale",
          label: "Cluster lease plus serve-stale",
          nodeStates: { traffic: "healthy", cache: "healthy", coalesce: "healthy", db: "healthy", refilled: "replaying" },
          summaryMetric: { label: "Feed queries hitting Postgres", value: "1; users see a feed 0.8 s stale" },
          explanation: "The soft expiry passed but the value is kept; one pod wins the lease and refreshes in the background while everyone else is served the previous feed."
        }
      ]
    }
  },
  {
    slug: "multi-tenant-noisy-neighbor-isolation",
    term: "Multi-Tenancy & Noisy-Neighbor Isolation",
    aka: ["noisy neighbor problem", "per-tenant quotas", "tenant fairness", "shuffle sharding"],
    domain: "systems-design-infra",
    short: "Stop one tenant's spike from degrading everyone on shared infrastructure, using quotas, fair queuing and sharded cells.",
    definition: "In a multi-tenant system many customers share compute, connections, queues and storage, so one tenant's bulk import, runaway integration or heavy query can exhaust a shared resource and raise latency or error rates for every other tenant on it. Isolation combines per-tenant rate limits and concurrency quotas at the edge, fair queuing that schedules work round-robin or weighted across tenants instead of first-come-first-served, and resource partitioning such as cells or shuffle sharding that bounds how many tenants share a failure. Shuffle sharding gives each tenant a small random subset of workers, so two tenants rarely share their entire subset and a poison tenant can take down only its own combination. Per-tenant metrics are a prerequisite, since a noisy neighbor is invisible in fleet-wide averages.",
    voiceLineage: {
      primaryVoice: "Kelsey Hightower · Multi-Tenancy",
      voiceId: "hightower-google-sre",
      traditionNote: "Follows the platform-engineering view that shared infrastructure needs explicit fairness and isolation boundaries, because averages across tenants hide the customer having the worst day."
    },
    typicalValues: [
      "Per-tenant concurrency caps at a few percent of shared capacity, with a burst allowance.",
      "Shuffle sharding with 8 of 100 workers per tenant yields about 186 billion possible subsets, so full overlap between two tenants is vanishingly rare.",
      "Weighted fair queuing by plan tier, with a floor so small tenants are never starved."
    ],
    implementationNotes: [
      "Tag every request, job and query with a tenant id, and emit per-tenant latency, error and saturation metrics.",
      "Enforce per-tenant rate limits and concurrency quotas at the edge, and give background jobs per-tenant or per-tier queues.",
      "Schedule shared workers with fair or weighted fair queuing instead of a single FIFO.",
      "Partition into cells or shuffle shards so a poison request or runaway tenant affects a bounded set of customers, and move the largest tenants to dedicated capacity."
    ],
    antiPatterns: [
      "One global FIFO job queue, so a tenant that enqueues a million exports delays everyone else's emails.",
      "Fleet-wide p99 dashboards that average one tenant's outage into noise.",
      "Limiting API requests per tenant while background jobs, database connections and storage IO stay unbounded.",
      "Placing every tenant on every shard, so one poison payload can crash the whole fleet."
    ],
    triggerPhrases: [
      "one customer's import slowed everyone down",
      "noisy neighbor",
      "per-tenant rate limit",
      "fair queue across customers",
      "shuffle sharding",
      "big tenant hogging the database"
    ],
    companionTerms: ["distributed-backpressure-flow-control", "high-cardinality-wide-events"],
    relatedTerms: ["multi-tenant-isolation-modeling", "token-bucket-rate-limiting", "data-skew-hot-partition", "consistent-hashing-ring", "load-shedding-admission-control"],
    promptRule: "Tag all work with tenant id, enforce per-tenant quotas, schedule shared resources with fair queuing, and bound shared fate with cells or shuffle sharding.",
    promptAvoid: "global FIFO queues, fleet-only averages and API-only tenant limits.",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "Tenant A starts a bulk import at 40× its normal traffic. On a shared FIFO everyone slows down; with per-tenant quotas and fair queuing, only the importer waits.",
      rowLabels: ["Tenant A (bulk import)", "Tenant B", "Tenant C", "Tenant D (small)"],
      colLabels: ["p99 API latency", "Background job wait", "Requests throttled"],
      colorScale: "status",
      modes: [
        {
          id: "shared-fifo",
          label: "Shared pool, global FIFO, no quotas",
          cells: [
            [
              { value: 2800, display: "2.8 s", detail: "The importer's own requests queue behind its own flood.", state: "warn" },
              { value: 45, display: "45 min", detail: "Its million jobs fill the shared queue.", state: "warn" },
              { value: 0, display: "0%", detail: "Nothing limits it." }
            ],
            [
              { value: 2600, display: "2.6 s", detail: "Shared workers and connections are saturated.", state: "warn" },
              { value: 44, display: "44 min", detail: "Password-reset emails wait behind A's exports.", state: "warn" },
              { value: 0, display: "0%", detail: "Not throttled, just slow." }
            ],
            [
              { value: 2700, display: "2.7 s", detail: "Shared workers and connections are saturated.", state: "warn" },
              { value: 46, display: "46 min", detail: "Same FIFO, same wait.", state: "warn" },
              { value: 0, display: "0%", detail: "Not throttled, just slow." }
            ],
            [
              { value: 2900, display: "2.9 s", detail: "The smallest tenant suffers as much as anyone.", state: "warn" },
              { value: 45, display: "45 min", detail: "Same FIFO, same wait.", state: "warn" },
              { value: 0, display: "0%", detail: "Not throttled, just slow." }
            ]
          ],
          summaryReadout: { label: "Tenants breaching the 500 ms SLO", value: "4 of 4" }
        },
        {
          id: "quotas-fair",
          label: "Per-tenant quotas plus fair queuing",
          cells: [
            [
              { value: 900, display: "900 ms", detail: "Capped at its concurrency quota, so its own requests queue.", state: "warn" },
              { value: 38, display: "38 min", detail: "Its jobs drain at its fair share; the import takes longer.", state: "warn" },
              { value: 22, display: "22%", detail: "Over-quota requests get 429 with Retry-After.", state: "warn" }
            ],
            [
              { value: 180, display: "180 ms", detail: "Unaffected by A's spike." },
              { value: 0.7, display: "40 s", detail: "Round-robin scheduling serves B between A's jobs." },
              { value: 0, display: "0%", detail: "Within quota." }
            ],
            [
              { value: 170, display: "170 ms", detail: "Unaffected by A's spike." },
              { value: 0.6, display: "35 s", detail: "Round-robin scheduling serves C between A's jobs." },
              { value: 0, display: "0%", detail: "Within quota." }
            ],
            [
              { value: 160, display: "160 ms", detail: "Unaffected by A's spike." },
              { value: 0.3, display: "20 s", detail: "A small queue drains fast when it gets its turn." },
              { value: 0, display: "0%", detail: "Within quota." }
            ]
          ],
          summaryReadout: { label: "Tenants breaching the 500 ms SLO", value: "1 of 4 (only the importer, by design)" }
        }
      ]
    }
  },
  {
    slug: "structured-observability-unknown-unknowns",
    term: "Observability vs. Monitoring: Unknown Unknowns",
    aka: ["observability engineering", "explorable telemetry", "debugging unknown unknowns", "observability-driven development"],
    domain: "systems-design-infra",
    short: "Monitoring checks for failures you predicted; observability lets you ask new questions of production to debug the rest.",
    definition: "Monitoring watches predefined signals for failure modes someone anticipated, such as a dashboard of CPU, error rate and queue depth with threshold alerts, and it answers whether a known thing is broken. Observability is the property of being able to explain any internal state, including failures nobody predicted, from the telemetry you already emit, by slicing and comparing raw events on arbitrary dimensions without shipping new code. Distributed systems fail mostly in novel combinations, one build in one region for one customer tier with one flag on, so a team that can only consult dashboards built for past incidents ends up debugging by guesswork. Mature teams keep a small set of SLO-based alerts for paging and rely on exploratory queries over wide events and traces to find the cause.",
    voiceLineage: {
      primaryVoice: "Charity Majors · Observability",
      voiceId: "charity-majors",
      traditionNote: "Reflects the observability movement's argument that debugging production is exploratory work, so tools must support open-ended questions rather than replay dashboards designed for the last outage."
    },
    typicalValues: [
      "A handful of SLO burn-rate paging rules per service; everything else is a ticket or a query.",
      "Page-to-cause in minutes when engineers can group by any field, against hours of log grepping without it.",
      "Raw telemetry kept queryable for 7–30 days at full granularity."
    ],
    implementationNotes: [
      "Instrument wide events and traces as part of feature work, and confirm new behavior is visible in production before calling it done.",
      "Page on symptoms users feel (SLO burn) and find causes by exploration, rather than writing one alert per imaginable cause.",
      "Keep fields like build, flag variant, tenant and region on every event so comparing the bad population with the good one is a single query.",
      "In incident reviews, record which question the team could not answer, then add the missing field rather than another dashboard."
    ],
    antiPatterns: [
      "Adding a dashboard and an alert after every incident, accumulating hundreds of panels that cover only past failures.",
      "Running metrics, logs and traces in separate tools with no shared ids and calling the combination observability.",
      "Paging on every cause-level threshold, producing alert fatigue that hides the real outage.",
      "Shipping code nobody can inspect in production and learning about breakage from customers."
    ],
    triggerPhrases: [
      "we have dashboards but still can't find the cause",
      "alert fatigue",
      "debugging production takes hours",
      "monitoring vs observability",
      "unknown unknowns",
      "too many dashboards nobody uses"
    ],
    companionTerms: ["high-cardinality-wide-events", "service-slo-error-budget"],
    relatedTerms: ["data-observability-five-pillars", "distributed-tracing-context-propagation", "trace-observability-spans", "data-incident-severity-runbook", "chaos-engineering-blast-radius"],
    promptRule: "Page only on SLO burn, emit wide events and traces with high-cardinality context, and debug by slicing raw telemetry rather than adding dashboards.",
    promptAvoid: "dashboard-per-incident sprawl, cause-based paging and siloed telemetry without shared ids.",
    demoConfig: {
      archetype: "architecture-tradeoff-dial",
      caption: "Five telemetry approaches scored on catching known failures versus explaining new ones. Pick a situation to see which one actually finds the cause.",
      axes: ["Answers novel questions", "Detects known failures fast", "Affordable at high cardinality", "Cross-service critical path", "Ease of setup"],
      options: [
        { id: "dashboards", label: "Static dashboards plus threshold alerts", scores: [10, 85, 70, 15, 80], bestFor: "Well-understood failure modes such as a full disk or an expiring certificate.", avoidWhen: "The incident is a new combination of build, tenant and region." },
        { id: "grep-logs", label: "Unstructured logs and grep", scores: [40, 30, 40, 20, 90], bestFor: "A small service on one instance where a person can read the output.", avoidWhen: "Requests cross many services and instances, or volume outgrows grep." },
        { id: "tsdb-metrics", label: "Pre-aggregated metrics (time-series DB)", scores: [25, 90, 30, 20, 70], bestFor: "Cheap long-retention trends and SLO burn alerts on low-cardinality labels.", avoidWhen: "You need to break down by user, tenant or build id." },
        { id: "wide-events", label: "Wide events with query-time aggregation", scores: [95, 70, 75, 55, 45], bestFor: "Debugging unpredictable production behavior across many dimensions.", avoidWhen: "The team will not add context to events; empty events answer nothing." },
        { id: "traces", label: "Distributed traces with propagated context", scores: [80, 50, 65, 95, 40], bestFor: "Finding which hop in a multi-service request is slow or failing.", avoidWhen: "Most issues live inside one process and propagation is not in place." }
      ],
      presets: [
        { id: "novel", label: "One tenant on one build is erroring", recommendedOptionId: "wide-events", rationale: "Nobody predicted this combination; grouping raw events by tenant and build isolates it in one query." },
        { id: "known", label: "Disk filling on a database host", recommendedOptionId: "dashboards", rationale: "A known failure with a known signal; a threshold alert catches it cheaply." },
        { id: "multi-hop", label: "Checkout slow across nine services", recommendedOptionId: "traces", rationale: "The question is where along the request path the time goes, which a connected trace answers directly." }
      ]
    }
  },
  {
    slug: "l7-load-balancing-health-checks",
    term: "L4/L7 Load Balancing & Health Checks",
    aka: ["layer 7 load balancing", "readiness and liveness probes", "outlier ejection", "least-request load balancing"],
    domain: "systems-design-infra",
    short: "Spread traffic by connection (L4) or by request (L7), and eject sick backends with health checks that test real readiness.",
    definition: "An L4 load balancer distributes TCP or UDP connections without reading their contents, while an L7 balancer terminates HTTP or gRPC and routes each request, which enables per-request balancing over long-lived connections, path-based routing, retries and header-based canaries. Health checks decide which backends get traffic: liveness checks tell the orchestrator to restart a hung process, readiness checks tell the balancer whether an instance can serve right now, and passive outlier detection ejects backends whose real responses are failing or slow. A check that only tests whether a port is open keeps routing to an instance that is up but broken, while a check that probes a shared dependency like the database can mark every backend unhealthy at once during a brief blip. The algorithm matters too: least-request or power-of-two-choices adapts to slow backends, while round-robin keeps feeding them.",
    voiceLineage: {
      primaryVoice: "Kelsey Hightower · Load Balancing",
      voiceId: "hightower-google-sre",
      traditionNote: "Follows the platform practice of treating traffic routing as a declarative, health-driven control loop that acts on the signals each application exposes about its own readiness."
    },
    typicalValues: [
      "Readiness probe every 5–10 s, marked unready after 2–3 consecutive failures; liveness thresholds looser so slow starts are not killed.",
      "Outlier ejection after 5 consecutive 5xx responses for 30 s, with a cap on the share of hosts ejectable at once (Envoy defaults to 10%).",
      "Least-request or power-of-two-choices for HTTP/2 and gRPC, where one connection carries many requests."
    ],
    implementationNotes: [
      "Expose a readiness endpoint that checks the instance's own ability to serve (warm caches, loaded config, free worker capacity) and a separate, cheap liveness endpoint.",
      "Keep shared dependencies out of readiness checks, or the balancer will drain the whole fleet when the database blips; handle those failures per request instead.",
      "Use an L7 balancer for gRPC and HTTP/2, since an L4 balancer pins all of a client's requests to one backend for the connection's lifetime.",
      "Cap how many hosts outlier detection may eject, and fail open by routing to all hosts if too many look unhealthy."
    ],
    antiPatterns: [
      "TCP-only health checks, so a deadlocked process with an open port keeps receiving its share of traffic.",
      "Deep health checks that call the database, so every instance fails readiness together and the service goes fully dark.",
      "Round-robin across backends of unequal speed, piling requests onto the slowest one.",
      "L4 balancing of long-lived gRPC connections, leaving new instances idle after a scale-out."
    ],
    triggerPhrases: [
      "load balancer keeps sending traffic to a broken pod",
      "readiness vs liveness probe",
      "grpc load balancing uneven",
      "health check endpoint design",
      "all pods marked unhealthy when the database blipped",
      "new instances get no traffic"
    ],
    companionTerms: ["service-circuit-breaker-bulkhead", "canary-blue-green-rollout"],
    relatedTerms: ["graceful-shutdown-connection-draining", "consistent-hashing-ring", "http-db-connection-pooling", "tail-latency-hedged-requests"],
    promptRule: "Balance HTTP/2 and gRPC at L7 with least-request, gate traffic on instance-local readiness checks plus outlier ejection, and keep shared dependencies out of health checks.",
    promptAvoid: "TCP-only health checks, database-probing readiness checks and L4 balancing of long-lived gRPC connections.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "Three pods behind an L7 balancer, one deadlocked with its port still open. What the health check tests decides whether a third of requests fail, almost none, or all of them.",
      nodes: [
        { id: "clients", label: "client requests", layer: "Clients" },
        { id: "lb", label: "L7 load balancer", layer: "Edge", defaultLatencyMs: 1 },
        { id: "pod1", label: "pod-1", layer: "Backend" },
        { id: "pod2", label: "pod-2 (deadlocked, port open)", layer: "Backend" },
        { id: "pod3", label: "pod-3", layer: "Backend" },
        { id: "db", label: "postgres primary", layer: "Database" }
      ],
      edges: [
        { from: "clients", to: "lb" },
        { from: "lb", to: "pod1" },
        { from: "lb", to: "pod2" },
        { from: "lb", to: "pod3" },
        { from: "pod1", to: "db" },
        { from: "pod2", to: "db" },
        { from: "pod3", to: "db" }
      ],
      scenarios: [
        {
          id: "tcp-check",
          label: "TCP port check, round-robin",
          nodeStates: { clients: "degraded", lb: "healthy", pod1: "healthy", pod2: "failed", pod3: "healthy", db: "healthy" },
          summaryMetric: { label: "Requests failing", value: "33% (pod-2 still gets its share)" },
          explanation: "The port accepts connections, so the check passes and round-robin keeps sending every third request to a process that never answers."
        },
        {
          id: "readiness-ejection",
          label: "Readiness endpoint plus outlier ejection",
          nodeStates: { clients: "healthy", lb: "healthy", pod1: "healthy", pod2: "skipped", pod3: "healthy", db: "healthy" },
          summaryMetric: { label: "Requests failing", value: "0.2% (pod-2 ejected after 5 errors)" },
          explanation: "pod-2 fails its readiness probe and passive ejection removes it after five consecutive errors; its liveness probe then triggers a restart."
        },
        {
          id: "deep-check",
          label: "Readiness pings the DB during a 4 s failover",
          nodeStates: { clients: "failed", lb: "degraded", pod1: "skipped", pod2: "skipped", pod3: "skipped", db: "replaying" },
          summaryMetric: { label: "Requests failing", value: "100% for 30 s (all pods marked unready)" },
          explanation: "Every pod's check fails at once, so the balancer drains the fleet; the database recovers in 4 s, but pods stay out until consecutive checks pass again."
        }
      ]
    }
  },
  {
    slug: "immutable-infrastructure-declarative-iac",
    term: "Immutable Infrastructure & Declarative IaC",
    aka: ["infrastructure as code", "immutable servers", "GitOps reconciliation", "golden images"],
    domain: "systems-design-infra",
    short: "Declare infrastructure in versioned code and replace servers instead of patching them, so production matches the repo.",
    definition: "Declarative infrastructure as code describes the desired end state of networks, clusters, databases and permissions in version-controlled files, and a tool such as Terraform, Pulumi or a Kubernetes controller computes and applies the difference between that state and reality. Immutable infrastructure applies the same idea to servers and containers: instead of logging in to patch or reconfigure a running machine, you build a new image with the change, roll it out, and destroy the old instances, so every running copy matches a known artifact. Together they make environments reproducible, changes reviewable as diffs, and rollback a redeploy of the previous version. GitOps closes the loop by having an agent continuously reconcile the live system to the repository, which also reverts manual drift.",
    voiceLineage: {
      primaryVoice: "Kelsey Hightower · Declarative Infrastructure",
      voiceId: "hightower-google-sre",
      traditionNote: "Reflects the cloud-native conviction that infrastructure should be described rather than operated by hand, with controllers continuously reconciling the running system toward the declared state."
    },
    typicalValues: [
      "Every production change lands as a reviewed pull request with the plan or diff attached.",
      "Drift detection on a schedule (a plan run every hour or day that should show no changes) or continuous GitOps reconciliation.",
      "Instance and node lifetimes of days to a few weeks; anything much older is a drift risk."
    ],
    implementationNotes: [
      "Keep state in a remote backend with locking and never apply from a laptop with local state.",
      "Run plan in CI on every pull request and apply only from the pipeline, with the plan reviewed alongside the code.",
      "Bake configuration into images at build time and pass only environment-specific values at deploy time.",
      "Split state into small stacks per service and environment so one apply cannot destroy unrelated resources, and protect stateful resources from deletion (prevent_destroy or equivalent)."
    ],
    antiPatterns: [
      "Hot-fixing production through the console or SSH, then losing the change on the next apply or instance replacement.",
      "Configuration management that mutates long-lived servers in place, so after a year no two servers are quite alike.",
      "One giant state file for every environment, where a typo in staging plans a destroy in production.",
      "Plain-text secrets committed to the IaC repository or stored unencrypted in state."
    ],
    triggerPhrases: [
      "someone changed it in the console",
      "servers drifted from config",
      "snowflake servers",
      "terraform plan shows unexpected changes",
      "set up gitops",
      "rebuild the environment from scratch",
      "infrastructure as code"
    ],
    companionTerms: ["canary-blue-green-rollout", "zero-trust-least-privilege"],
    relatedTerms: ["secret-rotation-workload-identity", "blue-green-wap-deploy", "graceful-shutdown-connection-draining", "zero-downtime-schema-migration"],
    promptRule: "Declare all infrastructure in version-controlled code applied only from CI, ship changes as new images rather than in-place patches, and reconcile drift continuously.",
    promptAvoid: "console or SSH hot-fixes, in-place server mutation and one shared state file across environments.",
    demoConfig: {
      archetype: "tree-hierarchy-split",
      caption: "A twelve-server web fleet managed three ways. Hand-patched servers diverge into configurations nobody can name; immutable images and declarative reconciliation keep production equal to the repo.",
      modes: [
        {
          id: "mutable",
          label: "Mutable servers, patched by hand",
          root: {
            label: "web fleet (12 servers)",
            value: "4 distinct configurations",
            children: [
              {
                label: "Built from the runbook",
                value: "6 servers",
                children: [
                  { label: "OpenSSL patched over SSH", value: "4 of 6" },
                  { label: "OpenSSL unpatched", value: "2 of 6" }
                ]
              },
              {
                label: "Rebuilt after an outage",
                value: "3 servers",
                badge: "hand-tuned",
                children: [{ label: "nginx worker count raised by hand", value: "not in any repo" }]
              },
              {
                label: "Autoscaled from an old image",
                value: "3 servers",
                badge: "stale",
                children: [{ label: "missing the timezone fix", value: "scheduled jobs run an hour late" }]
              }
            ]
          },
          reconciliationNote: "Nobody can say which configuration is correct, a patch audit means logging into every box, and the next scale-out clones the stale image again."
        },
        {
          id: "immutable",
          label: "Immutable images, rolling replace",
          root: {
            label: "web fleet (12 instances)",
            value: "1 image: web-a41f",
            children: [
              {
                label: "Zone A",
                value: "4 instances",
                children: [{ label: "image digest", value: "sha256:9c1e…" }]
              },
              { label: "Zone B", value: "4 instances" },
              { label: "Zone C", value: "4 instances" },
              { label: "Change path", value: "PR → image build → rolling replace", badge: "reviewed" }
            ]
          },
          reconciliationNote: "Every instance runs the same artifact built from a reviewed commit; a patch is a new image rolled across the fleet, and rollback redeploys the previous digest."
        },
        {
          id: "drift-caught",
          label: "Declarative, after a console hot-fix",
          root: {
            label: "nightly terraform plan",
            value: "1 change detected",
            children: [
              {
                label: "aws_security_group.web",
                value: "SSH from 0.0.0.0/0 added in the console",
                badge: "drift",
                children: [{ label: "GitOps action", value: "reverted to the repo state, alert raised" }]
              },
              { label: "aws_autoscaling_group.web", value: "no changes" },
              { label: "aws_db_instance.main", value: "no changes (deletion protected)" }
            ]
          },
          reconciliationNote: "A manual edit opened SSH to the internet; the scheduled plan flags it as drift and reconciliation restores the declared rule instead of letting it persist unnoticed."
        }
      ]
    }
  }
];
