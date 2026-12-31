import type { LexiconTerm } from '../types';

/** Backend, APIs & Application Architecture terms. Order must match this domain's rows in src/data/catalog.ts (tests/data.test.ts). */
export const BACKEND_APIS_ARCHITECTURE_TERMS: LexiconTerm[] = [
  {
    slug: "api-idempotency-keys",
    term: "Idempotency key",
    aka: ["Idempotency-Key header", "idempotent POST", "atomic recovery points", "request deduplication key"],
    domain: "backend-apis-architecture",
    short: "A client-generated key lets the server run a mutating request once and replay the stored result for every retry.",
    definition: "An idempotency key is a unique value the client generates per logical operation and sends with a mutating request, usually in an Idempotency-Key header, so the server can recognize retries of the same operation. The server records the key, a fingerprint of the request and the eventual response in its own database, and returns the stored response for any later request with that key instead of executing it again. Requests that call external systems are split into phases with recovery points committed between them, so a crash mid-request resumes from the last completed phase rather than repeating a charge. A duplicate that arrives while the original is still running gets a conflict response, and a reused key with a different payload is rejected.",
    voiceLineage: {
      primaryVoice: "Brandur Leach · API Idempotency",
      voiceId: "leach-brooker",
      traditionNote: "Reflects the Postgres-centric view that a retry-safe API is built from small committed transactions and recovery points, so a crashed request can be resumed instead of guessed at."
    },
    typicalValues: [
      "Client-generated UUIDv4 (or similar 128-bit random) keys, one per logical operation, not per HTTP attempt.",
      "Keys retained for about 24 hours, longer than the client's maximum retry window.",
      "409 Conflict for a concurrent in-flight duplicate; 422 for a reused key with a different request body."
    ],
    implementationNotes: [
      "Insert the key row under a unique constraint in the same transaction as the first local write, so two racing duplicates cannot both proceed.",
      "Store a hash of the request parameters with the key and reject mismatches instead of replaying an unrelated response.",
      "Commit a recovery point around each foreign call (payment processor, email provider) and pass a derived idempotency key to that downstream API too.",
      "Persist the final status code and body, and replay them exactly for retries, including deterministic error responses."
    ],
    antiPatterns: [
      "Deduplicating with an in-memory cache, so a deploy or a second instance forgets keys and the retry charges twice.",
      "Generating the key on the server, which makes every client retry look like a new operation.",
      "Checking for the key and doing the work in separate transactions, leaving a race window between check and insert.",
      "Marking a key complete before its side effects commit, so a crash leaves an operation recorded as done that never happened."
    ],
    triggerPhrases: [
      "customer was charged twice",
      "make the payment endpoint safe to retry",
      "duplicate orders when the client retries",
      "idempotency key header",
      "retry after a timeout created a duplicate",
      "post request is not idempotent"
    ],
    companionTerms: ["exponential-backoff-jitter", "transactional-outbox-relay"],
    relatedTerms: ["idempotency", "webhook-deduplication-window", "idempotent-tool-call-keys", "optimistic-ui-updates", "exactly-once-semantics"],
    promptRule: "Require a client-generated idempotency key on mutating endpoints, store key, request hash and response transactionally, and replay the stored result on retry.",
    promptAvoid: "in-memory dedupe caches, server-generated keys and check-then-act key handling.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "A charge request that times out at the client and is retried. Without a key the retry charges again; with a stored key and recovery points it never does.",
      nodes: [
        { id: "client", label: "client retries after timeout", layer: "Client" },
        { id: "api", label: "POST /charges", layer: "API", defaultLatencyMs: 40 },
        { id: "keys", label: "idempotency_keys row", layer: "Postgres" },
        { id: "charge", label: "card processor call", layer: "External", defaultLatencyMs: 900 },
        { id: "resp", label: "stored response", layer: "Postgres" }
      ],
      edges: [
        { from: "client", to: "api" },
        { from: "api", to: "keys" },
        { from: "keys", to: "charge" },
        { from: "charge", to: "resp" }
      ],
      scenarios: [
        {
          id: "no-key",
          label: "No idempotency key",
          nodeStates: { client: "healthy", api: "healthy", keys: "skipped", charge: "failed", resp: "skipped" },
          summaryMetric: { label: "Card charges for one checkout", value: "2" },
          explanation: "The first attempt succeeded after the client gave up waiting; the retry looks like a brand-new request and calls the processor again."
        },
        {
          id: "key-replay",
          label: "Key with stored response",
          nodeStates: { client: "healthy", api: "healthy", keys: "healthy", charge: "skipped", resp: "replaying" },
          summaryMetric: { label: "Card charges for one checkout", value: "1 (retry replayed the stored 201)" },
          explanation: "The retry finds the completed key row and returns the saved status and body without touching the processor."
        },
        {
          id: "crash-recovery",
          label: "Worker crashed after the processor call",
          nodeStates: { client: "healthy", api: "healthy", keys: "healthy", charge: "replaying", resp: "healthy" },
          summaryMetric: { label: "Resumed from", value: "recovery point before the charge" },
          explanation: "The retry resumes at the last committed recovery point and re-calls the processor with the same derived key, which returns the original charge instead of creating a second one."
        }
      ]
    }
  },
  {
    slug: "transactional-outbox-relay",
    term: "Transactional outbox relay",
    aka: ["polling publisher", "transactional messaging", "outbox drain worker", "message relay"],
    domain: "backend-apis-architecture",
    short: "Write events to an outbox table in the business transaction; a relay then publishes them at least once.",
    definition: "A transactional outbox relay is the application-side half of the outbox pattern: the request handler inserts its domain rows and an event row into an outbox table in one database transaction, and a separate relay process later reads unsent rows and publishes them to a broker or downstream API. Because the event exists only if the business transaction committed, the service never announces an order that rolled back and never silently drops one that succeeded. The relay marks rows sent only after the broker acknowledges them, which makes delivery at-least-once, so consumers must deduplicate on the event id. Order within an aggregate holds only if one relay at a time publishes that key, and sent rows need a retention job so the table stays small.",
    voiceLineage: {
      primaryVoice: "Brandur Leach · Transactional Messaging",
      voiceId: "leach-brooker",
      traditionNote: "Follows the Postgres-first practice of letting the database transaction be the single source of truth and treating every message to the outside world as a derived, replayable side effect."
    },
    typicalValues: [
      "Relay poll interval of 100 ms–1 s, or LISTEN/NOTIFY to wake the relay with polling as a fallback.",
      "Batches of 100–1,000 rows per pass. Concurrent relays using FOR UPDATE SKIP LOCKED alone can publish out of order.",
      "Sent rows deleted or archived after hours to days; alert when the oldest unsent row is older than a few minutes."
    ],
    implementationNotes: [
      "Give each outbox row a stable event id, aggregate id, per-aggregate sequence, type, payload and timestamp. Consumers dedupe on event id.",
      "Assign each aggregate key to one active relay. Publish in sequence order and partition the broker topic by that key.",
      "Mark rows sent only after the broker acks; a crash between publish and mark produces a duplicate, never a loss.",
      "Switch from polling to log-based CDC on the outbox table when write volume makes polling expensive."
    ],
    antiPatterns: [
      "Publishing to the broker from the request after commit, which loses the event if the process dies in between.",
      "Publishing before commit, announcing events for transactions that later roll back.",
      "A relay that advances a high-water mark on sequence ids, skipping rows from transactions that committed late with lower ids.",
      "Letting the outbox table grow forever, so relay queries slow down and vacuum falls behind."
    ],
    triggerPhrases: [
      "event published but the order rolled back",
      "lost events when the service crashed",
      "reliably publish to kafka after a database write",
      "outbox relay worker",
      "messages arrive out of order downstream",
      "keep the database and the queue in sync"
    ],
    companionTerms: ["api-idempotency-keys", "cqrs-read-write-separation"],
    relatedTerms: ["outbox-pattern", "change-data-capture", "exactly-once-semantics", "dead-letter-queue"],
    promptRule: "Insert outbox rows in the same transaction as the business write, publish them from a separate relay at least once, and dedupe consumers on event id.",
    promptAvoid: "publishing to a broker from the request path, before or after commit.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "An order handler that must emit OrderPlaced. Publishing after commit loses events when a pod dies; with the outbox the event is still published, and a relay crash causes at most a delay or a duplicate that consumers drop.",
      nodes: [
        { id: "handler", label: "order handler", layer: "Service" },
        { id: "tx", label: "orders + outbox commit", layer: "Postgres", defaultLatencyMs: 8 },
        { id: "relay", label: "outbox relay", layer: "Worker", defaultLatencyMs: 200 },
        { id: "broker", label: "orders topic", layer: "Broker" },
        { id: "consumer", label: "shipping consumer", layer: "Consumer" }
      ],
      edges: [
        { from: "handler", to: "tx" },
        { from: "tx", to: "relay" },
        { from: "relay", to: "broker" },
        { from: "broker", to: "consumer" }
      ],
      scenarios: [
        {
          id: "direct",
          label: "Publish from the request after commit",
          nodeStates: { handler: "failed", tx: "healthy", relay: "skipped", broker: "skipped", consumer: "skipped" },
          summaryMetric: { label: "Committed orders never shipped", value: "3 per deploy (pods killed mid-request)" },
          explanation: "The order row committed, then the pod was terminated before the publish call, so nothing downstream ever hears about it."
        },
        {
          id: "outbox",
          label: "Outbox row in the same transaction",
          nodeStates: { handler: "healthy", tx: "healthy", relay: "healthy", broker: "healthy", consumer: "healthy" },
          summaryMetric: { label: "Committed orders never shipped", value: "0" },
          explanation: "The event row commits atomically with the order; the relay publishes whatever committed, whenever it next runs."
        },
        {
          id: "relay-crash",
          label: "Relay crashed after publishing a batch",
          nodeStates: { handler: "healthy", tx: "healthy", relay: "replaying", broker: "healthy", consumer: "healthy" },
          summaryMetric: { label: "Duplicate deliveries", value: "12 (dropped by event-id dedupe)" },
          explanation: "The relay published a batch but died before marking it sent; on restart it republishes, and the consumer discards event ids it has already processed."
        }
      ]
    }
  },
  {
    slug: "zero-downtime-schema-migration",
    term: "Zero-downtime app schema migrations",
    aka: ["online schema migration", "lock-safe migration", "rolling-deploy-safe migration", "non-blocking DDL"],
    domain: "backend-apis-architecture",
    short: "Ship schema changes in backward-compatible, lock-safe steps so old and new app versions run side by side.",
    definition: "During a rolling deploy, old and new application versions serve traffic against the same database, so every schema change must work with both. Destructive changes such as renames, type changes and drops are split into expand, migrate and contract steps across separate deploys, with backfills run in small batches. Each DDL statement must also avoid long exclusive locks: build indexes concurrently, add constraints as NOT VALID and validate them later, and set a short lock_timeout so a blocked migration fails instead of queueing every query behind it.",
    voiceLineage: {
      primaryVoice: "Martin Fowler · Evolutionary Database Design",
      voiceId: "ousterhout-fowler",
      traditionNote: "Grows out of the evolutionary database design tradition, which treats the schema as code that changes in small, reversible, continuously deployed steps alongside the application."
    },
    typicalValues: [
      "lock_timeout of 2–5 s and a statement_timeout per migration session, with automatic retry on timeout.",
      "Backfills in batches of 1,000–10,000 rows with a pause between batches to protect replica lag.",
      "At least one full deploy between expand and contract, so no running pod still reads the old shape."
    ],
    implementationNotes: [
      "In Postgres, run CREATE INDEX CONCURRENTLY outside a transaction block, and add constraints with NOT VALID before a later VALIDATE CONSTRAINT.",
      "Add new columns as nullable or with a constant default (a metadata-only change since Postgres 11), and enforce NOT NULL only after the backfill.",
      "Deploy code that tolerates both shapes before the migration that changes the shape, and remove the old path only in the contract step.",
      "Run migrations as a dedicated pipeline step, not on boot from every replica at once."
    ],
    antiPatterns: [
      "Renaming a column in one migration while old pods still query the old name.",
      "Running CREATE INDEX without CONCURRENTLY on a hot table, blocking writes for the whole build.",
      "No lock_timeout, so an ALTER waiting behind a long transaction stalls every later read and write on the table.",
      "Backfilling millions of rows in one UPDATE, bloating the table and spiking replica lag."
    ],
    triggerPhrases: [
      "migration locked the table",
      "site went down during the migration",
      "rename a column without downtime",
      "add a not null column to a large table",
      "alter table is hanging",
      "deploy broke because old pods used the old column"
    ],
    companionTerms: ["expand-and-contract-migration", "api-versioning-backward-compatibility"],
    relatedTerms: ["strangler-fig-migration", "graceful-shutdown-connection-draining", "breaking-vs-non-breaking-change"],
    promptRule: "Make every schema change compatible with both the running and the next app version, split destructive changes across deploys, and use lock-safe DDL with a lock_timeout.",
    promptAvoid: "one-step renames or drops, non-concurrent index builds and unbounded backfills.",
    demoConfig: {
      archetype: "schema-contract-validator",
      caption: "A users table during a rolling deploy. Each migration is judged on two questions: can old pods still run, and does the DDL hold a long lock?",
      baselineSchema: [
        { field: "id", type: "bigint", required: true, constraint: "primary key" },
        { field: "email", type: "text", required: true, constraint: "unique" },
        { field: "full_name", type: "text", required: true },
        { field: "created_at", type: "timestamptz", required: true, constraint: "default now()" }
      ],
      mutations: [
        {
          id: "add-nullable",
          label: "ADD COLUMN display_name text (nullable)",
          diffSummary: "+ display_name text NULL; metadata-only change",
          severity: "compatible",
          failingChecks: [],
          downstreamImpact: "Old pods ignore the column and new pods start writing it; the lock is held for milliseconds and the table is not rewritten."
        },
        {
          id: "rename",
          label: "RENAME full_name TO display_name in one deploy",
          diffSummary: "~ full_name renamed to display_name",
          severity: "breaking",
          failingChecks: ["old pods: column full_name does not exist", "rollback needs a second rename"],
          downstreamImpact: "Every request served by a not-yet-replaced pod errors until the rollout finishes."
        },
        {
          id: "blocking-index",
          label: "CREATE INDEX on lower(email) without CONCURRENTLY",
          diffSummary: "+ index users_email_lower_idx (blocking build)",
          severity: "warning",
          failingChecks: ["writes to users blocked for the whole index build"],
          downstreamImpact: "Signups and profile updates queue behind the build; on a large table that is minutes of write outage."
        },
        {
          id: "not-null-no-default",
          label: "ADD COLUMN plan_id bigint NOT NULL (no default)",
          diffSummary: "+ plan_id bigint NOT NULL",
          severity: "breaking",
          failingChecks: ["rejected on a non-empty table", "old pods' INSERTs omit plan_id"],
          downstreamImpact: "Postgres refuses the statement on existing rows; adding a default makes it run, but then every old-pod insert silently gets that default."
        },
        {
          id: "expand",
          label: "Expand: add display_name, dual-write, batched backfill",
          diffSummary: "+ display_name NULL; app writes both; backfill 5,000 rows per batch",
          severity: "compatible",
          failingChecks: [],
          downstreamImpact: "Both versions keep working; full_name is dropped in a later contract step once no deployed code reads it."
        }
      ]
    }
  },
  {
    slug: "keyset-cursor-pagination",
    term: "Keyset pagination & stable cursors",
    aka: ["seek method", "opaque cursor", "after-cursor pagination", "stable sort cursor"],
    domain: "backend-apis-architecture",
    short: "Page with a WHERE on the last row's unique sort key, returned as an opaque cursor, instead of OFFSET.",
    definition: "Keyset pagination fetches the next page with a predicate on the last row seen, such as WHERE (created_at, id) < ($1, $2) ORDER BY created_at DESC, id DESC LIMIT 50, instead of skipping rows with OFFSET. The sort key must be non-null and unique, which usually means appending the primary key as a tiebreaker, and a composite index on the same columns lets every page start with an index seek. The API returns that position as an opaque, versioned cursor that clients should pass back without relying on its format. Pages stay stable when rows are inserted or deleted between requests and deep pages cost the same as the first, at the price of no random jumps to an arbitrary page number.",
    voiceLineage: {
      primaryVoice: "Brandur Leach · API Pagination",
      voiceId: "leach-brooker",
      traditionNote: "Comes from API design practice that treats list endpoints as long-lived contracts whose cost and correctness must not degrade as tables grow or change under the reader."
    },
    typicalValues: [
      "Page sizes of 20–100 with a hard server-side maximum.",
      "OFFSET cost grows linearly: page 10,000 at 50 rows per page reads and discards 500,000 rows.",
      "Cursor = base64url of a versioned payload of sort-key values, with a verified HMAC if clients must not forge positions."
    ],
    implementationNotes: [
      "Add a composite index that matches the ORDER BY exactly, including direction and the id tiebreaker.",
      "Use a row-value comparison, (created_at, id) < ($1, $2), so the planner can seek the index.",
      "Fetch limit + 1 rows to compute has_more without a COUNT(*).",
      "Bind each cursor to its filter and sort parameters and reject a cursor replayed with different ones."
    ],
    antiPatterns: [
      "Sorting by a non-unique column such as created_at alone, which skips or repeats rows that share a timestamp.",
      "Exposing raw ids or offsets as the cursor, so clients hand-craft positions and the scheme can never change.",
      "Running COUNT(*) over the full filter on every page just to render a total.",
      "OFFSET pagination over a live feed, showing users the same item on consecutive pages."
    ],
    triggerPhrases: [
      "deep pages are slow",
      "duplicate items across pages",
      "offset pagination is slow on a large table",
      "infinite scroll repeats items",
      "design a cursor-based api",
      "next page skips records"
    ],
    companionTerms: ["n-plus-one-query-problem", "api-versioning-backward-compatibility"],
    relatedTerms: ["cursor-vs-offset-pagination", "rest-graphql-rpc-tradeoffs", "client-cache-stale-while-revalidate", "virtualized-list-windowing", "http-caching-etag-conditional-requests"],
    promptRule: "Paginate list endpoints with keyset predicates on a unique, indexed sort key and return opaque cursors.",
    promptAvoid: "OFFSET on large or live tables, and sorts without a unique tiebreaker.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "A newest-first feed, two rows per page. Order o_108 arrives after page 1 (o_107, o_106) is served. Only the tuple cursor neither repeats nor skips a row.",
      leftTable: {
        name: "orders (after o_108 is inserted)",
        columns: ["id", "created_at"],
        rows: [
          ["o_108", "10:09"],
          ["o_107", "10:07"],
          ["o_106", "10:05"],
          ["o_105", "10:05"],
          ["o_104", "10:02"],
          ["o_103", "09:58"]
        ]
      },
      modes: [
        {
          id: "offset",
          label: "OFFSET 2 LIMIT 2",
          sqlSnippet: "SELECT id, created_at FROM orders\nORDER BY created_at DESC, id DESC\nLIMIT 2 OFFSET 2;",
          outputColumns: ["id", "created_at"],
          outputRows: [
            ["o_106", "10:05"],
            ["o_105", "10:05"]
          ],
          status: "warn",
          metricReadout: { label: "Rows repeated from page 1", value: "1 (o_106)" },
          highlightRows: [0]
        },
        {
          id: "timestamp-only",
          label: "Cursor on created_at only",
          sqlSnippet: "SELECT id, created_at FROM orders\nWHERE created_at < '10:05'\nORDER BY created_at DESC\nLIMIT 2;",
          outputColumns: ["id", "created_at"],
          outputRows: [
            ["o_104", "10:02"],
            ["o_103", "09:58"]
          ],
          status: "error",
          metricReadout: { label: "Rows silently skipped", value: "1 (o_105 shares 10:05)" }
        },
        {
          id: "keyset",
          label: "Keyset on (created_at, id)",
          sqlSnippet: "SELECT id, created_at FROM orders\nWHERE (created_at, id) < ('10:05', 'o_106')\nORDER BY created_at DESC, id DESC\nLIMIT 2;",
          outputColumns: ["id", "created_at"],
          outputRows: [
            ["o_105", "10:05"],
            ["o_104", "10:02"]
          ],
          status: "ok",
          metricReadout: { label: "Rows repeated or skipped", value: "0" }
        }
      ]
    }
  },
  {
    slug: "token-bucket-rate-limiting",
    term: "Rate limiting",
    aka: ["token bucket", "leaky bucket", "GCRA", "sliding window counter", "fixed window rate limit"],
    domain: "backend-apis-architecture",
    short: "Algorithms that cap request rate per key while allowing bounded bursts, enforced atomically in a shared store.",
    definition: "A token bucket refills at a steady rate r up to a capacity b and each request spends one token, so a client can burst up to b requests and then sustain r per second; the generic cell rate algorithm (GCRA) produces the same behavior from a single stored timestamp per key. Fixed-window counters are simpler but admit up to twice the limit across a window boundary, while sliding-window counters weight the previous window to smooth that edge at the cost of approximation. Across a fleet, the check and the decrement must happen atomically in a shared store, and rejected requests should get a 429 with Retry-After and remaining-quota headers.",
    voiceLineage: {
      primaryVoice: "Brandur Leach · Rate Limiting",
      voiceId: "leach-brooker",
      traditionNote: "Reflects the service-operator view that limits exist to protect shared capacity and keep tenants fair, so they must be predictable to clients and cheap to enforce on every request."
    },
    typicalValues: [
      "Burst capacity of 1–5× the per-second rate for interactive APIs.",
      "Separate limits per API key, per user and per expensive endpoint, plus a global ceiling.",
      "429 responses carry Retry-After and remaining-quota headers (RateLimit or X-RateLimit-* fields)."
    ],
    implementationNotes: [
      "Implement check-and-spend as one atomic operation, such as a Redis Lua script or GCRA's single compare-and-set on a timestamp.",
      "Key limits by authenticated principal, falling back to client IP only for anonymous traffic.",
      "Decide fail-open versus fail-closed explicitly for when the limiter store is unreachable, and alert when it happens.",
      "Return consistent quota headers so well-behaved clients can pace themselves instead of probing."
    ],
    antiPatterns: [
      "Fixed one-minute windows that let a client send double the limit across the minute boundary.",
      "Read-then-write counters without atomicity, letting concurrent requests all spend the same last token.",
      "Per-node in-memory limits behind a load balancer, so the effective limit grows with replica count.",
      "Rejecting with a 500 or a dropped connection instead of a 429 plus Retry-After."
    ],
    triggerPhrases: [
      "add rate limiting to the api",
      "one customer is overwhelming the service",
      "429 too many requests",
      "limit requests per api key",
      "burst traffic gets through the limiter",
      "rate limiter in redis"
    ],
    companionTerms: ["exponential-backoff-jitter", "load-shedding-admission-control"],
    relatedTerms: ["multi-tenant-isolation-modeling", "provider-fallback-circuit-breaker", "concurrency-pools-rate-limits"],
    promptRule: "Enforce per-principal token-bucket or GCRA limits atomically in a shared store and reject with 429 plus Retry-After.",
    promptAvoid: "fixed-window counters, per-node local limits behind a load balancer and non-atomic counters.",
    demoConfig: {
      archetype: "architecture-tradeoff-dial",
      caption: "Five rate-limiting algorithms scored on burst handling, boundary accuracy, state per key and simplicity. Pick a workload to see which one fits.",
      axes: ["Burst tolerance", "Boundary accuracy", "Low state per key", "Implementation simplicity"],
      options: [
        { id: "fixed-window", label: "Fixed window counter", scores: [30, 25, 95, 95], bestFor: "Coarse daily or monthly quotas where a 2× edge burst is harmless.", avoidWhen: "Per-second protection of a fragile backend." },
        { id: "sliding-log", label: "Sliding window log", scores: [50, 100, 15, 50], bestFor: "Low-volume, high-stakes limits that must be exact, such as login attempts.", avoidWhen: "High request rates, since it stores a timestamp per request." },
        { id: "sliding-counter", label: "Sliding window counter", scores: [55, 80, 85, 75], bestFor: "General API quotas that need smooth windows with two counters per key.", avoidWhen: "You need a burst allowance separate from the sustained rate." },
        { id: "token-bucket", label: "Token bucket", scores: [95, 85, 90, 70], bestFor: "Interactive APIs that should absorb short bursts and then hold a steady rate.", avoidWhen: "Tracking contractual totals per billing period." },
        { id: "gcra", label: "GCRA (one timestamp per key)", scores: [95, 85, 100, 60], bestFor: "Token-bucket behavior at very high key counts with a single atomic compare-and-set.", avoidWhen: "The team cannot reason about theoretical arrival times; a plain bucket is easier to debug." }
      ],
      presets: [
        { id: "public-api", label: "Public API per key, bursty clients", recommendedOptionId: "token-bucket", rationale: "Clients batch calls after user actions; a bucket of about 2× the rate absorbs them and still caps sustained load." },
        { id: "login", label: "Login attempts per account", recommendedOptionId: "sliding-log", rationale: "Volume is tiny and precision matters more than memory; exact timestamps stop boundary bursts." },
        { id: "redis-scale", label: "Millions of keys in Redis", recommendedOptionId: "gcra", rationale: "One timestamp per key keeps memory flat and the check is a single atomic operation." }
      ]
    }
  },
  {
    slug: "exponential-backoff-jitter",
    term: "Exponential backoff & full jitter",
    aka: ["exponential backoff with jitter", "retry with jitter", "429 backoff", "API rate-limit backoff", "Retry-After handling", "capped exponential backoff", "retry budget", "retry amplification"],
    domain: "backend-apis-architecture",
    short: "Spread retries with randomized, capped exponential delays, and cap retry volume so a recovering service is not flattened.",
    definition: "Capped exponential backoff waits base × 2^attempt between retries up to a maximum, and full jitter replaces that wait with a uniform random value between zero and the computed wait. Without jitter, clients that failed together retry together, and the synchronized waves prolong the outage or the throttling. Backoff controls timing, not volume: retries at several layers multiply, so three layers making up to three attempts each can send 27 calls to the bottom service for one user request. Bound the volume with a retry budget, a single retrying layer and, for rate-limited APIs, one client-side limiter shared by every worker on the key.",
    voiceLineage: {
      primaryVoice: "Marc Brooker · Retries & Jitter",
      voiceId: "leach-brooker",
      traditionNote: "Draws on the distributed-systems view that retries multiply load at exactly the moments a system is weakest, so both their timing and their volume need explicit limits."
    },
    typicalValues: ["Interactive paths: base 50–200 ms, cap 10–30 s, 3–5 attempts", "Background jobs against a throttled API: base 0.5–1 s, cap 30–60 s, 5–8 attempts, then park the request in a retry queue or fail the task", "Retry timeouts, connection errors, 429, 502, 503 and 504; fail fast on 400, 401, 403 and 404", "Retry budget of roughly 10% of recent successful requests per client; shared token bucket at 70–80% of the documented API quota"],
    implementationNotes: ["Use full jitter: sleep = random(0, min(cap, base × 2^attempt)). When the server sends Retry-After, honor it instead of the computed delay.", "Retry at one layer, usually the outermost caller that knows the operation is idempotent, and fail fast below it.", "Share one rate limiter across every worker that uses the same API key, not one per thread.", "Send an idempotency key with every retried mutation so it cannot apply twice.", "Track attempts and throttle rate per endpoint, and alert when retries exceed a few percent of calls."],
    antiPatterns: ["Immediate or fixed-interval retry loops, such as `sleep(1)` inside `while True`, which turn a blip into overload or get the API key banned.", "Exponential backoff without jitter, so 200 workers all retry at exactly 1, 2, 4 and 8 seconds.", "Retries in the SDK, the service and the gateway at once, multiplying load on the failing dependency.", "Each of 32 parallel workers enforcing the full quota on its own, multiplying the real request rate by 32.", "Retrying non-idempotent POSTs with no idempotency key, or 400 and 401 responses that will never succeed."],
    triggerPhrases: ["retry storm after an outage", "service can't recover after a restart", "how many times should we retry", "add retries to the http client", "thundering herd of retries", "api returns 429 too many requests", "retry loop got our api key banned", "extract job keeps hitting the rate limit"],
    companionTerms: ["api-idempotency-keys", "load-shedding-admission-control"],
    relatedTerms: ["token-bucket-rate-limiting", "provider-fallback-circuit-breaker", "cascade-failure-bulkhead", "checkpoint-restartability", "timeouts-deadline-propagation"],
    promptRule: "Retry only transient failures of idempotent calls, at one layer, with capped backoff, full jitter and a retry budget; honor Retry-After and share one rate limiter per API key.",
    promptAvoid: "tight or fixed-interval retry loops, unjittered backoff and retries stacked at every layer",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "1,000 clients hit a 5 s dependency outage at the same instant; the dependency handles 500 calls per 100 ms. Illustrative load and recovery under five retry policies.",
      rowLabels: ["Immediate retry, no limit", "Fixed 1 s delay", "Exponential, no jitter", "Exponential + full jitter", "Full jitter + retry budget"],
      colLabels: ["Peak calls in one 100 ms slot", "Total calls until done", "Last client done at"],
      colorScale: "status",
      modes: [
        {
          id: "one-layer",
          label: "Retries at one layer",
          cells: [
            [
              { value: 1000, display: "1,000", detail: "Every client spins through the outage and all of them land the instant the dependency restarts.", state: "warn" },
              { value: 48000, display: "48,000", detail: "Tight loops burn calls for the whole outage.", state: "warn" },
              { value: 5.2, display: "5.2 s", detail: "Fast to finish only because nothing slows clients down; the dependency absorbs the cost." }
            ],
            [
              { value: 1000, display: "1,000", detail: "All clients retry on the same second boundaries, so each wave arrives at once.", state: "warn" },
              { value: 6000, display: "6,000", detail: "Six aligned waves." },
              { value: 6.0, display: "6.0 s", detail: "First wave after recovery succeeds if capacity allows." }
            ],
            [
              { value: 1000, display: "1,000", detail: "Delays grow, but every client still uses the same schedule, so waves stay synchronized.", state: "warn" },
              { value: 7000, display: "7,000", detail: "Seven attempts per client at 0, 0.1, 0.3, 0.7, 1.5, 3.1 and 6.3 s." },
              { value: 6.3, display: "6.3 s", detail: "Recovery lands on the next shared wave." }
            ],
            [
              { value: 70, display: "70", detail: "Random delays spread the same clients across the window." },
              { value: 4100, display: "4,100", detail: "Less total work than the synchronized policies." },
              { value: 7.8, display: "7.8 s", detail: "Slightly later tail, in exchange for a dependency that is never re-flattened." }
            ],
            [
              { value: 40, display: "40", detail: "The budget caps retries at a fraction of recent successes." },
              { value: 1900, display: "1,900", detail: "Most clients make one or two attempts." },
              { value: 6.9, display: "6.9 s (120 failed fast)", detail: "Some requests error to the caller quickly instead of queueing; the dependency stays healthy." }
            ]
          ],
          summaryReadout: { label: "Policies under dependency capacity", value: "2 of 5" }
        },
        {
          id: "three-layers",
          label: "Retries at 3 layers (3 attempts each)",
          cells: [
            [
              { value: 27000, display: "27,000", detail: "Each layer multiplies the one below it.", state: "warn" },
              { value: 1200000, display: "1.2 M", detail: "The dependency never gets a quiet moment to recover.", state: "warn" },
              { value: 60, display: "> 60 s", detail: "No recovery within the test window.", state: "warn" }
            ],
            [
              { value: 27000, display: "27,000", detail: "Aligned waves, multiplied by three layers.", state: "warn" },
              { value: 160000, display: "160,000", detail: "Inner-layer retries fire inside outer-layer retries.", state: "warn" },
              { value: 19, display: "19 s", detail: "Recovery delayed by self-inflicted load.", state: "warn" }
            ],
            [
              { value: 27000, display: "27,000", detail: "Synchronized and multiplied.", state: "warn" },
              { value: 95000, display: "95,000", detail: "Backoff slows each layer but volume still compounds.", state: "warn" },
              { value: 14, display: "14 s", detail: "Several waves fail before one fits under capacity.", state: "warn" }
            ],
            [
              { value: 1900, display: "1,900", detail: "Jitter spreads the waves, but three retrying layers still multiply volume.", state: "warn" },
              { value: 60000, display: "60,000", detail: "Timing is fixed; amplification is not.", state: "warn" },
              { value: 12, display: "12 s", detail: "Better than unjittered, still far from the single-layer case." }
            ],
            [
              { value: 45, display: "45", detail: "Only the outermost layer retries, within its budget; inner layers fail fast." },
              { value: 2300, display: "2,300", detail: "Close to the single-layer cost." },
              { value: 7.1, display: "7.1 s", detail: "Amplification removed at the design level, not tuned away." }
            ]
          ],
          summaryReadout: { label: "Policies under dependency capacity", value: "1 of 5" }
        }
      ]
    }
  },
  {
    slug: "http-db-connection-pooling",
    term: "Connection pooling & pool sizing",
    aka: ["database connection pool", "pool size tuning", "transaction pooling", "Postgres connection limits", "HikariCP pool size"],
    domain: "backend-apis-architecture",
    short: "Reuse a small, bounded set of database connections; pool size times replica count must fit the database.",
    definition: "A connection pool keeps a bounded set of open database connections and lends one to each request or transaction, avoiding the handshake, authentication and backend start-up a fresh Postgres connection costs. Each Postgres connection is a separate server process with its own memory, so throughput peaks at a small multiple of CPU cores and falls as hundreds of active connections contend for locks and CPU. The number that matters is pool size times replica count, which autoscaling and serverless functions can push past max_connections without any single process misbehaving. A transaction-mode pooler such as PgBouncer multiplexes many client connections onto a few server connections, but it breaks session-level state such as advisory locks, SET and LISTEN, and prepared statements need explicit support.",
    voiceLineage: {
      primaryVoice: "Brandur Leach · Postgres Connections",
      voiceId: "leach-brooker",
      traditionNote: "Reflects the Postgres operator's habit of treating connections as a scarce server resource budgeted across the whole fleet, not a free handle each process may open at will."
    },
    typicalValues: [
      "Starting pool size per database: roughly (2 × CPU cores) + effective spindle count, then tuned by measurement.",
      "Postgres max_connections commonly 100–500; replicas × pool size plus admin headroom must stay below it.",
      "Pool checkout timeout of 1–5 s, so saturation fails fast instead of queueing indefinitely."
    ],
    implementationNotes: [
      "Compute the fleet-wide budget: replicas at maximum autoscale × pool size, plus workers, migrations and admin sessions.",
      "Put a transaction-mode pooler in front of Postgres for serverless or high-replica deployments.",
      "Release the connection as soon as the transaction ends; never hold one across an external HTTP call.",
      "Export pool wait time and active and idle counts, and alert on checkout timeouts."
    ],
    antiPatterns: [
      "Setting a pool of 100 per pod because more connections sounds faster, then autoscaling to 30 pods.",
      "Opening a new connection per invocation in serverless functions with no pooler.",
      "Holding a transaction and its connection open while calling a slow third-party API.",
      "Unbounded checkout waits that turn pool saturation into request pile-ups and upstream timeouts."
    ],
    triggerPhrases: [
      "remaining connection slots are reserved",
      "sorry, too many clients already",
      "database cpu at 100% with few queries",
      "how big should the connection pool be",
      "serverless functions exhausting postgres connections",
      "requests waiting for a db connection"
    ],
    companionTerms: ["graceful-shutdown-connection-draining", "load-shedding-admission-control"],
    relatedTerms: ["connection-pool-exhaustion-elt", "n-plus-one-query-problem", "optimistic-vs-pessimistic-locking", "backpressure", "read-replica-routing-staleness"],
    promptRule: "Budget database connections fleet-wide, keep per-process pools small with checkout timeouts, and add a transaction pooler for many replicas or serverless.",
    promptAvoid: "large per-pod pools, per-request connections and holding connections across external calls.",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "Postgres connections = replicas × pool size, against max_connections of 200. Direct connections blow through it as the service autoscales; a transaction pooler holds server connections flat.",
      rowLabels: ["4 replicas (baseline)", "12 replicas (daily peak)", "40 replicas (autoscale max)"],
      colLabels: ["Pool of 5", "Pool of 10", "Pool of 25"],
      colorScale: "status",
      modes: [
        {
          id: "direct",
          label: "Direct to Postgres",
          cells: [
            [
              { value: 20, display: "20", detail: "Comfortable headroom." },
              { value: 40, display: "40", detail: "Comfortable headroom." },
              { value: 100, display: "100", detail: "Fine at baseline, but leaves the peak with no room to grow." }
            ],
            [
              { value: 60, display: "60", detail: "Fine." },
              { value: 120, display: "120", detail: "Fits, with room for workers and admin sessions." },
              { value: 300, display: "300", detail: "New connections fail with too many clients at the daily peak.", state: "warn" }
            ],
            [
              { value: 200, display: "200", detail: "Exactly at the limit: migrations and admin sessions cannot connect.", state: "warn" },
              { value: 400, display: "400", detail: "Half the fleet cannot get a connection.", state: "warn" },
              { value: 1000, display: "1,000", detail: "Five times the limit; even if raised, CPU thrashes across 1,000 backend processes.", state: "warn" }
            ]
          ],
          summaryReadout: { label: "Configurations under the limit with headroom", value: "5 of 9" }
        },
        {
          id: "pooled",
          label: "Via transaction pooler (40 server connections)",
          cells: [
            [
              { value: 20, display: "20 server / 20 client", detail: "Below the pooler's server cap." },
              { value: 40, display: "40 server / 40 client", detail: "At the pooler cap; the database sees 40." },
              { value: 40, display: "40 server / 100 client", detail: "Clients share 40 server connections between transactions." }
            ],
            [
              { value: 40, display: "40 server / 60 client", detail: "Database load unchanged by the replica count." },
              { value: 40, display: "40 server / 120 client", detail: "Database load unchanged by the replica count." },
              { value: 40, display: "40 server / 300 client", detail: "Short transactions multiplex well." }
            ],
            [
              { value: 40, display: "40 server / 200 client", detail: "Autoscaling no longer threatens the database." },
              { value: 40, display: "40 server / 400 client", detail: "Watch pooler wait time rather than connection count." },
              { value: 40, display: "40 server / 1,000 client", detail: "If pooler p99 wait climbs, the bottleneck is database throughput, not connections." }
            ]
          ],
          summaryReadout: { label: "Configurations under the limit with headroom", value: "9 of 9 (pooler wait becomes the signal)" }
        }
      ]
    }
  },
  {
    slug: "n-plus-one-query-problem",
    term: "N+1 query problem & batching",
    aka: ["N+1 queries", "lazy loading trap", "eager loading", "DataLoader batching", "select N+1"],
    domain: "backend-apis-architecture",
    short: "One query for a list plus one more per row; fix it with joins, eager loading or batched IN lookups.",
    definition: "The N+1 problem appears when code loads a list with one query and then lazily loads a relation for each item, issuing one more query per row. Each extra query is cheap in isolation, so the code passes local tests against ten rows and then costs hundreds of round trips per request against production data and real network latency. ORMs hide it behind attribute access, and GraphQL resolvers make it the default shape because each field resolves independently. The fixes are eager loading with a join or a second IN query, and request-scoped batching such as a DataLoader that collects keys within one tick and fetches them together.",
    voiceLineage: {
      primaryVoice: "Martin Fowler · Data Access Patterns",
      voiceId: "ousterhout-fowler",
      traditionNote: "Echoes the enterprise-patterns observation that lazy loading trades a simpler object model for hidden round trips, so data-access boundaries need to be visible in the design."
    },
    typicalValues: [
      "A constant number of queries per request regardless of result size, often under 10.",
      "Each in-region round trip costs roughly 0.5–2 ms, so 200 lazy loads add 100–400 ms.",
      "DataLoader-style batches collect keys for one event-loop tick, then issue a single IN query."
    ],
    implementationNotes: [
      "Assert query counts in tests for list endpoints, failing when the count grows with fixture size.",
      "Use the ORM's eager-loading API (includes, select_related, prefetch_related, joinedload) on list queries.",
      "Create DataLoaders per request in GraphQL servers so batching and caching never leak across users.",
      "Log query counts per request and flag endpoints whose counts scale with page size."
    ],
    antiPatterns: [
      "Reading post.author inside a template loop over posts with no eager load.",
      "Hiding N+1 behind a global cache that serves stale or cross-tenant data.",
      "Eager-loading every relation everywhere, trading N+1 for huge joins full of duplicated rows.",
      "Benchmarking against ten seed rows and never against production-sized data."
    ],
    triggerPhrases: [
      "page makes hundreds of queries",
      "endpoint is slow only in production",
      "graphql resolvers are slow",
      "orm generating too many queries",
      "lazy loading inside a loop",
      "list endpoint gets slower with more items"
    ],
    companionTerms: ["rest-graphql-rpc-tradeoffs", "http-db-connection-pooling"],
    relatedTerms: ["keyset-cursor-pagination", "fanout-join", "api-versioning-backward-compatibility"],
    promptRule: "Load list relations with joins, IN-query eager loading or request-scoped batching, and test that query count stays constant as rows grow.",
    promptAvoid: "lazy relation access inside loops or per-field resolvers.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "Rendering 50 posts with author names. Lazy loading issues 51 queries; a join returns the same page in 1 and a batched IN lookup in 2.",
      leftTable: {
        name: "posts",
        columns: ["id", "title", "author_id"],
        rows: [
          ["p1", "Shipping the outbox", 7],
          ["p2", "Pool sizing notes", 9],
          ["p3", "Keyset cursors", 7],
          ["p4", "Retry budgets", 12]
        ]
      },
      rightTable: {
        name: "authors",
        columns: ["id", "name"],
        rows: [
          [7, "Ada"],
          [9, "Lin"],
          [12, "Sam"]
        ]
      },
      modes: [
        {
          id: "lazy",
          label: "Lazy load per row (N+1)",
          sqlSnippet: "SELECT id, title, author_id FROM posts LIMIT 50;\n-- then once per post:\nSELECT name FROM authors WHERE id = $1;",
          outputColumns: ["post", "author", "query #"],
          outputRows: [
            ["p1", "Ada", 2],
            ["p2", "Lin", 3],
            ["p3", "Ada", 4],
            ["p4", "Sam", 5]
          ],
          status: "warn",
          metricReadout: { label: "Queries for 50 posts", value: "51", delta: "about 75 ms of round trips" },
          highlightRows: [2]
        },
        {
          id: "join",
          label: "Single JOIN",
          sqlSnippet: "SELECT p.id, p.title, a.name\nFROM posts p\nJOIN authors a ON a.id = p.author_id\nLIMIT 50;",
          outputColumns: ["post", "author", "query #"],
          outputRows: [
            ["p1", "Ada", 1],
            ["p2", "Lin", 1],
            ["p3", "Ada", 1],
            ["p4", "Sam", 1]
          ],
          status: "ok",
          metricReadout: { label: "Queries for 50 posts", value: "1" }
        },
        {
          id: "batched",
          label: "Batched IN (DataLoader)",
          sqlSnippet: "SELECT id, title, author_id FROM posts LIMIT 50;\nSELECT id, name FROM authors WHERE id IN (7, 9, 12);",
          outputColumns: ["post", "author", "query #"],
          outputRows: [
            ["p1", "Ada", 2],
            ["p2", "Lin", 2],
            ["p3", "Ada", 2],
            ["p4", "Sam", 2]
          ],
          status: "ok",
          metricReadout: { label: "Queries for 50 posts", value: "2" }
        }
      ]
    }
  },
  {
    slug: "deep-modules-information-hiding",
    term: "Deep modules & information hiding",
    aka: ["deep module", "shallow module", "information hiding", "pass-through methods", "interface depth"],
    domain: "backend-apis-architecture",
    short: "Good modules hide a lot behind a small interface; shallow wrappers add surface area without removing complexity.",
    definition: "A deep module provides powerful functionality behind a small, simple interface, so callers get a lot of value for the little they must learn, while a shallow module's interface is nearly as complex as what it does. Information hiding is the mechanism: design decisions such as storage format, retry policy or caching live inside one module and stay out of its signature, so they can change without touching callers. Splitting code into many small classes that each pass calls through to the next increases the total interface a reader must understand without reducing the complexity underneath.",
    voiceLineage: {
      primaryVoice: "John Ousterhout · Software Design",
      voiceId: "ousterhout-fowler",
      traditionNote: "Follows the complexity-first school of software design, which judges a module by how much cognitive load it removes from its callers rather than by how small its functions are."
    },
    typicalValues: [
      "One or two common-case methods that need no configuration, with advanced options defaulted.",
      "Pass-through methods that only forward arguments to another layer are a design smell.",
      "A change to an internal decision (storage, retries, caching) should touch one module, not its callers."
    ],
    implementationNotes: [
      "Design the interface around what callers need to accomplish, not around the steps of the implementation.",
      "Pull complexity downward: handle defaults, retries and edge cases inside the module instead of exporting them as parameters.",
      "Merge classes that always change together or only forward calls; split only when a part is independently useful.",
      "Write the interface comment first; if it is hard to describe simply, the abstraction is probably wrong."
    ],
    antiPatterns: [
      "A controller, a service, a manager and a repository that each forward the same four methods.",
      "Exposing internal configuration knobs to every caller instead of choosing sensible defaults.",
      "Splitting functions to satisfy a line-count rule, leaving readers to trace a dozen hops for one behavior.",
      "Leaking a storage detail, such as a database row type, through the public interface so every caller depends on it."
    ],
    triggerPhrases: [
      "too many layers of abstraction",
      "refactor this into smaller classes",
      "every change touches many files",
      "wrapper classes that just forward calls",
      "design a clean module interface",
      "code is hard to follow across files"
    ],
    companionTerms: ["hexagonal-ports-and-adapters", "strangler-fig-migration"],
    relatedTerms: ["cqrs-read-write-separation", "rest-graphql-rpc-tradeoffs", "dry-macros-jinja-hygiene", "modular-monolith-vs-microservices"],
    promptRule: "Design modules with small, common-case interfaces that hide internal decisions, and merge pass-through layers.",
    promptAvoid: "splitting code into many shallow classes or exposing internal knobs to every caller.",
    demoConfig: {
      archetype: "tree-hierarchy-split",
      caption: "The same file-upload feature, two designs. The shallow version exposes 14 public methods across 4 classes; the deep version hides identical behavior behind 2.",
      modes: [
        {
          id: "shallow",
          label: "Shallow: four pass-through layers",
          root: {
            label: "Upload feature",
            value: "14 public methods",
            children: [
              { label: "UploadController", value: "3 methods", badge: "pass-through" },
              {
                label: "UploadService",
                value: "4 methods",
                badge: "pass-through",
                children: [
                  { label: "setChunkSize()", value: "leaks an internal decision" },
                  { label: "setRetryPolicy()", value: "leaks an internal decision" }
                ]
              },
              {
                label: "StorageManager",
                value: "4 methods",
                children: [
                  { label: "setStorageClass()", value: "leaks an internal decision" },
                  { label: "putChunk()", value: "callers sequence chunks themselves" }
                ]
              },
              { label: "ObjectStoreAdapter", value: "3 methods" }
            ]
          },
          reconciliationNote: "To upload one file a caller must know chunk size, retry policy and storage class, and changing the retry policy edits three classes."
        },
        {
          id: "deep",
          label: "Deep: one module, two methods",
          root: {
            label: "Uploads module",
            value: "2 public methods",
            children: [
              { label: "upload(file, owner)", value: "public", badge: "common case, no config" },
              { label: "url(fileId)", value: "public" },
              {
                label: "chunking, retries, storage class",
                value: "hidden",
                badge: "internal",
                children: [
                  { label: "multipart chunking", value: "internal" },
                  { label: "jittered retries", value: "internal" },
                  { label: "storage-class choice", value: "internal" }
                ]
              }
            ]
          },
          reconciliationNote: "Same behavior; chunking, retries and storage choice can change inside one module without touching a single caller."
        }
      ]
    }
  },
  {
    slug: "strangler-fig-migration",
    term: "Strangler fig pattern",
    aka: ["strangler fig", "strangler fig application", "strangler pattern", "incremental rewrite", "routing facade migration"],
    domain: "backend-apis-architecture",
    short: "Replace a legacy system slice by slice behind a routing facade instead of betting on a big-bang rewrite.",
    definition: "The strangler fig pattern replaces a legacy system incrementally: a routing facade sits in front of it, new functionality and rewritten slices are built as separate components, and the facade shifts traffic for each slice from old to new until nothing routes to the legacy system. Each slice ships to production on its own, which delivers value early, keeps rollback to a routing change and avoids the long feature freeze of a big-bang rewrite. The hard parts are data and seams: slices that share tables need a clear write owner and a sync plan, and the facade must stay thin so it does not become a second monolith.",
    voiceLineage: {
      primaryVoice: "Martin Fowler · Legacy Migration",
      voiceId: "ousterhout-fowler",
      traditionNote: "Comes from the incremental-modernization tradition, which favors growing a replacement around a working system over betting a release on a full rewrite."
    },
    typicalValues: [
      "One bounded slice (a route, workflow or capability) at a time, each shippable in weeks.",
      "Traffic shifted in stages such as 1%, 10%, 50% and 100%, with a routing switch for instant rollback.",
      "Shadow comparison on read paths before cutting over writes."
    ],
    implementationNotes: [
      "Put the facade (API gateway, reverse proxy or in-app router) in place first, with all traffic still going to legacy.",
      "Choose slices with clear data ownership; for shared tables, decide which side owns writes and sync the other with CDC or events.",
      "Compare legacy and new responses in shadow mode for reads and log the diffs before cutting over.",
      "Delete the legacy code path once a slice is fully migrated, so the old system actually shrinks."
    ],
    antiPatterns: [
      "Big-bang rewrites that freeze features for a year and cut over in one weekend.",
      "Old and new systems both writing the same table with no owner, producing conflicting state.",
      "Leaving migrated legacy paths running forever, paying to operate two systems.",
      "Putting business logic in the routing facade until it becomes its own monolith."
    ],
    triggerPhrases: [
      "rewrite the legacy monolith",
      "migrate to microservices",
      "replace the old system without downtime",
      "big bang rewrite",
      "move routes to a new service incrementally",
      "modernize a legacy app"
    ],
    companionTerms: ["zero-downtime-schema-migration", "hexagonal-ports-and-adapters"],
    relatedTerms: ["shadow-pipeline-parallel-run", "change-data-capture", "expand-and-contract-migration", "deep-modules-information-hiding", "modular-monolith-vs-microservices"],
    promptRule: "Migrate legacy systems slice by slice behind a routing facade, with shadow comparison, staged traffic shifts and deletion of retired paths.",
    promptAvoid: "big-bang rewrites and dual writes to shared tables without a single owner.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "Moving checkout off a monolith. A big-bang cutover fails everything at once; the strangler facade migrates one route at a time and rolls back by flipping a route.",
      nodes: [
        { id: "clients", label: "web and mobile clients", layer: "Clients" },
        { id: "facade", label: "routing facade", layer: "Edge" },
        { id: "legacy", label: "legacy monolith", layer: "Legacy" },
        { id: "orders", label: "new orders service", layer: "New" },
        { id: "billing", label: "new billing service", layer: "New" }
      ],
      edges: [
        { from: "clients", to: "facade" },
        { from: "facade", to: "legacy" },
        { from: "facade", to: "orders" },
        { from: "facade", to: "billing" }
      ],
      scenarios: [
        {
          id: "big-bang",
          label: "Big-bang cutover",
          nodeStates: { clients: "degraded", facade: "degraded", legacy: "skipped", orders: "failed", billing: "failed" },
          summaryMetric: { label: "Routes on new code", value: "6 of 6 in one weekend (rolled back)" },
          explanation: "Every route switched at once; untested edge cases in orders and billing surfaced together and the whole release was reverted."
        },
        {
          id: "first-slice",
          label: "Strangler: orders migrated",
          nodeStates: { clients: "healthy", facade: "healthy", legacy: "healthy", orders: "healthy", billing: "skipped" },
          summaryMetric: { label: "Routes on new code", value: "1 of 6 (/orders)" },
          explanation: "Only /orders routes to the new service; every other route still reaches the monolith, which keeps working unchanged."
        },
        {
          id: "rollback",
          label: "Billing errors at 10% traffic",
          nodeStates: { clients: "healthy", facade: "healthy", legacy: "healthy", orders: "healthy", billing: "failed" },
          summaryMetric: { label: "Rollback", value: "one routing change, under a minute" },
          explanation: "The billing slice misbehaves during its 10% ramp, so the facade sends billing back to legacy while orders stays migrated."
        }
      ]
    }
  },
  {
    slug: "webhook-hmac-replay-protection",
    term: "Webhook HMAC signatures & replay protection",
    aka: ["webhook signature verification", "HMAC-SHA256 signing", "signed webhook payloads", "webhook timestamp tolerance"],
    domain: "backend-apis-architecture",
    short: "Verify an HMAC over a timestamp plus the raw body in constant time, and reject stale or replayed deliveries.",
    definition: "A webhook sender computes an HMAC, typically HMAC-SHA256, over a timestamp and the exact raw request body using a per-endpoint secret, and sends the timestamp and signature in headers. The receiver recomputes the HMAC over the raw bytes before any JSON parsing, compares it with a constant-time function, and rejects the request if the timestamp falls outside a short tolerance window. Signing the timestamp stops an attacker who captured one valid delivery from replaying it later, and recording processed event ids catches replays inside the window as well as the sender's own retries. Secret rotation needs an overlap period in which both the old and new secrets verify.",
    voiceLineage: {
      primaryVoice: "Brandur Leach · Webhook Security",
      voiceId: "leach-brooker",
      traditionNote: "Fits the API-provider practice of making the secure path the easy path, so integrators can verify authenticity and freshness in a few lines instead of trusting the network."
    },
    typicalValues: [
      "Timestamp tolerance of about 5 minutes.",
      "HMAC-SHA256 with a per-endpoint secret of at least 32 random bytes.",
      "Processed event ids retained for at least the sender's retry horizon, often several days."
    ],
    implementationNotes: [
      "Verify against the raw request bytes; configure the framework so JSON middleware does not consume or re-serialize the body first.",
      "Compare signatures with a constant-time function such as hmac.compare_digest or crypto.timingSafeEqual.",
      "Return a 2xx quickly after verification and enqueue the processing, since senders retry on timeouts.",
      "Accept multiple active secrets during rotation and log which one verified each request."
    ],
    antiPatterns: [
      "Verifying the signature over re-serialized JSON, which passes or fails depending on key order and whitespace.",
      "Comparing signatures with ==, leaking timing information about the expected value.",
      "Accepting signed payloads without a timestamp check, so captured requests can be replayed indefinitely.",
      "Disabling verification in production because it failed once in staging."
    ],
    triggerPhrases: [
      "verify incoming webhook signature",
      "webhook signature mismatch",
      "secure our webhook endpoint",
      "prevent webhook replay attacks",
      "hmac verification fails",
      "sign outgoing webhooks"
    ],
    companionTerms: ["api-idempotency-keys", "api-versioning-backward-compatibility"],
    relatedTerms: ["webhook-deduplication-window", "event-idempotency-uuid-dedup", "exactly-once-semantics", "transactional-outbox-relay"],
    promptRule: "Verify webhooks with a constant-time HMAC check over timestamp plus raw body, enforce a timestamp tolerance, and dedupe on event id.",
    promptAvoid: "verifying parsed or re-serialized JSON, == comparisons and signatures without timestamps.",
    demoConfig: {
      archetype: "schema-contract-validator",
      caption: "One signed delivery contract, five receiver behaviors. Only the raw-body, timestamped, constant-time path accepts genuine events and rejects forged or replayed ones.",
      baselineSchema: [
        { field: "Webhook-Timestamp", type: "unix seconds", required: true, constraint: "within 300 s of receiver time" },
        { field: "Webhook-Signature", type: "hex HMAC-SHA256", required: true, constraint: "HMAC(secret, timestamp + '.' + raw_body)" },
        { field: "Webhook-Id", type: "string", required: true, constraint: "unique per event; dedupe key" },
        { field: "raw body", type: "bytes", required: true, constraint: "verified before JSON parsing" }
      ],
      mutations: [
        {
          id: "correct",
          label: "Raw body, timestamp check, constant-time compare",
          diffSummary: "Verification follows the contract exactly",
          severity: "compatible",
          failingChecks: [],
          downstreamImpact: "Genuine deliveries pass; forged, stale and duplicate deliveries are rejected."
        },
        {
          id: "reserialized",
          label: "Verify after JSON parse and re-stringify",
          diffSummary: "~ HMAC input is re-serialized JSON, not raw bytes",
          severity: "breaking",
          failingChecks: ["signature mismatch on key order or whitespace"],
          downstreamImpact: "Genuine events fail intermittently, and teams often disable verification to make the errors stop."
        },
        {
          id: "no-timestamp",
          label: "Signature checked, timestamp ignored",
          diffSummary: "- tolerance check on Webhook-Timestamp",
          severity: "breaking",
          failingChecks: ["captured delivery replayed hours later is accepted"],
          downstreamImpact: "Anyone who logs one valid request can resend it to trigger the same credit or fulfilment again."
        },
        {
          id: "naive-compare",
          label: "Signature compared with ==",
          diffSummary: "~ early-exit string comparison",
          severity: "warning",
          failingChecks: ["timing side channel on signature bytes"],
          downstreamImpact: "Remote timing attacks are hard but possible; a constant-time compare removes the risk at no cost."
        },
        {
          id: "rotation",
          label: "Accept current and previous secret during rotation",
          diffSummary: "+ second active secret for a bounded overlap",
          severity: "compatible",
          failingChecks: [],
          downstreamImpact: "Deliveries signed before and after the rotation both verify, so rotating secrets drops no events."
        }
      ]
    }
  },
  {
    slug: "optimistic-vs-pessimistic-locking",
    term: "Optimistic vs. pessimistic locking",
    aka: ["optimistic concurrency control", "SELECT FOR UPDATE", "version column check", "lost update", "row-level locking"],
    domain: "backend-apis-architecture",
    short: "Prevent lost updates either by checking a version at write time or by locking the row before reading it.",
    definition: "A lost update happens when two transactions read the same row, compute new values in application code and both write, so the second silently overwrites the first. Optimistic concurrency control adds a version column and makes the write conditional, such as UPDATE items SET stock = 4, version = 8 WHERE id = 1 AND version = 7, then retries or reports a conflict when zero rows match. Pessimistic locking takes the row lock up front with SELECT FOR UPDATE, so competitors wait instead of retrying. Optimistic control wins when conflicts are rare or span user think time, while pessimistic locking wins on hot rows where retries would thrash, provided transactions stay short and lock rows in a consistent order to avoid deadlocks.",
    voiceLineage: {
      primaryVoice: "Brandur Leach · Postgres Concurrency",
      voiceId: "leach-brooker",
      traditionNote: "Reflects the Postgres practitioner's preference for letting the database enforce correctness under concurrency instead of trusting code that reads, decides and writes in separate steps."
    },
    typicalValues: [
      "Optimistic control suits conflict rates under a few percent; above that, retries waste work.",
      "Pessimistic row locks held for milliseconds, with lock_timeout set so waiters fail fast.",
      "FOR UPDATE SKIP LOCKED for job queues, so workers claim different rows without blocking each other."
    ],
    implementationNotes: [
      "Prefer one atomic statement when possible: UPDATE items SET stock = stock - 1 WHERE id = $1 AND stock > 0.",
      "Expose the version to HTTP clients as an ETag and require If-Match on updates.",
      "Acquire multiple row locks in a consistent order, for example by primary key, to avoid deadlocks.",
      "Never hold a FOR UPDATE lock across a network call or a user interaction."
    ],
    antiPatterns: [
      "Read, modify in application code and write back with no version check or lock.",
      "SELECT FOR UPDATE inside a transaction that also calls a payment API.",
      "Optimistic retries on a hot counter row, where most attempts conflict and retry storms follow.",
      "Assuming the default READ COMMITTED isolation level prevents lost updates."
    ],
    triggerPhrases: [
      "two users edited at once and one change was lost",
      "inventory went negative",
      "race condition when updating a row",
      "should I use select for update",
      "concurrent updates overwrite each other",
      "deadlock detected"
    ],
    companionTerms: ["api-idempotency-keys", "http-db-connection-pooling"],
    relatedTerms: ["upsert-merge-semantics", "read-after-write-consistency", "optimistic-ui-updates", "transactional-outbox-relay"],
    promptRule: "Prevent lost updates with atomic conditional UPDATEs, version-checked writes or short SELECT FOR UPDATE locks, never an unguarded read-modify-write.",
    promptAvoid: "unguarded read-modify-write cycles and row locks held across network calls.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "Two checkouts buy the same shirt at the same moment, starting from stock 5. Read-modify-write loses one sale; a version check or a row lock keeps stock correct at 3.",
      leftTable: {
        name: "items (before both checkouts)",
        columns: ["id", "sku", "stock", "version"],
        rows: [[1, "TEE-M", 5, 7]]
      },
      modes: [
        {
          id: "naive",
          label: "Read-modify-write, no guard",
          sqlSnippet: "-- A and B both read stock = 5\nUPDATE items SET stock = 4 WHERE id = 1; -- A\nUPDATE items SET stock = 4 WHERE id = 1; -- B",
          outputColumns: ["id", "stock", "units sold"],
          outputRows: [[1, 4, 2]],
          status: "error",
          metricReadout: { label: "Stock drift", value: "1 unit oversold" },
          highlightRows: [0]
        },
        {
          id: "optimistic",
          label: "Optimistic: version check",
          sqlSnippet: "UPDATE items SET stock = 4, version = 8\nWHERE id = 1 AND version = 7; -- A: 1 row\n-- B: same statement matches 0 rows, re-reads, retries\nUPDATE items SET stock = 3, version = 9\nWHERE id = 1 AND version = 8; -- B: 1 row",
          outputColumns: ["id", "stock", "units sold"],
          outputRows: [[1, 3, 2]],
          status: "ok",
          metricReadout: { label: "Stock drift", value: "0 (B retried once)" }
        },
        {
          id: "pessimistic",
          label: "Pessimistic: SELECT FOR UPDATE",
          sqlSnippet: "BEGIN;\nSELECT stock FROM items WHERE id = 1 FOR UPDATE;\n-- B blocks here until A commits\nUPDATE items SET stock = stock - 1 WHERE id = 1;\nCOMMIT;",
          outputColumns: ["id", "stock", "units sold"],
          outputRows: [[1, 3, 2]],
          status: "ok",
          metricReadout: { label: "Stock drift", value: "0 (B waited 4 ms)" }
        }
      ]
    }
  },
  {
    slug: "load-shedding-admission-control",
    term: "Load shedding & admission control",
    aka: ["load shedding", "admission control", "concurrency limiting", "goodput protection", "fail fast under overload"],
    domain: "backend-apis-architecture",
    short: "Reject excess work early and cheaply so the requests you accept still finish within their deadline.",
    definition: "When offered load exceeds capacity, queues grow, latency climbs past client timeouts and the server spends its capacity on requests whose callers have already given up, so goodput collapses even though the system is busy. Admission control caps the work in flight, by concurrency limit, queue length or estimated queue time, and rejects the excess immediately with a cheap 503 or 429. Effective shedding happens before expensive work starts, drops requests whose deadline has already passed, and protects critical traffic such as checkout ahead of background or retry traffic. Adaptive limiters adjust the concurrency limit from observed latency, in the spirit of TCP congestion control.",
    voiceLineage: {
      primaryVoice: "Marc Brooker · Overload Control",
      voiceId: "leach-brooker",
      traditionNote: "Comes from the overload-engineering view that a system's behavior past saturation is a design choice, and that serving fewer requests well beats serving all of them too late."
    },
    typicalValues: [
      "Steady-state utilization around 60–75% so bursts do not cross the latency knee.",
      "Queues bounded by time, for example rejecting when estimated wait exceeds 100–500 ms.",
      "A rejection should cost a tiny fraction (well under 1%) of the work of a served request."
    ],
    implementationNotes: [
      "Limit concurrency at the entry point (server, sidecar or gateway) and return 503 with Retry-After when full.",
      "Propagate deadlines in request headers and drop work whose remaining budget is already spent.",
      "Tag traffic by priority and shed background, batch and retry traffic before user-facing requests.",
      "Under overload, prefer LIFO or adaptive queueing so fresh requests are served instead of stale ones."
    ],
    antiPatterns: [
      "Unbounded request queues that turn a spike into minutes of timeouts.",
      "Shedding only after authentication, database reads and rendering are already done.",
      "Treating every request as equal, so checkouts are dropped alongside crawler traffic.",
      "Relying on autoscaling as the only overload plan, ignoring the minutes new capacity takes to arrive."
    ],
    triggerPhrases: [
      "service falls over during traffic spikes",
      "latency explodes near capacity",
      "everything times out at peak",
      "protect the api from overload",
      "requests pile up in the queue",
      "return 503 when overloaded"
    ],
    companionTerms: ["token-bucket-rate-limiting", "exponential-backoff-jitter"],
    relatedTerms: ["backpressure", "cascade-failure-bulkhead", "graceful-shutdown-connection-draining", "http-db-connection-pooling"],
    promptRule: "Cap in-flight work, reject excess early with 503 or 429, honor request deadlines and shed low-priority traffic first.",
    promptAvoid: "unbounded queues and shedding after expensive work is already done.",
    demoConfig: {
      archetype: "curve-slider-sim",
      caption: "Push admitted load toward capacity: mean latency reaches 10× service time at 90% utilization. Admission control caps admitted load where latency meets the SLO and rejects the rest fast.",
      xLabel: "Admitted load (req/s)",
      yLabel: "Mean latency (ms)",
      xRange: [0, 1000],
      yRange: [0, 1000],
      formulaId: "queue-saturation",
      sliders: [
        { id: "capacity", label: "Service capacity", min: 100, max: 1000, step: 50, defaultValue: 500, unit: "req/s" },
        { id: "serviceMs", label: "Service time", min: 5, max: 100, step: 5, defaultValue: 20, unit: "ms" },
        { id: "inputRate", label: "Admitted load", min: 0, max: 1000, step: 10, defaultValue: 300, unit: "req/s" },
        { id: "sloMs", label: "Latency SLO", min: 50, max: 1000, step: 50, defaultValue: 200, unit: "ms" }
      ],
      presets: [
        { label: "Normal day (60% utilized)", values: { capacity: 500, serviceMs: 20, inputRate: 300, sloMs: 200 } },
        { label: "Spike admitted, no shedding (96%)", values: { capacity: 500, serviceMs: 20, inputRate: 480, sloMs: 200 } },
        { label: "Shed down to the SLO limit (90%)", values: { capacity: 500, serviceMs: 20, inputRate: 450, sloMs: 200 } },
        { label: "Overload with an unbounded queue", values: { capacity: 500, serviceMs: 20, inputRate: 650, sloMs: 200 } }
      ],
      readouts: [
        { id: "utilization", label: "Utilization", unit: "%" },
        { id: "latencyAtRate", label: "Mean latency at admitted load", unit: "ms" },
        { id: "maxRateAtSlo", label: "Max admitted load within SLO", unit: "req/s" },
        { id: "backlogGrowth", label: "Backlog growth", unit: "req/s" }
      ]
    }
  },
  {
    slug: "api-versioning-backward-compatibility",
    term: "API versioning",
    aka: ["backward-compatible API changes", "date-based API versions", "additive API evolution", "API version pinning"],
    domain: "backend-apis-architecture",
    short: "Evolve APIs additively and pin each client to a version, so breaking changes never reach existing integrations.",
    definition: "API versioning lets a provider change behavior without breaking integrations written against the old contract. Additive changes such as new optional request parameters, new response fields and new endpoints are safe to ship to everyone, while removing or renaming fields, changing types, tightening validation and changing defaults are breaking and must sit behind a new version. A common design pins each account to the version current at signup, accepts a per-request override header, and runs a chain of small version transforms that rewrite responses from the latest internal shape to the pinned one. Clients must tolerate unknown fields and unknown enum values, or even additive changes will break them.",
    voiceLineage: {
      primaryVoice: "Brandur Leach · API Design",
      voiceId: "leach-brooker",
      traditionNote: "Reflects the API-provider stance that a published contract is a promise to every integration in the wild, so evolution should be additive by default and breakage strictly opt-in."
    },
    typicalValues: [
      "Breaking changes only behind a new version; deprecated versions supported for 12 months or more.",
      "Date-based versions (for example 2024-06-01) or major path versions (/v1, /v2), not both.",
      "Contract tests for every supported version on every deploy."
    ],
    implementationNotes: [
      "Keep one current internal implementation and translate to older versions at the edge with versioned transforms.",
      "Treat new enum values as potentially breaking and document that clients must handle unknown values.",
      "Record each request's API version in logs and metrics so you know who still depends on old behavior.",
      "Announce deprecations with Deprecation and Sunset headers plus direct outreach to remaining callers."
    ],
    antiPatterns: [
      "Renaming a field in place because the new name reads better, breaking every client that parsed the old one.",
      "Forking the codebase per major version, so every bug fix must be applied several times.",
      "Tightening validation on an existing parameter without a version gate.",
      "Strict client deserializers that crash on any unknown field."
    ],
    triggerPhrases: [
      "we need to change the api response",
      "renamed a field and clients broke",
      "how should we version our api",
      "v2 api migration",
      "is this api change breaking",
      "deprecate an api endpoint"
    ],
    companionTerms: ["zero-downtime-schema-migration", "webhook-hmac-replay-protection"],
    relatedTerms: ["breaking-vs-non-breaking-change", "schema-evolution-compatibility", "semantic-versioning-datasets", "rest-graphql-rpc-tradeoffs"],
    promptRule: "Ship only additive changes to a published API version, gate breaking changes behind a new pinned version, and translate old versions at the edge.",
    promptAvoid: "in-place renames, removals or validation changes on a published API version.",
    demoConfig: {
      archetype: "schema-contract-validator",
      caption: "The order resource as published to existing integrations. Additive changes ship to everyone; anything else needs a new pinned version.",
      baselineSchema: [
        { field: "id", type: "string", required: true, constraint: "ord_ prefix" },
        { field: "amount", type: "integer", required: true, constraint: "minor units (cents)" },
        { field: "currency", type: "string", required: true, constraint: "ISO 4217 code" },
        { field: "status", type: "enum", required: true, constraint: "pending | paid | refunded" },
        { field: "customer_id", type: "string", required: false }
      ],
      mutations: [
        {
          id: "add-field",
          label: "Add optional field shipping_eta",
          diffSummary: "+ shipping_eta (string, optional)",
          severity: "compatible",
          failingChecks: [],
          downstreamImpact: "Existing clients ignore the new field; new clients opt in when they are ready."
        },
        {
          id: "new-enum",
          label: "Add status value disputed",
          diffSummary: "~ status enum gains disputed",
          severity: "warning",
          failingChecks: ["exhaustive switch statements in client code"],
          downstreamImpact: "Clients that handle unknown values keep working; strict switches throw on the first disputed order."
        },
        {
          id: "rename",
          label: "Rename amount to total",
          diffSummary: "- amount; + total",
          severity: "breaking",
          failingChecks: ["required field amount missing"],
          downstreamImpact: "Every integration reading amount breaks on deploy; ship it in a new version with a transform for older pins."
        },
        {
          id: "type-change",
          label: "amount becomes a decimal string",
          diffSummary: "~ amount: integer cents to string dollars (19.99)",
          severity: "breaking",
          failingChecks: ["type integer to string", "unit changes from cents to dollars"],
          downstreamImpact: "Clients that coerce the string into a number of cents silently undercharge by 100×."
        },
        {
          id: "required-param",
          label: "customer_id becomes required on create",
          diffSummary: "~ customer_id: optional to required",
          severity: "breaking",
          failingChecks: ["existing create calls rejected with 400"],
          downstreamImpact: "Integrations that never sent customer_id start failing; gate the requirement to new versions."
        }
      ]
    }
  },
  {
    slug: "graceful-shutdown-connection-draining",
    term: "Graceful shutdown & connection draining",
    aka: ["graceful shutdown", "connection draining", "SIGTERM handling", "preStop hook", "zero-downtime deploys", "ALB deregistration delay", "EndpointSlice propagation race"],
    domain: "backend-apis-architecture",
    short: "Keep serving until routing stops, then finish in-flight requests and jobs, close connections and exit.",
    definition: "During a deploy or scale-down, the orchestrator terminates a pod while load balancers and service discovery deregister it in parallel, so new requests can keep arriving for 5–20 seconds. A graceful shutdown fails readiness and keeps serving through a preStop delay, then on SIGTERM stops accepting connections, finishes in-flight work within a deadline, closes database pools and exits before the grace period ends in SIGKILL. Background workers must stop claiming new jobs and either finish the current one or release it so it is retried elsewhere. Skipping a step shows up as 502s, reset connections or half-processed jobs on every deploy.",
    voiceLineage: {
      primaryVoice: "Brandur Leach · Graceful Restarts",
      voiceId: "leach-brooker",
      traditionNote: "Fits the operational view that deploys happen many times a day, so every process must treat termination as a routine, orderly event rather than a crash."
    },
    typicalValues: ["preStop delay of 10–15 s, to cover EndpointSlice, kube-proxy, Envoy and ALB deregistration.", "terminationGracePeriodSeconds: preStop delay + longest request + about 10 s buffer, commonly 45–60 s. The Kubernetes default is 30 s.", "An in-flight drain deadline that ends before the grace period does, with a hard exit after it."],
    implementationNotes: ["Fail readiness first and keep serving through a preStop sleep, then call the server's graceful close on SIGTERM.", "Make sure the app itself receives SIGTERM as PID 1: use the exec form of Dockerfile CMD, not a shell wrapper.", "During drain, send Connection: close or HTTP/2 GOAWAY, close idle keep-alive connections, and tell WebSocket, gRPC and streaming clients to reconnect.", "For queue workers, stop polling, finish or release the current job, and commit offsets only for finished work before exit.", "Test with steady load (for example 100 req/s) across a rolling deploy and require zero 502s, 503s and connection resets."],
    antiPatterns: ["Closing the listener the moment SIGTERM arrives with no preStop delay, so requests still being routed to the pod are refused.", "Exiting immediately on SIGTERM, cutting off in-flight requests mid-response.", "A shell entrypoint (`CMD node server.js`) that swallows SIGTERM, so the app is SIGKILLed when the grace period ends.", "A grace period shorter than preStop plus the longest request or job, such as 30 s with a 20 s preStop and 25 s requests.", "Forgetting long-lived WebSocket or gRPC streams, which stay pinned to the draining pod until it is killed."],
    triggerPhrases: ["502 errors during every deploy", "requests fail when pods restart", "handle sigterm in node", "jobs lost during a deploy", "rolling deploy drops connections", "pid 1 swallows sigterm in docker", "traffic still sent to terminating pod", "prestop hook sleep kubernetes"],
    companionTerms: ["http-db-connection-pooling", "load-shedding-admission-control"],
    relatedTerms: ["zero-downtime-schema-migration", "checkpoint-restartability", "dead-letter-queue", "api-idempotency-keys"],
    promptRule: "Fail readiness, keep serving through a 10–15 s preStop delay, then on SIGTERM finish in-flight requests and jobs, close pools and exit. Set the grace period above preStop plus the longest request or job.",
    promptAvoid: "closing the listener on SIGTERM without a preStop delay, or shell-wrapped entrypoints.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "Tracing pod shutdown during a rolling deploy at 1,000 req/s. Because EndpointSlice updates lag SIGTERM, skipping the PreStop sleep drops requests even if your app handles SIGTERM.",
      nodes: [
        { id: "ctrl", label: "K8s initiates termination", layer: "Control" },
        { id: "ep", label: "EndpointSlice & LB deregister (5–10 s)", layer: "Network" },
        { id: "prestop", label: "PreStop sleep (15 s)", layer: "Lifecycle" },
        { id: "drain", label: "SIGTERM: GOAWAY & drain in-flight", layer: "App" },
        { id: "exit", label: "Clean exit (0 dropped)", layer: "Result" }
      ],
      edges: [
        { from: "ctrl", to: "ep" },
        { from: "ctrl", to: "prestop" },
        { from: "ep", to: "drain" },
        { from: "prestop", to: "drain" },
        { from: "drain", to: "exit" }
      ],
      scenarios: [
        {
          id: "no-prestop",
          label: "SIGTERM closes listener immediately (no PreStop)",
          nodeStates: { ctrl: "healthy", ep: "degraded", prestop: "skipped", drain: "failed", exit: "failed" },
          summaryMetric: { label: "Dropped requests per pod rollout", value: "340 HTTP 502 errors (7 s propagation race)" },
          explanation: "The server closed its socket immediately on SIGTERM while kube-proxy and ALB were still routing new requests for 7 seconds."
        },
        {
          id: "shell-pid1",
          label: "Shell PID 1 swallows SIGTERM, then SIGKILL at 30 s",
          nodeStates: { ctrl: "healthy", ep: "healthy", prestop: "skipped", drain: "failed", exit: "failed" },
          summaryMetric: { label: "Dropped requests per pod rollout", value: "48 abruptly reset mid-request on SIGKILL" },
          explanation: "Because /bin/sh did not forward SIGTERM, the app never drained or sent GOAWAY and was hard-killed at the grace deadline."
        },
        {
          id: "full-drain",
          label: "15 s PreStop + PID 1 SIGTERM drain + 60 s grace",
          nodeStates: { ctrl: "healthy", ep: "healthy", prestop: "healthy", drain: "healthy", exit: "healthy" },
          summaryMetric: { label: "Dropped requests per pod rollout", value: "0 errors across 100% of rolling deploys" },
          explanation: "Pod serves late packets during the 15 s PreStop window until LB deregistration finishes, then drains all in-flight calls and exits cleanly."
        }
      ]
    }
  },
  {
    slug: "rest-graphql-rpc-tradeoffs",
    term: "REST vs. GraphQL vs. RPC tradeoffs",
    aka: ["REST vs GraphQL", "gRPC vs REST", "API style selection", "resource-oriented API", "backend for frontend"],
    domain: "backend-apis-architecture",
    short: "Pick an API style by its consumer: cacheable resources, client-shaped queries or typed internal procedures.",
    definition: "REST models resources addressed by URLs and manipulated with standard HTTP methods, which brings HTTP caching, simple tooling and a natural fit for public APIs. GraphQL exposes a typed schema that clients query for exactly the fields they need in one round trip, which suits many varied front-end views but moves caching, per-field authorization and query cost control onto the server. RPC styles such as gRPC expose typed procedures over a binary protocol with generated clients and streaming, which suits internal service-to-service calls where both ends are owned by the same organization. The choice follows the consumer: public integrations favor REST, product front ends with many views favor GraphQL or a backend-for-frontend, and internal high-throughput calls favor RPC.",
    voiceLineage: {
      primaryVoice: "Martin Fowler · API Styles",
      voiceId: "ousterhout-fowler",
      traditionNote: "Reflects the architecture practice of choosing integration styles by consumer and rate of change rather than by fashion, accepting that one system may expose several."
    },
    typicalValues: [
      "Public APIs: REST with JSON, an OpenAPI description and HTTP caching semantics.",
      "GraphQL: query depth and cost limits, plus persisted queries for first-party clients.",
      "Internal RPC: protobuf contracts, a deadline on every call and backward-compatible field numbering."
    ],
    implementationNotes: [
      "Start with REST for anything external; add GraphQL or a BFF only when front ends need many differently shaped views.",
      "In GraphQL, batch resolvers with DataLoader and authorize at the field or type level, not only at the endpoint.",
      "Never renumber or reuse protobuf field numbers; mark removed ones as reserved.",
      "Keep one domain model behind every style so REST, GraphQL and RPC surfaces do not drift apart."
    ],
    antiPatterns: [
      "Exposing GraphQL publicly without depth, complexity or rate limits.",
      "Using gRPC for browser-facing APIs without a gateway, then fighting proxy and tooling gaps.",
      "RPC-style verbs in REST URLs, such as POST /getUser, losing HTTP caching and method semantics.",
      "Choosing GraphQL to avoid designing an API, then mirroring the database schema one-to-one."
    ],
    triggerPhrases: [
      "should we use graphql or rest",
      "grpc vs rest for microservices",
      "design the api for our mobile app",
      "frontend needs too many requests per screen",
      "pick an api style",
      "public api design"
    ],
    companionTerms: ["n-plus-one-query-problem", "api-versioning-backward-compatibility"],
    relatedTerms: ["keyset-cursor-pagination", "deep-modules-information-hiding", "client-cache-stale-while-revalidate"],
    promptRule: "Choose the API style per consumer: REST for public integrations, GraphQL or a BFF for many front-end views, typed RPC for internal service calls.",
    promptAvoid: "one style everywhere by default, or GraphQL without cost limits and resolver batching.",
    demoConfig: {
      archetype: "architecture-tradeoff-dial",
      caption: "Four API styles scored on caching, client flexibility, typing, ecosystem fit and operational simplicity. Pick a consumer to see which style fits.",
      axes: ["HTTP caching", "Client flexibility", "Contract typing & codegen", "Public ecosystem fit", "Operational simplicity"],
      options: [
        { id: "rest", label: "REST + JSON", scores: [90, 40, 55, 95, 85], bestFor: "Public and partner APIs, CRUD resources and cacheable reads.", avoidWhen: "One screen needs data from many resources in a single round trip." },
        { id: "graphql", label: "GraphQL", scores: [30, 95, 80, 55, 45], bestFor: "First-party apps with many views over a shared graph of data.", avoidWhen: "Simple, cacheable public reads, or a team without capacity for cost limits and resolver batching." },
        { id: "grpc", label: "gRPC", scores: [15, 30, 95, 35, 70], bestFor: "Internal service-to-service calls needing low latency, streaming and generated clients.", avoidWhen: "Browsers and third parties are the main consumers." },
        { id: "bff", label: "Backend-for-frontend", scores: [70, 75, 65, 30, 60], bestFor: "A web or mobile front end that needs view-shaped endpoints owned by its team.", avoidWhen: "Many unrelated consumers, where one BFF per client multiplies code." }
      ],
      presets: [
        { id: "public", label: "Public developer API", recommendedOptionId: "rest", rationale: "Third parties expect HTTP semantics, caching and tooling that work everywhere." },
        { id: "mobile", label: "Mobile app with many varied screens", recommendedOptionId: "graphql", rationale: "Each screen fetches exactly its fields in one round trip over a shared schema." },
        { id: "internal", label: "Internal payments-to-ledger calls", recommendedOptionId: "grpc", rationale: "Both ends are owned internally and need typed contracts, deadlines and low overhead." }
      ]
    }
  },
  {
    slug: "cqrs-read-write-separation",
    term: "CQRS: command-query responsibility segregation",
    aka: ["CQRS", "read model projection", "separate read and write models", "materialized read side"],
    domain: "backend-apis-architecture",
    short: "Separate write and read models, feeding read projections from write events; worth it only where they truly diverge.",
    definition: "CQRS splits an application's model in two: commands go through a write model that enforces invariants, and queries read from one or more read models shaped for specific screens or reports. The read models are usually projections updated asynchronously from events or change data capture, so they can use different schemas or stores and scale independently. That asynchrony makes reads eventually consistent with writes, so a user may not see their own change immediately unless the UI or API compensates. It adds real complexity and fits only the parts of a system where read and write needs genuinely diverge, not as a default architecture.",
    voiceLineage: {
      primaryVoice: "Martin Fowler · Architecture Patterns",
      voiceId: "ousterhout-fowler",
      traditionNote: "Follows the architecture tradition that treats CQRS as a targeted tool for specific bounded contexts and warns that applying it system-wide usually adds more complexity than it removes."
    },
    typicalValues: [
      "Projection lag from milliseconds to a few seconds; alert when it exceeds the product's tolerance.",
      "Applied to one bounded context with divergent read and write loads, not the whole system.",
      "Every projection rebuildable from the event log or the source tables."
    ],
    implementationNotes: [
      "Publish write-side changes through a transactional outbox or CDC so projections never miss an event.",
      "Make projection handlers idempotent and store the last processed position per projection.",
      "Handle read-your-writes explicitly: return the new state from the command, or read from the write model briefly after a write.",
      "Version projection schemas and build a new projection side by side before switching reads to it."
    ],
    antiPatterns: [
      "Adopting CQRS for simple CRUD screens, doubling the code paths for no benefit.",
      "Updating read models with dual writes in the request instead of from committed events.",
      "Projections that cannot be rebuilt, so a projector bug corrupts reads permanently.",
      "Ignoring projection lag, so users submit a form and immediately see stale data."
    ],
    triggerPhrases: [
      "separate read and write models",
      "reporting queries slow down writes",
      "should we use cqrs",
      "read model is out of date after an update",
      "event sourcing and cqrs",
      "dashboards hammer the primary database"
    ],
    companionTerms: ["transactional-outbox-relay", "hexagonal-ports-and-adapters"],
    relatedTerms: ["read-after-write-consistency", "materialized-view-refresh-strategy", "change-data-capture", "oltp-vs-olap", "kappa-vs-lambda-architecture"],
    promptRule: "Apply CQRS only to contexts where read and write needs diverge, feed projections from committed events, and handle projection lag explicitly.",
    promptAvoid: "system-wide CQRS by default, or read models updated by dual writes.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "Orders with a write model and a dashboard read model. CQRS takes report load off the primary, at the price of projection lag the product has to handle.",
      nodes: [
        { id: "cmd", label: "PlaceOrder command", layer: "API" },
        { id: "write", label: "orders write model", layer: "Postgres" },
        { id: "events", label: "outbox / CDC stream", layer: "Log", defaultLatencyMs: 300 },
        { id: "proj", label: "dashboard projector", layer: "Worker" },
        { id: "read", label: "dashboard read model", layer: "Read store" },
        { id: "query", label: "dashboard query", layer: "API" }
      ],
      edges: [
        { from: "cmd", to: "write" },
        { from: "write", to: "events" },
        { from: "events", to: "proj" },
        { from: "proj", to: "read" },
        { from: "read", to: "query" }
      ],
      scenarios: [
        {
          id: "single-model",
          label: "One model for writes and reports",
          nodeStates: { cmd: "degraded", write: "degraded", events: "skipped", proj: "skipped", read: "skipped", query: "degraded" },
          summaryMetric: { label: "Write p99 during month-end reports", value: "1.8 s" },
          explanation: "Heavy report queries scan the same tables the checkout path writes to, so both slow down at month-end."
        },
        {
          id: "cqrs",
          label: "CQRS with an event-fed projection",
          nodeStates: { cmd: "healthy", write: "healthy", events: "healthy", proj: "healthy", read: "healthy", query: "healthy" },
          summaryMetric: { label: "Write p99 during month-end reports", value: "45 ms (projection lag 0.4 s)" },
          explanation: "Reports read a store shaped for them; the write path only commits orders and outbox rows."
        },
        {
          id: "projector-bug",
          label: "Projector bug, rebuild from the log",
          nodeStates: { cmd: "healthy", write: "healthy", events: "healthy", proj: "replaying", read: "degraded", query: "degraded" },
          summaryMetric: { label: "Recovery", value: "projection rebuilt from the log in 12 min" },
          explanation: "A bad deploy wrote wrong totals; because the projection is derived, it is dropped and replayed from the event log while writes continue unaffected."
        }
      ]
    }
  },
  {
    slug: "hexagonal-ports-and-adapters",
    term: "Hexagonal architecture: ports & adapters",
    aka: ["hexagonal architecture", "ports and adapters", "clean architecture boundaries", "dependency inversion at the edges"],
    domain: "backend-apis-architecture",
    short: "Keep domain logic free of frameworks and I/O; it reaches the outside only through ports that adapters implement.",
    definition: "Hexagonal architecture puts the application's domain logic at the center and lets it interact with the outside world only through ports, which are interfaces the core defines in its own terms, such as an OrderRepository or a ChargeCustomer port. Adapters implement those ports for specific technologies (Postgres, an HTTP payment API, a message broker) or drive the core from HTTP handlers, CLIs and queue consumers, with source dependencies always pointing inward. The payoff is that domain rules can be tested without a database or network and infrastructure can be swapped without editing business logic. The cost is indirection, so ports belong at real volatility boundaries, not around every class.",
    voiceLineage: {
      primaryVoice: "Martin Fowler · Application Architecture",
      voiceId: "ousterhout-fowler",
      traditionNote: "Draws on the architecture tradition of isolating business rules from delivery mechanisms and infrastructure, so each can change and be tested independently."
    },
    typicalValues: [
      "Ports at real volatility boundaries: persistence, payments, messaging, external APIs and clocks.",
      "Domain unit tests that run in milliseconds with in-memory adapters and no network.",
      "Zero web, ORM or vendor SDK imports inside the domain package, enforced by a lint rule."
    ],
    implementationNotes: [
      "Name ports in domain language (ChargeCustomer rather than a vendor client name) and define them in the core package.",
      "Enforce the dependency direction with an import-boundary lint or an architecture test.",
      "Keep transactions and retries in the application layer or adapters, not in domain entities.",
      "Provide in-memory adapters for tests, and run one contract test suite against both the fake and the real adapter."
    ],
    antiPatterns: [
      "ORM entities used as domain objects, so business rules depend on lazy loading and database sessions.",
      "Ports wrapped around every class, including stable libraries, adding indirection with no volatility to isolate.",
      "HTTP request objects passed straight into domain services.",
      "Fake adapters that drift from the real ones because no shared contract test runs against both."
    ],
    triggerPhrases: [
      "business logic is tangled with database code",
      "make the domain testable without a database",
      "clean architecture for a backend service",
      "swap the payment provider",
      "framework code everywhere in the business logic",
      "ports and adapters structure"
    ],
    companionTerms: ["deep-modules-information-hiding", "cqrs-read-write-separation"],
    relatedTerms: ["strangler-fig-migration", "data-product-port-interface", "zero-downtime-schema-migration", "modular-monolith-vs-microservices"],
    promptRule: "Keep domain logic free of framework and I/O imports, define ports in domain terms, and implement them with adapters at real volatility boundaries.",
    promptAvoid: "ORM or HTTP types inside domain logic, and ports wrapped around every class.",
    demoConfig: {
      archetype: "tree-hierarchy-split",
      caption: "An order service in two shapes. In the layered version, domain code imports the ORM and the payment SDK; in the hexagonal version, those live in adapters behind ports.",
      modes: [
        {
          id: "layered",
          label: "Layered, infrastructure leaks inward",
          root: {
            label: "OrderService",
            value: "tests need Postgres and a payment sandbox",
            children: [
              {
                label: "PlaceOrder logic",
                value: "imports ORM session and payment SDK",
                badge: "coupled",
                children: [
                  { label: "ORM Order entity", value: "lazy loads inside business rules" },
                  { label: "payment SDK client", value: "called directly" }
                ]
              },
              { label: "HTTP controller", value: "passes the request object down", badge: "leak" }
            ]
          },
          reconciliationNote: "Changing the payment provider edits business logic, and every unit test needs a database and network access."
        },
        {
          id: "hexagonal",
          label: "Hexagonal, dependencies point inward",
          root: {
            label: "Order domain core",
            value: "tests run in memory",
            children: [
              {
                label: "Ports (defined by the core)",
                value: "2 interfaces",
                badge: "inward dependencies",
                children: [
                  { label: "OrderRepository", value: "port" },
                  { label: "ChargeCustomer", value: "port" }
                ]
              },
              {
                label: "Driven adapters",
                value: "implement the ports",
                badge: "swappable",
                children: [
                  { label: "PostgresOrderRepository", value: "adapter" },
                  { label: "payment API adapter", value: "adapter" }
                ]
              },
              { label: "Driving adapters", value: "HTTP handler, queue consumer", badge: "thin" }
            ]
          },
          reconciliationNote: "Swapping the payment provider means one new adapter, and domain tests run against in-memory fakes in milliseconds."
        }
      ]
    }
  },
  {
    slug: "saga-orchestration-vs-choreography",
    term: "Sagas: orchestration vs. choreography",
    aka: ["saga pattern", "compensating transactions", "orchestrated saga", "choreographed saga", "process manager"],
    domain: "backend-apis-architecture",
    short: "Split a cross-service transaction into local steps with compensations, run by an orchestrator or by events.",
    definition: "A saga replaces one distributed transaction with a sequence of local transactions, with compensating actions to undo earlier steps if the workflow fails before the pivot (the point of no return) commits. In choreography each service reacts to the previous service's event and emits its own, so no component owns the whole flow; in orchestration a single coordinator, often a durable workflow engine, tells each participant what to do and records progress. Sagas give up isolation: other requests can see intermediate states such as a reserved-but-unpaid order, so steps need pending statuses, semantic locks or commutative updates. Compensations must be idempotent and retryable, because a compensation that fails leaves the business in a state no single database can roll back.",
    voiceLineage: {
      primaryVoice: "Martin Fowler · Microservice Workflows",
      voiceId: "ousterhout-fowler",
      traditionNote: "Follows the microservices practice of keeping each service's data private and coordinating cross-service business processes explicitly instead of hiding them behind distributed locks."
    },
    typicalValues: [
      "Three to eight steps per saga; past that, an orchestrator is easier to reason about than a chain of events.",
      "Each step and compensation retried with backoff for minutes to hours before escalating to a human work queue.",
      "Saga state persisted per instance with a correlation id, current step and a status such as PENDING, COMPENSATING or DONE."
    ],
    implementationNotes: [
      "Identify the pivot, the point of no return. Put reversible reservations before it and retry all remaining steps to completion once it succeeds.",
      "Give every step and compensation an idempotency key derived from the saga id and step name so retries are safe.",
      "Model intermediate states explicitly (PENDING_PAYMENT) and make readers and other writers respect them as semantic locks.",
      "Move to an orchestrator once more than a few services take part or support needs to see where each instance is stuck."
    ],
    antiPatterns: [
      "Treating a compensation as a database rollback and assuming nobody observed the intermediate state.",
      "Choreography across many services with no single place that shows where a given order is stuck.",
      "Compensations that are not idempotent, so a retried refund pays the customer twice.",
      "Holding a distributed lock across services for the whole saga, which brings back the coupling sagas exist to remove."
    ],
    triggerPhrases: [
      "transaction across multiple microservices",
      "how do we roll back across services",
      "compensating transaction",
      "order stuck between payment and inventory",
      "saga orchestration or choreography",
      "distributed transaction without two phase commit"
    ],
    companionTerms: ["two-phase-commit-vs-outbox", "idempotent-consumer-inbox-pattern"],
    relatedTerms: ["transactional-outbox-relay", "api-idempotency-keys", "cqrs-read-write-separation", "outbox-pattern"],
    promptRule: "Model cross-service workflows as sagas with idempotent steps and compensations, explicit pending states, and an orchestrator once the flow spans more than a few services.",
    promptAvoid: "distributed locks or 2PC across services, and compensations that assume nobody saw the intermediate state.",
    demoConfig: {
      archetype: "architecture-tradeoff-dial",
      caption: "Four ways to coordinate a checkout that reserves stock, charges a card and books shipping across services. Pick a workflow shape to see which coordination style fits.",
      axes: ["Flow visibility", "Service decoupling", "Ease of adding steps", "Operational simplicity"],
      options: [
        { id: "choreography", label: "Choreography (services react to events)", scores: [30, 90, 40, 75], bestFor: "Two or three services in a stable, linear flow owned by one team.", avoidWhen: "The flow branches, changes often or needs a per-instance status view." },
        { id: "orchestrator", label: "Orchestrator service with saga table", scores: [85, 60, 80, 60], bestFor: "Checkout, onboarding or payout flows across several services where support must see each instance's step.", avoidWhen: "A trivial two-step reaction where a coordinator is pure overhead." },
        { id: "workflow-engine", label: "Durable workflow engine", scores: [95, 55, 90, 35], bestFor: "Long-running flows with timers, human approvals and retries measured in days.", avoidWhen: "The team cannot operate another stateful platform." },
        { id: "two-phase", label: "Distributed 2PC (XA)", scores: [70, 10, 30, 20], bestFor: "Two databases in one trust domain that both support XA and need strict atomicity.", avoidWhen: "Any step is another team's service or a vendor API, which cannot join a 2PC." }
      ],
      presets: [
        { id: "two-services", label: "Two services, linear flow", recommendedOptionId: "choreography", rationale: "One event and one reaction; services stay independent and there is nothing extra to run." },
        { id: "checkout", label: "Checkout across five services", recommendedOptionId: "orchestrator", rationale: "One place records each order's step and drives compensations, without adopting a new platform." },
        { id: "payouts", label: "Payouts with multi-day approvals", recommendedOptionId: "workflow-engine", rationale: "Durable timers and per-step history matter more than running one more system." }
      ]
    }
  },
  {
    slug: "two-phase-commit-vs-outbox",
    term: "Two-phase commit vs. transactional outbox",
    aka: ["2PC", "XA transactions", "atomic commitment", "distributed commit", "outbox instead of 2PC"],
    domain: "backend-apis-architecture",
    short: "2PC commits several resources atomically but blocks on its coordinator; an outbox commits locally and delivers later.",
    definition: "Two-phase commit asks every participant to prepare, durably promising it can commit, and then has a coordinator broadcast commit or abort, so all resources change atomically or none do. The price is blocking: a participant that has prepared cannot decide on its own, so if the coordinator crashes after prepare, locks stay held until it recovers, and every participant must speak the same XA-style protocol. The transactional outbox avoids distributed commit by writing the business change and the message in one local database transaction and delivering the message later, at least once. Most service architectures choose the outbox plus idempotent consumers, trading strict atomicity for availability and for independence from brokers and third-party APIs that cannot join a 2PC anyway.",
    voiceLineage: {
      primaryVoice: "Martin Kleppmann · Atomic Commitment",
      voiceId: "martin-kleppmann",
      traditionNote: "Draws on the distributed-data view that atomic commitment across nodes is a consensus problem with real availability costs, so most systems do better with local atomicity plus reliably derived messages."
    },
    typicalValues: [
      "2PC adds at least two extra network round trips and a forced log write per participant to every commit.",
      "In-doubt transactions after a coordinator crash can hold row locks for minutes to hours until recovery.",
      "Outbox delivery lag of roughly 100 ms to a few seconds, with consumers deduplicating on event id."
    ],
    implementationNotes: [
      "Reserve 2PC for resources inside one trust domain that support it natively, such as two databases under one transaction manager.",
      "If you use 2PC, alert on prepared-but-unresolved transactions (pg_prepared_xacts in Postgres).",
      "With an outbox, give each event a stable id and make every consumer idempotent, since delivery is at least once.",
      "Treat third-party APIs such as payment processors as saga steps with idempotency keys; they cannot take part in 2PC."
    ],
    antiPatterns: [
      "Assuming a broker publish and a database commit are atomic without either 2PC or an outbox.",
      "Enabling max_prepared_transactions and leaving orphaned prepared transactions that hold locks and block vacuum.",
      "Running 2PC across services owned by different teams, tying their availability to the slowest participant.",
      "Adopting an outbox but leaving consumers non-idempotent, so at-least-once delivery becomes duplicate side effects."
    ],
    triggerPhrases: [
      "two phase commit across services",
      "xa transaction with kafka",
      "atomically update the database and send a message",
      "distributed transaction coordinator",
      "prepared transactions stuck",
      "do we need 2pc"
    ],
    companionTerms: ["transactional-outbox-relay", "saga-orchestration-vs-choreography"],
    relatedTerms: ["outbox-pattern", "exactly-once-semantics", "idempotent-consumer-inbox-pattern", "raft-consensus-leader-election"],
    promptRule: "Prefer a local transaction plus transactional outbox and idempotent consumers over 2PC; use 2PC only inside one trust domain and monitor in-doubt transactions.",
    promptAvoid: "2PC across team-owned services or vendor APIs, and assuming a commit plus publish is atomic.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "An order service that must update its database and notify billing. 2PC blocks everyone when its coordinator dies; the outbox keeps taking orders and catches up later.",
      nodes: [
        { id: "svc", label: "order service", layer: "Service" },
        { id: "coord", label: "transaction coordinator", layer: "Coordinator", defaultLatencyMs: 15 },
        { id: "db", label: "orders database", layer: "Postgres", defaultLatencyMs: 8 },
        { id: "relay", label: "outbox relay", layer: "Worker", defaultLatencyMs: 200 },
        { id: "mq", label: "message broker", layer: "Broker" },
        { id: "consumer", label: "billing consumer", layer: "Consumer" }
      ],
      edges: [
        { from: "svc", to: "coord" },
        { from: "svc", to: "db" },
        { from: "coord", to: "db" },
        { from: "coord", to: "mq" },
        { from: "db", to: "relay" },
        { from: "relay", to: "mq" },
        { from: "mq", to: "consumer" }
      ],
      scenarios: [
        {
          id: "2pc-ok",
          label: "2PC, all participants healthy",
          nodeStates: { svc: "healthy", coord: "healthy", db: "healthy", relay: "skipped", mq: "healthy", consumer: "healthy" },
          summaryMetric: { label: "Extra work per commit", value: "2 round trips + a log flush per participant" },
          explanation: "Prepare and commit both succeed, so the database row and the message appear together, at the cost of slower commits."
        },
        {
          id: "2pc-coord-crash",
          label: "Coordinator crashes after prepare",
          nodeStates: { svc: "degraded", coord: "failed", db: "degraded", relay: "skipped", mq: "degraded", consumer: "skipped" },
          summaryMetric: { label: "Order rows locked while in doubt", value: "until the coordinator recovers" },
          explanation: "Both participants voted yes and must wait; neither may commit or abort alone, so locked order rows stall every checkout that touches them."
        },
        {
          id: "outbox",
          label: "Local commit + outbox relay",
          nodeStates: { svc: "healthy", coord: "skipped", db: "healthy", relay: "healthy", mq: "healthy", consumer: "healthy" },
          summaryMetric: { label: "Locks held across systems", value: "0" },
          explanation: "The order and its event row commit in one local transaction; the relay publishes afterwards and billing dedupes on event id."
        },
        {
          id: "outbox-broker-down",
          label: "Broker down for 10 minutes, with outbox",
          nodeStates: { svc: "healthy", coord: "skipped", db: "healthy", relay: "degraded", mq: "failed", consumer: "skipped" },
          summaryMetric: { label: "Orders accepted during the outage", value: "all; events delivered after recovery" },
          explanation: "Checkout keeps committing; unsent outbox rows accumulate and drain once the broker returns."
        }
      ]
    }
  },
  {
    slug: "serializable-vs-snapshot-isolation",
    term: "Serializable vs. snapshot isolation",
    aka: ["write skew", "repeatable read anomalies", "serializable snapshot isolation", "transaction isolation levels", "serialization failure retry"],
    domain: "backend-apis-architecture",
    short: "Snapshot isolation still allows write skew; serializable prevents it but makes clients retry serialization failures.",
    definition: "Snapshot isolation gives each transaction a consistent snapshot of the database as of its start, which prevents dirty reads, non-repeatable reads and lost updates on the same row, and is what Postgres calls REPEATABLE READ. It still permits write skew: two transactions read an overlapping set of rows, each decides from what it read, and each writes a different row, so a rule such as at least one doctor on call breaks even though neither transaction saw anything wrong. Serializable isolation, which Postgres implements as serializable snapshot isolation, detects these read-write dependency cycles and aborts one transaction with SQLSTATE 40001. Using it correctly means wrapping every transaction in a retry loop, keeping transactions short and accepting a modest abort rate under contention.",
    voiceLineage: {
      primaryVoice: "Martin Kleppmann · Transaction Isolation",
      voiceId: "martin-kleppmann",
      traditionNote: "Reflects the distributed-data tradition of naming concurrency anomalies precisely, so engineers choose an isolation level by the invariants they must protect rather than by the database default."
    },
    typicalValues: [
      "Postgres and Oracle default to READ COMMITTED; MySQL InnoDB defaults to REPEATABLE READ.",
      "Serializable abort rates well under 1% for short OLTP transactions, rising sharply for long transactions on hot rows.",
      "Serialization failures retried 3–5 times with jittered backoff before an error reaches the user."
    ],
    implementationNotes: [
      "List the invariants that span rows (on-call coverage, unique booking slots, spending limits) and protect each with SERIALIZABLE, a constraint or an explicit lock.",
      "Wrap serializable transactions in a helper that replays the whole transaction on SQLSTATE 40001 and 40P01.",
      "Prefer a unique, exclusion or check constraint when it can express the invariant; it is cheaper than a stricter isolation level.",
      "Materialize the conflict when needed: lock a shared parent row with SELECT … FOR UPDATE so concurrent writers serialize on it."
    ],
    antiPatterns: [
      "Assuming REPEATABLE READ prevents every race because it prevents lost updates.",
      "Turning on SERIALIZABLE without a retry loop, so users see sporadic 500 errors under contention.",
      "Check-then-insert logic for unique bookings with neither a constraint nor a lock.",
      "Serializable transactions that span external API calls, inflating the abort rate."
    ],
    triggerPhrases: [
      "two users booked the same slot",
      "write skew",
      "race condition between two transactions",
      "could not serialize access due to read/write dependencies",
      "which isolation level should we use",
      "invariant broken under concurrency",
      "repeatable read",
      "concurrent transactions"
    ],
    companionTerms: ["optimistic-vs-pessimistic-locking", "advisory-locks-fencing-tokens"],
    relatedTerms: ["read-after-write-consistency", "double-entry-ledger-immutability", "api-idempotency-keys", "exactly-once-semantics"],
    promptRule: "Name each multi-row invariant and protect it with a constraint, an explicit row lock, or SERIALIZABLE plus a retry loop on SQLSTATE 40001.",
    promptAvoid: "assuming snapshot or repeatable-read isolation prevents write skew, and serializable without retries.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "Alice and Bob are both on call for shift 42 and both ask to go off call at the same moment. The rule is that at least one doctor stays on call.",
      leftTable: {
        name: "on_call (shift 42, before)",
        columns: ["doctor", "on_call"],
        rows: [
          ["alice", "yes"],
          ["bob", "yes"]
        ]
      },
      modes: [
        {
          id: "read-committed",
          label: "READ COMMITTED (default)",
          sqlSnippet: "-- T1 (alice) and T2 (bob) run concurrently\nBEGIN;\nSELECT count(*) FROM on_call WHERE on_call; -- both see 2\nUPDATE on_call SET on_call = false WHERE doctor = :me;\nCOMMIT;",
          outputColumns: ["doctor", "on_call"],
          outputRows: [
            ["alice", "no"],
            ["bob", "no"]
          ],
          status: "error",
          metricReadout: { label: "Doctors on call after both commit", value: "0 (rule broken)" },
          highlightRows: [0, 1]
        },
        {
          id: "repeatable-read",
          label: "REPEATABLE READ (snapshot)",
          sqlSnippet: "BEGIN ISOLATION LEVEL REPEATABLE READ;\nSELECT count(*) FROM on_call WHERE on_call; -- both see 2\nUPDATE on_call SET on_call = false WHERE doctor = :me;\nCOMMIT; -- different rows, so no conflict is detected",
          outputColumns: ["doctor", "on_call"],
          outputRows: [
            ["alice", "no"],
            ["bob", "no"]
          ],
          status: "error",
          metricReadout: { label: "Doctors on call after both commit", value: "0 (write skew)" },
          highlightRows: [0, 1]
        },
        {
          id: "serializable",
          label: "SERIALIZABLE + retry",
          sqlSnippet: "BEGIN ISOLATION LEVEL SERIALIZABLE;\nSELECT count(*) FROM on_call WHERE on_call;\nUPDATE on_call SET on_call = false WHERE doctor = :me;\nCOMMIT; -- T2: ERROR 40001, app retries and now sees 1",
          outputColumns: ["doctor", "on_call"],
          outputRows: [
            ["alice", "no"],
            ["bob", "yes"]
          ],
          status: "ok",
          metricReadout: { label: "Doctors on call", value: "1 (T2 aborted, retried, refused)" }
        },
        {
          id: "for-update",
          label: "Lock the shift rows with FOR UPDATE",
          sqlSnippet: "BEGIN;\nSELECT doctor FROM on_call WHERE on_call FOR UPDATE; -- T2 waits for T1\n-- app: go off call only if more than 1 row came back\nUPDATE on_call SET on_call = false WHERE doctor = :me;\nCOMMIT;",
          outputColumns: ["doctor", "on_call"],
          outputRows: [
            ["alice", "no"],
            ["bob", "yes"]
          ],
          status: "ok",
          metricReadout: { label: "Doctors on call", value: "1 (T2 blocked, re-read 1 row, refused)" }
        }
      ]
    }
  },
  {
    slug: "advisory-locks-fencing-tokens",
    term: "Distributed locks, leases & fencing tokens",
    aka: ["fencing token", "lease-based lock", "pg_advisory_lock", "Redlock", "lock expiry"],
    domain: "backend-apis-architecture",
    short: "A lock holder can stall past its lease; a rising fencing token lets storage reject the stale holder's writes.",
    definition: "A distributed lock with a timeout is a lease: it expires so a crashed holder cannot block everyone forever, which means a holder that stalls in a garbage-collection pause, a slow disk or a network partition can keep acting after another client has acquired the lock. A fencing token fixes this by having the lock service hand out a number that increases with every grant, and having the protected resource reject any write carrying a token lower than one it has already seen. Database advisory locks such as pg_advisory_lock avoid the lease problem when the protected work happens in the same database session, but they belong to that connection and break under transaction-mode poolers. Locks that only prevent duplicate work can stay simple; locks that protect correctness need fencing or a transactional alternative.",
    voiceLineage: {
      primaryVoice: "Martin Kleppmann · Distributed Locking",
      voiceId: "martin-kleppmann",
      traditionNote: "Follows the distributed-systems argument that timing assumptions eventually fail, so correctness has to come from the storage layer checking a monotonic token rather than from the lock alone."
    },
    typicalValues: [
      "Lease durations of 10–60 s, renewed at about a third of the lease.",
      "Stop-the-world pauses of several seconds do occur in production JVM and Go services under memory pressure.",
      "Store a bigint token per resource. Use `WHERE fence_token <= :token` for repeated writes per grant, `<` for one write per grant."
    ],
    implementationNotes: [
      "Decide first whether the lock is for efficiency (avoid duplicate work) or correctness (prevent corruption); only correctness needs fencing.",
      "Send the fencing token with every write. Check and store it atomically with the protected update.",
      "Prefer a transactional lock (SELECT … FOR UPDATE, a unique constraint) when the protected state lives in the same database.",
      "Take session-level advisory locks only on a dedicated, unpooled connection, or use pg_advisory_xact_lock inside one transaction."
    ],
    antiPatterns: [
      "Trusting a Redis lock with a TTL for correctness, with no token checked by the resource.",
      "Calling pg_advisory_lock through a transaction-mode pooler, so the lock stays on a server connection another client then uses.",
      "Leases shorter than the worst-case work time, with no renewal and no check before committing.",
      "Using a lock to make a non-idempotent external call safe instead of an idempotency key."
    ],
    triggerPhrases: [
      "two workers both thought they held the lock",
      "distributed lock in redis",
      "is redlock safe",
      "advisory lock with pgbouncer",
      "lock expired while the job was still running",
      "fencing token"
    ],
    companionTerms: ["scheduled-cron-distributed-locking", "serializable-vs-snapshot-isolation"],
    relatedTerms: ["idempotent-producer-fencing", "raft-consensus-leader-election", "optimistic-vs-pessimistic-locking", "http-db-connection-pooling"],
    promptRule: "For lease-based locks protecting correctness, pass a monotonically increasing fencing token and have storage reject writes with an older token.",
    promptAvoid: "TTL locks with no fencing for correctness, and session advisory locks behind a transaction-mode pooler.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "Two workers compete for a 30 s lease to rewrite one report file. Worker A stalls for 40 s mid-job; only storage that checks the fencing token stops its stale write.",
      nodes: [
        { id: "lock", label: "lock service (30 s lease)", layer: "Coordination" },
        { id: "wa", label: "worker A (token 33)", layer: "Worker" },
        { id: "wb", label: "worker B (token 34)", layer: "Worker" },
        { id: "store", label: "report storage", layer: "Storage" }
      ],
      edges: [
        { from: "lock", to: "wa" },
        { from: "lock", to: "wb" },
        { from: "wa", to: "store" },
        { from: "wb", to: "store" }
      ],
      scenarios: [
        {
          id: "normal",
          label: "No pause",
          nodeStates: { lock: "healthy", wa: "healthy", wb: "skipped", store: "healthy" },
          summaryMetric: { label: "Writes accepted", value: "A's, within its lease" },
          explanation: "A finishes well inside its lease and releases the lock; B never needs it."
        },
        {
          id: "pause-unfenced",
          label: "A stalls 40 s, storage does not check tokens",
          nodeStates: { lock: "healthy", wa: "degraded", wb: "healthy", store: "failed" },
          summaryMetric: { label: "Corrupted writes", value: "1 (A overwrote B's newer report)" },
          explanation: "A's lease expired during the pause, B acquired the lock and wrote; A then woke up still believing it held the lock and overwrote B's result."
        },
        {
          id: "pause-fenced",
          label: "A stalls 40 s, storage enforces the fencing token",
          nodeStates: { lock: "healthy", wa: "failed", wb: "healthy", store: "healthy" },
          summaryMetric: { label: "Stale write rejected", value: "token 33 < last seen 34" },
          explanation: "Storage already accepted token 34 from B, so A's late write with token 33 is refused and A aborts its job."
        }
      ]
    }
  },
  {
    slug: "double-entry-ledger-immutability",
    term: "Double-entry ledgers & immutable entries",
    aka: ["double-entry bookkeeping", "append-only ledger", "journal entries", "balanced transactions", "reversing entry"],
    domain: "backend-apis-architecture",
    short: "Record money as immutable, balanced debit and credit entries; balances are derived sums and fixes are reversals.",
    definition: "A double-entry ledger records every movement of value as a transaction made of at least two entries against named accounts whose amounts sum to zero, so a bug in one code path cannot create or destroy money unnoticed. Entries are append-only: a mistake is corrected by posting a reversing transaction rather than by updating or deleting the original, which keeps a complete history for audits, disputes and reconciliation. Account balances are derived by summing entries, optionally cached in a balance row that is updated in the same transaction and checked against the sum. Amounts are stored as integers in minor units with an explicit currency, never as floating point.",
    voiceLineage: {
      primaryVoice: "Martin Fowler · Accounting Patterns",
      voiceId: "ousterhout-fowler",
      traditionNote: "Grows out of the analysis-patterns tradition that models money as accounts and immutable entries, borrowing old bookkeeping discipline so software errors surface as imbalances instead of silent drift."
    },
    typicalValues: [
      "Amounts as bigint minor units (cents) plus an ISO 4217 currency code on every entry.",
      "Each transaction's entries sum to exactly 0 per currency, checked before commit.",
      "Ledger balances reconciled against processor and bank statements daily, with breaks investigated the same week."
    ],
    implementationNotes: [
      "Enforce the zero-sum rule in the database, with a deferred constraint trigger or by inserting all entries through one function.",
      "Revoke UPDATE and DELETE on entry tables from the application role, so corrections can only be new entries.",
      "Lock or version the cached balance row in the same transaction that inserts entries, to stop concurrent overdrafts.",
      "Put a unique constraint on each ledger transaction's external reference (charge id, payout id) so posting is idempotent."
    ],
    antiPatterns: [
      "A mutable balance column updated in place with no entry history, so nobody can explain how it got there.",
      "Storing money as float or double, accumulating rounding error across millions of entries.",
      "Editing or deleting a posted entry to fix a mistake instead of posting a reversal.",
      "Single-sided entries that credit a user without debiting any source account."
    ],
    triggerPhrases: [
      "design a ledger for wallet balances",
      "user balance does not match transaction history",
      "double entry accounting in postgres",
      "how to correct a wrong transaction",
      "store money in the database",
      "balance drift reconciliation",
      "double-entry ledger",
      "wallet balances"
    ],
    companionTerms: ["audit-log-tamper-evident-trail", "api-idempotency-keys"],
    relatedTerms: ["restatement-vs-immutable-ledger", "append-only-event-log", "serializable-vs-snapshot-isolation", "optimistic-vs-pessimistic-locking"],
    promptRule: "Model money as immutable, zero-sum double-entry transactions in integer minor units, derive balances from entries, and correct mistakes with reversing entries.",
    promptAvoid: "mutable balance columns without history, floating-point money and editing posted entries.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "A wallet ledger with a deposit (t1), a purchase (t2) and a refund (t3). Balanced entries make every balance explainable and every in-place edit detectable.",
      leftTable: {
        name: "ledger_entries",
        columns: ["txn", "account", "amount_cents"],
        rows: [
          ["t1", "user:42", 5000],
          ["t1", "clearing", -5000],
          ["t2", "user:42", -1200],
          ["t2", "merchant:7", 1200],
          ["t3", "merchant:7", -1200],
          ["t3", "user:42", 1200]
        ]
      },
      modes: [
        {
          id: "mutable-balance",
          label: "Mutable balance column instead",
          sqlSnippet: "-- refund job retried after a timeout\nUPDATE wallets SET balance = balance + 1200 WHERE user_id = 42;\nUPDATE wallets SET balance = balance + 1200 WHERE user_id = 42;\nSELECT user_id, balance FROM wallets WHERE user_id = 42;",
          outputColumns: ["user_id", "balance_cents"],
          outputRows: [[42, 6200]],
          status: "error",
          metricReadout: { label: "Balance vs. what really happened", value: "6200 vs 5000, with no record of why" },
          highlightRows: [0]
        },
        {
          id: "derived-balance",
          label: "Balance = sum of entries",
          sqlSnippet: "SELECT account, SUM(amount_cents) AS balance\nFROM ledger_entries\nWHERE account = 'user:42'\nGROUP BY account;",
          outputColumns: ["account", "balance"],
          outputRows: [["user:42", 5000]],
          status: "ok",
          metricReadout: { label: "Balance explained by", value: "3 transactions, 6 entries" }
        },
        {
          id: "zero-sum-check",
          label: "Zero-sum check per transaction",
          sqlSnippet: "SELECT txn, SUM(amount_cents) AS net\nFROM ledger_entries\nGROUP BY txn\nHAVING SUM(amount_cents) <> 0;",
          outputColumns: ["txn", "net"],
          outputRows: [],
          status: "ok",
          metricReadout: { label: "Unbalanced transactions", value: "0" }
        },
        {
          id: "edit-in-place",
          label: "Edit a posted entry in place",
          sqlSnippet: "UPDATE ledger_entries SET amount_cents = -1000\nWHERE txn = 't2' AND account = 'user:42';\n-- then rerun the zero-sum check\nSELECT txn, SUM(amount_cents) AS net FROM ledger_entries\nGROUP BY txn HAVING SUM(amount_cents) <> 0;",
          outputColumns: ["txn", "net"],
          outputRows: [["t2", 200]],
          status: "error",
          metricReadout: { label: "Unbalanced transactions", value: "1 (t2 nets +200 after the edit)" },
          highlightRows: [0]
        }
      ]
    }
  },
  {
    slug: "idempotent-consumer-inbox-pattern",
    term: "Idempotent consumers & the inbox pattern",
    aka: ["inbox table", "processed messages table", "idempotent receiver", "consumer-side deduplication", "message dedupe key"],
    domain: "backend-apis-architecture",
    short: "Record each message id in the same transaction as its side effects, so redelivered messages become no-ops.",
    definition: "Brokers, outbox relays and webhook senders deliver at least once, so a consumer will eventually see the same message twice after a crash, a rebalance or a timeout. The inbox pattern makes processing idempotent by inserting the message id into a processed-messages table under a unique constraint in the same database transaction as the business change, and skipping the message when that insert conflicts. Because the dedupe record and the side effect commit or roll back together, there is no window where a message is applied but not recorded, or recorded but not applied. Side effects outside the database, such as emails or third-party calls, need their own idempotency keys derived from the message id.",
    voiceLineage: {
      primaryVoice: "Martin Kleppmann · Idempotent Consumers",
      voiceId: "martin-kleppmann",
      traditionNote: "Reflects the stream-processing view that exactly-once is an end-to-end property built from at-least-once delivery plus idempotent, transactional state updates at the consumer."
    },
    typicalValues: [
      "Dedupe records kept 7–30 days, longer than the broker's maximum redelivery and replay window.",
      "One extra indexed insert per message, usually well under a millisecond inside the existing transaction.",
      "Redelivery rates of 0.1–1% are normal across rebalances and deploys."
    ],
    implementationNotes: [
      "Run INSERT INTO inbox (message_id) … ON CONFLICT DO NOTHING inside the business transaction and continue only if a row was inserted.",
      "Key on the producer's stable event id, not the broker offset or delivery tag, so replays and republishes still dedupe.",
      "Acknowledge the message or commit the offset only after the database transaction commits.",
      "Purge old inbox rows by partition or in batches to keep the unique index small."
    ],
    antiPatterns: [
      "Checking a Redis set for the id and processing in a separate step, leaving a crash window between them.",
      "Deduplicating on broker offset or delivery tag, which changes when a message is republished or replayed.",
      "Committing the offset before the database write, losing messages on a crash.",
      "Assuming the broker's exactly-once setting covers side effects in your database and in third-party APIs."
    ],
    triggerPhrases: [
      "consumer processed the same message twice",
      "kafka redelivery caused duplicate side effects",
      "dedupe messages in the consumer",
      "inbox table pattern",
      "at least once delivery duplicates",
      "sqs message processed twice"
    ],
    companionTerms: ["transactional-outbox-relay", "dead-letter-queue"],
    relatedTerms: ["event-idempotency-uuid-dedup", "exactly-once-semantics", "webhook-deduplication-window", "api-idempotency-keys", "consumer-group-rebalancing"],
    promptRule: "Make consumers idempotent by inserting the producer's event id into an inbox table in the same transaction as the side effect, and ack only after commit.",
    promptAvoid: "dedupe on broker offsets, check-then-process caches and acking before the write commits.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "A PaymentSettled event is delivered twice because the outbox relay crashed and republished it at a new offset. Only an inbox row in the same transaction credits the account once.",
      leftTable: {
        name: "deliveries of one PaymentSettled event",
        columns: ["delivery", "message_id", "broker_offset"],
        rows: [
          [1, "evt_9f2", 1201],
          [2, "evt_9f2", 1340]
        ]
      },
      modes: [
        {
          id: "no-dedupe",
          label: "No dedupe",
          sqlSnippet: "BEGIN;\nUPDATE accounts SET balance = balance + 5000 WHERE id = 42;\nCOMMIT; -- runs once per delivery",
          outputColumns: ["account", "balance_cents", "credits_applied"],
          outputRows: [[42, 10000, 2]],
          status: "error",
          metricReadout: { label: "Credits for one payment", value: "2" },
          highlightRows: [0]
        },
        {
          id: "offset-dedupe",
          label: "Dedupe on broker offset",
          sqlSnippet: "INSERT INTO inbox (broker_offset) VALUES (:offset)\nON CONFLICT DO NOTHING; -- 1201 and 1340 both insert\nUPDATE accounts SET balance = balance + 5000 WHERE id = 42;",
          outputColumns: ["account", "balance_cents", "credits_applied"],
          outputRows: [[42, 10000, 2]],
          status: "error",
          metricReadout: { label: "Duplicates caught", value: "0 (the offsets differ)" },
          highlightRows: [0]
        },
        {
          id: "cache-then-process",
          label: "Redis SETNX, then process (worker crashes in between)",
          sqlSnippet: "-- SETNX seen:evt_9f2 -> OK\n-- worker killed before the UPDATE commits\n-- delivery 2: SETNX seen:evt_9f2 -> already set, skip",
          outputColumns: ["account", "balance_cents", "credits_applied"],
          outputRows: [[42, 0, 0]],
          status: "error",
          metricReadout: { label: "Credits for one payment", value: "0 (marked seen, never applied)" },
          highlightRows: [0]
        },
        {
          id: "inbox",
          label: "Inbox row in the same transaction",
          sqlSnippet: "BEGIN;\nINSERT INTO inbox (message_id) VALUES ('evt_9f2')\n  ON CONFLICT DO NOTHING; -- 0 rows on delivery 2: skip\nUPDATE accounts SET balance = balance + 5000 WHERE id = 42;\nCOMMIT;",
          outputColumns: ["account", "balance_cents", "credits_applied"],
          outputRows: [[42, 5000, 1]],
          status: "ok",
          metricReadout: { label: "Credits for one payment", value: "1 (delivery 2 skipped)" }
        }
      ]
    }
  },
  {
    slug: "http-caching-etag-conditional-requests",
    term: "HTTP caching, ETags & conditional requests",
    aka: ["ETag", "If-None-Match", "If-Match", "304 Not Modified", "Cache-Control"],
    domain: "backend-apis-architecture",
    short: "ETags let clients revalidate cheaply with 304s. Strong ETags also guard writes, so stale updates fail with 412.",
    definition: "HTTP caching is controlled by Cache-Control, which says who may store a response and for how long, and by validators, an ETag or Last-Modified value that identifies one version of a representation. A client holding a stale copy sends If-None-Match with its ETag, and the server answers 304 Not Modified with no body when nothing changed, saving bandwidth and rendering. A PUT or PATCH can send the strong ETag it read in If-Match, so the write succeeds only if that version is still current and otherwise normally gets 412 Precondition Failed, turning lost updates between concurrent editors into explicit conflicts. Mark per-user responses private and use Vary for language or encoding, or shared caches may serve one user's data, or the wrong variant, to another.",
    voiceLineage: {
      primaryVoice: "Brandur Leach · HTTP Semantics",
      voiceId: "leach-brooker",
      traditionNote: "Comes from API design practice that leans on HTTP's own status codes and headers for caching and concurrency before inventing application-level conventions."
    },
    typicalValues: [
      "Cache-Control: private, max-age=0, must-revalidate for per-user API reads that should always revalidate.",
      "Strong ETags from a row version or content hash; weak ETags (W/ prefix) only when byte-identical output is not guaranteed.",
      "304 responses commonly cut payload by over 90% for unchanged detail and list reads."
    ],
    implementationNotes: [
      "Derive the ETag from a version column that changes on every edit, plus any language or encoding variant, so checking it does not require rendering the full body.",
      "Require If-Match on PUT, PATCH and DELETE for concurrently edited resources, and return 428 Precondition Required when it is missing.",
      "Mark authenticated responses private or no-store, and add Vary for every request header that changes the representation.",
      "Return the new strong ETag after an edit. For PUT, send no validators unless you saved the content unchanged."
    ],
    antiPatterns: [
      "Publicly cacheable authenticated responses with no private directive or Vary, leaking one user's data through a CDN.",
      "Computing the ETag by rendering and hashing the whole response, so 304s save bandwidth but no server work.",
      "Accepting blind PUTs on shared documents, so the last writer silently overwrites a colleague's edit.",
      "Bodies that embed timestamps or random ids, changing the ETag on every request so revalidation always misses."
    ],
    triggerPhrases: [
      "last write wins overwrote another user's edit",
      "add etag support to the api",
      "304 not modified",
      "cache api responses safely",
      "if-match precondition failed",
      "cdn served another user's data"
    ],
    companionTerms: ["optimistic-vs-pessimistic-locking", "api-versioning-backward-compatibility"],
    relatedTerms: ["client-cache-stale-while-revalidate", "cache-stampede-singleflight", "rest-graphql-rpc-tradeoffs", "keyset-cursor-pagination", "rest-api"],
    promptRule: "Emit strong ETags from a version column, honor If-None-Match with 304, require If-Match on concurrent writes (412 on mismatch), and mark per-user responses private.",
    promptAvoid: "blind PUTs on shared resources, ETags computed by rendering the full body and publicly cached per-user responses.",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "One order document (40 KB) under four HTTP strategies. Switch between a polling client and two editors saving at once; illustrative numbers.",
      rowLabels: ["No validators", "max-age=60, no validator", "ETag on reads only", "Strong ETag + If-Match on writes"],
      colLabels: ["Requests reaching the app", "Response bytes", "Stale or lost results"],
      colorScale: "status",
      modes: [
        {
          id: "polling",
          label: "1,000 polls of an unchanged order",
          cells: [
            [
              { value: 1000, display: "1,000", detail: "Every poll is a full request and a full render." },
              { value: 40, display: "40 MB", detail: "The same 40 KB body sent 1,000 times.", state: "warn" },
              { value: 0, display: "0", detail: "Always fresh, at full cost." }
            ],
            [
              { value: 84, display: "84", detail: "The client reuses its copy for 60 s between fetches." },
              { value: 3.4, display: "3.4 MB", detail: "Fewer fetches, but each is a full body." },
              { value: 60, display: "up to 60 s stale", detail: "A status change can stay invisible for a full minute.", state: "warn" }
            ],
            [
              { value: 1000, display: "1,000", detail: "Each poll still reaches the app, but only to compare a version number." },
              { value: 0.3, display: "0.3 MB", detail: "Unchanged polls get a bodiless 304." },
              { value: 0, display: "0", detail: "Fresh on every poll." }
            ],
            [
              { value: 1000, display: "1,000", detail: "Same read behavior as ETag on reads." },
              { value: 0.3, display: "0.3 MB", detail: "304s for unchanged reads." },
              { value: 0, display: "0", detail: "Fresh on every poll." }
            ]
          ],
          summaryReadout: { label: "Payload saved by revalidation", value: "99% (40 MB to 0.3 MB)" }
        },
        {
          id: "concurrent-edit",
          label: "Two editors save within one second",
          cells: [
            [
              { value: 2, display: "2 PATCHes", detail: "Both writes succeed." },
              { value: 4, display: "4 KB", detail: "Two small responses." },
              { value: 1, display: "1 lost edit", detail: "The second save silently overwrites the first.", state: "warn" }
            ],
            [
              { value: 2, display: "2 PATCHes", detail: "Read caching does nothing for writes." },
              { value: 4, display: "4 KB", detail: "Two small responses." },
              { value: 1, display: "1 lost edit", detail: "Same silent overwrite.", state: "warn" }
            ],
            [
              { value: 2, display: "2 PATCHes", detail: "ETags exist but writes do not send them." },
              { value: 4, display: "4 KB", detail: "Two small responses." },
              { value: 1, display: "1 lost edit", detail: "Validators on reads alone do not stop the overwrite.", state: "warn" }
            ],
            [
              { value: 4, display: "4 requests", detail: "Second PATCH gets 412, the client re-reads, merges and saves again." },
              { value: 46, display: "46 KB", detail: "One extra GET of the fresh document." },
              { value: 0, display: "0 lost edits", detail: "The conflict surfaces to the second editor instead of being hidden." }
            ]
          ],
          summaryReadout: { label: "Strategies that prevent the lost edit", value: "1 of 4" }
        }
      ]
    }
  },
  {
    slug: "problem-details-rfc-9457-errors",
    term: "Problem details errors (RFC 9457)",
    aka: ["application/problem+json", "RFC 7807", "structured API errors", "machine-readable error types"],
    domain: "backend-apis-architecture",
    short: "Return errors as application/problem+json with a stable type URI, the status, a human detail and field errors.",
    definition: "RFC 9457, which obsoletes RFC 7807, defines a standard JSON error body served as application/problem+json with the members type, title, status, detail and instance. The type URI is the stable, machine-readable error code clients switch on, title is a fixed human summary of that type, and detail explains this particular occurrence; APIs add extension members such as a list of invalid fields or a retry hint. A consistent error format lets SDKs, gateways and log pipelines handle failures generically, and keeps the HTTP status meaningful instead of returning 200 with an error flag. Error types are part of the public contract, so renaming one or changing its status is a breaking change.",
    voiceLineage: {
      primaryVoice: "Brandur Leach · API Errors",
      voiceId: "leach-brooker",
      traditionNote: "Comes from public-API practice that treats error responses as a versioned part of the contract, designed as carefully as the success path."
    },
    typicalValues: [
      "400 for malformed syntax, 422 for invalid input, 409 for state conflicts, 429 for throttling and 503 for overload.",
      "A few dozen problem types per API, one per distinct client action, not one per exception class.",
      "An errors[] extension listing each invalid field by JSON Pointer with a code and message."
    ],
    implementationNotes: [
      "Map internal exceptions to a small registry of problem types at one boundary, defaulting unknown failures to a generic 500 type.",
      "Keep detail free of stack traces, SQL and internal hostnames; log those server-side under the instance or request id.",
      "Document every type URI and make each one resolve to a page that explains the cause and the fix.",
      "Return the same shape from the gateway, the auth layer and the application so clients need one parser."
    ],
    antiPatterns: [
      "HTTP 200 with an error flag in the body, which breaks retries, caching and error-rate monitoring.",
      "Clients matching on human-readable messages, so rewording an error breaks integrations.",
      "Stack traces or SQL errors in detail, visible to unauthenticated callers.",
      "Different error shapes from the gateway, the auth middleware and the handlers."
    ],
    triggerPhrases: [
      "standardize api error responses",
      "problem+json",
      "what status code for validation errors",
      "error format for our rest api",
      "clients parse our error messages",
      "rfc 7807"
    ],
    companionTerms: ["api-versioning-backward-compatibility", "batch-bulk-endpoint-partial-failure"],
    relatedTerms: ["actionable-tool-error-messages", "rest-graphql-rpc-tradeoffs", "webhook-hmac-replay-protection", "structured-api-contract-testing", "rest-api"],
    promptRule: "Return every error as application/problem+json with a documented, stable type URI, a status that matches the HTTP code, and field-level errors as an extension.",
    promptAvoid: "200-with-error-flag responses, clients parsing message text and stack traces in error bodies.",
    demoConfig: {
      archetype: "schema-contract-validator",
      caption: "A payments API's problem+json error body. Each proposed change is judged by whether existing clients that switch on type and status keep working.",
      baselineSchema: [
        { field: "type", type: "URI", required: true, constraint: "stable and documented; clients switch on it" },
        { field: "title", type: "string", required: true, constraint: "fixed per type" },
        { field: "status", type: "integer", required: true, constraint: "equals the HTTP status code" },
        { field: "detail", type: "string", required: false, constraint: "human text for this occurrence" },
        { field: "instance", type: "URI", required: false, constraint: "request or occurrence id" },
        { field: "errors", type: "array", required: false, constraint: "items: pointer, code, message" }
      ],
      mutations: [
        {
          id: "add-extension",
          label: "Add a retry_after_seconds extension member",
          diffSummary: "+ retry_after_seconds integer (optional)",
          severity: "compatible",
          failingChecks: [],
          downstreamImpact: "Clients that do not know the member ignore it; SDKs can adopt it when ready."
        },
        {
          id: "rename-type",
          label: "Rename /problems/card-declined to /problems/payment-declined",
          diffSummary: "~ type URI changed for an existing error",
          severity: "breaking",
          failingChecks: ["clients switching on type fall through to generic handling", "documented type link returns 404"],
          downstreamImpact: "Checkout clients stop showing the card-declined prompt and show a generic failure instead."
        },
        {
          id: "status-200",
          label: "Return 200 with error: true for validation failures",
          diffSummary: "~ HTTP status 422 to 200; status member removed",
          severity: "breaking",
          failingChecks: ["status no longer matches the HTTP code", "gateway error-rate alerts miss the failures"],
          downstreamImpact: "Monitoring shows a healthy API while integrations fail, and HTTP clients treat errors as success."
        },
        {
          id: "stack-trace",
          label: "Put the exception stack trace in detail",
          diffSummary: "~ detail now contains internal frames and SQL",
          severity: "warning",
          failingChecks: ["internal paths and queries exposed to callers"],
          downstreamImpact: "Nothing breaks for clients, but attackers learn table names and framework versions."
        },
        {
          id: "reword-detail",
          label: "Reword detail text for clarity",
          diffSummary: "~ detail wording",
          severity: "compatible",
          failingChecks: [],
          downstreamImpact: "Only humans read detail; any client that matched on it was already relying on something unstable."
        }
      ]
    }
  },
  {
    slug: "async-job-202-accepted-polling",
    term: "Asynchronous request-reply pattern",
    aka: ["long-running operations", "202 Accepted", "job status resource", "async request-reply", "operation polling"],
    domain: "backend-apis-architecture",
    short: "Accept slow work with 202 and a status URL, run it as a durable job, and let clients poll or get a callback.",
    definition: "When an operation takes longer than a request should stay open, such as a report export, a bulk import or a video transcode, the API validates and records it, enqueues a durable job and immediately returns 202 Accepted with a Location header pointing at a status resource. Clients poll that resource, honoring a Retry-After hint, or register a webhook, while the status moves through queued, running, succeeded or failed, with a link to the result when done. Creating the job is itself a mutation, so it needs an idempotency key to stop a retried request from starting duplicate work. The job row, not the HTTP connection, is the source of truth, which lets work survive deploys and gateway timeouts.",
    voiceLineage: {
      primaryVoice: "Brandur Leach · Long-Running Operations",
      voiceId: "leach-brooker",
      traditionNote: "Reflects the API design habit of keeping requests short and turning slow work into an explicit, addressable resource whose state a client can always query."
    },
    typicalValues: [
      "A synchronous budget of about 1–10 s before switching to 202; gateways and load balancers often cut connections at 30–60 s.",
      "Retry-After of 1–5 s on status responses, growing for long jobs.",
      "Results kept 24 hours to 7 days, after which the status resource reports an expired state."
    ],
    implementationNotes: [
      "Insert the job row and enqueue it in one transaction, or through an outbox, and return 202 only after that commit.",
      "Accept an Idempotency-Key on the create call and return the existing job for a repeated key.",
      "Expose GET /jobs/{id} with status, progress, timestamps and either a result link or a problem-details error, and support cancellation.",
      "Run workers with leases and heartbeats so a crashed worker's job is retried rather than stuck in running."
    ],
    antiPatterns: [
      "Holding the request open for minutes until a proxy cuts it and the client retries, doubling the work.",
      "Returning 202 before the job is durably recorded, so a crash loses accepted work.",
      "Status resources that never reach a terminal failed state, leaving clients polling forever.",
      "Tight client polling with no Retry-After, turning one export into thousands of status requests."
    ],
    triggerPhrases: [
      "export endpoint times out",
      "long running api request",
      "return 202 accepted",
      "poll for job status",
      "gateway timeout on report generation",
      "async api design"
    ],
    companionTerms: ["visibility-timeout-heartbeat-leases", "api-idempotency-keys"],
    relatedTerms: ["transactional-outbox-relay", "problem-details-rfc-9457-errors", "graceful-shutdown-connection-draining", "sse-vs-websocket-vs-long-polling"],
    promptRule: "Return 202 with a status resource for work longer than a few seconds, record the job durably before responding, require an idempotency key and send Retry-After.",
    promptAvoid: "multi-minute synchronous requests and 202 responses sent before the job is committed.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "A 90-second CSV export behind a gateway with a 60 s timeout. Done synchronously, retries multiply the work; as a job, one click is one export.",
      nodes: [
        { id: "client", label: "browser export button", layer: "Client" },
        { id: "api", label: "POST /exports", layer: "API", defaultLatencyMs: 120 },
        { id: "jobs", label: "jobs table", layer: "Postgres" },
        { id: "worker", label: "export worker", layer: "Worker", defaultLatencyMs: 90000 },
        { id: "result", label: "CSV in object storage", layer: "Storage" },
        { id: "status", label: "GET /jobs/{id}", layer: "API", defaultLatencyMs: 15 }
      ],
      edges: [
        { from: "client", to: "api" },
        { from: "api", to: "jobs" },
        { from: "jobs", to: "worker" },
        { from: "worker", to: "result" },
        { from: "jobs", to: "status" }
      ],
      scenarios: [
        {
          id: "sync",
          label: "Synchronous export",
          nodeStates: { client: "degraded", api: "failed", jobs: "skipped", worker: "skipped", result: "skipped", status: "skipped" },
          summaryMetric: { label: "Exports run for one click", value: "3 (gateway cut at 60 s, client retried twice)" },
          explanation: "The gateway gives up at 60 s but the handler keeps running; each client retry starts another full export on the same server pool."
        },
        {
          id: "accepted",
          label: "202 Accepted + job resource",
          nodeStates: { client: "healthy", api: "healthy", jobs: "healthy", worker: "healthy", result: "healthy", status: "healthy" },
          summaryMetric: { label: "First response", value: "120 ms (202 with Location)" },
          explanation: "The API commits a job row and returns at once; the client polls the status resource every few seconds and downloads the CSV when it succeeds."
        },
        {
          id: "worker-crash",
          label: "Worker killed mid-export by a deploy",
          nodeStates: { client: "healthy", api: "healthy", jobs: "healthy", worker: "replaying", result: "healthy", status: "healthy" },
          summaryMetric: { label: "Job outcome", value: "lease expired, retried, succeeded" },
          explanation: "The job's lease lapses when the worker dies, another worker picks it up, and the client only sees a longer running state."
        }
      ]
    }
  },
  {
    slug: "batch-bulk-endpoint-partial-failure",
    term: "Bulk endpoints & partial failure",
    aka: ["batch API", "bulk insert endpoint", "207 Multi-Status", "per-item results", "partial success"],
    domain: "backend-apis-architecture",
    short: "A bulk endpoint must define what happens when some items fail: all-or-nothing, or per-item results to retry.",
    definition: "A bulk or batch endpoint accepts many operations in one request to save round trips, which forces a decision a single-item endpoint never faces: what to do when item 37 of 100 is invalid. All-or-nothing processing wraps the batch in one transaction and rejects it entirely with per-item validation errors, which is simple for clients but lets one bad row block the rest. Partial success processes each item independently and returns a result per item, with a status, an id or a problem-details error, in request order or keyed by a client reference, so the client can retry only the failures. Either way the batch needs a size cap, and every item needs its own idempotency handle so retrying the batch cannot duplicate items that already succeeded.",
    voiceLineage: {
      primaryVoice: "Brandur Leach · Bulk APIs",
      voiceId: "leach-brooker",
      traditionNote: "Comes from public-API practice in which every endpoint's failure behavior is documented and predictable, because clients cannot see inside the server to guess what half happened."
    },
    typicalValues: [
      "Batch caps of 100–1,000 items or a few MB per request, enforced with 413 or 422.",
      "Per-item results returned in request order, each carrying the client's reference id.",
      "207 Multi-Status or 200 with per-item statuses for partial success; 422 for an all-or-nothing rejection."
    ],
    implementationNotes: [
      "Pick one semantics per endpoint, document it, and state it in the response with succeeded and failed counts.",
      "In all-or-nothing mode, validate every item before writing anything and report all errors at once, not just the first.",
      "Require a client reference or idempotency key per item so a retried batch skips items that already succeeded.",
      "Process large partial-success batches in chunks with their own transactions instead of one long transaction."
    ],
    antiPatterns: [
      "Looping over items and stopping at the first error, leaving an undocumented prefix committed.",
      "Returning one 500 for the whole batch after some items were written, so the client retries and duplicates them.",
      "Per-item results with no link back to request items, so clients cannot tell which ones failed.",
      "Unbounded batch sizes that turn one request into a multi-minute transaction."
    ],
    triggerPhrases: [
      "bulk import endpoint",
      "batch api partial failure",
      "some items in the batch failed",
      "207 multi-status",
      "retrying a batch created duplicates",
      "all or nothing batch insert"
    ],
    companionTerms: ["api-idempotency-keys", "problem-details-rfc-9457-errors"],
    relatedTerms: ["async-job-202-accepted-polling", "request-body-size-streaming-limits", "n-plus-one-query-problem", "rest-graphql-rpc-tradeoffs"],
    promptRule: "Give every bulk endpoint documented all-or-nothing or per-item semantics, a size cap, per-item client references and per-item results the client can retry.",
    promptAvoid: "stop-at-first-error loops, a single 500 after partial writes and unbounded batch sizes.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "A five-contact import where c3 has an invalid email. The semantics decide what is stored and whether the client can tell.",
      leftTable: {
        name: "POST /contacts:batch (5 items)",
        columns: ["ref", "email", "valid"],
        rows: [
          ["c1", "ana@example.com", "yes"],
          ["c2", "ben@example.com", "yes"],
          ["c3", "not-an-email", "no"],
          ["c4", "dee@example.com", "yes"],
          ["c5", "eli@example.com", "yes"]
        ]
      },
      modes: [
        {
          id: "loop-stop",
          label: "Loop, stop at the first error",
          sqlSnippet: "-- handler loops with autocommit per row\nINSERT INTO contacts (ref, email) VALUES ('c1', 'ana@example.com'); -- ok\nINSERT INTO contacts (ref, email) VALUES ('c2', 'ben@example.com'); -- ok\nINSERT INTO contacts (ref, email) VALUES ('c3', 'not-an-email');\n-- CHECK violation: handler returns 500 for the batch",
          outputColumns: ["ref", "stored", "client sees"],
          outputRows: [
            ["c1", "yes", "500"],
            ["c2", "yes", "500"],
            ["c3", "no", "500"],
            ["c4", "no", "500"],
            ["c5", "no", "500"]
          ],
          status: "error",
          metricReadout: { label: "Rows stored but reported failed", value: "2 (c1, c2 duplicate on retry)" },
          highlightRows: [0, 1]
        },
        {
          id: "atomic",
          label: "All-or-nothing transaction",
          sqlSnippet: "BEGIN;\n-- validate all 5 items first; c3 fails\nROLLBACK;\n-- 422 with errors: [{ pointer: '/items/2/email' }]",
          outputColumns: ["ref", "stored", "client sees"],
          outputRows: [
            ["c1", "no", "422"],
            ["c2", "no", "422"],
            ["c3", "no", "422: invalid email"],
            ["c4", "no", "422"],
            ["c5", "no", "422"]
          ],
          status: "warn",
          metricReadout: { label: "Valid items blocked by one bad item", value: "4" },
          highlightRows: [2]
        },
        {
          id: "per-item",
          label: "Per-item results keyed by ref",
          sqlSnippet: "-- each item in its own savepoint\nINSERT INTO contacts (ref, email) VALUES (:ref, :email)\nON CONFLICT (ref) DO NOTHING;\n-- 207 with one result per item, in request order",
          outputColumns: ["ref", "stored", "client sees"],
          outputRows: [
            ["c1", "yes", "201"],
            ["c2", "yes", "201"],
            ["c3", "no", "422: invalid email"],
            ["c4", "yes", "201"],
            ["c5", "yes", "201"]
          ],
          status: "ok",
          metricReadout: { label: "Client retries", value: "only c3; retries of c1–c5 are no-ops by ref" },
          highlightRows: [2]
        }
      ]
    }
  },
  {
    slug: "grpc-protobuf-wire-evolution",
    term: "Protobuf & gRPC schema evolution",
    aka: ["protobuf field numbers", "reserved fields", "wire compatibility", "buf breaking", "proto3 optional"],
    domain: "backend-apis-architecture",
    short: "Protobuf compatibility rides on field numbers and types: add fields freely, never reuse or retype a number.",
    definition: "Protocol Buffers encode each field by its number and wire type rather than its name, so old and new programs can exchange messages as long as every number keeps its meaning. Adding a field with a new number is backward and forward compatible, because old readers skip unknown fields and new readers see a default when the field is absent. Reusing a deleted field's number, changing a field's type or moving it into or out of a oneof silently corrupts or misreads data written by the other version, which is why removed numbers and names should be marked reserved. Renaming a field is safe on the binary wire but breaks JSON transcoding and generated-code callers, so gRPC teams treat proto files as contracts checked by a breaking-change linter in CI.",
    voiceLineage: {
      primaryVoice: "Martin Kleppmann · Schema Evolution",
      voiceId: "martin-kleppmann",
      traditionNote: "Draws on the data-systems treatment of encoding formats, where rolling upgrades force old and new code to read each other's data, so compatibility rules belong in the schema itself."
    },
    typicalValues: [
      "Field numbers 1–15 take one byte to tag, so they go to the most frequently set fields.",
      "Rolling deploys keep at least two versions of every service talking to each other for minutes to hours.",
      "A breaking-change check such as buf breaking runs on every pull request against the main branch."
    ],
    implementationNotes: [
      "When removing a field, add reserved entries for both its number and its name so neither can be reused.",
      "Add new fields as optional with safe defaults, and make readers handle absence explicitly.",
      "Never change a field's type or number; add a new field and deprecate the old one instead.",
      "Version packages (acme.billing.v1, acme.billing.v2) for truly incompatible redesigns and run both during migration."
    ],
    antiPatterns: [
      "Reusing the number of a deleted field for a new field of a different type.",
      "Changing int64 to string, or a scalar to a message, in place.",
      "Treating renames as free when clients use JSON transcoding or a REST gateway.",
      "No breaking-change check in CI, so incompatibilities surface during a rolling deploy."
    ],
    triggerPhrases: [
      "can we remove a field from the proto",
      "protobuf backward compatibility",
      "grpc breaking change",
      "reuse a protobuf field number",
      "rename a proto field",
      "buf breaking check",
      "protobuf field",
      "rolling grpc deploy"
    ],
    companionTerms: ["api-versioning-backward-compatibility", "structured-api-contract-testing"],
    relatedTerms: ["breaking-vs-non-breaking-change", "rest-graphql-rpc-tradeoffs", "zero-downtime-schema-migration", "contract-ci-breaking-check"],
    promptRule: "Evolve protobuf messages only by adding fields with new numbers, reserve removed numbers and names, never retype a field, and gate proto changes with a breaking-change check.",
    promptAvoid: "reusing field numbers, in-place type changes and renames that ignore JSON transcoding clients.",
    demoConfig: {
      archetype: "schema-contract-validator",
      caption: "An Order message shared by a checkout service and five consumers during a rolling deploy. Each change is judged on the binary wire and through JSON transcoding.",
      baselineSchema: [
        { field: "order_id = 1", type: "string", required: true, constraint: "set by every producer" },
        { field: "amount_cents = 2", type: "int64", required: true },
        { field: "currency = 3", type: "string", required: true, constraint: "ISO 4217" },
        { field: "coupon_code = 4", type: "string", required: false, constraint: "removed in v7; number not reserved" },
        { field: "status = 5", type: "enum OrderStatus", required: true, constraint: "0 = UNSPECIFIED" }
      ],
      mutations: [
        {
          id: "add-field",
          label: "Add optional string gift_note = 6",
          diffSummary: "+ gift_note = 6 (optional string)",
          severity: "compatible",
          failingChecks: [],
          downstreamImpact: "Old consumers skip field 6; new consumers see an empty default from old producers."
        },
        {
          id: "reuse-number",
          label: "Reuse 4 as int64 discount_cents",
          diffSummary: "~ field 4: string coupon_code to int64 discount_cents",
          severity: "breaking",
          failingChecks: ["old producers still send coupon_code as field 4", "wire type mismatch: length-delimited read as varint"],
          downstreamImpact: "New readers drop or misparse field 4 from not-yet-upgraded producers, and discounts silently read as zero."
        },
        {
          id: "retype",
          label: "Change amount_cents from int64 to string",
          diffSummary: "~ amount_cents: int64 to string",
          severity: "breaking",
          failingChecks: ["wire type changes from varint to length-delimited", "old clients treat the value as an unknown field"],
          downstreamImpact: "Billing consumers on the old schema see amount 0 for every new order."
        },
        {
          id: "rename",
          label: "Rename currency to currency_code",
          diffSummary: "~ field 3 renamed",
          severity: "warning",
          failingChecks: ["JSON transcoding emits a new key", "generated-code callers must change"],
          downstreamImpact: "Binary gRPC clients keep working; REST clients behind the transcoding gateway see currency disappear."
        },
        {
          id: "enum-value",
          label: "Add REFUNDED = 6 to OrderStatus",
          diffSummary: "+ enum value REFUNDED = 6",
          severity: "warning",
          failingChecks: ["switch statements with no default branch"],
          downstreamImpact: "Old consumers receive an unrecognized value and must route it to a default case instead of crashing."
        }
      ]
    }
  },
  {
    slug: "graphql-dataloader-query-complexity",
    term: "GraphQL DataLoader batching & query cost limits",
    aka: ["DataLoader", "query complexity limit", "query depth limit", "persisted queries", "resolver batching"],
    domain: "backend-apis-architecture",
    short: "Batch per-field resolver calls with DataLoader, and cap query depth and cost so one request cannot fan out.",
    definition: "GraphQL resolves each field independently, so a query for 50 posts with their authors naively runs one author lookup per post, the N+1 problem moved into resolvers. DataLoader fixes this by collecting every key requested during one tick of the event loop and issuing a single batched query, with a per-request cache so the same author is fetched once. Because clients choose the query shape, a nested request for users, their friends and the friends' posts can multiply into millions of resolver calls, so servers must also enforce depth limits, cost analysis based on list sizes and pagination arguments, and timeouts. Public APIs often go further and accept only persisted queries registered ahead of time.",
    voiceLineage: {
      primaryVoice: "Martin Fowler · GraphQL Resolvers",
      voiceId: "ousterhout-fowler",
      traditionNote: "Extends the data-access-patterns tradition of batching round trips to GraphQL, where client-shaped queries make both batching and cost control the server's responsibility."
    },
    typicalValues: [
      "Depth limits of 7–10 levels and a cost budget around 1,000 points per query on public APIs.",
      "List fields require first or last arguments capped near 100, and those caps feed the cost estimate.",
      "DataLoader turns 1 + N lookups into 2 queries per nesting level."
    ],
    implementationNotes: [
      "Create DataLoader instances per request so the cache can never leak data between users.",
      "Make batch functions return results in the same order and length as the input keys, with nulls or errors for misses.",
      "Compute query cost before execution from list arguments, and reject over-budget queries with a clear error.",
      "Use persisted queries or an allowlist for first-party clients, and rate-limit by query cost rather than request count."
    ],
    antiPatterns: [
      "Resolvers that query the database directly for each parent object.",
      "A global DataLoader cache shared across requests, serving one user's authorized data to another.",
      "Unbounded list fields with no pagination arguments and no cost limit.",
      "Relying only on depth limits, which miss wide queries that request thousands of siblings."
    ],
    triggerPhrases: [
      "graphql query is slow with nested fields",
      "dataloader",
      "graphql n+1",
      "limit graphql query complexity",
      "malicious deeply nested graphql query",
      "graphql resolver batching"
    ],
    companionTerms: ["n-plus-one-query-problem", "rest-graphql-rpc-tradeoffs"],
    relatedTerms: ["api-gateway-bff-aggregation", "token-bucket-rate-limiting", "keyset-cursor-pagination", "http-db-connection-pooling"],
    promptRule: "Batch resolver lookups with per-request DataLoaders, require capped pagination arguments on lists, and reject queries over a computed depth and cost budget before execution.",
    promptAvoid: "per-parent database calls in resolvers, shared cross-request loader caches and unbounded list fields.",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "One GraphQL endpoint under three server setups. Compare a typical client query with a hostile nested one; illustrative timings.",
      rowLabels: ["Naive resolvers", "DataLoader batching", "DataLoader + cost limit"],
      colLabels: ["SQL queries", "p95 latency", "Outcome"],
      colorScale: "status",
      modes: [
        {
          id: "typical",
          label: "50 posts with author and 3 comments each",
          cells: [
            [
              { value: 251, display: "251", detail: "1 for posts, 50 for authors, 50 for comments, 150 for comment authors.", state: "warn" },
              { value: 820, display: "820 ms", detail: "Hundreds of sequential round trips.", state: "warn" },
              { value: 1, display: "served slowly", detail: "Correct result, poor latency." }
            ],
            [
              { value: 4, display: "4", detail: "One batched query per nesting level." },
              { value: 45, display: "45 ms", detail: "Round trips collapse to the depth of the query." },
              { value: 1, display: "served", detail: "Same data, a fraction of the work." }
            ],
            [
              { value: 4, display: "4", detail: "Same batching; the query costs 251 points, under the 1,000 budget." },
              { value: 46, display: "46 ms", detail: "Cost analysis adds about a millisecond." },
              { value: 1, display: "served", detail: "Normal queries are unaffected by the limit." }
            ]
          ],
          summaryReadout: { label: "Queries saved by batching", value: "251 to 4" }
        },
        {
          id: "hostile",
          label: "users, then friends, then friends, then posts, first: 100 at each level",
          cells: [
            [
              { value: 1010101, display: "≈ 1.0 M", detail: "100 × 100 × 100 posts, each with its own lookup.", state: "warn" },
              { value: 30000, display: "> 30 s", detail: "Times out after saturating the connection pool.", state: "warn" },
              { value: 0, display: "database saturated", detail: "Every other request slows down too.", state: "warn" }
            ],
            [
              { value: 4, display: "4", detail: "Batched, but the last query returns a million rows.", state: "warn" },
              { value: 12000, display: "12 s", detail: "Serialization and memory dominate.", state: "warn" },
              { value: 0, display: "memory spike", detail: "Batching fixes round trips, not result size.", state: "warn" }
            ],
            [
              { value: 0, display: "0", detail: "Rejected before any resolver runs." },
              { value: 3, display: "3 ms", detail: "Cost is computed from the query text and arguments." },
              { value: 1, display: "rejected: cost ≈ 1.0 M > 1,000", detail: "The client gets a clear error explaining the budget." }
            ]
          ],
          summaryReadout: { label: "Setups that survive the hostile query", value: "1 of 3" }
        }
      ]
    }
  },
  {
    slug: "sse-vs-websocket-vs-long-polling",
    term: "SSE vs. WebSockets vs. long polling",
    aka: ["server-sent events", "WebSocket", "long polling", "realtime push", "EventSource"],
    domain: "backend-apis-architecture",
    short: "Three ways to push server updates: SSE for one-way streams, WebSockets for two-way, long polling as fallback.",
    definition: "Long polling holds a normal HTTP request open until the server has news or a timeout passes, then the client immediately asks again, which works through almost any proxy but costs a request per batch of messages. Server-sent events stream one-way text events over a single long-lived HTTP response, with automatic reconnection and a Last-Event-ID header so the server can resume where the client left off. WebSockets upgrade the connection to a full-duplex framed channel for low-latency two-way traffic such as collaborative editing or games, but bring their own work: no built-in resume, connection-aware load balancing, and application-level heartbeats and backpressure. All three hold connections open, so capacity planning shifts from requests per second to concurrent connections, and deploys must drain them gracefully.",
    voiceLineage: {
      primaryVoice: "Martin Kleppmann · Realtime Sync",
      voiceId: "martin-kleppmann",
      traditionNote: "Comes from the data-systems view of clients as subscribers to a change stream, where resuming delivery from a known position matters as much as raw latency."
    },
    typicalValues: [
      "Long-poll timeouts of 20–30 s, below common proxy idle limits.",
      "Heartbeats every 15–30 s on SSE and WebSocket connections so intermediaries do not close idle streams.",
      "Browsers on HTTP/1.1 allow about 6 connections per origin, which caps parallel SSE streams unless HTTP/2 is used."
    ],
    implementationNotes: [
      "Give every event a monotonically increasing id and support resuming from Last-Event-ID or an equivalent cursor.",
      "Size servers by concurrent open connections and memory per connection, not by request rate.",
      "On deploy, stop accepting new streams and close existing ones with reconnect delays spread over time so clients do not stampede.",
      "Prefer SSE for server-to-client feeds; choose WebSockets only when clients send frequent low-latency messages."
    ],
    antiPatterns: [
      "Short polling every second from every client, multiplying load for mostly empty responses.",
      "WebSockets for a one-way notification feed, taking on custom reconnect and resume logic for nothing.",
      "No resume position, so reconnecting clients silently miss events sent while they were away.",
      "Restarting every realtime server at once, causing a synchronized reconnect storm."
    ],
    triggerPhrases: [
      "websocket or server sent events",
      "push updates to the browser",
      "realtime updates in the web app",
      "long polling vs websocket",
      "stream progress updates to the client",
      "reconnect storm after deploy"
    ],
    companionTerms: ["graceful-shutdown-connection-draining", "async-job-202-accepted-polling"],
    relatedTerms: ["streaming-sse-perceived-latency", "load-shedding-admission-control", "exponential-backoff-jitter", "rest-graphql-rpc-tradeoffs"],
    promptRule: "Use SSE with event ids and Last-Event-ID resume for server-to-client feeds, WebSockets only for frequent two-way traffic, and plan capacity by concurrent connections.",
    promptAvoid: "per-second short polling, WebSockets for one-way feeds and streams with no resume position.",
    demoConfig: {
      archetype: "architecture-tradeoff-dial",
      caption: "Four ways to get server updates to a browser, scored on latency, how well they pass through proxies, two-way messaging and resume after a disconnect.",
      axes: ["Push latency", "Proxy and infra compatibility", "Two-way messaging", "Built-in resume"],
      options: [
        { id: "short-poll", label: "Short polling", scores: [15, 100, 10, 80], bestFor: "Updates every minute or slower, where a periodic refresh is enough.", avoidWhen: "Many clients need sub-second updates." },
        { id: "long-poll", label: "Long polling", scores: [70, 90, 15, 75], bestFor: "Customers behind restrictive proxies or legacy clients that break long-lived streams.", avoidWhen: "High message rates, since each batch costs a full request." },
        { id: "sse", label: "Server-sent events", scores: [90, 75, 20, 95], bestFor: "Server-to-client feeds such as notifications, job progress and LLM token streams.", avoidWhen: "Clients send frequent low-latency messages back." },
        { id: "websocket", label: "WebSockets", scores: [95, 55, 100, 30], bestFor: "Collaborative editing, multiplayer and chat with frequent client messages.", avoidWhen: "A one-way feed, where it adds connection-aware routing and custom resume." }
      ],
      presets: [
        { id: "strict-proxies", label: "Enterprise customers behind strict proxies", recommendedOptionId: "long-poll", rationale: "Plain request-response survives every intermediary while still delivering updates within a second or two." },
        { id: "notifications", label: "Notification feed and job progress", recommendedOptionId: "sse", rationale: "One-way events with automatic reconnect and Last-Event-ID resume, over ordinary HTTP." },
        { id: "collab", label: "Collaborative document editing", recommendedOptionId: "websocket", rationale: "Both sides send small messages constantly; full-duplex framing is worth the extra operational work." }
      ]
    }
  },
  {
    slug: "api-gateway-bff-aggregation",
    term: "Backend for frontend (BFF)",
    aka: ["BFF", "backend for frontend", "API composition", "edge aggregation layer", "gateway aggregation"],
    domain: "backend-apis-architecture",
    short: "A thin per-client backend fans out to services and returns one shaped response instead of many client calls.",
    definition: "An API gateway is a shared entry point for cross-cutting concerns such as TLS, authentication, rate limiting and routing, while a backend for frontend is a small service owned by one client team, such as web or mobile, that aggregates and reshapes data from several downstream services into exactly what that client's screens need. Moving fan-out to the server replaces many high-latency client round trips with parallel calls inside the data center, and lets each client evolve its payloads without changing core services. The aggregation layer must set per-call timeouts and decide which downstream failures can degrade to a partial response and which must fail the request. Business rules belong in the services, not the BFF, or the logic ends up duplicated across clients.",
    voiceLineage: {
      primaryVoice: "Martin Fowler · Backends for Frontends",
      voiceId: "ousterhout-fowler",
      traditionNote: "Follows the microservices-patterns tradition of shaping APIs around each consumer at the edge while keeping domain services general and free of screen-specific logic."
    },
    typicalValues: [
      "Mobile round trips of 100–300 ms each, so six sequential client calls cost one to two seconds before rendering.",
      "Downstream calls from the BFF made in parallel, with per-call timeouts of 100–500 ms inside the data center.",
      "One BFF per client experience, owned by that client's team; iOS and Android often share one mobile BFF."
    ],
    implementationNotes: [
      "Fan out downstream calls in parallel, each with its own timeout shorter than the overall request deadline.",
      "Mark which response sections are optional and return them as null with a flag when their service fails.",
      "Keep authorization and domain rules in the owning services; the BFF only composes and reshapes.",
      "Propagate the caller's identity and a request id on every downstream call for authorization and tracing."
    ],
    antiPatterns: [
      "One shared gateway that accumulates screen-specific logic for every client until no team can change it safely.",
      "Sequential downstream calls inside the BFF, recreating the client's latency problem server-side.",
      "Failing the whole screen when an optional widget's service is down.",
      "Duplicating pricing or permission logic in each BFF."
    ],
    triggerPhrases: [
      "mobile app makes too many api calls",
      "backend for frontend",
      "aggregate responses from multiple services",
      "api gateway vs bff",
      "home screen loads slowly over cellular",
      "compose data from microservices"
    ],
    companionTerms: ["graphql-dataloader-query-complexity", "rest-graphql-rpc-tradeoffs"],
    relatedTerms: ["service-circuit-breaker-bulkhead", "token-bucket-rate-limiting", "strangler-fig-migration", "deep-modules-information-hiding"],
    promptRule: "Aggregate per-screen data in a client-owned BFF that calls services in parallel with per-call timeouts and degrades optional sections, keeping domain rules in the services.",
    promptAvoid: "client-side fan-out over mobile networks, sequential BFF calls and business logic in the gateway.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "A mobile home screen built from profile, orders and recommendations. Moving fan-out into a BFF cuts round trips, and timeouts keep one slow service from blanking the screen.",
      nodes: [
        { id: "app", label: "mobile app on 4G", layer: "Client" },
        { id: "bff", label: "mobile BFF", layer: "Edge", defaultLatencyMs: 20 },
        { id: "profile", label: "profile service", layer: "Services", defaultLatencyMs: 40 },
        { id: "orders", label: "orders service", layer: "Services", defaultLatencyMs: 60 },
        { id: "recs", label: "recommendations service", layer: "Services", defaultLatencyMs: 90 },
        { id: "screen", label: "home screen payload", layer: "Response" }
      ],
      edges: [
        { from: "app", to: "bff" },
        { from: "app", to: "profile" },
        { from: "app", to: "orders" },
        { from: "app", to: "recs" },
        { from: "bff", to: "profile" },
        { from: "bff", to: "orders" },
        { from: "bff", to: "recs" },
        { from: "profile", to: "screen" },
        { from: "orders", to: "screen" },
        { from: "recs", to: "screen" }
      ],
      scenarios: [
        {
          id: "client-fanout",
          label: "App calls the services itself",
          nodeStates: { app: "degraded", bff: "skipped", profile: "healthy", orders: "healthy", recs: "healthy", screen: "degraded" },
          summaryMetric: { label: "Home screen ready on 4G", value: "1.6 s (6 dependent round trips)" },
          explanation: "Each call crosses the mobile network, and later calls wait on ids from earlier ones, so latency stacks up before anything renders."
        },
        {
          id: "bff",
          label: "BFF fans out in parallel",
          nodeStates: { app: "healthy", bff: "healthy", profile: "healthy", orders: "healthy", recs: "healthy", screen: "healthy" },
          summaryMetric: { label: "Home screen ready on 4G", value: "380 ms (1 round trip)" },
          explanation: "One request crosses the mobile network; the BFF calls all three services in parallel inside the data center and returns a screen-shaped payload."
        },
        {
          id: "recs-timeout",
          label: "Recommendations service is slow",
          nodeStates: { app: "healthy", bff: "healthy", profile: "healthy", orders: "healthy", recs: "failed", screen: "degraded" },
          summaryMetric: { label: "Screen rendered", value: "yes, without the recommendations rail" },
          explanation: "The BFF's 250 ms timeout on recommendations fires, and it returns the rest of the screen with that optional section marked unavailable."
        }
      ]
    }
  },
  {
    slug: "visibility-timeout-heartbeat-leases",
    term: "Visibility timeouts, leases & heartbeats",
    aka: ["visibility timeout", "job lease", "heartbeat extension", "ack deadline", "locked_until"],
    domain: "backend-apis-architecture",
    short: "A claimed message is hidden for a lease; workers extend it with heartbeats, and a lapse means retry elsewhere.",
    definition: "Queues such as SQS, Pub/Sub and Postgres-backed job tables give a message to one worker by hiding it for a visibility timeout or lease, and make it visible again if the worker does not acknowledge in time. A timeout shorter than the real processing time lets a second worker pick up a message that is still being worked on, while one far longer than needed makes recovery from a crashed worker painfully slow. Heartbeats resolve the tension: workers claim with a short lease and extend it periodically while they make progress, so live work keeps its claim and a dead worker's messages return quickly. Because a lease can still lapse during a long pause, handlers must stay idempotent.",
    voiceLineage: {
      primaryVoice: "Marc Brooker · Leases",
      voiceId: "leach-brooker",
      traditionNote: "Draws on the distributed-systems treatment of leases as time-bounded promises, where lease length trades duplicate work against recovery time."
    },
    typicalValues: [
      "An initial lease of 30–60 s, extended every third of the lease while the job makes progress.",
      "SQS visibility timeouts can reach 12 hours; Pub/Sub ack deadlines can be extended up to 10 minutes at a time.",
      "A hard maximum runtime per job, after which the worker stops heartbeating and the job is retried or failed."
    ],
    implementationNotes: [
      "Run heartbeats on a separate timer and stop them when the handler finishes, fails or exceeds its maximum runtime.",
      "Check the lease or a fencing token before committing results, and abort if another worker has taken over.",
      "In Postgres job tables, claim with UPDATE … SET locked_until = now() + the lease … RETURNING, selecting rows FOR UPDATE SKIP LOCKED.",
      "Track redelivery counts per job type to spot handlers whose leases routinely expire."
    ],
    antiPatterns: [
      "One fixed visibility timeout for jobs whose runtime ranges from seconds to an hour.",
      "A 12-hour timeout chosen to avoid duplicates, so a crashed worker's job stays invisible all day.",
      "Heartbeats that keep extending the lease while the handler is deadlocked, hiding a stuck job forever.",
      "Non-idempotent handlers that assume a lease guarantees a single execution."
    ],
    triggerPhrases: [
      "message processed by two workers at once",
      "visibility timeout too short",
      "job stuck after a worker crashed",
      "extend the message lease",
      "ack deadline exceeded",
      "heartbeat for long running jobs"
    ],
    companionTerms: ["dead-letter-queue", "advisory-locks-fencing-tokens"],
    relatedTerms: ["competing-consumers-work-stealing", "async-job-202-accepted-polling", "graceful-shutdown-connection-draining", "idempotent-consumer-inbox-pattern"],
    promptRule: "Claim jobs with a short lease extended by heartbeats while progressing, enforce a maximum runtime, and keep handlers idempotent for lease lapses.",
    promptAvoid: "one fixed timeout for variable jobs, very long timeouts that hide crashed work, and unbounded heartbeats.",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "Four lease policies for a job queue whose jobs take 10 s to 8 min. Compare normal traffic with one handler that deadlocks; illustrative numbers.",
      rowLabels: ["Fixed 30 s timeout", "Fixed 15 min timeout", "Heartbeats, no max runtime", "Heartbeats + 20 min max runtime"],
      colLabels: ["Duplicate executions", "Recovery after a crash", "Hung jobs hidden"],
      colorScale: "status",
      modes: [
        {
          id: "normal",
          label: "Normal traffic, one worker crash",
          cells: [
            [
              { value: 38, display: "38% of jobs", detail: "Every job longer than 30 s is handed to a second worker while the first is still running.", state: "warn" },
              { value: 0.5, display: "30 s", detail: "A crashed worker's job reappears quickly." },
              { value: 0, display: "0", detail: "Nothing stays hidden for long." }
            ],
            [
              { value: 0, display: "0", detail: "No job runs longer than the timeout." },
              { value: 15, display: "up to 15 min", detail: "A crashed worker's job stays invisible until the timeout expires.", state: "warn" },
              { value: 0, display: "0", detail: "Hidden only until the timeout." }
            ],
            [
              { value: 0, display: "0", detail: "Live workers keep extending their claim." },
              { value: 1, display: "≤ 60 s", detail: "Heartbeats stop when the worker dies, so the lease lapses fast." },
              { value: 0, display: "0", detail: "No hung handler in this scenario." }
            ],
            [
              { value: 0, display: "0", detail: "Same as heartbeats." },
              { value: 1, display: "≤ 60 s", detail: "Same fast recovery." },
              { value: 0, display: "0", detail: "No hung handler in this scenario." }
            ]
          ],
          summaryReadout: { label: "Policies with no duplicates and fast recovery", value: "2 of 4" }
        },
        {
          id: "deadlock",
          label: "One handler deadlocks forever",
          cells: [
            [
              { value: 5, display: "5 retries, then DLQ", detail: "The lease lapses every 30 s and other workers retry until the receive limit." },
              { value: 2.5, display: "2.5 min to DLQ", detail: "Fast, because the timeout is short." },
              { value: 0, display: "0", detail: "The DLQ alarm surfaces it." }
            ],
            [
              { value: 5, display: "5 retries, then DLQ", detail: "Each attempt waits out the full 15 minutes." },
              { value: 75, display: "75 min to DLQ", detail: "Slow to surface.", state: "warn" },
              { value: 0, display: "0", detail: "Eventually surfaced by the DLQ alarm." }
            ],
            [
              { value: 0, display: "0", detail: "The heartbeat thread is healthy even though the handler is not." },
              { value: 0, display: "never", detail: "The lease is extended forever.", state: "warn" },
              { value: 1, display: "1 job, indefinitely", detail: "Looks like a long-running job on every dashboard.", state: "warn" }
            ],
            [
              { value: 2, display: "2 attempts, then DLQ", detail: "The runtime cap stops heartbeats, and a timeout counts as a permanent failure after a second try." },
              { value: 40, display: "40 min to DLQ", detail: "Alarm on the first runtime-cap breach." },
              { value: 0, display: "0", detail: "The cap guarantees the job resurfaces." }
            ]
          ],
          summaryReadout: { label: "Policies that surface the hung job", value: "3 of 4" }
        }
      ]
    }
  },
  {
    slug: "competing-consumers-work-stealing",
    term: "Competing consumers & work stealing",
    aka: ["competing consumers", "work stealing", "worker pool scaling", "partition assignment", "consumer concurrency"],
    domain: "backend-apis-architecture",
    short: "Many workers pull from one queue so throughput scales with workers; skewed partitions need stealing or rekeying.",
    definition: "In the competing-consumers pattern, many identical workers pull from one shared queue and each message goes to whichever worker asks first, so throughput scales by adding workers and a slow worker simply takes fewer messages. Partitioned logs such as Kafka instead assign each partition to exactly one consumer in a group, which preserves per-key ordering but caps parallelism at the partition count and lets one hot partition fall behind while other consumers sit idle. Work stealing, where idle workers take queued tasks from busy ones, and finer-grained keys or per-key sub-queues keep ordering where the business needs it without one hot key stalling everything. Adding consumers only helps while downstream databases and APIs can absorb the extra load.",
    voiceLineage: {
      primaryVoice: "Marc Brooker · Work Distribution",
      voiceId: "leach-brooker",
      traditionNote: "Comes from the systems-performance view that throughput is set by the busiest worker, so work distribution has to adapt to skew rather than assume uniform load."
    },
    typicalValues: [
      "Kafka consumer parallelism is capped at the partition count; teams often provision 2–4× their expected consumers in partitions.",
      "Prefetch or batch sizes of 1–10 messages per worker when job durations vary widely.",
      "Scale-out triggered by the age of the oldest message rather than queue depth alone."
    ],
    implementationNotes: [
      "Keep prefetch small for long or variable jobs so one worker cannot hoard messages others could process.",
      "Order only where the business needs it, by the narrowest key (order id rather than tenant id), and let other keys run in parallel.",
      "Autoscale on oldest-message age and cap the worker count by downstream capacity such as database connections.",
      "Watch per-partition lag, not just the group total, to catch hot keys early."
    ],
    antiPatterns: [
      "Large prefetch counts on long jobs, so one worker holds 100 messages while others idle.",
      "A global ordering requirement that forces a single consumer for the whole stream.",
      "Autoscaling consumers past the database's connection limit, turning a backlog into an outage.",
      "Partitioning by a key with one dominant value, such as tenant id when one tenant is most of the traffic."
    ],
    triggerPhrases: [
      "add more workers to drain the queue",
      "one kafka partition has huge lag",
      "consumers idle while the backlog grows",
      "scale queue consumers",
      "kafka consumer parallelism is limited",
      "uneven work across workers"
    ],
    companionTerms: ["priority-queues-fair-scheduling", "visibility-timeout-heartbeat-leases"],
    relatedTerms: ["consumer-group-rebalancing", "data-skew-hot-partition", "partition-key-ordering-guarantee", "backpressure", "http-db-connection-pooling"],
    promptRule: "Scale consumers on oldest-message age within downstream limits, keep prefetch small for variable jobs, and key ordering by the narrowest entity so hot keys cannot stall the pool.",
    promptAvoid: "large prefetch on long jobs, global ordering requirements and partition keys dominated by one value.",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "10,000 one-second jobs on 8 workers, four distribution setups. Ordering is needed per order, not per tenant; illustrative drain times.",
      rowLabels: ["Shared queue, prefetch 1", "Shared queue, prefetch 100", "Kafka keyed by tenant", "Per-order sub-queues + work stealing"],
      colLabels: ["Time to drain", "Idle worker time", "Ordering kept"],
      colorScale: "status",
      modes: [
        {
          id: "uniform",
          label: "Jobs spread evenly across tenants",
          cells: [
            [
              { value: 21, display: "21 min", detail: "10,000 s of work over 8 workers." },
              { value: 3, display: "3%", detail: "Workers take one job at a time." },
              { value: 0, display: "none", detail: "Any worker may process any job, in any order." }
            ],
            [
              { value: 23, display: "23 min", detail: "Prefetched batches leave the last workers finishing alone." },
              { value: 9, display: "9%", detail: "Idle tails at the end of the drain." },
              { value: 0, display: "none", detail: "No ordering guarantee." }
            ],
            [
              { value: 21, display: "21 min", detail: "Even keys spread evenly across partitions." },
              { value: 4, display: "4%", detail: "Balanced partitions." },
              { value: 1, display: "per tenant", detail: "Stricter than needed, but harmless while load is even." }
            ],
            [
              { value: 21, display: "21 min", detail: "Same total work, evenly spread." },
              { value: 3, display: "3%", detail: "Idle workers steal from busy ones." },
              { value: 1, display: "per order", detail: "Exactly the ordering the business needs." }
            ]
          ],
          summaryReadout: { label: "Fastest drain", value: "21 min (three setups tie)" }
        },
        {
          id: "skewed",
          label: "One tenant is 40% of the jobs",
          cells: [
            [
              { value: 21, display: "21 min", detail: "Skew does not matter to a shared queue." },
              { value: 3, display: "3%", detail: "Workers stay busy." },
              { value: 0, display: "none", detail: "Two updates to one order can run out of order.", state: "warn" }
            ],
            [
              { value: 26, display: "26 min", detail: "Workers that prefetched the hot tenant's jobs lag the rest.", state: "warn" },
              { value: 18, display: "18%", detail: "Others finish early and wait.", state: "warn" },
              { value: 0, display: "none", detail: "No ordering guarantee.", state: "warn" }
            ],
            [
              { value: 67, display: "67 min", detail: "4,000 jobs for the hot tenant run serially on one partition's consumer.", state: "warn" },
              { value: 62, display: "62%", detail: "Seven consumers finish their partitions and idle.", state: "warn" },
              { value: 1, display: "per tenant", detail: "Ordering far coarser than needed causes the bottleneck." }
            ],
            [
              { value: 21, display: "21 min", detail: "The hot tenant's jobs spread across many order keys." },
              { value: 4, display: "4%", detail: "Work stealing absorbs uneven sub-queues." },
              { value: 1, display: "per order", detail: "Ordering kept where it matters." }
            ]
          ],
          summaryReadout: { label: "Keyed by tenant vs. per-order sub-queues", value: "67 min vs. 21 min" }
        }
      ]
    }
  },
  {
    slug: "scheduled-cron-distributed-locking",
    term: "Distributed cron",
    aka: ["scheduled job deduplication", "leader-elected scheduler", "job run ledger", "missed run catch-up"],
    domain: "backend-apis-architecture",
    short: "Claim each scheduled slot once across replicas with a unique run row, and catch up slots missed in downtime.",
    definition: "Putting a cron expression in every replica of a service runs the job once per replica, so three pods send three copies of the nightly invoice email. A single leader centralizes scheduling, and a Postgres advisory lock prevents overlap, but neither remembers completed slots on its own. A run ledger unique on job name and scheduled time gives the replica that inserts the row the initial claim and records outcomes so the scheduler can catch up or skip missed slots. Make each slot's effects idempotent so retrying a partial run does not repeat them.",
    voiceLineage: {
      primaryVoice: "Brandur Leach · Scheduled Jobs",
      voiceId: "leach-brooker",
      traditionNote: "Follows the Postgres-centric practice of using the database's constraints and transactions as the coordination layer for background work instead of adding a separate lock service."
    },
    typicalValues: [
      "Run ledger unique on (job_name, scheduled_for), with scheduled_for truncated to the slot boundary.",
      "Catch-up windows of 1–24 hours, depending on whether a late run is still useful.",
      "Alert when a slot has no successful run within its expected duration plus a margin."
    ],
    implementationNotes: [
      "INSERT INTO job_runs (job_name, scheduled_for) … ON CONFLICT DO NOTHING RETURNING id, and start the first run only if a row comes back; retries claim the existing row.",
      "Use the slot time, not now(), as the job's logical date so retries and catch-ups process the right window.",
      "Record started_at, finished_at and status, and let a sweeper re-queue runs stuck in running past a timeout.",
      "Decide per job whether missed slots are caught up one by one, collapsed into one run, or skipped."
    ],
    antiPatterns: [
      "A crontab or in-process scheduler in every replica with no coordination.",
      "A Redis lock with a TTL shorter than the job, so a later trigger starts the same run again.",
      "Leader-only scheduling with no record of runs, so a failover silently skips the 02:00 slot.",
      "Jobs that compute their window from now(), so a delayed run processes the wrong day."
    ],
    triggerPhrases: [
      "cron job runs on every pod",
      "duplicate nightly emails",
      "scheduled job ran twice",
      "run a job once across replicas",
      "missed cron run during a deploy",
      "distributed scheduler in postgres"
    ],
    companionTerms: ["advisory-locks-fencing-tokens", "dag-idempotent-logical-date"],
    relatedTerms: ["orchestration-dag-scheduling", "graceful-shutdown-connection-draining", "idempotency", "visibility-timeout-heartbeat-leases"],
    promptRule: "Coordinate scheduled jobs through a run ledger unique on (job_name, scheduled_for), let the insert winner start the job, make retries idempotent per slot, use the slot as the logical date and alert on missed slots.",
    promptAvoid: "uncoordinated cron in every replica, TTL locks shorter than the job and windows computed from now().",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "A nightly send_invoices job on a service with three replicas. A run ledger gives one replica the initial claim per slot and reveals slots that nobody claimed.",
      leftTable: {
        name: "replicas when the 02:00 UTC slot fires",
        columns: ["pod", "cron fires at"],
        rows: [
          ["api-7f9", "02:00:00"],
          ["api-c21", "02:00:00"],
          ["api-e44", "02:00:01"]
        ]
      },
      modes: [
        {
          id: "every-pod",
          label: "Cron in every pod",
          sqlSnippet: "-- each pod at 02:00\nSELECT send_invoices(current_date);",
          outputColumns: ["pod", "ran", "emails sent"],
          outputRows: [
            ["api-7f9", "yes", 1200],
            ["api-c21", "yes", 1200],
            ["api-e44", "yes", 1200]
          ],
          status: "error",
          metricReadout: { label: "Invoice emails per customer", value: "3" },
          highlightRows: [1, 2]
        },
        {
          id: "leader-no-ledger",
          label: "Leader-only scheduler, failover at 02:00",
          sqlSnippet: "-- old leader is terminating at 02:00:00\n-- new leader is elected at 02:00:40 and waits for the next slot\n-- no record says the 02:00 slot never ran",
          outputColumns: ["pod", "ran", "emails sent"],
          outputRows: [
            ["api-7f9 (old leader)", "no", 0],
            ["api-c21 (new leader)", "no", 0],
            ["api-e44", "no", 0]
          ],
          status: "error",
          metricReadout: { label: "Invoice emails per customer", value: "0 (slot skipped silently)" },
          highlightRows: [1]
        },
        {
          id: "ledger",
          label: "Unique run row per slot",
          sqlSnippet: "INSERT INTO job_runs (job_name, scheduled_for)\nVALUES ('send_invoices', '2026-03-02 02:00+00')\nON CONFLICT DO NOTHING\nRETURNING id; -- only one pod gets a row back",
          outputColumns: ["pod", "ran", "emails sent"],
          outputRows: [
            ["api-7f9", "yes", 1200],
            ["api-c21", "no (conflict)", 0],
            ["api-e44", "no (conflict)", 0]
          ],
          status: "ok",
          metricReadout: { label: "Invoice emails per customer", value: "1" }
        },
        {
          id: "catch-up",
          label: "All pods down 01:50–02:20, ledger catch-up",
          sqlSnippet: "SELECT s.slot FROM generate_series('2026-03-01 02:00+00'::timestamptz, now(), interval '1 day') AS s(slot)\nLEFT JOIN job_runs r ON r.job_name = 'send_invoices' AND r.scheduled_for = s.slot\nWHERE r.id IS NULL;",
          outputColumns: ["missed slot", "action"],
          outputRows: [["2026-03-02 02:00", "claimed and run at 02:21"]],
          status: "ok",
          metricReadout: { label: "Missed slots recovered", value: "1" }
        }
      ]
    }
  },
  {
    slug: "priority-queues-fair-scheduling",
    term: "Priority queues & fair scheduling",
    aka: ["weighted fair queueing", "per-tenant fairness", "deficit round robin", "priority lanes", "queue starvation"],
    domain: "backend-apis-architecture",
    short: "Separate urgent work from bulk work and share workers fairly across tenants so no one starves the rest.",
    definition: "A single first-in, first-out queue serves work in arrival order, so one tenant's bulk import can delay every other tenant's password-reset email by an hour or more. Strict priority lanes fix urgency but can starve low-priority work indefinitely when high-priority traffic is steady. Fair scheduling, such as per-tenant sub-queues served round robin or weighted deficit round robin, guarantees each active tenant a share of workers no matter how much it enqueued, and combines with a few priority classes and per-tenant concurrency caps. Scheduler cost grows with the number of queues, so designs usually shard tenants into a bounded set of lanes or use a database query that picks the next job per tenant.",
    voiceLineage: {
      primaryVoice: "Marc Brooker · Fairness & Isolation",
      voiceId: "leach-brooker",
      traditionNote: "Reflects the multi-tenant operator's concern that shared capacity must degrade fairly, so one customer's burst becomes that customer's delay and nobody else's outage."
    },
    typicalValues: [
      "Two to four priority classes (interactive, standard, bulk) rather than dozens.",
      "Per-tenant caps of a few concurrent workers, or a small share of the pool, for bulk work.",
      "Aging that promotes a waiting low-priority job one class after 10–30 minutes to prevent starvation."
    ],
    implementationNotes: [
      "Assign the priority class at enqueue time from the action type, never from a flag the caller sets.",
      "Serve tenants round robin within each class and cap any single tenant's in-flight jobs.",
      "Reserve a minimum share of workers for each class so bulk work always makes progress.",
      "Measure queue wait per tenant and per class, since global averages hide the starved minority."
    ],
    antiPatterns: [
      "One FIFO queue shared by interactive and bulk jobs.",
      "Strict priority with no aging, so low-priority jobs never run on a busy day.",
      "Letting clients set their own priority.",
      "Watching only the average queue time, which looks fine while small tenants wait hours."
    ],
    triggerPhrases: [
      "one customer's import delays everyone",
      "noisy neighbor in the job queue",
      "password reset emails delayed by bulk jobs",
      "fair scheduling across tenants",
      "low priority jobs never run",
      "priority queue for background jobs"
    ],
    companionTerms: ["competing-consumers-work-stealing", "load-shedding-admission-control"],
    relatedTerms: ["multi-tenant-noisy-neighbor-isolation", "token-bucket-rate-limiting", "multi-tenant-isolation-modeling", "backpressure"],
    promptRule: "Route background work into a few server-assigned priority classes, serve tenants fairly within each class with per-tenant caps, and age low-priority work to prevent starvation.",
    promptAvoid: "one shared FIFO for interactive and bulk work, strict priority without aging and caller-set priorities.",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "Tenant A starts a bulk import while B sends password resets and C runs report exports, all on one worker pool. Illustrative waits under three scheduling policies.",
      rowLabels: ["Tenant A bulk import", "Tenant B password resets", "Tenant C report exports"],
      colLabels: ["p50 queue wait", "p99 queue wait", "Share of workers"],
      colorScale: "status",
      modes: [
        {
          id: "fifo",
          label: "Single FIFO queue",
          cells: [
            [
              { value: 40, display: "40 min", detail: "Its own backlog." },
              { value: 80, display: "80 min", detail: "Its own backlog." },
              { value: 92, display: "92%", detail: "Arrival order hands A almost every worker." }
            ],
            [
              { value: 38, display: "38 min", detail: "Resets queue behind thousands of import rows.", state: "warn" },
              { value: 79, display: "79 min", detail: "Users give up and request another reset.", state: "warn" },
              { value: 3, display: "3%", detail: "Only what slips in between import jobs." }
            ],
            [
              { value: 39, display: "39 min", detail: "Exports wait behind the import too.", state: "warn" },
              { value: 80, display: "80 min", detail: "Scheduled reports arrive late.", state: "warn" },
              { value: 5, display: "5%", detail: "Starved by arrival order." }
            ]
          ],
          summaryReadout: { label: "Password reset p99", value: "79 min" }
        },
        {
          id: "strict-priority",
          label: "Strict priority: resets, then exports, then imports",
          cells: [
            [
              { value: 50, display: "50 min", detail: "Runs only when nothing else is queued." },
              { value: 240, display: "4 h", detail: "Starved during the afternoon peak.", state: "warn" },
              { value: 85, display: "85%", detail: "Leftover capacity only." }
            ],
            [
              { value: 0.03, display: "2 s", detail: "Always served first." },
              { value: 0.08, display: "5 s", detail: "Fast." },
              { value: 5, display: "5%", detail: "Small, steady volume." }
            ],
            [
              { value: 1, display: "1 min", detail: "Second priority." },
              { value: 3, display: "3 min", detail: "Fine." },
              { value: 10, display: "10%", detail: "Served ahead of imports." }
            ]
          ],
          summaryReadout: { label: "Bulk import p99", value: "4 h (starved at peak)" }
        },
        {
          id: "fair",
          label: "Per-tenant fair scheduling + priority classes",
          cells: [
            [
              { value: 55, display: "55 min", detail: "Its own backlog, worked steadily within a per-tenant cap." },
              { value: 95, display: "95 min", detail: "The import takes longer but never stalls." },
              { value: 70, display: "70%", detail: "Uses all capacity the others leave idle." }
            ],
            [
              { value: 0.03, display: "2 s", detail: "Interactive class with a reserved share." },
              { value: 0.07, display: "4 s", detail: "Unaffected by the import." },
              { value: 5, display: "5%", detail: "Its fair share covers its demand." }
            ],
            [
              { value: 0.33, display: "20 s", detail: "Round robin gives C a turn every cycle." },
              { value: 0.83, display: "50 s", detail: "Predictable." },
              { value: 25, display: "25%", detail: "Its fair share while active." }
            ]
          ],
          summaryReadout: { label: "Password reset p99", value: "4 s, imports still progressing" }
        }
      ]
    }
  },
  {
    slug: "composite-index-leftmost-prefix",
    term: "Composite indexes & the leftmost-prefix rule",
    aka: ["multicolumn index", "leftmost prefix", "index column order", "compound index", "equality-then-range ordering"],
    domain: "backend-apis-architecture",
    short: "A B-tree on (a, b, c) helps filters on a, then b, then c in order; put equality columns first, the range column last.",
    definition: "A composite B-tree index sorts rows by its first column, then by the second within equal first values, and so on, so it can seek directly only when a query constrains a leftmost prefix of its columns. An index on (tenant_id, status, created_at) serves WHERE tenant_id = $1 AND status = $2 ORDER BY created_at efficiently, but a query filtering only on status must scan the whole index or the table. The usual ordering rule is equality predicates first, then the range or sort column, because after a range condition the remaining columns are no longer sorted within the scanned slice. Each extra index speeds some reads and slows every write, so indexes should come from real query patterns and be pruned when unused.",
    voiceLineage: {
      primaryVoice: "Brandur Leach · Postgres Indexing",
      voiceId: "leach-brooker",
      traditionNote: "Comes from the application-developer school of database performance, which holds that the people writing queries should design the indexes that serve them."
    },
    typicalValues: [
      "Three to five columns at most in a composite index on an OLTP table.",
      "Each additional index adds write work to every INSERT and to UPDATEs that touch its columns.",
      "pg_stat_user_indexes.idx_scan stuck at 0 for weeks flags an index worth dropping."
    ],
    implementationNotes: [
      "Order columns as equality filters first, then the range or ORDER BY column, in the sort direction the query needs.",
      "Confirm with EXPLAIN (ANALYZE, BUFFERS) that the plan uses the index with the expected Index Cond rather than a Filter.",
      "Put tenant_id first on multi-tenant tables, since nearly every query constrains it.",
      "Drop indexes made redundant by a wider index that shares their leading columns."
    ],
    antiPatterns: [
      "One single-column index per column, hoping the planner combines them for every query.",
      "Putting the range column first, as in (created_at, tenant_id), so a tenant filter scans the whole date range.",
      "Adding an index for every slow query without checking the existing ones, multiplying write cost.",
      "Wrapping the indexed column in a function, such as lower(email), without a matching expression index."
    ],
    triggerPhrases: [
      "query is slow even though there is an index",
      "which column order for a composite index",
      "index not used by the query",
      "multi column index in postgres",
      "seq scan despite an index",
      "index on created_at",
      "composite index",
      "leftmost prefix"
    ],
    companionTerms: ["covering-index-index-only-scan", "keyset-cursor-pagination"],
    relatedTerms: ["partition-pruning", "n-plus-one-query-problem", "multi-tenant-row-level-security", "mvcc-bloat-autovacuum-tuning", "primary-key"],
    promptRule: "Design composite indexes from real queries with equality columns first and the range or sort column last, and verify the Index Cond with EXPLAIN ANALYZE.",
    promptAvoid: "range-first column order, piles of single-column indexes and functions on indexed columns without expression indexes.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "A 40-million-row orders table with one composite index. Whether a query can seek depends on which leading columns it constrains.",
      leftTable: {
        name: "orders indexes (40M rows)",
        columns: ["index", "columns"],
        rows: [
          ["orders_pkey", "(id)"],
          ["orders_tenant_status_created", "(tenant_id, status, created_at)"]
        ]
      },
      modes: [
        {
          id: "full-prefix",
          label: "Tenant + status, newest first",
          sqlSnippet: "EXPLAIN ANALYZE SELECT id FROM orders\nWHERE tenant_id = 42 AND status = 'open'\nORDER BY created_at DESC LIMIT 50;",
          outputColumns: ["plan node", "detail"],
          outputRows: [
            ["Limit", "rows=50"],
            ["Index Scan Backward", "orders_tenant_status_created; Index Cond: tenant_id = 42 AND status = 'open'"]
          ],
          status: "ok",
          metricReadout: { label: "Execution time", value: "0.4 ms, no sort step" }
        },
        {
          id: "skip-leading",
          label: "Status only (leading column skipped)",
          sqlSnippet: "EXPLAIN ANALYZE SELECT id FROM orders\nWHERE status = 'open'\nORDER BY created_at DESC LIMIT 50;",
          outputColumns: ["plan node", "detail"],
          outputRows: [
            ["Limit", "rows=50"],
            ["Sort", "created_at DESC"],
            ["Seq Scan", "orders; Filter: status = 'open'; Rows Removed by Filter: 38,100,000"]
          ],
          status: "error",
          metricReadout: { label: "Execution time", value: "9.8 s" },
          highlightRows: [2]
        },
        {
          id: "range-gap",
          label: "Tenant + date range, skipping status",
          sqlSnippet: "EXPLAIN ANALYZE SELECT id FROM orders\nWHERE tenant_id = 42\n  AND created_at >= now() - interval '7 days';",
          outputColumns: ["plan node", "detail"],
          outputRows: [
            ["Index Scan", "orders_tenant_status_created; Index Cond: tenant_id = 42 AND created_at >= …"],
            ["(cost)", "created_at is checked inside every status group, so all of tenant 42's entries are read"]
          ],
          status: "warn",
          metricReadout: { label: "Index entries read", value: "180,000 for 2,100 matching rows" },
          highlightRows: [1]
        },
        {
          id: "right-order",
          label: "Add (tenant_id, created_at) for the date query",
          sqlSnippet: "CREATE INDEX CONCURRENTLY orders_tenant_created\n  ON orders (tenant_id, created_at);\nEXPLAIN ANALYZE SELECT id FROM orders\nWHERE tenant_id = 42 AND created_at >= now() - interval '7 days';",
          outputColumns: ["plan node", "detail"],
          outputRows: [["Index Scan", "orders_tenant_created; Index Cond: tenant_id = 42 AND created_at >= …"]],
          status: "ok",
          metricReadout: { label: "Index entries read", value: "2,100" }
        }
      ]
    }
  },
  {
    slug: "covering-index-index-only-scan",
    term: "Covering indexes & index-only scans",
    aka: ["INCLUDE columns", "index-only scan", "heap fetches", "visibility map", "covering index"],
    domain: "backend-apis-architecture",
    short: "If an index holds every column a query needs, Postgres can skip the table, but only for pages marked all-visible.",
    definition: "A covering index contains every column a query reads, either as key columns or as non-key payload added with INCLUDE, so the database can answer from the index without visiting the table rows. In Postgres this shows up as an Index Only Scan, but under MVCC the index alone cannot say whether a row version is visible, so each lookup checks the visibility map and fetches the heap page unless vacuum has marked that page all-visible. A hot table with frequent updates and lagging vacuum therefore shows many Heap Fetches and loses most of the benefit. INCLUDE columns widen the index and add write cost, so covering indexes suit hot, narrow read paths rather than every query.",
    voiceLineage: {
      primaryVoice: "Brandur Leach · Postgres Index-Only Scans",
      voiceId: "leach-brooker",
      traditionNote: "Reflects the Postgres-practitioner habit of reading EXPLAIN (ANALYZE, BUFFERS) output to see where I/O actually goes before reaching for caches or bigger hardware."
    },
    typicalValues: [
      "Judge Heap Fetches against rows scanned, recent writes and query time. Updates clear all-visible bits.",
      "INCLUDE payloads of one to three small columns; wide text belongs in the table.",
      "Index-only scans often cut buffer reads 5–50× on hot list endpoints."
    ],
    implementationNotes: [
      "Use CREATE INDEX … (key columns) INCLUDE (payload columns) so payload affects neither sort order nor uniqueness.",
      "Check EXPLAIN (ANALYZE, BUFFERS) for Index Only Scan and its Heap Fetches count.",
      "Tune autovacuum on hot tables so the visibility map keeps up, or index-only scans quietly degrade.",
      "Keep SELECT lists to covered columns. One uncovered column rules out an index-only scan with that index."
    ],
    antiPatterns: [
      "SELECT * on the endpoint a covering index was built for.",
      "Large text or JSON columns in INCLUDE, bloating the index toward the size of the table.",
      "Expecting index-only scans on a heavily updated table whose vacuum is lagging.",
      "Covering indexes for rare queries, paying write cost on every insert for little gain."
    ],
    triggerPhrases: [
      "index only scan heap fetches",
      "include columns in a postgres index",
      "covering index",
      "query still reads the table despite the index",
      "reduce buffer reads on a list endpoint",
      "visibility map and index only scans"
    ],
    companionTerms: ["composite-index-leftmost-prefix", "mvcc-bloat-autovacuum-tuning"],
    relatedTerms: ["keyset-cursor-pagination", "n-plus-one-query-problem", "result-cache-vs-disk-cache", "http-db-connection-pooling"],
    promptRule: "Cover hot, narrow read paths with INCLUDE columns, select only covered columns, and check recent writes and vacuum progress when Heap Fetches are costly.",
    promptAvoid: "SELECT * against covering indexes, wide INCLUDE payloads and index-only plans on tables whose vacuum lags.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "A tenant's recent order totals, 500 rows per page. The same query under four index and vacuum states, read from EXPLAIN (ANALYZE, BUFFERS).",
      leftTable: {
        name: "columns the query reads",
        columns: ["column", "role"],
        rows: [
          ["tenant_id", "filter"],
          ["created_at", "sort"],
          ["total_cents", "selected"]
        ]
      },
      modes: [
        {
          id: "plain-index",
          label: "Index on (tenant_id, created_at)",
          sqlSnippet: "EXPLAIN (ANALYZE, BUFFERS)\nSELECT created_at, total_cents FROM orders\nWHERE tenant_id = 42\nORDER BY created_at DESC LIMIT 500;",
          outputColumns: ["plan", "shared buffers read", "heap fetches"],
          outputRows: [["Index Scan using orders_tenant_created", 512, "every row read from the table"]],
          status: "warn",
          metricReadout: { label: "Execution time", value: "6.1 ms" }
        },
        {
          id: "covering",
          label: "INCLUDE (total_cents), table freshly vacuumed",
          sqlSnippet: "CREATE INDEX CONCURRENTLY orders_tenant_created_incl\n  ON orders (tenant_id, created_at) INCLUDE (total_cents);\n-- same query",
          outputColumns: ["plan", "shared buffers read", "heap fetches"],
          outputRows: [["Index Only Scan using orders_tenant_created_incl", 9, 0]],
          status: "ok",
          metricReadout: { label: "Execution time", value: "0.3 ms" }
        },
        {
          id: "stale-visibility",
          label: "Same index, vacuum lagging after a bulk update",
          sqlSnippet: "-- 2M rows updated an hour ago; autovacuum has not reached them\n-- same query",
          outputColumns: ["plan", "shared buffers read", "heap fetches"],
          outputRows: [["Index Only Scan using orders_tenant_created_incl", 470, 488]],
          status: "warn",
          metricReadout: { label: "Execution time", value: "5.4 ms (heap fetches erase most of the gain)" },
          highlightRows: [0]
        },
        {
          id: "select-star",
          label: "Covering index, but the endpoint selects *",
          sqlSnippet: "SELECT * FROM orders\nWHERE tenant_id = 42\nORDER BY created_at DESC LIMIT 500;",
          outputColumns: ["plan", "shared buffers read", "heap fetches"],
          outputRows: [["Index Scan using orders_tenant_created_incl", 515, "every row read from the table"]],
          status: "warn",
          metricReadout: { label: "Execution time", value: "6.3 ms" },
          highlightRows: [0]
        }
      ]
    }
  },
  {
    slug: "mvcc-bloat-autovacuum-tuning",
    term: "MVCC bloat & autovacuum tuning",
    aka: ["table bloat", "dead tuples", "autovacuum scale factor", "xmin horizon", "vacuum lag"],
    domain: "backend-apis-architecture",
    short: "Updates leave dead row versions for vacuum to reclaim; default thresholds and long transactions let tables bloat.",
    definition: "Postgres implements MVCC by writing a new row version on every UPDATE and marking the old one dead, and DELETE likewise leaves dead tuples behind until vacuum reclaims the space. Autovacuum starts on a table once dead tuples exceed a threshold plus a scale factor times the row count, which by default means 20% of the table, so a 500-million-row table collects 100 million dead tuples before it is cleaned. Vacuum can only remove versions older than the oldest snapshot still in use, so a long-running transaction, an abandoned idle-in-transaction session or a stale replication slot pins the xmin horizon and lets bloat grow everywhere. Bloat slows scans, inflates indexes and defeats index-only scans, and undoing it afterwards takes pg_repack or a table rewrite.",
    voiceLineage: {
      primaryVoice: "Brandur Leach · Postgres MVCC",
      voiceId: "leach-brooker",
      traditionNote: "Follows the Postgres operations tradition that treats vacuum as part of application design, because the update patterns and transaction lengths chosen in code decide whether it can keep up."
    },
    typicalValues: [
      "Defaults of autovacuum_vacuum_scale_factor 0.2 and autovacuum_vacuum_threshold 50; large hot tables often use 0.01–0.05.",
      "idle_in_transaction_session_timeout of 30 s to a few minutes so abandoned sessions cannot pin the horizon.",
      "Dead tuples above 10–20% of live tuples on a hot table signal that vacuum is falling behind."
    ],
    implementationNotes: [
      "Set per-table autovacuum_vacuum_scale_factor and a higher autovacuum_vacuum_cost_limit on large, frequently updated tables.",
      "Alert on the age of the oldest open transaction and on inactive replication slots, since both block cleanup.",
      "Encourage HOT updates by leaving fillfactor headroom and not indexing frequently updated columns.",
      "Partition append-heavy tables by time and drop old partitions instead of deleting rows one by one."
    ],
    antiPatterns: [
      "Hours-long analytics queries on the primary, holding back vacuum for every table.",
      "Queue tables that update and delete rows all day under default autovacuum settings.",
      "Disabling autovacuum on a table because it competes for I/O.",
      "Bulk DELETE of old rows instead of dropping partitions, leaving huge dead space behind."
    ],
    triggerPhrases: [
      "postgres table bloat",
      "autovacuum is not keeping up",
      "dead tuples keep growing",
      "long running transaction blocking vacuum",
      "queue table keeps getting slower",
      "database size growing while row count is flat"
    ],
    companionTerms: ["covering-index-index-only-scan", "soft-delete-vs-tombstone-archival"],
    relatedTerms: ["vacuum-snapshot-expiration", "optimistic-vs-pessimistic-locking", "zero-downtime-schema-migration", "write-ahead-log"],
    promptRule: "Tune autovacuum per hot table, cap idle-in-transaction and long-running transactions, watch replication slots, and drop time partitions instead of bulk deleting.",
    promptAvoid: "default autovacuum on large churny tables, long transactions on the primary and disabling autovacuum.",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "Three hot tables under default autovacuum, tuned per-table settings, and tuned settings with one session left idle in a transaction for six hours. Illustrative values.",
      rowLabels: ["orders (500M rows, steady updates)", "jobs queue (2M rows, constant churn)", "sessions (1M rows, frequent updates)"],
      colLabels: ["Dead tuples before vacuum starts", "Table bloat", "p95 query latency"],
      colorScale: "status",
      modes: [
        {
          id: "defaults",
          label: "Default autovacuum (scale factor 0.2)",
          cells: [
            [
              { value: 100000000, display: "100 M", detail: "20% of 500 million rows must die before cleanup begins.", state: "warn" },
              { value: 38, display: "38%", detail: "Long gaps between vacuums leave space that new rows scatter into.", state: "warn" },
              { value: 48, display: "48 ms", detail: "Scans read far more pages than live data needs.", state: "warn" }
            ],
            [
              { value: 400000, display: "400 K", detail: "Every claimed and finished job leaves dead tuples.", state: "warn" },
              { value: 55, display: "55%", detail: "The claim query wades through dead rows.", state: "warn" },
              { value: 35, display: "35 ms", detail: "Job pickup slows as the table bloats.", state: "warn" }
            ],
            [
              { value: 200000, display: "200 K", detail: "Moderate churn." },
              { value: 25, display: "25%", detail: "Noticeable but tolerable.", state: "warn" },
              { value: 4, display: "4 ms", detail: "Small table, still fast." }
            ]
          ],
          summaryReadout: { label: "Tables above 20% bloat", value: "3 of 3" }
        },
        {
          id: "tuned",
          label: "Per-table scale factors and a higher cost limit",
          cells: [
            [
              { value: 5000000, display: "5 M", detail: "Scale factor 0.01 starts vacuum twenty times sooner." },
              { value: 6, display: "6%", detail: "Freed space is reused promptly." },
              { value: 12, display: "12 ms", detail: "Pages hold mostly live rows." }
            ],
            [
              { value: 20000, display: "20 K", detail: "Scale factor 0.01 plus a raised cost limit keeps pace with churn." },
              { value: 8, display: "8%", detail: "Claim queries stay on a compact table." },
              { value: 3, display: "3 ms", detail: "Fast pickup." }
            ],
            [
              { value: 50000, display: "50 K", detail: "Scale factor 0.05." },
              { value: 7, display: "7%", detail: "Healthy." },
              { value: 2, display: "2 ms", detail: "Healthy." }
            ]
          ],
          summaryReadout: { label: "Tables above 20% bloat", value: "0 of 3" }
        },
        {
          id: "pinned",
          label: "Tuned, but one session idles in a transaction for 6 hours",
          cells: [
            [
              { value: 210000000, display: "vacuum runs, removes 0", detail: "Every dead tuple is newer than the open transaction's snapshot.", state: "warn" },
              { value: 45, display: "45%", detail: "Tuning cannot help while the horizon is pinned.", state: "warn" },
              { value: 60, display: "60 ms", detail: "Worse than defaults.", state: "warn" }
            ],
            [
              { value: 1500000, display: "vacuum runs, removes 0", detail: "The busiest table suffers first.", state: "warn" },
              { value: 90, display: "90%", detail: "Almost every page is dead space.", state: "warn" },
              { value: 120, display: "120 ms", detail: "Job pickup slows to a crawl.", state: "warn" }
            ],
            [
              { value: 600000, display: "vacuum runs, removes 0", detail: "Cleanup blocked database-wide.", state: "warn" },
              { value: 40, display: "40%", detail: "Bloat everywhere.", state: "warn" },
              { value: 9, display: "9 ms", detail: "Degraded.", state: "warn" }
            ]
          ],
          summaryReadout: { label: "Tables above 20% bloat", value: "3 of 3 (one session blocks vacuum)" }
        }
      ]
    }
  },
  {
    slug: "read-replica-routing-staleness",
    term: "Read replica routing & staleness budgets",
    aka: ["replica lag routing", "read-your-writes routing", "LSN-aware reads", "bounded staleness", "primary pinning"],
    domain: "backend-apis-architecture",
    short: "Send reads to replicas only when they tolerate lag, and pin users to the primary or wait for replay after writes.",
    definition: "Asynchronous read replicas apply the primary's write-ahead log anywhere from milliseconds to minutes behind, so a read routed to a replica can miss data the same user wrote a moment earlier. A routing policy decides per query which staleness is acceptable: dashboards and search tolerate seconds, while the page shown right after a save must reflect it. Common techniques are pinning a session to the primary for a short window after any write, recording the write's log position and reading from a replica only once it has replayed past it, or excluding replicas whose measured lag exceeds a budget. Replica lag spikes during bulk writes, vacuum and long replica queries, so the policy must fail toward the primary rather than toward stale data.",
    voiceLineage: {
      primaryVoice: "Martin Kleppmann · Replication Lag",
      voiceId: "martin-kleppmann",
      traditionNote: "Draws on the distributed-data treatment of replication consistency, which names guarantees such as read-your-writes so applications can ask for exactly the staleness they can tolerate."
    },
    typicalValues: [
      "Typical async replica lag of 10–500 ms, spiking to minutes during bulk loads or long replica queries.",
      "Primary pinning windows of 1–10 s after a user's last write.",
      "Staleness budgets of 1–5 s for user-facing reads and 30–300 s for reporting."
    ],
    implementationNotes: [
      "Classify queries by staleness tolerance in the data access layer, not ad hoc at each call site.",
      "After a write, keep pg_current_wal_lsn() in the session and route reads only to replicas whose pg_last_wal_replay_lsn() has passed it.",
      "Take a replica out of rotation when its lag exceeds the budget and route to the primary, with primary capacity planned for that.",
      "Export replica lag as a metric with alerts, and set hot_standby_feedback and replica query timeouts deliberately."
    ],
    antiPatterns: [
      "Round-robin routing of every SELECT to replicas, so users do not see what they just saved.",
      "Redirecting after a POST to a page that reads from a replica.",
      "Falling back to an even staler replica when the preferred one lags.",
      "Assuming replica lag is constant and never measuring it."
    ],
    triggerPhrases: [
      "user doesn't see their update after saving",
      "read replica returned stale data",
      "route reads to replicas",
      "replica lag spikes",
      "read your writes with replicas",
      "offload reads from the primary"
    ],
    companionTerms: ["http-db-connection-pooling", "cqrs-read-write-separation"],
    relatedTerms: ["replication-lag-read-your-writes", "read-after-write-consistency", "client-cache-stale-while-revalidate", "load-shedding-admission-control", "database-sharding-shard-key"],
    promptRule: "Route each read by its staleness tolerance: primary or LSN-gated replicas after a user's write, lag-budgeted replicas otherwise, and fail toward the primary.",
    promptAvoid: "blind round-robin of all reads to replicas and post-write redirects that read from a lagging replica.",
    demoConfig: {
      archetype: "architecture-tradeoff-dial",
      caption: "Four read-routing policies for a Postgres primary with two async replicas, scored on offload, read-your-writes, simplicity and behavior during lag spikes.",
      axes: ["Primary offload", "Read-your-writes correctness", "Implementation simplicity", "Behavior under lag spikes"],
      options: [
        { id: "all-primary", label: "All reads on the primary", scores: [0, 100, 100, 70], bestFor: "Apps whose primary has ample headroom for every read.", avoidWhen: "Read traffic is several times what the primary can serve." },
        { id: "round-robin", label: "Round-robin all reads to replicas", scores: [100, 10, 90, 10], bestFor: "Search, analytics and reporting endpoints that tolerate seconds of staleness.", avoidWhen: "Any page shown right after the user writes." },
        { id: "sticky-window", label: "Pin to primary for 5 s after a write", scores: [80, 85, 70, 60], bestFor: "Typical web apps where a user's own recent writes must show up.", avoidWhen: "One user's writes must be visible to other users immediately." },
        { id: "lsn-aware", label: "LSN-aware replica selection", scores: [85, 100, 35, 80], bestFor: "High-read apps that need exact read-your-writes without over-pinning to the primary.", avoidWhen: "The driver or proxy cannot carry a log position per session." }
      ],
      presets: [
        { id: "early", label: "Early-stage app, primary at 30% CPU", recommendedOptionId: "all-primary", rationale: "No offload is needed yet, so the simplest and always-correct policy wins." },
        { id: "reporting", label: "Reporting and search endpoints", recommendedOptionId: "round-robin", rationale: "Seconds of staleness are fine and these queries are the heaviest, so push all of them off the primary." },
        { id: "saas", label: "SaaS app, ten reads per write", recommendedOptionId: "sticky-window", rationale: "Most reads go to replicas, and a short pin after each write covers the save-then-view path with little code." },
        { id: "marketplace", label: "Large marketplace, sellers must see edits at once", recommendedOptionId: "lsn-aware", rationale: "Exact read-your-writes and good behavior under lag justify the extra plumbing at this scale." }
      ]
    }
  },
  {
    slug: "soft-delete-vs-tombstone-archival",
    term: "Soft deletes vs. archive tables",
    aka: ["deleted_at column", "soft delete", "archive table", "tombstone record", "logical delete"],
    domain: "backend-apis-architecture",
    short: "A deleted_at flag keeps dead rows in every query's path; moving them to an archive table keeps live tables honest.",
    definition: "Soft deletion marks rows with a deleted_at timestamp instead of removing them, which makes undo and auditing easy but obliges every query, join, unique constraint and foreign key to remember the flag. Forgotten filters leak deleted data into APIs and reports, unique constraints block re-creating a deleted email unless they are made partial, and the table and its indexes keep growing with rows nobody reads. The alternative is to hard-delete from the live table and copy the row, often as JSON, into an archive table in the same transaction, keeping undo and audit without touching live queries. Erasure requests and retention rules may require purging archived data too, so retention has to be designed either way.",
    voiceLineage: {
      primaryVoice: "Brandur Leach · Soft Deletion",
      voiceId: "leach-brooker",
      traditionNote: "Reflects the Postgres-practitioner skepticism of soft-delete flags, favoring designs where the live schema's constraints and foreign keys stay truthful without every query remembering a filter."
    },
    typicalValues: [
      "Archived rows kept 30–90 days for undo, longer only where audit or legal holds require it.",
      "Partial unique indexes such as UNIQUE (email) WHERE deleted_at IS NULL when soft deletes are kept.",
      "Soft-deleted rows often reach 20–60% of long-lived tables that never purge."
    ],
    implementationNotes: [
      "If you keep soft deletes, apply the filter centrally with a view, an ORM default scope or row-level security, and make unique indexes partial.",
      "For an archive table, run DELETE … RETURNING and insert the returned row into the archive in the same statement or transaction.",
      "Store archived rows as jsonb with table name, primary key and deletion time so later schema changes do not break the archive.",
      "Purge archived and soft-deleted personal data on schedule and on erasure requests."
    ],
    antiPatterns: [
      "A deleted_at column added late, with dozens of queries that never learned to filter on it.",
      "Full unique constraints on soft-deleted tables, so a user who deleted their account cannot sign up again.",
      "Foreign keys that still point at soft-deleted parents, so children look orphaned in some views and not in others.",
      "Soft-deleted personal data kept forever with no purge path."
    ],
    triggerPhrases: [
      "deleted records still showing up",
      "soft delete or hard delete",
      "unique constraint fails after a user deleted their account",
      "add a deleted_at column",
      "undo delete feature",
      "archive deleted rows"
    ],
    companionTerms: ["multi-tenant-row-level-security", "audit-log-tamper-evident-trail"],
    relatedTerms: ["soft-delete-tombstone-modeling", "data-retention-lifecycle", "change-feed-tombstone-handling", "mvcc-bloat-autovacuum-tuning"],
    promptRule: "Prefer hard delete plus an archive row written in the same transaction; if soft deletes stay, enforce the filter centrally and make unique indexes partial.",
    promptAvoid: "ad hoc deleted_at filters in every query, full unique constraints on soft-deleted tables and unpurged personal data.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "Ben deleted his account last month. A users table with a deleted_at column shows where soft deletes leak, and an archive table shows the alternative.",
      leftTable: {
        name: "users (soft-delete design)",
        columns: ["id", "email", "deleted_at"],
        rows: [
          [1, "ana@example.com", "NULL"],
          [2, "ben@example.com", "2026-02-11"],
          [3, "cy@example.com", "NULL"]
        ]
      },
      modes: [
        {
          id: "forgot-filter",
          label: "Admin export forgets the filter",
          sqlSnippet: "SELECT id, email FROM users ORDER BY id;",
          outputColumns: ["id", "email"],
          outputRows: [
            [1, "ana@example.com"],
            [2, "ben@example.com"],
            [3, "cy@example.com"]
          ],
          status: "error",
          metricReadout: { label: "Deleted users in the export", value: "1 (ben)" },
          highlightRows: [1]
        },
        {
          id: "re-signup",
          label: "Ben signs up again",
          sqlSnippet: "INSERT INTO users (email) VALUES ('ben@example.com');",
          outputColumns: ["result"],
          outputRows: [["ERROR: duplicate key value violates unique constraint users_email_key"]],
          status: "error",
          metricReadout: { label: "Re-signup", value: "blocked by the deleted row" },
          highlightRows: [0]
        },
        {
          id: "partial-unique",
          label: "Partial unique index + live_users view",
          sqlSnippet: "CREATE UNIQUE INDEX users_email_live ON users (email) WHERE deleted_at IS NULL;\nCREATE VIEW live_users AS SELECT * FROM users WHERE deleted_at IS NULL;\nSELECT id, email FROM live_users ORDER BY id;",
          outputColumns: ["id", "email"],
          outputRows: [
            [1, "ana@example.com"],
            [3, "cy@example.com"]
          ],
          status: "ok",
          metricReadout: { label: "Deleted rows leaked", value: "0, as long as every query uses the view" }
        },
        {
          id: "archive",
          label: "Hard delete + archive in one statement",
          sqlSnippet: "WITH gone AS (\n  DELETE FROM users WHERE id = 2 RETURNING *\n)\nINSERT INTO deleted_records (table_name, record_id, data)\nSELECT 'users', id, to_jsonb(gone) FROM gone;",
          outputColumns: ["live users", "archived"],
          outputRows: [[2, "users/2 as jsonb"]],
          status: "ok",
          metricReadout: { label: "Filters needed in live queries", value: "0" }
        }
      ]
    }
  },
  {
    slug: "multi-tenant-row-level-security",
    term: "PostgreSQL row-level security",
    aka: ["Postgres RLS policies", "tenant isolation", "SET LOCAL app.tenant_id", "shared-schema multi-tenancy"],
    domain: "backend-apis-architecture",
    short: "Enforce tenant isolation in Postgres policies keyed on a per-transaction setting, so one missing WHERE cannot leak.",
    definition: "In a shared-schema multi-tenant database every table carries a tenant_id, and relying on application code to add WHERE tenant_id = $1 to every query means one forgotten clause leaks another customer's data. Postgres row-level security attaches policies to tables, such as USING (tenant_id = current_setting('app.tenant_id')::bigint), so the database filters rows for every query the application role runs. The tenant must be set per transaction with SET LOCAL, because session-level settings survive on pooled connections and leak into the next request, and the application must connect as a role that neither owns the tables nor has BYPASSRLS. Policies add a predicate to every query, so tenant_id should lead the relevant indexes.",
    voiceLineage: {
      primaryVoice: "Brandur Leach · Postgres Row Security",
      voiceId: "leach-brooker",
      traditionNote: "Follows the defense-in-depth practice of pushing invariants into the database, so a tenant boundary holds even when a new query, script or ORM call forgets it."
    },
    typicalValues: [
      "One policy per table, typically FOR ALL with USING and WITH CHECK on tenant_id.",
      "The tenant applied with SET LOCAL inside each transaction, costing microseconds.",
      "Query overhead of a few percent when tenant_id leads the indexes, and far more when it does not."
    ],
    implementationNotes: [
      "Run ALTER TABLE … ENABLE ROW LEVEL SECURITY and FORCE ROW LEVEL SECURITY, and connect as a non-owner role without BYPASSRLS.",
      "Set the tenant with SET LOCAL app.tenant_id inside the request's transaction so a transaction-mode pooler cannot carry it to another client.",
      "Add WITH CHECK so inserts and updates cannot write rows into another tenant.",
      "Test every repository query as tenant A and assert that no tenant B rows come back."
    ],
    antiPatterns: [
      "Relying only on application WHERE clauses, so a new report query leaks every tenant's rows.",
      "Session-level SET app.tenant_id through a transaction-mode pooler, leaking a previous request's tenant.",
      "Connecting as the table owner or a superuser, which silently bypasses row-level security.",
      "Policies on a tenant_id that no index starts with, turning every query into a large scan."
    ],
    triggerPhrases: [
      "customer saw another customer's data",
      "tenant isolation in postgres",
      "row level security for multi tenant saas",
      "set tenant id per request",
      "rls with pgbouncer",
      "shared schema multi tenancy"
    ],
    companionTerms: ["http-db-connection-pooling", "rbac-abac-rebac-authorization"],
    relatedTerms: ["row-level-security-rls", "multi-tenant-isolation-modeling", "least-privilege-data-access", "composite-index-leftmost-prefix"],
    promptRule: "Enforce tenant isolation with forced Postgres RLS policies on tenant_id, set the tenant with SET LOCAL per transaction, and connect as a non-owner role without BYPASSRLS.",
    promptAvoid: "tenant filters only in application code, session-level settings behind a pooler and owner or superuser connections.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "A shared invoices table for tenants 7 and 9. A request for tenant 7 should never see invoice 201 or 202, whatever the query forgets.",
      leftTable: {
        name: "invoices",
        columns: ["id", "tenant_id", "amount_cents"],
        rows: [
          [101, 7, 12000],
          [102, 7, 4500],
          [201, 9, 88000],
          [202, 9, 1500]
        ]
      },
      modes: [
        {
          id: "app-filter-forgotten",
          label: "No RLS; new report query forgets the tenant filter",
          sqlSnippet: "-- connected as the table owner, tenant filtering left to app code\nSELECT id, tenant_id, amount_cents FROM invoices\nWHERE amount_cents > 4000;",
          outputColumns: ["id", "tenant_id", "amount_cents"],
          outputRows: [
            [101, 7, 12000],
            [102, 7, 4500],
            [201, 9, 88000]
          ],
          status: "error",
          metricReadout: { label: "Other tenants' rows shown to tenant 7", value: "1 (invoice 201)" },
          highlightRows: [2]
        },
        {
          id: "session-setting-pooler",
          label: "RLS, but a session-level SET behind a transaction pooler",
          sqlSnippet: "-- an earlier request for tenant 9 ran: SET app.tenant_id = '9';\n-- this tenant 7 request reuses that server connection and never sets it\nSELECT id, tenant_id, amount_cents FROM invoices;",
          outputColumns: ["id", "tenant_id", "amount_cents"],
          outputRows: [
            [201, 9, 88000],
            [202, 9, 1500]
          ],
          status: "error",
          metricReadout: { label: "Rows from the wrong tenant", value: "2 (stale setting from another request)" },
          highlightRows: [0, 1]
        },
        {
          id: "set-local",
          label: "Forced RLS + SET LOCAL per transaction, non-owner role",
          sqlSnippet: "BEGIN;\nSET LOCAL app.tenant_id = '7';\nSELECT id, tenant_id, amount_cents FROM invoices\nWHERE amount_cents > 4000; -- policy adds tenant_id = 7\nCOMMIT;",
          outputColumns: ["id", "tenant_id", "amount_cents"],
          outputRows: [
            [101, 7, 12000],
            [102, 7, 4500]
          ],
          status: "ok",
          metricReadout: { label: "Other tenants' rows returned", value: "0" }
        },
        {
          id: "tenant-unset",
          label: "Forced RLS, request forgets to set the tenant",
          sqlSnippet: "BEGIN;\n-- no SET LOCAL: the policy matches no rows (or errors), never another tenant's\nSELECT id, tenant_id, amount_cents FROM invoices;\nCOMMIT;",
          outputColumns: ["id", "tenant_id", "amount_cents"],
          outputRows: [],
          status: "ok",
          metricReadout: { label: "Rows returned without a tenant", value: "0 (fails closed)" }
        }
      ]
    }
  },
  {
    slug: "oauth2-pkce-token-rotation",
    term: "OAuth 2.0 PKCE & refresh token rotation",
    aka: ["PKCE", "authorization code flow", "refresh token rotation", "refresh token reuse detection", "OAuth 2.1"],
    domain: "backend-apis-architecture",
    short: "Public clients use the code flow with PKCE and rotate refresh tokens, so stolen codes are useless and reuse is caught.",
    definition: "Browser and mobile apps cannot keep a client secret, so the authorization code flow with PKCE has the client create a random code verifier, send only its SHA-256 hash with the authorization request, and present the verifier when exchanging the code for tokens, which makes an intercepted code useless to anyone else. The implicit flow, which returned access tokens directly in the redirect URL, is deprecated by current OAuth security guidance and dropped from the OAuth 2.1 draft. Access tokens should be short-lived, and refresh tokens for public clients should rotate: every refresh returns a new refresh token and invalidates the old one, and if a used token is presented again the server revokes the whole token family because one of the two holders must be an attacker. Redirect URIs must match a pre-registered list exactly.",
    voiceLineage: {
      primaryVoice: "Brandur Leach · OAuth Clients",
      voiceId: "leach-brooker",
      traditionNote: "Reflects the API-platform view that token design is about containing failure, so every credential should be short-lived, bound to its client and revocable as soon as theft is suspected."
    },
    typicalValues: [
      "Access tokens valid 5–15 minutes; refresh tokens valid days to weeks, with an idle timeout.",
      "Code verifiers of 43–128 high-entropy characters, sent with code_challenge_method S256.",
      "Authorization codes valid about 60 s and usable once."
    ],
    implementationNotes: [
      "Require PKCE with S256 for every client, confidential ones included, and reject the plain method.",
      "Store refresh tokens hashed and linked by a family id, and revoke the family when an already-rotated token is reused.",
      "Match redirect URIs exactly, with no wildcards or prefix matching.",
      "Allow a few seconds of grace for concurrent refreshes from the same client before treating reuse as theft."
    ],
    antiPatterns: [
      "The implicit flow or tokens in URL fragments, which leak through browser history, Referer headers and logs.",
      "Long-lived refresh tokens in a single-page app with no rotation or reuse detection.",
      "Wildcard or prefix-matched redirect URIs that let an attacker receive the authorization code.",
      "Refresh tokens kept in localStorage, where any injected script can read them."
    ],
    triggerPhrases: [
      "implement oauth login for a single page app",
      "pkce code verifier",
      "refresh token rotation",
      "stolen refresh token",
      "oauth implicit flow deprecated",
      "secure token storage in a mobile app"
    ],
    companionTerms: ["jwt-validation-revocation-pitfalls", "rbac-abac-rebac-authorization"],
    relatedTerms: ["service-account-oidc-workload-identity", "capability-based-ephemeral-tokens", "identity-stitching-anon-auth", "webhook-hmac-replay-protection"],
    promptRule: "Use the authorization code flow with PKCE (S256) for every client, exact redirect URI matching, short-lived access tokens and rotating refresh tokens with family revocation on reuse.",
    promptAvoid: "the implicit flow, long-lived unrotated refresh tokens, wildcard redirect URIs and tokens in localStorage.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "A single-page app signing users in to an orders API. PKCE makes an intercepted code worthless, and rotation turns a stolen refresh token into a revoked session.",
      nodes: [
        { id: "app", label: "single-page app", layer: "Client" },
        { id: "authorize", label: "/authorize redirect", layer: "Auth server" },
        { id: "token", label: "token endpoint", layer: "Auth server", defaultLatencyMs: 40 },
        { id: "family", label: "refresh token family store", layer: "Auth server" },
        { id: "api", label: "orders API", layer: "API" }
      ],
      edges: [
        { from: "app", to: "authorize" },
        { from: "authorize", to: "token" },
        { from: "token", to: "family" },
        { from: "token", to: "api" }
      ],
      scenarios: [
        {
          id: "implicit",
          label: "Implicit flow, token in the redirect URL",
          nodeStates: { app: "degraded", authorize: "failed", token: "skipped", family: "skipped", api: "degraded" },
          summaryMetric: { label: "Where the access token leaks", value: "browser history, Referer headers, proxy logs" },
          explanation: "The access token rides in the URL fragment, so anything that records URLs can replay it against the API until it expires."
        },
        {
          id: "pkce",
          label: "Code flow + PKCE, rotating refresh tokens",
          nodeStates: { app: "healthy", authorize: "healthy", token: "healthy", family: "healthy", api: "healthy" },
          summaryMetric: { label: "Value of an intercepted code", value: "none without the code verifier" },
          explanation: "The token endpoint checks that the verifier hashes to the challenge sent earlier, and each refresh issues a new refresh token while retiring the old one."
        },
        {
          id: "reuse",
          label: "Stolen refresh token used after the app rotated it",
          nodeStates: { app: "healthy", authorize: "healthy", token: "healthy", family: "degraded", api: "healthy" },
          summaryMetric: { label: "Sessions revoked", value: "the whole token family; the user signs in again" },
          explanation: "A token that was already rotated shows up again, so the server cannot tell which holder is legitimate and revokes every token in the family; the attacker's access ends within one access-token lifetime."
        }
      ]
    }
  },
  {
    slug: "jwt-validation-revocation-pitfalls",
    term: "JWT validation & revocation pitfalls",
    aka: ["JSON Web Token validation", "alg none attack", "JWKS key rotation", "JWT revocation", "audience claim check"],
    domain: "backend-apis-architecture",
    short: "Pin the algorithm and check signature, issuer, audience and expiry on every JWT; keep lifetimes short, revocation is hard.",
    definition: "A JWT is a signed, self-contained claim set, so a service can authorize a request without a database lookup, provided it validates the token strictly. Validation must pin the expected algorithm rather than trusting the token's alg header, which is how alg none and RS256-to-HS256 confusion attacks get through, then verify the signature with the issuer's JWKS key named by kid and check the iss, aud, exp and nbf claims with a small clock-skew allowance. Because nothing is looked up, a stolen or revoked token stays valid until it expires, so access tokens should live minutes rather than days, and urgent revocation needs a denylist of token ids or a per-user token version on sensitive routes. JWTs are signed, not encrypted, so payloads must not carry secrets or personal data the bearer should not see.",
    voiceLineage: {
      primaryVoice: "Brandur Leach · Token Authentication",
      voiceId: "leach-brooker",
      traditionNote: "Comes from API-security practice that treats every bearer token as a credential to validate exhaustively, with short lifetimes standing in for the revocation that stateless tokens cannot offer."
    },
    typicalValues: [
      "Access token lifetimes of 5–15 minutes and a clock-skew allowance of 30–60 s.",
      "JWKS cached for minutes to an hour and refreshed, at a limited rate, when an unknown kid arrives.",
      "Signing keys rotated every few months, with old public keys kept in the JWKS until their tokens expire."
    ],
    implementationNotes: [
      "Configure an explicit algorithm allowlist (for example only RS256 or EdDSA) and never let the token's alg header choose the verifier.",
      "Check aud against this service's own identifier so a token minted for another API is rejected.",
      "Keep a jti denylist or a per-user token version for logout, password changes and incident response.",
      "Use a well-maintained JOSE library rather than hand-parsing tokens."
    ],
    antiPatterns: [
      "Decoding the payload without verifying the signature, or verifying with whatever algorithm the header names.",
      "Skipping the audience check, so any token from the shared identity provider works on every service.",
      "Day-long or non-expiring access tokens with no revocation path.",
      "Putting personal data or internal secrets in a payload that any holder can base64-decode."
    ],
    triggerPhrases: [
      "validate a jwt in middleware",
      "jwt alg none",
      "revoke a jwt after logout",
      "jwks key rotation",
      "jwt audience check",
      "how long should access tokens last"
    ],
    companionTerms: ["oauth2-pkce-token-rotation", "rbac-abac-rebac-authorization"],
    relatedTerms: ["service-account-oidc-workload-identity", "webhook-hmac-replay-protection", "capability-based-ephemeral-tokens", "api-gateway-bff-aggregation", "single-sign-on"],
    promptRule: "Validate every JWT with a pinned algorithm allowlist, JWKS signature check by kid, and iss, aud, exp and nbf claims; keep access tokens short-lived with a jti denylist for revocation.",
    promptAvoid: "trusting the alg header, skipping audience checks, long-lived access tokens and secrets in JWT payloads.",
    demoConfig: {
      archetype: "schema-contract-validator",
      caption: "The orders API's JWT validation rules, and five tokens presented to it. Breaking means the validator must reject the token; the impact shows what a lax validator would allow.",
      baselineSchema: [
        { field: "header.alg", type: "string", required: true, constraint: "in allowlist: RS256" },
        { field: "header.kid", type: "string", required: true, constraint: "matches a key in the issuer JWKS" },
        { field: "iss", type: "URI", required: true, constraint: "equals https://auth.example.com/" },
        { field: "aud", type: "string or string[]", required: true, constraint: "includes orders-api" },
        { field: "exp", type: "NumericDate", required: true, constraint: "in the future, 60 s leeway" },
        { field: "jti", type: "string", required: false, constraint: "not on the revocation denylist" }
      ],
      mutations: [
        {
          id: "valid",
          label: "Fresh token from the issuer for orders-api",
          diffSummary: "all checks pass",
          severity: "compatible",
          failingChecks: [],
          downstreamImpact: "Accepted; the request proceeds with the token's subject and scopes."
        },
        {
          id: "alg-none",
          label: "Header alg: none, signature stripped",
          diffSummary: "~ alg none; empty signature; role claim set to admin",
          severity: "breaking",
          failingChecks: ["alg not in allowlist", "signature missing"],
          downstreamImpact: "A library that trusts the header would accept a forged admin token."
        },
        {
          id: "wrong-audience",
          label: "Valid token minted for billing-api",
          diffSummary: "~ aud = billing-api",
          severity: "breaking",
          failingChecks: ["aud does not include orders-api"],
          downstreamImpact: "Without the audience check, any token from the shared identity provider works against every service."
        },
        {
          id: "revoked",
          label: "Unexpired token for a user who logged out 2 minutes ago",
          diffSummary: "~ jti on the denylist",
          severity: "breaking",
          failingChecks: ["jti on the revocation denylist"],
          downstreamImpact: "With no denylist the token keeps working until exp, up to 15 more minutes."
        },
        {
          id: "unknown-kid",
          label: "Token signed with a newly rotated key",
          diffSummary: "~ kid not in the cached JWKS",
          severity: "warning",
          failingChecks: ["refresh the JWKS once, then verify"],
          downstreamImpact: "Rejecting without a refresh logs everyone out at each key rotation; refreshing on every unknown kid lets attackers hammer the identity provider."
        }
      ]
    }
  },
  {
    slug: "rbac-abac-rebac-authorization",
    term: "RBAC vs. ABAC vs. ReBAC authorization",
    aka: ["role-based access control", "attribute-based access control", "relationship-based access control", "Zanzibar-style authorization", "policy engine"],
    domain: "backend-apis-architecture",
    short: "Roles, attribute policies or relationship graphs: pick the authorization model your sharing rules actually need.",
    definition: "Role-based access control grants permissions to roles and roles to users, which is simple to audit but explodes into hundreds of roles once access depends on which project, team or document a user belongs to. Attribute-based access control evaluates policies over attributes of the user, resource, action and context, such as region, data classification or device, usually in a policy engine with rules written as code. Relationship-based access control, popularized by Google's Zanzibar paper, derives access from a graph of relationships such as a user being an editor of a folder that contains a document, which models sharing and inheritance naturally but needs a dedicated, consistently updated relationship store. Most products combine them, with coarse roles for staff functions, relationships for sharing and attributes for compliance, and enforce every decision server-side through one check.",
    voiceLineage: {
      primaryVoice: "Martin Fowler · Authorization Models",
      voiceId: "ousterhout-fowler",
      traditionNote: "Follows the enterprise-architecture habit of choosing a domain model that matches how the business really grants access, rather than bending every new sharing rule into an existing role table."
    },
    typicalValues: [
      "RBAC stays manageable up to a few dozen roles; past that, role explosion is the usual symptom.",
      "Authorization checks on the hot path budgeted at 1–10 ms, often with cached decisions or relationship lookups.",
      "Relationship stores commonly hold tens to hundreds of tuples per active user."
    ],
    implementationNotes: [
      "Put every decision behind one check(subject, action, resource) interface so the model can change without touching each handler.",
      "Enforce authorization in the service that owns the data, not only in the UI or the gateway.",
      "Write decision tests for each sharing rule, including denials, and run them in CI.",
      "Log every denied and every privileged decision with the inputs used, for audits and debugging."
    ],
    antiPatterns: [
      "Creating a new role for every customer-specific permission combination.",
      "Checking permissions only in the frontend or the gateway, so direct API calls bypass them.",
      "Admin checks scattered across hundreds of handlers with no central model.",
      "Adopting a relationship graph store before any sharing requirement needs one."
    ],
    triggerPhrases: [
      "users should only see documents shared with them",
      "role explosion",
      "rbac or abac",
      "zanzibar style permissions",
      "authorization model for a saas app",
      "fine grained permissions"
    ],
    companionTerms: ["multi-tenant-row-level-security", "audit-log-tamper-evident-trail"],
    relatedTerms: ["rbac-vs-abac", "least-privilege-data-access", "jwt-validation-revocation-pitfalls", "deep-modules-information-hiding", "single-sign-on"],
    promptRule: "Choose roles, attribute policies or relationship-based checks to match the product's real sharing rules, and enforce every decision server-side through one central check.",
    promptAvoid: "a role per permission combination, frontend-only permission checks and scattered ad hoc admin checks.",
    demoConfig: {
      archetype: "architecture-tradeoff-dial",
      caption: "Four authorization models scored on auditability, per-item sharing, context-aware rules and decision latency. Pick a product to see which model fits.",
      axes: ["Simplicity to audit", "Per-resource sharing", "Context-aware rules", "Decision latency"],
      options: [
        { id: "rbac", label: "RBAC (roles)", scores: [95, 20, 15, 95], bestFor: "Internal tools and admin consoles with a handful of job functions.", avoidWhen: "Users share individual documents or projects with each other." },
        { id: "acl", label: "Per-resource ACL table", scores: [70, 75, 10, 80], bestFor: "Moderate sharing needs without inheritance through folders or groups.", avoidWhen: "Permissions must flow through nested folders or teams." },
        { id: "abac", label: "ABAC policy engine", scores: [50, 45, 95, 70], bestFor: "Compliance rules on region, data classification or device posture.", avoidWhen: "Access is mostly about who shared what with whom." },
        { id: "rebac", label: "ReBAC relationship graph", scores: [45, 95, 50, 65], bestFor: "Collaboration products with folders, teams and per-item sharing.", avoidWhen: "A few roles already cover every case." }
      ],
      presets: [
        { id: "admin-console", label: "Internal admin console", recommendedOptionId: "rbac", rationale: "Five job functions map cleanly to roles that auditors can read in one table." },
        { id: "docs-product", label: "Docs product with nested folders and sharing", recommendedOptionId: "rebac", rationale: "Access inherits through folders and teams, which a relationship graph models directly." },
        { id: "regulated-data", label: "Health records restricted by region and clearance", recommendedOptionId: "abac", rationale: "Decisions depend on attributes of user, record and request context, which policies express best." }
      ]
    }
  },
  {
    slug: "ssrf-egress-allowlist-defense",
    term: "SSRF defense & egress allowlists",
    aka: ["server-side request forgery", "cloud metadata endpoint", "DNS rebinding", "egress proxy", "IMDSv2"],
    domain: "backend-apis-architecture",
    short: "When the server fetches user-supplied URLs, check resolved IPs and use an egress proxy, or attackers reach internal hosts.",
    definition: "Server-side request forgery happens when an attacker gets your server to make an HTTP request to a destination of their choosing, through features such as webhook URLs, link previews, PDF renderers or image imports, and uses your network position to reach internal services or the cloud metadata endpoint at 169.254.169.254, which can hand out credentials. String checks on the URL are easy to bypass with redirects, alternate IP encodings, IPv6 forms and hostnames that resolve to private addresses, including DNS rebinding that changes the answer between check and connect. Robust defenses resolve the hostname, reject private, loopback and link-local ranges, connect to the exact IP that was checked, refuse or re-validate redirects, and send all user-directed fetches through an egress proxy with its own allowlist. On AWS, requiring IMDSv2 session tokens blocks the classic metadata theft even when a bypass slips through.",
    voiceLineage: {
      primaryVoice: "Simon Willison · Egress Security",
      voiceId: "context-security-practitioners",
      traditionNote: "Comes from the practitioner security tradition that treats any feature fetching attacker-influenced URLs, including tools handed to LLM agents, as a confused deputy whose network reach must be fenced explicitly."
    },
    typicalValues: [
      "Blocked ranges include 10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16, 127.0.0.0/8, 169.254.0.0/16, ::1 and fc00::/7.",
      "Outbound fetch timeouts of 5–10 s and response size caps of a few MB for previews and imports.",
      "At most 3 redirects, each re-validated against the same address rules."
    ],
    implementationNotes: [
      "Resolve the hostname once, validate every returned address, and connect to that validated IP with the original Host header and SNI.",
      "Run user-directed fetches from an isolated worker or egress proxy with no route to internal networks.",
      "Allow only the http and https schemes and standard ports unless the feature needs more.",
      "Require IMDSv2 with a hop limit of 1 on cloud instances, and keep instance roles narrowly scoped."
    ],
    antiPatterns: [
      "Blocking the strings localhost and 169.254.169.254 and calling it done.",
      "Validating the hostname, then letting the HTTP client resolve it again and follow redirects freely.",
      "Running the fetcher on the same network and with the same cloud role as core services.",
      "Returning fetched bodies or detailed errors to the user, turning blind SSRF into data exfiltration."
    ],
    triggerPhrases: [
      "user supplied webhook url",
      "server side request forgery",
      "link preview fetches internal urls",
      "block requests to the metadata endpoint",
      "dns rebinding attack",
      "validate urls before fetching"
    ],
    companionTerms: ["request-body-size-streaming-limits", "webhook-hmac-replay-protection"],
    relatedTerms: ["sandbox-filesystem-network-egress", "prompt-injection-boundaries", "least-privilege-data-access", "service-account-oidc-workload-identity"],
    promptRule: "Fetch user-supplied URLs only after resolving and validating every IP, connect to the checked address, re-validate redirects, route through an egress proxy and require IMDSv2.",
    promptAvoid: "string blocklists, letting the HTTP client re-resolve or follow redirects freely, and fetchers with internal network access.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "A SaaS app sends webhooks to customer-supplied URLs. An attacker registers a hostname that later resolves to the cloud metadata address.",
      nodes: [
        { id: "input", label: "customer sets webhook URL", layer: "Input" },
        { id: "validator", label: "URL validator", layer: "API" },
        { id: "sender", label: "webhook sender", layer: "Worker", defaultLatencyMs: 300 },
        { id: "proxy", label: "egress proxy (IP allowlist)", layer: "Network" },
        { id: "endpoint", label: "customer endpoint", layer: "Internet" },
        { id: "metadata", label: "169.254.169.254 metadata", layer: "Internal" }
      ],
      edges: [
        { from: "input", to: "validator" },
        { from: "validator", to: "sender" },
        { from: "sender", to: "proxy" },
        { from: "proxy", to: "endpoint" },
        { from: "sender", to: "metadata" }
      ],
      scenarios: [
        {
          id: "no-checks",
          label: "No validation",
          nodeStates: { input: "healthy", validator: "skipped", sender: "healthy", proxy: "skipped", endpoint: "skipped", metadata: "failed" },
          summaryMetric: { label: "Exposed", value: "instance role credentials, echoed in the delivery log" },
          explanation: "The sender requests the metadata path directly from inside the VPC, and the delivery log shows the response body to the attacker."
        },
        {
          id: "string-blocklist",
          label: "String blocklist, beaten by DNS rebinding",
          nodeStates: { input: "healthy", validator: "degraded", sender: "healthy", proxy: "skipped", endpoint: "skipped", metadata: "failed" },
          summaryMetric: { label: "Bypass", value: "public IP at check time, 169.254.169.254 at connect" },
          explanation: "The validator resolves the attacker's hostname to a harmless address; seconds later the sender resolves it again and gets the metadata address."
        },
        {
          id: "egress-proxy",
          label: "Resolved-IP check + egress proxy",
          nodeStates: { input: "healthy", validator: "healthy", sender: "healthy", proxy: "healthy", endpoint: "healthy", metadata: "skipped" },
          summaryMetric: { label: "Internal destinations reachable", value: "0" },
          explanation: "The sender has no direct route out; the proxy connects only to the validated public IP and refuses private and link-local ranges, including after redirects."
        }
      ]
    }
  },
  {
    slug: "request-body-size-streaming-limits",
    term: "Request body limits & streaming uploads",
    aka: ["max body size", "413 Payload Too Large", "streaming multipart parsing", "presigned upload URL", "decompression bomb"],
    domain: "backend-apis-architecture",
    short: "Cap request bodies at the edge, stream big uploads instead of buffering, and send large files straight to object storage.",
    definition: "A server that reads whole request bodies into memory can be knocked over by a few concurrent large or slow uploads, and a small gzip or zip payload can expand to gigabytes when decompressed. Limits belong at several layers: a body size cap at the proxy or gateway that returns 413, per-route limits in the application, caps on JSON depth and array length, and timeouts for slow senders. Large files should be streamed to their destination in chunks with a running byte count, or better, uploaded by the client directly to object storage through a short-lived presigned URL so the API never carries the bytes. Decompressed size must be limited separately from compressed size.",
    voiceLineage: {
      primaryVoice: "Brandur Leach · API Hardening",
      voiceId: "leach-brooker",
      traditionNote: "Reflects the service-operator view that every input dimension, including size, depth and duration, needs an explicit bound, because unbounded inputs let one client consume everyone's capacity."
    },
    typicalValues: [
      "JSON API bodies capped at 100 KB–1 MB; upload routes at tens of MB, with larger files sent through presigned URLs.",
      "Body read timeouts of 10–60 s to stop slow-drip senders.",
      "Decompression ratio caps around 100:1 plus an absolute limit on decompressed size."
    ],
    implementationNotes: [
      "Set a global body limit at the edge (proxy or gateway) and tighter per-route limits in the application.",
      "Stream multipart uploads to disk or object storage with a running byte counter that aborts with 413 past the limit.",
      "On S3, use a presigned POST policy with content-length-range and Content-Type conditions, then verify the uploaded object.",
      "Bound JSON nesting depth, array lengths and string sizes in the parser or schema validator."
    ],
    antiPatterns: [
      "Reading the full body of an unbounded request into memory before checking anything.",
      "Trusting the Content-Length header without enforcing the limit on bytes actually read.",
      "Decompressing uploaded archives without checking expanded size, inviting zip bombs.",
      "Proxying multi-gigabyte files through API servers instead of direct-to-storage uploads."
    ],
    triggerPhrases: [
      "large uploads crash the server",
      "413 payload too large",
      "limit request body size",
      "upload files directly to s3",
      "zip bomb",
      "out of memory on file upload"
    ],
    companionTerms: ["ssrf-egress-allowlist-defense", "token-bucket-rate-limiting"],
    relatedTerms: ["load-shedding-admission-control", "batch-bulk-endpoint-partial-failure", "async-job-202-accepted-polling", "backpressure"],
    promptRule: "Enforce body size limits at the edge and per route, stream uploads with a byte counter, cap decompressed size and JSON depth, and use presigned URLs for large files.",
    promptAvoid: "buffering unbounded bodies, trusting Content-Length and proxying large files through API servers.",
    demoConfig: {
      archetype: "architecture-tradeoff-dial",
      caption: "Four ways to accept request bodies, scored on memory safety, simplicity, large-file support and the ability to validate before anything is stored.",
      axes: ["Memory safety", "Implementation simplicity", "Large-file support", "Validation before accepting"],
      options: [
        { id: "buffer", label: "Buffer the whole body, no limit", scores: [5, 100, 30, 80], bestFor: "Internal tools with trusted, tiny payloads.", avoidWhen: "Any route reachable by untrusted clients." },
        { id: "edge-limit", label: "Edge limit + buffer in the app", scores: [70, 85, 20, 85], bestFor: "JSON APIs with small, bounded payloads.", avoidWhen: "Uploads larger than a few MB." },
        { id: "stream", label: "Streaming parse with a byte counter", scores: [90, 50, 75, 60], bestFor: "Uploads of tens of MB that the service must inspect or transform as they arrive.", avoidWhen: "Multi-gigabyte files that would tie up API workers." },
        { id: "presigned", label: "Presigned direct-to-storage upload", scores: [100, 55, 100, 35], bestFor: "Large media and documents the API never needs to touch in flight.", avoidWhen: "The payload must be validated before anything is stored." }
      ],
      presets: [
        { id: "json-api", label: "JSON API, payloads under 1 MB", recommendedOptionId: "edge-limit", rationale: "A 1 MB cap at the gateway makes buffering safe, and full-body validation stays simple." },
        { id: "csv-import", label: "CSV import parsed row by row", recommendedOptionId: "stream", rationale: "Rows are validated as they stream in, with memory flat no matter how long the file is." },
        { id: "video", label: "User video uploads up to 5 GB", recommendedOptionId: "presigned", rationale: "Bytes go straight to object storage; the API issues the upload URL and any required form fields, then checks the object." }
      ]
    }
  },
  {
    slug: "audit-log-tamper-evident-trail",
    term: "Tamper-evident audit logs",
    aka: ["hash-chained audit log", "append-only audit trail", "audit log anchoring", "WORM audit storage", "immutable audit events"],
    domain: "backend-apis-architecture",
    short: "Append audit events that each hash the previous one, and anchor the head externally, so edits and deletions show.",
    definition: "An audit log records who did what, to which resource, when and from where, and its value depends on proving it was not altered by the very insiders or attackers it is meant to catch. Hash chaining makes tampering evident: each event stores a hash of its own content plus the previous event's hash, so editing or deleting any row breaks verification from that point on. A chain alone cannot detect truncation of the newest events or a full rewrite by someone with database write access, so the latest hash is periodically anchored somewhere the writer cannot change, such as write-once object storage in a separate account or a transparency log. Audit events are written in the same transaction as the action they describe, or through an outbox, so an action cannot happen without its record.",
    voiceLineage: {
      primaryVoice: "Martin Kleppmann · Tamper-Evident Logs",
      voiceId: "martin-kleppmann",
      traditionNote: "Draws on the data-systems interest in immutable, append-only logs and cryptographic integrity, where history is the record of truth and any rewrite must be detectable."
    },
    typicalValues: [
      "SHA-256 over a canonical serialization of each event plus the previous event's hash.",
      "Chain heads anchored every 1–15 minutes to write-once storage in a separate account.",
      "Audit retention of 1–7 years, depending on the regulatory regime."
    ],
    implementationNotes: [
      "Insert audit rows through a role that can only INSERT; revoke UPDATE, DELETE and TRUNCATE.",
      "Serialize events canonically, with sorted keys and a fixed timestamp format, so verification recomputes identical hashes.",
      "Run a scheduled verifier that walks the chain and compares its head with the anchored value, alerting on any mismatch.",
      "Record actor, action, resource, request id, source IP and, where appropriate, before and after values."
    ],
    antiPatterns: [
      "Audit rows in an ordinary table that the application role can update or delete.",
      "Writing audit events asynchronously with no outbox, so a crash leaves actions with no record.",
      "Hash chaining without external anchoring, so anyone with write access can rebuild the whole chain.",
      "Logging secrets or full card numbers into the audit trail."
    ],
    triggerPhrases: [
      "audit log for compliance",
      "prove audit logs were not modified",
      "tamper proof audit trail",
      "who changed this record",
      "soc 2 audit logging",
      "append only audit table"
    ],
    companionTerms: ["double-entry-ledger-immutability", "transactional-outbox-relay"],
    relatedTerms: ["audit-log-immutable-action-ledger", "audit-trail-access-logging", "append-only-event-log", "rbac-abac-rebac-authorization"],
    promptRule: "Write audit events in the same transaction as the action, hash-chain them over a canonical serialization, restrict the table to INSERT, and anchor the chain head externally.",
    promptAvoid: "mutable audit tables, fire-and-forget audit writes and hash chains with no external anchor.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "Four audit events; the head hash 51b8 at seq 4 was anchored to write-once storage. Ben tries to hide the customer export he ran.",
      leftTable: {
        name: "audit_events",
        columns: ["seq", "actor", "action", "prev_hash", "hash"],
        rows: [
          [1, "ana", "role.grant admin to ben", "0000", "a41f"],
          [2, "ben", "invoice.void 881", "a41f", "9c07"],
          [3, "ben", "export.customers", "9c07", "e2d3"],
          [4, "cy", "invoice.void 882", "e2d3", "51b8"]
        ]
      },
      modes: [
        {
          id: "verify-clean",
          label: "Verify the untouched chain",
          sqlSnippet: "SELECT seq,\n  hash = sha256(prev_hash || canonical(event)) AND prev_hash = lag(hash) OVER (ORDER BY seq) AS ok\nFROM audit_events ORDER BY seq;",
          outputColumns: ["seq", "chain ok"],
          outputRows: [
            [1, "yes"],
            [2, "yes"],
            [3, "yes"],
            [4, "yes"]
          ],
          status: "ok",
          metricReadout: { label: "Head vs. anchor", value: "51b8 = 51b8" }
        },
        {
          id: "edited",
          label: "Ben rewrites row 3 and recomputes its hash",
          sqlSnippet: "UPDATE audit_events\nSET action = 'report.view', hash = sha256('9c07' || canonical(...))\nWHERE seq = 3;\n-- rerun the verifier",
          outputColumns: ["seq", "chain ok"],
          outputRows: [
            [1, "yes"],
            [2, "yes"],
            [3, "yes (hash recomputed)"],
            [4, "no: prev_hash no longer matches row 3"]
          ],
          status: "error",
          metricReadout: { label: "Tampering detected at", value: "seq 3–4" },
          highlightRows: [2, 3]
        },
        {
          id: "truncated",
          label: "Rows 3–4 deleted, no external anchor",
          sqlSnippet: "DELETE FROM audit_events WHERE seq >= 3;\n-- verifier walks a valid two-row chain",
          outputColumns: ["seq", "chain ok"],
          outputRows: [
            [1, "yes"],
            [2, "yes"]
          ],
          status: "warn",
          metricReadout: { label: "Deletion detected", value: "no, the chain looks complete" }
        },
        {
          id: "anchored",
          label: "Rows 3–4 deleted, head anchored externally",
          sqlSnippet: "SELECT seq, hash FROM audit_events ORDER BY seq DESC LIMIT 1;\n-- compare with the anchored head in write-once storage",
          outputColumns: ["check", "value"],
          outputRows: [
            ["local head", "9c07 at seq 2"],
            ["anchored head", "51b8 at seq 4"]
          ],
          status: "error",
          metricReadout: { label: "Truncation detected", value: "yes, 2 events missing" },
          highlightRows: [0]
        }
      ]
    }
  },
  {
    slug: "structured-api-contract-testing",
    term: "API contract testing (schema & consumer-driven)",
    aka: ["OpenAPI contract tests", "consumer-driven contracts", "Pact", "provider verification", "schema diff in CI"],
    domain: "backend-apis-architecture",
    short: "In CI, check that a provider still meets its OpenAPI spec and each consumer's recorded expectations before deploy.",
    definition: "Contract tests verify the agreement between an API provider and its consumers without standing up every service together in an end-to-end environment. Schema-based contract testing validates real provider responses against the published OpenAPI or protobuf definition and diffs each change to that definition for breaking edits, such as removed fields or newly required parameters. Consumer-driven contract testing goes further: each consumer records the requests it makes and the response fields it relies on, and the provider's CI replays those expectations, so a change that breaks a real consumer fails before deploy while unused fields can change freely. Neither replaces a few end-to-end smoke tests, but together they catch most integration breaks in seconds instead of in production.",
    voiceLineage: {
      primaryVoice: "Martin Fowler · Contract Testing",
      voiceId: "ousterhout-fowler",
      traditionNote: "Follows the testing tradition that favors fast, isolated checks of each service's promises over slow end-to-end suites, with consumers' real usage defining what counts as a breaking change."
    },
    typicalValues: [
      "Provider verification in under a minute per consumer on every pull request.",
      "A deploy gate confirming the release satisfies every consumer version currently in production.",
      "Schema diffs that flag removed fields, type changes, new required request fields and narrowed enums as breaking."
    ],
    implementationNotes: [
      "Validate real handler responses against the OpenAPI document in CI, not against mocks.",
      "Publish consumer contracts to a broker tagged by consumer version and environment.",
      "Block provider deploys when any production consumer's contract fails, and name the field that broke for the owning team.",
      "Keep contracts to the fields consumers actually use, so the provider can evolve everything else."
    ],
    antiPatterns: [
      "A hand-written OpenAPI file that is never checked against real responses.",
      "Relying only on a slow, flaky shared staging environment to find integration breaks.",
      "Consumer contracts that snapshot whole responses, so any additive change fails verification.",
      "Running contract checks after deploy, when the break is already live."
    ],
    triggerPhrases: [
      "api change broke the mobile app",
      "contract testing between services",
      "pact consumer driven contracts",
      "validate responses against openapi",
      "detect breaking api changes in ci",
      "end to end tests are too slow and flaky"
    ],
    companionTerms: ["api-versioning-backward-compatibility", "grpc-protobuf-wire-evolution"],
    relatedTerms: ["consumer-driven-contract-testing", "contract-ci-breaking-check", "problem-details-rfc-9457-errors", "breaking-vs-non-breaking-change"],
    promptRule: "Gate provider deploys on OpenAPI response validation, a breaking-change diff and verification of every production consumer's contract.",
    promptAvoid: "unchecked hand-written specs, whole-response snapshot contracts and contract checks that run only after deploy.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "An orders API pull request flows through schema checks and consumer contract verification before it can reach the mobile app in production.",
      nodes: [
        { id: "pr", label: "provider pull request", layer: "CI" },
        { id: "schema", label: "OpenAPI diff + response validation", layer: "CI", defaultLatencyMs: 20000 },
        { id: "contracts", label: "consumer contract verification", layer: "CI", defaultLatencyMs: 45000 },
        { id: "gate", label: "deploy gate", layer: "CI" },
        { id: "prod", label: "production deploy", layer: "Deploy" },
        { id: "mobile", label: "mobile app v5.2", layer: "Consumer" }
      ],
      edges: [
        { from: "pr", to: "schema" },
        { from: "pr", to: "contracts" },
        { from: "schema", to: "gate" },
        { from: "contracts", to: "gate" },
        { from: "gate", to: "prod" },
        { from: "prod", to: "mobile" }
      ],
      scenarios: [
        {
          id: "no-contracts",
          label: "No contract checks; total renamed to total_amount",
          nodeStates: { pr: "healthy", schema: "skipped", contracts: "skipped", gate: "skipped", prod: "healthy", mobile: "failed" },
          summaryMetric: { label: "Break found by", value: "app store reviews, 3 hours after deploy" },
          explanation: "Nothing compared the change with what clients use, so the order screen shows a blank total for every user."
        },
        {
          id: "schema-catches",
          label: "Same rename, schema diff in CI",
          nodeStates: { pr: "healthy", schema: "failed", contracts: "skipped", gate: "failed", prod: "skipped", mobile: "healthy" },
          summaryMetric: { label: "Deploy blocked by", value: "removed response field total" },
          explanation: "The OpenAPI diff classifies a removed response field as breaking, so the pull request cannot merge without a versioned, additive alternative."
        },
        {
          id: "consumer-catches",
          label: "Optional delivery_eta dropped for pending orders",
          nodeStates: { pr: "healthy", schema: "healthy", contracts: "failed", gate: "failed", prod: "skipped", mobile: "healthy" },
          summaryMetric: { label: "Caught by", value: "mobile contract: pending orders need delivery_eta" },
          explanation: "The spec marks the field optional, so schema checks pass, but the mobile app's recorded interaction relies on it and verification fails."
        },
        {
          id: "additive",
          label: "Add a new gift_note field",
          nodeStates: { pr: "healthy", schema: "healthy", contracts: "healthy", gate: "healthy", prod: "healthy", mobile: "healthy" },
          summaryMetric: { label: "Deploy", value: "allowed after 48 s of checks" },
          explanation: "Additive fields break neither the spec diff nor any consumer contract, since contracts cover only the fields each consumer reads."
        }
      ]
    }
  },
  {
    slug: "modular-monolith-vs-microservices",
    term: "Modular monolith vs. microservices",
    aka: [
      "monolith vs microservices",
      "modulith",
      "distributed monolith",
      "when to split a monolith",
      "monolith first"
    ],
    domain: "backend-apis-architecture",
    short: "Keep one deployable with enforced modules until one needs its own releases, scaling or isolation.",
    definition: "A modular monolith is one deployable application split into modules that talk only through public interfaces and own their own tables. Microservices put those modules in separate processes with separate deployments and data. Splitting too early adds network failures, cross-service data consistency work and more systems to run, while a monolith without enforced boundaries becomes hard to change. Stay with one deployable until a specific module needs its own release schedule, scaling profile or failure isolation, and its interface has stopped changing often.",
    voiceLineage: {
      primaryVoice: "Martin Fowler · Service Boundaries",
      voiceId: "ousterhout-fowler",
      traditionNote: "This idea belongs to the evolutionary design tradition, where boundaries are proven inside one codebase before a network is placed between them."
    },
    typicalValues: [
      "Default for a new product or a single team: one deployable with one module per business capability.",
      "Good reasons to extract a module: its team is blocked by shared releases, its load needs different hardware or replica counts, or its failures must not affect the rest.",
      "Each in-process call that becomes a network call needs a timeout, a retry decision and a plan for partial failure.",
      "A database transaction that spans two modules must be redesigned, often as a saga, once each module has its own database."
    ],
    implementationNotes: [
      "Split the code by business capability, such as billing, catalog and orders, not by technical layer.",
      "Give each module one public interface and fail the build on any other cross-module import. Spring Modulith, ArchUnit, Packwerk with packwerk-extensions, import-linter and dependency-cruiser can check this.",
      "Assign every table to one module. Other modules read that data through the owner's interface or its events, not with direct joins.",
      "Before extracting a module, write down the need, the team that will run the service and how you will measure that the split helped.",
      "Extract one module at a time. Move its tables with it, and add timeouts, tracing and alerts before sending it production traffic."
    ],
    antiPatterns: [
      "Starting a new product as many services before the boundaries are known, so each boundary change needs coordinated API changes and deploys.",
      "Letting several services read and write the same tables, so one column change can break all of them and they must be released together.",
      "Naming folders modules without an import check, so code reaches across boundaries and later extraction means untangling it all.",
      "Splitting out a service for scale when the shared database is the bottleneck, so network calls are added and the limit stays.",
      "Replacing a local transaction with two service calls and no recovery step, so a failure in between leaves the data half updated."
    ],
    triggerPhrases: [
      "should i use microservices or a monolith",
      "when should we split the monolith",
      "our microservices all share one database",
      "we have to deploy all services together",
      "too many services for a small team",
      "how to enforce module boundaries in a monolith",
      "one part of the app needs to scale separately"
    ],
    companionTerms: ["deep-modules-information-hiding", "hexagonal-ports-and-adapters", "strangler-fig-migration"],
    relatedTerms: [
      "saga-orchestration-vs-choreography",
      "transactional-outbox-relay",
      "timeouts-deadline-propagation",
      "distributed-tracing-context-propagation",
      "service-circuit-breaker-bulkhead"
    ],
    promptRule: "Start with one deployable and enforce module boundaries in CI. Extract a service only for a named release, scaling or isolation need, and give it its own data.",
    promptAvoid: "splitting into services by default, sharing tables between services, or calling folders modules without an import check.",
    demoConfig: {
      archetype: "architecture-tradeoff-dial",
      caption: "Four ways to structure the same shop backend. Scores are illustrative and higher is better. Services that share tables pay the network cost without gaining independence.",
      axes: [
        "Independent releases",
        "Independent scaling",
        "Clear data ownership",
        "Easy to move boundaries",
        "Low operating cost"
      ],
      options: [
        {
          id: "shared-db-services",
          label: "Services sharing database tables",
          scores: [25, 55, 5, 10, 20],
          bestFor: "A short, planned step during a migration, with an end date and one write owner per table",
          avoidWhen: "It is the target design. Schema changes still need coordinated releases, and every call can now fail on the network"
        },
        {
          id: "modular-monolith",
          label: "Modular monolith",
          scores: [20, 25, 75, 90, 90],
          bestFor: "One team or a few teams, a young product, and boundaries that are still changing",
          avoidWhen: "Teams are regularly blocked by the shared release, or one module's load or failures harm the rest"
        },
        {
          id: "monolith-plus-service",
          label: "Modular monolith plus one extracted service",
          scores: [45, 60, 80, 70, 65],
          bestFor: "One module with a clear need for its own scaling, releases or isolation, while the rest works well together",
          avoidWhen: "The module still shares tables or transactions with the rest of the application"
        },
        {
          id: "microservices",
          label: "Microservices with separate data",
          scores: [90, 90, 90, 25, 15],
          bestFor: "Many teams with stable boundaries that need to release alone and can run their own services",
          avoidWhen: "A small team would have to run every service, or the boundaries are still guesses"
        }
      ],
      presets: [
        {
          id: "split-too-early",
          label: "One team, 6 services, shared tables",
          recommendedOptionId: "modular-monolith",
          rationale: "The services are released together and share tables, so the split gives no independence. Merge them into one deployable and enforce the boundaries in the build."
        },
        {
          id: "new-product",
          label: "New product, boundaries unclear",
          recommendedOptionId: "modular-monolith",
          rationale: "Boundaries will move as the team learns. Moving code between modules in one codebase is cheaper than changing service APIs and migrating data."
        },
        {
          id: "one-hot-module",
          label: "Image processing needs different hardware",
          recommendedOptionId: "monolith-plus-service",
          rationale: "Only one module has a different scaling need. Extract that module with its data and leave the others in one deployable."
        },
        {
          id: "many-teams",
          label: "Many teams blocked by one release",
          recommendedOptionId: "microservices",
          rationale: "The boundaries are stable and waiting on the shared release is the main cost. Separate services with separate data let each team release alone."
        }
      ]
    }
  },
  {
    slug: "timeouts-deadline-propagation",
    term: "Timeouts & deadline propagation",
    aka: [
      "request timeout",
      "time budget",
      "grpc deadline",
      "context deadline exceeded",
      "cascading timeouts"
    ],
    domain: "backend-apis-architecture",
    short: "Give every remote call a time limit, and pass the caller's remaining time down the chain.",
    definition: "A timeout limits how long one call may wait. A deadline limits the whole request, and propagating it means each service tells the next one how much time is left. Without it, services keep working on requests whose caller has already given up, and they hold threads, connections and locks while they do. For each downstream call, take the time remaining, subtract what you need to build and send your own response, and cancel the work when that time runs out.",
    voiceLineage: {
      primaryVoice: "Marc Brooker · Timeouts & Retries",
      voiceId: "leach-brooker",
      traditionNote: "Distributed systems practice assumes that any remote call can hang, so waiting is treated as a resource that needs a limit just like memory or connections."
    },
    typicalValues: [
      "Time to pass on = time remaining minus time reserved for your response. With a 1,000 ms budget, 50 ms spent and 50 ms reserved, pass 900 ms.",
      "Cap per dependency: its p99.9 latency is a common starting point and accepts about 0.1% false timeouts. Use the smaller of the cap and the time to pass on.",
      "Defaults that wait without limit: gRPC sets no deadline, Python requests sets no timeout, and a Timeout of 0 on Go's http.Client means no timeout.",
      "PostgreSQL statement_timeout defaults to 0, which means disabled."
    ],
    implementationNotes: [
      "Set one overall deadline where the request enters the system, based on how long the client will wait.",
      "Send the remaining duration on each hop instead of a wall-clock time, because server clocks differ. gRPC does this with the grpc-timeout header. For plain HTTP, define one header and use it everywhere.",
      "On arrival, turn the remaining duration into a local deadline and track it with a monotonic clock.",
      "Before each downstream call, compute the time to pass on. If too little is left for the call to succeed, return an error without making it.",
      "Connect the deadline to real cancellation: pass the context in Go, an AbortSignal in JavaScript, and a statement timeout or cancel request to the database."
    ],
    antiPatterns: [
      "Leaving the library default in place, so one hung dependency holds request threads until the service stops answering.",
      "Using the same fixed timeout at every hop, so inner services are still working after the outer one has given up.",
      "Giving each retry a fresh full timeout, so three 1-second attempts take 3 seconds inside a 1-second request.",
      "Timing out in the application without cancelling the SQL query, so the query can keep running and holding its locks.",
      "Treating a timed-out write as a failed write, so a retry without an idempotency key can charge or create twice."
    ],
    triggerPhrases: [
      "what timeout should I set for api calls",
      "context deadline exceeded",
      "request hangs forever when a service is down",
      "504 gateway timeout but the backend is still running",
      "query keeps running after the client disconnects",
      "how to pass a timeout between microservices",
      "retries make the request take too long"
    ],
    companionTerms: ["service-circuit-breaker-bulkhead", "exponential-backoff-jitter", "api-idempotency-keys"],
    relatedTerms: [
      "load-shedding-admission-control",
      "tail-latency-hedged-requests",
      "retry-storm-adaptive-concurrency",
      "distributed-tracing-context-propagation",
      "api-gateway-bff-aggregation"
    ],
    promptRule: "Set each downstream timeout to the caller's remaining time minus a reserve for the response, capped per dependency. Pass it on every hop and cancel work when it runs out.",
    promptAvoid: "library default timeouts, the same fixed timeout at every hop, or retries that restart the clock.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "The client waits 1,000 ms. A query that normally takes 80 ms is stuck and needs 5,000 ms. Compare how long the query keeps running after the client has given up.",
      nodes: [
        {
          id: "client",
          label: "Client",
          layer: "Client",
          defaultLatencyMs: 0
        },
        {
          id: "gateway",
          label: "API gateway",
          layer: "Edge",
          defaultLatencyMs: 50
        },
        {
          id: "checkout",
          label: "Checkout",
          layer: "Service",
          defaultLatencyMs: 150
        },
        {
          id: "inventory",
          label: "Inventory",
          layer: "Service",
          defaultLatencyMs: 100
        },
        {
          id: "db",
          label: "Database",
          layer: "Data",
          defaultLatencyMs: 80
        }
      ],
      edges: [
        {
          from: "client",
          to: "gateway"
        },
        {
          from: "gateway",
          to: "checkout"
        },
        {
          from: "checkout",
          to: "inventory"
        },
        {
          from: "inventory",
          to: "db"
        }
      ],
      scenarios: [
        {
          id: "fixed-30s",
          label: "30 s timeout on every hop",
          nodeStates: {
            client: "failed",
            gateway: "degraded",
            checkout: "degraded",
            inventory: "degraded",
            db: "degraded"
          },
          summaryMetric: {
            label: "Query time past the client's limit",
            value: "4,300 ms"
          },
          explanation: "The query starts at 300 ms (50 + 150 + 100) and ends at 5,300 ms. The client left at 1,000 ms, so three services and a database connection stay busy for 4,300 ms on an answer nobody will read."
        },
        {
          id: "fixed-800ms",
          label: "800 ms timeout on every hop",
          nodeStates: {
            client: "degraded",
            gateway: "healthy",
            checkout: "degraded",
            inventory: "degraded",
            db: "degraded"
          },
          summaryMetric: {
            label: "Query time past the client's limit",
            value: "100 ms"
          },
          explanation: "The gateway calls checkout at 50 ms and gives up at 850 ms. Inventory started its own 800 ms at 300 ms, so it cancels the query only at 1,100 ms, which is 250 ms after the gateway quit and 100 ms past the client's limit."
        },
        {
          id: "propagated-deadline",
          label: "Remaining time passed down",
          nodeStates: {
            client: "degraded",
            gateway: "healthy",
            checkout: "healthy",
            inventory: "healthy",
            db: "degraded"
          },
          summaryMetric: {
            label: "Query time past the client's limit",
            value: "0 ms"
          },
          explanation: "Each hop subtracts its own work and reserves 50 ms to reply. Checkout gets 900 ms, inventory gets 700 ms and the query gets 550 ms. The query is cancelled at 850 ms, and the client gets a clear error within its 1,000 ms."
        }
      ]
    }
  },
  {
    slug: "rest-api",
    term: "REST API",
    aka: ["RESTful API", "representational state transfer", "RESTful web service", "REST endpoints"],
    domain: "backend-apis-architecture",
    short: "A REST API gives resources URLs and lets clients work with them through standard HTTP methods.",
    definition: "A REST API is a web interface where URLs identify resources such as orders and HTTP methods describe what the client wants to do with them. Each request carries the context needed to understand it, and responses can link clients to available next actions. If a GET request deletes an order, an automated link checker could delete it just by visiting the URL. Model the resources first, then choose methods and status codes that describe each operation and its outcome.",
    voiceLineage: {
      primaryVoice: "Brandur Leach · REST API",
      voiceId: "leach-brooker",
      traditionNote: "Resource-oriented API design relies on shared HTTP semantics so clients can predict what a request will do and how to interpret its response."
    },
    typicalValues: [
      "GET /orders/42 retrieves a representation of order 42. A successful response with the order can use 200 OK.",
      "POST /orders can create an order. Return 201 Created with a Location header identifying the new order.",
      "PUT /orders/42 requests creation or replacement of the state at that URL.",
      "DELETE /orders/42 can return 204 No Content after deletion completes with no response body."
    ],
    implementationNotes: [
      "List the resources clients need and give collections and individual items distinct URLs, such as /orders and /orders/42.",
      "Assign methods according to their HTTP meaning. Keep GET free of requested changes to resource state.",
      "Make each request understandable without relying on a previous request in the same conversation.",
      "Document response bodies, links, status codes and relevant headers for successful and unsuccessful requests.",
      "Test that automated reads leave resources intact and that repeating an identical PUT or DELETE has the same intended effect as sending it once."
    ],
    antiPatterns: [
      "Putting deletion behind GET lets link checkers and prefetchers trigger a destructive action.",
      "Returning 200 OK for a missing order makes clients inspect a success body to discover failure.",
      "Implementing PUT as an instruction to append another item can create duplicates on retry.",
      "Returning a body with 204 No Content gives clients content that HTTP says the response cannot contain.",
      "Depending on an earlier request to select the current order makes a later request ambiguous in isolation."
    ],
    triggerPhrases: [
      "how to design a REST API",
      "REST endpoint naming conventions",
      "when to use POST vs PUT",
      "what status code should create return",
      "can GET change data",
      "REST API for orders",
      "should DELETE return 200 or 204"
    ],
    companionTerms: [
      "http-caching-etag-conditional-requests",
      "api-idempotency-keys",
      "problem-details-rfc-9457-errors"
    ],
    relatedTerms: [
      "rest-graphql-rpc-tradeoffs",
      "api-versioning-backward-compatibility",
      "keyset-cursor-pagination",
      "structured-api-contract-testing",
      "async-job-202-accepted-polling"
    ],
    promptRule: "Model resources with stable URLs and use HTTP methods according to their semantics. Keep requests stateless, expose relevant links and return status codes and headers that describe the outcome.",
    promptAvoid: "state-changing GET requests, duplicate effects on PUT retries or 200 responses that conceal failures",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "A link checker visits an order URL before a user opens it. Compare a GET that deletes the order with a read-only GET followed by an explicit DELETE. Each run starts with order 42 present.",
      rowLabels: ["Link checker visits", "User opens order", "User requests deletion"],
      colLabels: ["Request", "Response", "Orders remaining"],
      colorScale: "status",
      modes: [
        {
          id: "unsafe-get",
          label: "Delete through a GET link",
          cells: [
            [
              {
                value: 0,
                display: "GET /orders/42/delete",
                detail: "The checker follows a link that the application has wired to deletion.",
                state: "warn"
              },
              {
                value: 200,
                display: "200 OK",
                detail: "The application deletes the order and returns a confirmation page.",
                state: "warn"
              },
              {
                value: 0,
                display: "0",
                detail: "An automated read removed the only order.",
                state: "warn"
              }
            ],
            [
              {
                value: 0,
                display: "GET /orders/42",
                detail: "The user requests the order details.",
                state: "active"
              },
              {
                value: 404,
                display: "404 Not Found",
                detail: "The order is already gone.",
                state: "warn"
              },
              {
                value: 0,
                display: "0",
                detail: "There is no order left to display.",
                state: "warn"
              }
            ],
            [
              {
                value: 0,
                display: "GET /orders/42/delete",
                detail: "The user follows the original deletion link.",
                state: "warn"
              },
              {
                value: 404,
                display: "404 Not Found",
                detail: "This application reports that the order no longer exists.",
                state: "warn"
              },
              {
                value: 0,
                display: "0",
                detail: "The order disappeared before the user requested deletion.",
                state: "warn"
              }
            ]
          ],
          summaryReadout: {
            label: "Orders deleted by the checker",
            value: "1"
          }
        },
        {
          id: "resource-methods",
          label: "Separate GET and DELETE",
          cells: [
            [
              {
                value: 1,
                display: "GET /orders/42",
                detail: "The checker follows the order's resource URL.",
                state: "active"
              },
              {
                value: 200,
                display: "200 OK",
                detail: "The server returns the order representation.",
                state: "active"
              },
              {
                value: 1,
                display: "1",
                detail: "Reading the order leaves it intact.",
                state: "active"
              }
            ],
            [
              {
                value: 1,
                display: "GET /orders/42",
                detail: "The user requests the same resource.",
                state: "active"
              },
              {
                value: 200,
                display: "200 OK",
                detail: "The user receives the order details.",
                state: "active"
              },
              {
                value: 1,
                display: "1",
                detail: "The order remains available after both reads.",
                state: "active"
              }
            ],
            [
              {
                value: 1,
                display: "DELETE /orders/42",
                detail: "The client sends DELETE when the user asks to remove the order.",
                state: "active"
              },
              {
                value: 204,
                display: "204 No Content",
                detail: "The server completes deletion and sends no response body.",
                state: "active"
              },
              {
                value: 0,
                display: "0",
                detail: "Only the explicit deletion removes the order.",
                state: "active"
              }
            ]
          ],
          summaryReadout: {
            label: "Orders deleted by the checker",
            value: "0"
          }
        }
      ]
    }
  }
];
