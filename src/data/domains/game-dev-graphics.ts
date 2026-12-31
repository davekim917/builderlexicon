import type { LexiconTerm } from '../types';

/** Game Engineering & Interactive Graphics. */
export const GAME_DEV_GRAPHICS_TERMS: readonly LexiconTerm[] = [
  {
    slug: "fixed-timestep-frame-interpolation",
    term: "Fixed-timestep simulation & frame interpolation",
    aka: ["fixed timestep", "Fix Your Timestep", "physics accumulator", "spiral of death guard", "game loop"],
    domain: "game-dev-graphics",
    short: "Advance simulation in fixed dt ticks using an accumulator, clamp frame spikes, and interpolate render poses.",
    definition: "Fixed-timestep simulation decouples physics and gameplay logic from variable display refresh rates by accumulating elapsed real time and stepping the simulation in constant increments such as 1/60 s or 1/120 s. Clamping the incoming frame delta (for example at 250 ms) prevents the Spiral of Death, where a slow frame queues more simulation steps that make the next frame even slower. After stepping, the renderer blends the previous and current simulation states by the leftover fraction alpha so motion looks smooth on 144 Hz or variable-refresh monitors without mutating simulation state.",
    voiceLineage: {
      primaryVoice: "Glenn Fiedler · Fix Your Timestep",
      voiceId: "carmack-nystrom-gamedev",
      traditionNote: "A real-time simulation discipline that separates deterministic physics steps from display refresh cadence so gameplay remains identical across 60 Hz, 144 Hz, and sluggish hardware.",
    },
    typicalValues: [
      "Physics step dt: 1/60 s (16.67 ms) or 1/120 s (8.33 ms)",
      "Frame-delta clamp (Spiral of Death guard): 100–250 ms max per frame",
      "Interpolation alpha: accumulator / dt in [0, 1) for visual transforms only",
    ],
    implementationNotes: [
      "Clamp incoming frame delta before adding it to the accumulator so debugger pauses or OS hitches never trigger hundreds of catch-up physics steps.",
      "Store both previousState and currentState transforms and interpolate only at render submission; never feed interpolated positions back into physics.",
      "Sample discrete button presses into an input buffer before the accumulator loop and clear one-shot triggers after the first consumed tick.",
      "Use a monotonic high-resolution clock rather than wall-clock time so NTP adjustments never yield negative frame deltas.",
    ],
    antiPatterns: [
      "Multiplying velocity and gravity by raw variable frame deltaTime directly, causing jump heights and collision tunneling to change with frame rate.",
      "Running an unclamped accumulator while loop that spirals into permanent 1 FPS freeze after a single garbage-collection hitch.",
      "Stepping physics without render interpolation, producing visible micro-stutter whenever the monitor refresh rate is not an exact multiple of the tick rate.",
      "Mutating camera or physics state inside the interpolation blend pass instead of treating the rendered pose as read-only.",
    ],
    triggerPhrases: ["fixed timestep", "variable delta time", "physics accumulator", "spiral of death", "frame rate independent", "simulation jitter", "render state interpolation"],
    companionTerms: ["deterministic-simulation-float-drift", "frame-pacing-vsync-vrr-latency"],
    relatedTerms: ["broad-narrow-phase-collision-swept", "event-queues-command-input-buffering", "client-side-prediction-reconciliation", "frame-time-profiling-cpu-gpu-budgets", "delta-time"],
    promptRule: "Step simulation with a fixed dt accumulator, clamp incoming frame deltas against the Spiral of Death, and interpolate previous and current states for rendering.",
    promptAvoid: "integrating physics directly with raw variable frame deltaTime or leaving the accumulator loop unclamped.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "Compare variable deltaTime against a clamped fixed-timestep accumulator with render interpolation when a 200 ms OS hitch strikes.",
      nodes: [
        { id: "clock", label: "Monotonic Clock", layer: "Host", defaultLatencyMs: 0.1 },
        { id: "clamp", label: "dt Clamp Guard", layer: "Loop", defaultLatencyMs: 0.1 },
        { id: "accum", label: "Fixed Accumulator", layer: "Simulation", defaultLatencyMs: 2.4 },
        { id: "interp", label: "State Interpolator", layer: "Render", defaultLatencyMs: 0.4 },
        { id: "present", label: "Swapchain Present", layer: "Display", defaultLatencyMs: 0.8 },
      ],
      edges: [
        { from: "clock", to: "clamp" },
        { from: "clamp", to: "accum" },
        { from: "accum", to: "interp" },
        { from: "interp", to: "present" },
      ],
      scenarios: [
        {
          id: "steady-144hz",
          label: "Steady 144 Hz (60 Hz sim)",
          nodeStates: { clock: "healthy", clamp: "healthy", accum: "healthy", interp: "healthy", present: "healthy" },
          summaryMetric: { label: "Sim steps / visual jitter", value: "0–1 / 0.0 ms" },
          explanation: "Sub-step remainder alpha blends prev and curr transforms cleanly on every 6.94 ms display refresh.",
        },
        {
          id: "hitch-unclamped",
          label: "200 ms hitch (unclamped)",
          nodeStates: { clock: "degraded", clamp: "skipped", accum: "failed", interp: "degraded", present: "failed" },
          summaryMetric: { label: "Catch-up ticks queued", value: "12+: Spiral" },
          explanation: "Without a frame-delta clamp, executing 12 back-to-back ticks takes longer than the next budget and locks the game in a Spiral of Death.",
        },
        {
          id: "hitch-clamped",
          label: "200 ms hitch (clamped 100 ms)",
          nodeStates: { clock: "degraded", clamp: "healthy", accum: "replaying", interp: "healthy", present: "healthy" },
          summaryMetric: { label: "Bounded catch-up ticks", value: "6 max: Recovers" },
          explanation: "Clamping dt at 100 ms trades brief slow-motion for bounded work so the loop recovers immediately on the following frame.",
        },
      ],
    },
  },
  {
    slug: "ecs-data-oriented-design",
    term: "Entity-component-system (ECS) & data-oriented design",
    aka: ["ECS", "data-oriented design", "SoA vs AoS", "archetype storage"],
    domain: "game-dev-graphics",
    short: "Pack component arrays contiguously by archetype so hot simulation loops stream through CPU cache lines.",
    definition: "Entity-Component-System architecture splits game objects into integer entity IDs, plain-old-data component structs, and stateless systems that iterate over tight queries. Combined with Data-Oriented Design, components are stored in Structure-of-Arrays (SoA) or archetype chunk tables rather than pointer-chasing object hierarchies (AoS), maximizing L1/L2 cache line utilization and SIMD auto-vectorization. Separating data layout from gameplay behavior also eliminates brittle multi-level inheritance diamonds while enabling lock-free parallel system scheduling over disjoint component sets.",
    voiceLineage: {
      primaryVoice: "Casey Muratori · Data-Oriented Architecture",
      voiceId: "carmack-nystrom-gamedev",
      traditionNote: "A hardware-sympathetic architecture tradition that organizes simulation state around CPU memory access patterns and cache lines rather than object-oriented class taxonomies.",
    },
    typicalValues: [
      "CPU cache line size: 64 bytes (pack hot components to 16–32 bytes)",
      "Archetype chunk block: 16 KB–64 KB contiguous SoA buffers",
      "Cache-friendly SoA loops commonly run 4x–15x faster than virtual-dispatch AoS",
    ],
    implementationNotes: [
      "Split hot per-frame fields (position, velocity, radius) from cold metadata (display name, tooltip string, debug icon) into separate components.",
      "Defer structural changes (adding or removing components) to command buffers executed at sync points so archetype chunk iterators stay valid.",
      "Use generational entity handles (index + generation bits) so stale references to recycled slots fail loudly instead of corrupting a new entity.",
      "Schedule read-only and disjoint write systems concurrently on a job graph derived automatically from component access declarations.",
    ],
    antiPatterns: [
      "Putting pointers, strings, or heap-allocated arrays inside hot components, reintroducing random cache misses inside tight loops.",
      "Adding and removing tag components every frame on thousands of entities, causing constant archetype chunk migrations.",
      "Modeling one-off singletons or UI menus as 40 tiny components when a plain struct is simpler and clearer.",
      "Iterating every entity with virtual update() calls over scattered heap objects while calling it an ECS.",
    ],
    triggerPhrases: ["entity component system", "data oriented design", "cache locality", "soa vs aos", "archetype chunks", "pointer chasing", "deep inheritance hierarchy"],
    companionTerms: ["object-pooling-arena-allocators", "frame-time-profiling-cpu-gpu-budgets"],
    relatedTerms: ["spatial-partitioning-bvh-grids", "fixed-timestep-frame-interpolation", "event-queues-command-input-buffering", "broad-narrow-phase-collision-swept"],
    promptRule: "Organize hot simulation state into contiguous SoA or archetype component arrays, separate hot from cold fields, and defer structural mutations to sync points.",
    promptAvoid: "chasing heap pointers through deep virtual-method object trees inside per-frame update loops.",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "Inspect how memory layout changes cache-line efficiency, SIMD utilization, and frame time when updating 100,000 moving entities.",
      rowLabels: ["Position + Velocity Read", "Hot/Cold Data Separation", "SIMD Vectorization", "L1/L2 Cache Hit Rate"],
      colLabels: ["Score", "Hardware Behavior"],
      colorScale: "sequential",
      modes: [
        {
          id: "aos-oop",
          label: "OOP Heap Objects (AoS)",
          cells: [
            [{ value: 22, display: "22%", detail: "Only 16 bytes of each 256-byte entity object are needed per cache line" }, { value: 22, display: "Pointer chase", detail: "Random heap addresses stall the CPU prefetcher" }],
            [{ value: 15, display: "15%", detail: "Names, UI refs, and AI pointers pollute the same 64-byte cache lines" }, { value: 15, display: "Mixed bloat", detail: "Evicts useful transform data on every hop" }],
            [{ value: 10, display: "10%", detail: "Virtual update() dispatch blocks compiler auto-vectorization" }, { value: 10, display: "Scalar only", detail: "One entity per instruction lane" }],
            [{ value: 28, display: "28%", detail: "Frequent L3 and main-DRAM stalls dominate frame time" }, { value: 28, display: "7.8 ms / 100k", detail: "Consumes nearly half of a 16.67 ms budget", state: "warn" }],
          ],
          summaryReadout: { label: "100k entity tick time", value: "7.8 ms" },
        },
        {
          id: "soa-ecs",
          label: "Archetype ECS (SoA)",
          cells: [
            [{ value: 96, display: "96%", detail: "Contiguous float3 arrays fill every 64-byte cache line with useful fields" }, { value: 96, display: "Linear stream", detail: "Hardware prefetcher stays ahead of the loop" }],
            [{ value: 94, display: "94%", detail: "Cold metadata lives in separate component tables never touched by physics" }, { value: 94, display: "Zero waste", detail: "100% of fetched bytes feed the integration math" }],
            [{ value: 92, display: "92%", detail: "Tight flat loops vectorize across 4–8 wide AVX/NEON lanes" }, { value: 92, display: "SIMD 8-wide", detail: "Processes multiple entities per CPU cycle" }],
            [{ value: 95, display: "95%", detail: "Streaming L1/L2 hits cut DRAM waits by an order of magnitude" }, { value: 95, display: "0.7 ms / 100k", detail: "11x faster with headroom for rendering and AI" }],
          ],
          summaryReadout: { label: "100k entity tick time", value: "0.7 ms" },
        },
      ],
    },
  },
  {
    slug: "object-pooling-arena-allocators",
    term: "Object pools and arenas",
    aka: ["object pool", "arena allocator", "bump allocator", "zero-GC frame budget"],
    domain: "game-dev-graphics",
    short: "Reuse preallocated pools and reset per-frame arenas so hot game loops trigger zero heap allocations or GC pauses.",
    definition: "Dynamic heap allocation during a 16.67 ms frame risks lock contention, memory fragmentation, and unpredictable stop-the-world garbage collection spikes in managed engines like C# or JavaScript. Object pooling preallocates fixed-capacity slots for short-lived entities such as projectiles, particles, and network packets, recycling them via a free list without invoking the allocator. For transient scratch data like visibility lists or pathfinding nodes, a per-frame linear arena (bump allocator) advances a single pointer and resets to zero in one O(1) instruction at frame end.",
    voiceLineage: {
      primaryVoice: "Robert Nystrom · Game Programming Patterns",
      voiceId: "carmack-nystrom-gamedev",
      traditionNote: "A pragmatic game-engine memory pattern that replaces unpredictable per-frame heap churn with deterministic preallocated pools and single-reset scratch arenas.",
    },
    typicalValues: [
      "Hot-loop heap allocation target: 0 bytes / frame in steady-state gameplay",
      "Frame scratch arena: 2–16 MB preallocated, reset in < 1 microsecond per frame",
      "Pool sizing: peak concurrent active count + 20% headroom with explicit exhaustion policy",
    ],
    implementationNotes: [
      "Reset every field of a recycled pooled object explicitly on acquisition so state from a previous projectile or sound never leaks into the next spawn.",
      "Define an explicit exhaustion policy for fixed pools (evict oldest particle, drop low-priority effect, or grow only during load screens).",
      "Eliminate hidden allocations in managed languages: avoid closures, LINQ/array `.map()`, string interpolation, and boxing inside per-frame callbacks.",
      "Add an automated frame-allocation profiler assertion in CI soak tests that fails if steady-state gameplay allocates above zero bytes per frame.",
    ],
    antiPatterns: [
      "Spawning and destroying thousands of particles, damage popups, or temporary Vec3 instances with `new` every frame inside the render loop.",
      "Returning an object to a pool while another system still holds a raw reference to it, causing use-after-recycle ghost bugs.",
      "Letting a pool grow unboundedly without a cap, turning a bug into an out-of-memory crash instead of a visible warning.",
      "Pooling large rarely-used menus that sit idle in RAM forever instead of focusing pools on high-churn hot-loop objects.",
    ],
    triggerPhrases: ["object pooling", "arena allocator", "gc pause stutter", "zero allocation loop", "heap churn", "frame memory spike", "bump allocator"],
    companionTerms: ["ecs-data-oriented-design", "frame-time-profiling-cpu-gpu-budgets"],
    relatedTerms: ["fixed-timestep-frame-interpolation", "event-queues-command-input-buffering", "audio-mixing-spatialization-voice-stealing", "webgl-webgpu-browser-context-loss"],
    promptRule: "Eliminate steady-state per-frame heap allocations by using fixed-capacity object pools with explicit reset/exhaustion rules and O(1)-reset per-frame scratch arenas.",
    promptAvoid: "allocating new objects, arrays, closures, or strings every frame inside hot update or render loops.",
    demoConfig: {
      archetype: "funnel-flow-sankey",
      caption: "Track 4,000 per-frame transient objects from spawn to memory pressure under naive heap allocation versus pooled and arena paths.",
      modes: [
        {
          id: "naive-heap",
          label: "Naive per-frame `new`",
          steps: [
            { label: "Transient objects spawned / frame", count: 4000, pctOfStart: 100 },
            { label: "Heap allocations triggered", count: 4000, pctOfStart: 100, dropoffNote: "Every particle, vector, and query list hits the heap" },
            { label: "Promoted to Gen-1/Major GC", count: 600, pctOfStart: 15, dropoffNote: "Short-lived bursts survive minor sweeps" },
            { label: "Triggering 24 ms GC hitch", count: 400, pctOfStart: 10, dropoffNote: "Drops 2 consecutive frames in combat" },
          ],
          headlineMetric: { label: "GC stutter / min", value: "14 hitches (24 ms)" },
        },
        {
          id: "pooled-arena",
          label: "Object Pool + Frame Arena",
          steps: [
            { label: "Transient objects spawned / frame", count: 4000, pctOfStart: 100 },
            { label: "Served from preallocated pool/arena", count: 4000, pctOfStart: 100, dropoffNote: "O(1) free-list pop and pointer bump" },
            { label: "Heap allocations triggered", count: 0, pctOfStart: 0, dropoffNote: "Zero bytes added to managed heap" },
          ],
          headlineMetric: { label: "GC stutter / min", value: "0 hitches (0 B/frame)" },
        },
      ],
    },
  },
  {
    slug: "spatial-partitioning-bvh-grids",
    term: "Spatial partitioning (quadtrees, octrees, BVH & spatial hash grids)",
    aka: ["spatial partitioning", "BVH", "spatial hash grid", "quadtree octree"],
    domain: "game-dev-graphics",
    short: "Index world positions in grids, trees, or bounding-volume hierarchies to turn O(n^2) proximity queries into O(n log n).",
    definition: "Checking every entity against every other entity for collisions, line-of-sight, or neighborhood AI scales quadratically and collapses past a few hundred active objects. Spatial partitioning organizes geometry into spatial buckets so queries inspect only nearby candidates: uniform spatial hash grids give O(1) cell lookups for similarly sized dynamic agents, quadtrees and octrees subdivide sparse open worlds recursively, and Bounding Volume Hierarchies (BVH) tightly wrap mixed-size meshes for fast raycasts and frustum tests. Choosing the wrong index—such as a fine grid for giant terrain meshes—reintroduces worst-case cell-straddling overhead.",
    voiceLineage: {
      primaryVoice: "Robert Nystrom · Spatial Partitioning",
      voiceId: "carmack-nystrom-gamedev",
      traditionNote: "A classic real-time indexing discipline that matches spatial data structures to object size distribution, movement frequency, and query shape.",
    },
    typicalValues: [
      "Spatial hash cell width: 1.5x–2.5x the largest common dynamic entity diameter",
      "BVH Surface Area Heuristic (SAH) leaf capacity: 4–8 primitives",
      "Query speedup at 5,000 entities: ~12.5M pairs reduced to < 15k checks",
    ],
    implementationNotes: [
      "Pick a uniform spatial hash grid when dynamic entities have similar radii and move every frame, clearing or double-buffering cell lists in linear time.",
      "Use a dynamic BVH with fat AABBs (padded by velocity margin) for mixed-size 3D physics bodies and raycasts so small motions avoid tree refits.",
      "Keep static world geometry in a separate immutable BVH built offline rather than rebuilding it alongside moving characters every tick.",
      "Avoid putting giant objects (like trigger zones covering half the map) into a fine grid; route oversized bounds to a dedicated overflow list.",
    ],
    antiPatterns: [
      "Running naive O(n^2) nested loops across all entities for collision, aggro radius, or boid separation.",
      "Rebuilding a deep pointer-based quadtree from scratch every frame with dynamic heap nodes.",
      "Choosing a grid cell size 10x smaller than the largest entity so every move touches dozens of hash buckets.",
      "Storing static level triangles and rapidly moving projectiles in the exact same mutable hierarchy.",
    ],
    triggerPhrases: ["spatial partitioning", "spatial hash grid", "bounding volume hierarchy", "quadtree octree", "proximity query", "o n squared collision", "broad phase acceleration"],
    companionTerms: ["broad-narrow-phase-collision-swept", "lod-frustum-occlusion-culling"],
    relatedTerms: ["ecs-data-oriented-design", "object-pooling-arena-allocators", "behavior-trees-utility-ai-navmesh", "frame-time-profiling-cpu-gpu-budgets", "raycasting"],
    promptRule: "Index dynamic and static geometry separately using a spatial hash grid for uniform moving agents or a fat-AABB BVH for mixed-size raycasts and physics.",
    promptAvoid: "running O(n^2) all-pairs proximity checks or rebuilding pointer-heavy spatial trees on the heap every tick.",
    demoConfig: {
      archetype: "architecture-tradeoff-dial",
      caption: "Weight your scene's movement churn, object size variance, and raycast needs to pick the right spatial index.",
      axes: ["Dynamic Update Speed", "Mixed-Size Objects", "Raycast & Frustum Speed", "Sparse World Partitioning"],
      options: [
        { id: "hash-grid", label: "Uniform Spatial Hash Grid", scores: [96, 35, 55, 45], bestFor: "Thousands of similarly sized moving units, particles, or 2D bullets", avoidWhen: "Objects span 100x size ratios or long diagonal raycasts dominate" },
        { id: "dynamic-bvh", label: "Dynamic BVH (Fat AABB)", scores: [76, 96, 95, 72], bestFor: "3D physics engines, mixed-scale props, and heavy raycast / frustum queries", avoidWhen: "All entities are tiny uniform particles moving chaotically every frame" },
        { id: "quad-octree", label: "Quadtree / Octree", scores: [62, 72, 75, 96], bestFor: "Sparse open-world terrain streaming with clustered point-of-interest zones", avoidWhen: "Tight non-uniform meshes straddle root split planes" },
      ],
      presets: [
        { id: "swarm-2d", label: "10k uniform bullets & zombies", recommendedOptionId: "hash-grid", rationale: "Uniform radii and constant per-frame motion reward O(1) flat grid hashing with zero tree rebalancing." },
        { id: "3d-physics-ray", label: "3D mixed-scale physics & raycasts", recommendedOptionId: "dynamic-bvh", rationale: "Tight bounding volumes and SAH splits handle giant buildings next to tiny debris while accelerating ray traversal." },
        { id: "open-world-sparse", label: "Sparse open-world region streaming", recommendedOptionId: "quad-octree", rationale: "Adaptive spatial subdivision skips vast empty regions without hashing infinite coordinates." },
      ],
    },
  },
  {
    slug: "broad-narrow-phase-collision-swept",
    term: "Collision detection",
    aka: ["broad-phase narrow-phase", "SAT and GJK", "continuous collision detection", "swept tunneling guard"],
    domain: "game-dev-graphics",
    short: "Prune distant pairs with AABB broad phases, solve exact SAT/GJK contacts, and sweep fast bodies to stop tunneling.",
    definition: "Real-time collision detection runs as a two-stage funnel: the broad phase tests cheap axis-aligned bounding boxes (AABBs) via a spatial index or sweep-and-prune to discard >99% of non-overlapping pairs, and the narrow phase runs exact geometry solvers such as Separating Axis Theorem (SAT) or Gilbert-Johnson-Keerthi (GJK) plus EPA only on the surviving overlapping candidates. Discrete frame-by-frame overlap tests still fail when a fast bullet or falling character moves further than its own thickness in one tick and teleports through thin walls. Continuous Collision Detection (CCD) or swept ray/capsule casts compute the exact time-of-impact along the motion path to prevent tunneling.",
    voiceLineage: {
      primaryVoice: "Casey Muratori · Collision & GJK",
      voiceId: "carmack-nystrom-gamedev",
      traditionNote: "A geometric precision tradition that pairs fast conservative culling with clean convex narrow-phase solvers and swept motion tests for high-speed bodies.",
    },
    typicalValues: [
      "Broad-phase pair pruning: eliminates 98–99.9% of all N*(N-1)/2 pairs",
      "CCD trigger threshold: displacement per tick > 0.5x minimum collider thickness",
      "Narrow-phase GJK convergence: typically 3–6 simplex iterations per convex pair",
    ],
    implementationNotes: [
      "Compute cheap AABB or bounding-sphere tests first and filter by collision layer bitmasks before invoking any polygon or convex-hull narrow phase.",
      "Enable swept CCD selectively on fast projectiles, player capsules, and thin doors rather than globally on every slow crate to protect CPU budget.",
      "Add collision skin-width margin and depenetration slop so resting contacts do not jitter endlessly from floating-point rounding.",
      "Prefer convex decompositions or capsule proxies over raw high-poly triangle meshes for dynamic rigid bodies.",
    ],
    antiPatterns: [
      "Running triangle-mesh intersection checks directly across all actors without a broad-phase AABB pass.",
      "Using discrete overlap checks for fast projectiles or dashing characters, letting players clip cleanly through thin walls.",
      "Testing collision layers only after computing full narrow-phase contact manifolds.",
      "Thickening every level wall by 2 meters as a hack instead of adding swept ray/capsule checks for fast movers.",
    ],
    triggerPhrases: ["broad phase narrow phase", "collision tunneling", "continuous collision detection", "gjk sat collision", "bullets pass through walls", "swept collision test", "aabb pruning"],
    companionTerms: ["spatial-partitioning-bvh-grids", "fixed-timestep-frame-interpolation"],
    relatedTerms: ["deterministic-simulation-float-drift", "lag-compensation-hitbox-rewind", "ecs-data-oriented-design", "game-feel-juice-coyote-hitstop", "raycasting"],
    promptRule: "Split collision into a layer-filtered AABB broad phase and an exact SAT/GJK narrow phase, and apply swept CCD whenever single-tick travel exceeds half the collider thickness.",
    promptAvoid: "running discrete overlap checks on fast-moving bodies or skipping broad-phase AABB pruning.",
    demoConfig: {
      archetype: "funnel-flow-sankey",
      caption: "Follow 500,000 candidate body pairs through broad-phase AABB culling, layer masks, and narrow-phase GJK/swept contact resolution.",
      modes: [
        {
          id: "unfiltered",
          label: "No Broad Phase (All-Pairs)",
          steps: [
            { label: "Total entity pairs (N=1000)", count: 500000, pctOfStart: 100 },
            { label: "Sent to narrow-phase solver", count: 500000, pctOfStart: 100, dropoffNote: "Every pair runs convex polygon math" },
            { label: "Actual colliding contacts", count: 150, pctOfStart: 0.03, dropoffNote: "99.97% of narrow-phase CPU time wasted" },
          ],
          headlineMetric: { label: "Collision CPU cost", value: "28.4 ms (drops to 30 FPS)" },
        },
        {
          id: "two-phase-ccd",
          label: "BVH Broad Phase + GJK + Swept CCD",
          steps: [
            { label: "Total entity pairs (N=1000)", count: 500000, pctOfStart: 100 },
            { label: "Surviving BVH AABB overlap", count: 2500, pctOfStart: 0.5, dropoffNote: "99.5% rejected by spatial AABB tree" },
            { label: "Passing collision layer bitmask", count: 600, pctOfStart: 0.12, dropoffNote: "Friendly-fire & trigger exclusions" },
            { label: "Exact GJK / Swept CCD contacts", count: 150, pctOfStart: 0.03, dropoffNote: "Zero tunneling on fast projectiles" },
          ],
          headlineMetric: { label: "Collision CPU cost", value: "0.9 ms (60 FPS safe)" },
        },
      ],
    },
  },
  {
    slug: "deterministic-simulation-float-drift",
    term: "Deterministic simulation",
    aka: ["floating-point drift", "cross-platform determinism", "fixed-point physics"],
    domain: "game-dev-graphics",
    short: "Guarantee identical simulation state from identical inputs by controlling math precision, RNG streams, and iteration order.",
    definition: "A deterministic simulation produces bit-identical world state on every run and machine given the same initial seed and input stream, which underpins rollback netcode, lockstep RTS multiplayer, and compact input-log replays. Determinism breaks subtly through floating-point drift—compiler fast-math flags, fused multiply-add (FMA) differences, platform-divergent sin/cos implementations, unseeded hash-map iteration, or multithreaded reduction order. Engineers enforce determinism via fixed-point integer math or strict IEEE-754 software transcendentals, explicit sorted iteration, isolated PRNG streams, and per-tick state checksums that flag desyncs on the exact frame they occur.",
    voiceLineage: {
      primaryVoice: "Glenn Fiedler · Deterministic Lockstep",
      voiceId: "carmack-nystrom-gamedev",
      traditionNote: "A strict simulation-integrity tradition that treats cross-CPU bit-for-bit reproducibility as an architectural invariant enforced by fixed-point math or controlled IEEE-754 rules and frame checksums.",
    },
    typicalValues: [
      "Fixed-point format: Q16.16 or Q32.32 signed integers for cross-architecture lockstep",
      "Desync detection: 32-bit or 64-bit state hash exchanged every 1–10 ticks",
      "Fast-math flags (`-ffast-math` / `/fp:fast`): strictly forbidden in simulation modules",
    ],
    implementationNotes: [
      "Never iterate over pointer-hashed sets or randomized hash maps in simulation logic; sort by stable entity ID before processing.",
      "Replace standard library `sin`, `cos`, `atan2`, and `sqrt` with deterministic lookup/polynomial implementations or fixed-point math across Windows, macOS, ARM, and x86.",
      "Keep gameplay PRNG completely separate from cosmetic RNG (particles, ambient audio, camera shake) so graphics settings never shift gameplay rolls.",
      "Emit a rolling simulation state checksum every tick in CI soak tests and cross-platform multiplayer to pinpoint the exact tick and subsystem of any desync.",
    ],
    antiPatterns: [
      "Enabling compiler `-ffast-math` or FMA contraction on simulation physics code while promising cross-platform replays or lockstep.",
      "Calling global `Math.random()` or sharing one PRNG between gameplay crits and client-side particle effects.",
      "Iterating `HashMap` or `unordered_map` entries in arbitrary memory order when resolving simultaneous combat hits.",
      "Discovering multiplayer desyncs 4 minutes after divergence because no per-tick state hash comparison exists.",
    ],
    triggerPhrases: ["deterministic simulation", "floating point drift", "multiplayer desync", "fixed point math", "bit identical replay", "cross platform determinism", "state hash desync"],
    companionTerms: ["fixed-timestep-frame-interpolation", "rollback-netcode-vs-lockstep"],
    relatedTerms: ["save-state-serialization-replays", "procedural-generation-noise-wfc-rng", "broad-narrow-phase-collision-swept", "macro-determinism-side-effects"],
    promptRule: "Guarantee simulation determinism with fixed timesteps, deterministic math (fixed-point or strict IEEE-754 without fast-math), sorted iteration order, gameplay-isolated PRNGs, and per-tick state hashes.",
    promptAvoid: "relying on fast-math floats, hash-map iteration order, or shared cosmetic/gameplay RNG inside deterministic simulation code.",
    demoConfig: {
      archetype: "schema-contract-validator",
      caption: "Validate a simulation module contract against the hidden sources of cross-platform floating-point drift and desync.",
      baselineSchema: [
        { field: "math_mode", type: "enum", required: true, constraint: "fixed_q16_16 or strict_ieee754_no_fma" },
        { field: "transcendentals", type: "string", required: true, constraint: "bundled deterministic libm / LUT" },
        { field: "entity_iteration", type: "enum", required: true, constraint: "sorted_entity_id" },
        { field: "rng_stream", type: "string", required: true, constraint: "gameplay_only_seeded_prng" },
        { field: "tick_checksum", type: "uint64", required: true, constraint: "emitted every tick" },
      ],
      mutations: [
        {
          id: "cosmetic-rng-split",
          label: "Add separate visual particle RNG",
          diffSummary: "Adds an isolated cosmetic_rng stream used exclusively by client particle emitters.",
          severity: "compatible",
          failingChecks: [],
          downstreamImpact: "Gameplay state hashes remain bit-identical across low and ultra graphics presets.",
        },
        {
          id: "fast-math-flag",
          label: "Enable -ffast-math for physics",
          diffSummary: "Switches simulation build flags to -ffast-math with hardware FMA contraction.",
          severity: "breaking",
          failingChecks: ["math_mode violates strict_ieee754_no_fma", "ARM64 vs x86_64 tick_checksum diverges at tick 412"],
          downstreamImpact: "Cross-platform rollback and lockstep matches desync silently within 10 seconds.",
        },
        {
          id: "hashmap-iter",
          label: "Iterate unordered map for combat",
          diffSummary: "Changes entity_iteration from sorted_entity_id to hash-table bucket order.",
          severity: "breaking",
          failingChecks: ["entity_iteration violates sorted_entity_id", "simultaneous knockback resolution order nondeterministic"],
          downstreamImpact: "Replay files fail to reproduce recorded matches even on the same machine.",
        },
      ],
    },
  },
  {
    slug: "event-queues-command-input-buffering",
    term: "Commands, events and input buffering",
    aka: ["command pattern", "game event queue", "input ring buffer", "decoupled event bus"],
    domain: "game-dev-graphics",
    short: "Reify player actions as serializable commands and pass subsystem events through bounded queues to decouple gameplay.",
    definition: "The Command Pattern turns player inputs and AI intentions into first-class data structs rather than immediate method calls, making input remapping, undo stacks, deterministic replays, and network transmission trivial. Pairing commands with a bounded ring-buffer Event Queue decouples producers (collision, combat, achievements) from consumers (audio, UI, analytics) so a burst of 50 simultaneous impacts never causes re-entrant call-stack blowups or stalls the physics tick. Input buffering extends the same queue with short timestamped windows so button presses arriving a few frames early still fire cleanly as soon as an action becomes legal.",
    voiceLineage: {
      primaryVoice: "Robert Nystrom · Game Programming Patterns",
      voiceId: "carmack-nystrom-gamedev",
      traditionNote: "A foundational game-architecture pattern family that reifies actions as data and separates event production from consumption across frame boundaries.",
    },
    typicalValues: [
      "Input command struct: 8–32 bytes bit-packed per player per tick",
      "Ring-buffer event queue capacity: 256–4,096 preallocated slots per subsystem",
      "Input buffer retention window: 80–150 ms (5–9 frames at 60 FPS)",
    ],
    implementationNotes: [
      "Store events in a preallocated contiguous ring buffer or double-buffered array per frame rather than dynamically allocating callback closures.",
      "Coalesce duplicate high-frequency events (such as 12 identical footstep or impact sounds in the same tick) before dispatching to the audio mixer.",
      "Keep command objects pure data with an explicit tick number so the exact same struct feeds local execution, replay logs, and netcode packets.",
      "Guard against infinite event-cascade loops by draining only the previous frame's queue snapshot during each tick.",
    ],
    antiPatterns: [
      "Invoking audio, UI, particle, and save systems synchronously inside deep physics collision callbacks, creating fragile re-entrant coupling.",
      "Allocating heap event objects and subscribing anonymous closures that leak listeners whenever entities respawn.",
      "Allowing an unbounded event queue to drain forever when one event handler emits another event in the same pass.",
      "Hard-wiring keyboard scan codes directly inside character movement logic instead of mapping inputs to abstract commands.",
    ],
    triggerPhrases: ["command pattern game", "game event queue", "input buffering", "decoupled game events", "action replay commands", "event ring buffer", "reentrant callback bug"],
    companionTerms: ["game-feel-juice-coyote-hitstop", "save-state-serialization-replays"],
    relatedTerms: ["fixed-timestep-frame-interpolation", "object-pooling-arena-allocators", "client-side-prediction-reconciliation", "audio-mixing-spatialization-voice-stealing"],
    promptRule: "Capture inputs as fixed-size serializable commands with a short input buffer, and route cross-subsystem notifications through bounded preallocated event queues.",
    promptAvoid: "tightly coupling physics callbacks directly to UI/audio side effects or allocating unbounded listener chains.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "Trace how reified commands and a bounded event ring buffer absorb combat bursts without blocking physics or dropping early inputs.",
      nodes: [
        { id: "input", label: "Raw Input Poll", layer: "Device", defaultLatencyMs: 0.2 },
        { id: "cmd", label: "Command Buffer", layer: "Input", defaultLatencyMs: 0.1 },
        { id: "sim", label: "Simulation Tick", layer: "Gameplay", defaultLatencyMs: 3.1 },
        { id: "queue", label: "Event Ring Queue", layer: "Bus", defaultLatencyMs: 0.2 },
        { id: "sub", label: "Audio / UI / Replay", layer: "Consumers", defaultLatencyMs: 1.4 },
      ],
      edges: [
        { from: "input", to: "cmd" },
        { from: "cmd", to: "sim" },
        { from: "sim", to: "queue" },
        { from: "queue", to: "sub" },
      ],
      scenarios: [
        {
          id: "buffered-clean",
          label: "Buffered & Queued (Steady)",
          nodeStates: { input: "healthy", cmd: "healthy", sim: "healthy", queue: "healthy", sub: "healthy" },
          summaryMetric: { label: "Dropped inputs / Re-entrancy", value: "0 / None" },
          explanation: "Commands feed simulation cleanly and duplicate hit events coalesce inside the ring buffer before audio and UI drain them.",
        },
        {
          id: "burst-sync-coupled",
          label: "50-hit burst (No Queue)",
          nodeStates: { input: "healthy", cmd: "healthy", sim: "failed", queue: "skipped", sub: "degraded" },
          summaryMetric: { label: "Physics spike / Voice clip", value: "+11.4 ms / Clipped" },
          explanation: "Bypassing the event queue runs 50 synchronous UI and audio callbacks mid-collision, blowing the 16.67 ms budget.",
        },
        {
          id: "replay-playback",
          label: "Deterministic Replay Mode",
          nodeStates: { input: "skipped", cmd: "replaying", sim: "healthy", queue: "healthy", sub: "healthy" },
          summaryMetric: { label: "Replay fidelity", value: "100% identical ticks" },
          explanation: "Swapping live device polling for the recorded command stream replays the exact match without touching simulation code.",
        },
      ],
    },
  },
  {
    slug: "save-state-serialization-replays",
    term: "Save games and replays",
    aka: ["save game serialization", "save schema versioning", "input log replay", "atomic save write"],
    domain: "game-dev-graphics",
    short: "Version save schemas with explicit migrations, write saves atomically, and choose input-log or snapshot replays deliberately.",
    definition: "Save-state systems must preserve player progress across years of game patches without corrupting files on crash or power loss. Production serializers write a magic header, explicit schema version, and checksum, run ordered forward migration functions on load, and commit via atomic write-to-temp plus fsync and rename so a crash mid-save never truncates the existing file. Replay systems face a companion choice: deterministic input-log replays are tiny (kilobytes per match) but break if simulation logic changes across patches, whereas periodic keyframe state snapshots support scrubbing and cross-version playback at higher storage cost.",
    voiceLineage: {
      primaryVoice: "Robert Nystrom · Game Architecture",
      voiceId: "carmack-nystrom-gamedev",
      traditionNote: "A durability-focused engineering practice that treats player save files as long-lived versioned contracts protected by explicit migrations, checksums, and atomic writes.",
    },
    typicalValues: [
      "Input-log replay size: 20–150 KB for a 10-minute match",
      "Keyframe snapshot interval for scrubbable replays: every 5–30 seconds",
      "Save write durability: temp file + fsync + atomic rename + 1 rotating backup",
    ],
    implementationNotes: [
      "Include a magic number, integer schema version, engine build ID, and CRC32/XXHash checksum in every save header.",
      "Serialize stable semantic entity/item IDs rather than raw memory pointers or C++ struct layouts that shift with padding or compiler changes.",
      "Write saves to `save.tmp`, flush to disk, and atomically rename over `save.dat` while keeping the prior good save as `save.bak`.",
      "Keep golden save fixtures from every shipped game version in CI and run automated migration load tests before every patch release.",
    ],
    antiPatterns: [
      "Dumping raw in-memory structs directly to disk (`fwrite(&state, sizeof(state))`), breaking every player's save whenever a field is added.",
      "Overwriting the active save file in place so a crash or power cut during autosave wipes 60 hours of progress.",
      "Assuming input-log replays will keep working after balance patches change weapon speed or physics constants.",
      "Serializing transient derived caches (like NavMesh paths or animation blend timers) that can be recomputed cleanly on load.",
    ],
    triggerPhrases: ["save game serialization", "save file corruption", "save schema versioning", "game replay system", "atomic save file", "patch breaks saves", "input log replay"],
    companionTerms: ["deterministic-simulation-float-drift", "event-queues-command-input-buffering"],
    relatedTerms: ["schema-evolution-compatibility", "rollback-netcode-vs-lockstep", "entity-interpolation-snapshot-compression", "session-checkpoint-resume-replay"],
    promptRule: "Version every save file with a header and checksum, write atomically via temp-and-rename with migrations tested on golden fixtures, and separate input-log replays from cross-patch snapshots.",
    promptAvoid: "dumping raw struct memory layouts to disk or overwriting active save files in place without atomic swap.",
    demoConfig: {
      archetype: "schema-contract-validator",
      caption: "Test save-file schema changes and replay assumptions against backward-compatibility and crash-safety invariants.",
      baselineSchema: [
        { field: "header_version", type: "uint32", required: true, constraint: "monotonic schema version" },
        { field: "payload_crc32", type: "uint32", required: true, constraint: "verified before deserialize" },
        { field: "player_inventory", type: "array<ItemId>", required: true, constraint: "stable string/enum IDs" },
        { field: "sim_build_hash", type: "string", required: true, constraint: "required for input-log replay" },
      ],
      mutations: [
        {
          id: "add-stamina-migrated",
          label: "Add stamina field + v3 to v4 migrator",
          diffSummary: "Bumps header_version to 4 and supplies default stamina=100 when migrating v3 saves.",
          severity: "compatible",
          failingChecks: [],
          downstreamImpact: "All shipped v1–v3 golden save files load cleanly with zero progress loss.",
        },
        {
          id: "raw-struct-reorder",
          label: "Reorder C++ struct fields without version bump",
          diffSummary: "Moves inventory offset in raw binary dump while keeping header_version=3.",
          severity: "breaking",
          failingChecks: ["header_version unchanged despite incompatible layout", "v3 golden save inventory reads corrupted garbage"],
          downstreamImpact: "Existing player saves crash on load or silently corrupt equipped gear.",
        },
        {
          id: "patch-breaks-input-replay",
          label: "Change jump gravity without build-hash gate",
          diffSummary: "Updates physics constant while attempting to play prior-patch input-log replay.",
          severity: "warning",
          failingChecks: ["sim_build_hash mismatch on input-log replay"],
          downstreamImpact: "Old replay diverges mid-match unless gated by build hash or stored as keyframe snapshots.",
        },
      ],
    },
  },
  {
    slug: "behavior-trees-utility-ai-navmesh",
    term: "Game AI",
    aka: ["behavior tree", "utility AI", "NavMesh pathfinding", "A* funnel smoothing"],
    domain: "game-dev-graphics",
    short: "Compose NPC decisions with Behavior Trees or Utility AI curves, and route movement cleanly over polygon NavMeshes.",
    definition: "Game AI separates decision-making from spatial navigation so agents feel responsive without burning CPU. Behavior Trees compose modular selectors, sequences, and decorators into readable, designer-editable priority hierarchies, while Utility AI scores candidate actions using normalized response curves (health, distance, ammo) to avoid brittle binary threshold flapping. For movement, agents search a convex polygon Navigation Mesh (NavMesh) using A* and pull the corridor tight with the Simple Stupid Funnel Algorithm, producing natural diagonal paths with orders of magnitude fewer nodes than dense grid tiles.",
    voiceLineage: {
      primaryVoice: "Robert Nystrom · Game AI Architecture",
      voiceId: "carmack-nystrom-gamedev",
      traditionNote: "A practical game-AI architecture tradition that favors composable decision trees, continuous utility scoring with hysteresis, and convex polygon navigation over tangled state spaghetti.",
    },
    typicalValues: [
      "AI decision tick cadence: 5–10 Hz staggered across agents (not 60 Hz per NPC)",
      "NavMesh A* node budget: 1–2 ms total per frame via time-sliced path queue",
      "Utility AI hysteresis bonus: +10–15% commitment bias to prevent action thrashing",
    ],
    implementationNotes: [
      "Time-slice A* pathfinding requests through a bounded per-frame queue so 40 alerted enemies never spike a single frame simultaneously.",
      "Apply funnel string-pulling on the raw NavMesh polygon corridor so NPCs walk smoothly around corners instead of zig-zagging between polygon centroids.",
      "Add hysteresis or cooldown commitment to Utility AI scores so an agent hovering near 30% health does not oscillate rapidly between attack and flee.",
      "Use local steering (RVO/ORCA) on top of NavMesh paths so squads flow around each other without stacking on one point.",
    ],
    antiPatterns: [
      "Recomputing full A* paths on a fine 2D grid every single frame for every active NPC.",
      "Building a 30-state Finite State Machine with O(n^2) hand-wired transitions that breaks whenever a new enemy ability is added.",
      "Omitting hysteresis in Utility AI or BT conditions, making NPCs stutter back and forth at distance or health thresholds.",
      "Running expensive line-of-sight raycasts synchronously for all agents on the same tick instead of staggering updates.",
    ],
    triggerPhrases: ["behavior tree ai", "utility ai scoring", "navmesh pathfinding", "a star pathfinding", "npc decision thrashing", "funnel path smoothing", "finite state machine spaghetti"],
    companionTerms: ["spatial-partitioning-bvh-grids", "animation-state-machines-blend-ik"],
    relatedTerms: ["event-queues-command-input-buffering", "ecs-data-oriented-design", "frame-time-profiling-cpu-gpu-budgets", "state-machine-bounded-autonomy", "pathfinding"],
    promptRule: "Choose Behavior Trees for authored priority choreography or Utility AI with hysteresis for dynamic trade-offs, and time-slice NavMesh A* pathfinding with funnel smoothing.",
    promptAvoid: "recomputing full grid A* paths every frame per agent or wiring deeply entangled all-to-all FSMs.",
    demoConfig: {
      archetype: "architecture-tradeoff-dial",
      caption: "Compare game AI decision architectures across authoring clarity, dynamic nuance, scalability, and runtime predictability.",
      axes: ["Authoring Clarity", "Dynamic Trade-off Nuance", "Complex Agent Scale", "Zero-Overhead Simplicity"],
      options: [
        { id: "fsm", label: "Finite State Machine", scores: [75, 25, 30, 96], bestFor: "Simple props, doors, turrets, and 3–5 state enemies", avoidWhen: "Agents exceed ~8 states with cross-cutting interrupts" },
        { id: "bt", label: "Behavior Tree", scores: [94, 65, 88, 70], bestFor: "Authored boss fights, stealth guards, and designer-tuned tactical routines", avoidWhen: "Dozens of competing continuous needs must be weighed smoothly" },
        { id: "utility", label: "Utility AI (Response Curves)", scores: [68, 96, 85, 62], bestFor: "Sims, survival ecosystems, and squad combat balancing health, cover, and ammo", avoidWhen: "Strict scripted story sequences must execute in exact order" },
      ],
      presets: [
        { id: "simple-turret", label: "Door / Patrol Turret (4 states)", recommendedOptionId: "fsm", rationale: "Minimal code and zero abstraction overhead win when states are few and transitions are fixed." },
        { id: "boss-choreo", label: "Authored Stealth & Boss AI", recommendedOptionId: "bt", rationale: "Visual priority trees with decorators and interrupts let designers author deterministic tactics cleanly." },
        { id: "sandbox-squad", label: "Dynamic Survival / Squad AI", recommendedOptionId: "utility", rationale: "Continuous utility curves with hysteresis balance competing needs naturally without exponential branch logic." },
      ],
    },
  },
  {
    slug: "graphics-pipeline-shaders-compute",
    term: "Graphics pipeline architecture (vertex, rasterizer, fragment & compute)",
    aka: ["graphics pipeline", "vertex fragment compute shaders", "rasterization pipeline", "early-Z rejection", "shader"],
    domain: "game-dev-graphics",
    short: "Trace geometry from vertex buffers through rasterization and fragment quads, and know when compute shaders bypass it.",
    definition: "The real-time GPU graphics pipeline transforms indexed vertex buffers in programmable vertex shaders, clips and rasterizes triangles into 2x2 pixel quads, runs early depth (Early-Z) rejection, executes programmable fragment shaders to compute surface color, and blends outputs into render targets via ROPs. Because GPUs execute fragment shaders in lockstep 2x2 quads and wide 32- or 64-lane waves, tiny sub-pixel triangles suffer severe quad overdraw and low occupancy. Programmable compute shaders bypass fixed-function rasterization entirely, unlocking GPU-driven culling, particle simulation, tiled lighting, and post-processing with explicit shared threadgroup memory.",
    voiceLineage: {
      primaryVoice: "John Carmack · Real-Time Rendering",
      voiceId: "carmack-nystrom-gamedev",
      traditionNote: "A hardware-grounded rendering tradition that reasons directly from GPU wave occupancy, memory bandwidth, early-Z rejection, and fixed-function stage bottlenecks.",
    },
    typicalValues: [
      "GPU execution wave/warp width: 32 threads (NVIDIA/Apple) or 64 threads (AMD)",
      "Fragment helper-lane waste on 1-pixel triangles: up to 75% of shader lanes idle",
      "Depth pre-pass overhead: ~0.4–1.0 ms to eliminate expensive opaque fragment overdraw",
    ],
    implementationNotes: [
      "Sort opaque geometry roughly front-to-back (or run a cheap Z pre-pass) so hardware Early-Z discards occluded pixels before heavy PBR fragment shaders execute.",
      "Avoid `discard` or writing custom `gl_FragDepth` in opaque fragment shaders unless required, as both disable hardware Early-Z optimizations.",
      "Use compute shaders for screen-space post-processing, particle physics, and frustum culling where arbitrary memory scatter/gather and shared local memory shine.",
      "Eliminate dynamic branch divergence across neighboring pixels inside hot fragment shaders to keep SIMD wave efficiency high.",
    ],
    antiPatterns: [
      "Drawing opaque meshes back-to-front or in arbitrary order, shading the same screen pixels 4–6 times over.",
      "Using `discard` alpha-testing on massive overlapping foliage quads without an opaque depth pass, crippling Early-Z.",
      "Feeding dense high-poly meshes at distant camera ranges so sub-pixel triangles waste 75% of fragment quad lanes.",
      "Assuming vertex shader cost dominates when GPU profiler timestamps show 80% of frame time sits in fragment bandwidth and ROPs.",
    ],
    triggerPhrases: ["graphics pipeline", "vertex fragment shader", "early z rejection", "quad overdraw", "compute shader", "gpu rasterization", "shader wave occupancy"],
    companionTerms: ["draw-call-batching-gpu-instancing", "frame-time-profiling-cpu-gpu-budgets"],
    relatedTerms: ["forward-deferred-clustered-shading", "lod-frustum-occlusion-culling", "shader-compilation-stutter-pso-warmup", "post-processing-budgets-tonemapping-aa"],
    promptRule: "Structure render passes around hardware Early-Z (front-to-back opaque order or Z pre-pass), prevent tiny-triangle quad overdraw, and offload non-raster work to compute shaders.",
    promptAvoid: "breaking Early-Z with unnecessary fragment discards or drawing opaque geometry back-to-front with heavy overdraw.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "Follow a frame through GPU rasterization stages and see how Early-Z rejection versus back-to-front overdraw shifts fragment cost.",
      nodes: [
        { id: "ia", label: "Input Assembler", layer: "Geometry", defaultLatencyMs: 0.4 },
        { id: "vs", label: "Vertex Shader", layer: "Geometry", defaultLatencyMs: 1.2 },
        { id: "rast", label: "Rasterizer & Early-Z", layer: "Fixed", defaultLatencyMs: 0.8 },
        { id: "fs", label: "Fragment Shader", layer: "Shading", defaultLatencyMs: 3.4 },
        { id: "rop", label: "Blend / ROP Output", layer: "Output", defaultLatencyMs: 0.9 },
      ],
      edges: [
        { from: "ia", to: "vs" },
        { from: "vs", to: "rast" },
        { from: "rast", to: "fs" },
        { from: "fs", to: "rop" },
      ],
      scenarios: [
        {
          id: "early-z-front-to-back",
          label: "Front-to-Back + Early-Z",
          nodeStates: { ia: "healthy", vs: "healthy", rast: "healthy", fs: "healthy", rop: "healthy" },
          summaryMetric: { label: "Avg overdraw / GPU pass", value: "1.1x / 6.7 ms" },
          explanation: "Early-Z discards occluded fragments before shading so expensive PBR math runs almost once per visible pixel.",
        },
        {
          id: "discard-overdraw",
          label: "Back-to-Front + Frag Discard",
          nodeStates: { ia: "healthy", vs: "healthy", rast: "degraded", fs: "failed", rop: "degraded" },
          summaryMetric: { label: "Avg overdraw / GPU pass", value: "4.6x / 19.2 ms" },
          explanation: "Disabling Early-Z with opaque discards and poor sort order forces full fragment shading on hidden geometry behind walls.",
        },
        {
          id: "subpixel-quad-waste",
          label: "Sub-pixel Mesh (No LOD)",
          nodeStates: { ia: "degraded", vs: "degraded", rast: "failed", fs: "failed", rop: "healthy" },
          summaryMetric: { label: "Active quad lanes", value: "25% (3/4 wasted)" },
          explanation: "Dense un-LODed triangles smaller than one pixel still launch full 2x2 fragment quads, wasting 75% of ALU throughput.",
        },
      ],
    },
  },
  {
    slug: "draw-call-batching-gpu-instancing",
    term: "Draw call optimization",
    aka: ["draw call batching", "GPU instancing", "texture atlas", "DrawIndexedInstanced", "draw call"],
    domain: "game-dev-graphics",
    short: "Collapse thousands of per-object draw calls into batched, instanced, or indirect submissions to eliminate CPU driver stalls.",
    definition: "Every individual draw call forces the CPU and graphics driver to validate pipeline state, bind descriptors, and write command packets, so issuing 5,000 separate draw calls saturates the main render thread long before the GPU runs out of shading power. Draw-call batching merges static geometry sharing a material into combined vertex buffers, texture atlases or texture arrays eliminate material-switch breaks, and GPU instancing renders thousands of trees, rocks, or soldiers in one `DrawIndexedInstanced` call using a per-instance transform buffer. At higher scale, GPU-driven `MultiDrawIndirect` lets a compute shader cull objects and emit draw arguments directly in VRAM without CPU intervention.",
    voiceLineage: {
      primaryVoice: "John Carmack · GPU Submission",
      voiceId: "carmack-nystrom-gamedev",
      traditionNote: "A CPU-to-GPU submission discipline that minimizes state changes and driver overhead by grouping draws by pipeline state, packing textures, and pushing repetition into GPU instancing.",
    },
    typicalValues: [
      "Mobile / WebGL draw-call budget: 100–300 draw calls per frame",
      "Desktop 60 FPS draw-call budget: 1,000–3,000 draw calls (fewer on OpenGL/WebGL)",
      "GPU instancing reduction: 4,000 forest trees collapsed into 1–3 instanced calls",
    ],
    implementationNotes: [
      "Sort opaque draw keys by shader pipeline state, then texture/material binding, then front-to-back depth to minimize expensive state switches.",
      "Prefer 2D texture arrays (`sampler2DArray`) over manual UV-packed texture atlases on modern APIs to prevent mipmap color bleeding across tile borders.",
      "Pack per-instance transforms, tint colors, and animation frame offsets into a single structured storage buffer indexed by `gl_InstanceID`.",
      "Keep a small padding gutter (at least 8–16 pixels) around packed atlas sprites when texture arrays are unavailable.",
    ],
    antiPatterns: [
      "Issuing one draw call and material bind per tree, blade of grass, or tile sprite, starving a modern GPU on a single CPU thread.",
      "Creating unique material instances just to tweak a tint color when a per-instance attribute would preserve batching.",
      "Merging distant static meshes across the entire map into one giant vertex buffer that can no longer be frustum-culled.",
      "Packing tiling textures into an atlas without handling UV wrapping or mipmap border bleeding.",
    ],
    triggerPhrases: ["draw call batching", "gpu instancing", "too many draw calls", "texture atlas", "cpu render bound", "state change overhead", "instanced rendering"],
    companionTerms: ["graphics-pipeline-shaders-compute", "lod-frustum-occlusion-culling"],
    relatedTerms: ["texture-compression-bcn-astc-mipmap", "shader-compilation-stutter-pso-warmup", "frame-time-profiling-cpu-gpu-budgets", "webgl-webgpu-browser-context-loss"],
    promptRule: "Sort draws by pipeline and material state, pack repeated meshes into GPU instanced buffers or indirect draws, and use texture arrays or guttered atlases to keep CPU draw submission within budget.",
    promptAvoid: "issuing individual per-object draw calls with per-mesh material state changes for repeated scene props or foliage.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "Compare raw per-object render commands against material-sorted GPU instancing and texture-array batching on a 2,400-prop forest scene.",
      leftTable: {
        name: "scene_objects",
        columns: ["mesh", "material", "instances"],
        rows: [
          ["pine_lod0", "bark_leaf_mat", 1200],
          ["rock_granite", "rock_mat", 700],
          ["grass_clump", "foliage_mat", 500],
        ],
      },
      modes: [
        {
          id: "unbatched",
          label: "Per-Object Draw Calls",
          sqlSnippet: "for (const obj of visibleObjects) {\n  bindMaterial(obj.material);\n  uploadUniform(obj.modelMatrix);\n  drawIndexed(obj.mesh); // 2,400 CPU calls\n}",
          outputColumns: ["pass", "draw_calls", "state_binds", "cpu_submit_ms"],
          outputRows: [
            ["Pine trees", 1200, 1200, 5.4],
            ["Granite rocks", 700, 700, 3.1],
            ["Grass clumps", 500, 500, 2.3],
          ],
          status: "error",
          metricReadout: { label: "Total CPU submit", value: "2,400 calls · 10.8 ms", delta: "CPU-bound stall" },
          highlightRows: [0, 1, 2],
        },
        {
          id: "instanced",
          label: "GPU Instancing + Atlas",
          sqlSnippet: "uploadInstanceBuffer(visibleMatricesByMesh);\nfor (const batch of materialBatches) {\n  bindPipelineAndArray(batch.pso);\n  drawIndexedInstanced(batch.mesh, batch.count);\n}",
          outputColumns: ["pass", "draw_calls", "state_binds", "cpu_submit_ms"],
          outputRows: [
            ["Pine trees", 1, 1, 0.18],
            ["Granite rocks", 1, 1, 0.11],
            ["Grass clumps", 1, 1, 0.09],
          ],
          status: "ok",
          metricReadout: { label: "Total CPU submit", value: "3 calls · 0.38 ms", delta: "-96.5% CPU time" },
        },
      ],
    },
  },
  {
    slug: "forward-deferred-clustered-shading",
    term: "Forward vs. deferred vs. clustered shading",
    aka: ["deferred shading", "Forward+ clustered shading", "G-buffer", "tiled lighting"],
    domain: "game-dev-graphics",
    short: "Choose between Forward, Deferred G-buffer, and Clustered Forward+ based on light count, memory bandwidth, and transparency.",
    definition: "Shading architecture determines how scene geometry and dynamic lights meet on the GPU. Classic Forward shading evaluates lights during the geometry pass, keeping memory bandwidth low and supporting MSAA and transparency natively, but scales as O(objects x lights). Deferred shading first writes albedo, normals, depth and roughness into a screen-space G-buffer, which handles hundreds of lights and feeds screen-space effects (decals, SSR, SSAO), at the cost of high VRAM bandwidth, extra storage and shading for MSAA, and a separate forward pass for glass and particles. Tiled and Clustered Forward+ bin lights by screen tile or by 3D froxel (tile plus depth slice), so each fragment checks only nearby lights while keeping native MSAA and transparency.",
    voiceLineage: {
      primaryVoice: "John Carmack · Real-Time Lighting",
      voiceId: "carmack-nystrom-gamedev",
      traditionNote: "A rendering-architecture discipline that selects lighting pipelines by measuring G-buffer memory bandwidth, light density, hardware MSAA, and transparency requirements rather than trends.",
    },
    typicalValues: [
      "Classic Forward practical dynamic light limit: 4–8 lights per object",
      "Deferred G-buffer footprint: 16–32 bytes per pixel (~133–265 MB at 3840x2160)",
      "Clustered Forward+ grid: 16x9x24 frustum clusters handling 1,000+ dynamic lights",
    ],
    implementationNotes: [
      "Keep G-buffer fatness minimal in deferred pipelines by octahedral-encoding normals (2 channels) and reconstructing world position from hardware depth.",
      "Always pair a deferred renderer with a dedicated forward pass for alpha-blended glass, foliage, and volumetric particles.",
      "Consider a depth pre-pass before Clustered Forward+ opaque shading to reduce lighting work on occluded pixels.",
      "Prefer Forward or Clustered Forward+ on mobile TBDR GPUs and VR headsets where G-buffer bandwidth and MSAA clarity dominate.",
    ],
    antiPatterns: [
      "Choosing Deferred shading for a stylized mobile or VR title with 2 lights, paying for G-buffer bandwidth and more expensive MSAA.",
      "Iterating every dynamic point light in a classic Forward fragment shader across hundreds of torches.",
      "Storing uncompressed 32-bit float world-space position vectors inside the G-buffer instead of reconstructing them from the depth buffer.",
      "Forgetting that Deferred shading still needs a Forward pipeline for every transparent surface, duplicating shader maintenance.",
    ],
    triggerPhrases: ["forward vs deferred", "clustered shading", "forward plus", "g buffer bandwidth", "many dynamic lights", "deferred msaa transparency", "tiled lighting"],
    companionTerms: ["graphics-pipeline-shaders-compute", "pbr-albedo-metallic-roughness"],
    relatedTerms: ["post-processing-budgets-tonemapping-aa", "lod-frustum-occlusion-culling", "frame-time-profiling-cpu-gpu-budgets", "shader-compilation-stutter-pso-warmup", "shadow-mapping-cascaded-shadow-maps"],
    promptRule: "Select Classic Forward for low light counts or mobile/VR MSAA, Deferred when G-buffer effects and decoupled lighting justify the bandwidth, or Clustered Forward+ for many lights with MSAA and transparency.",
    promptAvoid: "looping over hundreds of global lights in unclustered Forward shaders or using a bloated G-buffer on bandwidth-starved mobile and VR GPUs.",
    demoConfig: {
      archetype: "architecture-tradeoff-dial",
      caption: "Weight dynamic light counts, screen-space G-buffer effects, transparency/MSAA, and memory bandwidth to pick the right shading path.",
      axes: ["Many Dynamic Lights", "G-Buffer Effects (Decals/SSR)", "Transparency & MSAA", "Low Bandwidth & Simplicity"],
      options: [
        { id: "forward", label: "Classic Forward", scores: [25, 25, 95, 94], bestFor: "Mobile, WebGL, VR, and stylized games with <= 8 active lights", avoidWhen: "Scenes pack 50+ overlapping dynamic point and spot lights" },
        { id: "deferred", label: "Deferred G-Buffer", scores: [92, 96, 22, 40], bestFor: "Indoor/urban AAA scenes heavy on decals, SSR, SSAO, and hundreds of lights", avoidWhen: "Hardware MSAA, low VRAM bandwidth, or dense transparent layers are primary" },
        { id: "clustered", label: "Clustered Forward+", scores: [95, 58, 90, 68], bestFor: "Modern desktop/VR engines needing 100+ lights, MSAA, and unified transparency", avoidWhen: "Target platform lacks compute shaders or structured storage buffers" },
      ],
      presets: [
        { id: "mobile-vr", label: "Mobile / VR Stylized (4 lights)", recommendedOptionId: "forward", rationale: "Lowest memory bandwidth, crisp hardware MSAA, and simple shaders beat G-buffer overhead." },
        { id: "cyber-city", label: "Neon City (Decals, SSR, 400 lights)", recommendedOptionId: "deferred", rationale: "Decals and reflections can reuse normals and roughness from the G-buffer, though both still cost GPU time." },
        { id: "vr-many-lights", label: "High-Res VR / Glass + 200 Lights", recommendedOptionId: "clustered", rationale: "3D frustum light clusters scale to hundreds of lights while keeping native MSAA and transparent materials unified." },
      ],
    },
  },
  {
    slug: "pbr-albedo-metallic-roughness",
    term: "Physically based rendering (PBR — albedo, metallic, roughness & normals)",
    aka: ["PBR", "metallic roughness workflow", "Cook-Torrance BRDF", "energy conservation shading"],
    domain: "game-dev-graphics",
    short: "Shade materials with calibrated linear albedo, metallic, roughness, and normal maps under an energy-conserving BRDF.",
    definition: "Physically Based Rendering replaces ad-hoc Phong specular sliders with microfacet BRDF models (typically GGX Cook-Torrance) that obey energy conservation—a surface can never reflect more light than it receives—and Fresnel grazing reflectance. In the metallic/roughness workflow, authors author four linear-calibrated inputs: sRGB albedo (base color without baked shadows), binary-leaning metallic (0 for dielectrics with ~4% F0 reflectance, 1 for conductors that tint specular by albedo), perceptual roughness, and tangent-space normal maps. Calibrated PBR materials look plausible automatically under noon sunlight, overcast skies, and torchlight without per-level shader tweaks.",
    voiceLineage: {
      primaryVoice: "Inigo Quilez · Physically Based Shading",
      voiceId: "carmack-nystrom-gamedev",
      traditionNote: "A physically grounded shading tradition where calibrated material inputs, linear color math, and energy-conserving microfacet integrals produce consistent realism under any lighting.",
    },
    typicalValues: [
      "Dielectric base reflectance F0: 0.04 (4% reflectance at normal incidence)",
      "Calibrated sRGB dielectric albedo range: 30–240 (never pure 0 black or 255 white)",
      "Packed ORM channel layout: R=Occlusion, G=Roughness, B=Metallic in one linear texture",
    ],
    implementationNotes: [
      "Decode albedo textures from sRGB to linear space on sample, but keep normal, roughness, metallic, and AO maps strictly in linear space.",
      "Clamp roughness to a minimum floor (such as 0.045) to prevent zero-area GGX specular highlights from flashing or dividing by zero.",
      "Pack Ambient Occlusion, Roughness, and Metallic into RGB channels of a single ORM texture to cut texture fetches and sampler binds by 3x.",
      "Match normal-map tangent handedness (OpenGL +Y vs DirectX -Y green channel) across your DCC exporter and shader.",
    ],
    antiPatterns: [
      "Painting baked shadows or specular highlights directly into the albedo map, causing double-darkened mud under dynamic lights.",
      "Sampling normal or roughness maps with sRGB gamma decoding enabled, silently skewing surface angles and making materials look plastic.",
      "Setting metallic to arbitrary mid-values like 0.5 for painted wood or dirt, producing unnatural half-metal sheen.",
      "Lighting and blending PBR shaders in gamma-encoded sRGB space instead of linear HDR space before tone mapping.",
    ],
    triggerPhrases: ["physically based rendering", "pbr metallic roughness", "albedo srgb linear", "normal map handedness", "energy conserving brdf", "plastic looking materials", "orm texture packing"],
    companionTerms: ["post-processing-budgets-tonemapping-aa", "texture-compression-bcn-astc-mipmap"],
    relatedTerms: ["forward-deferred-clustered-shading", "graphics-pipeline-shaders-compute", "sdf-raymarching-vector-rendering", "webgl-webgpu-browser-context-loss"],
    promptRule: "Perform all PBR lighting in linear HDR space using an energy-conserving GGX BRDF, sRGB-decoded calibrated albedo, linear packed ORM maps, and consistent normal-map handedness.",
    promptAvoid: "gamma-decoding roughness or normal maps, baking lighting into albedo, or shading in non-linear sRGB space.",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "Compare PBR Fresnel reflectance (F0), diffuse energy, and specular response across dielectric and metallic materials.",
      rowLabels: ["Polished Gold (Metal=1, Rough=0.1)", "Brushed Iron (Metal=1, Rough=0.5)", "Glossy Plastic (Metal=0, Rough=0.1)", "Matte Plaster (Metal=0, Rough=0.85)"],
      colLabels: ["Diffuse %", "Specular F0", "Highlight Spread"],
      colorScale: "sequential",
      modes: [
        {
          id: "calibrated-pbr",
          label: "Calibrated Linear PBR",
          cells: [
            [{ value: 0, display: "0%", detail: "Conductors absorb refracted light; zero diffuse bounce" }, { value: 92, display: "0.92 tinted", detail: "Reflectance takes gold albedo tint" }, { value: 12, display: "Tight mirror", detail: "Low microfacet roughness concentrates reflection" }],
            [{ value: 0, display: "0%", detail: "Zero diffuse; all reflection is metallic specular" }, { value: 56, display: "0.56 tinted", detail: "Neutral silver-grey conductor F0" }, { value: 55, display: "Broad satin", detail: "Medium roughness spreads energy while conserving total light" }],
            [{ value: 96, display: "96%", detail: "Dielectric refracts 96% into colored subsurface diffuse" }, { value: 4, display: "0.04 white", detail: "Uncolored Fresnel dielectric specular" }, { value: 12, display: "Crisp glint", detail: "Sharp clearcoat-like specular over colored base" }],
            [{ value: 96, display: "96%", detail: "Soft broad diffuse response" }, { value: 4, display: "0.04 white", detail: "Energy distributed evenly across hemisphere" }, { value: 88, display: "Wide matte", detail: "No artificial hotspot; natural grazing Fresnel lift" }],
          ],
          summaryReadout: { label: "Energy conservation", value: "100% conserved (linear)" },
        },
        {
          id: "misconfigured-srgb",
          label: "Broken sRGB / Uncalibrated",
          cells: [
            [{ value: 40, display: "40%", detail: "Mid-metallic 0.5 leaks diffuse into metal", state: "warn" }, { value: 50, display: "Washed F0", detail: "Loses metallic luster and turns muddy" }, { value: 45, display: "Dull blob", detail: "sRGB-decoded roughness skews GGX exponent", state: "warn" }],
            [{ value: 35, display: "35%", detail: "Baked shadows in albedo double-darken creases", state: "warn" }, { value: 40, display: "Clipped", detail: "Gamma math crushes midtones" }, { value: 70, display: "Plastic sheen", detail: "Incorrect roughness curve looks wet" }],
            [{ value: 100, display: "100%+", detail: "Additive Phong exceeds 1.0 reflected energy", state: "warn" }, { value: 25, display: "Fake 0.25", detail: "Over-bright white sheen at normal incidence" }, { value: 30, display: "Blown out", detail: "Clips immediately under bright sun" }],
            [{ value: 100, display: "100%+", detail: "Pure 255 white albedo bounces infinite energy", state: "warn" }, { value: 18, display: "Chalk glare", detail: "Looks glowing in indirect light" }, { value: 90, display: "Flat chalk", detail: "No microfacet grazing realism" }],
          ],
          summaryReadout: { label: "Energy conservation", value: "Violated (glows / plastic)" },
        },
      ],
    },
  },
  {
    slug: "sdf-raymarching-vector-rendering",
    term: "Signed distance field (SDF)",
    aka: ["signed distance field", "SDF raymarching", "MSDF font rendering", "sphere tracing"],
    domain: "game-dev-graphics",
    short: "Encode shapes as distance-to-surface functions for razor-sharp infinite-zoom UI glyphs and smooth 3D CSG raymarching.",
    definition: "A Signed Distance Field stores the shortest distance from any point in space to a shape's boundary, negative inside and positive outside. In 2D UI and typography, sampling a tiny 64x64 Multi-Channel SDF (MSDF) glyph atlas and thresholding with screen-space derivatives (`fwidth`) renders razor-sharp fonts, outlines, and drop shadows at any zoom scale without blurry upscaling. In 3D shaders, sphere-tracing raymarching steps each ray forward by the exact SDF distance until hitting a surface, enabling infinite procedural detail, smooth organic boolean blending (`smin`), and soft ambient occlusion from just a few lines of math.",
    voiceLineage: {
      primaryVoice: "Inigo Quilez · Signed Distance Fields",
      voiceId: "carmack-nystrom-gamedev",
      traditionNote: "A mathematical graphics tradition that encodes geometry as analytic or sampled distance fields to unlock exact anti-aliased silhouettes, smooth boolean blends, and compact resolution-independent assets.",
    },
    typicalValues: [
      "MSDF glyph tile size: 32x32 to 64x64 px covers crisp text from 8 pt to 400 pt",
      "Raymarching step cap: 64–128 max steps with surface epsilon 0.001–0.0005",
      "Anti-aliasing transition width: `fwidth(dist)` (~1 screen pixel) via `smoothstep`",
    ],
    implementationNotes: [
      "Use Multi-Channel SDF (MSDF) with median-of-three RGB decoding for sharp-cornered fonts and UI icons; single-channel SDF rounds off 90-degree corners.",
      "Compute screen-space anti-aliasing dynamically with `fwidth(d)` so edges stay crisp across DPI changes and 3D world-space diegetic UI.",
      "In 3D raymarching, ensure every distance primitive is an exact bound or conservative lower bound (Lipschitz <= 1); over-estimating distance causes rays to step right through thin surfaces.",
      "Bound complex 3D SDF objects inside cheap coarse proxy meshes or AABBs so empty sky pixels do not waste 128 raymarch iterations.",
    ],
    antiPatterns: [
      "Scaling an object by unequal positive factors `s` without multiplying `sdf(p / s)` by `min(s.x, s.y, s.z)`, risking raymarch tunneling.",
      "Hard-coding a fixed pixel feather width instead of `fwidth()`, producing jagged aliasing when zoomed out and blurry smudges when zoomed in.",
      "Using single-channel SDF for technical sans-serif UI text and shipping visibly rounded corners on letters like E, H, and T.",
      "Raymarching full-screen 3D scenes with unpruned nested booleans per pixel without bounding-volume early exits.",
    ],
    triggerPhrases: ["signed distance field", "sdf raymarching", "msdf font rendering", "crisp vector text", "sphere tracing", "smooth boolean csg", "fwidth anti aliasing"],
    companionTerms: ["graphics-pipeline-shaders-compute", "procedural-generation-noise-wfc-rng"],
    relatedTerms: ["pbr-albedo-metallic-roughness", "webgl-webgpu-browser-context-loss", "post-processing-budgets-tonemapping-aa", "texture-compression-bcn-astc-mipmap"],
    promptRule: "Use MSDF with `fwidth`-driven `smoothstep` for resolution-independent 2D text and icons, and maintain Lipschitz <= 1 distance bounds with proxy bounding volumes for 3D raymarching.",
    promptAvoid: "applying single-channel SDFs to sharp-cornered typography or non-uniformly scaling raymarched SDF coordinates without distance correction.",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "Compare raster bitmap fonts, single-channel SDF, and Multi-Channel MSDF across magnification, corner sharpness, and outline effects.",
      rowLabels: ["1x Native Scale", "8x World-Space Zoom", "Sharp 90° Corners (E/T)", "Free Outline & Glow FX"],
      colLabels: ["Quality Score", "Visual Artifact Profile"],
      colorScale: "sequential",
      modes: [
        {
          id: "bitmap-raster",
          label: "Raster Bitmap Atlas",
          cells: [
            [{ value: 96, display: "96", detail: "Pixel-perfect at exact authored point size" }, { value: 96, display: "Crisp 1:1", detail: "Zero shader math required" }],
            [{ value: 18, display: "18", detail: "Severe bilinear blur or blocky texels at 8x zoom", state: "warn" }, { value: 18, display: "Blurry pixels", detail: "Requires re-rasterizing huge atlas textures" }],
            [{ value: 92, display: "92", detail: "Exact at 1x, blurred when scaled" }, { value: 92, display: "Size-locked", detail: "Breaks on dynamic 3D world UI" }],
            [{ value: 20, display: "20", detail: "Outlines and glows require separate baked textures", state: "warn" }, { value: 20, display: "Extra VRAM", detail: "Cannot animate stroke width smoothly" }],
          ],
          summaryReadout: { label: "400 pt zoom / VRAM", value: "Blurry · 16 MB atlas" },
        },
        {
          id: "single-sdf",
          label: "Single-Channel SDF",
          cells: [
            [{ value: 84, display: "84", detail: "Clean curves, slight corner softening" }, { value: 84, display: "1-ch R8", detail: "Tiny single-channel texture footprint" }],
            [{ value: 88, display: "88", detail: "Smooth edges at 8x zoom with fwidth AA" }, { value: 88, display: "No pixelation", detail: "Curves stay mathematically clean" }],
            [{ value: 45, display: "45", detail: "Sharp 90° corners round off visibly", state: "warn" }, { value: 45, display: "Rounded tips", detail: "Noticeable on serif/sans technical fonts" }],
            [{ value: 95, display: "95", detail: "Outlines, bevels, and drop shadows are free threshold shifts" }, { value: 95, display: "1 shader pass", detail: "Zero extra texture memory" }],
          ],
          summaryReadout: { label: "400 pt zoom / VRAM", value: "Rounded corners · 0.5 MB" },
        },
        {
          id: "msdf",
          label: "Multi-Channel MSDF",
          cells: [
            [{ value: 95, display: "95", detail: "Crisp edges and corners at small point sizes" }, { value: 95, display: "3-ch RGB", detail: "Median(r,g,b) reconstructs exact intersections" }],
            [{ value: 98, display: "98", detail: "Razor-sharp edges at 8x–20x zoom" }, { value: 98, display: "Infinite zoom", detail: "Ideal for 3D diegetic displays and maps" }],
            [{ value: 97, display: "97", detail: "Preserves exact 90° corners and acute serifs" }, { value: 97, display: "Exact corners", detail: "Zero rounding on E, H, M, W" }],
            [{ value: 96, display: "96", detail: "Dynamic stroke width, soft glow, and shadows from one sample" }, { value: 96, display: "1 shader pass", detail: "Tiny 1.5 MB RGB atlas covers every size" }],
          ],
          summaryReadout: { label: "400 pt zoom / VRAM", value: "Razor-sharp · 1.5 MB" },
        },
      ],
    },
  },
  {
    slug: "lod-frustum-occlusion-culling",
    term: "Level of detail and culling",
    aka: ["LOD culling", "frustum culling", "occlusion culling", "Hi-Z culling"],
    domain: "game-dev-graphics",
    short: "Cull off-screen and occluded geometry early, and step distant meshes to cheaper LODs matching visible pixel detail.",
    definition: "The fastest triangle to render is the one never submitted to the rasterizer. Real-time visibility pipelines stack three culling stages: Frustum Culling rejects bounding spheres and AABBs outside the six camera planes, Occlusion Culling (via baked PVS portals or GPU Hierarchical-Z depth pyramids) drops objects hidden behind walls and hills, and Level of Detail (LOD) swaps distant meshes and shaders for progressively simplified approximations or impostor billboards. Without hysteresis bands or dithered cross-fades between LOD switch distances, players spot distracting geometry popping as the camera moves.",
    voiceLineage: {
      primaryVoice: "John Carmack · Visibility & Culling",
      voiceId: "carmack-nystrom-gamedev",
      traditionNote: "A visibility-first rendering tradition where aggressive frustum rejection, hierarchical occlusion, and screen-size LOD selection eliminate unseen work before shading begins.",
    },
    typicalValues: [
      "LOD triangle reduction per tier: ~50% fewer triangles per step (LOD0, then LOD1, then LOD2, then Impostor)",
      "Switch metric: screen-space projected height % (not raw world distance alone)",
      "Hysteresis deadband: 5–10% screen-height margin to prevent LOD ping-pong popping",
    ],
    implementationNotes: [
      "Trigger LOD transitions by projected screen-space coverage (accounting for object radius and camera FOV) rather than raw distance so sniper zooms automatically load LOD0.",
      "Add hysteresis or screen-door dithered cross-fading between LOD levels so standing near a threshold never flickers back and forth.",
      "Run coarse CPU frustum culling against a spatial BVH, then perform fine per-instance Hi-Z occlusion culling in a GPU compute shader.",
      "Simplify distant materials alongside meshes—drop normal maps, subsurface scattering, and shadow casting on far LOD2/LOD3 tiers.",
    ],
    antiPatterns: [
      "Submitting every object in a 4 km open world to the GPU and relying on hardware viewport clipping after vertex shading.",
      "Switching LODs on raw distance only, leaving tiny pebbles at 5,000 triangles while giant skyscrapers pop visibly in sniper scopes.",
      "Keeping expensive parallax or skinning shaders active on distant 4-pixel-tall LOD3 characters.",
      "Running complex CPU software rasterizer occlusion on thousands of dynamic meshes that costs more CPU time than drawing them directly.",
    ],
    triggerPhrases: ["frustum culling", "occlusion culling", "level of detail lod", "hi z culling", "lod popping", "too many triangles", "visibility culling"],
    companionTerms: ["draw-call-batching-gpu-instancing", "spatial-partitioning-bvh-grids"],
    relatedTerms: ["graphics-pipeline-shaders-compute", "frame-time-profiling-cpu-gpu-budgets", "texture-compression-bcn-astc-mipmap", "forward-deferred-clustered-shading", "shadow-mapping-cascaded-shadow-maps"],
    promptRule: "Stack frustum culling, occlusion culling (PVS or Hi-Z), and screen-coverage LOD tiers with hysteresis so the GPU shades only visible, pixel-appropriate geometry.",
    promptAvoid: "submitting off-screen or wall-occluded meshes to the GPU or switching LODs purely on raw distance without hysteresis.",
    demoConfig: {
      archetype: "funnel-flow-sankey",
      caption: "Watch 12,000,000 scene triangles drop through frustum culling, Hi-Z occlusion, and screen-space LOD selection before rasterization.",
      modes: [
        {
          id: "no-culling",
          label: "Unculled Scene Submission",
          steps: [
            { label: "Total world triangles", count: 12000000, pctOfStart: 100 },
            { label: "Vertex-shaded by GPU", count: 12000000, pctOfStart: 100, dropoffNote: "Behind-camera & occluded meshes still run VS" },
            { label: "Visible on screen", count: 960000, pctOfStart: 8, dropoffNote: "92% of vertex work discarded after VS" },
          ],
          headlineMetric: { label: "Geometry pass time", value: "14.2 ms (GPU-bound)" },
        },
        {
          id: "full-cull-lod",
          label: "Frustum + Hi-Z + Screen-Space LOD",
          steps: [
            { label: "Total world triangles", count: 12000000, pctOfStart: 100 },
            { label: "Inside camera frustum", count: 4200000, pctOfStart: 35, dropoffNote: "65% rejected by 6-plane BVH frustum test" },
            { label: "Surviving Hi-Z occlusion", count: 1800000, pctOfStart: 15, dropoffNote: "Buildings & terrain hide 57% of frustum" },
            { label: "After LOD0–LOD3 decimation", count: 720000, pctOfStart: 6, dropoffNote: "Matches screen pixel density with 0 sub-pixel waste" },
          ],
          headlineMetric: { label: "Geometry pass time", value: "2.1 ms (6.8x faster)" },
        },
      ],
    },
  },
  {
    slug: "frame-pacing-vsync-vrr-latency",
    term: "Frame pacing",
    aka: ["V-Sync input lag", "VRR G-Sync FreeSync", "triple buffering mailbox"],
    domain: "game-dev-graphics",
    short: "Deliver even frame intervals without tearing or queue bloat by pairing VRR or paced V-Sync with bounded buffering.",
    definition: "Smooth motion depends far more on consistent frame-to-frame presentation intervals (frame pacing) than on high average FPS: alternating 10 ms and 23 ms frames averages 60 FPS yet feels visibly choppy. Traditional double-buffered V-Sync eliminates horizontal scanout tearing but holds the previous image for another refresh when a frame misses its deadline, while FIFO triple buffering can add a full frame of queuing input lag. Modern engines prioritize Variable Refresh Rate (VRR / G-Sync / FreeSync) where the display scans out on demand, cap swapchain frames-in-flight to 1–2, and use low-latency pacing (like Reflex/waitable swapchains) to sample player input as late as possible before GPU work starts.",
    voiceLineage: {
      primaryVoice: "John Carmack · Display Latency",
      voiceId: "carmack-nystrom-gamedev",
      traditionNote: "A display-and-latency engineering tradition obsessed with photon-to-photon responsiveness, predictable frame delivery, and eliminating silent swapchain queuing lag.",
    },
    typicalValues: [
      "Target frame pacing at 60 Hz: 16.67 ms +/- 0.5 ms (p99 <= 17.5 ms)",
      "Max queued frames in flight: 1–2 (never 3–4 backlogged frames)",
      "VRR FPS cap rule: cap 2–3 FPS below monitor max Hz to stay inside VRR window",
    ],
    implementationNotes: [
      "Limit swapchain max frames in flight to 1 or 2 and wait on a frame-latency waitable object before sampling player input so queues never fill with stale frames.",
      "Under VRR (G-Sync/FreeSync), cap the engine frame limiter ~3 FPS below the panel's maximum refresh rate so presentation never spills back into V-Sync latency.",
      "Measure and display 1% low / p99 frame times (in ms) rather than just smoothed average FPS, which hides alternating 16 ms / 33 ms pacing stutter.",
      "Choose Vulkan `MAILBOX` (drop-oldest triple buffer) over `FIFO` when VRR is absent and low latency matters more than power draw.",
    ],
    antiPatterns: [
      "Letting the CPU queue 3+ frames ahead of a 99%-saturated GPU, silently adding 50+ ms of mushy input lag.",
      "Reporting a 49 FPS average while frame pacing alternates 8 ms, 33 ms, 8 ms, 33 ms (judder).",
      "Running uncapped 400 FPS inside main menus with V-Sync off, causing GPU coil whine, thermal throttling, and battery drain.",
      "Locking a 30 FPS cap using naive sleep loops instead of V-Sync interval synchronization, producing persistent 16 ms / 33 ms cadence stutter.",
    ],
    triggerPhrases: ["frame pacing", "vsync input lag", "screen tearing", "variable refresh rate", "triple buffering latency", "swapchain queue", "microstutter judder"],
    companionTerms: ["frame-time-profiling-cpu-gpu-budgets", "fixed-timestep-frame-interpolation"],
    relatedTerms: ["shader-compilation-stutter-pso-warmup", "game-feel-juice-coyote-hitstop", "graphics-pipeline-shaders-compute", "webgl-webgpu-browser-context-loss", "delta-time"],
    promptRule: "Bound swapchain frames-in-flight to 1–2, synchronize input sampling to waitable present fences, prefer VRR with a sub-max-Hz frame cap, and verify p99 frame-pacing consistency.",
    promptAvoid: "allowing deep GPU command queues that inflate input lag or judging smoothness by average FPS alone.",
    demoConfig: {
      archetype: "architecture-tradeoff-dial",
      caption: "Compare display presentation modes across input latency, tear-free clarity, variable-FPS smoothness, and monitor compatibility.",
      axes: ["Low Input Latency", "Zero Screen Tearing", "Smooth Variable FPS", "Universal Monitor Support"],
      options: [
        { id: "vsync-off", label: "V-Sync Off (Immediate)", scores: [98, 10, 65, 95], bestFor: "Competitive esports monitors at 240–360 Hz where raw input latency dominates", avoidWhen: "60 Hz displays or cinematic titles where mid-screen tear lines ruin immersion" },
        { id: "double-vsync", label: "Double-Buffered V-Sync", scores: [35, 95, 20, 98], bestFor: "Fixed-hardware titles that stay comfortably within the display's refresh interval", avoidWhen: "Frames consistently take 17–33 ms on a 60 Hz display, dropping output to 30 FPS" },
        { id: "mailbox", label: "Mailbox Triple Buffering", scores: [82, 98, 60, 88], bestFor: "Tear-free desktop rendering on fixed-Hz monitors without FIFO queue bloat", avoidWhen: "Battery-constrained handhelds where discarding rendered frames wastes power" },
        { id: "vrr", label: "VRR (G-Sync / FreeSync)", scores: [92, 95, 98, 50], bestFor: "Modern PC and current-gen console displays with fluctuating 70–120 FPS workloads", avoidWhen: "Target players overwhelmingly use non-VRR office monitors or legacy TVs" },
      ],
      presets: [
        { id: "esports", label: "360 Hz Competitive FPS", recommendedOptionId: "vsync-off", rationale: "Lowest possible scanout latency wins when high refresh rates make tear lines barely perceptible." },
        { id: "locked-console", label: "Locked 60 Hz TV / Office Display", recommendedOptionId: "double-vsync", rationale: "Works universally on every HDMI/DisplayPort panel when the frame budget has steady headroom." },
        { id: "desktop-fixed", label: "Non-VRR 60 Hz Desktop (Low Lag)", recommendedOptionId: "mailbox", rationale: "Overwriting the pending back buffer stays completely tear-free without FIFO's multi-frame lag." },
        { id: "modern-vrr", label: "144 Hz VRR Gaming Display", recommendedOptionId: "vrr", rationale: "Panel refresh tracks each finished frame dynamically for tear-free, judder-free low-latency motion." },
      ],
    },
  },
  {
    slug: "shader-compilation-stutter-pso-warmup",
    term: "Shader compilation stutter & pipeline state object (PSO) warmup",
    aka: ["shader compilation stutter", "PSO warmup", "pipeline state cache", "shader permutation explosion"],
    domain: "game-dev-graphics",
    short: "Precompile Pipeline State Objects offline or during load screens so new materials never freeze gameplay mid-frame.",
    definition: "Modern explicit graphics APIs (Vulkan, DirectX 12, Metal, WebGPU) combine vertex/fragment shaders, blend modes, and vertex layouts into Pipeline State Objects (PSOs). All but Metal also include depth-stencil state. If an engine waits until the first frame an explosion or boss appears to build that PSO, the GPU driver may compile machine code synchronously on the render thread, causing a 50–300 ms traversal stutter. Preventing shader stutter requires pruning combinatorial shader permutations, shipping collected PSO precache manifests built from QA playthroughs, warming up pipelines asynchronously on load screens, and persisting the driver binary pipeline cache where supported.",
    voiceLineage: {
      primaryVoice: "John Carmack · Graphics Driver Pipelines",
      voiceId: "carmack-nystrom-gamedev",
      traditionNote: "A production graphics-driver engineering discipline that treats just-in-time GPU shader compilation during gameplay as a ship-blocking frame-pacing defect.",
    },
    typicalValues: [
      "Synchronous JIT PSO compile hitch: 30–350 ms per unseen pipeline variant",
      "Healthy shader variant count: hundreds to low thousands (not 100k+ permutations)",
      "Async warmup thread pool: N-1 worker cores during title screen / level load",
    ],
    implementationNotes: [
      "Record every PSO key encountered during automated flythroughs and QA playthroughs into a shipped PSO precache library.",
      "Warm up PSOs asynchronously across background worker threads during the initial title screen or level load, keyed to GPU vendor and driver version.",
      "Save and reload `VkPipelineCache` or `ID3D12PipelineLibrary` where supported. In WebGPU, warm up pipelines with `createRenderPipelineAsync()`.",
      "Audit shader `#ifdef` feature toggles aggressively—replace rarely differing static keywords with cheap dynamic branches or uber-shader bitmasks to prevent 2^N permutation explosions.",
    ],
    antiPatterns: [
      "Compiling Vulkan, DX12, or WebGPU PSOs lazily on first draw during live combat or area transitions.",
      "Letting material graphs generate 50,000+ shader permutations via unchecked boolean feature flags.",
      "Skipping PSO cache invalidation on GPU driver updates, causing crashes or silent fallback to uncached JIT compiles.",
      "Testing only on developer machines whose warm driver cache hides the first-run stutter every real player experiences.",
    ],
    triggerPhrases: ["shader compilation stutter", "pso warmup", "pipeline state object", "shader permutation explosion", "first draw hitch", "precompile shaders", "vulkan dx12 stutter"],
    companionTerms: ["graphics-pipeline-shaders-compute", "frame-pacing-vsync-vrr-latency"],
    relatedTerms: ["draw-call-batching-gpu-instancing", "webgl-webgpu-browser-context-loss", "frame-time-profiling-cpu-gpu-budgets", "forward-deferred-clustered-shading"],
    promptRule: "Prune shader variant permutations, ship a recorded PSO precache manifest, compile pipelines asynchronously during load screens, and persist the driver binary cache keyed by driver version where supported.",
    promptAvoid: "compiling shaders or PSOs lazily on first draw during gameplay or shipping untested warm-cache builds.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "Trace what happens when a boss enters view under lazy first-draw PSO compilation versus pre-warmed PSO caching.",
      nodes: [
        { id: "encounter", label: "New Material Draw", layer: "Gameplay", defaultLatencyMs: 0.1 },
        { id: "lookup", label: "PSO Key Cache", layer: "Engine", defaultLatencyMs: 0.05 },
        { id: "compile", label: "Driver ISA Compile", layer: "Driver", defaultLatencyMs: 140 },
        { id: "warmup", label: "Load-Screen Warmup", layer: "Async Pool", defaultLatencyMs: 0 },
        { id: "draw", label: "GPU Command Submit", layer: "Render", defaultLatencyMs: 0.3 },
      ],
      edges: [
        { from: "encounter", to: "lookup" },
        { from: "lookup", to: "compile" },
        { from: "warmup", to: "lookup" },
        { from: "compile", to: "draw" },
      ],
      scenarios: [
        {
          id: "lazy-jit-stutter",
          label: "Lazy First-Draw Compile (No Warmup)",
          nodeStates: { encounter: "healthy", lookup: "failed", compile: "failed", warmup: "skipped", draw: "degraded" },
          summaryMetric: { label: "Gameplay frame hitch", value: "148 ms (9 frames dropped)" },
          explanation: "Cache miss stalls the main render thread while the driver compiles a new shader permutation synchronously mid-fight.",
        },
        {
          id: "prewarmed-cache",
          label: "Pre-Warmed Vulkan PSO Manifest + Disk Cache",
          nodeStates: { encounter: "healthy", lookup: "healthy", compile: "skipped", warmup: "healthy", draw: "healthy" },
          summaryMetric: { label: "Gameplay frame hitch", value: "0.0 ms (instant hit)" },
          explanation: "All QA-captured pipelines were compiled asynchronously at load time, and the Vulkan pipeline cache was saved to disk.",
        },
        {
          id: "fallback-async",
          label: "Unseen Variant + Fallback Uber-PSO",
          nodeStates: { encounter: "healthy", lookup: "degraded", compile: "replaying", warmup: "healthy", draw: "healthy" },
          summaryMetric: { label: "Gameplay frame hitch", value: "0.2 ms (fallback draw)" },
          explanation: "An unexpected variant draws with a pre-warmed fallback uber-PSO for 2 frames while compiling off-thread.",
        },
      ],
    },
  },
  {
    slug: "texture-compression-bcn-astc-mipmap",
    term: "Texture compression (BCn/ASTC/KTX2) & mipmap streaming",
    aka: ["GPU texture compression", "BCn ASTC KTX2", "mipmap streaming", "Basis Universal"],
    domain: "game-dev-graphics",
    short: "Store textures in GPU-native block-compressed formats with mipmap chains so VRAM and bandwidth drop 4x–8x.",
    definition: "PNG and JPEG shrink files on disk, but the CPU must decompress them into bloated 32-bit RGBA8 bitmaps before uploading to the GPU, consuming 4x–8x more VRAM and memory bandwidth. Hardware block-compressed formats—BC1/BC5/BC7 on desktop and console, ASTC/ETC2 on mobile, or transcoded KTX2 / Basis Universal for cross-platform web—stay compressed inside VRAM and decode on the fly in fixed-function texture units. Pairing block compression with pre-generated mipmap chains eliminates high-frequency shimmering aliasing on distant surfaces and lets a texture streamer keep only the highest-needed mip levels resident within a strict VRAM budget.",
    voiceLineage: {
      primaryVoice: "John Carmack · GPU Memory & Textures",
      voiceId: "carmack-nystrom-gamedev",
      traditionNote: "A bandwidth-and-memory-first graphics discipline that keeps assets hardware-compressed in VRAM and streams only the mip levels visible at current screen resolution.",
    },
    typicalValues: [
      "BC7 / ASTC 4x4 compression ratio: 4:1 vs RGBA8 (1 byte/texel vs 4 bytes/texel)",
      "ASTC 6x6 / BC1 compression ratio: ~8:1 vs RGBA8 (0.44–0.5 bytes/texel)",
      "Full mipmap chain overhead: +33% memory for dramatically better texture cache hit rates",
    ],
    implementationNotes: [
      "Use BC5 (two independent channels) for tangent-space normal maps on desktop and reconstruct Z in the shader (`sqrt(max(0, 1 - x*x - y*y))`) to avoid RGB cross-channel compression artifacts.",
      "Ship KTX2 containers with Basis Universal UASTC/ETC1S on WebGL/WebGPU so the client transcodes directly into native BC7, ASTC, or ETC2 without ever holding RGBA8 in VRAM.",
      "Generate mipmaps in linear color space (for sRGB albedo, decode to linear, downsample, re-encode) and use the average normal's length before renormalizing to adjust mip roughness with Toksvig filtering.",
      "Enforce a hard VRAM texture pool budget where the streamer dynamically evicts top mip0/mip1 levels of distant assets before the OS pages VRAM to system RAM.",
    ],
    antiPatterns: [
      "Shipping 4K PNG or JPEG textures in a WebGL or mobile game, blowing past VRAM limits once decoded to 64 MB each as RGBA8.",
      "Disabling mipmaps on 3D world textures, causing shimmering moire aliasing and crushing GPU texture-cache locality.",
      "Compressing normal maps with BC1/DXT1 color compression, introducing blocky faceted lighting artifacts.",
      "Loading every mip0 4K texture for the entire open world at boot instead of streaming top mips by camera distance.",
    ],
    triggerPhrases: ["texture compression", "bcn astc ktx2", "vram budget", "mipmap streaming", "png vram bloat", "texture shimmering aliasing", "basis universal"],
    companionTerms: ["pbr-albedo-metallic-roughness", "webgl-webgpu-browser-context-loss"],
    relatedTerms: ["draw-call-batching-gpu-instancing", "lod-frustum-occlusion-culling", "frame-time-profiling-cpu-gpu-budgets", "graphics-pipeline-shaders-compute"],
    promptRule: "Deliver all runtime textures in GPU-native block-compressed formats (BCn/ASTC or KTX2 Basis) with linear-filtered mipmap chains and an enforced VRAM mip-streaming budget.",
    promptAvoid: "uploading raw uncompressed PNG/JPEG RGBA8 textures to VRAM or disabling mipmaps on 3D world surfaces.",
    demoConfig: {
      archetype: "tree-hierarchy-split",
      caption: "Compare scene VRAM consumption when uploading decoded PNG/RGBA8 textures versus GPU-native BC7/BC5/ASTC compression with mipmap streaming.",
      modes: [
        {
          id: "uncompressed-rgba8",
          label: "Decoded PNG/JPG (RGBA8)",
          root: {
            label: "Scene Texture VRAM",
            value: "2,048 MB",
            children: [
              { label: "Albedo Maps (RGBA8)", value: "1,024 MB", badge: "4 B/texel" },
              { label: "Normal Maps (RGBA8)", value: "512 MB", badge: "wasted Z+A" },
              { label: "ORM Rough/Metal (RGBA8)", value: "512 MB", badge: "over budget" },
            ],
          },
          reconciliationNote: "Decoded 32-bit bitmaps consume 2,048 MB of VRAM, triggering OS paging stutters and OOM crashes on mobile/browser GPUs.",
        },
        {
          id: "bcn-astc-stream",
          label: "BC7 / BC5 / KTX2 + Mip Stream",
          root: {
            label: "Scene Texture VRAM",
            value: "342 MB",
            children: [
              { label: "Albedo Maps (BC7/ASTC + Mips)", value: "170 MB", badge: "6x smaller" },
              { label: "Normal Maps (BC5 2-ch + Mips)", value: "86 MB", badge: "reconstruct Z" },
              { label: "ORM Packed (BC7 + Mip Stream)", value: "86 MB", badge: "streamed" },
            ],
          },
          reconciliationNote: "Hardware block compression plus distance mip streaming cuts resident VRAM by 83% (342 MB total) while improving cache hit rate and eliminating aliasing.",
        },
      ],
    },
  },
  {
    slug: "post-processing-budgets-tonemapping-aa",
    term: "Post-processing",
    aka: ["post-processing budget", "ACES tone mapping", "TAA vs MSAA vs FXAA", "HDR bloom pipeline"],
    domain: "game-dev-graphics",
    short: "Map linear HDR lighting into display gamut and resolve aliasing inside a strict 1–2 ms post-processing pass budget.",
    definition: "Post-processing transforms a high-dynamic-range (HDR) linear render buffer into a crisp, properly exposed display image through tone mapping (ACES Filmic or AgX), bloom, color grading, and anti-aliasing. Each full-screen pass reads and writes multi-megabyte render targets, so stacking naive full-resolution effects quickly eats 6–8 ms of a 16.67 ms budget. Disciplined renderers merge tone mapping, LUT color grading, vignette, and dithering into a single final uber-pass, run bloom on a half-resolution Dual-Kawase downsample/upsample pyramid, and choose anti-aliasing deliberately among hardware MSAA (crisp geometry edges), TAA (smooth sub-pixel specular stability at the cost of motion ghosting), and FXAA/SMAA (ultra-cheap post-pass).",
    voiceLineage: {
      primaryVoice: "Inigo Quilez · Post-Processing & Color",
      voiceId: "carmack-nystrom-gamedev",
      traditionNote: "A color-science and pass-budget discipline that fuses full-screen effects to save memory bandwidth while preserving HDR highlight roll-off and temporal image stability.",
    },
    typicalValues: [
      "Total post-processing GPU budget at 60 FPS: 1.0–2.0 ms",
      "Dual-Kawase half-res bloom pass: ~0.3–0.6 ms at 1440p",
      "TAA history blend weight: 5–10% current frame with 3x3 neighborhood color clamping",
    ],
    implementationNotes: [
      "Combine exposure, ACES/AgX tone mapping, 3D LUT color grading, film grain, and sRGB encoding into one merged fullscreen pass to avoid redundant VRAM round-trips.",
      "Run bloom and depth-of-field on downsampled half/quarter-res mip pyramids (Dual-Kawase or Karis average) to prevent firefly flickering and cut bandwidth 4x.",
      "Always pair TAA with accurate per-pixel motion vectors (including skinned meshes and foliage) and neighborhood color clamping to suppress ghosting trails.",
      "Add subtle 1-LSB blue-noise dithering right before 8-bit SDR quantization to eliminate ugly skybox color banding.",
    ],
    antiPatterns: [
      "Chaining 8 separate full-resolution fullscreen quads (bloom, grain, vignette, chromatic aberration, LUT, FXAA) in separate render targets.",
      "Clipping HDR lighting directly to [0, 1] without tone mapping, turning bright colored lights into harsh primary-color neon blocks.",
      "Enabling TAA without motion vectors or neighborhood clamping, leaving smeared ghost trails behind fast characters and HUD elements.",
      "Applying bloom after tone mapping instead of on linear HDR luminance values above 1.0.",
    ],
    triggerPhrases: ["post processing budget", "aces tone mapping", "taa ghosting", "msaa vs taa vs fxaa", "hdr bloom pass", "color banding dithering", "fullscreen pass bandwidth"],
    companionTerms: ["pbr-albedo-metallic-roughness", "frame-time-profiling-cpu-gpu-budgets"],
    relatedTerms: ["forward-deferred-clustered-shading", "graphics-pipeline-shaders-compute", "frame-pacing-vsync-vrr-latency", "webgl-webgpu-browser-context-loss"],
    promptRule: "Budget post-processing under 2 ms by merging tone mapping, LUT grading, and dithering into one pass, running bloom on a downsampled pyramid, and pairing TAA with motion vectors and clamping.",
    promptAvoid: "stacking multiple separate full-resolution post-processing render targets or clipping HDR highlights without tone mapping.",
    demoConfig: {
      archetype: "tree-hierarchy-split",
      caption: "Compare a 16.67 ms GPU budget blown by separate full-res post passes against a merged, half-res post-processing pipeline.",
      modes: [
        {
          id: "unbudgeted-post",
          label: "Unbudgeted Full-Res Post Passes",
          root: {
            label: "GPU Frame Time",
            value: "21.4 ms",
            children: [
              { label: "Shadows & Depth", value: "3.2 ms" },
              { label: "Base PBR & Lighting", value: "9.8 ms" },
              {
                label: "Separate Full-Res Post-FX",
                value: "8.4 ms",
                badge: "over 16.67 ms",
                children: [
                  { label: "Full-Res Gaussian Bloom", value: "3.4 ms" },
                  { label: "Full-Res SSAO + SSR", value: "3.2 ms" },
                  { label: "Split Grade + Vignette + AA", value: "1.8 ms" },
                ],
              },
            ],
          },
          reconciliationNote: "8.4 ms of redundant full-resolution render-target reads/writes pushes total GPU time to 21.4 ms, dropping below 60 FPS.",
        },
        {
          id: "merged-post-budget",
          label: "Merged + Half-Res Post Budget",
          root: {
            label: "GPU Frame Time",
            value: "14.6 ms",
            children: [
              { label: "Shadows & Depth", value: "3.2 ms" },
              { label: "Base PBR & Lighting", value: "9.8 ms" },
              {
                label: "Budgeted Post-FX (<= 2 ms)",
                value: "1.6 ms",
                badge: "60 FPS safe",
                children: [
                  { label: "Dual-Kawase Half-Res Bloom", value: "0.5 ms" },
                  { label: "TAA + Motion Vectors", value: "0.7 ms" },
                  { label: "Merged ACES + LUT + Dither", value: "0.4 ms" },
                ],
              },
            ],
          },
          reconciliationNote: "Downsampled bloom and a single merged ACES/LUT/dither pass trim post-processing from 8.4 ms to 1.6 ms, keeping total GPU time at 14.6 ms.",
        },
      ],
    },
  },
  {
    slug: "webgl-webgpu-browser-context-loss",
    term: "GPU context loss",
    aka: ["WebGL context loss", "WebGPU device lost", "browser 3D lifecycle", "GPU resource disposal"],
    domain: "game-dev-graphics",
    short: "Handle browser GPU context/device loss cleanly, cap devicePixelRatio, and dispose GPU resources explicitly on unmount.",
    definition: "Browser graphics run inside a shared, sandboxed GPU process that can evict a tab's WebGL context or WebGPU device at any moment due to OS sleep, driver resets, mobile memory pressure, or exceeding the browser's active WebGL context limit. Garbage collection can reclaim unreachable GPU objects, but delays can leave VRAM tied up across route transitions. Resilient WebGL/WebGPU apps cap `devicePixelRatio` at 2, attach `webglcontextlost`/`webglcontextrestored` (or `device.lost`) handlers backed by a declarative resource manifest for clean re-upload, and explicitly release supported resources and drop remaining references on unmount.",
    voiceLineage: {
      primaryVoice: "Inigo Quilez · Interactive Web Graphics",
      voiceId: "carmack-nystrom-gamedev",
      traditionNote: "A browser-graphics craft tradition that respects shared OS GPU limits through explicit resource lifetimes, DPR caps, capability detection, and tested context-loss recovery.",
    },
    typicalValues: [
      "Canvas pixel ratio cap: `Math.min(window.devicePixelRatio, 2)` (avoids 9x pixel fill on 3x phones)",
      "Active WebGL context ceiling per browser: ~8–16 before oldest contexts are forcefully evicted",
      "Context-loss recovery test: `WEBGL_lose_context` extension simulated in automated E2E tests",
    ],
    implementationNotes: [
      "Pause rendering on loss. Call `event.preventDefault()` in `webglcontextlost` and rebuild resources on `webglcontextrestored`. After unexpected WebGPU `device.lost`, request a new adapter and device, reconfigure the canvas, and rebuild resources.",
      "On teardown, delete owned WebGL resources, destroy WebGPU buffers and textures, and drop remaining references.",
      "Pause rendering via the document's `visibilitychange` event and `IntersectionObserver` when the canvas is off-screen or in a background tab to save battery and GPU thermals.",
      "Feature-detect WebGPU (`navigator.gpu`) with a graceful WebGL2 or static fallback rather than assuming WebGPU availability across all browsers.",
    ],
    antiPatterns: [
      "Assuming a browser GPU context lives forever and leaving users staring at a permanent black canvas after laptop sleep or tab switching.",
      "Mounting a fresh WebGL context inside every list card or React re-render until the browser evicts active contexts.",
      "Rendering at raw `devicePixelRatio = 3` or `4` on mobile screens, multiplying fragment fill rate by 9x–16x for negligible visual gain.",
      "Relying on JavaScript garbage collection to free multi-megabyte GPU textures when users navigate away from a 3D viewport.",
    ],
    triggerPhrases: ["webgl context lost", "webgpu device lost", "browser 3d memory leak", "canvas devicepixelratio", "threejs dispose leak", "black canvas after sleep", "webgpu fallback"],
    companionTerms: ["texture-compression-bcn-astc-mipmap", "draw-call-batching-gpu-instancing"],
    relatedTerms: ["shader-compilation-stutter-pso-warmup", "object-pooling-arena-allocators", "main-thread-long-tasks-yielding", "frame-time-profiling-cpu-gpu-budgets"],
    promptRule: "Handle `webglcontextlost`/`webglcontextrestored` or replace devices on unexpected `device.lost`, cap `devicePixelRatio` at 2, pause off-screen loops, and dispose of owned buffers and textures on unmount.",
    promptAvoid: "assuming browser GPU contexts are immortal, rendering at uncapped 3x+ DPR, or leaking GPU allocations across route unmounts.",
    demoConfig: {
      archetype: "schema-contract-validator",
      caption: "Validate a browser WebGL/WebGPU viewport contract against context-loss, VRAM leak, and mobile fill-rate failure modes.",
      baselineSchema: [
        { field: "context_loss_handler", type: "handler", required: true, constraint: "WebGL preventDefault or new WebGPU device + manifest rebuild" },
        { field: "dpr_cap", type: "number", required: true, constraint: "<= 2.0 via Math.min(devicePixelRatio, 2)" },
        { field: "unmount_dispose", type: "cleanup", required: true, constraint: "delete or destroy supported resources and drop references" },
        { field: "visibility_pause", type: "boolean", required: true, constraint: "pause rAF when hidden/offscreen" },
        { field: "api_fallback", type: "enum", required: true, constraint: "WebGPU -> WebGL2 -> static fallback" },
      ],
      mutations: [
        {
          id: "add-ktx2-basis",
          label: "Switch PNG textures to KTX2 Basis",
          diffSummary: "Replaces decoded RGBA8 textures with GPU-compressed KTX2 assets while keeping lifecycle hooks intact.",
          severity: "compatible",
          failingChecks: [],
          downstreamImpact: "Cuts texture VRAM by a format-dependent amount and reduces mobile context-eviction probability.",
        },
        {
          id: "drop-context-loss",
          label: "Remove webglcontextlost recovery",
          diffSummary: "Drops event.preventDefault() and manifest reload handler, assuming the GPU context never resets.",
          severity: "breaking",
          failingChecks: ["context_loss_handler missing preventDefault", "WEBGL_lose_context E2E test leaves permanent black canvas"],
          downstreamImpact: "Returning from laptop sleep or switching heavy tabs permanently breaks the 3D viewport.",
        },
        {
          id: "leak-on-unmount",
          label: "Skip GPU buffer/texture dispose on unmount",
          diffSummary: "Removes explicit resource cleanup on SPA route navigation.",
          severity: "breaking",
          failingChecks: ["unmount_dispose skips explicit buffer and texture cleanup", "VRAM reclamation depends on garbage collection"],
          downstreamImpact: "Repeated SPA navigation can exhaust VRAM before garbage collection catches up.",
        },
      ],
    },
  },
  {
    slug: "client-side-prediction-reconciliation",
    term: "Client-side prediction & server reconciliation",
    aka: ["client-side prediction", "server reconciliation", "input replay netcode", "rubberbanding mitigation"],
    domain: "game-dev-graphics",
    short: "Simulate local inputs immediately for zero-lag feel, then rewind and replay unacked inputs on server mismatch.",
    definition: "Waiting a full round-trip (60–150 ms) for an authoritative server to echo back movement turns responsive controls into wading through mud. Client-Side Prediction executes the local player's movement immediately using the exact same shared simulation code as the server while storing each stamped input and resulting state in a ring buffer keyed by sequence number. When an authoritative server snapshot arrives with the last processed input ID, Server Reconciliation compares the server state against the client's historical prediction for that tick; if they diverge, the client snaps to the server state, replays all newer unacknowledged inputs in order, and visually smooths small error offsets so the player feels instant controls without jarring rubberbanding.",
    voiceLineage: {
      primaryVoice: "Glenn Fiedler · Networked Physics",
      voiceId: "carmack-nystrom-gamedev",
      traditionNote: "An authoritative-multiplayer pattern that delivers single-player responsiveness over high-latency internet links while keeping the server as the sole source of truth.",
    },
    typicalValues: [
      "Client input history ring buffer: 64–128 ticks (~1–2 seconds at 60 Hz)",
      "Misprediction error threshold before hard snap: 2–5 cm (smooth visually below 50 cm)",
      "Redundant input packet window: send last 3–5 unacked inputs per UDP datagram",
    ],
    implementationNotes: [
      "Share the exact movement and collision integration code (same constants, acceleration curves, and fixed timestep) between client and server to keep mispredictions near zero.",
      "Tag every client input command with a monotonic `inputSeq` and have every server snapshot return `lastProcessedInputSeq` for that client.",
      "Apply visual error smoothing (exponential decay over 50–100 ms) only to the rendered mesh offset after a small reconciliation correction rather than snapping the camera.",
      "Predict only deterministic local movement and abilities; let the server drive unpredictable shared physics or economy outcomes.",
    ],
    antiPatterns: [
      "Sending raw inputs to the server and waiting one full RTT before moving the local character on screen.",
      "Snapping the local player back to an older server timestamp without replaying the unacknowledged inputs sent while the packet was in flight.",
      "Writing slightly different movement speeds or gravity constants on client and server, causing constant rubberbanding every tick.",
      "Skipping redundant input bundling over UDP so a single dropped packet stalls player motion until TCP-style retransmission.",
    ],
    triggerPhrases: ["client side prediction", "server reconciliation", "player rubberbanding", "input lag multiplayer", "rewind and replay inputs", "unacknowledged input buffer", "networked movement jitter"],
    companionTerms: ["server-authority-anticheat-boundaries", "entity-interpolation-snapshot-compression"],
    relatedTerms: ["fixed-timestep-frame-interpolation", "lag-compensation-hitbox-rewind", "rollback-netcode-vs-lockstep", "optimistic-ui-updates"],
    promptRule: "Execute shared fixed-timestep movement locally with sequenced input history buffers, reconcile against `lastProcessedInputSeq` by rewinding and replaying unacked inputs, and visually smooth small corrections.",
    promptAvoid: "waiting a full round-trip before moving the local character or snapping to historical server positions without replaying newer inputs.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "Compare naive server-snap correction (rubberbanding) against proper input-buffer rewind and replay when an authoritative snapshot arrives 3 ticks late.",
      leftTable: {
        name: "client_input_buffer",
        columns: ["tick", "input", "predicted_x"],
        rows: [
          [101, "MOVE_RIGHT", 10.5],
          [102, "MOVE_RIGHT", 11.0],
          [103, "MOVE_RIGHT", 11.5],
          [104, "MOVE_RIGHT", 12.0],
        ],
      },
      rightTable: {
        name: "server_ack_snapshot",
        columns: ["ack_tick", "server_x", "note"],
        rows: [
          [101, 10.2, "Bumped knockback at tick 101"],
        ],
      },
      modes: [
        {
          id: "naive-snap",
          label: "Naive Server Snap (No Replay)",
          sqlSnippet: "-- Discards unacknowledged ticks 102–104\nplayer.x = serverSnapshot.x; // 10.2\n-- Teleports player backward by 1.8m!",
          outputColumns: ["tick", "position_x", "error_delta", "player_feel"],
          outputRows: [
            [104, 10.2, "-1.8 m", "Severe rubberband back in time"],
          ],
          status: "error",
          metricReadout: { label: "Position error", value: "-1.8 m snap", delta: "Drops 3 inputs" },
          highlightRows: [0],
        },
        {
          id: "reconcile-replay",
          label: "Reconcile + Replay Ticks 102–104",
          sqlSnippet: "state = serverSnapshot; // ack_tick=101, x=10.2\nfor (const cmd of buffer.after(101)) {\n  state = stepMovement(state, cmd); // +0.5/tick\n}\nsmoothVisualOffset(oldX - state.x); // -0.3m decay",
          outputColumns: ["tick", "position_x", "error_delta", "player_feel"],
          outputRows: [
            [101, 10.2, "-0.3 m", "Authoritative base restored"],
            [102, 10.7, "-0.3 m", "Replayed locally"],
            [103, 11.2, "-0.3 m", "Replayed locally"],
            [104, 11.7, "-0.3 m", "Smoothed 0.3 m offset, zero lost inputs"],
          ],
          status: "ok",
          metricReadout: { label: "Position error", value: "-0.3 m smoothed", delta: "0 dropped inputs" },
        },
      ],
    },
  },
  {
    slug: "lag-compensation-hitbox-rewind",
    term: "Lag compensation & hitbox rewind",
    aka: ["lag compensation", "hitbox rewind", "favor the shooter", "historical pose buffer"],
    domain: "game-dev-graphics",
    short: "Rewind server hitboxes to the shooter's exact view time so hitscan shots connect without forcing players to lead lag.",
    definition: "Even with client-side prediction, remote targets are rendered slightly in the past due to network latency plus entity interpolation delay. Without Lag Compensation, shooting directly at a moving opponent on screen misses on the server because the target has already moved onward, forcing players to aim awkwardly ahead of ghosts. An authoritative server maintains a ring buffer of recent player poses (typically 500–1,000 ms) and, when a fire command arrives, rewinds target hitboxes to the shooter's render timestamp, accounting for snapshot delivery and interpolation, runs the raycast, and immediately restores current poses—capping maximum rewind (e.g., 150–200 ms) so ultra-high-ping players cannot repeatedly shoot defenders long after they duck behind cover.",
    voiceLineage: {
      primaryVoice: "Glenn Fiedler · Multiplayer Netcode",
      voiceId: "carmack-nystrom-gamedev",
      traditionNote: "A competitive multiplayer netcode discipline that balances crisp hit registration for shooters against fair cover guarantees for defenders via bounded server-side history rewinds.",
    },
    typicalValues: [
      "Server pose history buffer: 500–1,000 ms of tick snapshots per actor",
      "Maximum allowed rewind cap: 150–250 ms (protects defenders from extreme-ping kills behind walls)",
      "Estimate at command receipt: `serverTime - (RTT + bufferDelay)` or `serverTick - round((RTT + bufferDelay) / tickDuration)`. Here bufferDelay excludes network transit",
    ],
    implementationNotes: [
      "Store compact capsule/bounding-box skeletons per tick in a fixed ring buffer and interpolate between the two bracketing historical ticks during rewind.",
      "Clamp the rewind window to a strict ceiling (such as 180 ms) so a 500 ms ping player does not retroactively pull a target back out from behind a wall.",
      "Validate that the shooter was alive and had unobstructed static line-of-sight at the rewound timestamp before crediting the hit.",
      "Keep all rewind math strictly temporary inside the fire-command handler and restore current physics transforms before the next movement tick.",
    ],
    antiPatterns: [
      "Trusting client-reported hit confirmations directly because lag compensation felt hard to build on the server, opening instant aimbot/kill-all exploits.",
      "Allowing 1,000 ms hitbox rewinds so defenders constantly die up to about a second after rounding a solid corner.",
      "Rewinding character root AABBs only without skeletal head/torso animation poses, causing clear headshots on crouching targets to miss.",
      "Forgetting to include the client's entity interpolation buffer delay when computing the shooter's actual view timestamp.",
    ],
    triggerPhrases: ["lag compensation", "hitbox rewind", "shots not registering", "favor the shooter", "shot behind cover", "multiplayer hitreg", "server pose history"],
    companionTerms: ["client-side-prediction-reconciliation", "server-authority-anticheat-boundaries"],
    relatedTerms: ["entity-interpolation-snapshot-compression", "broad-narrow-phase-collision-swept", "fixed-timestep-frame-interpolation", "client-clock-skew-event-timestamp"],
    promptRule: "Maintain a bounded historical pose ring buffer on the server, rewind hitboxes to the shooter's interpolated view timestamp capped at 150–250 ms, and validate line-of-sight authoritatively.",
    promptAvoid: "letting clients report their own hits or permitting unbounded rewind windows that break cover fairness.",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "Evaluate hit registration accuracy and behind-cover fairness across player pings under no rewind, bounded 180 ms rewind, and unbounded rewind.",
      rowLabels: ["25 ms RTT (Fiber)", "90 ms RTT (Cross-Region)", "160 ms RTT (Wi-Fi)", "420 ms RTT (Lag Spike)"],
      colLabels: ["On-Target Hit Reg", "Defender Cover Fairness"],
      colorScale: "sequential",
      modes: [
        {
          id: "no-rewind",
          label: "No Lag Compensation",
          cells: [
            [{ value: 78, display: "78%", detail: "Slight miss on fast strafing targets even on fiber" }, { value: 98, display: "98%", detail: "Never shot behind walls" }],
            [{ value: 38, display: "38%", detail: "Must aim awkwardly ahead of visible target", state: "warn" }, { value: 98, display: "98%", detail: "Cover feels solid" }],
            [{ value: 15, display: "15%", detail: "Nearly unplayable hit registration", state: "warn" }, { value: 99, display: "99%", detail: "Cover intact" }],
            [{ value: 5, display: "5%", detail: "Cannot hit moving players", state: "warn" }, { value: 99, display: "99%", detail: "No rewind abuse" }],
          ],
          summaryReadout: { label: "Competitive hitreg rating", value: "Broken > 60 ms RTT" },
        },
        {
          id: "bounded-rewind",
          label: "Bounded 180 ms Rewind",
          cells: [
            [{ value: 99, display: "99%", detail: "Pixel-accurate hit registration" }, { value: 96, display: "96%", detail: "Imperceptible 25 ms peek edge" }],
            [{ value: 98, display: "98%", detail: "Aiming at target connects reliably" }, { value: 90, display: "90%", detail: "Minor peeker advantage within fair norms" }],
            [{ value: 96, display: "96%", detail: "Still responsive without manual leading" }, { value: 84, display: "84%", detail: "160 ms RTT plus buffer reaches the 180 ms cap once the buffer exceeds 20 ms" }],
            [{ value: 42, display: "42% (capped)", detail: "Clamped at 180 ms; extreme lag must lead" }, { value: 86, display: "86%", detail: "Defenders protected from 420 ms kills behind walls" }],
          ],
          summaryReadout: { label: "Competitive hitreg rating", value: "Balanced & Fair" },
        },
        {
          id: "unbounded-rewind",
          label: "Unbounded 1000 ms Rewind",
          cells: [
            [{ value: 99, display: "99%", detail: "Crisp hit reg" }, { value: 96, display: "96%", detail: "Fair on low ping" }],
            [{ value: 98, display: "98%", detail: "Crisp hit reg" }, { value: 88, display: "88%", detail: "Acceptable" }],
            [{ value: 97, display: "97%", detail: "Crisp hit reg" }, { value: 78, display: "78%", detail: "Noticeable late-cover hits" }],
            [{ value: 95, display: "95%", detail: "Lag-switch abusers score free kills" }, { value: 12, display: "12%", detail: "Defenders die far behind solid cover", state: "warn" }],
          ],
          summaryReadout: { label: "Competitive hitreg rating", value: "Exploitable by lag switch" },
        },
      ],
    },
  },
  {
    slug: "entity-interpolation-snapshot-compression",
    term: "Entity interpolation & snapshot compression",
    aka: ["entity interpolation", "snapshot compression", "delta compression netcode", "smallest-three quaternion"],
    domain: "game-dev-graphics",
    short: "Interpolate remote actors 2 snapshots in the past to absorb jitter, and bit-pack delta snapshots to cut bandwidth.",
    definition: "Authoritative game servers broadcast world snapshots at 20–60 Hz over lossy UDP, where naive direct rendering would make remote players stutter or teleport whenever a packet arrives 15 ms late. Entity Interpolation buffers incoming snapshots and renders remote entities slightly in the past (typically 2 snapshot intervals, or ~100 ms at 20 Hz), interpolating smoothly between two verified server poses without guessing. To fit 64–100 players inside a modest residential upload budget, Snapshot Compression stacks interest/relevancy culling, delta encoding against each client's last acknowledged baseline tick, and bit-level quantization (bounded fixed-point coordinates and smallest-three quaternion packing).",
    voiceLineage: {
      primaryVoice: "Glenn Fiedler · Game Networking",
      voiceId: "carmack-nystrom-gamedev",
      traditionNote: "A bit-conscious networking tradition that absorbs internet jitter with deliberate interpolation buffering and compresses state updates down to the exact entropy needed per field.",
    },
    typicalValues: [
      "Remote entity interpolation buffer: 2x snapshot interval (e.g., 100 ms at 20 Hz, ~33.3 ms at 60 Hz)",
      "Smallest-three quaternion rotation: 29–32 bits (vs 128 bits for 4 uncompressed floats)",
      "Per-client downstream bandwidth target: 15–60 KB/s even in 64-player matches",
    ],
    implementationNotes: [
      "Cull irrelevant entities per client (distance, visibility PVS, fog-of-war) before serializing snapshots so you save bandwidth and prevent wallhacks simultaneously.",
      "Delta-compress snapshots against the client's last acknowledged baseline tick using a per-field dirty bitmask, omitting stationary props completely.",
      "Quantize positions to bounded world precision (e.g., 1 mm steps) and pack unit quaternions via smallest-three (2 bits largest index + three 9- or 10-bit signed components).",
      "Adapt the interpolation buffer slightly upward on jittery links and cap extrapolation to <= 100 ms during brief packet drops before gently freezing.",
    ],
    antiPatterns: [
      "Serializing full JSON or raw 32-bit float transforms for every entity in the world on every tick, saturating server egress bandwidth.",
      "Rendering remote players immediately at the latest arriving packet without an interpolation buffer, causing erratic rubbery teleporting under 10 ms jitter.",
      "Extrapolating remote players blindly for 1+ second during packet loss, letting enemies walk straight through solid walls before snapping back.",
      "Sending hidden enemy coordinates to all clients and relying on the client renderer to hide them behind fog-of-war.",
    ],
    triggerPhrases: ["entity interpolation", "snapshot compression", "delta compression netcode", "multiplayer bandwidth bloat", "remote players jittering", "bit packing netcode", "interest management culling"],
    companionTerms: ["client-side-prediction-reconciliation", "server-authority-anticheat-boundaries"],
    relatedTerms: ["lag-compensation-hitbox-rewind", "save-state-serialization-replays", "spatial-partitioning-bvh-grids", "websocket-sse-client-reconnection"],
    promptRule: "Buffer and interpolate remote entities ~2 snapshot intervals in the past, and shrink snapshot bandwidth via relevancy culling, acked-baseline delta encoding, and bit-level quantization.",
    promptAvoid: "broadcasting uncompressed full-world JSON/float snapshots to all clients or rendering remote actors with zero interpolation buffer.",
    demoConfig: {
      archetype: "funnel-flow-sankey",
      caption: "Measure per-client downstream bandwidth per second for a 64-player match before and after relevancy culling, delta baselines, and bit quantization.",
      modes: [
        {
          id: "raw-full-snapshots",
          label: "Raw Full Float Snapshots (30 Hz)",
          steps: [
            { label: "Full world state (64 actors + props)", count: 400, pctOfStart: 100 },
            { label: "Sent over wire (no culling/delta)", count: 400, pctOfStart: 100, dropoffNote: "400 KB/s per client = 25.6 MB/s server egress" },
          ],
          headlineMetric: { label: "Per-client bandwidth", value: "400 KB/s (saturates link)" },
        },
        {
          id: "compressed-delta-bits",
          label: "Relevancy + Delta + Bit-Packed",
          steps: [
            { label: "Full world state (64 actors + props)", count: 400, pctOfStart: 100 },
            { label: "After spatial/PVS relevancy culling", count: 160, pctOfStart: 40, dropoffNote: "60% out-of-range or occluded omitted" },
            { label: "After acked-baseline delta mask", count: 64, pctOfStart: 16, dropoffNote: "Idle/unchanged fields skipped" },
            { label: "After quantization + smallest-3 quat", count: 28, pctOfStart: 7, dropoffNote: "14x smaller; fits mobile & DSL cleanly" },
          ],
          headlineMetric: { label: "Per-client bandwidth", value: "28 KB/s (93% reduction)" },
        },
      ],
    },
  },
  {
    slug: "rollback-netcode-vs-lockstep",
    term: "Delay-based netcode vs. rollback netcode",
    aka: ["rollback netcode", "GGPO", "deterministic lockstep", "delay-based netcode"],
    domain: "game-dev-graphics",
    short: "Pick GGPO rollback for instant local feel, lockstep for huge RTS armies, or authoritative servers for scale and anti-cheat.",
    definition: "Peer-to-peer deterministic netcode exchanges tiny player inputs instead of full world snapshots. Traditional Delay-Based Lockstep waits for every peer's input before advancing a tick, which supports thousands of RTS units on tiny bandwidth but freezes the entire match whenever one player's ping spikes. Rollback Netcode (popularized by GGPO) executes local inputs immediately with zero added delay, speculatively predicts remote inputs (typically repeating their last input), and when an actual late remote packet disagrees, restores a saved state snapshot and silently resimulates the intervening 2–7 frames inside a single render interval—delivering offline-grade responsiveness at the cost of fast state save/restore and strict determinism.",
    voiceLineage: {
      primaryVoice: "Glenn Fiedler · Real-Time Multiplayer",
      voiceId: "carmack-nystrom-gamedev",
      traditionNote: "A multiplayer architecture framework that weighs input responsiveness, state-snapshot rollback cost, player scale, and cheat resistance rather than forcing one netcode model on every genre.",
    },
    typicalValues: [
      "GGPO rollback window: 6–8 frames (100–133 ms at 60 Hz) + 1–2 frames fixed input delay",
      "Resimulation budget: simulation tick must run in < 1.5 ms so 6 rollback ticks fit inside 16.67 ms",
      "Lockstep RTS bandwidth: < 5 KB/s even with 2,000 simulated units",
    ],
    implementationNotes: [
      "Separate pure serializable simulation state from audio, particle, and render state so rollback snapshots copy a tight contiguous struct in microseconds.",
      "Allow 1–2 frames of configurable input delay alongside rollback to hide minor jitter and cut visible remote animation teleports by half.",
      "Do not emit one-shot sounds or screen-shake during speculative rollback resimulation frames until an event survives past the confirmed frame or handle audio rollback explicitly.",
      "Prefer authoritative client-server over peer-to-peer rollback/lockstep whenever hidden information (fog-of-war, card hands) or competitive anti-cheat is critical.",
    ],
    antiPatterns: [
      "Shipping delay-based lockstep in a fast 1v1 fighting or action game, making every online match feel sluggish and underwater.",
      "Bolting GGPO rollback onto an existing engine whose simulation state is scattered across heap pointers and nondeterministic physics.",
      "Triggering audio explosions repeatedly during rollback resimulations, producing loud audio stuttering on high-ping matches.",
      "Using peer-to-peer deterministic lockstep in a 64-player battle royale where one client disconnect or map-hack exposes every enemy's position.",
    ],
    triggerPhrases: ["rollback netcode", "ggpo netcode", "deterministic lockstep", "delay based netcode", "fighting game netcode", "resimulate frames", "peer to peer multiplayer"],
    companionTerms: ["deterministic-simulation-float-drift", "client-side-prediction-reconciliation"],
    relatedTerms: ["save-state-serialization-replays", "server-authority-anticheat-boundaries", "fixed-timestep-frame-interpolation", "game-feel-juice-coyote-hitstop"],
    promptRule: "Match netcode to genre: GGPO rollback with fast contiguous state snapshots for twitch 2–4 player games, lockstep for huge deterministic RTS armies, and authoritative client-server for scale and anti-cheat.",
    promptAvoid: "using delay-based lockstep for twitch combat or attempting rollback without a clean deterministic, snapshot-serializable simulation core.",
    demoConfig: {
      archetype: "architecture-tradeoff-dial",
      caption: "Weight local input responsiveness, rollback CPU/snapshot cost, player count scale, and anti-cheat security to choose your netcode model.",
      axes: ["Instant Local Input Feel", "Low Rollback CPU Cost", "Large Player Count Scale", "Cheat & Fog-of-War Security"],
      options: [
        { id: "lockstep", label: "Delay-Based Lockstep", scores: [30, 96, 78, 55], bestFor: "Deterministic RTS or co-op sims with 1,000+ units where full-state snapshots are huge", avoidWhen: "Frame-tight reflex combat where 80 ms added input delay ruins playability" },
        { id: "rollback-ggpo", label: "Rollback Netcode (GGPO)", scores: [98, 42, 35, 58], bestFor: "1v1–4P fighting, sports, and arcade action games requiring offline-grade input feel", avoidWhen: "Matches exceed ~8 players or hidden fog-of-war state must stay secret" },
        { id: "auth-server", label: "Authoritative Client-Server", scores: [85, 76, 96, 98], bestFor: "Shooters, MMOs, battle royales, and competitive games with hidden state and anti-cheat", avoidWhen: "Zero server hosting budget and deterministic 2-player peer matches suffice" },
      ],
      presets: [
        { id: "rts-armies", label: "4,000-Unit Deterministic RTS", recommendedOptionId: "lockstep", rationale: "Tiny command streams and zero multi-frame state resimulation make lockstep practical for massive unit counts." },
        { id: "fighting-1v1", label: "1v1 Competitive Fighting Game", recommendedOptionId: "rollback-ggpo", rationale: "Zero added local input delay and 6-frame silent rollback preserve frame-exact combos across continents." },
        { id: "fps-64", label: "64-Player Competitive FPS / MMO", recommendedOptionId: "auth-server", rationale: "Server authority enforces anti-cheat and fog-of-war visibility while client prediction preserves smooth local movement." },
      ],
    },
  },
  {
    slug: "server-authority-anticheat-boundaries",
    term: "Server authority",
    aka: ["never trust the client", "anti-cheat boundary", "fog-of-war culling"],
    domain: "game-dev-graphics",
    short: "Treat the client as an untrusted input terminal: validate every action, cooldown, and economy mutation on the server.",
    definition: "In any networked game where players control their own machine, memory editors, packet proxies, and modified clients can forge arbitrary network messages in minutes. Server Authority establishes a hard security boundary: clients send only player intent (move direction, aim vector, fire button, craft request), while the server simulates movement bounds, cooldowns, ammo, hit validation, damage math, and currency ledgers. Crucially, anti-cheat also requires information-hiding boundaries—server-side visibility and fog-of-war interest culling withhold enemy coordinates that the player cannot legitimately see, denying wallhacks data they would otherwise read straight from local RAM.",
    voiceLineage: {
      primaryVoice: "Glenn Fiedler · Authoritative Game Servers",
      voiceId: "carmack-nystrom-gamedev",
      traditionNote: "A zero-trust multiplayer engineering boundary that assumes every client binary is compromised and enforces gameplay physics, visibility, and economy invariants strictly on the server.",
    },
    typicalValues: [
      "Client-to-server payload: intent inputs only (never damage, HP, position delta, or currency)",
      "Server movement sanity checks: max speed, jump impulse, and teleport distance bounds per tick",
      "Economy mutation guarantee: atomic server-side transaction with idempotency key",
    ],
    implementationNotes: [
      "Accept only declarative player intent (`useAbility(slot, aimDir)`) from the client; compute cooldowns, mana cost, range, line-of-sight, and damage exclusively on the server.",
      "Enforce server-side visibility/PVS interest culling so hidden opponents behind walls or fog-of-war are never replicated to the client's memory.",
      "Validate input packet cadence and sequence monotonicity to block speed-hacks that flood 120 movement ticks per second into a 60 Hz server.",
      "Log server-detected invariant violations (impossible teleport, fire-rate overflow, negative trade amount) for behavioral telemetry rather than immediately tipping off cheat authors.",
    ],
    antiPatterns: [
      "Letting the client send `{ targetId, damage: 9999 }` or `{ newPosition: [x, y, z] }` and applying it blindly on the server.",
      "Replicating every player's exact world position to every client in a stealth or battle-royale match, enabling trivial zero-skill wallhacks.",
      "Enforcing item prices, trade locks, or loot drop rolls only in client UI code.",
      "Relying solely on client-side obfuscation or kernel anti-cheat while leaving trivial server-authority holes wide open.",
    ],
    triggerPhrases: ["server authority", "never trust the client", "multiplayer anti cheat", "client reported damage", "speed hack validation", "wallhack fog of war", "authoritative game server"],
    companionTerms: ["client-side-prediction-reconciliation", "lag-compensation-hitbox-rewind"],
    relatedTerms: ["entity-interpolation-snapshot-compression", "rollback-netcode-vs-lockstep", "idor-bola-object-level-authz", "deterministic-guardrails"],
    promptRule: "Keep clients strictly as untrusted intent terminals: validate movement speed, fire rates, hit checks, economy transactions, and fog-of-war visibility exclusively on the authoritative server.",
    promptAvoid: "trusting client-reported damage, positions, cooldowns, or currency balances, or replicating hidden fog-of-war actors to clients.",
    demoConfig: {
      archetype: "eval-rubric-grader",
      caption: "Audit common multiplayer gameplay endpoints against Server Authority and anti-cheat validation criteria.",
      strictModeToggleLabel: "Enforce strict server-authority boundary",
      cases: [
        {
          id: "combat-damage-packet",
          prompt: "Shooter hit registration endpoint when Player A fires a sniper rifle at Player B.",
          outputExcerpt: "Client raycasts locally and sends POST /hit { targetId: 'B', headshot: true, damage: 180 }; server subtracts 180 HP from Player B.",
          rubricChecks: [
            { criterion: "Client sends only aim/fire intent, never damage or hit verdict", humanPass: false, judgePass: false, failureMode: "Client-reported damage allows instant kill-all packet forgery" },
            { criterion: "Server validates ammo, fire-rate cooldown, and rewound LOS", humanPass: false, judgePass: false, failureMode: "Missing authoritative cooldown & hitbox rewind check" },
          ],
        },
        {
          id: "fog-of-war-sync",
          prompt: "MOBA / tactical shooter world state replication for enemies behind fog-of-war.",
          outputExcerpt: "Server runs PVS and fog-of-war visibility per team, omitting hidden enemy entities from snapshot packets; client only renders received actors.",
          rubricChecks: [
            { criterion: "Hidden enemy coordinates withheld from client memory", humanPass: true, judgePass: true },
            { criterion: "Eliminates passive RAM-reading wallhack/maphack data source", humanPass: true, judgePass: true },
          ],
        },
        {
          id: "movement-speedhack",
          prompt: "Action RPG movement synchronization over UDP.",
          outputExcerpt: "Client sends sequenced directional input vectors at 60 Hz; server steps shared physics with a max-ticks-per-second cap and reconciles mismatches.",
          rubricChecks: [
            { criterion: "Server simulates authoritative movement from inputs", humanPass: true, judgePass: true },
            { criterion: "Server caps input packet rate to prevent speed-hacking", humanPass: true, judgePass: true },
          ],
        },
      ],
    },
  },
  {
    slug: "game-feel-juice-coyote-hitstop",
    term: "Game feel (coyote time, jump buffering, hitstop & screen shake)",
    aka: ["game feel", "game juice", "coyote time", "hitstop and jump buffering"],
    domain: "game-dev-graphics",
    short: "Layer micro-forgiveness input windows and tactile audiovisual feedback so controls feel responsive, weighty, and fair.",
    definition: "Game Feel (often called juice) is the kinesthetic craft that makes moving, jumping, and landing hits feel crisp instead of stiff or unforgiving. Input forgiveness techniques—Coyote Time (allowing a jump 80–120 ms after running off a ledge) and Jump Buffering (queuing a jump pressed 80–120 ms before touching the ground)—compensate for human reaction timing so players feel the game honored their intent rather than punishing a 1-frame miss. Tactile feedback techniques—Hitstop (a brief 30–80 ms animation/impact pause on heavy blows), asymmetric jump gravity (faster falling than rising), and damped trauma-squared screen shake—communicate force and impact while keeping a reduced-motion toggle for accessibility.",
    voiceLineage: {
      primaryVoice: "Robert Nystrom · Interactive Craft",
      voiceId: "carmack-nystrom-gamedev",
      traditionNote: "A player-empathy craft discipline that tunes millisecond-level input forgiveness, motion curves, and audiovisual recoil so mechanics feel intuitive before players ever notice the underlying rules.",
    },
    typicalValues: [
      "Coyote time ledge grace window: 80–120 ms (5–7 frames at 60 FPS)",
      "Pre-landing jump / attack input buffer: 100–150 ms (6–9 frames at 60 FPS)",
      "Melee heavy hitstop pause: 33–83 ms (2–5 frames); trauma shake decays linearly, displaces as trauma^2",
    ],
    implementationNotes: [
      "Implement coyote time as a countdown timer reset while grounded, and zero it immediately on jump consumption so players cannot double-jump off a single ledge.",
      "Drive camera shake from a clamped `[0, 1]` trauma scalar with displacement proportional to `trauma^2` sampled from smooth Perlin noise rather than jarring random jitter.",
      "Apply hitstop only to the colliding actors (or simulation animation clock) while keeping input buffering alive so buttons pressed during impact pause still queue cleanly.",
      "Provide a first-class Accessibility toggle to scale or disable camera shake and full-screen flashes without disabling hitstop or sound cues.",
    ],
    antiPatterns: [
      "Enforcing literal pixel-exact `isGrounded` checks on jump presses, making every platformer jump feel dropped and unresponsive.",
      "Stacking huge random camera offsets on every hit with no decay curve or reduced-motion setting, causing motion sickness and unreadability.",
      "Freezing input polling during hitstop frames so players feel their follow-up dodge or combo press was eaten.",
      "Adding excessive particle flash and screen shake that obscures enemy attack telegraphs and hurts combat clarity.",
    ],
    triggerPhrases: ["game feel juice", "coyote time", "jump buffering", "hitstop impact freeze", "trauma screen shake", "controls feel stiff", "dropped jump inputs"],
    companionTerms: ["event-queues-command-input-buffering", "animation-state-machines-blend-ik"],
    relatedTerms: ["fixed-timestep-frame-interpolation", "frame-pacing-vsync-vrr-latency", "audio-mixing-spatialization-voice-stealing", "reduced-motion-accessible-focus"],
    promptRule: "Build explicit coyote time (80–120 ms), pre-landing input buffering (100–150 ms), input-preserving hitstop, and trauma-squared screen shake backed by a reduced-motion accessibility option.",
    promptAvoid: "enforcing literal 1-frame ground checks, eating player inputs during hitstop, or shipping un-damped random camera jitter without accessibility controls.",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "Compare raw literal physics checks against tuned game-feel parameters across platforming responsiveness and combat impact.",
      rowLabels: ["Ledge Jump Timing", "Pre-Landing Jump", "Heavy Melee Impact", "Camera Recoil Shake"],
      colLabels: ["Responsiveness", "Implementation Detail"],
      colorScale: "sequential",
      modes: [
        {
          id: "raw-literal",
          label: "Literal Raw Physics",
          cells: [
            [{ value: 32, display: "32", detail: "Pressing jump 1 frame past ledge drops input completely", state: "warn" }, { value: 32, display: "0 ms grace", detail: "Strict `if (isGrounded)` check" }],
            [{ value: 28, display: "28", detail: "Pressing jump 2 frames before touchdown does nothing", state: "warn" }, { value: 28, display: "0 ms buffer", detail: "Feels unresponsive during fast chains" }],
            [{ value: 35, display: "35", detail: "Weapon slices through enemy with zero weight", state: "warn" }, { value: 35, display: "0 ms hitstop", detail: "Hits feel floaty and disconnected" }],
            [{ value: 30, display: "30", detail: "Linear random offsets jitter harshly with no decay", state: "warn" }, { value: 30, display: "No a11y cap", detail: "Obscures combat telegraphs" }],
          ],
          summaryReadout: { label: "Player feel score", value: "Stiff / Unforgiving" },
        },
        {
          id: "tuned-juice",
          label: "Tuned Game Feel",
          cells: [
            [{ value: 96, display: "96", detail: "100 ms coyote timer honors human ledge timing" }, { value: 96, display: "100 ms coyote", detail: "Zeroed immediately once jump fires" }],
            [{ value: 95, display: "95", detail: "120 ms input buffer fires jump on exact touchdown frame" }, { value: 95, display: "120 ms buffer", detail: "Eliminates perceived dropped inputs" }],
            [{ value: 94, display: "94", detail: "50 ms impact pause + crisp foley sells heavy blow" }, { value: 94, display: "50 ms hitstop", detail: "Input buffer stays live during freeze" }],
            [{ value: 92, display: "92", detail: "Smooth Perlin trauma^2 decay + reduced-motion setting" }, { value: 92, display: "Trauma^2 + A11y", detail: "Punchy recoil that never hides telegraphs" }],
          ],
          summaryReadout: { label: "Player feel score", value: "Crisp & Weighty" },
        },
      ],
    },
  },
  {
    slug: "animation-state-machines-blend-ik",
    term: "Animation graphs",
    aka: ["animation state machine", "blend tree", "inverse kinematics IK", "foot locking IK"],
    domain: "game-dev-graphics",
    short: "Drive character poses with guarded state graphs, continuous locomotion blend trees, masked layers, and terrain-aware IK.",
    definition: "Lifelike character animation combines three composable layers rather than switching abruptly between rigid clips. An Animation State Machine governs discrete behavioral states (Idle, Locomotion, Jump, Vault, HitReact) with timed cross-fades and interrupt conditions; inside states, 1D/2D Blend Trees interpolate continuously across speed, strafe angle, and turn rate, while Avatar Masks layer upper-body aiming or reloading over lower-body running without multiplying clip combinations. Finally, Inverse Kinematics (two-bone analytic IK or FABRIK) runs as a post-process on the evaluated skeleton to plant feet squarely on uneven stairs and aim hands cleanly at weapons or door handles.",
    voiceLineage: {
      primaryVoice: "Casey Muratori · Character Animation",
      voiceId: "carmack-nystrom-gamedev",
      traditionNote: "A hierarchical skeletal-pose discipline that separates gameplay intent from clip evaluation via layered blend spaces, phase synchronization, and final world-space IK solving.",
    },
    typicalValues: [
      "Standard locomotion cross-fade duration: 100–200 ms (faster 50 ms for combat interrupts)",
      "Active skeletal bone count: 40–120 bones per hero character (15–30 on distant LODs)",
      "Analytic two-bone leg/arm IK cost: < 5 microseconds per limb",
    ],
    implementationNotes: [
      "Use sync groups (foot-phase markers) inside walk/run blend trees so blending between 60% walk and 40% run never causes foot sliding or awkward double-steps.",
      "Keep gameplay logic authoritative over animation states: drive state-machine transitions from simulation velocity and combat flags, never let animation events break movement responsiveness.",
      "Apply foot-placement raycasts and two-bone IK after pose blending and additive aim offsets, clamping pelvis drop so legs never hyper-extend on steep slopes.",
      "Cull animation evaluation and reduce update rate (e.g., 15–30 Hz) for off-screen or far-LOD characters while preserving root-motion state.",
    ],
    antiPatterns: [
      "Wiring an all-to-all web of 80 manual state transitions instead of using Any-State interrupts, sub-state machines, and upper-body layer masks.",
      "Letting long animation wind-down transitions lock out dodge or jump inputs, creating sluggish combat controls.",
      "Blending walk and run cycles of different lengths without foot-phase synchronization, making feet float and skate across the floor.",
      "Evaluating 120-bone skinning and full-body IK at 60 Hz for 50 off-screen or 10-pixel-tall background NPCs.",
    ],
    triggerPhrases: ["animation state machine", "locomotion blend tree", "inverse kinematics ik", "foot sliding animation", "upper body aim layer", "character animation blending", "fabrik two bone ik"],
    companionTerms: ["game-feel-juice-coyote-hitstop", "behavior-trees-utility-ai-navmesh"],
    relatedTerms: ["lod-frustum-occlusion-culling", "ecs-data-oriented-design", "frame-time-profiling-cpu-gpu-budgets", "ui-state-machines"],
    promptRule: "Compose character poses hierarchically—guarded state machine, phase-synced blend trees, masked upper-body additive layers, and post-blend two-bone IK—while keeping gameplay responsive and culling distant skeletons.",
    promptAvoid: "combinatorial all-to-all state graphs, unsynchronized walk/run blends that skate feet, or animation-locked controls.",
    demoConfig: {
      archetype: "tree-hierarchy-split",
      caption: "Inspect how a layered skeletal pose graph combines locomotion blend trees, upper-body masks, and world-space IK without clip explosion.",
      modes: [
        {
          id: "flat-clips",
          label: "Combinatorial Flat Clips",
          rollup: "none",
          root: {
            label: "Character Pose (Rigid Switch)",
            value: "48 separate clips",
            children: [
              { label: "Run_Pistol / Walk_Pistol / Crouch_Pistol", value: "16 clips", badge: "N×M blowup" },
              { label: "Run_Rifle / Reload_Walk / Aim_Strafe", value: "32 clips", badge: "snaps on switch" },
              { label: "Stairs & Slopes", value: "no IK", badge: "floating feet" },
            ],
          },
          reconciliationNote: "Every new weapon or stance multiplies animation production N×M and still leaves feet clipping through stairs.",
        },
        {
          id: "layered-ik-graph",
          label: "Layered Blend Tree + Post-IK",
          rollup: "none",
          root: {
            label: "Final Character Pose",
            value: "4 composable stages",
            children: [
              {
                label: "Base Layer: 2D Locomotion Blend Tree",
                value: "phase-synced",
                badge: "zero foot-skate",
                children: [
                  { label: "Speed × Strafe Angle Blend", value: "8 core clips" },
                  { label: "Foot Sync Group Markers", value: "L/R phase lock" },
                ],
              },
              { label: "Upper-Body Mask + Additive Aim", value: "spine-up mask", badge: "reuses legs" },
              { label: "Post-Pass: Two-Bone Foot & Hand IK", value: "terrain raycast", badge: "planted feet" },
            ],
          },
          reconciliationNote: "Non-additive pose evaluation stages compose linearly: adding a weapon requires only upper-body clips while IK adapts every pose to uneven ground.",
        },
      ],
    },
  },
  {
    slug: "procedural-generation-noise-wfc-rng",
    term: "Procedural generation (noise, wave function collapse & seeded RNG)",
    aka: ["procedural generation", "Perlin Simplex noise", "Wave Function Collapse", "seeded PRNG"],
    domain: "game-dev-graphics",
    short: "Synthesize repeatable worlds with gradient noise, Wave Function Collapse, or room grammars backed by seeded RNG.",
    definition: "Procedural generation creates vast, replayable levels, biomes, and textures algorithmically while staying compact on disk. Different algorithms solve different spatial problems: Fractal Gradient Noise (Perlin/Simplex FBM) evaluates any world coordinate in O(1) for infinite continuous terrain and clouds; Wave Function Collapse (WFC) propagates local tile-adjacency constraints from small authored examples to synthesize coherent dungeons or towns; and BSP or graph-grammar generators encode macro-level pacing like lock-and-key progression and a planned route to the boss. Every generator depends on explicit seeded, hash-based, or stream-isolated PRNGs so a single world seed reproduces identical geometry across runs; a separate check must validate playability before spawning the player.",
    voiceLineage: {
      primaryVoice: "Inigo Quilez · Procedural Worlds",
      voiceId: "carmack-nystrom-gamedev",
      traditionNote: "A generative-systems tradition that pairs coherent mathematical fields, constraint solvers, and deterministic coordinate hashes with strict playability invariants.",
    },
    typicalValues: [
      "Terrain FBM noise: 4–6 octaves, lacunarity ~2.0, persistence/gain ~0.5",
      "Coordinate-hashed chunk RNG: `hash(worldSeed, chunkX, chunkZ)` for order-independent streaming",
      "Playability verification pass: BFS/flood-fill connectivity check < 2 ms per generated level",
    ],
    implementationNotes: [
      "Derive per-chunk randomness from a pure coordinate hash (`hash(worldSeed, chunkX, chunkY)`) rather than a sequential global RNG so visiting chunks in different orders produces the exact same world.",
      "Always pair Wave Function Collapse with backtracking or a fallback tile/retry budget because constraint propagation can leave a cell with no valid options.",
      "Run an automated playability validator (reachability flood-fill from spawn to exit, jump-gap distance checks, resource density bounds) on every generated map and reject broken seeds automatically.",
      "Use domain warping (`fbm(p + fbm(p))`) and biome lookup splines over raw Perlin noise to avoid repetitive, obviously synthetic rolling hills.",
    ],
    antiPatterns: [
      "Drawing procedural terrain, loot, and enemy spawns from one sequential global RNG, so walking left before right changes the entire dungeon layout.",
      "Shipping Wave Function Collapse without contradiction backtracking or a connectivity guarantee, occasionally locking players in dead-end rooms.",
      "Using raw single-octave Perlin noise directly as level design, producing bland repetitive mush with no authored landmarks or pacing.",
      "Generating massive worlds synchronously on the main thread during player movement, causing multi-hundred-millisecond chunk-border freezes.",
    ],
    triggerPhrases: ["procedural generation", "perlin simplex noise", "wave function collapse", "seeded rng", "chunk seed determinism", "unplayable procedural level", "fbm terrain noise"],
    companionTerms: ["deterministic-simulation-float-drift", "sdf-raymarching-vector-rendering"],
    relatedTerms: ["spatial-partitioning-bvh-grids", "behavior-trees-utility-ai-navmesh", "save-state-serialization-replays", "object-pooling-arena-allocators"],
    promptRule: "Select gradient noise for O(1) infinite terrain, WFC with backtracking for tile adjacency, or room grammars for progression pacing; seed chunks via coordinate hashes and validate connectivity.",
    promptAvoid: "sharing a sequential global RNG across order-dependent chunks or shipping unvalidated procedural levels that can soft-lock players.",
    demoConfig: {
      archetype: "architecture-tradeoff-dial",
      caption: "Weight infinite seamless streaming, strict tile adjacency rules, O(1) coordinate lookup, and macro progression pacing to pick a procedural generator.",
      axes: ["Infinite Seamless Terrain", "Strict Adjacency Rules", "O(1) Coordinate Evaluation", "Macro Pacing & Progression"],
      options: [
        { id: "fbm-noise", label: "Fractal Gradient Noise (FBM)", scores: [98, 22, 98, 35], bestFor: "Infinite open-world heightmaps, biomes, caves, clouds, and procedural textures", avoidWhen: "Tight architectural interiors or lock-and-key dungeon progression are needed" },
        { id: "wfc", label: "Wave Function Collapse (WFC)", scores: [45, 96, 25, 78], bestFor: "Coherent tile-based towns, modular ruins, and intricate road/pipe networks", avoidWhen: "Must evaluate arbitrary coordinates in O(1) without neighborhood solving" },
        { id: "grammar-bsp", label: "Graph Grammar / BSP Rooms", scores: [50, 76, 60, 96], bestFor: "Roguelike dungeons, Metroidvania lock-and-key graphs, and combat pacing loops", avoidWhen: "Organic continuous landscapes without room boundaries are desired" },
      ],
      presets: [
        { id: "open-terrain", label: "Infinite Biome & Heightmap World", recommendedOptionId: "fbm-noise", rationale: "Pure O(1) coordinate evaluation streams seamless terrain chunks in any visit order." },
        { id: "modular-town", label: "Modular Tile City & Ruin Solver", recommendedOptionId: "wfc", rationale: "A completed solve guarantees every wall, roof, and road tile connects legally from authored rules." },
        { id: "roguelike-pacing", label: "Roguelike Dungeon (Keys & Bosses)", recommendedOptionId: "grammar-bsp", rationale: "Graph grammar rules encode spawn-to-boss paths, key placement, and treasure cadence; validate reachability and combat balance." },
      ],
    },
  },
  {
    slug: "audio-mixing-spatialization-voice-stealing",
    term: "Game audio mixing",
    aka: ["voice stealing", "3D audio spatialization", "real-time audio thread", "audio bus ducking"],
    domain: "game-dev-graphics",
    short: "Keep the audio thread lock-free, spatialize 3D sources, and cap physical voices via priority stealing and bus ducking.",
    definition: "Real-time audio is far less forgiving of stutters than visuals: a single 3 ms mutex stall on the audio callback thread causes an audible crackle or buffer underrun pop. Modern game audio pipelines separate a lock-free DSP mixer thread from gameplay via ring-buffer commands, apply 3D spatialization (distance attenuation, occlusion low-pass filters, and HRTF binaural panning), and route stems through hierarchical mix buses (Dialogue, SFX, Combat, Ambience, Music) with sidechain ducking so critical voice lines always cut through explosions. Because CPUs and hardware DSPs can mix only a bounded number of active streams, Voice Stealing budgets cap physical voices (commonly 32–64) and virtualize or evict the quietest, farthest, lowest-priority sounds automatically.",
    voiceLineage: {
      primaryVoice: "Robert Nystrom · Audio Systems",
      voiceId: "carmack-nystrom-gamedev",
      traditionNote: "A real-time DSP and mix-clarity engineering discipline that protects lock-free audio callbacks and enforces strict physical voice budgets so dense combat sounds punchy instead of clipping into mud.",
    },
    typicalValues: [
      "Physical simultaneous voice budget: 32–64 active DSP voices (hundreds virtualized)",
      "Audio callback buffer window: 256–512 samples (5.3–10.7 ms at 48 kHz) — zero locks/allocs",
      "Same-sound cooldown / polyphony cap: max 3–5 concurrent instances per SFX cue",
    ],
    implementationNotes: [
      "Never allocate heap memory, read files from disk, or take blocking mutexes on the real-time audio render thread; communicate via lock-free SPSC ring buffers.",
      "Enforce both per-cue polyphony limits (e.g., max 4 concurrent footstep or bullet-impact voices with 30–50 ms retrigger cooldown) and a global physical voice cap.",
      "Rank voice-stealing candidates by `(priorityTier, calculatedAudibilityAtListener)` so a boss cue never gets stolen by 20 distant rain splashes, and fade evicted voices over 5–10 ms to avoid clicks.",
      "Sidechain-duck Music and Ambience buses by 3–6 dB whenever Dialogue or critical danger telegraphs play, and place a soft limiter on the master bus to prevent digital clipping.",
    ],
    antiPatterns: [
      "Spawning 120 identical collision SFX simultaneously when a pile of crates collapses, causing deafening phase-stacked clipping and voice exhaustion.",
      "Acquiring a mutex shared with the gameplay thread or calling `malloc` inside the OS audio callback, causing audible pops and dropouts.",
      "Stopping stolen audio voices abruptly at a non-zero sample amplitude instead of applying a 5 ms micro-fade-out, producing harsh clicking artifacts.",
      "Mixing dialogue, UI alerts, footsteps, and explosions at flat equal loudness with no bus hierarchy or sidechain ducking.",
    ],
    triggerPhrases: ["audio voice stealing", "audio buffer underrun", "3d audio spatialization", "audio clipping mud", "lock free audio thread", "audio bus ducking", "too many sound channels"],
    companionTerms: ["event-queues-command-input-buffering", "object-pooling-arena-allocators"],
    relatedTerms: ["game-feel-juice-coyote-hitstop", "frame-time-profiling-cpu-gpu-budgets", "spatial-partitioning-bvh-grids", "fixed-timestep-frame-interpolation"],
    promptRule: "Keep the audio render callback strictly lock-free and allocation-free, cap per-cue and global physical voices via priority-audibility voice stealing with micro-fades, and use sidechain bus ducking.",
    promptAvoid: "blocking or allocating on the audio thread, spawning uncapped identical impact sounds, or cutting stolen voices without a fade.",
    demoConfig: {
      archetype: "tree-hierarchy-split",
      caption: "Compare an uncapped 180-voice combat burst that clips and drops dialogue against a 64-voice budgeted mix with priority voice stealing.",
      modes: [
        {
          id: "unbudgeted-clip",
          label: "Uncapped Voices (180 Active)",
          root: {
            label: "Active Audio Voices",
            value: "180 voices",
            children: [
              { label: "Dialogue & VO", value: "4 voices", badge: "buried" },
              { label: "Player SFX", value: "18 voices" },
              { label: "Unthrottled Combat & Debris", value: "146 voices", badge: "DSP overload" },
              { label: "Music & Ambience", value: "12 voices" },
            ],
          },
          reconciliationNote: "180 simultaneous streams exceed DSP headroom, triggering audio callback underruns and drowning out dialogue.",
        },
        {
          id: "budgeted-stealing",
          label: "64-Voice Cap + Priority Stealing",
          root: {
            label: "Active Physical Voices",
            value: "64 voices",
            children: [
              { label: "Dialogue & VO (Priority 1)", value: "4 voices", badge: "protected" },
              { label: "Player SFX (Priority 2)", value: "16 voices", badge: "per-cue cap" },
              { label: "Nearest Combat (Voice-Stolen)", value: "32 voices", badge: "114 virtualized" },
              { label: "Music & Ambience (Ducked)", value: "12 voices", badge: "-4 dB duck" },
            ],
          },
          reconciliationNote: "Hard 64-voice physical budget virtualizes 114 quiet distant impacts with 5 ms fades while protecting Dialogue and Player cues.",
        },
      ],
    },
  },
  {
    slug: "frame-time-profiling-cpu-gpu-budgets",
    term: "Frame-time profiling (CPU vs. GPU bound & 16.67 ms budgets)",
    aka: ["frame time profiling", "CPU vs GPU bound", "16.67 ms frame budget", "p99 frame time"],
    domain: "game-dev-graphics",
    short: "Budget in milliseconds per frame (not FPS), isolate CPU vs. GPU vs. sync stalls, and optimize the true bottleneck.",
    definition: "Frames per second (FPS) is a nonlinear inverse metric that distorts optimization impact: going from 30 to 60 FPS saves 16.67 ms per frame, whereas jumping from 120 to 240 FPS saves only 4.17 ms. Real-time performance engineers budget strictly in milliseconds—16.67 ms for 60 FPS, 8.33 ms for 120 FPS—and inspect CPU flamegraphs alongside GPU hardware timestamp queries (using Tracy, RenderDoc, PIX, or Nsight) to establish whether a frame is CPU-main-thread bound, CPU-render-submission bound, GPU-vertex/fragment/bandwidth bound, or idle on a pipeline synchronization bubble. Optimizing a fragment shader when the frame is CPU draw-call bound yields exactly 0.0 ms improvement.",
    voiceLineage: {
      primaryVoice: "Casey Muratori · Performance Engineering",
      voiceId: "carmack-nystrom-gamedev",
      traditionNote: "A measurement-first performance discipline that refuses guesswork, works in linear milliseconds and p99 frame times, and profiles both CPU and GPU timelines before touching a line of code.",
    },
    typicalValues: [
      "Frame time budgets: 33.33 ms (30 FPS), 16.67 ms (60 FPS), 8.33 ms (120 FPS), 6.94 ms (144 FPS)",
      "Critical-path diagnosis check: halving render resolution speeds up fragment-bound frames, leaves CPU-bound frames unchanged",
      "Release quality gate: track p50, p95, and p99 frame times across fixed camera flythrough benchmarks",
    ],
    implementationNotes: [
      "Run the 50%-resolution diagnostic test first: if halving internal resolution drops frame time noticeably, you are GPU pixel/bandwidth bound; if frame time barely moves, look at CPU simulation, draw calls, or GPU vertex/sync stalls.",
      "Instrument scoped CPU zones and GPU timestamp queries (`glQueryCounter` / `vkCmdWriteTimestamp`) per render pass so every subsystem owns a written millisecond budget.",
      "Always profile release builds with optimizations enabled and debug validation layers disabled; debug-build profiles misidentify hot spots completely.",
      "Track p99 and worst-frame hitch spikes alongside median frame time so 1-second PSO compiles or GC pauses never hide behind a smooth 60 FPS average.",
    ],
    antiPatterns: [
      "Spending two weeks optimizing PBR fragment shader ALU math when the frame timeline shows the GPU sitting 60% idle waiting on CPU draw submission.",
      "Measuring optimization wins in FPS instead of milliseconds per frame, making additive subsystem budgeting impossible.",
      "Profiling in an unoptimized debug build or with GPU API validation layers enabled and acting on those distorted numbers.",
      "Reporting only mean FPS over a 30-second run while ignoring 80 ms p99 traversal hitches.",
    ],
    triggerPhrases: ["frame time profiling", "cpu vs gpu bound", "16.67 ms budget", "p99 frame time", "renderdoc tracy profiler", "fps vs milliseconds", "gpu idle bubble"],
    companionTerms: ["frame-pacing-vsync-vrr-latency", "graphics-pipeline-shaders-compute"],
    relatedTerms: ["ecs-data-oriented-design", "object-pooling-arena-allocators", "draw-call-batching-gpu-instancing", "continuous-profiling-flamegraphs"],
    promptRule: "Budget every subsystem in linear milliseconds (16.67 ms at 60 FPS / 8.33 ms at 120 FPS), verify CPU vs. GPU vs. sync bottlenecks via release-build timelines and GPU timestamps, and gate on p99 frame time.",
    promptAvoid: "guessing bottlenecks without CPU/GPU timeline captures, budgeting in nonlinear FPS, or profiling unoptimized debug builds.",
    demoConfig: {
      archetype: "eval-rubric-grader",
      caption: "Grade real-world game performance diagnoses against measurement-first CPU vs. GPU frame-time profiling standards.",
      strictModeToggleLabel: "Enforce release-build ms & p99 profiling rigor",
      cases: [
        {
          id: "wrong-bottleneck-shader",
          prompt: "Scene runs at 22 ms/frame. Halving resolution still runs at 21.8 ms; Tracy shows 20.9 ms on the main render thread submitting 4,800 draw calls.",
          outputExcerpt: "Recommendation: simplify PBR specular math in the fragment shader and switch Bloom to quarter resolution to hit 60 FPS.",
          rubricChecks: [
            { criterion: "Targets the verified critical-path bottleneck (CPU draw submission)", humanPass: false, judgePass: false, failureMode: "Optimizes GPU fragment shaders while frame is 95% CPU draw-call bound" },
            { criterion: "Respects 50%-resolution diagnostic evidence", humanPass: false, judgePass: false, failureMode: "Ignores flat frame time under resolution halving" },
          ],
        },
        {
          id: "ms-budget-p99-gate",
          prompt: "Automated nightly flythrough benchmark before shipping a patch targeting 60 FPS.",
          outputExcerpt: "Release build with validation off reports CPU 8.1 ms, GPU 13.4 ms (within 16.67 ms budget), but fails CI because p99 frame time spiked to 44.2 ms on a missed PSO cache entry.",
          rubricChecks: [
            { criterion: "Budgets in linear milliseconds on release builds", humanPass: true, judgePass: true },
            { criterion: "Gates on p99 frame-time spikes rather than hiding behind mean FPS", humanPass: true, judgePass: true },
          ],
        },
        {
          id: "gpu-bound-pass-fix",
          prompt: "GPU timestamp queries show 19.2 ms GPU time vs 6.4 ms CPU time; halving resolution cuts GPU time to 10.1 ms, with 7.8 ms spent in full-res bloom and transparent overdraw.",
          outputExcerpt: "Move bloom to a half-res Dual-Kawase pyramid and trim overlapping smoke particle quad area, then re-verify GPU pass timestamps.",
          rubricChecks: [
            { criterion: "Confirms GPU pixel/bandwidth bound before changing shaders", humanPass: true, judgePass: true },
            { criterion: "Proposes targeted fix tied to measured pass timestamps", humanPass: true, judgePass: true },
          ],
        },
      ],
    },
  },
  {
    slug: "shadow-mapping-cascaded-shadow-maps",
    term: "Shadow mapping & cascaded shadow maps",
    aka: ["shadow acne", "peter panning shadows", "CSM", "shadow depth bias", "directional light shadows"],
    domain: "game-dev-graphics",
    short: "Compare light-space depths, with just enough bias and view-range cascades to keep shadows clean.",
    definition: "Shadow mapping renders depth from the light into a texture, then treats a point as shadowed if it lies farther from the light than the stored depth. Each texel stores one depth for a patch of surface, so too little bias causes striped self-shadowing (acne) and too much bias detaches shadows from their casters (peter-panning). Cascaded shadow maps split the camera's view range into slices and give each slice its own map, so texels are small near the camera and larger far away. Shrink the texels first, then raise slope-scaled and normal bias only until the acne disappears.",
    voiceLineage: {
      primaryVoice: "John Carmack · Real-Time Shadows",
      voiceId: "carmack-nystrom-gamedev",
      traditionNote: "Real-time graphics engineering treats shadow artifacts as sampling errors to be measured and budgeted, trading map resolution and bias against frame time."
    },
    typicalValues: [
      "Texel size in the world = width covered by the map / map resolution. 320 m across 2048 texels is about 15.6 cm per texel; 20 m is about 1 cm.",
      "2 to 4 cascades is a common range for a directional light. Each cascade adds another depth pass over its casters.",
      "Split i of m = λ × n × (f/n)^(i/m) + (1 - λ) × (n + (i/m) × (f - n)). With n = 1, f = 100, m = 4 and λ = 0.5, the splits are about 14.46, 30.25 and 53.44.",
      "three.js light shadows default to a 512 × 512 map with `bias` 0 and `normalBias` 0, so expect to tune them."
    ],
    implementationNotes: [
      "Choose a maximum shadow distance, then split the view range with a blend of logarithmic and uniform spacing.",
      "Fit the light's orthographic projection to each slice. Extend it toward the light so off-screen casters still cast shadows.",
      "Start with zero bias. Add a small constant for depth precision, then slope-scaled bias, then a normal offset scaled to the cascade's texel size.",
      "Keep each cascade's size constant and snap its light-space position to whole texels, so edges do not shimmer when the camera moves.",
      "Tint each cascade in a debug view, blend across the boundaries, and test with a low light angle and thin objects touching the ground."
    ],
    antiPatterns: [
      "Raising the constant bias until all acne is gone, so shadows detach from feet and light leaks under thin walls.",
      "Stretching one map over a whole outdoor view, so shadows near the camera look blocky.",
      "Using the same world-space bias for every cascade, so near shadows detach or far surfaces show acne.",
      "Refitting cascades every frame without snapping to texels, so shadow edges crawl as the camera moves.",
      "Widening the soft shadow filter without checking bias again, so acne returns because samples reach farther across the surface."
    ],
    triggerPhrases: [
      "striped lines on surfaces with shadows on",
      "shadow is detached from the object",
      "shadows look blocky up close",
      "shadow edges shimmer when the camera moves",
      "how to set shadow bias and normal bias",
      "directional light shadows for a large outdoor scene",
      "visible line where shadow quality changes"
    ],
    companionTerms: [
      "forward-deferred-clustered-shading",
      "lod-frustum-occlusion-culling",
      "frame-time-profiling-cpu-gpu-budgets"
    ],
    relatedTerms: [
      "graphics-pipeline-shaders-compute",
      "draw-call-batching-gpu-instancing",
      "post-processing-budgets-tonemapping-aa",
      "webgl-webgpu-browser-context-loss"
    ],
    promptRule: "Fit cascades to slices of the view range and snap them to texels. Tune slope and normal bias per cascade, raising each only until acne disappears.",
    promptAvoid: "one shadow map for a large outdoor view, or a big constant bias that hides acne but detaches shadows.",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "Cells show depth bias applied / needed in cm, where needed is half a texel × tan(surface angle) on 2048-texel maps with one hard sample. One map covers 320 m; the cascades cover 20, 80 and 320 m.",
      rowLabels: ["Faces the light (0°)", "Tilted 45° from the light", "Tilted 60° from the light"],
      colLabels: ["Near (0 to 10 m)", "Mid (10 to 40 m)", "Far (40 to 160 m)"],
      colorScale: "status",
      modes: [
        {
          id: "single-no-bias",
          label: "One map, no bias",
          cells: [
            [
              {
                value: 0,
                display: "0 / 0 cm",
                detail: "No slope error here, but there is no margin for depth rounding, so speckles can still appear.",
                state: "warn"
              },
              {
                value: 0,
                display: "0 / 0 cm",
                detail: "No slope error here, but there is no margin for depth rounding, so speckles can still appear.",
                state: "warn"
              },
              {
                value: 0,
                display: "0 / 0 cm",
                detail: "No slope error here, but there is no margin for depth rounding, so speckles can still appear.",
                state: "warn"
              }
            ],
            [
              {
                value: 0,
                display: "0 / 7.81 cm",
                detail: "Texels are 15.6 cm wide. Bias is 7.81 cm short, so the surface shadows itself in stripes.",
                state: "warn"
              },
              {
                value: 0,
                display: "0 / 7.81 cm",
                detail: "Same map and same texel size as the near range. Bias is 7.81 cm short, so acne appears.",
                state: "warn"
              },
              {
                value: 0,
                display: "0 / 7.81 cm",
                detail: "Same map and same texel size as the near range. Bias is 7.81 cm short, so acne appears.",
                state: "warn"
              }
            ],
            [
              {
                value: 0,
                display: "0 / 13.53 cm",
                detail: "A steeper tilt needs more bias. It is 13.53 cm short, so acne appears.",
                state: "warn"
              },
              {
                value: 0,
                display: "0 / 13.53 cm",
                detail: "A steeper tilt needs more bias. It is 13.53 cm short, so acne appears.",
                state: "warn"
              },
              {
                value: 0,
                display: "0 / 13.53 cm",
                detail: "A steeper tilt needs more bias. It is 13.53 cm short, so acne appears.",
                state: "warn"
              }
            ]
          ],
          summaryReadout: {
            label: "Tilted cells with too little bias",
            value: "6 of 6"
          }
        },
        {
          id: "single-large-bias",
          label: "One map, 15 cm constant bias",
          cells: [
            [
              {
                value: 15,
                display: "15 / 0 cm",
                detail: "No acne, but 15 cm of bias near the camera visibly detaches shadows from small objects.",
                state: "warn"
              },
              {
                value: 15,
                display: "15 / 0 cm",
                detail: "No acne, but the surface gets 15 cm of bias it does not need. Contact shadows are lost.",
                state: "warn"
              },
              {
                value: 15,
                display: "15 / 0 cm",
                detail: "No acne. The 15 cm offset is harder to see at this distance.",
                state: "active"
              }
            ],
            [
              {
                value: 15,
                display: "15 / 7.81 cm",
                detail: "No acne, but the bias is almost twice what is needed and the gap is visible up close.",
                state: "warn"
              },
              {
                value: 15,
                display: "15 / 7.81 cm",
                detail: "No acne, but the bias is almost twice what is needed and shadows shift from their casters.",
                state: "warn"
              },
              {
                value: 15,
                display: "15 / 7.81 cm",
                detail: "No acne. The offset is harder to see at this distance.",
                state: "active"
              }
            ],
            [
              {
                value: 15,
                display: "15 / 13.53 cm",
                detail: "The bias just covers the need. Texels are still 15.6 cm wide, so the shadow is offset and blocky up close.",
                state: "warn"
              },
              {
                value: 15,
                display: "15 / 13.53 cm",
                detail: "The bias just covers the need, but the large texels still force a large offset.",
                state: "warn"
              },
              {
                value: 15,
                display: "15 / 13.53 cm",
                detail: "The bias just covers the need, and the offset is harder to see at this distance.",
                state: "active"
              }
            ]
          ],
          summaryReadout: {
            label: "Bias at every distance",
            value: "15 cm"
          }
        },
        {
          id: "cascades-slope-bias",
          label: "3 cascades, 0.2 cm constant + slope bias",
          cells: [
            [
              {
                value: 0.2,
                display: "0.20 / 0 cm",
                detail: "Only the 0.2 cm constant applies. It gives a margin for depth rounding.",
                state: "active"
              },
              {
                value: 0.2,
                display: "0.20 / 0 cm",
                detail: "Only the 0.2 cm constant applies. It gives a margin for depth rounding.",
                state: "active"
              },
              {
                value: 0.2,
                display: "0.20 / 0 cm",
                detail: "Only the 0.2 cm constant applies. It gives a margin for depth rounding.",
                state: "active"
              }
            ],
            [
              {
                value: 0.69,
                display: "0.69 / 0.49 cm",
                detail: "This cascade covers 20 m, so texels are about 0.98 cm. A small bias is enough and shadows stay attached.",
                state: "active"
              },
              {
                value: 2.15,
                display: "2.15 / 1.95 cm",
                detail: "This cascade covers 80 m, so texels are about 3.9 cm. The bias grows with the texel size.",
                state: "active"
              },
              {
                value: 8.01,
                display: "8.01 / 7.81 cm",
                detail: "This cascade covers 320 m, so texels are about 15.6 cm. The larger bias is used only far from the camera.",
                state: "active"
              }
            ],
            [
              {
                value: 1.05,
                display: "1.05 / 0.85 cm",
                detail: "The slope term rises with the tilt, but small texels keep the total near 1 cm.",
                state: "active"
              },
              {
                value: 3.58,
                display: "3.58 / 3.38 cm",
                detail: "The slope term rises with the tilt and with this cascade's 3.9 cm texels.",
                state: "active"
              },
              {
                value: 13.73,
                display: "13.73 / 13.53 cm",
                detail: "The bias is still large here, but it applies only beyond 40 m, where it is harder to see.",
                state: "active"
              }
            ]
          ],
          summaryReadout: {
            label: "Near bias at 45°",
            value: "0.69 cm, down from 15 cm"
          }
        }
      ]
    }
  },
  {
    slug: "delta-time",
    term: "Delta time",
    aka: ["deltaTime", "frame delta", "dt", "elapsed frame time", "frame rate independent movement"],
    domain: "game-dev-graphics",
    short: "Delta time is the time since the last frame, used to keep movement speeds steady as frame rates change.",
    definition: "Delta time is the elapsed time between consecutive updates of a game. Moving a fixed distance each frame makes a character faster on a machine that draws more frames. Multiply velocity by elapsed seconds once to get the distance to move, unless the movement function already does that calculation.",
    voiceLineage: {
      primaryVoice: "John Carmack · Delta time",
      voiceId: "carmack-nystrom-gamedev",
      traditionNote: "Real-time game programming expresses motion in physical units so that rendering speed does not dictate how fast the world moves."
    },
    typicalValues: [
      "At a steady 30 frames per second, each frame lasts 1/30 of a second.",
      "At a steady 60 frames per second, each frame lasts 1/60 of a second.",
      "A sprite moving at 120 pixels per second travels 4 pixels per frame at 30 FPS and 2 at 60 FPS."
    ],
    implementationNotes: [
      "Store velocity in world units or pixels per second.",
      "Read the elapsed time for the update you are running. Godot supplies seconds through the delta argument of _process().",
      "For direct position updates, add velocity multiplied by delta to the current position.",
      "For Godot CharacterBody2D.move_and_slide(), call it in _physics_process(), set velocity in pixels per second and let the engine handle elapsed time.",
      "Run the same constant-speed movement for one second at different frame rates and compare the distances."
    ],
    antiPatterns: [
      "Adding a fixed distance every frame makes movement faster at higher frame rates.",
      "Multiplying velocity by delta before passing it to a function that already applies delta makes movement too slow and dependent on the update rate.",
      "Using milliseconds as seconds makes each calculated displacement 1,000 times too large.",
      "Hardcoding a frame duration in a variable-rate update makes motion slow down when frames take longer."
    ],
    triggerPhrases: [
      "player moves faster at higher fps",
      "game slows down when fps drops",
      "how to use delta time",
      "movement too slow after multiplying by delta",
      "should I multiply velocity by delta",
      "make movement frame rate independent"
    ],
    companionTerms: ["fixed-timestep-frame-interpolation", "frame-pacing-vsync-vrr-latency"],
    relatedTerms: [
      "deterministic-simulation-float-drift",
      "frame-time-profiling-cpu-gpu-budgets",
      "timing-spacing-frame-rate-cadence",
      "broad-narrow-phase-collision-swept"
    ],
    promptRule: "Express velocity in units per second and apply elapsed seconds exactly once when converting velocity to displacement. Check equal travel over equal time at different frame rates.",
    promptAvoid: "fixed movement per frame, mixed time units, or applying delta twice",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "A sprite should travel 120 pixels in one second. Compare a fixed step, double scaling and a single multiplication by elapsed seconds at two steady frame rates.",
      rowLabels: ["30 FPS", "60 FPS"],
      colLabels: ["Pixels per frame", "Pixels in one second"],
      colorScale: "status",
      modes: [
        {
          id: "fixed-distance",
          label: "Move 2 pixels per frame",
          cells: [
            [
              {
                value: 2,
                display: "2",
                detail: "Every frame adds the same 2 pixels.",
                state: "warn"
              },
              {
                value: 60,
                display: "60",
                detail: "30 frames × 2 pixels = 60 pixels.",
                state: "warn"
              }
            ],
            [
              {
                value: 2,
                display: "2",
                detail: "The fixed step happens to match the intended speed here.",
                state: "active"
              },
              {
                value: 120,
                display: "120",
                detail: "60 frames × 2 pixels = 120 pixels.",
                state: "active"
              }
            ]
          ],
          summaryReadout: {
            label: "Distance at 30 vs 60 FPS",
            value: "60 vs 120 pixels"
          }
        },
        {
          id: "double-delta",
          label: "Apply delta twice",
          cells: [
            [
              {
                value: 0.13333333333333333,
                display: "2/15",
                detail: "120 × 1/30 × 1/30 = 2/15 pixels per frame.",
                state: "warn"
              },
              {
                value: 4,
                display: "4",
                detail: "30 frames × 2/15 pixels = 4 pixels.",
                state: "warn"
              }
            ],
            [
              {
                value: 0.03333333333333333,
                display: "1/30",
                detail: "120 × 1/60 × 1/60 = 1/30 pixel per frame.",
                state: "warn"
              },
              {
                value: 2,
                display: "2",
                detail: "60 frames × 1/30 pixel = 2 pixels.",
                state: "warn"
              }
            ]
          ],
          summaryReadout: {
            label: "Distance at 30 vs 60 FPS",
            value: "4 vs 2 pixels"
          }
        },
        {
          id: "single-delta",
          label: "Multiply speed by delta once",
          cells: [
            [
              {
                value: 4,
                display: "4",
                detail: "120 × 1/30 = 4 pixels per frame.",
                state: "active"
              },
              {
                value: 120,
                display: "120",
                detail: "30 frames × 4 pixels = 120 pixels.",
                state: "active"
              }
            ],
            [
              {
                value: 2,
                display: "2",
                detail: "120 × 1/60 = 2 pixels per frame.",
                state: "active"
              },
              {
                value: 120,
                display: "120",
                detail: "60 frames × 2 pixels = 120 pixels.",
                state: "active"
              }
            ]
          ],
          summaryReadout: {
            label: "Distance at 30 vs 60 FPS",
            value: "120 vs 120 pixels"
          }
        }
      ]
    }
  },
  {
    slug: "pathfinding",
    term: "Pathfinding",
    aka: ["path finding", "A* search", "A-star pathfinding", "NPC navigation", "route planning"],
    domain: "game-dev-graphics",
    short: "Pathfinding finds a route that a game character can follow from its starting point to a destination.",
    definition: "Pathfinding searches the places a character can move through to find a route to a goal. A route with the fewest steps can take longer if it crosses slow terrain. Use a grid for movement between tiles or a navigation mesh for movement across open surfaces, and assign costs that reflect what the character should minimize.",
    voiceLineage: {
      primaryVoice: "John Carmack · Pathfinding",
      voiceId: "carmack-nystrom-gamedev",
      traditionNote: "Game navigation turns the rules of movement into a searchable map whose connections describe where an actor can actually go."
    },
    typicalValues: [
      "Use a four-neighbor grid when characters can move only north, south, east and west.",
      "For four-way A* search, estimate remaining cost with Manhattan distance times the minimum cost of a step.",
      "Use a zero heuristic to get Dijkstra's search when no useful lower bound is available and movement costs are nonnegative.",
      "Request a new route when the current one becomes blocked or the destination moves far enough to matter."
    ],
    implementationNotes: [
      "Represent reachable tiles or connected walkable surfaces and remove passages the character cannot fit through.",
      "Choose a cost unit such as travel time and assign a nonnegative cost to each allowed move.",
      "Run A* using the cost already paid plus an estimate of the remaining cost. Keep the estimate at or below the cheapest possible remaining cost when an optimal route matters.",
      "Follow the returned waypoints and handle an unreachable goal explicitly.",
      "Reuse a valid path and test when a moving target or a newly blocked passage should trigger another search."
    ],
    antiPatterns: [
      "Counting every tile equally sends characters through slow terrain when a quicker detour exists.",
      "Giving an impassable wall a large finite cost lets the search choose it when other routes cost more.",
      "Using an estimate that can exceed the true remaining cost can make A* return a more expensive route.",
      "Requesting a fresh path every frame can make a Godot navigation agent alternate between nearby waypoints and jitter."
    ],
    triggerPhrases: [
      "enemy walks straight into walls",
      "how to make NPC find a path",
      "A star grid or navmesh",
      "AI takes the shortest but slowest route",
      "how often should NPC recalculate path",
      "navigation agent keeps changing direction"
    ],
    companionTerms: ["behavior-trees-utility-ai-navmesh", "shortest-path-reachability-impact-graph"],
    relatedTerms: [
      "spatial-partitioning-bvh-grids",
      "broad-narrow-phase-collision-swept",
      "raycasting",
      "procedural-generation-noise-wfc-rng"
    ],
    promptRule: "Model legal moves and their travel costs. Use an A* heuristic that cannot overestimate remaining cost, handle unreachable goals, and replan when the route or destination changes materially.",
    promptAvoid: "treating blocked cells as costly shortcuts, ignoring terrain costs, or requesting a new path every frame",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "Move from Start to Goal without diagonals. Entering mud takes 5 seconds and entering any other tile takes 1 second. The starting tile costs nothing.",
      rowLabels: ["North", "South"],
      colLabels: ["West", "Center", "East"],
      colorScale: "status",
      modes: [
        {
          id: "fewest-steps",
          label: "Minimize step count",
          cells: [
            [
              {
                value: 0,
                display: "Start",
                detail: "The character starts here at 0 seconds.",
                state: "active"
              },
              {
                value: 5,
                display: "Mud +5",
                detail: "Step 1 enters mud and takes 5 seconds.",
                state: "warn"
              },
              {
                value: 1,
                display: "Goal +1",
                detail: "Step 2 reaches the goal after 6 seconds.",
                state: "active"
              }
            ],
            [
              {
                value: 1,
                display: "Grass",
                detail: "The detour starts here but requires more steps.",
                state: "pruned"
              },
              {
                value: 1,
                display: "Grass",
                detail: "Entering this tile would take 1 second.",
                state: "pruned"
              },
              {
                value: 1,
                display: "Grass",
                detail: "This tile connects the detour to the goal.",
                state: "pruned"
              }
            ]
          ],
          summaryReadout: {
            label: "Chosen route",
            value: "2 steps, 6 seconds"
          }
        },
        {
          id: "lowest-time",
          label: "Minimize travel time",
          cells: [
            [
              {
                value: 0,
                display: "Start",
                detail: "The search starts with no travel cost.",
                state: "active"
              },
              {
                value: 5,
                display: "Mud",
                detail: "Entering this tile alone takes longer than the entire detour.",
                state: "pruned"
              },
              {
                value: 1,
                display: "Goal +1",
                detail: "Step 4 moves north into the goal at 4 seconds.",
                state: "active"
              }
            ],
            [
              {
                value: 1,
                display: "1 down +1",
                detail: "Step 1 moves south onto grass at 1 second.",
                state: "active"
              },
              {
                value: 1,
                display: "2 to +1",
                detail: "Step 2 moves east at 2 seconds.",
                state: "active"
              },
              {
                value: 1,
                display: "3 to +1",
                detail: "Step 3 moves east at 3 seconds.",
                state: "active"
              }
            ]
          ],
          summaryReadout: {
            label: "Chosen route",
            value: "4 steps, 4 seconds"
          }
        }
      ]
    }
  },
  {
    slug: "raycasting",
    term: "Raycasting",
    aka: ["raycast", "ray casting", "line trace", "ray intersection test", "physics ray query"],
    domain: "game-dev-graphics",
    short: "Raycasting tests a straight line through a game scene to find what it hits.",
    definition: "Raycasting sends an imaginary line from a starting point in a chosen direction and tests which objects it intersects. Games use it to aim shots, pick objects under a cursor and check whether a character can see a target. Choose the range and collision filters carefully or the ray may hit the character casting it, pass through a wall or reach beyond the intended target.",
    voiceLineage: {
      primaryVoice: "John Carmack · Raycasting",
      voiceId: "carmack-nystrom-gamedev",
      traditionNote: "Real-time collision programming reduces questions about aim and visibility to geometric tests with explicit starting points and boundaries."
    },
    typicalValues: [
      "For a sight check, cast from the observer's eye position to the point being tested on the target.",
      "For a fixed reach, calculate the endpoint as origin plus a unit direction vector multiplied by the maximum distance.",
      "For a first-hit interaction, include both eligible targets and objects that should block the interaction.",
      "Exclude the casting character's own collision objects when they should never count as hits."
    ],
    implementationNotes: [
      "Choose an origin that matches the action, such as a camera for cursor picking or a muzzle for a shot.",
      "Calculate the endpoint in the coordinate space expected by the query. Godot's direct physics ray queries use global coordinates.",
      "Set the collision mask to include the relevant target and obstacle layers.",
      "Add the caster's collision objects to the query's exclusion list.",
      "Check for a hit before reading its details. For line of sight, verify that the closest eligible hit is the intended target."
    ],
    antiPatterns: [
      "Filtering for targets alone lets a sight check see enemies through walls.",
      "Including the caster's own collider can make the ray stop before it reaches the intended object.",
      "Casting farther than the interaction's reach lets players select distant objects.",
      "Mixing local and global coordinates can send the ray toward the wrong point when the caster moves."
    ],
    triggerPhrases: [
      "raycast hits my own player",
      "enemy can see through walls",
      "how to detect what the camera is pointing at",
      "click to select a 3D object",
      "raycast ignores collision layer",
      "interaction works from too far away"
    ],
    companionTerms: ["spatial-partitioning-bvh-grids", "broad-narrow-phase-collision-swept"],
    relatedTerms: [
      "behavior-trees-utility-ai-navmesh",
      "lag-compensation-hitbox-rewind",
      "pathfinding",
      "lod-frustum-occlusion-culling"
    ],
    promptRule: "Specify the ray origin, direction, maximum range and collision mask. Exclude the caster, include blocking surfaces and check the closest eligible hit before accepting a target.",
    promptAvoid: "target-only sight checks, self-hits, mixed coordinate spaces or rays longer than the interaction range",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "A guard casts a 6 m sight ray toward a player. The ray crosses the guard's shield at 0.5 m, a wall at 3 m and the player at 6 m. Change the filters to see which object wins.",
      rowLabels: ["Own shield · 0.5 m", "Wall · 3 m", "Player · 6 m"],
      colLabels: ["Filter", "First-hit result"],
      colorScale: "status",
      modes: [
        {
          id: "targets-only",
          label: "Include players only",
          cells: [
            [
              {
                value: 0,
                display: "Ignored",
                detail: "The shield is outside the player layer.",
                state: "pruned"
              },
              {
                value: 0,
                display: "Skipped",
                detail: "The shield cannot win this query.",
                state: "pruned"
              }
            ],
            [
              {
                value: 0,
                display: "Ignored",
                detail: "The mask leaves out the wall layer.",
                state: "warn"
              },
              {
                value: 0,
                display: "Skipped",
                detail: "The wall cannot block this query.",
                state: "warn"
              }
            ],
            [
              {
                value: 1,
                display: "Included",
                detail: "The player is the only eligible object.",
                state: "active"
              },
              {
                value: 6,
                display: "Hit at 6 m",
                detail: "The guard incorrectly sees the player through the wall.",
                state: "warn"
              }
            ]
          ],
          summaryReadout: {
            label: "Sight check",
            value: "Player visible through wall"
          }
        },
        {
          id: "all-colliders",
          label: "Include everything",
          cells: [
            [
              {
                value: 1,
                display: "Included",
                detail: "The guard's own shield is eligible.",
                state: "warn"
              },
              {
                value: 0.5,
                display: "Hit at 0.5 m",
                detail: "The shield is the nearest eligible object.",
                state: "warn"
              }
            ],
            [
              {
                value: 1,
                display: "Included",
                detail: "The wall is now in the mask.",
                state: "active"
              },
              {
                value: 0,
                display: "Behind hit",
                detail: "The shield is closer than the wall.",
                state: "pruned"
              }
            ],
            [
              {
                value: 1,
                display: "Included",
                detail: "The player is within range.",
                state: "active"
              },
              {
                value: 0,
                display: "Behind hit",
                detail: "The shield stops the query before the player.",
                state: "pruned"
              }
            ]
          ],
          summaryReadout: {
            label: "Sight check",
            value: "Blocked by own shield"
          }
        },
        {
          id: "exclude-self",
          label: "Include walls and players, exclude self",
          cells: [
            [
              {
                value: 0,
                display: "Excluded",
                detail: "The guard's shield is on the exclusion list.",
                state: "pruned"
              },
              {
                value: 0,
                display: "Skipped",
                detail: "The shield cannot interfere with the sight check.",
                state: "pruned"
              }
            ],
            [
              {
                value: 1,
                display: "Included",
                detail: "Walls are eligible sight blockers.",
                state: "active"
              },
              {
                value: 3,
                display: "Hit at 3 m",
                detail: "The wall is the closest eligible intersection.",
                state: "active"
              }
            ],
            [
              {
                value: 1,
                display: "Included",
                detail: "The player remains eligible and within range.",
                state: "active"
              },
              {
                value: 0,
                display: "Behind hit",
                detail: "The wall blocks the player from view.",
                state: "pruned"
              }
            ]
          ],
          summaryReadout: {
            label: "Sight check",
            value: "Blocked by wall at 3 m"
          }
        }
      ]
    }
  }
];
