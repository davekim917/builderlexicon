import type { LexiconTerm } from '../types';

/** Backend, APIs & Application Architecture terms. Order must match this domain's rows in src/data/catalog.ts (tests/data.test.ts). */
export const BACKEND_APIS_ARCHITECTURE_TERMS: LexiconTerm[] = [
  {
    slug: "api-idempotency-keys",
    term: "API Idempotency Keys & Atomic Recovery",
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
    term: "Transactional Outbox Relay",
    aka: ["polling publisher", "transactional messaging", "outbox drain worker", "message relay"],
    domain: "backend-apis-architecture",
    short: "Write events to an outbox table in the business transaction; a relay then publishes them at least once.",
    definition: "A transactional outbox relay is the application-side half of the outbox pattern: the request handler inserts its domain rows and an event row into an outbox table in one database transaction, and a separate relay process later reads unsent rows and publishes them to a broker or downstream API. Because the event exists only if the business transaction committed, the service never announces an order that rolled back and never silently drops one that succeeded. The relay marks rows sent only after the broker acknowledges them, which makes delivery at-least-once, so consumers must deduplicate on the event id. Ordering holds per aggregate key rather than globally, and sent rows need a retention job so the table stays small.",
    voiceLineage: {
      primaryVoice: "Brandur Leach · Transactional Messaging",
      voiceId: "leach-brooker",
      traditionNote: "Follows the Postgres-first practice of letting the database transaction be the single source of truth and treating every message to the outside world as a derived, replayable side effect."
    },
    typicalValues: [
      "Relay poll interval of 100 ms–1 s, or LISTEN/NOTIFY to wake the relay with polling as a fallback.",
      "Batches of 100–1,000 rows per pass, claimed with FOR UPDATE SKIP LOCKED so several relays can run.",
      "Sent rows deleted or archived after hours to days; alert when the oldest unsent row is older than a few minutes."
    ],
    implementationNotes: [
      "Give each outbox row a stable event id, aggregate id, type, payload and created timestamp; consumers dedupe on the event id.",
      "Publish in order per aggregate key and partition the broker topic by that key to preserve per-entity ordering.",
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
    relatedTerms: ["outbox-pattern", "dual-write-inconsistency", "change-data-capture", "exactly-once-semantics", "dead-letter-queue"],
    promptRule: "Insert outbox rows in the same transaction as the business write, publish them from a separate relay at least once, and dedupe consumers on event id.",
    promptAvoid: "publishing to a broker from the request path, before or after commit.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "An order handler that must emit OrderPlaced. Publishing after commit loses events when a pod dies; the outbox relay turns the same crash into a harmless duplicate.",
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
    term: "Zero-Downtime App Schema Migrations",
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
    relatedTerms: ["expand-and-contract-migration", "strangler-fig-migration", "graceful-shutdown-connection-draining", "breaking-vs-non-breaking-change"],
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
    term: "Keyset Pagination & Stable Cursors",
    aka: ["seek method", "opaque cursor", "after-cursor pagination", "stable sort cursor"],
    domain: "backend-apis-architecture",
    short: "Page with a WHERE on the last row's unique sort key, returned as an opaque cursor, instead of OFFSET.",
    definition: "Keyset pagination fetches the next page with a predicate on the last row seen, such as WHERE (created_at, id) < ($1, $2) ORDER BY created_at DESC, id DESC LIMIT 50, instead of skipping rows with OFFSET. The sort key must be unique, which usually means appending the primary key as a tiebreaker, and a composite index on the same columns lets every page start with an index seek. The API returns that position as an opaque, versioned cursor so clients cannot construct or depend on it. Pages stay stable when rows are inserted or deleted between requests and deep pages cost the same as the first, at the price of no random jumps to an arbitrary page number.",
    voiceLineage: {
      primaryVoice: "Brandur Leach · API Pagination",
      voiceId: "leach-brooker",
      traditionNote: "Comes from API design practice that treats list endpoints as long-lived contracts whose cost and correctness must not degrade as tables grow or change under the reader."
    },
    typicalValues: [
      "Page sizes of 20–100 with a hard server-side maximum.",
      "OFFSET cost grows linearly: page 10,000 at 50 rows per page reads and discards 500,000 rows.",
      "Cursor = base64url of a versioned payload of sort-key values, optionally HMAC-signed."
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
    relatedTerms: ["cursor-vs-offset-pagination", "rest-graphql-rpc-tradeoffs", "client-cache-stale-while-revalidate", "virtualized-list-windowing"],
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
    term: "Token Bucket & Sliding Window Rate Limiting",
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
    relatedTerms: ["api-rate-limit-backoff", "load-shedding-admission-control", "multi-tenant-isolation-modeling", "provider-fallback-circuit-breaker"],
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
    term: "Exponential Backoff & Full Jitter",
    aka: ["capped exponential backoff", "decorrelated jitter", "retry budget", "jittered retries", "retry amplification"],
    domain: "backend-apis-architecture",
    short: "Spread retries with randomized, capped exponential delays, and cap retry volume so a recovering service is not flattened.",
    definition: "Capped exponential backoff waits base × 2^attempt between retries up to a maximum, and full jitter replaces that wait with a uniform random value between zero and the cap, so clients that failed together do not retry together. Without jitter, a fleet that errors at the same instant retries in synchronized waves that hit the recovering service at the same moments and prolong the outage. Backoff controls timing but not volume: retries at several layers multiply, so a three-layer stack that makes up to three attempts per layer can send 27 calls to the bottom service for one user request. Retry budgets, which cap retries at a small fraction of recent successful calls, and retrying only idempotent, transient failures bound that amplification.",
    voiceLineage: {
      primaryVoice: "Marc Brooker · Retries & Jitter",
      voiceId: "leach-brooker",
      traditionNote: "Draws on the distributed-systems view that retries multiply load at exactly the moments a system is weakest, so both their timing and their volume need explicit limits."
    },
    typicalValues: [
      "Base delay 50–200 ms, cap 10–30 s, 3–5 attempts on interactive paths.",
      "Retry budget of roughly 10% of recent successful requests per client.",
      "Retry on timeouts, connection errors, 429 and 503; never on 4xx validation errors."
    ],
    implementationNotes: [
      "Use full jitter: sleep = random(0, min(cap, base × 2^attempt)).",
      "Retry at one layer, usually the outermost caller that knows the operation is idempotent, and fail fast below it.",
      "Honor a server's Retry-After header instead of the computed delay when it is present.",
      "Send an idempotency key with every retried mutation so it cannot apply twice."
    ],
    antiPatterns: [
      "Immediate retries in a tight loop, turning a brief blip into self-inflicted overload.",
      "Exponential backoff without jitter, so synchronized clients retry in waves.",
      "Retries in the SDK, the service and the gateway at once, multiplying load on the failing dependency.",
      "Retrying non-idempotent POSTs with no idempotency key."
    ],
    triggerPhrases: [
      "retry storm after an outage",
      "service can't recover after a restart",
      "how many times should we retry",
      "add retries to the http client",
      "thundering herd of retries",
      "requests amplified across services"
    ],
    companionTerms: ["api-idempotency-keys", "load-shedding-admission-control"],
    relatedTerms: ["api-rate-limit-backoff", "token-bucket-rate-limiting", "provider-fallback-circuit-breaker", "cascade-failure-bulkhead"],
    promptRule: "Retry only transient failures of idempotent operations, with capped exponential backoff and full jitter, at a single layer and within a retry budget.",
    promptAvoid: "tight retry loops, unjittered backoff and retries stacked at every layer.",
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
    term: "Connection Pooling & Pool Sizing",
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
    relatedTerms: ["connection-pool-exhaustion-elt", "n-plus-one-query-problem", "optimistic-vs-pessimistic-locking", "backpressure"],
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
    term: "N+1 Query Problem & Batching",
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
    relatedTerms: ["keyset-cursor-pagination", "rest-graphql-rpc-tradeoffs", "http-db-connection-pooling", "fanout-join"],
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
    term: "Deep Modules & Information Hiding",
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
    relatedTerms: ["hexagonal-ports-and-adapters", "cqrs-read-write-separation", "rest-graphql-rpc-tradeoffs", "dry-macros-jinja-hygiene"],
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
    term: "Strangler Fig Pattern",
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
    relatedTerms: ["shadow-pipeline-parallel-run", "change-data-capture", "expand-and-contract-migration", "deep-modules-information-hiding"],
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
    term: "Webhook HMAC Signatures & Replay Protection",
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
    term: "Optimistic vs. Pessimistic Locking",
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
    term: "Load Shedding & Admission Control",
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
    term: "API Versioning & Additive Evolution",
    aka: ["API versioning", "backward-compatible API changes", "date-based API versions", "additive API evolution", "API version pinning"],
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
    term: "Graceful Shutdown & Connection Draining",
    aka: ["graceful shutdown", "connection draining", "SIGTERM handling", "preStop hook", "zero-downtime deploys"],
    domain: "backend-apis-architecture",
    short: "On SIGTERM, stop taking new work, finish in-flight requests and jobs, then close connections and exit.",
    definition: "During a deploy or scale-down, the orchestrator sends SIGTERM, waits a grace period and then kills the process, while load balancers and service discovery take several seconds to stop routing to it. A graceful shutdown first fails readiness and keeps serving while routing converges, then stops accepting new connections, lets in-flight requests and jobs finish within a deadline, and finally closes database pools and exits. Background workers must stop claiming new jobs and either finish or release the current one so it is retried elsewhere. Skipping any step shows up as a burst of 502s, reset connections or half-processed jobs on every deploy.",
    voiceLineage: {
      primaryVoice: "Brandur Leach · Graceful Restarts",
      voiceId: "leach-brooker",
      traditionNote: "Fits the operational view that deploys happen many times a day, so every process must treat termination as a routine, orderly event rather than a crash."
    },
    typicalValues: [
      "Kubernetes default terminationGracePeriodSeconds is 30 s; set it above the preStop delay plus the longest request.",
      "preStop delay of 5–15 s so endpoints and load balancers deregister the pod before it stops accepting.",
      "An in-flight drain deadline shorter than the grace period, with a hard exit after it."
    ],
    implementationNotes: [
      "Handle SIGTERM explicitly and make sure the app, not a shell wrapper, receives it as PID 1.",
      "Flip readiness to failing first, keep serving through the preStop delay, then call the server's graceful close.",
      "During drain, close idle keep-alive connections and tell long-lived WebSocket or streaming clients to reconnect.",
      "For queue workers, stop polling, then finish or release the current job and commit offsets before exit."
    ],
    antiPatterns: [
      "Exiting immediately on SIGTERM, cutting off in-flight requests mid-response.",
      "Closing the listener before the load balancer stops routing, causing connection-refused errors.",
      "A shell entrypoint that swallows SIGTERM, so the app is SIGKILLed when the grace period ends.",
      "A grace period shorter than the longest request or job, guaranteeing truncated work."
    ],
    triggerPhrases: [
      "502 errors during every deploy",
      "requests fail when pods restart",
      "handle sigterm in node",
      "jobs lost during a deploy",
      "rolling deploy drops connections",
      "kubernetes pod shutdown errors"
    ],
    companionTerms: ["http-db-connection-pooling", "load-shedding-admission-control"],
    relatedTerms: ["zero-downtime-schema-migration", "checkpoint-restartability", "dead-letter-queue", "api-idempotency-keys"],
    promptRule: "On SIGTERM fail readiness, keep serving until routing drains, finish in-flight work under a deadline, then close pools and exit.",
    promptAvoid: "exiting immediately on SIGTERM or closing the listener before the pod is deregistered.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "One pod leaving during a rolling deploy. Each missing shutdown step shows up as a different kind of deploy-time error.",
      nodes: [
        { id: "sigterm", label: "SIGTERM received", layer: "Orchestrator" },
        { id: "ready", label: "readiness fails", layer: "Pod" },
        { id: "lb", label: "load balancer deregisters pod", layer: "Edge", defaultLatencyMs: 5000 },
        { id: "drain", label: "in-flight requests finish", layer: "Pod" },
        { id: "close", label: "close DB pool and exit", layer: "Pod" }
      ],
      edges: [
        { from: "sigterm", to: "ready" },
        { from: "ready", to: "lb" },
        { from: "lb", to: "drain" },
        { from: "drain", to: "close" }
      ],
      scenarios: [
        {
          id: "immediate",
          label: "Exit immediately on SIGTERM",
          nodeStates: { sigterm: "healthy", ready: "skipped", lb: "degraded", drain: "failed", close: "skipped" },
          summaryMetric: { label: "Errors per pod replaced", value: "about 140 (502s)" },
          explanation: "The process dies with requests in flight, and the load balancer keeps sending traffic to a dead address for several seconds."
        },
        {
          id: "no-prestop",
          label: "Graceful close, but no preStop delay",
          nodeStates: { sigterm: "healthy", ready: "healthy", lb: "failed", drain: "healthy", close: "healthy" },
          summaryMetric: { label: "Errors per pod replaced", value: "about 60 (connection refused)" },
          explanation: "In-flight work finishes, but the listener closes before routing converges, so new requests hit a closed port."
        },
        {
          id: "graceful",
          label: "Readiness off, preStop delay, drain, exit",
          nodeStates: { sigterm: "healthy", ready: "healthy", lb: "healthy", drain: "healthy", close: "healthy" },
          summaryMetric: { label: "Errors per pod replaced", value: "0" },
          explanation: "Traffic stops arriving before the listener closes, in-flight requests complete, and the pool closes cleanly."
        }
      ]
    }
  },
  {
    slug: "rest-graphql-rpc-tradeoffs",
    term: "REST vs. GraphQL vs. RPC Tradeoffs",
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
    relatedTerms: ["api-versioning-backward-compatibility", "keyset-cursor-pagination", "deep-modules-information-hiding", "client-cache-stale-while-revalidate"],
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
    term: "CQRS: Command-Query Responsibility Segregation",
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
    term: "Hexagonal Architecture: Ports & Adapters",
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
    relatedTerms: ["deep-modules-information-hiding", "strangler-fig-migration", "cqrs-read-write-separation", "data-product-port-interface"],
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
  }
];
