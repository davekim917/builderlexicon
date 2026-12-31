import type { LexiconTerm } from '../types';

/** Systems Design, Distributed Infra & Reliability terms. Order must match this domain's rows in src/data/catalog.ts (tests/data.test.ts). */
export const SYSTEMS_DESIGN_INFRA_TERMS: LexiconTerm[] = [
  {
    slug: "service-slo-error-budget",
    term: "SLIs, SLOs & error budgets",
    aka: ["service level objective", "service level indicator", "error budget policy", "burn-rate alerting", "nines of availability"],
    domain: "systems-design-infra",
    short: "Measure user-visible success as an SLI, set an SLO below 100%, and spend the gap as a budget for releases and risk.",
    definition: "A service level indicator (SLI) is a ratio of good events to valid events measured as close to the user as possible, such as the share of HTTP requests that return a non-5xx response within 300 ms at the load balancer. A service level objective (SLO) sets a target for that ratio over a rolling window, for example 99.9% over 28 days, and the error budget is the remaining 0.1%: 1 failed request per 1,000, equivalent to about 40 minutes of full outage at steady traffic. Teams alert on burn rate, the speed at which the budget is being consumed, rather than on raw error spikes, and an agreed policy slows or freezes risky releases when the budget is spent. The target sits deliberately below 100% because users stop noticing improvements past a point, while every extra nine multiplies cost and slows delivery.",
    voiceLineage: {
      primaryVoice: "Google SRE · Service Level Objectives",
      voiceId: "hightower-google-sre",
      traditionNote: "Follows the site reliability practice of treating unreliability as a budget to spend deliberately on change, with product and operations agreeing on the target before an incident forces the question."
    },
    typicalValues: [
      "99.9% (about 40 minutes per 28 days at steady traffic) for most user-facing APIs; 99.99% only where every dependency underneath can support it.",
      "At steady traffic, page at 14.4× burn over 1 hour (2% of a 30-day budget) or 6× over 6 hours (5%), and open a ticket at 1× over 3 days (10%).",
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
      caption: "Budget math for five time-based availability targets. A 20-minute full outage fits the budget at 99% and blows it at 99.99%. A shorter window makes each incident weigh more.",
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
              { value: 0.5, display: "Ship with extra review", detail: "Another 20-minute outage would leave 10.4 minutes.", state: "warn" }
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
    term: "Wide events",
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
    term: "Circuit breakers & bulkhead isolation",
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
    term: "Backpressure in distributed systems",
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
      "Reactive Streams request(n) grants credit in elements. HTTP/2 flow-control windows, including those used by gRPC, count bytes per stream and connection.",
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
    term: "Raft consensus algorithm",
    aka: ["Raft consensus", "quorum replication", "leader election", "split-brain prevention"],
    domain: "systems-design-infra",
    short: "A majority quorum agrees on at most one leader per term and one ordered log, so a minority failure never causes split brain.",
    definition: "Consensus lets a group of nodes agree on a single sequence of values even when some crash or are cut off, and Raft does this by electing at most one leader per numbered term to append entries to a replicated log; an entry from the leader's current term commits, along with all earlier entries, once a majority stores it. A node that stops hearing heartbeats starts an election after a randomized timeout and wins only with a majority of votes from nodes whose logs are no more up to date than its own, ensuring at most one leader per term and preserving committed entries. Because both elections and commits need a majority, a cluster of 2f + 1 nodes tolerates f failures, and a partitioned minority, including a deposed old leader, can neither elect a leader nor commit writes. Systems such as etcd and Consul use this to hold locks, configuration and metadata that must never diverge.",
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
    promptRule: "Use an existing consensus system with an odd-sized voting group spread across failure domains, and fence every leader write with its term or lease token.",
    promptAvoid: "hand-rolled leader election, TTL locks without fencing tokens and two-node heartbeat failover.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "A five-node Raft group across three zones. A majority commits current-term entries and their predecessors, so the group survives two failures and an isolated old leader cannot commit new writes.",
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
          explanation: "The leader appends the term 7 entry and commits it once a majority has it on disk. Slower followers catch up without delaying the client."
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
          explanation: "n1 cannot reach a majority, so it cannot commit new writes; the four connected nodes elect n2 for term 8, and when n1 rejoins it sees the higher term and steps down."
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
    term: "Replication lag & read-your-writes",
    aka: ["read-your-own-writes", "stale replica reads", "monotonic reads", "session consistency guarantees"],
    domain: "systems-design-infra",
    short: "Async replicas trail the leader, so route a user's reads to fresh-enough copies or their own write seems to vanish.",
    definition: "With asynchronous leader-follower replication, followers apply the leader's write-ahead log anywhere from milliseconds to minutes behind, and a read served by a lagging follower returns data as it was before recent writes. The visible bug is that a user saves a change, the next page load hits a replica, and the change appears lost; a second request to a different replica can even show newer data and then older data, breaking monotonic reads. Read-your-writes consistency fixes the first problem by routing a user's reads to the leader or to any replica whose applied log position is at least the position returned by that write. Serving every read in a session from one replica, or carrying the highest position it has seen, fixes the second.",
    voiceLineage: {
      primaryVoice: "Martin Kleppmann · Replication",
      voiceId: "martin-kleppmann",
      traditionNote: "Follows the replication-centric view that eventual consistency is only a promise about the indefinite future, so applications must state which session guarantees they need right now."
    },
    typicalValues: [
      "Normal async lag from single-digit to hundreds of milliseconds, spiking to minutes during bulk loads, long transactions or replica restarts.",
      "Pin reads to the leader until the replica's replay position reaches the write's commit LSN.",
      "Alert when replica lag exceeds the window your read routing assumes, for example 1 s."
    ],
    implementationNotes: [
      "After each write commits, capture its log position (Postgres LSN or MySQL GTID) and keep it in the user's session or a cookie.",
      "Route a read to a replica only if its replay position (pg_last_wal_replay_lsn() in Postgres) is at or past the session's position; otherwise use the leader or wait and recheck.",
      "Carry the highest position seen, including on leader reads, to guarantee monotonic reads; pinning to one replica suffices only without leader fallback.",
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
    term: "Consistent hashing & virtual nodes",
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
    relatedTerms: ["data-skew-hot-partition", "partition-key-ordering-guarantee", "l7-load-balancing-health-checks", "raft-consensus-leader-election", "database-sharding-shard-key"],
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
    term: "Distributed tracing & context propagation",
    aka: ["W3C Trace Context", "traceparent header", "trace context propagation", "span links"],
    domain: "systems-design-infra",
    short: "Carry a trace id and parent span id across every hop, including queues, so one request's path stays one trace.",
    definition: "Distributed tracing records each unit of work as a span with a start time, duration and attributes, and stitches spans from different services into one trace by passing a trace id and parent span id with every outbound call. The W3C Trace Context standard carries this in a traceparent header, with tracestate for vendor data, and libraries such as OpenTelemetry inject it into HTTP and gRPC calls and extract it on the receiving side. Propagation breaks silently wherever context is not copied explicitly: message queues, thread pools, async callbacks, scheduled fan-outs and proxies that drop unknown headers, leaving orphaned partial traces. A child span can outlive its parent without extending it, and span links can connect work with multiple causes or separate traces.",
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
      "Inject trace context into message headers on publish and extract it on consume; use a span link when the consumer starts a separate trace.",
      "Wrap executors and async tasks with context-aware helpers so the active span crosses thread and coroutine boundaries.",
      "For head sampling, decide once at the root and honor the sampled flag downstream, so independent sampling decisions do not leave gaps in traces.",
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
    promptRule: "Propagate W3C trace context through every HTTP, gRPC, queue and async boundary, decide sampling once per trace, and use span links for batches or related work in separate traces.",
    promptAvoid: "per-service sampling, queues or proxies that drop traceparent and per-function span spam.",
    demoConfig: {
      archetype: "tree-hierarchy-split",
      caption: "One checkout request across five services and a queue. With context propagated the slow leg is obvious; when a hop drops traceparent, the slow call still shows, but the spans that explain it sit in another trace.",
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
          reconciliationNote: "Every hop carries traceparent, so the card-network call shows up as 84% of checkout latency, and the email worker's separate trace links back to the publish span."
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
                children: [{ label: "card-network API call", value: "1,040 ms" }]
              },
              {
                label: "orphaned traces elsewhere",
                value: "2 unrelated roots",
                badge: "disconnected",
                children: [
                  { label: "card-network server span", value: "trace 9d01…" },
                  { label: "email-worker", value: "trace c7e2…" }
                ]
              }
            ]
          },
          reconciliationNote: "The 1,040 ms card-network call is visible but not why it was slow, because the spans on the receiving side started new traces; the answer exists, just in traces nobody can find from this request."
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
                children: [{ label: "card-network API call", value: "1,040 ms; server span dropped by its own sampler" }]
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
    term: "Canary & blue-green deployments",
    aka: ["canary release", "progressive delivery", "staged rollout", "automated canary analysis"],
    domain: "systems-design-infra",
    short: "Ship a new version to a small traffic slice or an idle twin stack first, compare it to baseline, and roll back fast.",
    definition: "A canary release routes a small, rising share of production traffic (often 1%, then 5%, 25%, 50% and 100%) to a new version while the rest stays on the current one, and promotes only if the canary's error rate, latency and saturation stay within bounds of a concurrent baseline at each stage. A blue-green deployment runs the new version as a complete idle copy of the environment and moves the router from blue to green in one step, which keeps rollback to a single switch back. A canary limits how many users meet a bad build, while a one-step blue-green cutover exposes everyone at once and relies on fast rollback to shorten the impact. Both also require old and new versions to run side by side against the same database and message formats.",
    voiceLineage: {
      primaryVoice: "Kelsey Hightower · Progressive Delivery",
      voiceId: "hightower-google-sre",
      traditionNote: "Follows the platform view that deploys should be boring, reversible events driven by declarative config and health signals rather than heroic manual cutovers."
    },
    typicalValues: [
      "Canary steps of 1%, 5%, 25%, 50%, then 100%, with 10–30 minutes of bake time per step and longer for slow-burn signals.",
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
    term: "Chaos engineering",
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
    term: "CAP & PACELC consistency tradeoffs",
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
    relatedTerms: ["read-after-write-consistency", "outbox-pattern", "exactly-once-semantics", "consistent-hashing-ring", "optimistic-vs-pessimistic-locking"],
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
    term: "Zero-trust networking & least privilege",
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
    relatedTerms: ["service-account-oidc-workload-identity", "least-privilege-data-access", "least-privilege-tool-scoping", "webhook-hmac-replay-protection", "audit-trail-access-logging"],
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
          diffSummary: "+ allow spiffe://prod/ns/orders/sa/api to call payments.charges.create",
          severity: "compatible",
          failingChecks: [],
          downstreamImpact: "A compromised orders pod can create charges but cannot issue refunds, read stored cards or reach other services."
        },
        {
          id: "cidr-trust",
          label: "Allow all traffic from 10.0.0.0/8",
          diffSummary: "+ allow source 10.0.0.0/8 to call payments:*",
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
    term: "Tail latency amplification & hedged requests",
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
    term: "Cache stampede",
    aka: ["thundering herd on cache miss", "dogpile effect", "request coalescing", "probabilistic early expiration"],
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
    term: "Noisy neighbor problem",
    aka: ["per-tenant quotas", "tenant fairness", "shuffle sharding"],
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
    term: "Observability vs. monitoring: unknown unknowns",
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
    term: "L4/L7 load balancing & health checks",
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
    relatedTerms: ["graceful-shutdown-connection-draining", "consistent-hashing-ring", "http-db-connection-pooling", "tail-latency-hedged-requests", "high-availability"],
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
    term: "Immutable infrastructure & declarative IaC",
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
    relatedTerms: ["service-account-oidc-workload-identity", "blue-green-wap-deploy", "graceful-shutdown-connection-draining", "zero-downtime-schema-migration"],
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
              { label: "Change path", value: "PR, image build, rolling replace", badge: "reviewed" }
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
  },
  {
    slug: "split-brain-quorum-fencing",
    term: "Split-brain prevention",
    aka: ["split-brain mitigation", "fencing tokens", "quorum write safety", "zombie leader protection"],
    domain: "systems-design-infra",
    short: "Require a majority quorum for leadership and stamp writes with monotonic fencing tokens rejected by storage when stale.",
    definition: "Split brain happens when a network partition or long pause leaves two nodes believing they hold the leader role at the same time, so both mutate shared state and corrupt data. Quorum protocols ensure only one partition can elect a new leader, yet a deposed leader paused by garbage collection or kernel stall can still wake up and send a stale write after a replacement has taken over. Fencing closes that gap by issuing a strictly increasing token on every lock grant or election term and requiring the downstream storage service to reject any write carrying a token lower than the highest one it has already seen. Safe leader-based architectures enforce fencing at the resource being mutated rather than trusting the caller to notice its own lease expired.",
    voiceLineage: {
      primaryVoice: "Martin Kleppmann · Fencing & Quorums",
      voiceId: "martin-kleppmann",
      traditionNote: "Draws on the distributed-systems principle that process pauses make client-side lease checks unsafe unless the storage tier independently validates monotonic fencing tokens."
    },
    typicalValues: [
      "Monotonic 64-bit term or epoch numbers issued by etcd, ZooKeeper (zxid), or Consul on every leadership transition.",
      "Majority quorum size floor(N/2) + 1 across odd-sized clusters (3 or 5 nodes) spanning distinct fault domains.",
      "Storage-layer atomic compare-and-set checks adding sub-millisecond overhead per guarded write."
    ],
    implementationNotes: [
      "Attach the coordinator's monotonic revision or epoch number to every storage write and check token >= max_seen_token atomically on the server.",
      "Do not rely solely on client-side lease expiration checks, because a pause can occur between checking the lease and transmitting the packet.",
      "Use conditional object writes (If-Match or generation checks) or database row-version guards when retrofitting fencing onto existing storage.",
      "Pair quorum election with STONITH or network-level isolation only as defense in depth, never as a substitute for server-side token validation."
    ],
    antiPatterns: [
      "Using a Redis SET NX PX lock without passing a monotonic token to the target database, leaving zombie writers free to overwrite newer state.",
      "Running a two-node active-passive cluster where each node promotes itself on missed heartbeats, guaranteeing dual primaries on any link flap.",
      "Validating the fencing token inside application middleware instead of inside the atomic write path of the storage engine.",
      "Resetting epoch counters to zero on coordinator restart, which lets stale tokens appear newer than historical state."
    ],
    triggerPhrases: [
      "zombie leader overwrote newer data after gc pause",
      "prevent split brain on failover",
      "redis distributed lock unsafe",
      "fencing token storage check",
      "two primaries writing at the same time",
      "how to stop stale leader writes"
    ],
    companionTerms: ["raft-consensus-leader-election", "leader-lease-clock-drift"],
    relatedTerms: ["idempotent-producer-fencing", "object-storage-eventual-consistency-etags", "cap-pacelc-tradeoffs", "optimistic-vs-pessimistic-locking"],
    promptRule: "Elect leaders with a majority quorum and validate a strictly increasing fencing token atomically inside the storage layer on every leader write.",
    promptAvoid: "client-only lease checks, unfenced Redis TTL locks and two-node heartbeat failover.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "Leader A pauses for a 15 s GC stop while Leader B wins term 34 and writes to storage. Only a storage-enforced fencing token stops the delayed packet from corrupting state.",
      nodes: [
        { id: "coord", label: "consensus lock service", layer: "Control" },
        { id: "nodeA", label: "old leader A (token 33, GC paused)", layer: "Compute" },
        { id: "nodeB", label: "new leader B (token 34)", layer: "Compute" },
        { id: "gate", label: "storage fencing check", layer: "Guard" },
        { id: "store", label: "shared ledger table", layer: "Storage" }
      ],
      edges: [
        { from: "coord", to: "nodeA" },
        { from: "coord", to: "nodeB" },
        { from: "nodeA", to: "gate" },
        { from: "nodeB", to: "gate" },
        { from: "gate", to: "store" }
      ],
      scenarios: [
        {
          id: "unfenced",
          label: "TTL lock only, no fencing token",
          nodeStates: { coord: "healthy", nodeA: "degraded", nodeB: "healthy", gate: "skipped", store: "failed" },
          summaryMetric: { label: "Ledger state", value: "corrupted (token 33 overwrote token 34)" },
          explanation: "Node A checked its lease before the GC pause, then woke up and flushed its write straight to storage, silently clobbering Node B's newer commit."
        },
        {
          id: "fenced",
          label: "Monotonic fencing token enforced at storage",
          nodeStates: { coord: "healthy", nodeA: "failed", nodeB: "healthy", gate: "healthy", store: "healthy" },
          summaryMetric: { label: "Stale write outcome", value: "rejected (33 < max seen 34)" },
          explanation: "Storage records max_token = 34 when Node B writes; when Node A's delayed packet arrives with token 33, the atomic guard rejects it with zero corruption."
        },
        {
          id: "minority-partition",
          label: "Network partition isolates old leader",
          nodeStates: { coord: "healthy", nodeA: "failed", nodeB: "healthy", gate: "healthy", store: "healthy" },
          summaryMetric: { label: "Active writers", value: "1 (quorum advances to token 34)" },
          explanation: "The majority partition elects Node B with token 34; even if Node A still has a route to storage, its token 33 writes fail immediately."
        }
      ]
    }
  },
  {
    slug: "leader-lease-clock-drift",
    term: "Leader lease",
    aka: ["leader leases", "clock skew bounds", "monotonic clock timers", "time uncertainty intervals"],
    domain: "systems-design-infra",
    short: "Measure lease durations with monotonic clocks and bound clock drift explicitly, or an NTP jump creates overlapping leaders.",
    definition: "A leader lease lets an elected node serve linearizable local reads for a bounded time window without contacting a quorum on every request, as long as no other node can become leader before that lease expires. Because physical quartz oscillators drift and NTP daemons can step wall-clock time backward or forward, comparing wall-clock timestamps across hosts cannot safely prove that one lease ended before another began. Production lease implementations measure elapsed durations exclusively with monotonic clocks, pad expiration margins for worst-case clock drift rate and scheduling pauses, or bound global clock uncertainty directly using specialized time hardware as in TrueTime. When drift exceeds the safety margin, the system must fall back to quorum read-index confirmation rather than risk serving stale reads.",
    voiceLineage: {
      primaryVoice: "Martin Kleppmann · Distributed Clocks",
      voiceId: "martin-kleppmann",
      traditionNote: "Reflects the systems discipline of treating physical clocks as unreliable sensors with bounded uncertainty rather than exact global truth."
    },
    typicalValues: [
      "Commodity crystal drift of 50–200 ppm (up to ~17 seconds per day without synchronization) and typical NTP skew of 5–100 ms.",
      "Lease duration set shorter than election timeout (for example, lease 600 ms vs 1,000 ms election timeout) to absorb drift and scheduling jitter.",
      "TrueTime-style commit-wait uncertainty intervals around 1–7 ms when backed by atomic and GPS references."
    ],
    implementationNotes: [
      "Use CLOCK_MONOTONIC or language monotonic timers for all lease timeouts and heartbeats; reserve wall clocks strictly for display timestamps.",
      "Configure NTP slewing (adjusting clock rate gradually) rather than stepping on cluster nodes, and monitor clock offset as a first-class alert.",
      "Step down proactively if local process stall detection sees a pause larger than half the remaining lease margin.",
      "Prefer Raft ReadIndex (a lightweight heartbeat quorum check) over pure time-based leases when clock drift cannot be tightly bounded."
    ],
    antiPatterns: [
      "Computing lease expiry with Date.now() or System.currentTimeMillis(), where a 2-second NTP step extends or prematurely expires leadership.",
      "Assuming NTP keeps all cloud VMs synchronized within 1 millisecond without measuring actual offset spikes during VM live migration.",
      "Setting lease duration equal to election timeout with zero safety margin for clock drift rate or kernel scheduling pauses.",
      "Serving local lease reads on a node that lost quorum connectivity without verifying its monotonic deadline has not elapsed."
    ],
    triggerPhrases: [
      "ntp clock jump broke leader election",
      "leader lease stale reads",
      "clock skew across nodes",
      "wall clock vs monotonic clock timeout",
      "truetime commit wait",
      "how safe are lease reads in raft"
    ],
    companionTerms: ["split-brain-quorum-fencing", "vector-clocks-lamport-timestamps"],
    relatedTerms: ["raft-consensus-leader-election", "cap-pacelc-tradeoffs", "replication-lag-read-your-writes", "multi-region-active-active-vs-passive"],
    promptRule: "Measure lease durations with monotonic clocks, leave explicit safety margins for drift and pauses, or use quorum ReadIndex when clock bounds are uncertain.",
    promptAvoid: "wall-clock lease expiry math, unmonitored NTP steps and zero-margin lease timeouts.",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "Three lease-read strategies tested against real host anomalies. Wall-clock math breaks on a routine NTP step; ReadIndex trades one RTT for clock independence.",
      rowLabels: ["Normal steady state", "NTP step backward 2 s", "1.5 s VM pause / GC stall", "Clock drift 200 ppm + jitter"],
      colLabels: ["Wall-clock lease", "Monotonic lease (with margin)", "Quorum ReadIndex"],
      colorScale: "status",
      modes: [
        {
          id: "safety",
          label: "Linearizability safety",
          cells: [
            [
              { value: 1, display: "Safe", detail: "Clocks happen to agree while NTP is calm." },
              { value: 1, display: "Safe", detail: "Monotonic timer expires before follower election can complete." },
              { value: 1, display: "Safe", detail: "Quorum confirms leadership before serving the read." }
            ],
            [
              { value: 0, display: "Stale read", detail: "Backward wall-clock step extends old leader's lease by 2 s after a new leader is elected.", state: "warn" },
              { value: 1, display: "Safe", detail: "Monotonic clock ignores wall-clock adjustments completely." },
              { value: 1, display: "Safe", detail: "Independent of local clock jumps." }
            ],
            [
              { value: 0, display: "Stale read", detail: "Paused leader wakes up and serves reads before noticing expiry.", state: "warn" },
              { value: 0.5, display: "At risk if > margin", detail: "Safe only if stall stays shorter than election timeout minus lease duration.", state: "warn" },
              { value: 1, display: "Safe", detail: "Heartbeat round fails to reach quorum if a new term started." }
            ],
            [
              { value: 0, display: "Overlap risk", detail: "Unbounded skew lets two nodes believe their leases overlap.", state: "warn" },
              { value: 1, display: "Safe within bound", detail: "Drift factor (1 + rho) applied to lease expiry math holds under 200 ppm." },
              { value: 1, display: "Safe", detail: "Does not rely on synchronized clock rates." }
            ]
          ],
          summaryReadout: { label: "Clock-independent option", value: "Quorum ReadIndex (0 clock assumptions)" }
        },
        {
          id: "latency",
          label: "Read latency cost",
          cells: [
            [
              { value: 0.2, display: "0 RTT (local)", detail: "Fast, but fragile whenever clocks misbehave." },
              { value: 0.2, display: "0 RTT (local)", detail: "Serves directly from leader memory while lease is valid." },
              { value: 1.5, display: "1 quorum RTT", detail: "Batched heartbeat round trip across AZs (typically 1–3 ms)." }
            ],
            [
              { value: 0.2, display: "0 RTT (unsafe)", detail: "Fast stale answers are worse than a 2 ms delay.", state: "warn" },
              { value: 0.2, display: "0 RTT (local)", detail: "Unaffected by NTP step." },
              { value: 1.5, display: "1 quorum RTT", detail: "Steady latency unaffected by clock steps." }
            ],
            [
              { value: 1500, display: "1.5 s stall + stale", detail: "Client waits through stall then gets stale data.", state: "warn" },
              { value: 1500, display: "Lease expires, redirects", detail: "After stall, monotonic check forces leader step-down or refresh." },
              { value: 1502, display: "Fails fast on new term", detail: "Quorum rejects stale leader immediately after stall." }
            ],
            [
              { value: 0.2, display: "0 RTT (unsafe)", detail: "No drift margin baked into timeout.", state: "warn" },
              { value: 0.2, display: "0 RTT (tighter renewal)", detail: "Shorter effective lease increases background heartbeat frequency slightly." },
              { value: 1.5, display: "1 quorum RTT", detail: "Predictable 1 RTT cost regardless of oscillator drift." }
            ]
          ],
          summaryReadout: { label: "Typical intra-region ReadIndex cost", value: "1–3 ms batched RTT" }
        }
      ]
    }
  },
  {
    slug: "vector-clocks-lamport-timestamps",
    term: "Lamport timestamps & vector clocks",
    aka: ["Lamport logical clocks", "vector clocks", "version vectors", "causal ordering"],
    domain: "systems-design-infra",
    short: "Track causality with logical counters instead of wall clocks so concurrent conflicts are detected, not silently lost.",
    definition: "Physical wall clocks on independent servers cannot reliably tell whether event A happened before event B or both occurred concurrently. A Lamport timestamp fixes causal ordering with a single integer counter incremented on each local event and updated to max(local, received) + 1 on every message, producing a total order when paired with a node ID, though it cannot distinguish causally related events from concurrent ones. Vector clocks (and per-replica version vectors) maintain an array of counters, one per replica, so comparing two vectors reveals strictly whether one supersedes the other or whether they diverged concurrently and must be merged. Leaderless and multi-leader stores use version vectors or dotted version vectors to preserve concurrent siblings instead of silently losing writes under last-writer-wins.",
    voiceLineage: {
      primaryVoice: "Martin Kleppmann · Logical Time",
      voiceId: "martin-kleppmann",
      traditionNote: "Follows the distributed-data distinction that causality is a logical partial order tracked by version vectors, whereas wall-clock ordering discards concurrent updates."
    },
    typicalValues: [
      "Lamport timestamp overhead: one 64-bit integer plus node ID per message.",
      "Version vector size: O(R) entries where R is the number of replicas (usually 3–9), not O(clients).",
      "Dotted version vectors bound metadata size when millions of ephemeral clients write concurrently."
    ],
    implementationNotes: [
      "Key version vectors by replica ID rather than client ID so metadata stays bounded as clients churn.",
      "Return the current causal context (version vector) on every read and require callers to echo it back on subsequent writes.",
      "Handle detected concurrent siblings explicitly with domain merge rules (such as set union) or CRDTs instead of falling back to wall-clock LWW.",
      "Use hybrid logical clocks (HLC) when you need both causal monotonicity and timestamps close to physical time for range queries."
    ],
    antiPatterns: [
      "Using wall-clock last-writer-wins (LWW) on multi-master writes, which silently drops concurrent updates whenever a host clock runs slightly slow.",
      "Tracking one vector-clock slot per client ID in a consumer app, causing unbounded metadata growth.",
      "Assuming a higher Lamport timestamp proves event B causally depended on event A, when the two events may have been concurrent.",
      "Dropping the read context before issuing an update, which makes every sequential edit look concurrent with itself."
    ],
    triggerPhrases: [
      "detect concurrent writes without wall clocks",
      "last writer wins silently dropped updates",
      "lamport timestamp vs vector clock",
      "causal ordering across replicas",
      "version vector siblings conflict",
      "hybrid logical clock"
    ],
    companionTerms: ["crdt-conflict-free-replication", "leader-lease-clock-drift"],
    relatedTerms: ["cap-pacelc-tradeoffs", "merkle-tree-anti-entropy-sync", "replication-lag-read-your-writes", "multi-region-active-active-vs-passive"],
    promptRule: "Track causality with replica-keyed version vectors or HLCs, echo causal context from reads to writes, and merge concurrent siblings explicitly.",
    promptAvoid: "wall-clock last-writer-wins for concurrent edits, client-keyed vector clocks and treating Lamport order as causality.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "Two users edit the same shared cart on different replicas while partitioned. Wall-clock LWW silently drops an item; version vectors detect concurrency and preserve both.",
      leftTable: {
        name: "replica_writes (cart_42 during partition)",
        columns: ["replica", "wall_clock", "lamport", "version_vec", "cart_value"],
        rows: [
          ["R1 (base)", "12:00:00.000", "1@R1", "{R1:1, R2:0}", "[milk]"],
          ["R1 (add eggs)", "12:00:01.050", "2@R1", "{R1:2, R2:0}", "[milk, eggs]"],
          ["R2 (add bread)", "12:00:01.010", "2@R2", "{R1:1, R2:1}", "[milk, bread]"]
        ]
      },
      modes: [
        {
          id: "lww",
          label: "Wall-clock LWW",
          sqlSnippet: "-- pick row with highest physical timestamp (R2 clock is 40 ms slow)\nSELECT cart_value FROM replica_writes\nORDER BY wall_clock DESC LIMIT 1;",
          outputColumns: ["resolved_cart", "lost_update"],
          outputRows: [["[milk, eggs]", "bread silently lost"]],
          status: "error",
          metricReadout: { label: "Concurrent write outcome", value: "1 item silently dropped" },
          highlightRows: [0]
        },
        {
          id: "lamport",
          label: "Lamport timestamp total order",
          sqlSnippet: "-- deterministic tie-break (2@R2 > 2@R1), still cannot detect concurrency\nSELECT cart_value, lamport FROM replica_writes\nORDER BY lamport DESC LIMIT 1;",
          outputColumns: ["resolved_cart", "concurrency_detected"],
          outputRows: [["[milk, bread]", "no (eggs overwritten)"]],
          status: "warn",
          metricReadout: { label: "Deterministic order", value: "yes, but concurrency is hidden" },
          highlightRows: [0]
        },
        {
          id: "version-vector",
          label: "Version vector comparison + merge",
          sqlSnippet: "-- {R1:2, R2:0} || {R1:1, R2:1} neither dominates -> merge siblings\nSELECT array_union(r1.cart, r2.cart) AS merged_cart,\n       '{R1:2, R2:1}' AS new_vector;",
          outputColumns: ["resolved_cart", "new_vector"],
          outputRows: [["[milk, eggs, bread]", "{R1:2, R2:1}"]],
          status: "ok",
          metricReadout: { label: "Lost updates", value: "0 (both items preserved)" },
          highlightRows: [0]
        }
      ]
    }
  },
  {
    slug: "crdt-conflict-free-replication",
    term: "Conflict-free replicated data type (CRDT)",
    aka: ["conflict-free replicated data types", "state-based CRDTs", "operation-based CRDTs", "strong eventual consistency"],
    domain: "systems-design-infra",
    short: "Replicate state across offline or multi-region nodes so replicas merge concurrent updates automatically without a lock.",
    definition: "A conflict-free replicated data type (CRDT) lets replicas that have applied the same set of updates converge to the same state without a central coordinator, as long as its delivery rules are met. State-based CRDTs (CvRDTs) exchange full or delta states through a merge that is commutative, associative and idempotent, so duplicate or reordered messages are harmless, but lost deltas must be resent or covered by a later state sync; operation-based CRDTs (CmRDTs) ship compact operations that commute when concurrent, so they need reliable delivery, exactly once per replica and usually in causal order. Common building blocks include grow-only and PN counters, observed-remove sets (OR-Set), and sequence CRDTs (RGA, YATA) used in collaborative editors and local-first apps. CRDTs guarantee strong eventual consistency for local merges, but they cannot enforce global invariants that span records, such as preventing a bank balance from dropping below zero during a partition.",
    voiceLineage: {
      primaryVoice: "Martin Kleppmann · Conflict-Free Replication",
      voiceId: "martin-kleppmann",
      traditionNote: "Reflects the local-first and distributed-data school showing that automatic lossless convergence is achievable whenever application semantics can be cast as monotonic lattice merges."
    },
    typicalValues: [
      "Delta-state CRDTs cut network payloads by 10–100× compared to shipping full CvRDT state on every sync.",
      "Tombstone overhead in OR-Sets and text CRDTs requires periodic garbage collection once all replicas confirm causal stability.",
      "Zero cross-region coordination RTT on local writes; convergence happens asynchronously in milliseconds to seconds."
    ],
    implementationNotes: [
      "Use delta-state CRDTs (or proven libraries like Automerge or Yjs) rather than naive full-state broadcasts on large documents.",
      "Verify which invariants are truly local vs global; keep financial balances, unique usernames, and inventory decrements on consensus or single-leader paths.",
      "Plan tombstone compaction early so deleted items in sets and collaborative text buffers do not leak memory indefinitely.",
      "Test merge laws with property-based fuzzing across random reorderings, duplicates, and multi-way partitions."
    ],
    antiPatterns: [
      "Using a CRDT PN-Counter to enforce a non-negative inventory or wallet balance across partitioned regions, which allows silent overselling.",
      "Shipping full state-based CRDT snapshots over mobile networks on every keystroke instead of delta mutations.",
      "Assuming a Last-Writer-Wins Register preserves concurrent edits to sibling fields inside a single JSON blob.",
      "Using raw UDP or unordered queues without the reliable delivery, ordering and deduplication the CmRDT needs."
    ],
    triggerPhrases: [
      "collaborative editing offline merge",
      "conflict free replicated data type",
      "multi-region active-active counter",
      "local-first sync without a lock server",
      "or-set vs lww register",
      "can crdts enforce inventory limits"
    ],
    companionTerms: ["vector-clocks-lamport-timestamps", "cap-pacelc-tradeoffs"],
    relatedTerms: ["merkle-tree-anti-entropy-sync", "gossip-protocol-membership", "multi-region-active-active-vs-passive", "replication-lag-read-your-writes"],
    promptRule: "Use delta-state CRDTs or deliver operations reliably with the ordering and deduplication each CRDT needs. Reserve consensus for global cross-record invariants.",
    promptAvoid: "CRDTs for non-negative financial/inventory invariants, full-state keystroke broadcasts and uncompacted tombstones.",
    demoConfig: {
      archetype: "architecture-tradeoff-dial",
      caption: "Four replication approaches for shared mutable state. CRDTs excel at offline and local-first convergence, while strict invariants still need coordination.",
      axes: ["Offline & local write speed", "Lossless automatic merge", "Network efficiency", "Global invariant safety", "Implementation simplicity"],
      options: [
        { id: "delta-cvrdt", label: "Delta-state CRDT (OR-Set / RGA)", scores: [95, 95, 85, 25, 45], bestFor: "Collaborative docs, offline-first mobile state and multi-region counters or sets.", avoidWhen: "Business rules forbid concurrent overdrafts or duplicate unique keys." },
        { id: "cmrdt", label: "Operation-based CRDT (causal broadcast)", scores: [95, 95, 95, 25, 35], bestFor: "High-frequency keystroke or canvas edits over reliable causal channels.", avoidWhen: "The delivery layer cannot prevent lost updates, duplicate application or ordering violations." },
        { id: "lww-reg", label: "LWW-Element-Set / timestamp register", scores: [95, 35, 90, 20, 85], bestFor: "Presence indicators, user preferences or telemetry where overwriting a stale value is harmless.", avoidWhen: "Concurrent edits must both be retained rather than letting one silently win." },
        { id: "consensus-coord", label: "Single-leader / Raft coordination", scores: [20, 85, 70, 100, 75], bestFor: "Ledgers, seat reservations and uniqueness constraints that must never violate an invariant.", avoidWhen: "Clients must edit offline or require sub-5 ms local writes on every continent." }
      ],
      presets: [
        { id: "offline-doc", label: "Offline-capable collaborative document", recommendedOptionId: "delta-cvrdt", rationale: "Edits made on planes or spotty links merge losslessly via compact deltas without requiring a live coordinator." },
        { id: "presence", label: "Last-seen presence & profile settings", recommendedOptionId: "lww-reg", rationale: "Simple timestamp-wins semantics keep bandwidth and code minimal when losing an intermediate update is acceptable." },
        { id: "ledger", label: "Non-negative wallet balance", recommendedOptionId: "consensus-coord", rationale: "CRDTs cannot stop two partitions from spending the same dollar; coordination is required to preserve the invariant." }
      ]
    }
  },
  {
    slug: "gossip-protocol-membership",
    term: "Gossip protocols & cluster membership (SWIM)",
    aka: ["SWIM membership protocol", "epidemic dissemination", "decentralized failure detection", "gossip convergence"],
    domain: "systems-design-infra",
    short: "Spread membership peer-to-peer in O(log N) rounds at constant bandwidth, using indirect probes to stop false alarms.",
    definition: "A gossip protocol disseminates cluster membership, topology, or configuration metadata by having each node periodically exchange state with a small random subset of peers, spreading updates across N nodes in O(log N) rounds with constant per-node message load. In contrast to centralized heartbeats or all-to-all mesh pings that collapse under O(N) or O(N²) traffic, SWIM-style membership separates failure detection from dissemination and piggybacks membership changes onto ping/ack packets. When a direct probe times out, the probing node asks k random peers to run indirect probes and marks the target as Suspect rather than immediately Dead, preventing brief asymmetric network blips or local packet loss from triggering cascading node evictions. Gossip offers high availability and massive scale, at the cost of eventual convergence rather than linearizable membership.",
    voiceLineage: {
      primaryVoice: "Martin Kleppmann · Epidemic Dissemination",
      voiceId: "martin-kleppmann",
      traditionNote: "Draws on decentralized systems engineering where scalable peer-to-peer membership trades instant global agreement for bounded per-node bandwidth and resilience to partial partitions."
    },
    typicalValues: [
      "Fanout of 2–3 random peers per 200–1,000 ms gossip interval converges across 1,000 nodes in roughly 10–15 rounds (~2–5 seconds).",
      "Indirect probe count k = 3 peers before transitioning a node from Alive to Suspect.",
      "Suspicion timeout scaled to O(log N) gossip intervals (often 4–8× probe period) so healthy nodes can refute false suspicions."
    ],
    implementationNotes: [
      "Include an explicit Suspect state with incarnation numbers so a slow but alive node can refute premature failure reports before eviction.",
      "Piggyback membership updates onto probe messages and prioritize newer events so dissemination stays bounded without extra RPC storms.",
      "Do not use gossip membership as a consensus primitive for leader election; pair it with Raft/etcd for strict single-leader ownership.",
      "Monitor gossip convergence lag, refutation rates, and protocol message drop counts to catch asymmetric network partitions early."
    ],
    antiPatterns: [
      "All-to-all heartbeats in clusters beyond a few dozen nodes, which saturate NICs and CPU with O(N²) packets.",
      "Declaring a peer Dead after one missed direct ping, causing healthy nodes behind a transient local packet drop to flap out of the ring.",
      "Treating gossip views as strongly consistent, so two nodes simultaneously assume they own the same primary shard.",
      "Stuffing large application payloads into gossip messages instead of small versioned metadata digests."
    ],
    triggerPhrases: [
      "heartbeat traffic exploded as cluster grew",
      "false positive node failure detection",
      "swim gossip protocol indirect probes",
      "how does consul or cassandra track cluster membership",
      "node flapping in service discovery",
      "decentralized cluster membership"
    ],
    companionTerms: ["merkle-tree-anti-entropy-sync", "consistent-hashing-ring"],
    relatedTerms: ["crdt-conflict-free-replication", "raft-consensus-leader-election", "split-brain-quorum-fencing", "cell-based-architecture-blast-radius"],
    promptRule: "Use SWIM-style gossip with indirect probes and a Suspect refutation window for large-scale membership, and keep strict leader election in consensus.",
    promptAvoid: "all-to-all O(N²) heartbeats, single-ping eviction without suspicion and using gossip for linearizable locks.",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "Scaling cluster membership from 10 to 10,000 nodes. All-to-all pings explode quadratically; SWIM gossip keeps per-node traffic flat while converging in O(log N) rounds.",
      rowLabels: ["10 nodes", "100 nodes", "1,000 nodes", "10,000 nodes"],
      colLabels: ["All-to-all heartbeats (msgs/s/node)", "SWIM gossip (msgs/s/node)", "SWIM convergence (rounds)"],
      colorScale: "status",
      modes: [
        {
          id: "healthy-network",
          label: "Steady-state scaling",
          cells: [
            [
              { value: 18, display: "18/s", detail: "Manageable at 10 nodes." },
              { value: 4, display: "4/s", detail: "Constant probe + gossip rate." },
              { value: 4, display: "~4 rounds", detail: "Under 1 s at 200 ms period." }
            ],
            [
              { value: 198, display: "198/s", detail: "Noticeable background chatter." },
              { value: 4, display: "4/s", detail: "Unchanged per-node load." },
              { value: 7, display: "~7 rounds", detail: "About 1.4 s to reach all peers." }
            ],
            [
              { value: 1998, display: "1,998/s", detail: "Starts starving application traffic.", state: "warn" },
              { value: 4, display: "4/s", detail: "Constant O(1) bandwidth per node." },
              { value: 10, display: "~10 rounds", detail: "About 2.0 s across 1,000 nodes." }
            ],
            [
              { value: 19998, display: "19,998/s", detail: "Control plane collapses under O(N²) packets.", state: "warn" },
              { value: 4, display: "4/s", detail: "Still constant O(1) per node." },
              { value: 14, display: "~14 rounds", detail: "About 2.8 s across 10,000 nodes." }
            ]
          ],
          summaryReadout: { label: "SWIM per-node overhead at 10k nodes", value: "O(1) constant vs O(N) all-to-all" }
        },
        {
          id: "packet-loss",
          label: "2% local link packet loss",
          cells: [
            [
              { value: 0.5, display: "Low false evictions", detail: "Multiple retries absorb isolated drops." },
              { value: 0.01, display: "Near-zero false evictions", detail: "Indirect probes through 3 peers bypass the lossy link." },
              { value: 5, display: "~5 rounds", detail: "Suspect refutation clears within 1 s." }
            ],
            [
              { value: 2, display: "Frequent flaps", detail: "Heartbeats collide with retransmits.", state: "warn" },
              { value: 0.01, display: "Near-zero false evictions", detail: "Target refutes Suspect state with higher incarnation." },
              { value: 8, display: "~8 rounds", detail: "Stable membership despite asymmetric loss." }
            ],
            [
              { value: 12, display: "Flap storm", detail: "Spurious removals trigger cascading rebalances.", state: "warn" },
              { value: 0.02, display: "Near-zero false evictions", detail: "Suspicion window absorbs 1–2 s GC pauses." },
              { value: 11, display: "~11 rounds", detail: "Only truly dead nodes transition to Dead." }
            ],
            [
              { value: 80, display: "Cluster meltdown", detail: "False detections overwhelm cluster coordinator.", state: "warn" },
              { value: 0.02, display: "Near-zero false evictions", detail: "Lifeguard-style local health multiplier prevents self-inflicted blame." },
              { value: 15, display: "~15 rounds", detail: "Membership stays calm under partial loss." }
            ]
          ],
          summaryReadout: { label: "False failure rate with indirect probes", value: "< 0.02% even at 2% link loss" }
        }
      ]
    }
  },
  {
    slug: "merkle-tree-anti-entropy-sync",
    term: "Anti-entropy using Merkle trees",
    aka: ["Merkle hash trees", "anti-entropy repair", "logarithmic replica reconciliation", "hash-tree diffing"],
    domain: "systems-design-infra",
    short: "Compare hierarchical range hashes across replicas so divergent records are pinpointed and synced in O(log N) bandwidth.",
    definition: "In eventually consistent and leaderless databases, missed writes or brief node outages cause replicas to drift silently over time; anti-entropy is the background process that detects and repairs those differences. Scanning and shipping every row across replicas wastes network and disk I/O proportional to total dataset size even when only a handful of keys differ. A Merkle tree hashes leaf key ranges and recursively hashes pairs of child digests up to a single root hash, so two identical replicas verify agreement in one root comparison and divergent replicas descend only the mismatched branches in O(log N) round trips. Systems such as Dynamo, Cassandra, and Git use hash trees to localize repair traffic strictly to changed partitions, while pairing them with incremental repair so stable ranges are not re-hashed endlessly.",
    voiceLineage: {
      primaryVoice: "Martin Kleppmann · Anti-Entropy Repair",
      voiceId: "martin-kleppmann",
      traditionNote: "Follows the storage-replication practice of treating background reconciliation as mandatory hygiene whose network cost should scale with differences rather than total data volume."
    },
    typicalValues: [
      "Tree depth of 15–20 levels (32k–1M leaf buckets) balances memory footprint against repair granularity.",
      "Network transfer for reconciling 1 divergent key in a 100M-key shard drops from gigabytes to a few kilobytes of branch hashes.",
      "Anti-entropy repair scheduled within gc_grace_seconds (commonly every 1–7 days) before tombstones expire."
    ],
    implementationNotes: [
      "Run anti-entropy repair strictly inside the tombstone retention window so deleted keys do not resurrect as zombies.",
      "Use incremental repair or immutable SSTable markers so already-reconciled cold data is not re-hashed on every cycle.",
      "Throttle tree-building disk reads and streaming bandwidth so background repair does not degrade foreground p99 latency.",
      "Remember that changing partition boundaries (adding nodes without aligned vnode ranges) forces Merkle tree rebuilds."
    ],
    antiPatterns: [
      "Skipping periodic anti-entropy repairs and assuming read-repair alone catches cold keys that are rarely read.",
      "Building ultra-shallow Merkle trees over multi-terabyte shards, where one mismatched leaf forces streaming gigabytes of identical rows.",
      "Running full-cluster repair simultaneously across all replicas, saturating disk IOPS and causing foreground timeouts.",
      "Expiring deletion tombstones before anti-entropy completes, bringing deleted records back from lagging replicas."
    ],
    triggerPhrases: [
      "replicas drifted out of sync",
      "how does cassandra repair work",
      "compare large datasets across nodes without shipping all rows",
      "deleted rows came back after node recovery",
      "merkle tree anti entropy",
      "repair saturates disk io"
    ],
    companionTerms: ["gossip-protocol-membership", "vector-clocks-lamport-timestamps"],
    relatedTerms: ["crdt-conflict-free-replication", "consistent-hashing-ring", "lsm-tree-vs-b-tree-storage", "replication-lag-read-your-writes"],
    promptRule: "Reconcile drifted replicas with throttled, incremental Merkle-tree anti-entropy well inside the tombstone retention window.",
    promptAvoid: "relying on read-repair alone, unthrottled full-range scans and expiring tombstones before repair finishes.",
    demoConfig: {
      archetype: "tree-hierarchy-split",
      caption: "Comparing a 10M-key shard across Replica A and Replica B when 1 key diverged. A Merkle tree skips matching subtrees and isolates the bad bucket in 3 hash checks.",
      modes: [
        {
          id: "merkle-diff",
          label: "Merkle tree branch descent",
          root: {
            label: "Root hash [0x0000..0xFFFF]",
            value: "A: 9f2a ≠ B: 4c1b",
            children: [
              {
                label: "Left subtree [0x0000..0x7FFF] (5M keys)",
                value: "A: 7e10 = B: 7e10",
                badge: "match · skipped"
              },
              {
                label: "Right subtree [0x8000..0xFFFF] (5M keys)",
                value: "A: 3a09 ≠ B: 8d44",
                badge: "mismatch",
                children: [
                  { label: "Bucket [0x8000..0xBFFF] (2.5M keys)", value: "match · skipped" },
                  { label: "Bucket [0xC000..0xFFFF], leaf 0xE410", value: "1 key streamed (4 KB)" }
                ]
              }
            ]
          },
          rollup: "none",
          reconciliationNote: "Three hash exchanges eliminate 99.99% of keys immediately and stream only the single mismatched leaf range."
        },
        {
          id: "full-scan",
          label: "Naive full-partition diff",
          root: {
            label: "Full shard scan [0x0000..0xFFFF]",
            value: "10,000,000 keys (40 GB)",
            children: [
              { label: "Read all rows on Replica A", value: "40 GB disk I/O", badge: "saturated" },
              { label: "Stream all rows to Replica B", value: "40 GB cross-AZ egress", badge: "expensive" },
              { label: "Actual divergent payload", value: "1 row (4 KB)" }
            ]
          },
          rollup: "none",
          reconciliationNote: "Without hierarchical digests, finding one missing key scans and transfers the entire 40 GB shard."
        }
      ]
    }
  },
  {
    slug: "cache-invalidation-write-through-behind",
    term: "Caching strategies",
    aka: ["cache-aside lazy loading", "write-through caching", "write-behind write-back cache", "CDC cache invalidation"],
    domain: "systems-design-infra",
    short: "Pick cache-aside, write-through, write-behind, or CDC invalidation by staleness tolerance, durability, and race risk.",
    definition: "How writes interact with a cache determines both read freshness and failure modes. In cache-aside, the application updates the database and deletes or overwrites the cache key, keeping the cache optional but creating a race where a concurrent reader repopulates a stale value after an invalidation. Write-through updates both stores synchronously, keeping the cache warm at higher write latency but risking drift on partial failures or out-of-order writes, while write-behind acknowledges writes after updating only the cache and flushes asynchronously to storage, maximizing write throughput at the risk of data loss if a cache node crashes before flushing. For high-churn entities, streaming database change-data-capture (CDC) events to invalidate or refresh cache keys removes dual-write races from application code altogether.",
    voiceLineage: {
      primaryVoice: "Marc Brooker · Caching Topologies",
      voiceId: "leach-brooker",
      traditionNote: "Reflects production systems engineering that evaluates caching topologies by their failure modes, dual-write races, and recovery load rather than best-case hit ratios."
    },
    typicalValues: [
      "Cache-aside stale-fill race: a reader loads the old row before commit, then fills the cache after the delete. A TTL limits how long it persists.",
      "Write-through adds 1–5 ms of synchronous cache RTT to every write; write-behind cuts write latency to sub-millisecond with a flush window of 100 ms–10 s.",
      "Short safety-net TTL (for example 5–15 minutes) even on explicitly invalidated keys so missed invalidations self-heal."
    ],
    implementationNotes: [
      "Prefer deleting the cache key over writing the new value in cache-aside so two concurrent writers cannot leave out-of-order state cached.",
      "Always pair explicit invalidation with a bounded TTL as a backstop against dropped network calls or process crashes mid-update.",
      "Use transactional outbox or log-based CDC (Debezium -> invalidation worker) to avoid application dual writes and reconcile cache state with committed changes.",
      "Reserve write-behind for non-critical, reconstructible workloads like view counters or telemetry, never for financial or order state."
    ],
    antiPatterns: [
      "Writing to the cache before committing the database transaction, exposing uncommitted or rolled-back state to other readers.",
      "Using write-behind caching on a volatile in-memory store for orders or payments, losing acknowledged customer writes on node crash.",
      "Setting infinite TTLs on explicitly invalidated keys so a single dropped delete leaves stale data forever.",
      "Updating the cache with two concurrent PUTs without version numbers, letting the slower older write overwrite the newer one."
    ],
    triggerPhrases: [
      "cache and database got out of sync",
      "write through vs write behind vs cache aside",
      "stale data stuck in redis after update",
      "race condition deleting cache key",
      "invalidate cache using cdc",
      "should we update or delete cache on write"
    ],
    companionTerms: ["cache-stampede-singleflight", "edge-cdn-stale-while-revalidate"],
    relatedTerms: ["transactional-outbox-relay", "outbox-pattern", "change-data-capture", "replication-lag-read-your-writes"],
    promptRule: "Match cache topology to staleness and durability needs, prefer delete-on-commit or CDC invalidation over blind overwrites, and always attach a bounded backstop TTL.",
    promptAvoid: "write-behind for durable business records, infinite TTLs without a backstop and unversioned concurrent cache overwrites.",
    demoConfig: {
      archetype: "architecture-tradeoff-dial",
      caption: "Four cache-write strategies scored on latency, freshness, and crash durability. Pick a workload to see where each pattern wins or breaks.",
      axes: ["Write latency", "Read freshness", "Crash durability", "Cold-start safety", "Operational simplicity"],
      options: [
        { id: "cache-aside", label: "Cache-aside (DB commit + delete + TTL)", scores: [80, 70, 95, 65, 95], bestFor: "General read-heavy entities where occasional millisecond races and bounded TTLs are fine.", avoidWhen: "Concurrent updates to hot keys frequently race with cache fills." },
        { id: "write-through", label: "Write-through (sync cache + DB)", scores: [55, 95, 95, 90, 70], bestFor: "Config, feature flags and user sessions where warm reads matter and writes are coordinated.", avoidWhen: "Write-heavy workloads that cannot tolerate synchronous cache latency or pollute cache with cold writes." },
        { id: "write-behind", label: "Write-behind (async flush to DB)", scores: [100, 80, 25, 80, 45], bestFor: "High-volume counters, rate-limit state or metrics where coalescing writes matters and brief loss is tolerable.", avoidWhen: "Acknowledged writes must survive a cache crash without loss." },
        { id: "cdc-invalidate", label: "DB commit + CDC invalidation stream", scores: [85, 90, 100, 75, 50], bestFor: "Critical multi-service entities updated from multiple writers where dual-write races are unacceptable.", avoidWhen: "A small single-service app where CDC infrastructure adds unnecessary moving parts." }
      ],
      presets: [
        { id: "profile", label: "Standard CRUD app entity", recommendedOptionId: "cache-aside", rationale: "Keeps the cache strictly optional and simple while DB durability remains untouched." },
        { id: "counters", label: "High-rate video view counters", recommendedOptionId: "write-behind", rationale: "Coalesces thousands of increments per second in memory and flushes batches asynchronously." },
        { id: "pricing-catalog", label: "Multi-writer catalog & entitlements", recommendedOptionId: "cdc-invalidate", rationale: "Log-based CDC drives invalidation from committed changes without requiring the application to write both stores." }
      ]
    }
  },
  {
    slug: "lsm-tree-vs-b-tree-storage",
    term: "LSM-trees vs. B-trees & write amplification",
    aka: ["log-structured merge-tree", "B-tree page storage", "compaction write amplification", "SSTables and memtables"],
    domain: "systems-design-infra",
    short: "B-trees update pages in place for steady reads; LSM-trees append sequentially and compact asynchronously for fast writes.",
    definition: "A B-tree stores data in fixed-size pages (typically 4–16 KB) updated in place on disk, providing predictable point-lookup and range-scan latency because each key lives in exactly one page, at the cost of random disk writes and page-level write amplification. A log-structured merge-tree (LSM-tree) buffers writes in an in-memory memtable backed by an append-only WAL, flushes sorted immutable SSTables sequentially to disk, and merges them asynchronously through background compaction. Sequential appends let LSM-trees sustain far higher write throughput and tighter compression than B-trees, but reads may need to check multiple SSTable levels (mitigated by Bloom filters) and poorly tuned compaction creates severe I/O stalls and write amplification. Choosing between them hinges on read/write ratio, tail-latency predictability, and storage-space vs write-amplification budgets.",
    voiceLineage: {
      primaryVoice: "Martin Kleppmann · Storage Engines",
      voiceId: "martin-kleppmann",
      traditionNote: "Draws on storage-engine fundamentals showing that the choice between in-place page updates and append-plus-compaction governs throughput, compression, and tail-latency behavior."
    },
    typicalValues: [
      "B-tree page size: 8 KB (Postgres) or 16 KB (InnoDB); tree height of 3–4 levels holds hundreds of millions of rows.",
      "LSM-tree leveled compaction write amplification: typically 10–30× with low space amplification (~1.1×); size-tiered compaction: 4–10× write amp but up to 2× disk headroom needed.",
      "Compaction I/O throttling keeps background merges under 20–40% of NVMe bandwidth to protect foreground p99 latency."
    ],
    implementationNotes: [
      "Pair LSM-tree engines (RocksDB, Cassandra, Pebble) with per-SSTable Bloom filters to avoid multi-level disk reads on missing keys.",
      "Choose leveled compaction for read-heavy or disk-constrained workloads, and size-tiered (universal) compaction for write-heavy time-series ingestion.",
      "Monitor compaction pending bytes, stall duration, and L0 file count — rising L0 files is the leading indicator of write stalls.",
      "On B-tree databases, manage fillfactor, autovacuum, and index bloat so random updates do not fragment pages and inflate write amplification."
    ],
    antiPatterns: [
      "Running a write-heavy append workload with random UUID v4 primary keys on a B-tree, causing constant page splits and random disk I/O.",
      "Ignoring LSM-tree compaction backlog until L0 fills up and foreground writes abruptly stall for seconds.",
      "Provisioning an LSM-tree disk at 85% full under size-tiered compaction, where a major merge runs out of space and halts the node.",
      "Assuming LSM-trees are always faster than B-trees for point-lookup-heavy OLTP with strict p99.9 latency budgets."
    ],
    triggerPhrases: [
      "lsm tree vs b tree",
      "rocksdb write stalls during compaction",
      "write amplification on ssd",
      "random uuid fragmenting postgres b-tree",
      "leveled vs size tiered compaction",
      "sstables and memtable explained"
    ],
    companionTerms: ["write-ahead-log-durability", "bloom-filter-negative-lookup"],
    relatedTerms: ["write-ahead-log", "merkle-tree-anti-entropy-sync", "tail-latency-hedged-requests", "data-skew-hot-partition"],
    promptRule: "Match storage engine structure to workload: B-trees for predictable OLTP reads and transactions, LSM-trees with Bloom filters and throttled compaction for write-heavy ingestion.",
    promptAvoid: "random UUID v4 keys on hot B-trees, unmonitored LSM compaction stalls and running size-tiered LSM disks above 50% capacity.",
    demoConfig: {
      archetype: "architecture-tradeoff-dial",
      caption: "Four storage engine layouts scored across write speed, read tail latency, disk efficiency, and compaction predictability.",
      axes: ["Sustained write throughput", "Predictable p99 point reads", "Range-scan efficiency", "Disk space efficiency", "No compaction stalls"],
      options: [
        { id: "btree", label: "B-Tree (Postgres / InnoDB)", scores: [55, 95, 95, 70, 95], bestFor: "Transactional OLTP with mixed reads/writes, strict p99 latency and strong row-level locking.", avoidWhen: "Ingesting millions of high-churn time-series or telemetry writes per second on tight IOPS." },
        { id: "lsm-leveled", label: "LSM-Tree (leveled compaction)", scores: [80, 75, 75, 95, 60], bestFor: "Large SSD-backed key-value stores needing high write rates, tight compression and bounded space amp.", avoidWhen: "SSD wear or write amplification dominates cost on extreme overwrite rates." },
        { id: "lsm-tiered", label: "LSM-Tree (size-tiered compaction)", scores: [100, 55, 55, 45, 50], bestFor: "Write-dominated ingestion like metrics, logs and time-series where writes vastly outnumber reads.", avoidWhen: "Disk utilization stays above 50% or point-lookup p99 must stay tight." },
        { id: "log-hash", label: "Append-only log + in-memory hash index", scores: [95, 95, 10, 65, 70], bestFor: "Fast key-value workloads where all keys fit in RAM and range scans are never needed (Bitcask-style).", avoidWhen: "Queries need ordered range scans or key count exceeds available memory." }
      ],
      presets: [
        { id: "oltp", label: "Financial ledger & OLTP orders", recommendedOptionId: "btree", rationale: "Each key lives in one page with zero compaction pauses, keeping p99 reads and range scans rock solid." },
        { id: "timeseries", label: "High-rate telemetry ingestion", recommendedOptionId: "lsm-tiered", rationale: "Sequential appends with minimal write amplification sustain peak ingest throughput." },
        { id: "kv-ssd", label: "Multi-terabyte SSD key-value store", recommendedOptionId: "lsm-leveled", rationale: "Leveled compaction delivers strong write throughput while keeping space overhead near 1.1×." }
      ]
    }
  },
  {
    slug: "write-ahead-log-durability",
    term: "WAL durability",
    aka: ["WAL fsync durability", "group commit batching", "crash recovery redo log", "synchronous_commit tuning"],
    domain: "systems-design-infra",
    short: "Append mutations to a sequential log and fsync before commit ack, using group commit to amortize disk flush latency.",
    definition: "A write-ahead log (WAL) guarantees atomicity and durability by recording every state mutation to an append-only sequential file before dirty data pages are modified on disk, so crash recovery replays committed records and discards uncommitted ones. Simply calling write() only copies bytes into the operating system page cache; true crash durability requires fsync() or fdatasync() to flush through kernel buffers and drive write caches to non-volatile media. Because each physical fsync takes hundreds of microseconds to milliseconds, flushing one transaction at a time caps single-thread commit rates, so databases use group commit to batch concurrent transaction log records into a single disk flush. Asynchronous commit can improve throughput at the risk of losing recent acknowledged commits, while disabling fsync risks unrecoverable database corruption after a system crash.",
    voiceLineage: {
      primaryVoice: "Brandur Leach · Storage Durability",
      voiceId: "leach-brooker",
      traditionNote: "Follows Postgres-grounded reliability engineering that treats fsync semantics, WAL checkpoints, and group commit as the real contract behind every acknowledged transaction."
    },
    typicalValues: [
      "Local NVMe fsync latency: 0.1–0.5 ms; cloud network-attached block storage (EBS/PD): 0.5–2 ms.",
      "Group commit batches 10–500 concurrent commits into one fsync, multiplying commit throughput 10–50× at constant latency.",
      "Checkpoint intervals of 5–15 minutes bound crash-recovery WAL replay time while smoothing background dirty-page writeback."
    ],
    implementationNotes: [
      "Keep fsync enabled in production for any transactional store; if you need async commit latency, relax synchronous_commit per transaction rather than disabling fsync cluster-wide.",
      "Verify that virtualized storage and RAID controllers honor flush barriers (FUA/write-cache flush) instead of acknowledging fsync from volatile RAM.",
      "Spread checkpoints out (checkpoint_completion_target ~0.9 in Postgres) so periodic dirty-page flushes do not cause I/O latency spikes.",
      "Include CRC32C checksums on every WAL frame so torn writes from sudden power loss are detected immediately during recovery."
    ],
    antiPatterns: [
      "Assuming write() guarantees durability without calling fsync() on both the file and its parent directory after rename.",
      "Disabling fsync globally to win a benchmark, then losing committed transactions or corrupting the catalog on a host reboot.",
      "Setting tiny WAL segment sizes or aggressive checkpoint timeouts that trigger continuous full-page writes and disk saturation.",
      "Running WAL and heavy analytical temp spills on the same low-IOPS volume, starving commit flushes."
    ],
    triggerPhrases: [
      "fsync bottleneck on high commit rate",
      "lost committed rows after power failure",
      "group commit postgres wal",
      "checkpoint io spikes",
      "synchronous_commit off risk",
      "write ahead log crash recovery"
    ],
    companionTerms: ["lsm-tree-vs-b-tree-storage", "replication-lag-read-your-writes"],
    relatedTerms: ["write-ahead-log", "transactional-outbox-relay", "raft-consensus-leader-election", "disaster-recovery-rpo-rto-game-days"],
    promptRule: "Flush WAL records with verified fsync and checksums before acknowledging durable commits, use group commit for throughput, and smooth checkpoints.",
    promptAvoid: "disabling fsync globally, mistaking OS page cache writes for durability and unthrottled checkpoint storms.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "Tracing a commit from client to NVMe. Group commit preserves zero data loss while multiplying throughput; disabling fsync risks unrecoverable corruption after a crash.",
      nodes: [
        { id: "txns", label: "concurrent commits", layer: "Clients" },
        { id: "walBuf", label: "WAL memory buffer", layer: "Database" },
        { id: "pageCache", label: "OS page cache (volatile)", layer: "Kernel" },
        { id: "fsync", label: "fsync flush to NVMe", layer: "Storage", defaultLatencyMs: 1 },
        { id: "ckpt", label: "async data-page checkpoint", layer: "Storage" }
      ],
      edges: [
        { from: "txns", to: "walBuf" },
        { from: "walBuf", to: "pageCache" },
        { from: "pageCache", to: "fsync" },
        { from: "fsync", to: "ckpt" }
      ],
      scenarios: [
        {
          id: "group-commit",
          label: "Group commit + fsync (durable)",
          nodeStates: { txns: "healthy", walBuf: "healthy", pageCache: "healthy", fsync: "healthy", ckpt: "healthy" },
          summaryMetric: { label: "Throughput / data loss on power cut", value: "25,000 TPS / 0 lost commits" },
          explanation: "Dozens of concurrent transactions share one sequential fsync per millisecond; every acknowledged commit survives a sudden crash."
        },
        {
          id: "single-fsync",
          label: "Unbatched per-transaction fsync",
          nodeStates: { txns: "degraded", walBuf: "degraded", pageCache: "healthy", fsync: "degraded", ckpt: "healthy" },
          summaryMetric: { label: "Throughput / data loss on power cut", value: "1,000 TPS / 0 lost commits" },
          explanation: "Durable, but serializing one physical disk flush per transaction bottlenecks commit rate at 1 / fsync_latency."
        },
        {
          id: "async-crash",
          label: "fsync=off + sudden host crash",
          nodeStates: { txns: "healthy", walBuf: "healthy", pageCache: "failed", fsync: "skipped", ckpt: "degraded" },
          summaryMetric: { label: "Risk on power cut", value: "unrecoverable database corruption" },
          explanation: "With fsync off, data pages can reach disk before their WAL records. Power loss can leave the database beyond recovery."
        }
      ]
    }
  },
  {
    slug: "edge-cdn-stale-while-revalidate",
    term: "CDN edge caching, surrogate keys & stale-while-revalidate",
    aka: ["CDN stale-while-revalidate", "surrogate-key tag purge", "origin shield coalescing", "stale-if-error edge cache"],
    domain: "systems-design-infra",
    short: "Serve edge hits while refreshing asynchronously, collapse misses with an origin shield, and purge by surrogate key.",
    definition: "A content delivery network (CDN) caches responses at edge points of presence (PoPs) close to users, cutting latency and absorbing traffic spikes before they reach origin servers. Standard max-age TTLs force a painful tradeoff between stale content and frequent synchronized expiries across hundreds of edge PoPs. Combining Cache-Control stale-while-revalidate (serving the slightly expired response instantly while one async fetch refreshes it), stale-if-error (continuing to serve cached content during origin outages), an origin shield tier that collapses multi-PoP misses into a single origin call, and surrogate-key tags for instant event-driven invalidation achieves both sub-second freshness and 99%+ origin offload. Without cache-key normalization and origin shielding, arbitrary query parameters or global expiries still punch straight through to origin.",
    voiceLineage: {
      primaryVoice: "Marc Brooker · Edge Caching",
      voiceId: "leach-brooker",
      traditionNote: "Applies distributed-systems stability thinking to edge caching, treating origin shielding, stale-if-error, and request collapsing as critical overload shields."
    },
    typicalValues: [
      "Origin offload ratio of 95–99.5% on catalog, marketing, and read-heavy public APIs when using origin shield + SWR.",
      "Surrogate-key global purge propagation: 150 ms–5 s across modern edge networks.",
      "Header recipe: Cache-Control: public, s-maxage=60, stale-while-revalidate=300, stale-if-error=86400."
    ],
    implementationNotes: [
      "Enable an origin shield PoP and collapsed forwarding so 200 edge PoPs expiring simultaneously trigger 1 origin fetch instead of 200.",
      "Tag every cacheable response with entity surrogate keys (for example product-42, category-shoes) and purge tags on publish rather than shrinking TTLs globally.",
      "Strip marketing query parameters (utm_*, fbclid) and irrelevant Vary headers from the cache key to prevent cache-key fragmentation.",
      "Separate s-maxage (shared CDN TTL) from max-age (browser TTL) so you can purge the CDN instantaneously without trapping stale responses in user browsers."
    ],
    antiPatterns: [
      "Setting Vary: Cookie or Vary: User-Agent on public pages, which destroys the hit ratio by creating one cache entry per visitor.",
      "Purging the entire CDN cache (/*) on every deploy or content update, triggering a global origin stampede.",
      "Relying on 10-second TTLs for freshness instead of long TTLs paired with surrogate-key invalidation.",
      "Caching personalized or authenticated responses with public Cache-Control headers, leaking one user's data to another."
    ],
    triggerPhrases: [
      "cdn hit ratio is low",
      "origin overwhelmed when cdn cache expires",
      "stale while revalidate cache control",
      "purge specific product pages across cdn",
      "utm parameters busting cdn cache",
      "origin shield request collapsing"
    ],
    companionTerms: ["cache-invalidation-write-through-behind", "cache-stampede-singleflight"],
    relatedTerms: ["client-cache-stale-while-revalidate", "anycast-dns-georouting-failover", "graceful-degradation-static-stability", "cloud-finops-egress-unit-economics"],
    promptRule: "Pair long CDN s-maxage with stale-while-revalidate, stale-if-error, an origin shield, normalized cache keys, and surrogate-key invalidation.",
    promptAvoid: "Vary: Cookie on public routes, wildcard full-cache purges and unshielded short-TTL expiry storms.",
    demoConfig: {
      archetype: "funnel-flow-sankey",
      caption: "1,000,000 product-page requests during a flash sale. Short unshielded TTLs hammer origin; SWR plus an origin shield cuts origin hits by over 1,000×.",
      modes: [
        {
          id: "short-ttl",
          label: "30 s TTL, no shield, raw query keys",
          steps: [
            { label: "Requests reaching edge PoPs", count: 1000000, pctOfStart: 100 },
            { label: "Cache misses (expiry + utm_* splits)", count: 250000, pctOfStart: 25, dropoffNote: "75% served from edge; 250k miss across 120 PoPs." },
            { label: "Uncoalesced fetches past PoPs", count: 250000, pctOfStart: 25, dropoffNote: "No origin shield collapses concurrent misses." },
            { label: "Requests hitting origin DB", count: 250000, pctOfStart: 25, dropoffNote: "Origin saturates under 250k redundant renders." }
          ],
          headlineMetric: { label: "Origin offload", value: "75% (250,000 origin hits)" }
        },
        {
          id: "swr-shield",
          label: "SWR + origin shield + normalized key",
          steps: [
            { label: "Requests reaching edge PoPs", count: 1000000, pctOfStart: 100 },
            { label: "Past soft TTL (served stale instantly)", count: 40000, pctOfStart: 4, dropoffNote: "96% fresh hits; 4% still get instant edge replies." },
            { label: "Async refreshes forwarded to shield", count: 4000, pctOfStart: 0.4, dropoffNote: "Per-PoP coalescing shrinks 40k to 4k." },
            { label: "Coalesced fetches reaching origin", count: 200, pctOfStart: 0.02, dropoffNote: "Origin shield collapses 120 PoPs into 200 fetches." }
          ],
          headlineMetric: { label: "Origin offload", value: "99.98% (200 origin hits)" }
        }
      ]
    }
  },
  {
    slug: "object-storage-eventual-consistency-etags",
    term: "Conditional writes",
    aka: ["S3 conditional writes", "ETag compare-and-swap", "If-Match / If-None-Match", "strong read-after-write object storage"],
    domain: "systems-design-infra",
    short: "Guard S3 writes with If-Match for updates or If-None-Match: * for creates. On GCS, use ifGenerationMatch.",
    definition: "Modern cloud object stores (S3, GCS, Azure Blob) now provide strong read-after-write consistency for single-object puts and deletes, yet concurrent writers targeting the same key still race under last-writer-wins semantics unless explicitly coordinated. On S3 and Azure Blob, If-None-Match: * makes a write create-only and If-Match: <etag> provides optimistic compare-and-swap on updates, while GCS uses ifGenerationMatch with 0 for creation or the current generation for updates. Table formats like Iceberg and Delta, distributed checkpoints, and serverless leader leases increasingly rely on conditional object writes as a cheap, highly durable linearizable commit point. S3 and GCS list requests are strongly consistent, but objects can change between pages, and multipart uploads behave differently from single PUTs.",
    voiceLineage: {
      primaryVoice: "Marc Brooker · Object Storage Semantics",
      voiceId: "leach-brooker",
      traditionNote: "Reflects cloud-storage architecture where atomic conditional object writes replace brittle external lock services for metadata commits and distributed coordination."
    },
    typicalValues: [
      "Conditional PUT latency: 20–80 ms p50, 100–250 ms p99; zero extra coordinator infrastructure to operate.",
      "HTTP 412 Precondition Failed or 409 Conflict returned deterministically to losing concurrent writers.",
      "Single-prefix throughput of 3,500 PUT/s and 5,500 GET/s per partitioned prefix on S3."
    ],
    implementationNotes: [
      "Use If-None-Match: * on S3 or ifGenerationMatch=0 on GCS when committing immutable versioned manifest files (v0042.json) so only one writer can claim the next sequence number.",
      "Use If-Match with the exact ETag on S3 or ifGenerationMatch with the object generation on GCS. On 412, re-read, reapply your change to the new state, and retry with jitter.",
      "Do not assume ETag is always an MD5 hash — multipart uploads and KMS-encrypted objects use composite or opaque ETags, so compare them as opaque tokens.",
      "Treat object storage as immutable-file plus pointer-swap storage; never use overwrite-in-place for large datasets that readers scan concurrently."
    ],
    antiPatterns: [
      "Read-modify-write on a shared JSON manifest in S3 with a blind PUT, silently losing updates whenever two jobs finish together.",
      "Parsing the S3 ETag as an MD5 checksum to verify file integrity on multipart uploads, causing false corruption alarms.",
      "Assuming legacy eventual-consistency workarounds (like DynamoDB shadow tables just for listing) are still required for single-object reads.",
      "Polling ListObjects in a tight loop on a million-key bucket instead of using event notifications or deterministic key paths."
    ],
    triggerPhrases: [
      "two jobs overwrote the same s3 manifest",
      "s3 conditional write if-none-match",
      "optimistic concurrency with etag in object storage",
      "atomic commit on s3 without dynamodb lock",
      "etag mismatch multipart upload",
      "s3 strong consistency guarantees"
    ],
    companionTerms: ["split-brain-quorum-fencing", "write-ahead-log-durability"],
    relatedTerms: ["acid-table-formats", "optimistic-vs-pessimistic-locking", "blue-green-wap-deploy", "idempotent-producer-fencing"],
    promptRule: "Guard S3 commits with If-None-Match: * for immutable version files or If-Match for updates. Treat ETags as opaque tokens. On GCS, use ifGenerationMatch.",
    promptAvoid: "blind PUT read-modify-writes on shared keys, assuming ETag equals MD5 and tight ListObjects polling loops.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "Workers A and B both read manifest v10 (ETag e10) and commit new table snapshots concurrently. Blind PUT loses Worker A's files; If-Match CAS forces a clean rebase.",
      leftTable: {
        name: "concurrent_commits (bucket://lake/manifest.json)",
        columns: ["worker", "read_etag", "new_files", "write_header"],
        rows: [
          ["worker-A", "e10", "part-101.parquet", "PUT (t = 100 ms)"],
          ["worker-B", "e10", "part-102.parquet", "PUT (t = 120 ms)"]
        ]
      },
      modes: [
        {
          id: "blind-put",
          label: "Blind PUT (no conditional header)",
          sqlSnippet: "-- both workers overwrite manifest.json unconditionally\nPUT /manifest.json  -- worker-A writes [part-101] -> 200 OK (e11)\nPUT /manifest.json  -- worker-B writes [part-102] -> 200 OK (e12)",
          outputColumns: ["manifest_files", "lost_data"],
          outputRows: [["[part-102]", "part-101 orphaned & invisible"]],
          status: "error",
          metricReadout: { label: "Commit safety", value: "silent lost update (part-101 dropped)" },
          highlightRows: [0]
        },
        {
          id: "if-match",
          label: "Conditional PUT (If-Match: \"e10\")",
          sqlSnippet: "PUT /manifest.json  If-Match: \"e10\"  -- worker-A -> 200 OK (e11)\nPUT /manifest.json  If-Match: \"e10\"  -- worker-B -> 412 Precondition Failed\n-- worker-B reloads e11, merges, retries If-Match: \"e11\" -> 200 OK (e12)",
          outputColumns: ["manifest_files", "lost_data"],
          outputRows: [["[part-101, part-102]", "none (rebase succeeded)"]],
          status: "ok",
          metricReadout: { label: "Commit safety", value: "0 lost updates, 1 automatic retry" },
          highlightRows: [0]
        },
        {
          id: "if-none-match",
          label: "Immutable version file (If-None-Match: *)",
          sqlSnippet: "PUT /v0011.json  If-None-Match: *  -- worker-A -> 200 OK\nPUT /v0011.json  If-None-Match: *  -- worker-B -> 412 Precondition Failed\n-- worker-B reads v0011, writes /v0012.json If-None-Match: * -> 200 OK",
          outputColumns: ["latest_version", "manifest_files"],
          outputRows: [["v0012.json", "[part-101, part-102]"]],
          status: "ok",
          metricReadout: { label: "Lock server required", value: "none (atomic S3 create-only)" },
          highlightRows: [0]
        }
      ]
    }
  },
  {
    slug: "bloom-filter-negative-lookup",
    term: "Bloom filter",
    aka: ["probabilistic set membership", "SSTable negative lookup", "Bloom filtering"],
    domain: "systems-design-infra",
    short: "Use a compact bit array to prove a key is definitely absent before touching disk, trading a tiny false-positive rate.",
    definition: "A Bloom filter is a compact probabilistic bit array using k independent hash functions that tests set membership with zero false negatives and a small, tunable false-positive rate. If any of a key's k bit positions is 0, the key is guaranteed not to exist, letting a storage engine or API layer skip expensive disk seeks, SSTable scans, or database lookups immediately; if all k bits are 1, the caller proceeds to verify against the authoritative store. Because standard Bloom filters require only about 10 bits per key for a 1% false-positive rate (roughly 12 MB for 10 million keys), LSM-tree databases like RocksDB and Cassandra can attach one to each SSTable so point lookups for missing keys touch almost zero disk blocks. Standard Bloom filters cannot delete individual keys without false negatives, so mutable workloads use counting Bloom filters, cuckoo filters, or periodic rebuilds.",
    voiceLineage: {
      primaryVoice: "Martin Kleppmann · Probabilistic Indexes",
      voiceId: "martin-kleppmann",
      traditionNote: "Follows the storage-internals principle of placing tiny in-memory probabilistic guards in front of expensive disk or network lookups when negative queries dominate."
    },
    typicalValues: [
      "~9.6 bits per key (k = 7 hashes) yields ~1% false-positive rate; ~14.4 bits per key (k = 10) yields ~0.1%.",
      "10 million keys fit in ~12 MB at 1% FPR versus hundreds of megabytes for a full in-memory hash set.",
      "Disk IOPS for negative lookups across a 6-level LSM-tree drop by 95–99% once per-SSTable Bloom filters are enabled."
    ],
    implementationNotes: [
      "Size the bit array m and hash count k = (m/n) ln 2 up front for peak expected cardinality; overfilling a Bloom filter causes false positives to spike sharply.",
      "Use Kirsch-Mitzenmacher double hashing (h1 + i*h2) from one fast 128-bit hash (xxHash or MurmurHash) instead of computing 10 separate hashes.",
      "Use a cuckoo filter for deletions, and delete only keys known to be inserted. For immutable sets, consider a Ribbon filter to save memory at low false-positive rates (< 1%).",
      "Never treat a Bloom filter hit as truth — always confirm positive matches against the authoritative store or cache."
    ],
    antiPatterns: [
      "Inserting far more keys than the filter was sized for, saturating the bit array near 100% ones so every lookup becomes a false positive.",
      "Deleting a key by clearing bits in a standard Bloom filter, which silently corrupts other keys sharing those bits and introduces false negatives.",
      "Putting a Bloom filter on range queries (WHERE key BETWEEN a AND b), where point-membership filters cannot help unless prefix Bloom filters are configured.",
      "Relying on a Bloom filter when almost all lookups hit existing keys, adding hash and RAM overhead without saving disk reads."
    ],
    triggerPhrases: [
      "cache penetration missing keys hammering db",
      "lsm sstable reads slow for missing keys",
      "bloom filter bits per key false positive",
      "how to avoid disk seeks on absent keys",
      "cuckoo filter vs bloom filter deletion",
      "probabilistic membership check in memory"
    ],
    companionTerms: ["lsm-tree-vs-b-tree-storage", "cache-stampede-singleflight"],
    relatedTerms: ["consistent-hashing-ring", "merkle-tree-anti-entropy-sync", "write-ahead-log-durability", "approx-vs-exact-aggregation"],
    promptRule: "Guard expensive negative lookups with a properly sized Bloom or cuckoo filter, never clear bits on delete in a standard filter, and always verify positive hits.",
    promptAvoid: "overfilled Bloom filters, bit-clearing deletes and Bloom filters on unprefixed range scans.",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "10 million keys spread across 6 LSM SSTable levels receiving 100,000 negative lookups/s. Ten bits per key in RAM eliminates 99% of wasted disk reads.",
      rowLabels: ["No filter", "5 bits/key (k=3)", "10 bits/key (k=7)", "15 bits/key (k=10)"],
      colLabels: ["RAM footprint (10M keys)", "False-positive rate", "Disk reads / 100k misses"],
      colorScale: "status",
      modes: [
        {
          id: "sized-right",
          label: "Sized for 10M keys (at target capacity)",
          cells: [
            [
              { value: 0, display: "0 MB", detail: "No in-memory guard." },
              { value: 100, display: "100% (always checks)", detail: "Every level must be probed on disk.", state: "warn" },
              { value: 600000, display: "600,000 reads/s", detail: "Disk IOPS completely saturated by absent keys.", state: "warn" }
            ],
            [
              { value: 6.2, display: "6.2 MB", detail: "Very compact memory usage." },
              { value: 9.2, display: "9.2%", detail: "Still lets nearly 1 in 10 misses through per level.", state: "warn" },
              { value: 55200, display: "55,200 reads/s", detail: "Over 10× fewer reads, still heavy at peak." }
            ],
            [
              { value: 12.5, display: "12.5 MB", detail: "A setting recommended by RocksDB." },
              { value: 0.82, display: "0.82%", detail: "Fewer than 1 in 100 misses touch disk per level." },
              { value: 4920, display: "4,920 reads/s", detail: "99.2% of wasted disk reads eliminated." }
            ],
            [
              { value: 18.7, display: "18.7 MB", detail: "Modest extra memory for ultra-low FPR." },
              { value: 0.07, display: "0.07%", detail: "Fewer than 1 in 1,300 misses pass through." },
              { value: 420, display: "420 reads/s", detail: "Negative lookups become practically free." }
            ]
          ],
          summaryReadout: { label: "Disk I/O saved at 10 bits/key", value: "99.2% reduction for 12.5 MB RAM" }
        },
        {
          id: "overfilled",
          label: "Overfilled 3× (30M keys inserted without resize)",
          cells: [
            [
              { value: 0, display: "0 MB", detail: "No filter." },
              { value: 100, display: "100%", detail: "Always hits disk.", state: "warn" },
              { value: 600000, display: "600,000 reads/s", detail: "Baseline disk saturation.", state: "warn" }
            ],
            [
              { value: 6.2, display: "6.2 MB", detail: "Bit array is 84% ones." },
              { value: 58.6, display: "58.6%", detail: "Filter has largely collapsed.", state: "warn" },
              { value: 351600, display: "351,600 reads/s", detail: "Most misses pass straight to disk.", state: "warn" }
            ],
            [
              { value: 12.5, display: "12.5 MB", detail: "Bit array is 88% ones." },
              { value: 40.3, display: "40.3%", detail: "50× worse FPR than designed.", state: "warn" },
              { value: 241800, display: "241,800 reads/s", detail: "Overfilling silently cut the I/O savings from about 99% to 60%.", state: "warn" }
            ],
            [
              { value: 18.7, display: "18.7 MB", detail: "Bit array is 86% ones." },
              { value: 23.8, display: "23.8%", detail: "300× worse than target FPR.", state: "warn" },
              { value: 142800, display: "142,800 reads/s", detail: "Resize or rotate filters before capacity doubles.", state: "warn" }
            ]
          ],
          summaryReadout: { label: "FPR penalty of 3× overfill at 10 bits/key", value: "from 0.82% to 40.3% (50× worse)" }
        }
      ]
    }
  },
  {
    slug: "anycast-dns-georouting-failover",
    term: "Global server load balancing (GSLB)",
    aka: ["BGP Anycast", "Geo-DNS latency routing", "global traffic management", "regional DNS failover"],
    domain: "systems-design-infra",
    short: "Steer global traffic with Anycast and Geo-DNS, planning for sticky resolver caches, BGP convergence, and TCP stability.",
    definition: "Global traffic steering relies on two complementary layers: Geo-DNS (or latency-based DNS) returns different regional IP addresses based on the resolver's location and health checks, while BGP Anycast advertises the same IP prefix from many edge PoPs simultaneously so internet routers select among advertised paths according to routing policy. DNS failover is simple and cheap, but recursive resolvers and clients routinely ignore short TTLs, leaving traffic pinned to a dead region for minutes and relying on resolver IP rather than end-user location unless EDNS Client Subnet (ECS) is supported. Anycast can spread DDoS traffic across PoPs, but operators must tie route withdrawal to health checks for automatic BGP failover, and route changes can still reset TCP connections terminated at the edge. Most high-availability systems combine Anycast at the edge with health-checked regional routing behind it.",
    voiceLineage: {
      primaryVoice: "Google SRE · Global Traffic Management",
      voiceId: "hightower-google-sre",
      traditionNote: "Follows global serving practice that separates fast edge Anycast absorption from controlled L7 regional load steering so failover never depends on well-behaved DNS caches."
    },
    typicalValues: [
      "DNS failover TTLs of 30–60 s in config often take 2–10 minutes or longer to drain because of sticky ISP and JVM DNS caches and already-open connections.",
      "After a BGP withdrawal, traffic can shift in seconds, though some networks take longer to converge.",
      "EDNS Client Subnet (ECS) improves Geo-DNS locality accuracy, though privacy-focused resolvers may withhold it."
    ],
    implementationNotes: [
      "Terminate TLS and TCP at Anycast edge PoPs and proxy over persistent regional tunnels rather than exposing raw stateful origin servers directly on Anycast.",
      "Use active health checks from multiple external vantage points and fail open if all regions fail health checks simultaneously so a broken checker does not blackhole DNS.",
      "Remember that DNS-based shifting cannot instantly protect an overloaded region; keep regional capacity headroom and load shedding ready for cached-DNS traffic.",
      "Configure JVM and container runtimes to respect DNS TTLs rather than caching resolved IPs forever."
    ],
    antiPatterns: [
      "Assuming a 30-second DNS TTL guarantees 30-second failover, ignoring sticky client and ISP caches.",
      "Running un-proxied long-lived stateful TCP sessions directly over raw BGP Anycast without connection-aware edge termination, causing mid-stream resets on BGP flaps.",
      "Using a single-region health-check prober whose own network outage marks healthy regions down.",
      "Failing over 100% of a failed region's traffic onto a warm region that was not capacity-tested for 2× peak load."
    ],
    triggerPhrases: [
      "dns failover took ten minutes to drain traffic",
      "bgp anycast vs geo dns",
      "tcp connections dropped during anycast route flap",
      "multi-region traffic steering",
      "edns client subnet wrong region",
      "health check marked all regions down"
    ],
    companionTerms: ["multi-region-active-active-vs-passive", "l7-load-balancing-health-checks"],
    relatedTerms: ["edge-cdn-stale-while-revalidate", "tcp-head-of-line-http3-quic", "disaster-recovery-rpo-rto-game-days", "cell-based-architecture-blast-radius"],
    promptRule: "Combine Anycast edge termination with multi-vantage health-checked regional routing, and plan for sticky DNS caches plus capacity headroom during regional failover.",
    promptAvoid: "assuming DNS TTL equals failover time, single-vantage health checkers and un-proxied stateful Anycast TCP.",
    demoConfig: {
      archetype: "architecture-tradeoff-dial",
      caption: "Four global routing designs scored on failover speed, TCP session stability, traffic precision, and operational overhead.",
      axes: ["Failover speed", "TCP session stability", "Fine-grained traffic steering", "DDoS absorption", "Operational simplicity"],
      options: [
        { id: "geo-dns", label: "Geo-DNS with 60 s TTL", scores: [45, 95, 65, 40, 95], bestFor: "Straightforward multi-region apps where 3–5 minute failover drains are within RTO.", avoidWhen: "Sub-minute regional evacuation or instant weighted traffic draining is required." },
        { id: "raw-anycast", label: "Raw BGP Anycast to origin", scores: [90, 45, 35, 100, 60], bestFor: "Stateless UDP/DNS services and short request-response workloads needing maximum DDoS absorption.", avoidWhen: "Long-lived stateful TCP or WebSocket connections cannot tolerate BGP route changes." },
        { id: "anycast-edge-l7", label: "Anycast edge + global L7 proxy", scores: [95, 90, 95, 95, 45], bestFor: "Global user-facing APIs and web apps needing fast failover, low TLS latency and precise regional weights.", avoidWhen: "Traffic is strictly single-region or budget forbids global edge infrastructure." },
        { id: "weighted-dns", label: "Active-passive DNS failover", scores: [40, 95, 50, 35, 90], bestFor: "Simple primary + DR standby setups with low steady-state complexity.", avoidWhen: "Both regions must serve live traffic simultaneously to keep caches warm." }
      ],
      presets: [
        { id: "global-api", label: "Global low-latency SaaS API", recommendedOptionId: "anycast-edge-l7", rationale: "Edge proxies terminate TLS at the PoP selected by routing, while the global L7 layer shifts traffic between regional pools." },
        { id: "dns-service", label: "Stateless DNS / edge DDoS shield", recommendedOptionId: "raw-anycast", rationale: "Anycast can spread a flood across multiple PoPs without requiring per-connection state for stateless DNS queries." },
        { id: "lean-multi", label: "Lean multi-region startup", recommendedOptionId: "geo-dns", rationale: "Provides regional locality and basic health failover with minimal infrastructure overhead." }
      ]
    }
  },
  {
    slug: "tcp-head-of-line-http3-quic",
    term: "TCP head-of-line blocking",
    aka: ["HTTP/3 QUIC", "0-RTT connection migration", "multiplexed transport streams"],
    domain: "systems-design-infra",
    short: "HTTP/2 stalls all multiplexed streams on one lost TCP packet; HTTP/3 over QUIC isolates streams over UDP seamlessly.",
    definition: "HTTP/2 multiplexes dozens of concurrent requests over a single TCP connection, solving HTTP/1.1's application-layer head-of-line blocking, yet TCP itself presents one strictly ordered byte stream to the kernel. When a single TCP packet drops on a lossy mobile or Wi-Fi network, the kernel holds back all subsequent packets until that packet is retransmitted, freezing every multiplexed HTTP/2 stream sharing the connection. HTTP/3 replaces TCP with QUIC over UDP, moving stream framing, loss recovery, and TLS 1.3 encryption into user space so a lost packet stalls only the single stream it belongs to. QUIC also cuts handshake latency to 1-RTT (and 0-RTT on resumption) and identifies connections by a Connection ID rather than the 4-tuple of IP and port, allowing mobile clients to switch seamlessly from Wi-Fi to cellular without re-handshaking.",
    voiceLineage: {
      primaryVoice: "Google SRE · Transport Protocols",
      voiceId: "hightower-google-sre",
      traditionNote: "Draws on modern internet transport engineering where moving congestion control and stream multiplexing into QUIC eliminates kernel-level head-of-line stalls on mobile networks."
    },
    typicalValues: [
      "New connection setup: TCP + TLS 1.3 takes 2 RTT; QUIC takes 1 RTT (0 RTT for repeat sessions).",
      "Under 1–2% packet loss (typical congested mobile), HTTP/3 cuts tail page-load latency by 15–35% vs HTTP/2.",
      "UDP port 443 is blocked on roughly 3–7% of strict corporate networks, making HTTP/2 fallback mandatory."
    ],
    implementationNotes: [
      "Enable HTTP/3 (Alt-Svc header + UDP 443) at your CDN or edge proxy while keeping HTTP/2 over TCP as an automatic Happy Eyeballs fallback.",
      "Do not allow non-idempotent POST/DELETE mutations over QUIC 0-RTT early data, because 0-RTT packets are vulnerable to replay attacks.",
      "Tune kernel UDP receive buffers and GSO/GRO offloading when terminating high-throughput QUIC on self-managed proxies to avoid excess CPU overhead.",
      "Measure real-user (RUM) tail latency segmented by mobile vs desktop and packet-loss cohorts; HTTP/3 gains show up at p95/p99, not cleanly on lossless lab Ethernet."
    ],
    antiPatterns: [
      "Assuming HTTP/2 eliminated head-of-line blocking completely, then wondering why mobile p99 degrades worse than HTTP/1.1 multi-connection pools at 2% packet loss.",
      "Enabling QUIC 0-RTT on mutating checkout endpoints without replay protection or idempotency keys.",
      "Opening UDP 443 without checking that stateless firewalls and NAT gateways maintain sufficient UDP idle timeouts, causing silent connection blackholes.",
      "Benchmarking HTTP/3 on a lossless 1 ms loopback link and concluding it is slower than HTTP/2 due to user-space crypto CPU."
    ],
    triggerPhrases: [
      "http2 slower than http1 on lossy mobile network",
      "tcp head of line blocking",
      "should we enable http3 quic",
      "wifi to cellular switch drops connections",
      "quic 0-rtt replay security risk",
      "multiplexed streams stalled on one packet drop"
    ],
    companionTerms: ["anycast-dns-georouting-failover", "tail-latency-hedged-requests"],
    relatedTerms: ["l7-load-balancing-health-checks", "edge-cdn-stale-while-revalidate", "api-idempotency-keys", "core-web-vitals-lcp-inp-cls"],
    promptRule: "Enable HTTP/3 (QUIC) at the edge with automatic HTTP/2 fallback for lossy and mobile clients, and restrict 0-RTT early data strictly to idempotent reads.",
    promptAvoid: "replaying non-idempotent writes over 0-RTT, benchmarking QUIC only on lossless LANs and dropping HTTP/2 fallback.",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "Comparing HTTP/1.1, HTTP/2 over TCP, and HTTP/3 over QUIC across lossless broadband and lossy mobile networks.",
      rowLabels: ["HTTP/1.1 (6 TCP conns)", "HTTP/2 (1 TCP conn)", "HTTP/3 (QUIC / UDP)"],
      colLabels: ["New handshake RTTs", "Streams stalled by 1 lost packet", "Wi-Fi to 5G handoff"],
      colorScale: "status",
      modes: [
        {
          id: "mobile-loss",
          label: "Mobile network (1.5% packet loss, 80 ms RTT)",
          cells: [
            [
              { value: 2, display: "2 RTT × 6 conns", detail: "TCP + TLS handshake repeated across parallel sockets.", state: "warn" },
              { value: 1, display: "1 of 6 conns", detail: "Other 5 sockets keep moving, at the cost of 6× handshake overhead." },
              { value: 0, display: "All 6 conns reset", detail: "IP change breaks every TCP 4-tuple.", state: "warn" }
            ],
            [
              { value: 2, display: "2 RTT", detail: "One TCP + TLS 1.3 setup shared by all streams." },
              { value: 100, display: "100% of streams stall", detail: "Kernel TCP ordering freezes every multiplexed asset during retransmit.", state: "warn" },
              { value: 0, display: "Full reconnect (2 RTT)", detail: "IP change forces a brand-new TCP + TLS handshake.", state: "warn" }
            ],
            [
              { value: 1, display: "1 RTT (0 RTT repeat)", detail: "Transport + TLS 1.3 combined in one round trip." },
              { value: 1, display: "1 stream only", detail: "Independent QUIC streams keep delivering unblocked assets." },
              { value: 1, display: "0 RTT migration", detail: "Connection ID survives IP/port change seamlessly." }
            ]
          ],
          summaryReadout: { label: "Best transport under mobile loss & roaming", value: "HTTP/3 (QUIC)" }
        },
        {
          id: "corp-firewall",
          label: "Strict enterprise network (UDP 443 blocked)",
          cells: [
            [
              { value: 2, display: "2 RTT", detail: "Works over TCP 443 everywhere." },
              { value: 1, display: "1 of 6 conns", detail: "Low packet loss on wired Ethernet keeps blocking rare." },
              { value: 1, display: "Wired (no handoff)", detail: "Static IP makes migration unnecessary." }
            ],
            [
              { value: 2, display: "2 RTT", detail: "Works reliably over TCP 443." },
              { value: 0, display: "Near-zero stalls", detail: "Lossless corporate links make HTTP/2 fast and CPU-efficient." },
              { value: 1, display: "Wired (no handoff)", detail: "Single persistent connection stays stable." }
            ],
            [
              { value: 0, display: "Blocked, falls back", detail: "UDP 443 drops; Happy Eyeballs races and falls back to HTTP/2.", state: "warn" },
              { value: 0, display: "Served via HTTP/2", detail: "Automatic fallback keeps connectivity seamless." },
              { value: 0, display: "Needs HTTP/2 enabled", detail: "Never ship HTTP/3-only without TCP fallback.", state: "warn" }
            ]
          ],
          summaryReadout: { label: "Fallback requirement", value: "Always serve HTTP/2 alongside HTTP/3" }
        }
      ]
    }
  },
  {
    slug: "mtls-service-mesh-identity",
    term: "mTLS service mesh & SPIFFE workload identity",
    aka: ["mutual TLS service mesh", "SPIFFE SVID identity", "sidecar vs ambient mesh", "east-west mTLS"],
    domain: "systems-design-infra",
    short: "Mint short-lived SPIFFE identities per workload and enforce mutual TLS plus L7 authorization automatically at the mesh proxy.",
    definition: "Mutual TLS (mTLS) requires both client and server to present and verify X.509 certificates during the TLS handshake, establishing encrypted transport and strong cryptographic identity for east-west service traffic. In dynamic container clusters where pod IPs churn every minute, a service mesh (such as Istio, Linkerd, or Cilium ambient mesh) paired with SPIFFE/SPIRE automates node and workload attestation, mints short-lived SVID certificates encoding the workload identity (spiffe://trust-domain/ns/orders/sa/api), and rotates them transparently without app restarts. Separating identity and L7 policy enforcement into a sidecar or per-node ambient proxy keeps application code free of certificate plumbing, though teams must budget for proxy memory, latency overhead, and control-plane CA availability. Strict mTLS must be paired with explicit L7 authorization policies, since encryption alone still lets any compromised pod in the mesh call any other service.",
    voiceLineage: {
      primaryVoice: "Kelsey Hightower · Service Mesh & mTLS",
      voiceId: "hightower-google-sre",
      traditionNote: "Follows cloud-native platform practice of offloading short-lived cryptographic workload identity and east-west mTLS policy from application code to declarative mesh infrastructure."
    },
    typicalValues: [
      "SVID workload certificate lifetime of 1–24 hours, auto-rotated at 50% TTL with zero connection drops.",
      "Sidecar proxy overhead: ~1–3 ms added p99 per hop and ~50–100 MB RAM per pod; ambient/eBPF node proxies cut per-pod memory sharply.",
      "Rollout sequence: PERMISSIVE mTLS first -> verify 100% mesh traffic -> enforce STRICT mTLS -> add deny-by-default L7 AuthZ."
    ],
    implementationNotes: [
      "Roll out mTLS in PERMISSIVE mode first and verify telemetry shows zero plaintext callers before switching namespaces to STRICT.",
      "Pair mTLS with explicit L7 AuthorizationPolicy rules restricting both caller SPIFFE identity and allowed HTTP methods/paths.",
      "Ensure the mesh CA and root certificate rotation path are tested regularly; an expired intermediate CA can take down the entire cluster at once.",
      "Evaluate sidecar-less ambient or eBPF-assisted mesh modes if high pod density makes per-pod sidecar memory or startup ordering painful."
    ],
    antiPatterns: [
      "Enabling STRICT mTLS without L7 authorization policies and claiming zero-trust compliance while any mesh pod can call payments.",
      "Running a service mesh with a single unmonitored CA root certificate that expires silently and severs all east-west RPCs.",
      "Allowing application containers to mount long-lived static PEM files manually instead of automated SDS rotation.",
      "Ignoring sidecar startup and shutdown ordering, causing jobs or pods to fail early network calls or hang after the main container exits."
    ],
    triggerPhrases: [
      "how to set up mtls between kubernetes services",
      "spiffe spire workload identity",
      "istio sidecar memory overhead vs ambient mesh",
      "mesh certificate expired broke cluster",
      "permissive vs strict mtls rollout",
      "east-west service authentication"
    ],
    companionTerms: ["zero-trust-least-privilege", "secret-rotation-short-lived-credentials"],
    relatedTerms: ["l7-load-balancing-health-checks", "graceful-shutdown-connection-draining", "kubernetes-requests-limits-oomkill", "immutable-infrastructure-declarative-iac"],
    promptRule: "Issue auto-rotated SPIFFE workload certificates through the mesh, migrate PERMISSIVE to STRICT mTLS, and enforce explicit L7 caller-identity authorization policies.",
    promptAvoid: "mTLS without authorization rules, manual static PEM certificates and unmonitored mesh CA expiries.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "An east-west call from orders-api to payments-api through an mTLS mesh. Cryptographic identity plus L7 policy blocks lateral movement even inside the same cluster.",
      nodes: [
        { id: "ca", label: "SPIRE / mesh CA (1h SVID)", layer: "Control" },
        { id: "srcProxy", label: "caller proxy (orders-api)", layer: "Data plane" },
        { id: "dstProxy", label: "target proxy (payments-api)", layer: "Data plane" },
        { id: "authz", label: "L7 AuthZ policy check", layer: "Policy" },
        { id: "app", label: "payments-api handler", layer: "Workload" }
      ],
      edges: [
        { from: "ca", to: "srcProxy" },
        { from: "ca", to: "dstProxy" },
        { from: "srcProxy", to: "dstProxy" },
        { from: "dstProxy", to: "authz" },
        { from: "authz", to: "app" }
      ],
      scenarios: [
        {
          id: "authorized",
          label: "Valid SPIFFE SVID + allowed route",
          nodeStates: { ca: "healthy", srcProxy: "healthy", dstProxy: "healthy", authz: "healthy", app: "healthy" },
          summaryMetric: { label: "Outcome", value: "200 OK (mTLS verified, POST /charges allowed)" },
          explanation: "Both proxies validate short-lived SVIDs signed by the mesh CA; L7 policy confirms spiffe://prod/ns/orders/sa/api may call POST /charges."
        },
        {
          id: "lateral-move",
          label: "Compromised analytics pod tries payments",
          nodeStates: { ca: "healthy", srcProxy: "degraded", dstProxy: "healthy", authz: "failed", app: "skipped" },
          summaryMetric: { label: "Outcome", value: "403 Forbidden at proxy (blocked before app)" },
          explanation: "Even though the analytics pod holds a valid mesh certificate, L7 policy rejects its SPIFFE ID before the request reaches payments-api."
        },
        {
          id: "ca-expired",
          label: "Unmonitored intermediate CA expires",
          nodeStates: { ca: "failed", srcProxy: "failed", dstProxy: "failed", authz: "skipped", app: "skipped" },
          summaryMetric: { label: "Outcome", value: "cluster-wide handshake failure as SVIDs expire" },
          explanation: "When the CA stops issuing fresh certs, new connections fail TLS verification as 1 h SVIDs age out; automated rotation alerts prevent this."
        }
      ]
    }
  },
  {
    slug: "retry-storm-adaptive-concurrency",
    term: "Retry storm",
    aka: ["metastable retry storm", "per-client retry budget", "adaptive concurrency limits", "AIMD concurrency limiting"],
    domain: "systems-design-infra",
    short: "Cap retries with a budget and throttle concurrency from latency gradients so slowdowns never trigger retry storms.",
    definition: "A retry storm occurs when a backend slows down or begins timing out and every caller retries repeatedly, multiplying incoming load by 3–10× and pushing the service past saturation into a metastable failure state that persists even after the original trigger disappears. Exponential backoff with jitter spreads retries in time, yet under sustained overload jitter alone still adds massive extra load across a large fleet unless callers enforce a retry budget (typically capping retries at 10–20% of normal requests) and stop retrying overloaded responses. On the server side, adaptive concurrency limits (inspired by TCP congestion control such as AIMD or Vegas) measure baseline min-RTT vs observed latency gradients and dynamically shrink the in-flight concurrency limit before queues explode. Combining client retry budgets with server-side adaptive admission control prevents brownouts from cascading across multi-tier call graphs.",
    voiceLineage: {
      primaryVoice: "Marc Brooker · Overload & Retries",
      voiceId: "leach-brooker",
      traditionNote: "Draws on overload-control practice showing that unbudgeted retries across nested service tiers create metastable failures that only retry budgets and adaptive concurrency break."
    },
    typicalValues: [
      "Client retry budget: allow retries up to 10–20% of total requests plus a tiny per-second floor (for example 10 retries/s) for low-traffic services.",
      "Multi-tier amplification: 3 retries at each of 4 nested service hops can multiply leaf traffic by 4⁴ = 256×.",
      "Adaptive concurrency (Vegas/AIMD): shrinks in-flight limit multiplicatively when queueing delay rises above 2–3× min-RTT."
    ],
    implementationNotes: [
      "Retry at only one layer of the call stack (typically the edge or leaf client), never independently at every intermediate microservice hop.",
      "Enforce a token-bucket retry budget per client-target pair (as in Envoy and Finagle) so retries automatically shut off during systemic outages.",
      "Do not retry 429 Too Many Requests or 503 Overload responses immediately; honor Retry-After and propagate overload upward.",
      "Use adaptive concurrency limiters (Netflix concurrency-limits, Envoy adaptive concurrency) on latency-sensitive services instead of guessing static thread limits."
    ],
    antiPatterns: [
      "Stacking 3 automatic retries at the browser, API gateway, BFF, and downstream RPC client, turning one timeout into 81–256 backend calls.",
      "Retrying non-idempotent writes on 504 timeouts without an idempotency key, combining a retry storm with duplicate side effects.",
      "Setting timeouts shorter than normal p99 latency, so healthy slow requests get retried while still running on the server.",
      "Relying on static concurrency limits that are either too low for new hardware or too high when a downstream dependency slows down."
    ],
    triggerPhrases: [
      "service stayed down even after traffic returned to normal",
      "retry storm metastable failure",
      "retries at every microservice hop amplified load",
      "set up envoy retry budget",
      "adaptive concurrency limit aimd vegas",
      "timeout shorter than p99 causing retries"
    ],
    companionTerms: ["exponential-backoff-jitter", "load-shedding-admission-control"],
    relatedTerms: ["service-circuit-breaker-bulkhead", "distributed-backpressure-flow-control", "graceful-degradation-static-stability", "tail-latency-hedged-requests", "timeouts-deadline-propagation"],
    promptRule: "Retry at a single layer with jittered backoff and a 10–20% retry budget, and protect backends with server-side adaptive concurrency limits.",
    promptAvoid: "nested multi-hop retries, unbudgeted retry loops and timeouts shorter than healthy p99 latency.",
    demoConfig: {
      archetype: "curve-slider-sim",
      caption: "How retry amplification pushes a 60 req/s backend past its saturation cliff. Drag effective load (base traffic × retry factor) to see latency explode as utilization approaches 100%.",
      xLabel: "Effective arrival rate (req/s)",
      yLabel: "End-to-end latency (ms)",
      xRange: [0, 100],
      yRange: [0, 400],
      formulaId: "queue-saturation",
      sliders: [
        { id: "inputRate", label: "Effective load (base × retries)", min: 10, max: 90, step: 1, defaultValue: 40, unit: "req/s" },
        { id: "capacity", label: "Backend capacity", min: 40, max: 100, step: 10, defaultValue: 60, unit: "req/s" },
        { id: "serviceMs", label: "Base service time", min: 10, max: 50, step: 5, defaultValue: 20, unit: "ms" }
      ],
      presets: [
        { label: "Healthy traffic (1× load)", values: { inputRate: 40, capacity: 60, serviceMs: 20 } },
        { label: "Budgeted retries (+15% cap)", values: { inputRate: 46, capacity: 60, serviceMs: 20 } },
        { label: "Unbounded retry storm (2× load)", values: { inputRate: 80, capacity: 60, serviceMs: 20 } }
      ],
      readouts: [
        { id: "utilization", label: "Utilization", unit: "%" },
        { id: "latencyAtRate", label: "Expected latency", unit: "ms" },
        { id: "maxRateAtSlo", label: "Max rate under 200 ms SLO", unit: "req/s" },
        { id: "backlogGrowth", label: "Queue growth / s", unit: "req/s" }
      ]
    }
  },
  {
    slug: "cell-based-architecture-blast-radius",
    term: "Cell-based architecture & fault isolation",
    aka: ["cellular architecture", "swimlane isolation", "blast-radius sharding", "cell router partitioning"],
    domain: "systems-design-infra",
    short: "Partition a service into share-nothing cells behind a thin router, limiting exposure when a failure stays inside one cell.",
    definition: "A cell-based architecture splits a large service into multiple self-contained, identically configured instances called cells, each owning its own compute, caches, queues, and database shard for a fixed subset of tenants or accounts. A thin, ultra-simple cell router sits in front and maps incoming requests deterministically by partition key (such as tenant_id) to the owning cell without cross-cell communication on the hot path. Because cells share no mutable runtime state and receive code and configuration changes sequentially (starting with a small canary cell), a failure confined to one cell exposes at most the largest cell's share of customers, or 1/N when customers are evenly distributed. Scaling out means adding another pre-tested cell of fixed maximum size rather than pushing one global database or cluster past untested limits.",
    voiceLineage: {
      primaryVoice: "Marc Brooker · Cellular Architecture",
      voiceId: "leach-brooker",
      traditionNote: "Draws on hyperscale AWS architecture where bounding maximum unit size into independent cells guarantees that no single bug, tenant, or scale cliff can cause a global outage."
    },
    typicalValues: [
      "With customers split evenly across 4–20 cells per region, one cell holds 5–25% of regional customers.",
      "Cell router stays strictly stateless with minimal dependencies to keep router downtime well below that of individual cells.",
      "Wave-based deployment: 1 canary cell -> 10% of cells -> 50% -> 100%, with bake checks between waves."
    ],
    implementationNotes: [
      "Choose a clean, immutable partition key (account_id, org_id, or workspace_id) so almost all transactions stay inside one cell with zero cross-cell joins.",
      "Keep the cell router radically thin — lookup table plus routing only, no business logic, no heavy database calls, and statically stable cached routing maps.",
      "Deploy code, schema migrations, and config changes cell-by-cell rather than globally, and halt the rollout if the canary fails.",
      "Test cell migration (moving a growing tenant from a crowded cell to a fresh cell) early while tenant datasets are still manageable."
    ],
    antiPatterns: [
      "Building cells that all share one global Redis cluster, one global control database, or one global feature-flag push, silently re-introducing a 100% shared blast radius.",
      "Putting complex authorization or aggregation logic into the cell router, turning the router itself into a fragile global monolith.",
      "Letting cells grow unbounded instead of capping cell size and stamping out a new cell when a cell hits its load ceiling.",
      "Deploying every cell simultaneously from one Terraform apply or CI stage, losing the progressive blast-radius benefit of cells."
    ],
    triggerPhrases: [
      "one bad deploy took down every customer globally",
      "how does cell based architecture work",
      "limit blast radius to subset of tenants",
      "scale beyond one huge database cluster",
      "cell router design",
      "shared failure domain across all customers"
    ],
    companionTerms: ["multi-tenant-noisy-neighbor-isolation", "graceful-degradation-static-stability"],
    relatedTerms: ["chaos-engineering-blast-radius", "consistent-hashing-ring", "multi-region-active-active-vs-passive", "canary-blue-green-rollout"],
    promptRule: "Stamp out fixed-size, share-nothing cells behind a thin statically stable router and roll out code and config changes wave-by-wave across cells.",
    promptAvoid: "shared global dependencies beneath cells, fat cell routers and simultaneous all-cell deployments.",
    demoConfig: {
      archetype: "funnel-flow-sankey",
      caption: "100,000 active accounts when a bad configuration change or poison tenant hits. With 20 equally populated cells, halting at the first canary exposes 5% of accounts and affects 1.5% in this example.",
      modes: [
        {
          id: "single-fleet",
          label: "One global fleet (no cells)",
          steps: [
            { label: "Total active accounts", count: 100000, pctOfStart: 100 },
            { label: "Sharing the single global pool", count: 100000, pctOfStart: 100, dropoffNote: "Every account rides on one database and config push." },
            { label: "Exposed to bad config / poison load", count: 100000, pctOfStart: 100 },
            { label: "Accounts experiencing outage", count: 100000, pctOfStart: 100, dropoffNote: "100% blast radius until global rollback finishes." }
          ],
          headlineMetric: { label: "Blast radius", value: "100% (100,000 accounts)" }
        },
        {
          id: "eight-cells",
          label: "8 independent cells",
          steps: [
            { label: "Total active accounts", count: 100000, pctOfStart: 100 },
            { label: "Mapped to affected Cell 3", count: 12500, pctOfStart: 12.5, dropoffNote: "7 of 8 cells share zero state with Cell 3." },
            { label: "Exposed to poison load in Cell 3", count: 12500, pctOfStart: 12.5 },
            { label: "Accounts experiencing outage", count: 12500, pctOfStart: 12.5, dropoffNote: "87.5% of accounts remain completely unaffected." }
          ],
          headlineMetric: { label: "Blast radius", value: "12.5% (12,500 accounts)" }
        },
        {
          id: "twenty-cells-wave",
          label: "20 cells + wave rollout + router halt",
          steps: [
            { label: "Total active accounts", count: 100000, pctOfStart: 100 },
            { label: "Mapped to canary Cell 1 (1 of 20)", count: 5000, pctOfStart: 5, dropoffNote: "Change lands on Cell 1 first; 19 cells stay untouched." },
            { label: "Exposed during 3-minute canary check", count: 5000, pctOfStart: 5 },
            { label: "Accounts seeing an error before halt", count: 1500, pctOfStart: 1.5, dropoffNote: "Auto-rollback halts wave progression after Cell 1." }
          ],
          headlineMetric: { label: "Blast radius", value: "1.5% impacted; 19 of 20 cells untouched" }
        }
      ]
    }
  },
  {
    slug: "multi-region-active-active-vs-passive",
    term: "Multi-region topologies: active-active vs. active-passive",
    aka: ["active-active multi-region", "active-passive failover", "warm standby vs hot active", "regional data locality"],
    domain: "systems-design-infra",
    short: "Pick active-passive for simple single-writer state or regionalized active-active for low latency and fast failover.",
    definition: "Multi-region architectures survive full regional cloud outages and serve global users with low latency, but the write topology drives almost all complexity and cost. In active-passive, one primary region handles writes and a standby takes over on failure, with asynchronous replication risking lost writes during failover or synchronous replication protecting acknowledged writes at the cost of extra latency and possible write stalls. In active-active, multiple regions serve live traffic simultaneously, cutting failover time to seconds and giving users local latency, but writes must either be home-region-partitioned per user/tenant (regionalized active-active) or coordinated across continents via global consensus or conflict-resolving replication. Choosing active-active blindly doubles infrastructure spend and introduces subtle cross-region write conflicts that most products do not actually need.",
    voiceLineage: {
      primaryVoice: "Google SRE · Multi-Region Reliability",
      voiceId: "hightower-google-sre",
      traditionNote: "Reflects pragmatic multi-region engineering that recommends single-region multi-AZ first, then active-passive or regionalized active-active before paying the latency and complexity tax of global multi-master."
    },
    typicalValues: [
      "Single-region multi-AZ delivers ~99.95–99.99% availability at 1× regional complexity; true regional outages happen rarely compared to bad deploys.",
      "Active-passive warm standby with async replication: RTO 5–30 minutes, RPO seconds to minutes.",
      "Cross-continent synchronous consensus RTT: 70–180 ms per write (US-East to EU-West ~75 ms; US to APAC ~150 ms)."
    ],
    implementationNotes: [
      "Exhaust multi-AZ resilience, cell isolation, and safe deploys before jumping to active-active; deploys break far more availability budgets than whole-region failures.",
      "When building active-active, prefer home-region sharding (each user or tenant writes to their nearest home region with async backup elsewhere) over global multi-master on every row.",
      "Provision N+1 regional capacity so surviving regions can absorb 100% of a dead region's peak load without collapsing during failover.",
      "Run real regional evacuation drills quarterly — untested active-passive failovers almost always fail on stale secrets, DNS limits, or missing IAM rules."
    ],
    antiPatterns: [
      "Building global synchronous multi-master for every table when 95% of data belongs to a single tenant in one geography.",
      "Running active-active at 70% utilization in two regions so losing one region immediately overloads the survivor at 140%.",
      "Treating an unexercised warm standby region as a guaranteed 5-minute RTO without ever running a failover game day.",
      "Sharing a single-region auth provider, config service, or DNS control plane across an active-active data plane."
    ],
    triggerPhrases: [
      "should we build active active or active passive",
      "multi region database architecture",
      "survive an aws region outage",
      "cross region write latency too high",
      "warm standby vs hot active",
      "regional failover overloaded surviving region"
    ],
    companionTerms: ["anycast-dns-georouting-failover", "disaster-recovery-rpo-rto-game-days"],
    relatedTerms: ["cap-pacelc-tradeoffs", "cell-based-architecture-blast-radius", "crdt-conflict-free-replication", "replication-lag-read-your-writes"],
    promptRule: "Default to multi-AZ before multi-region, use active-passive or home-region-partitioned active-active when regional survival is required, and drill full regional evacuations.",
    promptAvoid: "blanket global multi-master, unexercised standby regions and active-active pools without N+1 failover headroom.",
    demoConfig: {
      archetype: "architecture-tradeoff-dial",
      caption: "Four regional reliability topologies scored across failover speed, write latency, conflict simplicity, and infrastructure cost.",
      axes: ["Regional outage RTO", "Normal write latency", "Consistency & conflict simplicity", "Cost efficiency", "Regional outage RPO"],
      options: [
        { id: "multi-az", label: "Single-region multi-AZ", scores: [15, 95, 100, 100, 20], bestFor: "Most SaaS and e-commerce services where 99.95% SLOs do not justify multi-region complexity.", avoidWhen: "Compliance or strict 99.99%+ SLOs require surviving an entire cloud region outage." },
        { id: "active-passive", label: "Active-passive warm standby (async)", scores: [65, 95, 90, 75, 65], bestFor: "Systems needing regional DR survival with simple single-primary database semantics.", avoidWhen: "Failover must complete in seconds with zero lost transactions." },
        { id: "regional-active", label: "Active-active (home-region sharded)", scores: [85, 95, 80, 60, 75], bestFor: "Global multi-tenant apps where each customer's data lives in their home region with local write speed.", avoidWhen: "Users frequently mutate shared global state across continents simultaneously." },
        { id: "global-consensus", label: "Active-active global consensus", scores: [95, 35, 95, 35, 100], bestFor: "Global financial ledgers, identity directories and control planes requiring RPO=0 across regions.", avoidWhen: "Every request needs sub-20 ms writes or infrastructure budget is tight." }
      ],
      presets: [
        { id: "saas-core", label: "Standard B2B SaaS (99.9% SLO)", recommendedOptionId: "multi-az", rationale: "Single-region multi-AZ keeps latency, cost and consistency simple while handling AZ failures cleanly." },
        { id: "global-tenants", label: "Global multi-tenant app (US + EU + APAC)", recommendedOptionId: "regional-active", rationale: "Home-region sharding gives local low-latency writes and data residency without global multi-master conflicts." },
        { id: "global-ledger", label: "Zero-data-loss global ledger / auth", recommendedOptionId: "global-consensus", rationale: "Cross-region consensus can protect acknowledged writes through a regional outage at the cost of higher write latency." }
      ]
    }
  },
  {
    slug: "graceful-degradation-static-stability",
    term: "Graceful degradation & static stability",
    aka: ["static stability", "control-plane data-plane separation", "degraded fallback modes", "brownout load shedding"],
    domain: "systems-design-infra",
    short: "Keep the data plane serving from cached state when control planes fail, and shed optional features cleanly under load.",
    definition: "A statically stable system continues operating normally during a dependency or control-plane outage without needing to make new control-plane changes, launch new instances, or call the failed component to stay healthy. Rather than scaling up a standby cluster or querying a central config service during an outage, static stability pre-provisions failover capacity, caches routing tables and credentials locally on the data plane, and tolerates stale metadata gracefully until control recovers. Graceful degradation pairs with it by explicitly classifying features into critical paths (checkout, auth, read core data) and sheddable enhancements (recommendations, live pricing enrichment, avatars) that degrade to cached or omitted fallbacks under overload. Together they prevent a minor control-plane hiccup or non-essential service slowdown from turning into a total customer-facing outage.",
    voiceLineage: {
      primaryVoice: "Marc Brooker · Static Stability",
      voiceId: "leach-brooker",
      traditionNote: "Reflects the AWS reliability doctrine that the data plane must never depend synchronously on the control plane to serve existing traffic, especially during a disaster."
    },
    typicalValues: [
      "Control-plane / data-plane separation: data plane caches routing, auth keys (JWKS), and flags with 15 min–24 h stale-if-error grace.",
      "Pre-provisioned AZ headroom: running 3 AZs at <= 66% peak each lets the cluster absorb a full AZ loss with zero autoscaling needed.",
      "Degradation levels (0 = full, 1 = disable ML recs, 2 = serve cached catalog, 3 = read-only mode) toggled via a single cached kill-switch."
    ],
    implementationNotes: [
      "Decouple data plane from control plane: push or cache routing maps, feature flags, and public signing keys locally on every worker so a control-plane outage only pauses changes, not traffic.",
      "Maintain N+1 AZ headroom rather than relying on EC2/GKE autoscaling to spin up replacement nodes during a zone outage when every other customer is also scaling.",
      "Build explicit feature degradation tiers with tested fallbacks (omitted widgets, static defaults, cached snapshots) and exercise them in game days.",
      "Make sure fallback paths use strictly less compute and fewer downstream calls than the primary path, never more."
    ],
    antiPatterns: [
      "Querying a remote feature-flag, secrets, or IAM control plane synchronously on every incoming data-plane request without local caching.",
      "Assuming autoscaling will save you during an AZ failure, when cloud control planes are throttled or capacity-constrained.",
      "Building fallback paths that call an uncached database query, making overload worse the moment degradation triggers.",
      "Leaving degradation switches untested for a year until an outage reveals the fallback crashes on a null field."
    ],
    triggerPhrases: [
      "control plane outage took down serving traffic",
      "what is static stability",
      "graceful degradation fallback tiers",
      "autoscaling failed during az outage",
      "feature flag service down broke checkout",
      "keep serving when dependency fails"
    ],
    companionTerms: ["cell-based-architecture-blast-radius", "service-circuit-breaker-bulkhead"],
    relatedTerms: ["load-shedding-admission-control", "edge-cdn-stale-while-revalidate", "retry-storm-adaptive-concurrency", "chaos-engineering-blast-radius"],
    promptRule: "Keep data planes statically stable on locally cached control state with N+1 AZ headroom, and pre-build lighter-weight degradation fallbacks for non-critical features.",
    promptAvoid: "synchronous control-plane calls on hot paths, relying on crisis-time autoscaling and untested or heavier fallback paths.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "The central config/flag control plane and recommendations service both go dark during peak. Static stability keeps checkout serving from local cached state.",
      nodes: [
        { id: "ctrl", label: "config & flag control plane", layer: "Control" },
        { id: "cache", label: "local data-plane snapshot", layer: "Data plane" },
        { id: "checkout", label: "checkout service (N+1 AZs)", layer: "Core" },
        { id: "recs", label: "ML recommendations API", layer: "Optional" },
        { id: "resp", label: "customer checkout response", layer: "User" }
      ],
      edges: [
        { from: "ctrl", to: "cache" },
        { from: "cache", to: "checkout" },
        { from: "checkout", to: "recs" },
        { from: "checkout", to: "resp" },
        { from: "recs", to: "resp" }
      ],
      scenarios: [
        {
          id: "dynamic-coupled",
          label: "Dynamic control-plane calls on hot path",
          nodeStates: { ctrl: "failed", cache: "skipped", checkout: "failed", recs: "failed", resp: "failed" },
          summaryMetric: { label: "Checkout availability", value: "0% (control plane took down data plane)" },
          explanation: "Checkout calls the flag control plane synchronously on every request; when control fails, every order returns 500."
        },
        {
          id: "static-stable",
          label: "Statically stable data plane + graceful degradation",
          nodeStates: { ctrl: "failed", cache: "healthy", checkout: "healthy", recs: "skipped", resp: "healthy" },
          summaryMetric: { label: "Checkout availability", value: "99.98% (recs omitted, flag updates paused)" },
          explanation: "Checkout keeps serving from its last known-good local snapshot and drops optional recommendations cleanly until control recovers."
        },
        {
          id: "healthy-steady",
          label: "Normal steady state",
          nodeStates: { ctrl: "healthy", cache: "healthy", checkout: "healthy", recs: "healthy", resp: "healthy" },
          summaryMetric: { label: "Checkout availability", value: "99.99% (full features, async config sync)" },
          explanation: "Control plane asynchronously refreshes local snapshots every 30 s; hot-path requests never wait on control."
        }
      ]
    }
  },
  {
    slug: "kubernetes-requests-limits-oomkill",
    term: "Kubernetes resource requests and limits",
    aka: ["K8s CPU throttling", "OOMKilled exit code 137", "Guaranteed vs Burstable QoS", "CFS quota throttling"],
    domain: "systems-design-infra",
    short: "Set memory requests equal to limits for predictable OOM bounds, and avoid tight CPU limits that cause CFS stalls.",
    definition: "In Kubernetes, resource requests control where the scheduler places a pod and its baseline CPU shares, whereas limits enforce hard runtime caps through Linux cgroups. At the memory limit, the kernel tries to reclaim memory and may kill a process if reclaim fails, while setting the memory request below the limit lets nodes overcommit memory and puts Burstable pods at risk of eviction under node pressure. CPU is compressible, yet setting a tight CPU limit activates Linux CFS bandwidth quotas (commonly enforced in 100 ms periods) so a Go or Java service running ten busy threads under a one-CPU limit burns its 100 ms quota in 10 ms and gets frozen for the remaining 90 ms even when the node has idle cores. Production clusters typically set memory requests equal to memory limits (sizing language heaps like GOMEMLIMIT or JVM -Xmx below the limit), while setting accurate CPU requests and omitting or generously sizing CPU limits on latency-sensitive services.",
    voiceLineage: {
      primaryVoice: "Kelsey Hightower · Container Resource Management",
      voiceId: "hightower-google-sre",
      traditionNote: "Follows cloud-native operational wisdom that Linux cgroup mechanics — incompressible memory vs CFS CPU periods — dictate pod stability far more than naive spreadsheet limits."
    },
    typicalValues: [
      "Memory: request == limit (for example 2 GiB / 2 GiB), with runtime heap cap (GOMEMLIMIT / -Xmx) at 75–85% of container limit.",
      "CPU CFS quota period: 100 ms default; alert if nr_throttled / nr_periods exceeds 5–10% on latency-sensitive pods.",
      "QoS classes: Guaranteed (mem+cpu req == limit) evicted last; Burstable evicted second; BestEffort (no req/limit) evicted first."
    ],
    implementationNotes: [
      "Always set memory requests equal to memory limits on production services so node scheduling matches worst-case memory footprint and avoids sudden node-pressure evictions.",
      "Align application memory limits with the cgroup limit (GOMEMLIMIT in Go, -XX:MaxRAMPercentage in Java, --max-old-space-size in Node) leaving 15–25% headroom for off-heap buffers and OS page overhead.",
      "Monitor container_cpu_cfs_throttled_periods_total alongside p99 latency; removing unnecessary CPU limits while keeping accurate CPU requests often cuts p99 spikes in half.",
      "Use Vertical Pod Autoscaler (VPA) in recommendation mode to right-size requests from observed usage rather than copying boilerplate manifests."
    ],
    antiPatterns: [
      "Setting tight CPU limits (for example 500m) on a 4-thread web server, causing severe 80–100 ms CFS throttling stalls on an otherwise idle node.",
      "Running pods with no requests or limits (BestEffort QoS), so the kubelet kills them first during any node memory squeeze.",
      "Setting JVM -Xmx or Node heap equal to 100% of the container memory limit, leaving no headroom at full heap usage for native memory or TLS buffers and risking an OOM kill.",
      "Raising memory limits blindly after every OOMKill without profiling for leaks or unbounded in-memory caches."
    ],
    triggerPhrases: [
      "pod keeps getting oomkilled exit code 137",
      "p99 latency spikes even though node cpu is low",
      "kubernetes cpu throttling cfs quota",
      "should we set cpu limits in kubernetes",
      "guaranteed vs burstable qos eviction",
      "jvm or go pod oom inside container"
    ],
    companionTerms: ["pod-disruption-budget-autoscaling", "graceful-shutdown-connection-draining"],
    relatedTerms: ["continuous-profiling-flamegraphs", "mtls-service-mesh-identity", "cloud-finops-egress-unit-economics", "distributed-backpressure-flow-control"],
    promptRule: "Set memory requests equal to limits with runtime heap caps at 75–85% of the limit, size CPU requests from real p99 load, and avoid tight CPU limits on latency-sensitive pods.",
    promptAvoid: "BestEffort pods with no requests, tight CFS CPU limits on multi-threaded APIs and runtime heaps sized at 100% of container memory.",
    demoConfig: {
      archetype: "schema-contract-validator",
      caption: "A Kubernetes container resource spec checked against cgroup and QoS reliability rules. Small manifest mistakes can trigger OOMKills or hidden CFS latency stalls.",
      baselineSchema: [
        { field: "memory.request", type: "quantity", required: true, constraint: "equals memory.limit (no memory overcommit)" },
        { field: "memory.limit", type: "quantity", required: true, constraint: ">= runtime heap cap / 0.85" },
        { field: "cpu.request", type: "millicores", required: true, constraint: "sized to p99 usage under real load" },
        { field: "cpu.limit", type: "millicores | unset", required: false, constraint: "unset or >= 4× burst to avoid CFS stalls" },
        { field: "runtime_heap_cap", type: "env (GOMEMLIMIT / -Xmx)", required: true, constraint: "75–85% of memory.limit" }
      ],
      mutations: [
        {
          id: "healthy-spec",
          label: "Mem req=limit 2Gi, GOMEMLIMIT=1638MiB, CPU req=1000m (no tight limit)",
          diffSummary: "mem: 2Gi/2Gi, cpu req: 1000m, heap cap: 1.6Gi",
          severity: "compatible",
          failingChecks: [],
          downstreamImpact: "Predictable scheduling, zero unexpected memory overcommit evictions, and smooth burst CPU without CFS throttling stalls."
        },
        {
          id: "tight-cpu-limit",
          label: "Add tight cpu.limit: 500m on 8-thread API pod",
          diffSummary: "+ cpu.limit: 500m (50 ms quota per 100 ms CFS window)",
          severity: "warning",
          failingChecks: ["multi-thread burst exhausts 50 ms CFS quota in ~6 ms"],
          downstreamImpact: "Pod freezes for up to 94 ms every period despite idle node cores; API p99 jumps from 35 ms to 280 ms."
        },
        {
          id: "best-effort",
          label: "Omit all requests and limits (BestEffort QoS)",
          diffSummary: "- memory.request, - memory.limit, - cpu.request",
          severity: "breaking",
          failingChecks: ["BestEffort QoS evicted first under node pressure", "scheduler packs unbounded pods on one node"],
          downstreamImpact: "Cluster bin-packing overcommits the node and kubelet evicts API pods during any neighboring batch job."
        },
        {
          id: "heap-equals-limit",
          label: "Set JVM -Xmx2g inside a 2Gi container memory limit",
          diffSummary: "~ runtime_heap_cap = 2Gi == memory.limit (0% off-heap headroom)",
          severity: "breaking",
          failingChecks: ["no headroom for metaspace, thread stacks, or page cache"],
          downstreamImpact: "If reclaim fails, the kernel may kill the JVM. Exit code 137 only means SIGKILL; confirm the container's last state reason is OOMKilled."
        }
      ]
    }
  },
  {
    slug: "pod-disruption-budget-autoscaling",
    term: "Pod disruption budgets (PDB) & autoscaling dynamics",
    aka: ["Kubernetes PDB", "HPA stabilization window", "voluntary disruption protection", "autoscaler thrashing"],
    domain: "systems-design-infra",
    short: "Protect minimum replicas during drains with non-blocking PDBs, and damp HPA scale-down with stabilization windows.",
    definition: "A Pod Disruption Budget (PDB) tells Kubernetes how many replicas of a replicated workload must remain available (minAvailable) or may be down (maxUnavailable) during voluntary disruptions such as cluster upgrades, node drains, and Karpenter/Cluster Autoscaler consolidation. Without a PDB, draining nodes during routine maintenance can evict every replica of a service simultaneously; conversely, a misconfigured PDB (such as minAvailable: 100% or maxUnavailable: 0 on a 1-replica deployment) deadlocks node drains and blocks security patching indefinitely. Horizontal Pod Autoscaling (HPA) reacts to load by adding or removing replicas, yet cold container startup plus metrics scraping lag means reactive CPU scaling often arrives 2–5 minutes after a flash spike hits and thrashes down prematurely without scale-down stabilization windows. Reliable orchestration pairs non-blocking PDBs, topology spread constraints across zones, and HPA tuned on latency or concurrency signals with conservative scale-down damping.",
    voiceLineage: {
      primaryVoice: "Kelsey Hightower · Orchestration & Autoscaling",
      voiceId: "hightower-google-sre",
      traditionNote: "Reflects declarative Kubernetes operations where availability invariants (PDBs, zone spread) and damped control loops (HPA stabilization) keep routine cluster maintenance invisible to users."
    },
    typicalValues: [
      "PDB target: maxUnavailable: 1 for 2+ replicas spread across AZs. Use minAvailable: 80% only if the workload stays at 5+ replicas.",
      "HPA scale-down stabilizationWindowSeconds: 300 s (5 minutes) to prevent oscillating scale-up/scale-down flapping.",
      "Node provisioning + image pull + readiness startup: 60–180 s for new nodes unless over-provisioned pause pods or fast Karpenter pools are present."
    ],
    implementationNotes: [
      "Set topologySpreadConstraints across availability zones alongside PDBs so a single-zone failure cannot wipe out all replicas at once.",
      "Never set maxUnavailable: 0 or minAvailable == replicas on a deployment; always allow at least 1 disruption so cluster upgrades can drain nodes cleanly.",
      "Scale stateless APIs on request concurrency, queue depth, or CPU at a conservative target (50–65%) rather than 85% CPU where tail latency is already degraded.",
      "Keep low-priority placeholder (over-provisioning) pods when sub-30-second burst scaling is required so new replicas claim warm nodes instantly."
    ],
    antiPatterns: [
      "Deploying critical services with replicas: 2 and no PDB, letting a routine node-pool upgrade evict both pods at the same time.",
      "Setting minAvailable: 1 on a replicas: 1 deployment, permanently blocking node drains and halting cluster security upgrades.",
      "Scaling on 1-minute CPU spikes with zero scale-down stabilization, causing continuous pod churn, cold caches, and connection resets.",
      "Assuming HPA handles sudden 10× traffic spikes when image pulls plus node scale-up take 3 minutes."
    ],
    triggerPhrases: [
      "cluster upgrade took down our api pods",
      "node drain stuck blocked by pdb",
      "hpa keeps scaling pods up and down",
      "autoscaler too slow for traffic spikes",
      "pod disruption budget minAvailable vs maxUnavailable",
      "spread pods across availability zones"
    ],
    companionTerms: ["kubernetes-requests-limits-oomkill", "graceful-shutdown-connection-draining"],
    relatedTerms: ["graceful-degradation-static-stability", "cold-start-serverless-vs-long-lived", "blue-green-vs-rolling-update-risks", "l7-load-balancing-health-checks", "autoscaling"],
    promptRule: "Attach non-blocking PDBs and multi-AZ topology spread constraints to replicated services, and damp HPA scale-down with stabilization windows and warm headroom.",
    promptAvoid: "zero-disruption deadlocking PDBs, missing PDBs on critical deployments and undamped reactive HPA thrashing.",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "How a 6-replica API behaves during a rolling node upgrade and a sudden 3× traffic burst under three Kubernetes orchestration configs.",
      rowLabels: ["No PDB + reactive 80% CPU HPA", "PDB maxUnavailable=1 + damped HPA", "PDB minAvailable=100% (misconfigured)"],
      colLabels: ["Node-pool upgrade impact", "3× burst recovery time", "Cluster drain / patching"],
      colorScale: "status",
      modes: [
        {
          id: "upgrade-event",
          label: "Routine node-pool upgrade",
          cells: [
            [
              { value: 0, display: "All 6 evicted at once", detail: "Two nodes drain simultaneously; service drops to 0 healthy pods for 45 s.", state: "warn" },
              { value: 210, display: "3.5 min (SLO breached)", detail: "80% CPU target leaves no headroom while new nodes boot.", state: "warn" },
              { value: 1, display: "Drains fast (unsafe)", detail: "Upgrade succeeds by sacrificing app availability.", state: "warn" }
            ],
            [
              { value: 1, display: "5 of 6 stay serving", detail: "Eviction API paces drains one pod at a time across AZs." },
              { value: 25, display: "25 s (warm headroom)", detail: "55% CPU target + pause-pod headroom absorbs spike smoothly." },
              { value: 1, display: "Drains cleanly", detail: "Upgrade finishes automatically with zero 5xx errors." }
            ],
            [
              { value: 1, display: "6 of 6 stay serving", detail: "No pods can be evicted voluntarily." },
              { value: 90, display: "90 s", detail: "Normal scaling behavior." },
              { value: 0, display: "Deadlocked forever", detail: "kubectl drain hangs indefinitely; OS security patches stall.", state: "warn" }
            ]
          ],
          summaryReadout: { label: "Only config passing both uptime and upgrades", value: "PDB maxUnavailable=1 + damped HPA" }
        },
        {
          id: "oscillating-load",
          label: "Sawtooth traffic (5-min bursts)",
          cells: [
            [
              { value: 0, display: "Eviction risk persists", detail: "Any voluntary eviction still risks simultaneous pod loss.", state: "warn" },
              { value: 180, display: "Thrashing (scale up/down loop)", detail: "Pods terminate right before the next burst arrives, keeping caches cold.", state: "warn" },
              { value: 1, display: "Unblocked", detail: "Drains proceed without protection." }
            ],
            [
              { value: 1, display: "Protected (min 5 ready)", detail: "PDB + zone spread hold steady through bursts." },
              { value: 15, display: "Steady (300 s damping)", detail: "Stabilization window holds warm pods across brief lulls." },
              { value: 1, display: "Clean rolling drains", detail: "Maintenance paces safely around active replicas." }
            ],
            [
              { value: 1, display: "Blocked evictions", detail: "Refuses even safe one-pod-at-a-time drains." },
              { value: 45, display: "Moderate", detail: "Scales up fine, cannot consolidate idle nodes afterward.", state: "warn" },
              { value: 0, display: "Autoscaler consolidation stuck", detail: "Idle nodes cannot be reclaimed, wasting cloud spend.", state: "warn" }
            ]
          ],
          summaryReadout: { label: "Recommended scale-down stabilization", value: "300 s (prevents flapping)" }
        }
      ]
    }
  },
  {
    slug: "cold-start-serverless-vs-long-lived",
    term: "Serverless cold starts",
    aka: ["FaaS cold starts", "provisioned concurrency", "SnapStart microVM restore", "serverless vs containers"],
    domain: "systems-design-infra",
    short: "Weigh serverless idle savings and burst scale against cold-start p99 latency, DB pool churn, and steady-load cost.",
    definition: "Serverless functions (FaaS) and scale-to-zero containers bill only while executing and scale rapidly on spiky workloads, but whenever concurrency exceeds warm sandboxes the platform must boot a microVM, load the runtime, import dependencies, and open fresh downstream TLS and database connections before handling the request. That cold start adds anywhere from 50 ms on lightweight runtimes to several seconds on heavy JVM, Python ML, or bloated Node bundles, appearing directly in p99 user latency during traffic ramps or right after deploys. Provisioned concurrency, SnapStart/CRIU snapshots, and small dependency bundles shrink cold starts sharply, yet at sustained high utilization long-lived containers or VMs usually win on both p99 predictability and total compute cost per million requests. The architecture decision rests on peak-to-average traffic ratio, p99 latency SLO, and stateful connection needs.",
    voiceLineage: {
      primaryVoice: "Marc Brooker · Serverless Runtime Architecture",
      voiceId: "leach-brooker",
      traditionNote: "Draws on Firecracker and Lambda runtime engineering showing how sandbox startup, snapshot restore, and utilization curves dictate when serverless outperforms long-lived fleets."
    },
    typicalValues: [
      "Cold-start p99: 50–250 ms for slim Go/Rust/Node bundles; 500 ms–4 s for large Python or un-snapshotted JVM functions.",
      "Break-even crossover: serverless typically wins on cost when peak-to-average traffic ratio > 3–5× or duty cycle < 25%; long-lived compute wins on steady 24/7 load.",
      "Database connection safety: always place a pooler (RDS Proxy / PgBouncer) in front of FaaS so 1,000 concurrent sandboxes do not open 1,000 direct DB connections."
    ],
    implementationNotes: [
      "Move SDK clients, TLS pools, and static config loading outside the per-request handler so warm invocations reuse them across calls.",
      "Trim bundle size aggressively (tree-shake dependencies, avoid importing full cloud SDK v2 monoliths) because cold-start duration scales strongly with unpacked package size.",
      "Use SnapStart / snapshot restore or provisioned concurrency for user-facing APIs with strict sub-200 ms p99 SLOs, and measure cold-start rate as an explicit SLI.",
      "Re-evaluate moving high-throughput, steady-state services to long-lived containers once serverless bills exceed equivalent reserved compute by 2–3×."
    ],
    antiPatterns: [
      "Deploying a 200 MB un-bundled Python or Java function behind a synchronous checkout endpoint without provisioned concurrency or SnapStart.",
      "Opening a fresh direct Postgres or Redis TCP connection inside every Lambda invocation, exhausting max_connections on the first traffic burst.",
      "Keeping a synthetic ping cron job to 'keep functions warm', which only warms 1 sandbox while concurrent bursts still hit cold starts.",
      "Running steady 24/7 high-QPS stream processors on per-invocation FaaS pricing instead of long-lived workers."
    ],
    triggerPhrases: [
      "lambda cold starts killing p99 latency",
      "serverless vs kubernetes cost crossover",
      "should we use provisioned concurrency or ecs",
      "scale to zero container startup slow",
      "keep lambda warm cron hack",
      "spiky webhook traffic compute choice"
    ],
    companionTerms: ["http-db-connection-pooling", "cloud-finops-egress-unit-economics"],
    relatedTerms: ["pod-disruption-budget-autoscaling", "kubernetes-requests-limits-oomkill", "tail-latency-hedged-requests", "graceful-shutdown-connection-draining"],
    promptRule: "Choose serverless for spiky, low-duty-cycle workloads with pooled DB connections and slim bundles, and use long-lived compute or provisioned concurrency for steady load or strict p99 SLOs.",
    promptAvoid: "cron warm-up hacks, bloated synchronous FaaS bundles and direct unpooled DB connections from serverless bursts.",
    demoConfig: {
      archetype: "architecture-tradeoff-dial",
      caption: "Four compute models scored across cold-start tail latency, idle cost efficiency, burst elasticity, and database-connection friendliness.",
      axes: ["Predictable p99 latency", "Idle-cost efficiency", "Instant burst elasticity", "Steady-load unit cost", "Connection-pool friendliness"],
      options: [
        { id: "faas-ondemand", label: "On-demand FaaS (Lambda / Cloud Functions)", scores: [40, 100, 95, 50, 35], bestFor: "Spiky webhooks, async event handlers, scheduled jobs and low-duty-cycle APIs.", avoidWhen: "Strict sub-100 ms p99 SLOs on heavy runtimes or sustained 24/7 high QPS." },
        { id: "faas-provisioned", label: "Provisioned-concurrency / SnapStart FaaS", scores: [85, 65, 90, 45, 55], bestFor: "User-facing serverless APIs that need rapid burst scale without cold-start spikes.", avoidWhen: "Steady high traffic where reserved containers cost a fraction of FaaS." },
        { id: "scale-zero-containers", label: "Scale-to-zero containers (Cloud Run / Fly)", scores: [65, 90, 80, 75, 70], bestFor: "HTTP services with concurrent requests per container and intermittent traffic.", avoidWhen: "First request after idle cannot absorb a 0.5–2 s container boot." },
        { id: "long-lived", label: "Always-on containers / Kubernetes fleet", scores: [95, 35, 55, 95, 95], bestFor: "Steady 24/7 APIs, low-latency trading/search paths and connection-heavy DB services.", avoidWhen: "Workloads sit idle 95% of the day or experience sudden 50× bursts." }
      ],
      presets: [
        { id: "webhooks", label: "Bursty webhook & image-resize pipeline", recommendedOptionId: "faas-ondemand", rationale: "Pays zero at idle and scales across hundreds of concurrent bursts instantly." },
        { id: "core-api", label: "24/7 high-QPS checkout API (< 50 ms p99)", recommendedOptionId: "long-lived", rationale: "Zero cold starts, persistent DB connection pools and lowest unit cost under steady load." },
        { id: "serverless-api", label: "Interactive serverless API with burst spikes", recommendedOptionId: "faas-provisioned", rationale: "Pre-warmed sandboxes eliminate baseline cold starts while retaining elastic burst headroom." }
      ]
    }
  },
  {
    slug: "blue-green-vs-rolling-update-risks",
    term: "Blue-green vs. rolling updates: surge, drift & skew",
    aka: ["rolling update maxSurge maxUnavailable", "version skew window", "blue-green cutover risks", "deployment strategy tradeoffs"],
    domain: "systems-design-infra",
    short: "Rolling updates save compute with version skew; blue-green removes skew and flips back fast at 2× peak compute cost.",
    definition: "Rolling updates replace instances incrementally using maxSurge and maxUnavailable parameters, keeping infrastructure cost close to 1× while creating a version-skew window where old and new application versions simultaneously read and write the same database, caches, and message queues. Blue-green deployments stand up a full idle twin environment on the new release and switch the load balancer over atomically, giving instant rollback and eliminating mixed-version traffic across stateless tiers, at the cost of 2× peak compute, cold caches on the green stack, and amplified connection storms against shared databases during the switch. Neither strategy protects against an incompatible database migration or a breaking cache serialization change — rolling updates break during the overlap, and blue-green breaks the moment you try to flip back to blue. Choosing between them depends on version-skew tolerance, cache warm-up sensitivity, rollback speed requirements, and compute headroom.",
    voiceLineage: {
      primaryVoice: "Martin Fowler · Deployment Strategies",
      voiceId: "ousterhout-fowler",
      traditionNote: "Draws on continuous-delivery engineering that evaluates blue-green, rolling, and canary strategies by their version-skew contracts, database coupling, and true rollback reversibility."
    },
    typicalValues: [
      "Kubernetes rolling defaults: maxSurge: 25% (rounded up), maxUnavailable: 25% (rounded down). Set maxUnavailable: 0 explicitly on latency-sensitive services.",
      "Blue-green compute peak: 200% during cutover and bake window; rollback latency: seconds (router switch) vs minutes (rolling reverse).",
      "Version skew window: every deploy must stay backward-compatible with at least N−1 schemas, serialized cache formats, and queue payloads."
    ],
    implementationNotes: [
      "Enforce N−1 backward compatibility on database schemas (expand-and-contract), cache value schemas (versioned keys), and queue messages regardless of deployment strategy.",
      "Warm green-stack caches and JIT/connection pools with synthetic or shadowed read traffic before flipping 100% of production load onto green.",
      "Size database max_connections for peak surge capacity (1.25× for rolling with maxSurge: 25%, or 2× during blue-green overlap).",
      "Combine progressive canary stages with fast automated rollback when you need small blast radius without paying 2× full-fleet blue-green overhead."
    ],
    antiPatterns: [
      "Running blue-green cutovers while keeping a shared Redis cache whose serialization format changed, crashing blue instantly when you try to roll back.",
      "Setting maxUnavailable: 50% on a rolling update during peak traffic, overloading the remaining half of the fleet mid-deploy.",
      "Assuming blue-green makes destructive ALTER TABLE migrations safe to roll back once green writes new schema data.",
      "Flipping 100% of traffic to a completely cold green fleet, triggering simultaneous JIT compilation, empty local caches, and connection-pool storms."
    ],
    triggerPhrases: [
      "blue green vs rolling deployment tradeoffs",
      "version skew errors during rolling deploy",
      "blue green rollback broke after schema change",
      "maxSurge and maxUnavailable settings",
      "cold green fleet spiked latency on cutover",
      "database connections doubled during blue green deploy"
    ],
    companionTerms: ["canary-blue-green-rollout", "graceful-shutdown-connection-draining"],
    relatedTerms: ["zero-downtime-schema-migration", "pod-disruption-budget-autoscaling", "immutable-infrastructure-declarative-iac", "blue-green-wap-deploy"],
    promptRule: "Keep schemas and caches N−1 compatible across every deploy, set maxUnavailable: 0 on rolling updates, and pre-warm green stacks plus DB connection headroom before blue-green cutovers.",
    promptAvoid: "unversioned cache format breaks, cold 100% green cutovers and destructive migrations tied to a single release.",
    demoConfig: {
      archetype: "architecture-tradeoff-dial",
      caption: "Four deployment strategies compared on rollback speed, version-skew elimination, compute efficiency, and blast-radius control.",
      axes: ["Instant rollback speed", "Zero mixed-version skew", "Peak compute efficiency", "Small initial blast radius", "Stateful / cache warmth"],
      options: [
        { id: "recreate", label: "In-place recreate (stop old, start new)", scores: [25, 100, 100, 10, 20], bestFor: "Internal batch workers or dev clusters where brief downtime is acceptable and single-version exclusivity is mandatory.", avoidWhen: "Any user-facing production service requiring zero-downtime deploys." },
        { id: "rolling", label: "Rolling update (maxSurge 25%, maxUnavailable 0)", scores: [55, 35, 90, 55, 85], bestFor: "Standard stateless services with N−1 schema compatibility and tight compute budgets.", avoidWhen: "Instant 1-second rollback or strict zero version skew is required." },
        { id: "blue-green", label: "Blue-green twin stack", scores: [100, 95, 35, 30, 50], bestFor: "Stateless apps needing instant router-flip rollback and clean single-version verification before cutover.", avoidWhen: "Running 2× compute or warming a cold twin fleet is prohibitively expensive." },
        { id: "canary", label: "Progressive canary (1%, 10%, 50%, 100%)", scores: [90, 35, 80, 100, 85], bestFor: "High-traffic consumer and payment APIs where limiting bad-build blast radius to 1–5% is paramount.", avoidWhen: "Low-traffic internal tools lack enough requests for meaningful canary metrics." }
      ],
      presets: [
        { id: "high-traffic-api", label: "High-traffic checkout API", recommendedOptionId: "canary", rationale: "Exposes only 1–5% of traffic first with automated SLI rollback while keeping caches warm." },
        { id: "instant-flip", label: "Strict single-version frontend/API with instant rollback", recommendedOptionId: "blue-green", rationale: "Eliminates mixed-version skew and lets operators flip back to the warm blue stack in seconds." },
        { id: "budget-stateless", label: "Cost-sensitive standard microservice", recommendedOptionId: "rolling", rationale: "Needs only 25% temporary surge capacity and preserves fleet cache warmth smoothly." }
      ]
    }
  },
  {
    slug: "multi-window-burn-rate-alerting",
    term: "Multi-window, multi-burn-rate SLO alerting",
    aka: ["multi-window burn-rate alerts", "fast-burn slow-burn paging", "error budget burn rate", "SLO alert precision and reset"],
    domain: "systems-design-infra",
    short: "Pair long and short burn-rate windows to page fast on outages, catch slow leaks, and clear right after recovery.",
    definition: "A single-window SLO alert forces a bad tradeoff: a short 5-minute window pages on brief harmless blips, while a long 6-hour window stays firing for hours after an incident is fixed and reacts slowly to sudden outages. Multi-window, multi-burn-rate alerting resolves this by requiring BOTH a long window (such as 1 hour) AND a companion short window (1/12th as long, such as 5 minutes) to exceed the same burn-rate threshold before firing. A burn rate of 1× consumes 100% of a 30-day error budget in 30 days, while 14.4× consumes 2% of the budget in 1 hour (exhausting the full budget in 50 hours) and justifies an immediate page; 6× over 6 hours/30 minutes catches medium burns, and 1–3× over 1–3 days files a non-paging ticket. Requiring the short window to stay above threshold guarantees that pages stop firing within minutes once engineers mitigate the root cause.",
    voiceLineage: {
      primaryVoice: "Google SRE · Alerting on SLOs",
      voiceId: "hightower-google-sre",
      traditionNote: "Codifies the Google SRE Workbook alerting framework that maximizes precision, detection speed, and reset time by gating every burn-rate tier on paired long and short windows."
    },
    typicalValues: [
      "Fast-burn page: 14.4× burn rate over 1 h AND 5 m (consumes 2% of 30-day budget; detects a 100% outage in ~2 minutes).",
      "Medium-burn page: 6× burn rate over 6 h AND 30 m (consumes 5% of 30-day budget; catches lingering 0.6% error leaks on a 99.9% SLO).",
      "Slow-burn ticket: 1× or 3× burn rate over 24 h–72 h AND 2 h–6 h (routed to Slack or issue tracker, never waking on-call at 3 a.m.)."
    ],
    implementationNotes: [
      "Implement both long-window and short-window PromQL or SLI expressions joined by AND, with the short window sized to roughly 1/12th of the long window.",
      "Route only high-burn tiers (14.4× and 6×) to PagerDuty; route slow-burn tiers (1×–3×) to business-hours tickets to protect on-call sleep.",
      "Add a minimum request-volume guard or synthetic probe on low-traffic endpoints so a single 500 out of 2 requests overnight does not compute a 500× burn rate.",
      "Include the current remaining error budget and exact failing SLI slice link directly in the alert payload so responders skip boilerplate triage."
    ],
    antiPatterns: [
      "Alerting on a single 6-hour burn window without a short-window gate, leaving the page firing for 5 hours after the fix already shipped.",
      "Setting a raw 5-minute threshold alert on > 1% errors without tying it to SLO budget, paging on every harmless 2-minute transient hiccup.",
      "Running burn-rate math on low-QPS overnight services with no minimum valid-event count, waking engineers over 1 stray bot error.",
      "Configuring slow-burn 1× alerts as high-urgency pages instead of work-hours tickets, recreating alert fatigue under an SLO label."
    ],
    triggerPhrases: [
      "slo alert stays firing for hours after fix",
      "multi window burn rate promql",
      "how to tune fast burn vs slow burn alerts",
      "14.4x burn rate google sre",
      "low traffic service false slo pages",
      "reduce paging noise with burn rate"
    ],
    companionTerms: ["service-slo-error-budget", "red-use-golden-signals-metrics"],
    relatedTerms: ["structured-observability-unknown-unknowns", "blameless-postmortem-five-whys-trap", "high-cardinality-wide-events", "canary-blue-green-rollout"],
    promptRule: "Alert on SLOs using paired long and short windows (1/12 ratio) across fast-burn paging tiers (14.4×, 6×) and slow-burn ticket tiers (1–3×), with low-traffic guards.",
    promptAvoid: "single long-window alerts with slow reset, slow-burn overnight pages and unguarded burn math on tiny request volumes.",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "The four standard Google SRE multi-window burn-rate tiers on a 99.9% 30-day SLO (0.1% error budget). Paired windows balance fast detection against fast alert reset.",
      rowLabels: ["14.4× (1 h & 5 m)", "6× (6 h & 30 m)", "3× (24 h & 2 h)", "1× (72 h & 6 h)"],
      colLabels: ["Budget spent before fire", "Reset time after fix", "Routing action"],
      colorScale: "status",
      modes: [
        {
          id: "full-outage",
          label: "Severe outage (10% error rate = 100× burn)",
          cells: [
            [
              { value: 2, display: "2% (~9 min)", detail: "Fires within minutes once both 1 h and 5 m windows cross 14.4×.", state: "warn" },
              { value: 5, display: "~5 min", detail: "Short 5 m window clears immediately after mitigation." },
              { value: 1, display: "Immediate page", detail: "Wakes on-call before major budget loss." }
            ],
            [
              { value: 5, display: "5% (~22 min)", detail: "Secondary backstop if outage oscillates." },
              { value: 30, display: "~30 min", detail: "Clears once 30 m window recovers." },
              { value: 1, display: "Immediate page", detail: "Escalates persistent incidents." }
            ],
            [
              { value: 10, display: "10% (~43 min)", detail: "Longer lookback for sustained burn." },
              { value: 120, display: "~2 h", detail: "Ticket closes cleanly after 2 h." },
              { value: 0.5, display: "Ticket (next business day)", detail: "No wake-up needed if fast-burn already paged." }
            ],
            [
              { value: 10, display: "10% (~43 min)", detail: "Tracks multi-day budget trajectory." },
              { value: 360, display: "~6 h", detail: "Clears after 6 h healthy run." },
              { value: 0.5, display: "Ticket / budget review", detail: "Feeds sprint reliability prioritization." }
            ]
          ],
          summaryReadout: { label: "Detection + reset on fast-burn tier", value: "Fires in ~9 min, clears in ~5 min" }
        },
        {
          id: "slow-leak",
          label: "Subtle brownout (0.4% errors = 4× burn)",
          cells: [
            [
              { value: 0, display: "Does not fire", detail: "4× is below the 14.4× fast-burn threshold." },
              { value: 0, display: "N/A (quiet)", detail: "Avoids waking on-call at 3 a.m. for a 7.5-day runway." },
              { value: 0, display: "Silent (intended)", detail: "Budget will last 7.5 days, not 2 hours." }
            ],
            [
              { value: 0, display: "Does not fire", detail: "4× stays below the 6× medium-burn tier." },
              { value: 0, display: "N/A (quiet)", detail: "Protects sleep while slow-burn handles it." },
              { value: 0, display: "Silent (intended)", detail: "Not yet a midnight emergency." }
            ],
            [
              { value: 10, display: "10% (~18 h)", detail: "Catches the 4× leak well before the 30-day budget empties.", state: "warn" },
              { value: 120, display: "~2 h", detail: "Resolves cleanly 2 h after fix ships." },
              { value: 1, display: "Actionable ticket", detail: "Team fixes it during normal work hours." }
            ],
            [
              { value: 10, display: "10% (~18 h)", detail: "Confirms steady budget erosion.", state: "warn" },
              { value: 360, display: "~6 h", detail: "Confirms sustained recovery." },
              { value: 1, display: "Actionable ticket", detail: "Prevents silent end-of-month SLO breach." }
            ]
          ],
          summaryReadout: { label: "Slow leak caught without 3 a.m. page", value: "3× tier opens ticket at 10% budget spent" }
        }
      ]
    }
  },
  {
    slug: "red-use-golden-signals-metrics",
    term: "RED, USE & four golden signals telemetry",
    aka: ["Four Golden Signals", "RED method metrics", "USE method resources", "symptom vs resource telemetry"],
    domain: "systems-design-infra",
    short: "Monitor request-facing services with RED + Saturation (Golden Signals), and diagnose resource bottlenecks with USE.",
    definition: "Three complementary telemetry frameworks organize production metrics without drowning teams in thousands of arbitrary counters. The Four Golden Signals (Latency, Traffic, Errors, and Saturation) define the user-facing health of any serving system, while the RED method (Rate, Errors, Duration) translates that directly into a standardized dashboard template for every microservice and API endpoint. When a RED metric degrades, engineers pivot to the USE method (Utilization, Saturation, and Errors) on every underlying resource — CPU, memory, disk IOPS, network interfaces, thread pools, and DB connection pools — to locate the physical bottleneck causing the symptom. Keeping RED for alerting and service overviews while using USE for deep infrastructure diagnosis prevents paging on noisy host metrics while preserving fast root-cause isolation.",
    voiceLineage: {
      primaryVoice: "Google SRE · Monitoring Distributed Systems",
      voiceId: "hightower-google-sre",
      traditionNote: "Combines the Google SRE Golden Signals with Tom Wilkie's RED and Brendan Gregg's USE methods to separate request-layer symptoms cleanly from resource-layer bottlenecks."
    },
    typicalValues: [
      "RED per service: req/s (Rate), non-2xx/5xx ratio (Errors), histogram p50/p95/p99 (Duration).",
      "USE per resource: % busy (Utilization), queue depth / run-queue / pool wait count (Saturation), OOMs / packet drops / timeouts (Errors).",
      "Histogram buckets aligned to SLO thresholds (for example 10, 25, 50, 100, 250, 500, 1000 ms) or native exponential histograms."
    ],
    implementationNotes: [
      "Auto-generate a uniform RED dashboard for every service from standard HTTP/gRPC middleware so any on-call engineer can read an unfamiliar service in 30 seconds.",
      "Measure Duration with HDR or Prometheus native histograms rather than client-computed averages or unmergeable per-pod summaries.",
      "Track Saturation explicitly (thread-pool queue depth, DB pool wait time, CPU run-queue length), because latency often spikes right before Utilization hits 100%.",
      "Never put unbounded high-cardinality labels (user_id, order_id) on RED/USE Prometheus series; carry those on wide events and traces instead."
    ],
    antiPatterns: [
      "Building 40-panel dashboards full of raw host metrics with no RED summary at the top, forcing responders to guess whether users are affected.",
      "Reporting mean response latency instead of p95/p99 duration histograms, masking severe tail regressions.",
      "Monitoring CPU Utilization while ignoring Saturation (CFS throttling, run-queue wait, connection-pool queue depth), missing bottlenecks at 60% CPU.",
      "Copying per-pod Summary quantiles into fleet dashboards and averaging the p99s across pods, which is mathematically invalid."
    ],
    triggerPhrases: [
      "what metrics should every microservice expose",
      "red method vs use method vs golden signals",
      "how to structure service dashboards",
      "cpu looks fine at 60 percent but latency is spiking",
      "saturation metric examples",
      "averaging p99 across pods"
    ],
    companionTerms: ["multi-window-burn-rate-alerting", "structured-observability-unknown-unknowns"],
    relatedTerms: ["service-slo-error-budget", "high-cardinality-wide-events", "continuous-profiling-flamegraphs", "kubernetes-requests-limits-oomkill", "autoscaling"],
    promptRule: "Standardize every service on RED + Saturation (Four Golden Signals) using mergeable histograms for alerting and triage, and apply USE to diagnose underlying resource bottlenecks.",
    promptAvoid: "averaging p99 across pods, host-first dashboards without RED symptoms and ignoring queue saturation metrics.",
    demoConfig: {
      archetype: "tree-hierarchy-split",
      caption: "Organizing telemetry by layer. RED + Golden Signals confirm user impact at the service boundary; USE pinpoints which hardware or pool resource is saturated underneath.",
      modes: [
        {
          id: "red-golden",
          label: "Service layer: RED + Golden Signals",
          root: {
            label: "checkout-api (user-facing symptoms)",
            value: "4 signals",
            children: [
              { label: "Rate / Traffic", value: "2,400 req/s", badge: "ok" },
              { label: "Errors", value: "1.8% 5xx (SLO 0.1%)", badge: "alert" },
              { label: "Duration (p50 / p99)", value: "42 ms / 1,920 ms", badge: "tail spike" },
              { label: "Saturation", value: "DB pool wait queue = 140", badge: "bottleneck" }
            ]
          },
          rollup: "none",
          reconciliationNote: "RED + Saturation immediately confirms customer impact and points directly toward the database connection pool before touching raw host graphs."
        },
        {
          id: "use-resources",
          label: "Resource layer: USE drill-down",
          root: {
            label: "Underlying resources (bottleneck check)",
            value: "3 subsystems",
            children: [
              {
                label: "Pod CPU",
                value: "Util 48% · Sat 0% · Err 0",
                badge: "healthy"
              },
              {
                label: "Postgres connection pool",
                value: "Util 100% · Sat 140 waiting · Err 43 timeouts/s",
                badge: "root cause"
              },
              {
                label: "NVMe disk I/O",
                value: "Util 35% · Sat queue 2 · Err 0",
                badge: "healthy"
              }
            ]
          },
          rollup: "none",
          reconciliationNote: "Checking Utilization, Saturation, and Errors per resource proves CPU and disk are fine while the DB connection pool is 100% saturated."
        }
      ]
    }
  },
  {
    slug: "continuous-profiling-flamegraphs",
    term: "Continuous profiling & flamegraphs (eBPF)",
    aka: ["eBPF continuous profiling", "CPU and heap flamegraphs", "differential flamegraphs", "always-on production profiler"],
    domain: "systems-design-infra",
    short: "Sample production stacks continuously under 1% CPU overhead and read flamegraph widths to find hot functions fast.",
    definition: "Continuous profiling runs a low-overhead sampling profiler (such as kernel eBPF perf events, Go pprof, or async-profiler) across production fleets 24/7, aggregating stack traces by CPU time, heap allocations, mutex contention, or wall-clock time. Flamegraphs visualize those stacks with call depth on the vertical axis and sample share on the horizontal width, making wide plateaus immediately reveal which function paths burn the most CPU or allocate the most garbage without guessing from high-level metrics. Differential flamegraphs compare two releases or time windows directly, highlighting exact functions whose resource share grew after a deploy. Unlike ad-hoc profiling attached only during an incident, always-on profiling captures transient tail-latency stalls, memory leaks, and gradual compute-cost regressions as they happen.",
    voiceLineage: {
      primaryVoice: "Charity Majors · Production Profiling",
      voiceId: "charity-majors",
      traditionNote: "Extends production observability down to the code-execution level, pairing wide events and traces with always-on stack profiles so engineers stop guessing why a span is slow."
    },
    typicalValues: [
      "Sampling frequency of 19–99 Hz via eBPF incurs < 0.5–1% CPU overhead and negligible latency impact.",
      "Finding a single hot serialization, regex, or compression loop routinely saves 20–50% of fleet compute spend.",
      "Link span IDs / trace IDs to profile samples (profile-guided tracing) to inspect stacks for slow p99 requests specifically."
    ],
    implementationNotes: [
      "Enable frame pointers (-fno-omit-frame-pointer) or ship DWARF/Go/JVM symbol tables so eBPF profilers resolve readable function names instead of raw hex addresses.",
      "Collect all four core profile types where supported: CPU (on-CPU cycles), alloc/heap (GC pressure), mutex/block (lock contention), and wall-clock (off-CPU I/O waits).",
      "Remember that standard CPU flamegraphs hide off-CPU blocking (waiting on locks, disk, or network); pair with wall-clock or off-CPU profiling when latency is high at low CPU.",
      "Diff flamegraphs between the previous and current build SHA during canary analysis to catch subtle CPU or allocation regressions automatically."
    ],
    antiPatterns: [
      "Optimizing code from intuition or microbenchmarks without reading a production flamegraph first, wasting weeks tuning functions that represent 0.5% of CPU.",
      "Running only on-CPU profiling to debug a slow service stuck waiting on mutexes or downstream network I/O.",
      "Reading flamegraph height (deep stack) as slowness instead of width (share of total samples).",
      "Turning on heavy tracing instrumentation for every helper function instead of using a < 1% overhead sampling profiler."
    ],
    triggerPhrases: [
      "cpu usage doubled after deploy but which function",
      "how to read a flamegraph",
      "ebpf continuous profiling overhead",
      "high gc pause memory allocation hot spot",
      "on-cpu vs off-cpu profiling",
      "find why a service is burning compute"
    ],
    companionTerms: ["red-use-golden-signals-metrics", "distributed-tracing-context-propagation"],
    relatedTerms: ["kubernetes-requests-limits-oomkill", "cloud-finops-egress-unit-economics", "high-cardinality-wide-events", "tail-based-vs-head-based-sampling"],
    promptRule: "Run always-on eBPF or runtime sampling profilers (< 1% overhead) for CPU, allocations, and lock contention, and read flamegraph widths and release diffs before optimizing.",
    promptAvoid: "guessing hot paths without production profiles, mistaking flamegraph depth for cost and debugging off-CPU lock waits with CPU-only profiles.",
    demoConfig: {
      archetype: "tree-hierarchy-split",
      caption: "Production CPU flamegraph shares for an ingestion worker (total 100% of sampled CPU). Width reveals a hidden JSON re-parsing and regex bottleneck consuming over half the fleet.",
      modes: [
        {
          id: "before-fix",
          label: "Before optimization (48 pods)",
          root: {
            label: "Total sampled CPU (all worker stacks)",
            value: "100%",
            children: [
              {
                label: "parsePayload(): regex + unbuffered JSON",
                value: "54%",
                badge: "hot plateau",
                children: [
                  { label: "regexp.Compile() called per request", value: "36%" },
                  { label: "reflect JSON unmarshal allocations", value: "18%" }
                ]
              },
              { label: "runtime.gcBgMarkWorker (GC pressure)", value: "24%", badge: "warn" },
              { label: "Core domain validation & routing", value: "14%" },
              { label: "TLS / HTTP framing & kernel syscalls", value: "8%" }
            ]
          },
          rollup: "sum",
          reconciliationNote: "Compiled-per-request regex plus GC pressure from throwaway JSON allocations consumed 78% of fleet CPU."
        },
        {
          id: "after-fix",
          label: "After pre-compiling regex + streaming parser (18 pods)",
          root: {
            label: "Total sampled CPU (62% fewer cores needed)",
            value: "100%",
            children: [
              { label: "Core domain validation & routing", value: "58%", badge: "ok" },
              { label: "TLS / HTTP framing & kernel syscalls", value: "22%" },
              { label: "parsePayload() (pre-compiled + pooled)", value: "12%", badge: "fixed" },
              { label: "runtime.gcBgMarkWorker", value: "8%" }
            ]
          },
          rollup: "sum",
          reconciliationNote: "Fixing the widest flamegraph plateau cut total fleet CPU by 62% and shifted remaining cycles into useful domain work."
        }
      ]
    }
  },
  {
    slug: "blameless-postmortem-five-whys-trap",
    term: "Blameless postmortem",
    aka: ["blameless incident review", "learning review", "contributing factors vs root cause", "Five Whys fallacy"],
    domain: "systems-design-infra",
    short: "Treat outages as multi-factor system failures rather than human error, replacing linear Five Whys with mechanical guardrails.",
    definition: "A blameless postmortem assumes every engineer acted reasonably given the information, tools, and incentives they had at the time, focusing the review on how the system allowed a mistake to reach production rather than who typed the command. Complex distributed outages almost never have a single root cause; they emerge from multiple interacting contributing factors such as a missing guardrail, misleading dashboard, stale runbook, and tight deployment coupling. The traditional Five Whys technique traps teams into fabricating one linear causal chain that conveniently stops at 'engineer forgot to check flag X', producing weak action items like 'be more careful' or 'add a manual checklist step'. High-reliability teams reconstruct an exact timeline (detection, diagnosis, mitigation), map all contributing factors across people, tooling, and architecture, and fund concrete engineering fixes (automated checks, safer defaults, circuit breakers) with named owners and deadlines.",
    voiceLineage: {
      primaryVoice: "Google SRE · Incident Learning",
      voiceId: "hightower-google-sre",
      traditionNote: "Follows safety-science and SRE incident-review practice showing that psychological safety plus systemic engineering guardrails prevent repeat outages far better than blaming individuals."
    },
    typicalValues: [
      "Draft postmortem published within 24–72 hours of mitigation while context is fresh; reviewed in a cross-team meeting within 1 week.",
      "Limit tracked P0/P1 action items to 2–5 high-leverage engineering guardrails with explicit owners and due dates (typically 2–4 weeks).",
      "Track action-item completion rate (> 85%) and repeat-incident rate as reliability health metrics."
    ],
    implementationNotes: [
      "Record exact timestamps for T0 (start of user impact), detection (alert fired), triage (cause found), and mitigation (SLI restored) so you can see where time was actually lost.",
      "Ban 'human error', 'forgot to check', or 'be more careful' as terminal causes; rewrite each as 'the system allowed an unsafe action without automated verification'.",
      "Replace manual checklist action items with mechanical controls: CI schema checks, staged rollouts, permission boundaries, or automated rollbacks.",
      "Share sanitized postmortems widely across engineering so teams learn from near-misses and outages outside their own service."
    ],
    antiPatterns: [
      "Naming an engineer as the root cause or penalizing them for breaking production, which trains everyone to hide future mistakes and slows incident response.",
      "Forcing a complex multi-service cascade into a linear Five Whys chain that ignores contributing observability, deploy, and capacity gaps.",
      "Generating 25 vague action items with no owners or sprint allocation so 22 of them rot in the backlog until the exact same outage recurs.",
      "Skipping postmortems on near-misses where luck alone prevented customer impact."
    ],
    triggerPhrases: [
      "how to write a good blameless postmortem",
      "five whys stopped at human error",
      "same outage keeps happening again",
      "postmortem action items never get done",
      "root cause vs contributing factors",
      "incident review template sre"
    ],
    companionTerms: ["service-slo-error-budget", "disaster-recovery-rpo-rto-game-days"],
    relatedTerms: ["multi-window-burn-rate-alerting", "chaos-engineering-blast-radius", "data-incident-severity-runbook", "structured-observability-unknown-unknowns"],
    promptRule: "Run blameless incident reviews that map multiple systemic contributing factors and timelines into 2–5 owned, mechanical engineering guardrails rather than human checklists.",
    promptAvoid: "blaming individuals, linear Five Whys stopping at human error and unowned action-item dumps.",
    demoConfig: {
      archetype: "schema-contract-validator",
      caption: "Evaluating an incident postmortem against SRE learning-review standards. Weak reviews blame individuals or add checklists; strong reviews ship mechanical guardrails.",
      baselineSchema: [
        { field: "causal_model", type: "contributing_factors[]", required: true, constraint: "systemic factors, never 'human error'" },
        { field: "timeline_metrics", type: "TTD / TTM / impact", required: true, constraint: "exact timestamps & SLO budget spent" },
        { field: "action_items", type: "list<guardrail>", required: true, constraint: "2–5 mechanical fixes with owner + due date" },
        { field: "tone", type: "blameless", required: true, constraint: "focuses on tooling & context, not individuals" }
      ],
      mutations: [
        {
          id: "systemic-review",
          label: "Multi-factor analysis + automated CI/canary guardrail with owner",
          diffSummary: "+ timeline TTD/TTM, + 3 systemic factors, + CI migration lock-timeout check (owner: @db-team, 14d)",
          severity: "compatible",
          failingChecks: [],
          downstreamImpact: "Eliminates the failure class permanently regardless of who runs the next deploy, while keeping psychological safety intact."
        },
        {
          id: "blame-human",
          label: "Root cause: 'Engineer ran migration without checking prod traffic'",
          diffSummary: "~ causal_model = human error; action = 'remind team to be careful'",
          severity: "breaking",
          failingChecks: ["blames individual instead of missing guardrail", "no mechanical engineering fix"],
          downstreamImpact: "The next engineer under pressure will trigger the exact same outage, and people will hesitate to report future mistakes."
        },
        {
          id: "five-whys-checklist",
          label: "Linear Five Whys ending in a 12-step manual deploy checklist",
          diffSummary: "~ causal_model = single chain; action = manual Confluence checklist",
          severity: "warning",
          failingChecks: ["ignores slow alert TTD and missing lock_timeout", "manual checklist decays under fatigue"],
          downstreamImpact: "Adds friction to every release while leaving the underlying lock-timeout and observability gaps completely unfixed."
        },
        {
          id: "unowned-backlog",
          label: "18 vague action items with no owners or due dates",
          diffSummary: "~ action_items = 18 unassigned Jira tickets",
          severity: "warning",
          failingChecks: ["exceeds focused 2–5 guardrail cap", "missing owners and target dates"],
          downstreamImpact: "Tickets sit untouched for six months until the exact same outage burns another quarter's error budget."
        }
      ]
    }
  },
  {
    slug: "disaster-recovery-rpo-rto-game-days",
    term: "Disaster recovery: RPO, RTO & failover game days",
    aka: ["RPO and RTO targets", "DR failover drills", "backup restore verification", "pilot light vs warm standby"],
    domain: "systems-design-infra",
    short: "Set explicit RPO and RTO targets per tier and prove backups and regional failovers actually work through regular game days.",
    definition: "Disaster recovery planning starts with two business-driven numbers per service tier: Recovery Point Objective (RPO), the maximum age of committed data you can afford to lose during a catastrophe, and Recovery Time Objective (RTO), the maximum time allowed to restore service. Every step tighter in RPO and RTO — from Backup & Restore (hours) to Pilot Light (tens of minutes) to Warm Standby (minutes) to Multi-Site Active-Active (seconds) — multiplies infrastructure cost and operational complexity. An untested backup or DR plan is a superstition, because restores routinely fail on missing KMS encryption keys, stale IAM policies, expired TLS certs, corrupted WAL archives, or circular dependencies on the very region that died. Quarterly failover game days and automated continuous restore tests turn theoretical RPO/RTO promises into measured, repeatable muscle memory.",
    voiceLineage: {
      primaryVoice: "Google SRE · Disaster Recovery",
      voiceId: "hightower-google-sre",
      traditionNote: "Follows the DiRT (Disaster Recovery Testing) discipline that treats unverified backups and unexercised failover runbooks as non-existent until proven under realistic conditions."
    },
    typicalValues: [
      "Tier-0 (payments, auth): RPO <= 0–60 s, RTO <= 5–15 min (warm standby or multi-region active).",
      "Tier-1 (core SaaS APIs): RPO <= 5–15 min (continuous WAL archiving), RTO <= 30–60 min (pilot light / warm standby).",
      "Tier-2 (analytics, internal tools): RPO <= 24 h (daily snapshots), RTO <= 4–24 h (backup & restore)."
    ],
    implementationNotes: [
      "Automate periodic restore verification into an isolated environment (daily or weekly) and assert row counts, checksums, and restore duration against your RTO.",
      "Store backups and WAL archives in a separate cloud account and region with immutable object lock (WORM) so ransomware or compromised admin credentials cannot wipe both primary and backups.",
      "Eliminate circular failover dependencies: confirm your CI/CD pipeline, secret manager, DNS control plane, and runbooks remain accessible when the primary region is completely unreachable.",
      "Measure actual elapsed RTO and RPO during quarterly game days and treat any missed target as a P1 reliability bug."
    ],
    antiPatterns: [
      "Declaring an RPO of 5 minutes and RTO of 15 minutes in a compliance doc without ever timing a real database restore or regional switchover.",
      "Keeping database snapshots in the same cloud account and KMS key ring as production, letting one compromised role delete both data and backups.",
      "Storing the disaster-recovery runbook only inside a wiki hosted in the same region that just went down.",
      "Testing failover in staging while production carries 50× the data volume, discovering during an outage that restoring 8 TB takes 11 hours instead of 20 minutes."
    ],
    triggerPhrases: [
      "rpo vs rto disaster recovery tiers",
      "how often should we test backup restores",
      "pilot light vs warm standby vs active active",
      "backup restore failed missing kms key",
      "plan a regional failover game day",
      "ransomware immutable backup account"
    ],
    companionTerms: ["multi-region-active-active-vs-passive", "chaos-engineering-blast-radius"],
    relatedTerms: ["write-ahead-log-durability", "anycast-dns-georouting-failover", "blameless-postmortem-five-whys-trap", "immutable-infrastructure-declarative-iac", "high-availability"],
    promptRule: "Assign explicit RPO/RTO tiers per workload, store immutable cross-account backups, automate restore verification, and rehearse regional failovers in quarterly game days.",
    promptAvoid: "untested DR plans, same-account mutable backups and failover runbooks hosted inside the failing region.",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "Four disaster recovery architectures across RPO, RTO, steady-state cost, and drill readiness. Tighter targets raise cost nonlinearly and still fail without real drills.",
      rowLabels: ["Backup & Restore", "Pilot Light", "Warm Standby", "Multi-Site Active-Active"],
      colLabels: ["Typical RPO (data loss)", "Typical RTO (downtime)", "Steady-state cost"],
      colorScale: "status",
      modes: [
        {
          id: "drilled",
          label: "Continuously tested & drilled quarterly",
          cells: [
            [
              { value: 60, display: "15 min – 24 h", detail: "Bounded by WAL archive / snapshot cadence." },
              { value: 240, display: "2 – 8 hours", detail: "Time to provision infra and hydrate full data from object storage." },
              { value: 1.05, display: "~1.05×", detail: "Cross-region immutable snapshot storage only." }
            ],
            [
              { value: 5, display: "1 – 15 min", detail: "Async DB replica stays running in DR region." },
              { value: 30, display: "15 – 45 min", detail: "Promote replica and spin up pre-baked app compute." },
              { value: 1.25, display: "~1.25×", detail: "Replica DB always on; compute scaled to zero until failover." }
            ],
            [
              { value: 1, display: "Seconds – 5 min", detail: "Continuous replication plus minimal live app fleet." },
              { value: 10, display: "5 – 15 min", detail: "Scale warm fleet up, promote DB, flip traffic." },
              { value: 1.5, display: "~1.5×", detail: "Scaled-down full stack stays warm and smoke-tested." }
            ],
            [
              { value: 0, display: "0 – seconds", detail: "RPO=0 with sync consensus; seconds with async regional sharding." },
              { value: 0.5, display: "< 1 min", detail: "Edge router drains dead region into live peer immediately." },
              { value: 2.2, display: "~2.0–2.5×", detail: "Full N+1 headroom running in multiple regions continuously." }
            ]
          ],
          summaryReadout: { label: "Most common Tier-1 SaaS sweet spot", value: "Pilot Light or Warm Standby + quarterly drills" }
        },
        {
          id: "untested",
          label: "Never drilled (paper DR plan)",
          cells: [
            [
              { value: 1440, display: "Unknown (corrupt?)", detail: "Broken cron or missing KMS grant discovered only during crisis.", state: "warn" },
              { value: 1440, display: "12 – 48+ hours", detail: "Engineers debug IAM, Terraform drift and restore errors live.", state: "warn" },
              { value: 1.05, display: "~1.05× (wasted)", detail: "Cheap backups that fail to restore provide zero protection.", state: "warn" }
            ],
            [
              { value: 60, display: "Unknown lag", detail: "Replication broke weeks ago with no alert.", state: "warn" },
              { value: 360, display: "4 – 12 hours", detail: "Cloud quota limits block spinning up compute in DR region.", state: "warn" },
              { value: 1.25, display: "~1.25×", detail: "Paid for a replica nobody verified promoting.", state: "warn" }
            ],
            [
              { value: 15, display: "Minutes + drift", detail: "Config and secret drift broke warm pods months ago.", state: "warn" },
              { value: 180, display: "2 – 6 hours", detail: "Standby rejects live traffic due to expired TLS/OAuth certs.", state: "warn" },
              { value: 1.5, display: "~1.5×", detail: "Paying for warm capacity that still fails on cutover.", state: "warn" }
            ],
            [
              { value: 5, display: "Split/lag surprises", detail: "Hidden single-region auth or config dependency stalls cutover.", state: "warn" },
              { value: 120, display: "1 – 4 hours", detail: "Surviving region collapses under 2× untested peak load.", state: "warn" },
              { value: 2.2, display: "~2.2×", detail: "Highest spend, still fails without evacuation game days.", state: "warn" }
            ]
          ],
          summaryReadout: { label: "Reality of untested DR", value: "Actual RTO typically 5–10× worse than paper SLA" }
        }
      ]
    }
  },
  {
    slug: "tail-based-vs-head-based-sampling",
    term: "Tail-based vs. head-based trace sampling",
    aka: ["tail-based trace sampling", "head-based random sampling", "dynamic outcome sampling", "OpenTelemetry tail sampler"],
    domain: "systems-design-infra",
    short: "Head sampling drops rare errors at entry; tail sampling buffers traces briefly to keep 100% of errors and outliers.",
    definition: "At high request volumes, storing 100% of distributed traces is prohibitively expensive, so telemetry pipelines sample which traces to retain. Head-based sampling flips a coin at the root span when a request enters the system (for example keeping 1–5% of traffic) and propagates the decision downstream; it is cheap and stateless, yet because the outcome is unknown at request start, a 1% head sampler throws away 99% of rare 5xx errors and p99.9 latency outliers. Tail-based sampling routes all spans of a trace by trace_id to a stateful collector tier (such as an OpenTelemetry Collector gateway or Honeycomb Refinery), buffers each trace briefly until it completes, and keeps 100% of errors, high-latency traces, and VIP tenant requests while aggressively downsampling fast 200 OK baseline traffic with recorded sample rates. Production systems often combine them: a lightweight head guard only under extreme flood, with tail-based dynamic sampling as the primary filter.",
    voiceLineage: {
      primaryVoice: "Charity Majors · Dynamic Trace Sampling",
      voiceId: "charity-majors",
      traditionNote: "Reflects the observability principle that telemetry budgets should buy maximum signal per dollar — keeping every rare failure and slow outlier while statistically downsampling repetitive healthy traffic."
    },
    typicalValues: [
      "Tail sampling policy: keep 100% of 5xx / exceptions, 100% of traces > p99 latency threshold, and 0.5–2% of healthy fast 200 OKs.",
      "Collector decision_wait buffer: 10–30 seconds of in-memory span buffering before finalizing the keep/drop decision.",
      "Trace-aware routing: consistent hashing on trace_id ensures every span of a trace lands on the same collector instance."
    ],
    implementationNotes: [
      "Place a load-balancing exporter hashing strictly by trace_id in front of your tail-sampling collector pool; otherwise spans scatter across collectors and traces get truncated.",
      "Attach the exact applied sample_rate to every retained trace or event so downstream queries can multiply counts accurately and preserve true error-rate math.",
      "Size collector RAM for decision_wait × peak span bytes/sec plus 2× burst headroom so traffic spikes do not trigger collector OOMKills.",
      "Never compute alerting SLIs from unsampled-rate-unaware trace counts — derive SLOs from full-population metrics or properly sample-rate-weighted wide events."
    ],
    antiPatterns: [
      "Using 1% uniform head-based sampling on a service with 0.05% errors, then discovering zero traces exist for the rare checkout bug affecting VIP accounts.",
      "Deploying multiple tail-sampling collectors behind a round-robin load balancer instead of trace_id consistent hashing, splitting every trace into broken fragments.",
      "Setting decision_wait to 2 seconds when async or slow spans take 15 seconds, causing slow root spans to be evaluated before child errors arrive.",
      "Summing raw tail-sampled traces without dividing or weighting by sample_rate, distorting dashboards into thinking 50% of all traffic is failing."
    ],
    triggerPhrases: [
      "head based sampling missed our rare 500 errors",
      "how does tail based sampling work in opentelemetry",
      "traces are incomplete behind tail sampler collectors",
      "cut tracing bill without losing slow requests",
      "dynamic sampling sample rate weighting",
      "tail sampler collector out of memory"
    ],
    companionTerms: ["distributed-tracing-context-propagation", "high-cardinality-wide-events"],
    relatedTerms: ["structured-observability-unknown-unknowns", "continuous-profiling-flamegraphs", "consistent-hashing-ring", "cloud-finops-egress-unit-economics"],
    promptRule: "Route spans by trace_id consistent hashing into tail-sampling collectors that retain 100% of errors and slow outliers plus weighted baseline samples.",
    promptAvoid: "uniform low-rate head sampling that drops rare bugs, round-robin routing into tail collectors and unweighted counts over dynamically sampled traces.",
    demoConfig: {
      archetype: "funnel-flow-sankey",
      caption: "100,000 requests/min including 150 rare 5xx errors and p99.9 outliers. Head sampling at 2% discards 147 of 150 errors; tail sampling keeps all 150 at lower total storage.",
      modes: [
        {
          id: "head-2pct",
          label: "Head-based 2% uniform random",
          steps: [
            { label: "Total requests / min", count: 100000, pctOfStart: 100 },
            { label: "Sampled at root (2% coin flip)", count: 2000, pctOfStart: 2, dropoffNote: "98% dropped at entry before outcome is known." },
            { label: "Traces stored in backend", count: 2000, pctOfStart: 2, dropoffNote: "99.85% of stored traces are boring fast 200 OKs." },
            { label: "Rare errors & outliers captured (of 150)", count: 3, pctOfStart: 0.003, dropoffNote: "147 of 150 real failures vanished." }
          ],
          headlineMetric: { label: "Error capture / storage", value: "2% of errors captured (2,000 traces stored)" }
        },
        {
          id: "tail-dynamic",
          label: "Tail-based dynamic (100% errors + 1% healthy)",
          steps: [
            { label: "Total requests / min", count: 100000, pctOfStart: 100 },
            { label: "Buffered 15 s in trace_id-hashed collector", count: 100000, pctOfStart: 100, dropoffNote: "All spans inspected after outcome & latency are known." },
            { label: "Traces stored (150 errors + 1,000 healthy)", count: 1150, pctOfStart: 1.15, dropoffNote: "42% less trace storage than 2% head sampling." },
            { label: "Rare errors & outliers captured (of 150)", count: 150, pctOfStart: 0.15, dropoffNote: "100% of errors and p99.9 outliers preserved." }
          ],
          headlineMetric: { label: "Error capture / storage", value: "100% of errors captured (1,150 traces stored)" }
        }
      ]
    }
  },
  {
    slug: "cloud-finops-egress-unit-economics",
    term: "Cloud FinOps",
    aka: ["cross-AZ data transfer cost", "cloud unit economics", "NAT gateway egress trap"],
    domain: "systems-design-infra",
    short: "Track cloud cost per business unit and cut silent bill multipliers like cross-AZ chatter, NAT gateways, and egress.",
    definition: "Cloud FinOps treats infrastructure spend as an engineering efficiency metric alongside latency and reliability, anchored on unit economics — such as cost per 1,000 API requests, cost per active tenant, or cost per TB queried — rather than raw total bills that naturally rise with business growth. Beyond obvious compute over-provisioning, the sharpest surprises on cloud invoices come from network topology and data movement: cross-AZ traffic between chatty microservices and Kafka/Redis replicas ($0.01–$0.02 per GB each way), NAT Gateway data processing fees for S3 or DynamoDB calls routed out to public endpoints, and internet egress fees ($0.08–$0.09 per GB). High-leverage FinOps pairs architectural fixes (gateway VPC endpoints, topology-aware AZ routing, CDN offload, compression, and right-sized commitments/spot pools) with mandatory resource tagging and anomaly alerts before an unoptimized deploy burns tens of thousands of dollars.",
    voiceLineage: {
      primaryVoice: "Kelsey Hightower · Cloud Economics",
      voiceId: "hightower-google-sre",
      traditionNote: "Applies platform-engineering ownership to cloud architecture, recognizing that network topology, storage tiering, and unit-cost visibility are engineering design decisions rather than finance afterthoughts."
    },
    typicalValues: [
      "Cross-AZ data transfer (~$0.02 per GB round-trip) and NAT Gateway processing (~$0.045 per GB) frequently account for 20–40% of unoptimized microservice cloud bills.",
      "AWS/GCP internet egress starts near $0.08–$0.12 per GB; moving asset delivery behind a CDN or zero-egress object store cuts transfer spend 60–90%.",
      "Commitment discounts (Savings Plans / CUDs) save 30–55% on predictable baseline compute; Spot/Preemptible capacity saves 60–80% on stateless fault-tolerant workers."
    ],
    implementationNotes: [
      "Deploy gateway VPC endpoints for S3 and DynamoDB so same-region traffic to those services bypasses paid NAT Gateways.",
      "Enable topology-aware routing (Kubernetes Topology Aware Hints, Envoy zone-aware LB, Kafka rack-aware follower fetching) so reads stay inside the local AZ during healthy operation.",
      "Enforce mandatory cost-allocation tags (service, team, env, tenant_tier) in Terraform/CI and surface unit cost per 1,000 requests alongside p99 latency on service dashboards.",
      "Right-size idle compute and fix hot-path inefficiencies (compression, caching, profiling) BEFORE locking into 1-year or 3-year Savings Plans."
    ],
    antiPatterns: [
      "Routing petabytes of same-region S3 traffic through NAT Gateways instead of gateway VPC endpoints.",
      "Letting Kafka consumers, Redis clients, and chatty gRPC services round-robin blindly across 3 AZs, paying cross-AZ transfer on 67% of every byte moved.",
      "Measuring FinOps only by total cloud spend, which unfairly penalizes growing products while hiding a 2× unit-cost regression during a flat quarter.",
      "Buying 3-year reserved instances for over-provisioned clusters before right-sizing requests, fixing memory leaks, or removing zombie storage volumes."
    ],
    triggerPhrases: [
      "aws nat gateway bill exploded",
      "cross az data transfer cost too high",
      "how to measure cloud unit economics",
      "reduce s3 and cloud egress spend",
      "finops best practices for engineering",
      "kafka cross az network bill"
    ],
    companionTerms: ["edge-cdn-stale-while-revalidate", "cold-start-serverless-vs-long-lived"],
    relatedTerms: ["cross-region-egress-locality", "continuous-profiling-flamegraphs", "kubernetes-requests-limits-oomkill", "tail-based-vs-head-based-sampling"],
    promptRule: "Instrument cost per business unit (per 1k requests or tenant), eliminate NAT and cross-AZ transfer waste with VPC endpoints and zone-aware routing, and right-size before buying commitments.",
    promptAvoid: "routing S3 through NAT Gateways, blind cross-AZ round-robin chatter and buying long commitments on un-right-sized fleets.",
    demoConfig: {
      archetype: "tree-hierarchy-split",
      caption: "Daily infrastructure spend for a 50M-request/day platform before and after architectural FinOps fixes. Cutting NAT/cross-AZ waste and right-sizing drops unit cost by 46%.",
      modes: [
        {
          id: "unoptimized",
          label: "Before FinOps architecture pass ($100k / 50M daily reqs)",
          root: {
            label: "Total platform spend ($2,000 per 1M reqs)",
            value: "$100,000",
            children: [
              {
                label: "Over-provisioned on-demand compute",
                value: "$38,000",
                badge: "28% avg util"
              },
              {
                label: "NAT Gateway + cross-AZ + raw egress",
                value: "$34,000",
                badge: "silent multiplier",
                children: [
                  { label: "S3 traffic traversing NAT Gateway", value: "$14,000" },
                  { label: "Cross-AZ Kafka & microservice chatter", value: "$12,000" },
                  { label: "Unshielded direct internet egress", value: "$8,000" }
                ]
              },
              { label: "Observability ingest (unfiltered traces)", value: "$18,000", badge: "head sampled" },
              { label: "Primary DB & un-tiered snapshots", value: "$10,000" }
            ]
          },
          rollup: "sum",
          reconciliationNote: "Network transfer and unfiltered telemetry quietly consumed over half the bill while compute sat 72% idle."
        },
        {
          id: "optimized",
          label: "After VPC endpoints, AZ routing, tail sampling & right-sizing",
          root: {
            label: "Total platform spend ($1,080 per 1M reqs)",
            value: "$54,000",
            children: [
              { label: "Right-sized compute + Savings Plan + Spot", value: "$26,000", badge: "ok" },
              {
                label: "Zone-aware routing + VPC endpoints + CDN",
                value: "$9,000",
                badge: "-74% network"
              },
              { label: "Tail-sampled traces + wide events", value: "$12,000", badge: "higher signal" },
              { label: "Tiered DB storage & lifecycle expiry", value: "$7,000" }
            ]
          },
          rollup: "sum",
          reconciliationNote: "Fixing network topology, storage lifecycle, and compute utilization cut unit cost per million requests by 46% with better reliability."
        }
      ]
    }
  },
  {
    slug: "secret-rotation-short-lived-credentials",
    term: "Secret rotation",
    aka: ["automated secret rotation", "OIDC workload federation", "dynamic database credentials", "dual-secret zero-downtime rotation"],
    domain: "systems-design-infra",
    short: "Replace static keys with OIDC federation and short-lived leases, and auto-rotate secrets with dual active slots.",
    definition: "Long-lived static API keys, database passwords, and cloud access keys inevitably leak into logs, git history, CI artifacts, or compromised containers, giving attackers indefinite access until someone manually notices and rotates them. The strongest defense eliminates static secrets altogether through OIDC workload federation (such as GitHub Actions OIDC to AWS IAM, EKS IRSA, or Workload Identity) and dynamic credential brokers (such as Vault database engines) that mint short-lived tokens valid for 15–60 minutes scoped to one workload. Where a third-party SaaS or legacy database still requires a static secret, automated zero-downtime rotation maintains two valid credentials concurrently (active and next), rolls workloads onto the new credential, verifies zero remaining usage of the old one, and revokes the old credential on a schedule. Never store secrets in container images, Terraform plain text, or unencrypted environment dumps.",
    voiceLineage: {
      primaryVoice: "Simon Willison · Credential Hygiene",
      voiceId: "context-security-practitioners",
      traditionNote: "Reflects security-first engineering that assumes any long-lived token will eventually leak, so blast radius must be bounded mechanically by short lifetimes, federation, and automated rotation."
    },
    typicalValues: [
      "OIDC / STS federated session tokens: 15–60 minute TTL, zero static credentials stored in CI or clusters.",
      "Dynamic database leases: 1–24 hour TTL with per-pod unique username so audit logs identify the exact workload.",
      "Dual-secret rotation overlap window: 24 hours (or 2× cache refresh interval) before revoking the previous version."
    ],
    implementationNotes: [
      "Replace static AWS/GCP keys in CI/CD (GitHub Actions, GitLab) with OIDC identity federation bound strictly to repository, branch, and environment claims.",
      "Implement dual-slot rotation (AWSCURRENT + AWSPREVIOUS or two active DB roles) so apps reload the new credential seamlessly without a rotation-induced outage.",
      "Wire secret-scanning pre-commit hooks and CI push protection alongside automated leak-revocation webhooks for cloud and SaaS tokens.",
      "Audit credential usage logs before revoking old versions during rotation to verify no forgotten cron job or legacy worker still depends on them."
    ],
    antiPatterns: [
      "Rotating a single database password in place without a dual-credential overlap, locking out every running application pod simultaneously.",
      "Baking API keys or .env files into Docker image layers or committing long-lived cloud access keys into CI secrets when OIDC federation is available.",
      "Sharing one static database password across 15 microservices so revoking it after one breach requires coordinating 15 emergency deploys.",
      "Caching fetched secrets in application memory forever without a reload-on-401 or TTL refresh loop, breaking whenever scheduled rotation runs."
    ],
    triggerPhrases: [
      "rotate database password without downtime",
      "replace static aws keys in github actions with oidc",
      "secret rotation broke production pods",
      "short lived dynamic credentials vault",
      "leaked api key in git history",
      "dual secret overlap rotation pattern"
    ],
    companionTerms: ["zero-trust-least-privilege", "mtls-service-mesh-identity"],
    relatedTerms: ["service-account-oidc-workload-identity", "immutable-infrastructure-declarative-iac", "audit-trail-access-logging", "least-privilege-data-access"],
    promptRule: "Prefer OIDC workload federation and short-lived dynamic credentials over static keys, and automate dual-version rotation with overlap windows and reload-on-auth-error.",
    promptAvoid: "single-slot password rotation without overlap, static cloud keys in CI/images and shared credentials across services.",
    demoConfig: {
      archetype: "schema-contract-validator",
      caption: "Auditing a workload credential lifecycle against short-lived identity and zero-downtime rotation rules.",
      baselineSchema: [
        { field: "auth_mechanism", type: "OIDC | dynamic_lease | dual_secret", required: true, constraint: "no static cloud keys" },
        { field: "credential_ttl", type: "duration", required: true, constraint: "<= 1 h (federated) or auto-rotated <= 30 d" },
        { field: "rotation_strategy", type: "dual_slot_overlap", required: true, constraint: "zero-downtime active + previous version" },
        { field: "blast_scope", type: "single_workload_role", required: true, constraint: "unique identity per service" }
      ],
      mutations: [
        {
          id: "oidc-federation",
          label: "GitHub Actions OIDC + 15 min STS token scoped to deploy role",
          diffSummary: "+ OIDC sub=repo:org/app:ref:refs/heads/main, TTL=15m, static keys=0",
          severity: "compatible",
          failingChecks: [],
          downstreamImpact: "Zero stored secrets to leak; stolen token expires within 15 minutes and cannot be minted from untrusted branches."
        },
        {
          id: "single-slot-rotate",
          label: "Overwrite single shared DB password in place on rotation",
          diffSummary: "~ rotation_strategy = in-place overwrite, blast_scope = 12 services",
          severity: "breaking",
          failingChecks: ["no dual-slot overlap window", "shared credential across 12 services"],
          downstreamImpact: "Every running pod fails DB auth immediately on rotation until all 12 services restart."
        },
        {
          id: "static-ci-key",
          label: "Long-lived IAM access key stored in CI env var (never rotated)",
          diffSummary: "~ auth_mechanism = static_key, credential_ttl = infinite",
          severity: "breaking",
          failingChecks: ["static cloud key where OIDC exists", "credential never expires"],
          downstreamImpact: "One leaked CI log grants persistent external cloud access until manual discovery and revocation."
        },
        {
          id: "dual-no-reload",
          label: "Dual-secret rotation enabled, but app caches secret until restart",
          diffSummary: "~ app reloads secret only at startup (no TTL/401 refresh)",
          severity: "warning",
          failingChecks: ["app fails once previous secret slot revokes"],
          downstreamImpact: "First rotation succeeds via overlap, then long-lived pods crash when the previous version expires on the next cycle."
        }
      ]
    }
  },
  {
    slug: "database-sharding-shard-key",
    term: "Database sharding & shard key selection",
    aka: [
      "horizontal sharding",
      "horizontal partitioning",
      "distribution key",
      "how to choose a shard key",
      "split database across servers"
    ],
    domain: "systems-design-infra",
    short: "Shard only when one node is not enough, and pick a key that spreads writes and keeps common queries on one shard.",
    definition: "Sharding splits one logical database across several nodes, and the shard key is the column or set of columns that decides which node holds each row. A poor key sends most writes to one shard, or forces common queries to ask every shard, and changing it later means moving data while the system is live. Shard when writes or data size outgrow one primary, after tuning and a larger machine have been tried; read replicas only relieve reads. Then choose a key with many distinct values, no dominant value, and a place in the filter of most queries and transactions.",
    voiceLineage: {
      primaryVoice: "Martin Kleppmann · Partitioning",
      voiceId: "martin-kleppmann",
      traditionNote: "Data systems engineering treats partitioning as a tradeoff between spreading load evenly and keeping related records together, so the access pattern has to be known before the key is chosen."
    },
    typicalValues: [
      "Multi-tenant app: tenant_id is a common first candidate. Consumer app: user_id or customer_id. Check the largest single value before committing.",
      "A key with 4 distinct values can fill at most 4 shards, however many nodes you add.",
      "Create more logical shards than nodes, such as 256 logical shards on 4 nodes (64 each), so growth moves whole shards instead of rehashing rows.",
      "DynamoDB limits each partition to 3,000 read units and 1,000 write units per second, so one hot key can be throttled while the table has spare capacity."
    ],
    implementationNotes: [
      "Confirm the limit first. Measure write throughput, data size and index size on the primary, and try query tuning and a larger machine before sharding. If reads are the limit, add read replicas instead.",
      "List the most frequent queries and transactions, and write down which column each one filters on.",
      "Score each candidate key on distinct values, share of rows and writes held by its largest value, and share of queries that include it.",
      "Use the same shard key and shard mapping for tables that are joined or updated together, so rows with the same key value share a shard and can commit in one local transaction.",
      "Map keys to logical shards and logical shards to nodes, then rehearse moving one shard under live traffic before you need to."
    ],
    antiPatterns: [
      "Range sharding on created_at or an auto-increment id, so every new insert lands on the last shard while the others sit idle.",
      "Sharding on status or country, so a few values hold most rows and the largest one cannot be split by adding nodes.",
      "Hashing order_id when most screens list orders by customer, so each page load queries every shard and waits for the slowest.",
      "Putting an order and its payment on different shards, so a simple commit now needs a distributed transaction or a saga.",
      "Sharding a database that one larger machine could still serve, which adds routing, resharding and cross-shard query work for no gain."
    ],
    triggerPhrases: [
      "when should I shard my database",
      "how to choose a shard key",
      "one shard is getting all the writes",
      "postgres primary can't keep up with writes",
      "query has to hit every shard",
      "should I shard by tenant_id or user_id",
      "how to change the shard key later"
    ],
    companionTerms: ["consistent-hashing-ring", "read-replica-routing-staleness", "data-skew-hot-partition"],
    relatedTerms: [
      "multi-tenant-noisy-neighbor-isolation",
      "cell-based-architecture-blast-radius",
      "partition-key-ordering-guarantee",
      "saga-orchestration-vs-choreography"
    ],
    promptRule: "Shard only when a tuned, scaled-up primary cannot hold the writes or data; use replicas for read load. Pick a high-cardinality key that spreads writes and appears in most queries and transactions.",
    promptAvoid: "range sharding on timestamps or auto-increment ids, low-cardinality keys, or keys missing from the main queries.",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "10 million stored orders and 1,000 new ones on 4 shards. Date ranges send every new write to one shard. Hashing customer_id spreads writes and answers a one-customer read from one shard.",
      rowLabels: ["Shard 1", "Shard 2", "Shard 3", "Shard 4"],
      colLabels: ["Stored orders", "New orders", "Read: orders for customer 42"],
      colorScale: "sequential",
      modes: [
        {
          id: "range-created-at",
          label: "Range on created_at",
          cells: [
            [
              {
                value: 24,
                display: "2.4M",
                detail: "Oldest date range, 24% of stored orders.",
                state: "active"
              },
              {
                value: 0,
                display: "0",
                detail: "No new order has a date in this range.",
                state: "pruned"
              },
              {
                value: 100,
                display: "Queried",
                detail: "The read has no date filter, so this shard must be asked.",
                state: "warn"
              }
            ],
            [
              {
                value: 25,
                display: "2.5M",
                detail: "Second date range, 25% of stored orders.",
                state: "active"
              },
              {
                value: 0,
                display: "0",
                detail: "No new order has a date in this range.",
                state: "pruned"
              },
              {
                value: 100,
                display: "Queried",
                detail: "The read has no date filter, so this shard must be asked.",
                state: "warn"
              }
            ],
            [
              {
                value: 26,
                display: "2.6M",
                detail: "Third date range, 26% of stored orders.",
                state: "active"
              },
              {
                value: 0,
                display: "0",
                detail: "No new order has a date in this range.",
                state: "pruned"
              },
              {
                value: 100,
                display: "Queried",
                detail: "The read has no date filter, so this shard must be asked.",
                state: "warn"
              }
            ],
            [
              {
                value: 25,
                display: "2.5M",
                detail: "Newest date range, 25% of stored orders.",
                state: "active"
              },
              {
                value: 100,
                display: "1,000",
                detail: "All 1,000 new orders carry today's date, so they all land here.",
                state: "warn"
              },
              {
                value: 100,
                display: "Queried",
                detail: "The read has no date filter, so this shard must be asked.",
                state: "warn"
              }
            ]
          ],
          summaryReadout: {
            label: "Busiest shard and read cost",
            value: "100% of new writes, 4 shards read"
          }
        },
        {
          id: "list-country",
          label: "By country",
          cells: [
            [
              {
                value: 62,
                display: "6.2M",
                detail: "US orders, 62% of stored orders on one shard.",
                state: "warn"
              },
              {
                value: 62,
                display: "620",
                detail: "62% of new orders are from the US. A new node cannot split a single country value.",
                state: "warn"
              },
              {
                value: 100,
                display: "Queried",
                detail: "The read has customer_id but no country, so this shard must be asked.",
                state: "warn"
              }
            ],
            [
              {
                value: 20,
                display: "2.0M",
                detail: "German orders, 20% of stored orders.",
                state: "active"
              },
              {
                value: 20,
                display: "200",
                detail: "20% of new orders.",
                state: "active"
              },
              {
                value: 100,
                display: "Queried",
                detail: "The read has customer_id but no country, so this shard must be asked.",
                state: "warn"
              }
            ],
            [
              {
                value: 12,
                display: "1.2M",
                detail: "Japanese orders, 12% of stored orders.",
                state: "active"
              },
              {
                value: 12,
                display: "120",
                detail: "12% of new orders.",
                state: "active"
              },
              {
                value: 100,
                display: "Queried",
                detail: "The read has customer_id but no country, so this shard must be asked.",
                state: "warn"
              }
            ],
            [
              {
                value: 6,
                display: "0.6M",
                detail: "All other countries, 6% of stored orders.",
                state: "active"
              },
              {
                value: 6,
                display: "60",
                detail: "6% of new orders.",
                state: "active"
              },
              {
                value: 100,
                display: "Queried",
                detail: "The read has customer_id but no country, so this shard must be asked.",
                state: "warn"
              }
            ]
          ],
          summaryReadout: {
            label: "Busiest shard and read cost",
            value: "62% of new writes, 4 shards read"
          }
        },
        {
          id: "hash-order-id",
          label: "Hash of order_id",
          cells: [
            [
              {
                value: 25,
                display: "2.5M",
                detail: "25% of stored orders.",
                state: "active"
              },
              {
                value: 25.1,
                display: "251",
                detail: "25.1% of new orders.",
                state: "active"
              },
              {
                value: 100,
                display: "Queried",
                detail: "One customer's orders are scattered by order_id, so this shard must be asked.",
                state: "warn"
              }
            ],
            [
              {
                value: 25,
                display: "2.5M",
                detail: "25% of stored orders.",
                state: "active"
              },
              {
                value: 24.9,
                display: "249",
                detail: "24.9% of new orders.",
                state: "active"
              },
              {
                value: 100,
                display: "Queried",
                detail: "One customer's orders are scattered by order_id, so this shard must be asked.",
                state: "warn"
              }
            ],
            [
              {
                value: 25,
                display: "2.5M",
                detail: "25% of stored orders.",
                state: "active"
              },
              {
                value: 24.8,
                display: "248",
                detail: "24.8% of new orders.",
                state: "active"
              },
              {
                value: 100,
                display: "Queried",
                detail: "One customer's orders are scattered by order_id, so this shard must be asked.",
                state: "warn"
              }
            ],
            [
              {
                value: 25,
                display: "2.5M",
                detail: "25% of stored orders.",
                state: "active"
              },
              {
                value: 25.2,
                display: "252",
                detail: "25.2% of new orders.",
                state: "active"
              },
              {
                value: 100,
                display: "Queried",
                detail: "One customer's orders are scattered by order_id, so this shard must be asked.",
                state: "warn"
              }
            ]
          ],
          summaryReadout: {
            label: "Busiest shard and read cost",
            value: "25.2% of new writes, 4 shards read"
          }
        },
        {
          id: "hash-customer-id",
          label: "Hash of customer_id",
          cells: [
            [
              {
                value: 25.2,
                display: "2.52M",
                detail: "25.2% of stored orders.",
                state: "active"
              },
              {
                value: 25.6,
                display: "256",
                detail: "25.6% of new orders.",
                state: "active"
              },
              {
                value: 0,
                display: "Skipped",
                detail: "Customer 42 does not hash to this shard, so it is not asked.",
                state: "pruned"
              }
            ],
            [
              {
                value: 24.7,
                display: "2.47M",
                detail: "24.7% of stored orders.",
                state: "active"
              },
              {
                value: 24.3,
                display: "243",
                detail: "24.3% of new orders.",
                state: "active"
              },
              {
                value: 0,
                display: "Skipped",
                detail: "Customer 42 does not hash to this shard, so it is not asked.",
                state: "pruned"
              }
            ],
            [
              {
                value: 25.4,
                display: "2.54M",
                detail: "25.4% of stored orders.",
                state: "active"
              },
              {
                value: 26.2,
                display: "262",
                detail: "26.2% of new orders. Slightly uneven, because some customers order more than others.",
                state: "active"
              },
              {
                value: 100,
                display: "Queried",
                detail: "In this example customer 42 hashes to shard 3, which holds all of that customer's orders.",
                state: "active"
              }
            ],
            [
              {
                value: 24.7,
                display: "2.47M",
                detail: "24.7% of stored orders.",
                state: "active"
              },
              {
                value: 23.9,
                display: "239",
                detail: "23.9% of new orders.",
                state: "active"
              },
              {
                value: 0,
                display: "Skipped",
                detail: "Customer 42 does not hash to this shard, so it is not asked.",
                state: "pruned"
              }
            ]
          ],
          summaryReadout: {
            label: "Busiest shard and read cost",
            value: "26.2% of new writes, 1 shard read"
          }
        }
      ]
    }
  },
  {
    slug: "shift-left",
    term: "Shift left",
    aka: ["shift-left testing", "shifting left", "test early", "shift-left security", "early feedback"],
    domain: "systems-design-infra",
    short: "Move checks to an earlier step, close to where mistakes are made, so a problem is caught before more work is built on it.",
    definition: "Picture the path from idea to release as a line running left to right. Shifting left means moving a check, such as testing, a security review or a data check, from near the end of that line to an earlier step. A mistake caught while the code is being written is fixed by the person who made it, before anyone reviews, tests or builds on it; the same mistake caught at release sends the work back through every step. It adds early checks and does not replace the later ones, because some problems, such as load and real user behavior, only show up in production.",
    voiceLineage: {
      primaryVoice: "Kelsey Hightower · Delivery Practice",
      voiceId: "hightower-google-sre",
      traditionNote: "The name comes from software testing, where Larry Smith used it in a 2001 magazine article called Shift-Left Testing, and security and data teams later borrowed it for their own checks."
    },
    typicalValues: [
      "In the editor or before a commit: formatting, types, linting and secret scanning, in seconds.",
      "On every pull request: unit tests, contract checks, dependency and security scans, in minutes.",
      "Left where they are: load tests, canary releases and production monitoring, which need a running system."
    ],
    implementationNotes: [
      "List the last few problems that reached release or production, and ask for each one what the earliest step was where a check could have caught it.",
      "Run the cheap, reliable checks first and make them block; a slow or flaky check moved early gets skipped.",
      "Let people run the same check on their own machine that the pipeline runs, so a failure is no surprise.",
      "Write the failure message for the person who made the change: what broke, where, and how to fix it.",
      "Keep the later checks until the early one has shown it catches the same problems."
    ],
    antiPatterns: [
      "Shifting the work instead of the check: telling developers they now own security or quality without giving them tools or time.",
      "Dropping production monitoring because everything is tested earlier.",
      "Putting a 40-minute test suite in a pre-commit hook, so everyone learns to bypass it.",
      "Early checks that only warn, so nothing stops and the problem still turns up at release."
    ],
    triggerPhrases: [
      "we keep finding bugs right before release",
      "security review blocks the launch at the last minute",
      "catch this before it gets to QA",
      "test earlier in the process",
      "why did nobody catch this sooner",
      "move checks into the pull request"
    ],
    companionTerms: ["canary-blue-green-rollout", "shift-left-governance"],
    relatedTerms: ["structured-api-contract-testing", "stride-threat-modeling", "verification-loops", "ci-eval-regression-gate"],
    promptRule: "Put each check at the earliest step that can run it reliably, make it block there with a clear message, and keep the later checks that need a running system.",
    promptAvoid: "saving testing or security review for just before release, and slow or warn-only early checks.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "The same mistake is made while writing the code. Compare what has to be done again when the check sits before the release with a check right after writing.",
      nodes: [
        { id: "write", label: "write the change", layer: "Developer" },
        { id: "review", label: "code review", layer: "Team" },
        { id: "test", label: "test", layer: "QA" },
        { id: "release", label: "release", layer: "Production" }
      ],
      edges: [
        { from: "write", to: "review" },
        { from: "review", to: "test" },
        { from: "test", to: "release" }
      ],
      scenarios: [
        {
          id: "late",
          label: "Check before the release",
          nodeStates: { write: "replaying", review: "replaying", test: "replaying", release: "skipped" },
          summaryMetric: { label: "Steps done twice", value: "3" },
          explanation: "The check stops the change just before release, so it is written, reviewed and tested again."
        },
        {
          id: "early",
          label: "Check right after writing",
          nodeStates: { write: "replaying", review: "healthy", test: "healthy", release: "healthy" },
          summaryMetric: { label: "Steps done twice", value: "1" },
          explanation: "The mistake is caught before review, so only the writing is done again."
        }
      ]
    }
  },
  {
    slug: "autoscaling",
    term: "Autoscaling",
    aka: [
      "auto scaling",
      "automatic scaling",
      "horizontal autoscaling",
      "dynamic scaling",
      "scale out and scale in"
    ],
    domain: "systems-design-infra",
    short: "Autoscaling automatically adds or removes computing capacity as demand changes.",
    definition: "Autoscaling adjusts the computing capacity available to a workload as demand changes. A service can fall behind if the scaling signal misses growing demand or new workers take too long to start. Adding workers can also overwhelm a shared database. Choose a signal that reflects work per worker and set capacity limits that the rest of the system can support.",
    voiceLineage: {
      primaryVoice: "Martin Kleppmann · Autoscaling",
      voiceId: "martin-kleppmann",
      traditionNote: "Distributed systems design treats capacity as a property of the whole request path, including queues and shared dependencies."
    },
    typicalValues: [
      "For similar queued jobs, calculate backlog per worker as waiting jobs divided by available workers.",
      "For workers processing one job at a time, estimate the target backlog per worker by dividing acceptable queue delay by average job processing time.",
      "Set minimum capacity high enough to cover baseline demand while additional workers start.",
      "For equally sized connection pools, keep the maximum worker count times the pool limit within the database connection budget allocated to those workers."
    ],
    implementationNotes: [
      "Load-test a worker and identify which resource limits its throughput.",
      "Choose a metric that rises with demand and falls as useful capacity increases, such as waiting jobs per available worker.",
      "Measure the delay from a scaling decision until a new worker can process jobs.",
      "Set minimum and maximum worker counts using startup delay, baseline demand and downstream capacity.",
      "Replay a traffic spike and a quiet period. Check queue delay, database connections and whether workers repeatedly start and stop."
    ],
    antiPatterns: [
      "Scaling only on CPU for workers that spend most of their time waiting for network responses can leave a growing queue unnoticed.",
      "Using total queue length as a per-worker target can keep requesting workers even when each worker has little work left.",
      "Letting every new worker open a full database pool without a shared budget can exhaust available connections.",
      "Counting workers as available before startup finishes overstates the capacity that can serve current demand.",
      "Removing workers immediately after a brief dip can force repeated restarts when demand returns."
    ],
    triggerPhrases: [
      "automatically add servers when traffic spikes",
      "queue growing but cpu is low",
      "how many workers should I scale to",
      "autoscaling exhausting database connections",
      "new instances take too long to start",
      "autoscaler keeps scaling up and down"
    ],
    companionTerms: [
      "http-db-connection-pooling",
      "pod-disruption-budget-autoscaling",
      "red-use-golden-signals-metrics"
    ],
    relatedTerms: [
      "distributed-backpressure-flow-control",
      "load-shedding-admission-control",
      "cold-start-serverless-vs-long-lived",
      "kubernetes-requests-limits-oomkill",
      "graceful-shutdown-connection-draining"
    ],
    promptRule: "Choose a load signal that responds to added capacity. Measure startup delay and bound scaling by baseline demand and downstream capacity.",
    promptAvoid: "scaling on an unrelated metric or adding workers beyond the database connection budget",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "A queue holds 60 jobs and the target is 10 waiting jobs per worker. Each worker can open 5 database connections, and the database reserves 20 connections for this workload.",
      rowLabels: ["Workers", "Waiting jobs per worker", "Maximum database connections"],
      colLabels: ["Calculated value", "Target or limit"],
      colorScale: "status",
      modes: [
        {
          id: "queue-only",
          label: "Scale to the queue target alone",
          cells: [
            [
              {
                value: 6,
                display: "6",
                detail: "Dividing 60 waiting jobs by the target of 10 gives 6 workers.",
                state: "active"
              },
              {
                value: 4,
                display: "4 safe",
                detail: "The connection budget supports at most 4 workers with these pool limits.",
                state: "warn"
              }
            ],
            [
              {
                value: 10,
                display: "10",
                detail: "60 waiting jobs divided by 6 workers gives 10 jobs per worker.",
                state: "active"
              },
              {
                value: 10,
                display: "10 jobs",
                detail: "The requested worker count meets the queue target.",
                state: "active"
              }
            ],
            [
              {
                value: 30,
                display: "30",
                detail: "6 workers could open 5 connections each.",
                state: "warn"
              },
              {
                value: 20,
                display: "20 allowed",
                detail: "The potential demand exceeds the allocation by 10 connections.",
                state: "warn"
              }
            ]
          ],
          summaryReadout: {
            label: "Potential connection overrun",
            value: "10 connections"
          }
        },
        {
          id: "bounded-workers",
          label: "Cap workers at database capacity",
          cells: [
            [
              {
                value: 4,
                display: "4",
                detail: "Dividing the 20 available connections by 5 per worker gives a cap of 4.",
                state: "active"
              },
              {
                value: 4,
                display: "4 safe",
                detail: "The worker count stays within the allocated connection budget.",
                state: "active"
              }
            ],
            [
              {
                value: 15,
                display: "15",
                detail: "60 waiting jobs divided by 4 workers gives 15 jobs per worker.",
                state: "warn"
              },
              {
                value: 10,
                display: "10 jobs",
                detail: "The backlog remains 5 jobs per worker above target. Investigate throughput or reduce incoming work.",
                state: "warn"
              }
            ],
            [
              {
                value: 20,
                display: "20",
                detail: "4 workers could open 5 connections each.",
                state: "active"
              },
              {
                value: 20,
                display: "20 allowed",
                detail: "Even fully occupied pools fit within the allocation.",
                state: "active"
              }
            ]
          ],
          summaryReadout: {
            label: "Potential connection overrun",
            value: "0 connections"
          }
        }
      ]
    }
  },
  {
    slug: "high-availability",
    term: "High availability (HA)",
    aka: [
      "HA architecture",
      "highly available system",
      "service redundancy",
      "automatic failover",
      "highly available service"
    ],
    domain: "systems-design-infra",
    short: "High availability keeps a service accessible through component failures and planned maintenance.",
    definition: "High availability is the practice of designing a service to keep working when components fail or need maintenance. Several application servers can still go offline together if they depend on a single database. Trace each critical user action through its dependencies, then provide and test a working alternative for each failure the service must survive.",
    voiceLineage: {
      primaryVoice: "Martin Kleppmann · High availability",
      voiceId: "martin-kleppmann",
      traditionNote: "Distributed systems engineering evaluates reliability by what users can still accomplish when individual components fail."
    },
    typicalValues: [
      "Place redundant instances in separate failure domains when the service must survive the loss of one domain.",
      "Size the surviving instances to handle expected traffic during failover.",
      "Measure availability using successful user operations divided by eligible attempts over a defined period.",
      "Test both unplanned component loss and planned maintenance against the service's availability objective."
    ],
    implementationNotes: [
      "Choose a critical action such as submitting an order and define what counts as success.",
      "Map every required dependency, including routing, application instances and writable storage.",
      "Identify shared components whose failure would stop every available path.",
      "Configure redundant capacity, health checks and failover so traffic can reach a working replacement.",
      "Run a controlled failure under load. Verify successful user operations, measure interruptions and test the return to normal service."
    ],
    antiPatterns: [
      "Adding application replicas while leaving one required database without failover allows a database outage to stop every replica.",
      "Placing all redundant instances on the same host leaves a single host failure able to remove them together.",
      "Checking only whether a process responds can send traffic to an instance that cannot complete the required operation.",
      "Keeping a standby without testing client reconnection can leave users disconnected after the standby takes over.",
      "Sizing backup capacity for light traffic can cause overload as soon as production traffic moves to it."
    ],
    triggerPhrases: [
      "how to keep my service online during maintenance",
      "remove single points of failure",
      "why did all replicas go down together",
      "database failover without taking down the app",
      "how to test high availability",
      "standby is healthy but users still get errors"
    ],
    companionTerms: [
      "l7-load-balancing-health-checks",
      "service-slo-error-budget",
      "disaster-recovery-rpo-rto-game-days"
    ],
    relatedTerms: [
      "multi-region-active-active-vs-passive",
      "chaos-engineering-blast-radius",
      "split-brain-quorum-fencing",
      "graceful-degradation-static-stability",
      "cell-based-architecture-blast-radius"
    ],
    promptRule: "Trace critical user operations through every required dependency. Remove single points of failure and test failover under load using successful operations as the measure.",
    promptAvoid: "assuming replicas guarantee availability without independent failure domains, usable spare capacity and tested failover",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "A checkout service has two application instances. Take its primary database offline and compare the write paths before and after configuring a standby that can take over.",
      nodes: [
        {
          id: "router",
          label: "Load balancer",
          layer: "Routing"
        },
        {
          id: "app-a",
          label: "Checkout A",
          layer: "Application"
        },
        {
          id: "app-b",
          label: "Checkout B",
          layer: "Application"
        },
        {
          id: "primary",
          label: "Original database primary",
          layer: "Storage"
        },
        {
          id: "standby",
          label: "Standby database",
          layer: "Storage"
        }
      ],
      edges: [
        {
          from: "router",
          to: "app-a"
        },
        {
          from: "router",
          to: "app-b"
        },
        {
          from: "app-a",
          to: "primary"
        },
        {
          from: "app-b",
          to: "primary"
        },
        {
          from: "app-a",
          to: "standby"
        },
        {
          from: "app-b",
          to: "standby"
        }
      ],
      scenarios: [
        {
          id: "shared-database",
          label: "Application replicas only",
          nodeStates: {
            router: "healthy",
            "app-a": "degraded",
            "app-b": "degraded",
            primary: "failed",
            standby: "skipped"
          },
          summaryMetric: {
            label: "Checkout instances able to write",
            value: "0 of 2"
          },
          explanation: "Both application processes are running, but neither can save an order. The primary is offline and no standby is configured."
        },
        {
          id: "standby-unreachable",
          label: "Standby promoted, clients still disconnected",
          nodeStates: {
            router: "healthy",
            "app-a": "degraded",
            "app-b": "degraded",
            primary: "failed",
            standby: "healthy"
          },
          summaryMetric: {
            label: "Checkout instances able to write",
            value: "0 of 2"
          },
          explanation: "The standby has become writable, but both applications still connect to the failed primary. Database promotion alone has not restored checkout."
        },
        {
          id: "tested-failover",
          label: "Tested failover and reconnection",
          nodeStates: {
            router: "healthy",
            "app-a": "healthy",
            "app-b": "healthy",
            primary: "failed",
            standby: "healthy"
          },
          summaryMetric: {
            label: "Checkout instances able to write",
            value: "2 of 2"
          },
          explanation: "After promotion, both applications reconnect to the new writer. A test order succeeds through each instance while the original primary remains offline."
        }
      ]
    }
  },
  {
    slug: "message-queue",
    term: "Message queue",
    aka: ["work queue", "job queue", "task queue", "asynchronous messaging", "message queuing"],
    domain: "systems-design-infra",
    short: "A message queue holds work from a sender until a worker is ready to process it.",
    definition: "A message queue stores messages from producers and delivers them to consumers that process the work. It lets a sender move on while a busy or unavailable worker catches up. A worker that acknowledges a message before finishing can lose the job if it crashes. Choose a work queue for jobs that leave the queue on completion and a retained event log when readers need to replay history.",
    voiceLineage: {
      primaryVoice: "Martin Kleppmann · Message queue",
      voiceId: "martin-kleppmann",
      traditionNote: "Distributed systems design treats the handoff between a sender and a receiver as a place where failures and duplicate deliveries need explicit handling."
    },
    typicalValues: [
      "Queue a report export when the caller can collect the result later.",
      "Acknowledge a job after its result is safely stored.",
      "Set a retry limit and route exhausted jobs to a dead-letter queue.",
      "Track the age of waiting messages against the longest delay the product can tolerate."
    ],
    implementationNotes: [
      "Define the work in each message and give each job a stable identifier.",
      "Confirm that the queue accepted the message before reporting that the job was submitted.",
      "Make repeated deliveries safe by checking the job identifier when saving the result.",
      "Acknowledge successful work and configure bounded retries for temporary failures.",
      "Monitor backlog size and message age, then test recovery by stopping a worker during a job."
    ],
    antiPatterns: [
      "Acknowledging on receipt can discard unfinished work when a worker crashes.",
      "Treating every delivery as a new job can repeat a payment or send a duplicate notification.",
      "Requeuing a permanently invalid message forever wastes worker capacity.",
      "Monitoring successful submissions alone hides a growing backlog of unfinished jobs.",
      "Using a queue that removes completed messages as the only event history prevents later replay."
    ],
    triggerPhrases: [
      "run a job in the background",
      "process orders when the worker is available",
      "jobs disappear when a worker crashes",
      "why did my queue deliver the same message twice",
      "message queue vs event log",
      "queue keeps getting longer"
    ],
    companionTerms: ["dead-letter-queue", "idempotent-consumer-inbox-pattern", "competing-consumers-work-stealing"],
    relatedTerms: [
      "append-only-event-log",
      "exactly-once-semantics",
      "visibility-timeout-heartbeat-leases",
      "distributed-backpressure-flow-control",
      "transactional-outbox-relay"
    ],
    promptRule: "Queue work that can finish later. Confirm submission, make consumers safe to retry, acknowledge after saving the result, limit retries and monitor backlog age.",
    promptAvoid: "early acknowledgments, unlimited retries, duplicate side effects and treating a work queue as replayable history",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "A RabbitMQ worker crashes before saving a report. Change when it acknowledges the delivery to see whether another worker can finish the job.",
      nodes: [
        {
          id: "request",
          label: "Request report",
          layer: "Producer"
        },
        {
          id: "queue",
          label: "Report queue",
          layer: "RabbitMQ"
        },
        {
          id: "worker",
          label: "First worker",
          layer: "Consumer"
        },
        {
          id: "replacement",
          label: "Replacement worker",
          layer: "Recovery"
        },
        {
          id: "report",
          label: "Saved report",
          layer: "Result"
        }
      ],
      edges: [
        {
          from: "request",
          to: "queue"
        },
        {
          from: "queue",
          to: "worker"
        },
        {
          from: "queue",
          to: "replacement"
        },
        {
          from: "worker",
          to: "report"
        },
        {
          from: "replacement",
          to: "report"
        }
      ],
      scenarios: [
        {
          id: "early-ack",
          label: "Acknowledge on receipt",
          nodeStates: {
            request: "healthy",
            queue: "healthy",
            worker: "failed",
            replacement: "skipped",
            report: "failed"
          },
          summaryMetric: {
            label: "Reports saved",
            value: "0 of 1"
          },
          explanation: "The worker acknowledges the message and then crashes. RabbitMQ has removed the message, so the replacement worker has nothing to process."
        },
        {
          id: "late-ack",
          label: "Acknowledge after saving",
          nodeStates: {
            request: "healthy",
            queue: "replaying",
            worker: "failed",
            replacement: "healthy",
            report: "healthy"
          },
          summaryMetric: {
            label: "Reports saved",
            value: "1 of 1"
          },
          explanation: "The first worker loses its connection with the delivery still unacknowledged. RabbitMQ requeues the message. The replacement worker saves the report and acknowledges the delivery."
        }
      ]
    }
  }
];
