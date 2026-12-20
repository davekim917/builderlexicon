import type { LexiconTerm } from '../types';

/** Frontend, UI & Web Performance terms. Order must match this domain's rows in src/data/catalog.ts (tests/data.test.ts). */
export const FRONTEND_UI_ENGINEERING_TERMS: LexiconTerm[] = [
  {
    slug: "hydration-selective-hydration",
    term: "Hydration & Selective Hydration",
    aka: ["hydration", "selective hydration", "progressive hydration", "hydration mismatch", "partial hydration"],
    domain: "frontend-ui-engineering",
    short: "Attaching client JS to server-rendered HTML; selective hydration makes the parts users touch interactive first.",
    definition: "Hydration is the client-side pass where a framework re-runs components against server-rendered HTML, attaches event handlers and adopts the existing DOM instead of rebuilding it. Until a region hydrates it looks finished but ignores input, so a large monolithic bundle creates a window where taps silently do nothing. Selective hydration splits the page at Suspense boundaries, streams HTML and code per boundary, and hydrates whichever boundary the user interacts with first. The server and client renders must produce identical markup, or the framework discards and re-renders the mismatched subtree.",
    voiceLineage: {
      primaryVoice: "Dan Abramov · React Rendering",
      voiceId: "abramov-comeau",
      traditionNote: "Draws on the mental model of UI as a pure function of state, where the server and client must compute the same tree so the client can adopt markup rather than repaint it."
    },
    typicalValues: [
      "One Suspense boundary per independently useful region (nav, primary content, below-the-fold widgets).",
      "Zero hydration-mismatch warnings, checked in CI or end-to-end tests.",
      "Time, randomness and locale formatting rendered after mount or passed down from the server, never computed twice."
    ],
    implementationNotes: [
      "Wrap slow or heavy regions in Suspense so their HTML streams and hydrates independently of the shell.",
      "Keep render output deterministic between server and client; move time, randomness and window reads into effects.",
      "Lazy-load below-the-fold or rarely used widgets so they never block the boundary the user needs first.",
      "Test taps on a throttled CPU profile before hydration completes to find dead controls."
    ],
    antiPatterns: [
      "Reading window, localStorage or the current time during render, causing mismatches and subtree re-renders.",
      "Suppressing hydration warnings globally instead of fixing the nondeterministic render.",
      "Shipping the whole page as one client bundle so nothing is interactive until everything is.",
      "Gating all content behind a top-level mounted flag, which throws away the value of the server HTML."
    ],
    triggerPhrases: [
      "hydration error",
      "text content does not match server-rendered html",
      "page looks loaded but clicks do nothing",
      "ssr page is slow to become interactive",
      "hydration mismatch warning",
      "button doesn't work until the page finishes loading"
    ],
    companionTerms: ["react-server-components-boundary", "code-splitting-tree-shaking"],
    relatedTerms: ["react-server-components-boundary", "progressive-enhancement-html-first", "core-web-vitals-lcp-inp-cls", "reconciliation-virtual-dom"],
    promptRule: "Split SSR pages at Suspense boundaries, stream them, and keep server and client renders deterministic.",
    promptAvoid: "reading window, time or randomness during render, and one monolithic hydration bundle.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "A product page with three interactive islands. One monolithic bundle leaves Add to cart dead until 4.8 s; Suspense boundaries let the tapped island hydrate first.",
      nodes: [
        { id: "html", label: "streamed HTML", layer: "Server", defaultLatencyMs: 350 },
        { id: "js", label: "client JS", layer: "Network", defaultLatencyMs: 1800 },
        { id: "nav", label: "header nav", layer: "Hydration" },
        { id: "cart", label: "add-to-cart button", layer: "Hydration" },
        { id: "reviews", label: "reviews widget", layer: "Hydration" }
      ],
      edges: [
        { from: "html", to: "js" },
        { from: "js", to: "nav" },
        { from: "js", to: "cart" },
        { from: "js", to: "reviews" }
      ],
      scenarios: [
        {
          id: "monolithic",
          label: "One bundle, full-page hydration",
          nodeStates: { html: "healthy", js: "degraded", nav: "degraded", cart: "failed", reviews: "degraded" },
          summaryMetric: { label: "Add to cart interactive at", value: "4.8 s (tap at 2.0 s ignored)" },
          explanation: "The button is painted at 0.4 s but has no handler until the whole tree hydrates, so the early tap lands on inert HTML."
        },
        {
          id: "selective",
          label: "Suspense boundaries, selective hydration",
          nodeStates: { html: "healthy", js: "healthy", nav: "healthy", cart: "replaying", reviews: "skipped" },
          summaryMetric: { label: "Add to cart interactive at", value: "1.1 s" },
          explanation: "The user taps the cart boundary first, so it hydrates ahead of its siblings and the captured click is replayed; reviews wait until the main thread is idle."
        },
        {
          id: "mismatch",
          label: "Server/client render mismatch",
          nodeStates: { html: "healthy", js: "healthy", nav: "failed", cart: "healthy", reviews: "healthy" },
          summaryMetric: { label: "Subtree re-rendered", value: "header nav (greeting text differed)" },
          explanation: "The header printed a greeting based on server time; the client computed a different string, so the framework discarded that HTML and rendered the subtree again."
        }
      ]
    }
  },
  {
    slug: "core-web-vitals-lcp-inp-cls",
    term: "Core Web Vitals: LCP, INP & CLS",
    aka: ["core web vitals", "CWV", "largest contentful paint", "interaction to next paint", "cumulative layout shift"],
    domain: "frontend-ui-engineering",
    short: "Field metrics for loading, responsiveness and visual stability, judged at the 75th percentile of real visits.",
    definition: "Core Web Vitals are the user-centric metrics Google uses to summarize page experience: Largest Contentful Paint for loading, Interaction to Next Paint for responsiveness, and Cumulative Layout Shift for visual stability. A page passes when the 75th percentile of real-user visits meets every good threshold (LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1), assessed separately for mobile and desktop. Lab tools such as Lighthouse simulate one cold load and substitute Total Blocking Time for INP, so a green lab score routinely coexists with failing field data.",
    voiceLineage: {
      primaryVoice: "Addy Osmani · Core Web Vitals",
      voiceId: "addy-osmani",
      traditionNote: "Rooted in the performance tradition that treats speed as a budget measured on real users and real devices, not as a score earned on a developer's fast machine."
    },
    typicalValues: [
      "Good: LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1; poor: LCP > 4 s, INP > 500 ms, CLS > 0.25.",
      "Assessed at p75 of real visits over a rolling 28-day window, mobile and desktop separately.",
      "INP replaced First Input Delay as the responsiveness vital in March 2024."
    ],
    implementationNotes: [
      "Collect field data with a RUM library (for example the web-vitals package) tagged by route, device class and connection.",
      "For LCP, make the hero image or text discoverable in the initial HTML, preload it and mark it fetchpriority=high.",
      "For INP, break up long tasks, yield to the main thread in input handlers and defer non-urgent work until after the next paint.",
      "For CLS, reserve space with width/height or aspect-ratio on media, ads and late-loading embeds."
    ],
    antiPatterns: [
      "Declaring victory on a Lighthouse score while p75 mobile INP in the field fails.",
      "Lazy-loading the LCP hero image, which delays the largest paint.",
      "Averaging metrics instead of reading the 75th percentile per device class.",
      "Injecting banners or consent bars above existing content after load, shifting the whole page."
    ],
    triggerPhrases: [
      "page feels slow",
      "lighthouse is green but search console says poor",
      "improve core web vitals",
      "layout jumps while loading",
      "clicks feel laggy",
      "lcp is too high"
    ],
    companionTerms: ["layout-thrashing-reflow", "code-splitting-tree-shaking", "speculative-prefetching-preloading"],
    relatedTerms: ["hydration-selective-hydration", "virtualized-list-windowing", "progressive-enhancement-html-first", "latency-conversion-elasticity"],
    promptRule: "Judge performance on field p75 LCP, INP and CLS per device class, and fix the specific vital that fails.",
    promptAvoid: "optimizing a lab Lighthouse score as if it were user experience.",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "Same four pages, two lenses. Lighthouse on a desktop passes everything; p75 mobile field data fails three pages, each on a different vital.",
      rowLabels: ["Home", "Product page", "Search results", "Checkout"],
      colLabels: ["LCP", "INP", "CLS"],
      colorScale: "status",
      modes: [
        {
          id: "lab",
          label: "Lab: Lighthouse, desktop",
          cells: [
            [
              { value: 1.1, display: "1.1 s", detail: "Cold load on a fast simulated desktop." },
              { value: 40, display: "TBT 40 ms", detail: "A page-load run cannot observe real interactions; Total Blocking Time is only a proxy." },
              { value: 0.02, display: "0.02", detail: "Stable during the load window." }
            ],
            [
              { value: 1.4, display: "1.4 s", detail: "Hero image cached by the test machine's fast network." },
              { value: 90, display: "TBT 90 ms", detail: "Proxy only; no clicks happen in the lab run." },
              { value: 0.03, display: "0.03", detail: "Reviews widget loads after the lab run stops measuring." }
            ],
            [
              { value: 1.3, display: "1.3 s", detail: "Fast desktop CPU." },
              { value: 120, display: "TBT 120 ms", detail: "Filter clicks are never exercised." },
              { value: 0.01, display: "0.01", detail: "Stable." }
            ],
            [
              { value: 1.0, display: "1.0 s", detail: "Small page." },
              { value: 60, display: "TBT 60 ms", detail: "Typing in the address form is never exercised." },
              { value: 0, display: "0.00", detail: "Stable." }
            ]
          ],
          summaryReadout: { label: "Pages passing all vitals (lab)", value: "4 of 4" }
        },
        {
          id: "field",
          label: "Field: p75 mobile users",
          cells: [
            [
              { value: 2.1, display: "2.1 s", detail: "Good." },
              { value: 140, display: "140 ms", detail: "Good." },
              { value: 0.05, display: "0.05", detail: "Good." }
            ],
            [
              { value: 3.9, display: "3.9 s", detail: "Hero image is lazy-loaded and discovered late on slow phones.", state: "warn" },
              { value: 180, display: "180 ms", detail: "Good." },
              { value: 0.18, display: "0.18", detail: "Reviews widget pushes content down after load.", state: "warn" }
            ],
            [
              { value: 2.3, display: "2.3 s", detail: "Good." },
              { value: 420, display: "420 ms", detail: "Each filter click re-renders 2,000 result rows on the main thread.", state: "warn" },
              { value: 0.04, display: "0.04", detail: "Good." }
            ],
            [
              { value: 1.8, display: "1.8 s", detail: "Good." },
              { value: 260, display: "260 ms", detail: "Address autocomplete runs synchronously on every keystroke.", state: "warn" },
              { value: 0.02, display: "0.02", detail: "Good." }
            ]
          ],
          summaryReadout: { label: "Pages passing all vitals (field p75)", value: "1 of 4" }
        }
      ]
    }
  },
  {
    slug: "optimistic-ui-updates",
    term: "Optimistic UI Updates",
    aka: ["optimistic update", "optimistic mutation", "useOptimistic", "latency compensation"],
    domain: "frontend-ui-engineering",
    short: "Show a mutation's expected result immediately, then confirm or roll back when the server responds.",
    definition: "An optimistic update applies the expected result of a user action to the UI before the server confirms it, so likes, reorders and edits feel instant regardless of network latency. It requires a snapshot of the prior state, a rollback path that restores it and explains the failure, and reconciliation with the authoritative server response once it arrives. It suits actions that almost always succeed and are cheap to undo; payments, irreversible deletes and actions the server often rejects are poor fits.",
    voiceLineage: {
      primaryVoice: "Emil Kowalski · Perceived Performance",
      voiceId: "kowalski-freiberg",
      traditionNote: "Follows the design-engineering view that perceived speed is part of the interface, so feedback should land within a frame of intent without hiding failure from the user."
    },
    typicalValues: [
      "Visual feedback within about 100 ms of input; slower responses read as lag.",
      "Reserve for actions with a very high server success rate (roughly 99%+) that are cheap to reverse.",
      "Send an idempotency key with the mutation so automatic retries cannot apply it twice."
    ],
    implementationNotes: [
      "Snapshot the affected cache entries, apply the optimistic value, and keep the snapshot until the mutation settles.",
      "On error, restore the snapshot and show an inline, recoverable message next to the control.",
      "On success, replace optimistic data with the server response or invalidate the query to refetch.",
      "Cancel in-flight refetches for the same key before the optimistic write so a stale response cannot overwrite it."
    ],
    antiPatterns: [
      "Applying the optimistic change with no rollback, leaving the UI out of sync after a failed request.",
      "Using optimistic updates for payments or other irreversible, frequently rejected actions.",
      "Letting a background refetch clobber the optimistic value with pre-mutation data.",
      "Retrying the mutation without an idempotency key, double-applying it on the server."
    ],
    triggerPhrases: [
      "make the like button feel instant",
      "ui waits for the server",
      "update the ui before the api responds",
      "rollback on error",
      "spinner on every click",
      "useoptimistic"
    ],
    companionTerms: ["client-cache-stale-while-revalidate", "ui-state-machines"],
    relatedTerms: ["client-cache-stale-while-revalidate", "ui-state-machines", "core-web-vitals-lcp-inp-cls", "streaming-sse-perceived-latency"],
    promptRule: "Apply optimistic updates with a state snapshot, rollback plus inline error on failure, and server reconciliation.",
    promptAvoid: "optimistic writes without rollback, or for irreversible actions.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "A Like button over a 600 ms network. Optimism buys a next-frame response, but only a snapshot and rollback keep the UI honest when the server rejects.",
      nodes: [
        { id: "tap", label: "tap Like", layer: "Input" },
        { id: "cache", label: "optimistic cache write", layer: "Client" },
        { id: "api", label: "POST /likes", layer: "Network", defaultLatencyMs: 600 },
        { id: "settle", label: "reconcile or roll back", layer: "Client" },
        { id: "ui", label: "rendered like count", layer: "Client" }
      ],
      edges: [
        { from: "tap", to: "cache" },
        { from: "cache", to: "ui" },
        { from: "tap", to: "api" },
        { from: "api", to: "settle" },
        { from: "settle", to: "ui" }
      ],
      scenarios: [
        {
          id: "pessimistic",
          label: "Wait for the server",
          nodeStates: { tap: "healthy", cache: "skipped", api: "healthy", settle: "healthy", ui: "degraded" },
          summaryMetric: { label: "Time to visible feedback", value: "600 ms (spinner)" },
          explanation: "Nothing changes until the server responds, so every tap feels like 600 ms of lag."
        },
        {
          id: "optimistic-ok",
          label: "Optimistic, server succeeds",
          nodeStates: { tap: "healthy", cache: "healthy", api: "healthy", settle: "healthy", ui: "healthy" },
          summaryMetric: { label: "Time to visible feedback", value: "16 ms (next frame)" },
          explanation: "The count increments in the next frame; the server response confirms it and replaces the optimistic value."
        },
        {
          id: "no-rollback",
          label: "Optimistic, 409 with no rollback",
          nodeStates: { tap: "healthy", cache: "healthy", api: "failed", settle: "skipped", ui: "failed" },
          summaryMetric: { label: "UI vs server", value: "UI shows 43, server has 42" },
          explanation: "The request failed but nothing restored the snapshot, so the UI is wrong until the next full reload."
        },
        {
          id: "rollback",
          label: "Optimistic, error with rollback",
          nodeStates: { tap: "healthy", cache: "healthy", api: "failed", settle: "replaying", ui: "healthy" },
          summaryMetric: { label: "UI vs server", value: "42 = 42, inline error shown" },
          explanation: "The snapshot is restored and an inline message explains the failure, so the user can retry."
        }
      ]
    }
  },
  {
    slug: "reconciliation-virtual-dom",
    term: "Reconciliation & Virtual DOM",
    aka: ["reconciliation", "virtual DOM", "VDOM diffing", "key prop", "React keys"],
    domain: "frontend-ui-engineering",
    short: "How a UI library diffs the new element tree against the old one to decide which DOM nodes and state to keep.",
    definition: "Reconciliation is the algorithm a declarative UI library uses to compare the element tree from the latest render with the previous one and apply the minimal DOM changes. React assumes elements of the same type at the same position are the same component, so it preserves their DOM and local state, while a different type tears the subtree down. In lists, the key prop is the identity: stable keys let items move with their state, whereas array-index keys bind state to positions, so inserting or sorting attaches inputs, focus and animations to the wrong rows.",
    voiceLineage: {
      primaryVoice: "Dan Abramov · React Rendering",
      voiceId: "abramov-comeau",
      traditionNote: "Comes from the declarative-UI tradition in which the developer describes what the screen should be and the library owns how to get there, making component identity the contract that matters."
    },
    typicalValues: [
      "Keys from a stable domain id (row.id), unique among siblings only.",
      "Changing a component's type or key at the same position remounts it and resets its state.",
      "Diffing stays roughly linear in tree size because of these identity heuristics, not a general tree-edit search."
    ],
    implementationNotes: [
      "Key list items by a persistent id from the data, never by array index for lists that reorder, filter or insert.",
      "Change a key deliberately to reset a component's state (for example key={userId} on a profile form).",
      "Define components at module scope; a component declared inside render is a new type each time and remounts.",
      "Profile actual re-renders before reaching for memoization."
    ],
    antiPatterns: [
      "key={index} on a sortable or insertable list, so typed input stays on the wrong row after an insert.",
      "key={Math.random()} to silence the warning, remounting every item on every render.",
      "Declaring a component inside another component's body, losing its state on each parent render.",
      "Conditionally swapping the wrapper element type around stateful children."
    ],
    triggerPhrases: [
      "input value jumps to the wrong row",
      "each child in a list should have a unique key",
      "state resets unexpectedly",
      "list item keeps old state after sorting",
      "component remounts every render",
      "how does the virtual dom diff"
    ],
    companionTerms: ["virtualized-list-windowing", "ui-state-machines"],
    relatedTerms: ["hydration-selective-hydration", "virtualized-list-windowing", "layout-thrashing-reflow", "interruptible-gesture-transitions"],
    promptRule: "Key list items by stable data ids and keep component types stable across renders.",
    promptAvoid: "index or random keys, and components defined inside render.",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "A draft note is typed into Pay rent, then Call mom is inserted at the top. With index keys the draft jumps to Buy milk; with id keys every row keeps its own state.",
      rowLabels: ["Call mom (new)", "Buy milk", "Pay rent"],
      colLabels: ["DOM + state taken from", "Draft input shows", "Correct"],
      colorScale: "status",
      modes: [
        {
          id: "index-keys",
          label: "key={index}",
          cells: [
            [
              { value: 0, display: "old row 0", detail: "Index 0 now names a different item, so the old Buy milk node and state are reused." },
              { value: 0, display: "(empty)", detail: "Buy milk had no draft, so this looks fine by luck." },
              { value: 1, display: "by luck", detail: "Correct only because the reused state happened to be empty." }
            ],
            [
              { value: 1, display: "old row 1", detail: "Index 1 used to be Pay rent; its node and state are reused.", state: "warn" },
              { value: 1, display: "by Friday", detail: "The draft typed for Pay rent now sits on Buy milk.", state: "warn" },
              { value: 0, display: "✗", detail: "State is attached to the wrong item.", state: "warn" }
            ],
            [
              { value: 2, display: "new mount", detail: "Index 2 had no previous row, so a fresh component mounts.", state: "warn" },
              { value: 0, display: "(empty)", detail: "The draft for Pay rent is lost.", state: "warn" },
              { value: 0, display: "✗", detail: "The user's typing disappeared from its row.", state: "warn" }
            ]
          ],
          summaryReadout: { label: "Rows with misplaced state", value: "2 of 3" }
        },
        {
          id: "id-keys",
          label: "key={todo.id}",
          cells: [
            [
              { value: 0, display: "new mount", detail: "A new id gets a new component." },
              { value: 0, display: "(empty)", detail: "Fresh state for a fresh item." },
              { value: 1, display: "✓", detail: "Correct." }
            ],
            [
              { value: 1, display: "same node (id 1)", detail: "The keyed node moves down one slot with its state." },
              { value: 0, display: "(empty)", detail: "Buy milk keeps its own empty draft." },
              { value: 1, display: "✓", detail: "Correct." }
            ],
            [
              { value: 2, display: "same node (id 2)", detail: "The keyed node moves down one slot with its state." },
              { value: 1, display: "by Friday", detail: "The draft stays with Pay rent." },
              { value: 1, display: "✓", detail: "Correct." }
            ]
          ],
          summaryReadout: { label: "Rows with misplaced state", value: "0 of 3" }
        }
      ]
    }
  },
  {
    slug: "stacking-context-css-containment",
    term: "Stacking Context & CSS Containment",
    aka: ["stacking context", "z-index", "isolation: isolate", "CSS containment", "contain property"],
    domain: "frontend-ui-engineering",
    short: "z-index only competes inside its stacking context; transforms, opacity and contain create new ones that trap layers.",
    definition: "A stacking context is a self-contained layer group: z-index values only order elements against siblings inside the same context, and the whole group is painted as one unit within its parent. Properties such as transform, opacity below 1, filter, will-change, position: fixed or sticky, isolation: isolate and contain: paint all create new contexts, so a modal with z-index 9999 can still render beneath a header with z-index 2. CSS containment goes further, telling the browser that a subtree's layout, paint or size cannot affect the rest of the page so rendering work stays local.",
    voiceLineage: {
      primaryVoice: "Josh Comeau · CSS Layout",
      voiceId: "abramov-comeau",
      traditionNote: "Reflects the teaching approach that CSS bugs dissolve once you hold an accurate model of the rendering algorithm, rather than escalating property values until something works."
    },
    typicalValues: [
      "A small named z-index scale (base, dropdown, sticky, overlay, toast) instead of ad hoc 9999 values.",
      "isolation: isolate on component roots to create a context with no visual side effects.",
      "Modals, toasts and popovers portaled to the top level or placed in the native dialog/popover top layer."
    ],
    implementationNotes: [
      "When a z-index seems ignored, walk up the ancestors to the nearest one that creates a stacking context.",
      "Render overlays through a portal or the browser top layer (dialog, popover) so no ancestor can trap them.",
      "Define z-index tokens per layer in one place and ban raw numbers in component styles.",
      "Apply contain: content or content-visibility: auto to independent widgets to keep layout and paint work local."
    ],
    antiPatterns: [
      "Escalating z-index to 9999 or higher instead of finding the stacking context that traps the element.",
      "Adding transform or will-change for an animation and unknowingly trapping a descendant dropdown.",
      "Rendering a modal inside a card with overflow: hidden and a transform, then fighting clipping.",
      "Applying contain: paint to a container whose tooltips must overflow it."
    ],
    triggerPhrases: [
      "z-index not working",
      "modal appears behind the header",
      "dropdown hidden behind another element",
      "z-index 9999 doesn't help",
      "tooltip clipped by parent",
      "element shows on top of my modal"
    ],
    companionTerms: ["design-tokens-semantic-theming", "layout-thrashing-reflow"],
    relatedTerms: ["layout-thrashing-reflow", "virtualized-list-windowing", "design-tokens-semantic-theming", "aria-landmarks-keyboard-roving"],
    promptRule: "Debug z-index by finding the trapping stacking context, and render overlays in a portal or the top layer.",
    promptAvoid: "escalating z-index values to 9999.",
    demoConfig: {
      archetype: "tree-hierarchy-split",
      caption: "A modal with z-index 9999 still sits under a z-index 2 header, because a transform on its card created a stacking context. Portaling it or using the top layer frees it.",
      modes: [
        {
          id: "trapped",
          label: "Modal inside a transformed card",
          root: {
            label: "root stacking context",
            value: "html element",
            children: [
              { label: "site header", value: "position: sticky; z-index: 2" },
              {
                label: "product card",
                value: "transform: translateY(0)",
                badge: "new stacking context: caps everything inside",
                children: [
                  { label: "card body", value: "z-index: auto" },
                  { label: "quick-view modal", value: "position: fixed; z-index: 9999" }
                ]
              }
            ]
          },
          reconciliationNote: "The modal's 9999 only competes inside the card's context, and the card group paints at level 0, under the header's 2."
        },
        {
          id: "portal",
          label: "Modal portaled to the top level",
          root: {
            label: "root stacking context",
            value: "html element",
            children: [
              { label: "site header", value: "position: sticky; z-index: 2" },
              { label: "product card", value: "transform: translateY(0)", badge: "ok: no overlay inside" },
              { label: "quick-view modal", value: "portal to body; z-index: 100 (overlay token)", badge: "ok: above header" }
            ]
          },
          reconciliationNote: "Moved out of the transformed ancestor, the modal competes at the root, where a modest overlay token beats the header."
        },
        {
          id: "top-layer",
          label: "Native dialog in the top layer",
          root: {
            label: "root stacking context",
            value: "html element",
            children: [
              { label: "site header", value: "position: sticky; z-index: 2" },
              { label: "product card", value: "transform: translateY(0)", badge: "ok: dialog markup can stay here" },
              { label: "dialog opened with showModal()", value: "browser top layer", badge: "ok: above every z-index" }
            ]
          },
          reconciliationNote: "showModal() promotes the dialog to the top layer, which paints above all stacking contexts without any z-index."
        }
      ]
    }
  },
  {
    slug: "layout-thrashing-reflow",
    term: "Layout Thrashing & Forced Reflow",
    aka: ["layout thrashing", "forced synchronous layout", "forced reflow", "read/write interleaving"],
    domain: "frontend-ui-engineering",
    short: "Interleaving DOM reads and writes forces the browser to recompute layout repeatedly inside one frame.",
    definition: "Browsers batch style and layout work until the next frame, but reading a geometry property such as offsetHeight or getBoundingClientRect after a DOM write forces layout to run synchronously so the value is current. Doing this in a loop, read after write after read, recomputes layout once per iteration and can blow the 16.7 ms frame budget on its own. The fix is to batch all reads before all writes, schedule writes in requestAnimationFrame, and animate compositor-only properties (transform, opacity) that skip layout entirely.",
    voiceLineage: {
      primaryVoice: "Addy Osmani · Rendering Performance",
      voiceId: "addy-osmani",
      traditionNote: "Part of the rendering-performance practice that reasons about the pixel pipeline stage by stage, so each change is judged by which stages it forces the browser to rerun."
    },
    typicalValues: [
      "Frame budget of 16.7 ms at 60 Hz (8.3 ms at 120 Hz), with only part of it available to your code.",
      "Forced layouts per frame in interaction and animation paths: 0, at most 1.",
      "Animate transform and opacity; avoid animating top, left, width or height."
    ],
    implementationNotes: [
      "Read all needed geometry first, then perform all writes; never alternate inside a loop.",
      "Schedule DOM writes with requestAnimationFrame and use ResizeObserver or IntersectionObserver instead of polling measurements.",
      "Use the browser performance panel's forced reflow warnings to find the offending call sites.",
      "Replace positional animations with transform: translate() so they run on the compositor."
    ],
    antiPatterns: [
      "Setting element.style.height and then reading offsetHeight on the next line inside a forEach.",
      "Animating left/top or width/height from JavaScript on every frame.",
      "Reading scrollTop in a scroll handler and writing styles synchronously in the same handler.",
      "Measuring every list item on mount to size a long list."
    ],
    triggerPhrases: [
      "animation is janky",
      "scrolling is choppy",
      "forced reflow while executing javascript",
      "getboundingclientrect is slow",
      "dropped frames",
      "recalculate style and layout taking too long"
    ],
    companionTerms: ["core-web-vitals-lcp-inp-cls", "virtualized-list-windowing"],
    relatedTerms: ["virtualized-list-windowing", "spring-physics-easing-curves", "stacking-context-css-containment", "core-web-vitals-lcp-inp-cls"],
    promptRule: "Batch DOM reads before writes, schedule writes in requestAnimationFrame, and animate only transform and opacity.",
    promptAvoid: "interleaved read/write loops and animating layout properties.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "The pixel pipeline for one frame. Interleaving reads and writes forces 200 layouts; batching drops it to one; animating transform skips layout and paint entirely.",
      nodes: [
        { id: "js", label: "JavaScript", layer: "Main thread" },
        { id: "style", label: "Recalculate style", layer: "Main thread" },
        { id: "layout", label: "Layout", layer: "Main thread" },
        { id: "paint", label: "Paint", layer: "Main thread" },
        { id: "composite", label: "Composite", layer: "Compositor" }
      ],
      edges: [
        { from: "js", to: "style" },
        { from: "style", to: "layout" },
        { from: "layout", to: "paint" },
        { from: "paint", to: "composite" }
      ],
      scenarios: [
        {
          id: "interleaved",
          label: "Read/write interleaved x200",
          nodeStates: { js: "degraded", style: "replaying", layout: "failed", paint: "healthy", composite: "healthy" },
          summaryMetric: { label: "Frame time", value: "48 ms (200 forced layouts)" },
          explanation: "Each iteration writes a height and then reads offsetHeight, so layout reruns 200 times before the frame can paint."
        },
        {
          id: "batched",
          label: "All reads, then all writes",
          nodeStates: { js: "healthy", style: "healthy", layout: "healthy", paint: "healthy", composite: "healthy" },
          summaryMetric: { label: "Frame time", value: "9 ms (1 layout)" },
          explanation: "Every measurement reads one valid layout; the writes then invalidate it once and the browser lays out once per frame."
        },
        {
          id: "transform",
          label: "Animate transform instead of top",
          nodeStates: { js: "healthy", style: "healthy", layout: "skipped", paint: "skipped", composite: "healthy" },
          summaryMetric: { label: "Frame time", value: "3 ms (compositor only)" },
          explanation: "Changing transform skips layout and paint; the compositor moves an existing layer."
        }
      ]
    }
  },
  {
    slug: "spring-physics-easing-curves",
    term: "Spring Physics & Easing Curves",
    aka: ["easing curve", "cubic-bezier", "spring animation", "ease-out", "damping ratio"],
    domain: "frontend-ui-engineering",
    short: "Easing shapes how motion accelerates; springs derive it from stiffness and damping and can inherit velocity.",
    definition: "An easing curve maps elapsed time to progress, and its shape decides how motion feels: ease-out starts fast and settles, which reads as responsive, while ease-in starts slow and makes interfaces feel sluggish. Spring animations replace a fixed duration with physical parameters (stiffness, damping, mass), so motion settles naturally and can inherit the velocity of a gesture. Most product UI motion should finish in roughly 150–300 ms, with ease-out for elements entering or responding to input and a critically damped or lightly bouncy spring for direct manipulation.",
    voiceLineage: {
      primaryVoice: "Emil Kowalski · Motion Design",
      voiceId: "kowalski-freiberg",
      traditionNote: "Grounded in the design-engineering conviction that motion exists to explain change and confirm intent, so timing and curve choices are functional decisions rather than decoration."
    },
    typicalValues: [
      "UI transitions of 150–300 ms; larger surfaces such as sheets and modals up to about 400–500 ms.",
      "Enter and hover: ease-out, for example cubic-bezier(0.23, 1, 0.32, 1); avoid ease-in for UI responses.",
      "Spring damping ratio near 1 (critically damped) for UI, around 0.7–0.85 for a subtle bounce on gestures."
    ],
    implementationNotes: [
      "Pick the curve by intent: ease-out for entering and responding, ease-in-out for on-screen movement, linear only for progress or loops.",
      "Define motion tokens (durations and curves) once and reuse them instead of per-component magic numbers.",
      "Drive anything a gesture controls with a spring so release velocity carries into the settle.",
      "Review animations at reduced playback speed to catch overshoot and abrupt endings."
    ],
    antiPatterns: [
      "Using ease-in on menus and modals, delaying the visible response to a click.",
      "600–1000 ms transitions on frequent interactions, making the product feel slow.",
      "Bouncy default springs on every element, adding overshoot to things that should feel precise.",
      "Animating an action users repeat constantly, such as a keyboard-opened command menu."
    ],
    triggerPhrases: [
      "animation feels sluggish",
      "make the transition feel smoother",
      "which easing should i use",
      "spring vs cubic bezier",
      "animation feels robotic",
      "ui motion feels off"
    ],
    companionTerms: ["interruptible-gesture-transitions", "reduced-motion-accessible-focus"],
    relatedTerms: ["interruptible-gesture-transitions", "reduced-motion-accessible-focus", "layout-thrashing-reflow", "design-tokens-semantic-theming"],
    promptRule: "Use ease-out or springs for UI motion, keep durations around 150–300 ms, and match the curve to intent.",
    promptAvoid: "ease-in on UI responses and long default animations.",
    demoConfig: {
      archetype: "curve-slider-sim",
      caption: "A symmetric ease-in-out progress curve. Move the midpoint and steepness to see when motion looks finished: a 450 ms ease drags, while a sub-200 ms curve reads as an instant response.",
      xLabel: "Time (ms)",
      yLabel: "Progress (%)",
      xRange: [0, 600],
      yRange: [0, 100],
      formulaId: "sigmoid-response",
      sliders: [
        { id: "midpoint", label: "Midpoint", min: 50, max: 400, step: 10, defaultValue: 150, unit: "ms" },
        { id: "steepness", label: "Steepness", min: 0.01, max: 0.1, step: 0.005, defaultValue: 0.04 }
      ],
      presets: [
        { label: "Snappy menu", values: { midpoint: 90, steepness: 0.06 } },
        { label: "Default UI", values: { midpoint: 150, steepness: 0.04 } },
        { label: "Sluggish ease", values: { midpoint: 300, steepness: 0.015 } }
      ],
      readouts: [
        { id: "x90", label: "Time to 90% (looks done)", unit: "ms" },
        { id: "slopeAtMid", label: "Peak speed", unit: "%/ms" }
      ]
    }
  },
  {
    slug: "reduced-motion-accessible-focus",
    term: "Reduced Motion & Accessible Focus",
    aka: ["prefers-reduced-motion", "focus-visible", "focus ring", "vestibular accessibility"],
    domain: "frontend-ui-engineering",
    short: "Honor the reduced-motion preference and keep a visible, high-contrast focus indicator on every interactive element.",
    definition: "Reduced motion means honoring the operating-system preference exposed as prefers-reduced-motion by replacing large movement, parallax, zooms and auto-playing motion with fades or instant changes, because such motion can trigger dizziness and nausea in people with vestibular disorders. Accessible focus means every keyboard-reachable control shows a clearly visible indicator, styled with :focus-visible so it appears for keyboard users without flashing on mouse clicks. Both are routinely broken by polish passes that strip outlines or add motion everywhere, and both map to WCAG success criteria that audits check.",
    voiceLineage: {
      primaryVoice: "Emil Kowalski · Accessible Motion",
      voiceId: "kowalski-freiberg",
      traditionNote: "Extends the design-engineering craft ethic to accessibility, treating reduced motion and visible focus as part of what makes an interaction finished rather than as compliance afterthoughts."
    },
    typicalValues: [
      "Focus indicator contrast of at least 3:1 against adjacent colors, typically a 2px outline with a 2px offset.",
      "Under prefers-reduced-motion: reduce, swap translate and scale for opacity fades or no transition.",
      "WCAG 2.2 AA requires visible focus (2.4.7) that sticky content does not fully hide (2.4.11)."
    ],
    implementationNotes: [
      "Wrap motion in a reduced-motion media query or hook and provide a non-moving alternative, not just a shorter one.",
      "Style focus with :focus-visible and never remove outlines without an equally visible replacement.",
      "Move focus into opened dialogs and return it to the trigger on close.",
      "Keep sticky headers and banners from covering the focused element (scroll-padding-top helps)."
    ],
    antiPatterns: [
      "A global *:focus { outline: none } added for aesthetics.",
      "Parallax, autoplaying carousels or large page transitions with no reduced-motion branch.",
      "Treating reduced motion as disable-all-animation, removing helpful opacity feedback too.",
      "Brand-colored focus rings that fail 3:1 contrast on the background."
    ],
    triggerPhrases: [
      "remove the focus outline",
      "blue outline on buttons looks ugly",
      "accessibility for animations",
      "animation causes motion sickness",
      "keyboard users can't see where they are",
      "respect reduced motion"
    ],
    companionTerms: ["aria-landmarks-keyboard-roving", "spring-physics-easing-curves"],
    relatedTerms: ["aria-landmarks-keyboard-roving", "spring-physics-easing-curves", "interruptible-gesture-transitions", "design-tokens-semantic-theming"],
    promptRule: "Give every movement a prefers-reduced-motion alternative and every control a :focus-visible indicator at 3:1 contrast.",
    promptAvoid: "removing focus outlines, or motion with no reduced-motion branch.",
    demoConfig: {
      archetype: "schema-contract-validator",
      caption: "A small accessibility contract for a component library. Stripping outlines or adding unbranched parallax breaks it; swapping a slide for a fade under reduced motion passes.",
      baselineSchema: [
        { field: ":focus-visible outline", type: "2px solid, 2px offset", required: true, constraint: "≥ 3:1 contrast vs adjacent colors" },
        { field: "prefers-reduced-motion: reduce", type: "media query branch", required: true, constraint: "no translate, scale or parallax" },
        { field: "dialog focus", type: "move in + restore", required: true, constraint: "focus returns to the trigger on close" },
        { field: "focused element visibility", type: "scroll-padding-top", required: false, constraint: "not hidden by sticky header" }
      ],
      mutations: [
        {
          id: "outline-none",
          label: "Polish pass: *:focus { outline: none }",
          diffSummary: "- outline: 2px solid var(--color-focus-ring)\n+ outline: none",
          severity: "breaking",
          failingChecks: ["focus indicator present", "WCAG 2.4.7 Focus Visible"],
          downstreamImpact: "Keyboard users lose their place on every page, and the library fails AA audits."
        },
        {
          id: "parallax",
          label: "Add a parallax hero with no media query",
          diffSummary: "+ transform: translateY(calc(var(--scroll) * -0.4))",
          severity: "breaking",
          failingChecks: ["reduced-motion branch exists"],
          downstreamImpact: "Users who asked their OS for less motion still get scroll-linked movement."
        },
        {
          id: "brand-ring",
          label: "Brand-colored focus ring at 1.8:1",
          diffSummary: "- outline-color: #1D4ED8   /* 6.7:1 on white */\n+ outline-color: #F0ABFC   /* 1.8:1 on white */",
          severity: "warning",
          failingChecks: ["focus indicator contrast ≥ 3:1"],
          downstreamImpact: "The ring exists but is hard to see on light surfaces."
        },
        {
          id: "fade-swap",
          label: "Reduced motion: swap slide for fade",
          diffSummary: "@media (prefers-reduced-motion: reduce)\n- transform: translateX(24px)\n+ opacity: 0 to 1 over 150 ms",
          severity: "compatible",
          failingChecks: [],
          downstreamImpact: "Feedback is preserved without spatial movement."
        }
      ]
    }
  },
  {
    slug: "code-splitting-tree-shaking",
    term: "Code Splitting & Tree Shaking",
    aka: ["code splitting", "tree shaking", "dynamic import", "dead code elimination", "bundle splitting"],
    domain: "frontend-ui-engineering",
    short: "Ship only the JavaScript a route needs: split by route or interaction and let the bundler drop unused exports.",
    definition: "Code splitting breaks an application bundle into chunks loaded on demand, usually per route and per heavy interaction, via dynamic import() so the first visit downloads, parses and executes only what that screen needs. Tree shaking is the bundler's removal of exports that nothing imports, which works reliably only with static ES module imports from packages that declare themselves free of side effects. Together they cut JavaScript cost, which on mid-range phones is dominated by parse and execution time rather than download size.",
    voiceLineage: {
      primaryVoice: "Addy Osmani · JavaScript Cost",
      voiceId: "addy-osmani",
      traditionNote: "Draws on the performance argument that JavaScript is the most expensive byte a page ships, because it must be downloaded, parsed, compiled and executed on the user's device."
    },
    typicalValues: [
      "An initial-JS budget per route, often around 100–200 KB compressed for mobile-first pages, enforced in CI.",
      "`sideEffects: false` (or a list of side-effectful files) in package.json so unused modules can be dropped.",
      "Split points at every route plus heavy widgets (editors, charts, maps) loaded on interaction or visibility."
    ],
    implementationNotes: [
      "Lazy-load route components and heavy, below-the-fold or interaction-only widgets with dynamic import().",
      "Import named exports from ESM packages; avoid barrel files and namespace imports that defeat tree shaking.",
      "Run a bundle analyzer in CI and fail builds that exceed the route budget.",
      "Prefetch the next likely chunk on hover or idle so splitting does not add a waterfall on navigation."
    ],
    antiPatterns: [
      "Importing an entire utility or icon library for one function or icon.",
      "Splitting into hundreds of tiny chunks that create request waterfalls.",
      "Lazy-loading above-the-fold content, delaying the main paint.",
      "Depending on CommonJS-only builds so the bundler cannot shake anything."
    ],
    triggerPhrases: [
      "bundle is too big",
      "reduce javascript size",
      "lazy load components",
      "bundle analyzer shows a huge vendor chunk",
      "initial load downloads everything",
      "reduce unused javascript"
    ],
    companionTerms: ["speculative-prefetching-preloading", "core-web-vitals-lcp-inp-cls"],
    relatedTerms: ["speculative-prefetching-preloading", "hydration-selective-hydration", "react-server-components-boundary", "progressive-enhancement-html-first"],
    promptRule: "Split JavaScript per route and heavy interaction with dynamic import, and keep imports tree-shakable under a CI budget.",
    promptAvoid: "whole-library imports and one monolithic bundle.",
    demoConfig: {
      archetype: "tree-hierarchy-split",
      caption: "Initial JavaScript for one product route. A single bundle ships 912 KB; route splitting, lazy widgets and tree-shaken imports cut it to 171 KB.",
      modes: [
        {
          id: "monolith",
          label: "Single bundle, nothing shaken",
          root: {
            label: "Initial JS for /product",
            value: "912 KB",
            children: [
              {
                label: "app code (every route)",
                value: "286 KB",
                badge: "admin and checkout shipped to every visitor",
                children: [
                  { label: "product route", value: "64 KB" },
                  { label: "admin dashboard", value: "148 KB" },
                  { label: "checkout", value: "74 KB" }
                ]
              },
              {
                label: "vendor",
                value: "498 KB",
                children: [
                  { label: "date library (all locales)", value: "232 KB" },
                  { label: "icon set (full)", value: "181 KB" },
                  { label: "framework runtime", value: "85 KB" }
                ]
              },
              { label: "rich-text editor", value: "128 KB", badge: "used only after clicking Edit review" }
            ]
          },
          reconciliationNote: "Every product-page visitor downloads and parses the admin dashboard, every date locale and the editor."
        },
        {
          id: "split",
          label: "Route-split, lazy widgets, tree-shaken",
          root: {
            label: "Initial JS for /product",
            value: "171 KB",
            children: [
              { label: "product route", value: "64 KB", badge: "ok: own route chunk" },
              {
                label: "vendor (shaken)",
                value: "107 KB",
                badge: "ok: used exports only",
                children: [
                  { label: "date library (used functions, one locale)", value: "14 KB" },
                  { label: "icons (8 used)", value: "8 KB" },
                  { label: "framework runtime", value: "85 KB" }
                ]
              },
              { label: "rich-text editor (lazy chunk)", value: "0 KB initial", badge: "ok: loads on Edit click" }
            ]
          },
          reconciliationNote: "Admin and checkout live in their own route chunks, unused vendor exports are dropped, and the editor loads on demand."
        }
      ]
    }
  },
  {
    slug: "speculative-prefetching-preloading",
    term: "Speculative Prefetching & Resource Hints",
    aka: ["prefetch", "preload", "resource hints", "speculation rules", "prerender"],
    domain: "frontend-ui-engineering",
    short: "Fetch what users need next before they ask: preload critical assets, prefetch or prerender likely navigations.",
    definition: "Resource hints let a page tell the browser about future work: preload fetches a resource the current page will definitely need soon, preconnect warms up a connection to a critical origin, and prefetch downloads something a likely next navigation will use. The Speculation Rules API goes further, letting a page declare URLs to prefetch or fully prerender, triggered eagerly or on intent signals such as hover or pointerdown. Every speculation trades bandwidth, server load and battery for latency, so it should scale with how likely the navigation is.",
    voiceLineage: {
      primaryVoice: "Addy Osmani · Loading Strategy",
      voiceId: "addy-osmani",
      traditionNote: "Rooted in the loading-strategy practice of prioritizing what the user needs now, then spending idle time and intent signals to get ahead of what they need next."
    },
    typicalValues: [
      "Preload only the LCP image, critical fonts and late-discovered above-the-fold assets: a handful at most.",
      "Preconnect to no more than a few critical third-party origins.",
      "Speculation rules: hover or pointerdown eagerness for broad link sets; eager prerender only for one dominant next step."
    ],
    implementationNotes: [
      "Preload the LCP resource and critical fonts that the parser would otherwise discover late.",
      "Prefetch or prerender the most probable next navigation from analytics, not every link on the page.",
      "Exclude logout, add-to-cart and other state-changing URLs from speculation rules.",
      "Verify hits in the browser's developer tools and watch server load; prerendered pages run scripts before anyone sees them."
    ],
    antiPatterns: [
      "Preloading dozens of resources, so the hints compete with and delay the critical ones.",
      "Prerendering every link on the page immediately, on mobile data.",
      "Speculating on URLs with side effects, triggering actions the user never took.",
      "Counting prerendered page views as real visits in analytics."
    ],
    triggerPhrases: [
      "make navigation instant",
      "preload vs prefetch",
      "speed up the next page",
      "prefetch links on hover",
      "fonts load late",
      "prerender pages"
    ],
    companionTerms: ["code-splitting-tree-shaking", "core-web-vitals-lcp-inp-cls"],
    relatedTerms: ["code-splitting-tree-shaking", "client-cache-stale-while-revalidate", "core-web-vitals-lcp-inp-cls", "progressive-enhancement-html-first"],
    promptRule: "Preload only critical current-page assets and speculate on next navigations in proportion to their likelihood.",
    promptAvoid: "blanket preloading or prerendering every link.",
    demoConfig: {
      archetype: "architecture-tradeoff-dial",
      caption: "Five speculation strategies scored on speed versus cost. Weight the axes to see why hover-triggered prefetch suits listings and a single prerender suits a dominant next step.",
      axes: ["Navigation speed", "Bandwidth frugality", "Server load headroom", "Side-effect & analytics safety"],
      options: [
        { id: "none", label: "No speculation", scores: [20, 100, 100, 100], bestFor: "Pages with unpredictable next steps, or users on metered data.", avoidWhen: "A dominant next step exists, such as search to first result or cart to checkout." },
        { id: "hover-prefetch", label: "Prefetch on hover or pointerdown", scores: [65, 85, 85, 90], bestFor: "Broad link sets such as listings and navigation menus.", avoidWhen: "Touch-first flows where hover never fires and pointerdown leaves little lead time." },
        { id: "viewport-prefetch", label: "Prefetch links entering the viewport", scores: [70, 50, 55, 85], bestFor: "A few high-intent links on fast connections.", avoidWhen: "Long feeds with hundreds of links, or users with data saver on." },
        { id: "prerender-top", label: "Prerender the one likely next page", scores: [95, 70, 65, 60], bestFor: "A single highly probable navigation such as the top search result.", avoidWhen: "Pages that fire analytics or mutate state on load without prerender awareness." },
        { id: "prerender-all", label: "Prerender every link immediately", scores: [95, 10, 10, 30], bestFor: "Almost never; small internal tools at most.", avoidWhen: "Any public page, mobile data, or links with side effects." }
      ],
      presets: [
        { id: "listing", label: "Product listing grid", recommendedOptionId: "hover-prefetch", rationale: "Many plausible next pages; hover intent narrows it to the one the user is about to open." },
        { id: "search", label: "Search results with a dominant first hit", recommendedOptionId: "prerender-top", rationale: "One navigation is far more likely than the rest, so a full prerender pays for itself." },
        { id: "metered", label: "Mobile users on data saver", recommendedOptionId: "none", rationale: "Bandwidth is the user's cost here; honor Save-Data and skip speculation." }
      ]
    }
  },
  {
    slug: "ui-state-machines",
    term: "Finite State Machines for UI",
    aka: ["finite state machine", "statechart", "impossible states", "discriminated union state", "XState"],
    domain: "frontend-ui-engineering",
    short: "Model UI as explicit states and allowed transitions so impossible combinations like loading-and-error cannot exist.",
    definition: "A finite state machine models a component as a fixed set of named states (idle, loading, success, error) and the events that move between them, with every other event ignored in each state. Compared with independent boolean flags, which permit combinations like isLoading and isError at once, a machine makes impossible states unrepresentable and makes edge cases such as double submits, retries and late responses explicit. Statecharts extend this with nested and parallel states for complex flows, while a discriminated union and a reducer are often enough for a single component.",
    voiceLineage: {
      primaryVoice: "Dan Abramov · UI State",
      voiceId: "abramov-comeau",
      traditionNote: "Follows the tradition of deriving UI from a single source of truth, so the screen is a function of one explicit state value rather than a tangle of flags that can drift apart."
    },
    typicalValues: [
      "n independent booleans allow 2^n combinations; a typical fetch flow needs only 4 states.",
      "One status field (idle | loading | success | error), with data and error carried only by the states that need them.",
      "Reach for a statechart library once states nest or run in parallel (multi-step wizards, upload while editing)."
    ],
    implementationNotes: [
      "List states and events first, then write the transition table; every unlisted event in a state is ignored.",
      "Represent state as a TypeScript discriminated union so the compiler forbids reading data in the error state.",
      "Handle double submits, cancellation and retries as explicit transitions, not as extra flags.",
      "Render from the state value (switch on status) instead of nested boolean conditions."
    ],
    antiPatterns: [
      "Separate isLoading, isError and data flags that disagree after a fast retry.",
      "Accepting events in the wrong state, so a stale response overwrites newer data.",
      "Disabling the submit button as the only guard against duplicate submissions.",
      "Adding a new boolean for every new edge case instead of a new state."
    ],
    triggerPhrases: [
      "isloading and iserror both true",
      "button submits twice",
      "spinner never goes away",
      "stale response overwrites new data",
      "too many boolean flags",
      "model the ui as a state machine"
    ],
    companionTerms: ["optimistic-ui-updates", "client-cache-stale-while-revalidate"],
    relatedTerms: ["optimistic-ui-updates", "reconciliation-virtual-dom", "interruptible-gesture-transitions", "state-machine-bounded-autonomy"],
    promptRule: "Model component state as an explicit status union with a transition table that ignores invalid events.",
    promptAvoid: "independent boolean flags that allow impossible combinations.",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "Rows are the current state, columns the incoming event. Boolean flags let 12 of 16 combinations race or contradict; a state machine defines 6 transitions and ignores the rest.",
      rowLabels: ["idle", "loading", "success", "error"],
      colLabels: ["SUBMIT", "RESOLVE", "REJECT", "RETRY"],
      colorScale: "status",
      modes: [
        {
          id: "flags",
          label: "Boolean flags (isLoading, isError, data)",
          cells: [
            [
              { value: 1, display: "isLoading", detail: "Starts the request as intended." },
              { value: 0, display: "data set (stale)", detail: "A late response from a cancelled request still writes data.", state: "warn" },
              { value: 0, display: "isError", detail: "An error appears though nothing was submitted.", state: "warn" },
              { value: 0, display: "request fired", detail: "Retry with nothing to retry still hits the API.", state: "warn" }
            ],
            [
              { value: 0, display: "2nd request", detail: "Double submit: a second request races the first.", state: "warn" },
              { value: 1, display: "data, !isLoading", detail: "Happy path." },
              { value: 0, display: "isError + isLoading", detail: "isLoading was never cleared, so a spinner and an error render together.", state: "warn" },
              { value: 0, display: "3rd request", detail: "Another parallel request with no cancellation.", state: "warn" }
            ],
            [
              { value: 1, display: "isLoading + data", detail: "Refetch keeps old data visible; acceptable." },
              { value: 0, display: "data overwritten", detail: "A slower earlier response replaces newer data.", state: "warn" },
              { value: 0, display: "isError + data", detail: "Error message and stale data render together.", state: "warn" },
              { value: 0, display: "request fired", detail: "Retry after success refetches for no reason.", state: "warn" }
            ],
            [
              { value: 0, display: "isLoading + isError", detail: "The old error stays visible during the new request.", state: "warn" },
              { value: 0, display: "data + isError", detail: "Success arrives but isError is never reset.", state: "warn" },
              { value: 1, display: "isError", detail: "Shows the error as intended." },
              { value: 0, display: "isLoading + isError", detail: "Retry spinner under a stale error banner.", state: "warn" }
            ]
          ],
          summaryReadout: { label: "Transitions producing racy or impossible states", value: "12 of 16" }
        },
        {
          id: "machine",
          label: "Explicit state machine",
          cells: [
            [
              { value: 1, display: "→ loading", detail: "The only valid way out of idle." },
              { value: 0, display: "ignored", detail: "No transition: late responses cannot write data.", state: "pruned" },
              { value: 0, display: "ignored", detail: "No transition.", state: "pruned" },
              { value: 0, display: "ignored", detail: "Nothing to retry.", state: "pruned" }
            ],
            [
              { value: 0, display: "ignored", detail: "Double submit is impossible: the event has no transition here.", state: "pruned" },
              { value: 1, display: "→ success", detail: "Data enters with the success state." },
              { value: 1, display: "→ error", detail: "Loading ends atomically as the error state begins." },
              { value: 0, display: "ignored", detail: "Already loading.", state: "pruned" }
            ],
            [
              { value: 1, display: "→ loading", detail: "Explicit refetch." },
              { value: 0, display: "ignored", detail: "Late responses cannot overwrite current data.", state: "pruned" },
              { value: 0, display: "ignored", detail: "No transition.", state: "pruned" },
              { value: 0, display: "ignored", detail: "Nothing failed.", state: "pruned" }
            ],
            [
              { value: 1, display: "→ loading", detail: "The error clears as loading begins." },
              { value: 0, display: "ignored", detail: "No request is in flight.", state: "pruned" },
              { value: 0, display: "ignored", detail: "Already in error.", state: "pruned" },
              { value: 1, display: "→ loading", detail: "Retry is an explicit transition." }
            ]
          ],
          summaryReadout: { label: "Transitions producing racy or impossible states", value: "0 of 16 (10 events ignored)" }
        }
      ]
    }
  },
  {
    slug: "design-tokens-semantic-theming",
    term: "Design Tokens & Semantic Theming",
    aka: ["design tokens", "semantic tokens", "theming", "CSS custom properties", "dark mode tokens"],
    domain: "frontend-ui-engineering",
    short: "Name colors, spacing and motion by purpose, so themes and dark mode remap one layer instead of every component.",
    definition: "Design tokens are named, platform-agnostic design decisions (color, spacing, type, radius, motion) stored as data and compiled to CSS custom properties or native platform values. A tiered system separates primitive tokens that hold raw values (violet-700), semantic tokens that express intent (color-text-muted, color-surface-raised), and optional component tokens, and components consume only the semantic names. Theming, dark mode and high-contrast modes then remap the semantic layer to different primitives without touching component code.",
    voiceLineage: {
      primaryVoice: "Rauno Freiberg · Design Systems",
      voiceId: "kowalski-freiberg",
      traditionNote: "Reflects the design-engineering habit of encoding taste as reusable decisions, so consistency comes from a shared vocabulary rather than from reviewers catching stray values."
    },
    typicalValues: [
      "Three tiers: primitive (raw palette), semantic (intent), component (optional overrides).",
      "Every semantic text and surface pair at 4.5:1 or better in every theme; 3:1 for large text and UI parts.",
      "Themes switched by one root attribute or the light-dark() function, with no per-component media queries."
    ],
    implementationNotes: [
      "Store tokens as data (for example JSON in the Design Tokens Community Group format) and generate CSS variables and platform outputs.",
      "Let components reference semantic tokens only; lint against raw hex values and primitive tokens in component styles.",
      "Define every semantic token in every theme and test contrast pairs automatically.",
      "Name tokens by role and state (color-border-danger, color-bg-hover), not by appearance."
    ],
    antiPatterns: [
      "Hardcoded hex values in components, so dark mode means rewriting every file.",
      "Semantic names that describe appearance (color-blue) and break on the next rebrand.",
      "Dark mode built by inverting the light palette, producing low-contrast or garish pairs.",
      "One-off tokens per component that duplicate existing semantics."
    ],
    triggerPhrases: [
      "add dark mode",
      "hardcoded colors everywhere",
      "set up a theme",
      "design system colors",
      "rebrand the app colors",
      "css variables for theming"
    ],
    companionTerms: ["stacking-context-css-containment", "reduced-motion-accessible-focus"],
    relatedTerms: ["reduced-motion-accessible-focus", "spring-physics-easing-curves", "stacking-context-css-containment", "aria-landmarks-keyboard-roving"],
    promptRule: "Reference semantic design tokens in components and remap them per theme with contrast-checked pairs.",
    promptAvoid: "hardcoded hex values or appearance-named tokens in components.",
    demoConfig: {
      archetype: "tree-hierarchy-split",
      caption: "One card, three mappings. Components read semantic tokens, so dark mode remaps that layer and keeps AA contrast; light-theme hex values hardcoded into components fail on a dark surface.",
      modes: [
        {
          id: "light",
          label: "Light theme",
          root: {
            label: "Card component",
            value: "reads semantic tokens only",
            children: [
              { label: "color-surface", value: "gray-50 #F9FAFB" },
              { label: "color-text", value: "gray-900 #111827", badge: "ok: 17.0:1 on surface" },
              { label: "color-text-muted", value: "gray-600 #4B5563", badge: "ok: 7.2:1 on surface" },
              { label: "color-bg-accent", value: "violet-700 #6D28D9", badge: "ok: 7.1:1 with white text" }
            ]
          },
          reconciliationNote: "Each semantic token points at a light-palette primitive."
        },
        {
          id: "dark-semantic",
          label: "Dark theme (semantic remap)",
          root: {
            label: "Card component",
            value: "unchanged: same semantic tokens",
            children: [
              { label: "color-surface", value: "gray-950 #030712" },
              { label: "color-text", value: "gray-50 #F9FAFB", badge: "ok: 19.3:1 on surface" },
              { label: "color-text-muted", value: "gray-400 #9CA3AF", badge: "ok: 7.9:1 on surface" },
              { label: "color-bg-accent", value: "violet-400 #A78BFA", badge: "ok: 7.4:1 with dark text" }
            ]
          },
          reconciliationNote: "Only the semantic-to-primitive mapping changed; component code is untouched and every pair still passes AA."
        },
        {
          id: "dark-hardcoded",
          label: "Dark surface, hardcoded light hex",
          root: {
            label: "Card component",
            value: "raw hex values in component styles",
            children: [
              { label: "background", value: "#030712 (theme switched)" },
              { label: "text color", value: "#111827 (hardcoded)", badge: "fails: 1.1:1" },
              { label: "muted text", value: "#4B5563 (hardcoded)", badge: "fails: 2.7:1" },
              { label: "accent button", value: "#6D28D9 (hardcoded)", badge: "fails: 2.8:1 against surface" }
            ]
          },
          reconciliationNote: "The surface flipped but the component kept light-theme values, so text nearly vanishes and every file needs editing."
        }
      ]
    }
  },
  {
    slug: "progressive-enhancement-html-first",
    term: "Progressive Enhancement",
    aka: ["progressive enhancement", "HTML-first", "works without JavaScript", "resilient web design"],
    domain: "frontend-ui-engineering",
    short: "Build the core task on HTML that works before JavaScript loads, then layer enhancements on top.",
    definition: "Progressive enhancement starts from a baseline that works with server-rendered HTML, real links and native form submissions, then adds CSS and JavaScript as enhancements that improve the experience wherever they load and run. It protects the core task from the many ways scripts fail in the field: slow networks, blocked third parties, extension conflicts, runtime errors and the window before hydration completes. Modern frameworks support it directly through form actions that submit natively and are intercepted by JavaScript once it is available.",
    voiceLineage: {
      primaryVoice: "Addy Osmani · Loading Strategy",
      voiceId: "addy-osmani",
      traditionNote: "Belongs to the web-resilience tradition that treats JavaScript as an enhancement layered on a working document, because neither the network nor the device is ever guaranteed."
    },
    typicalValues: [
      "Core flows (sign in, search, add to cart, checkout) submit with a plain form to a server action or endpoint.",
      "Links are real anchors with href; client routing intercepts them rather than replacing them.",
      "Tested with JavaScript disabled and with a throttled CPU before hydration completes."
    ],
    implementationNotes: [
      "Render forms with action and method so they submit natively; enhance with client validation and pending states.",
      "Use anchors for navigation and buttons for actions, never clickable divs.",
      "Return server-side validation errors in the HTML response so the baseline is complete on its own.",
      "Feature-detect APIs before using them and fall back to the baseline when they are missing."
    ],
    antiPatterns: [
      "Forms whose only submit path is an onClick handler that calls fetch.",
      "Navigation built from div click handlers with no href.",
      "Rendering an empty root element and a spinner until the client bundle boots.",
      "Validation that exists only in client code, so the server accepts invalid input."
    ],
    triggerPhrases: [
      "works without javascript",
      "form doesn't submit before the page loads",
      "site is blank if js fails",
      "should i use a form or fetch",
      "make the app resilient",
      "spa is blank on a slow connection"
    ],
    companionTerms: ["hydration-selective-hydration", "react-server-components-boundary"],
    relatedTerms: ["hydration-selective-hydration", "aria-landmarks-keyboard-roving", "code-splitting-tree-shaking", "core-web-vitals-lcp-inp-cls"],
    promptRule: "Build core flows on native links and form submissions, then enhance them with JavaScript.",
    promptAvoid: "fetch-only forms, div-based links and empty-shell rendering.",
    demoConfig: {
      archetype: "funnel-flow-sankey",
      caption: "An illustrative 10,000 checkout visits. When the form needs JavaScript, every script failure is a lost order; HTML-first keeps the task working and treats JavaScript as polish.",
      modes: [
        {
          id: "js-required",
          label: "JS-required single-page app",
          steps: [
            { label: "Checkout page requested", count: 10000, pctOfStart: 100 },
            { label: "HTML shell received", count: 9980, pctOfStart: 99.8 },
            { label: "Client bundle downloaded", count: 9820, pctOfStart: 98.2, dropoffNote: "Flaky mobile networks and blocked script hosts." },
            { label: "Bundle ran without error: form usable", count: 9700, pctOfStart: 97.0, dropoffNote: "Extension conflicts and runtime errors in older browsers." }
          ],
          headlineMetric: { label: "Visits able to complete checkout", value: "97.0%" }
        },
        {
          id: "html-first",
          label: "HTML-first, enhanced",
          steps: [
            { label: "Checkout page requested", count: 10000, pctOfStart: 100 },
            { label: "HTML received", count: 9980, pctOfStart: 99.8 },
            { label: "Form usable (native submit)", count: 9980, pctOfStart: 99.8, dropoffNote: "Works before, or entirely without, JavaScript." },
            { label: "Enhanced (inline validation, pending UI)", count: 9700, pctOfStart: 97.0, dropoffNote: "Visits whose scripts fail still check out, just without the polish." }
          ],
          headlineMetric: { label: "Visits able to complete checkout", value: "99.8%" }
        }
      ]
    }
  },
  {
    slug: "virtualized-list-windowing",
    term: "Virtualized List Windowing",
    aka: ["list virtualization", "windowing", "virtual scrolling", "react-window", "content-visibility"],
    domain: "frontend-ui-engineering",
    short: "Render only the rows near the viewport so a 10,000-item list costs about as much DOM as 30.",
    definition: "Windowing renders only the items inside and slightly around the visible viewport, recycling or replacing DOM nodes as the user scrolls, while spacer elements preserve the full scroll height. It keeps DOM size, memory, layout and paint cost proportional to the viewport instead of the dataset, which matters once lists reach thousands of rows. The trade-offs are real: variable-height items need measurement, browser find-in-page and screen readers only see rendered rows, and scroll restoration takes extra work.",
    voiceLineage: {
      primaryVoice: "Addy Osmani · Rendering Performance",
      voiceId: "addy-osmani",
      traditionNote: "Applies the rendering-performance principle that the cheapest DOM node is the one never created, keeping work proportional to what the user can actually see."
    },
    typicalValues: [
      "Overscan of roughly 3–10 items beyond each edge to avoid blank flashes on fast scrolls.",
      "Worth it once lists reach the low thousands of complex rows; rarely worth it under a few hundred.",
      "content-visibility: auto with contain-intrinsic-size as a lighter option that keeps every row in the DOM."
    ],
    implementationNotes: [
      "Use a maintained virtualizer with fixed or estimated item sizes, measuring dynamic rows as they render.",
      "Key rows by stable id so recycled rows never show another item's state.",
      "Set aria-setsize and aria-posinset on rows so assistive tech knows the full list length.",
      "Provide an in-app search when find-in-page cannot reach unrendered rows."
    ],
    antiPatterns: [
      "Rendering 10,000 rows and then memoizing them to fix the slowness.",
      "Virtualizing a 50-row list, adding complexity and breaking find-in-page for no gain.",
      "Measuring every row up front with getBoundingClientRect, recreating the cost windowing avoids.",
      "Index-keyed virtual rows, so input state jumps between items while scrolling."
    ],
    triggerPhrases: [
      "long list is slow",
      "rendering thousands of rows",
      "table with 10000 rows lags",
      "infinite scroll performance",
      "too many dom nodes",
      "virtualize the list"
    ],
    companionTerms: ["reconciliation-virtual-dom", "layout-thrashing-reflow"],
    relatedTerms: ["layout-thrashing-reflow", "reconciliation-virtual-dom", "core-web-vitals-lcp-inp-cls", "stacking-context-css-containment"],
    promptRule: "Virtualize long lists with overscan and stable keys, and keep list semantics for assistive tech.",
    promptAvoid: "rendering thousands of rows, or virtualizing short lists.",
    demoConfig: {
      archetype: "architecture-tradeoff-dial",
      caption: "Four ways to show a long list, scored on scroll speed, searchability, simplicity and memory. Windowing wins on performance and costs find-in-page and accessibility effort.",
      axes: ["Scroll performance at 10k rows", "Find-in-page & screen readers", "Implementation simplicity", "Memory frugality"],
      options: [
        { id: "render-all", label: "Render every row", scores: [10, 95, 95, 10], bestFor: "Lists of a few hundred simple rows or fewer.", avoidWhen: "Thousands of rows or heavy row components." },
        { id: "paginate", label: "Server pagination", scores: [85, 70, 80, 90], bestFor: "Admin tables and browsing where page numbers fit the task.", avoidWhen: "Feeds and timelines users expect to scroll continuously." },
        { id: "windowing", label: "Windowed virtualization", scores: [95, 40, 45, 95], bestFor: "Large scrollable tables, logs and feeds.", avoidWhen: "Short lists, or content users must search with find-in-page." },
        { id: "content-visibility", label: "content-visibility: auto", scores: [70, 85, 85, 40], bestFor: "Long documents and moderate lists that must stay searchable.", avoidWhen: "Tens of thousands of rows, since every node still exists." }
      ],
      presets: [
        { id: "logs", label: "Log viewer with 50k lines", recommendedOptionId: "windowing", rationale: "Only a screenful of lines is readable at once; DOM proportional to the dataset would stall scrolling." },
        { id: "docs", label: "Long settings or docs page", recommendedOptionId: "content-visibility", rationale: "Keeps find-in-page and screen-reader access while skipping offscreen rendering work." },
        { id: "admin", label: "Admin table with filters", recommendedOptionId: "paginate", rationale: "Users jump to known pages and filters, and pagination bounds both server and client cost." }
      ]
    }
  },
  {
    slug: "client-cache-stale-while-revalidate",
    term: "Client Cache & Stale-While-Revalidate",
    aka: ["stale-while-revalidate", "SWR", "query cache", "TanStack Query", "cache invalidation"],
    domain: "frontend-ui-engineering",
    short: "Serve cached data instantly, refetch in the background, and update when fresh data arrives.",
    definition: "Stale-while-revalidate is a caching strategy that returns the cached value immediately, even if it may be outdated, while a background request fetches the fresh value and updates the UI when it lands. In HTTP it is a Cache-Control directive; in client data libraries it is the default query behavior, keyed by request so components share one cache entry and duplicate requests are deduplicated. The hard part is invalidation: mutations must update or invalidate the affected keys, and staleness windows must match how quickly the underlying data actually changes.",
    voiceLineage: {
      primaryVoice: "Dan Abramov · Data Fetching",
      voiceId: "abramov-comeau",
      traditionNote: "Rooted in the view that server data is a cache the UI subscribes to rather than state each component owns, so freshness and sharing belong to one central store."
    },
    typicalValues: [
      "`Cache-Control: max-age=60, stale-while-revalidate=300` for API responses that tolerate minutes of staleness.",
      "Client staleTime from 0 (always revalidate) up to minutes for slow-changing reference data.",
      "Revalidate on window focus and reconnect; invalidate affected keys after every mutation."
    ],
    implementationNotes: [
      "Key queries by every input that changes the result (resource, id, filters, user).",
      "Set staleTime per query from how fast its data changes, not one global value.",
      "After a mutation, write the response into the cache or invalidate exactly the keys it affects.",
      "Show cached data with a subtle refreshing indicator instead of replacing it with a spinner."
    ],
    antiPatterns: [
      "Fetching in a per-component effect, duplicating requests and racing responses.",
      "Query keys that omit a filter, so two different views share and corrupt one entry.",
      "Never invalidating after mutations, leaving lists stale until a reload.",
      "Caching user-specific responses at a shared CDN layer with stale-while-revalidate."
    ],
    triggerPhrases: [
      "data is stale after an update",
      "show cached data while loading",
      "the same request fires twice",
      "useeffect fetch race condition",
      "spinner every time i navigate back",
      "cache invalidation"
    ],
    companionTerms: ["optimistic-ui-updates", "speculative-prefetching-preloading"],
    relatedTerms: ["optimistic-ui-updates", "ui-state-machines", "speculative-prefetching-preloading", "read-after-write-consistency"],
    promptRule: "Fetch through a keyed client cache with per-query staleness, background revalidation and mutation invalidation.",
    promptAvoid: "per-component effect fetching with no shared cache or invalidation.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "Returning to an orders page. No cache shows a spinner every visit; SWR renders cached rows instantly and refreshes; a cache with no invalidation hides the order just placed.",
      nodes: [
        { id: "nav", label: "navigate back to /orders", layer: "Client" },
        { id: "cache", label: "query cache: orders", layer: "Client" },
        { id: "net", label: "GET /orders", layer: "Network", defaultLatencyMs: 450 },
        { id: "ui", label: "orders list", layer: "Client" }
      ],
      edges: [
        { from: "nav", to: "cache" },
        { from: "cache", to: "ui" },
        { from: "cache", to: "net" },
        { from: "net", to: "ui" }
      ],
      scenarios: [
        {
          id: "no-cache",
          label: "No cache (fetch in an effect)",
          nodeStates: { nav: "healthy", cache: "skipped", net: "healthy", ui: "degraded" },
          summaryMetric: { label: "Time to content", value: "450 ms spinner, every visit" },
          explanation: "Each visit starts empty and waits on the network, and two components on the page fire two identical requests."
        },
        {
          id: "swr",
          label: "Stale-while-revalidate",
          nodeStates: { nav: "healthy", cache: "healthy", net: "replaying", ui: "healthy" },
          summaryMetric: { label: "Time to content", value: "0 ms cached, fresh at 450 ms" },
          explanation: "Cached orders render instantly; the background refetch swaps in the one new order when it arrives."
        },
        {
          id: "no-invalidation",
          label: "Cached forever, no invalidation",
          nodeStates: { nav: "healthy", cache: "degraded", net: "skipped", ui: "failed" },
          summaryMetric: { label: "Time to content", value: "instant, but missing the new order" },
          explanation: "staleTime is infinite and the checkout mutation never invalidated the orders key, so the order just placed is missing."
        }
      ]
    }
  },
  {
    slug: "react-server-components-boundary",
    term: "Server vs. Client Component Boundaries",
    aka: ["React Server Components", "RSC", "use client", "server/client boundary", "serializable props"],
    domain: "frontend-ui-engineering",
    short: "Server Components render on the server and ship no JS; a 'use client' file marks where interactivity begins.",
    definition: "React Server Components run only on the server, can read data directly and add no JavaScript to the client bundle, while Client Components hydrate in the browser and can use state, effects and event handlers. A file marked with the use client directive defines the boundary, and everything it imports becomes client code, so boundaries belong as low in the tree as possible, around the interactive leaves. Props crossing from server to client must be serializable: plain data, dates, promises, JSX and server functions pass, but ordinary functions and class instances do not.",
    voiceLineage: {
      primaryVoice: "Dan Abramov · Server Components",
      voiceId: "abramov-comeau",
      traditionNote: "Extends the component model across the network, treating server and client as two halves of one program joined by explicit, serializable boundaries."
    },
    typicalValues: [
      "Server by default; the use client directive only on interactive leaves (buttons, forms, menus).",
      "Server-rendered content passed into client wrappers as children rather than imported by them.",
      "Secret-holding and database modules guarded with the server-only package so a client import fails the build."
    ],
    implementationNotes: [
      "Fetch data in Server Components and pass only the fields the client needs as plain props.",
      "Push the use client directive down to the smallest interactive component, not the page or layout.",
      "Mark modules holding secrets or database clients as server-only so accidental client imports become build errors.",
      "Convert class instances (decimals, ORM models) to plain values before they cross the boundary."
    ],
    antiPatterns: [
      "Putting the use client directive on a root layout, turning the whole app back into a client bundle.",
      "Passing an inline event handler or an ORM model instance from a Server Component to a Client Component.",
      "Importing a module that reads environment secrets into a client file.",
      "Refetching in a client effect the data the server already rendered."
    ],
    triggerPhrases: [
      "functions cannot be passed directly to client components",
      "when should i add use client",
      "server component vs client component",
      "usestate only works in client components",
      "api key leaked into the client bundle",
      "move data fetching to the server"
    ],
    companionTerms: ["hydration-selective-hydration", "code-splitting-tree-shaking"],
    relatedTerms: ["hydration-selective-hydration", "code-splitting-tree-shaking", "progressive-enhancement-html-first", "client-cache-stale-while-revalidate"],
    promptRule: "Default to Server Components, place the use client boundary at interactive leaves, and pass only serializable props.",
    promptAvoid: "use client on layouts, and functions or class instances as props.",
    demoConfig: {
      archetype: "schema-contract-validator",
      caption: "Props crossing into an AddToCart Client Component. Data, dates and server functions pass; inline handlers and ORM instances break the render; children keep content on the server.",
      baselineSchema: [
        { field: "productId", type: "string", required: true },
        { field: "priceCents", type: "number", required: true, constraint: "integer" },
        { field: "availableFrom", type: "Date", required: false, constraint: "serialized by React" },
        { field: "addToCart", type: "server function", required: true, constraint: "defined in a use server module" }
      ],
      mutations: [
        {
          id: "inline-handler",
          label: "Pass an inline onClick handler",
          diffSummary: "+ onClick={() => track(productId)}",
          severity: "breaking",
          failingChecks: ["props are serializable"],
          downstreamImpact: "The render fails: plain functions cannot cross from a Server Component to a Client Component."
        },
        {
          id: "orm-instance",
          label: "Pass the whole ORM product object",
          diffSummary: "- priceCents={product.priceCents}\n+ product={product}   // class instance with a Decimal price",
          severity: "breaking",
          failingChecks: ["props are serializable", "only needed fields cross the boundary"],
          downstreamImpact: "Class instances fail serialization, and sending the full row risks exposing internal fields to the browser."
        },
        {
          id: "layout-client",
          label: "Move use client up to the root layout",
          diffSummary: "+ 'use client' at the top of app/layout.tsx",
          severity: "warning",
          failingChecks: ["client boundary at interactive leaves"],
          downstreamImpact: "Everything the layout imports becomes client code, inflating the bundle and losing direct server data access."
        },
        {
          id: "children",
          label: "Pass server-rendered reviews as children",
          diffSummary: "+ children={<Reviews productId={productId} />}",
          severity: "compatible",
          failingChecks: [],
          downstreamImpact: "Reviews stay a Server Component; only the wrapper's interactivity ships to the client."
        }
      ]
    }
  },
  {
    slug: "aria-landmarks-keyboard-roving",
    term: "ARIA Semantics & Roving Tabindex",
    aka: ["ARIA roles", "roving tabindex", "aria-activedescendant", "landmark regions", "keyboard navigation"],
    domain: "frontend-ui-engineering",
    short: "Native semantics first, ARIA only for gaps, and one Tab stop per composite widget with arrow-key focus inside.",
    definition: "ARIA attributes describe roles, states and relationships to assistive technology, but they change only what is announced, never behavior, so native elements such as button, a, nav and dialog should be the default and ARIA used to fill genuine gaps. Landmarks (main, nav, banner, contentinfo) let screen-reader users jump between page regions. Composite widgets like toolbars, tabs, listboxes and grids should expose a single Tab stop and move focus between items with arrow keys, implemented by roving tabindex (one item at 0, the rest at -1) or aria-activedescendant.",
    voiceLineage: {
      primaryVoice: "Emil Kowalski · Accessible Interaction",
      voiceId: "kowalski-freiberg",
      traditionNote: "Treats keyboard and screen-reader behavior as part of interaction craft, holding that a component is unfinished until it works as well without a pointer as with one."
    },
    typicalValues: [
      "Exactly one main landmark per page; repeated landmarks such as two nav regions get distinct labels.",
      "Composite widget: one Tab stop, arrow keys inside, Home and End to jump to the ends.",
      "Keyboard maps follow the WAI-ARIA Authoring Practices patterns for tabs, menus, listboxes and grids."
    ],
    implementationNotes: [
      "Start with native elements; add a role only when no native element carries the needed semantics.",
      "In a roving-tabindex widget, keep tabindex=0 on the active item and -1 on the rest, moving both focus and the 0 on arrow keys.",
      "Keep ARIA states (aria-expanded, aria-selected, aria-pressed) in sync with the visual state.",
      "Test with the keyboard alone and with at least one screen reader before calling a component done."
    ],
    antiPatterns: [
      "A div with a click handler and role=button but no tabindex or Enter/Space handling.",
      "tabindex values above 0 to force an order, breaking the natural tab sequence.",
      "Every button in a large toolbar as its own Tab stop.",
      "ARIA roles that contradict the native element, or aria-label on non-interactive containers."
    ],
    triggerPhrases: [
      "keyboard navigation for a menu",
      "arrow keys in a toolbar",
      "screen reader doesn't announce the button",
      "make a custom dropdown accessible",
      "tab order is wrong",
      "aria roles for tabs"
    ],
    companionTerms: ["reduced-motion-accessible-focus", "progressive-enhancement-html-first"],
    relatedTerms: ["reduced-motion-accessible-focus", "progressive-enhancement-html-first", "ui-state-machines", "stacking-context-css-containment"],
    promptRule: "Use native elements first, add ARIA only for gaps, and give composite widgets one Tab stop with arrow-key focus.",
    promptAvoid: "clickable divs, positive tabindex and a Tab stop per toolbar item.",
    demoConfig: {
      archetype: "schema-contract-validator",
      caption: "A rich-text toolbar contract. Clickable divs and positive tabindex break keyboard access; a Tab stop per item is merely tiring; aria-pressed adds the missing state.",
      baselineSchema: [
        { field: "container", type: "role=toolbar", required: true, constraint: "aria-label names the toolbar" },
        { field: "items", type: "button element", required: true, constraint: "native, so Enter and Space work for free" },
        { field: "tabindex", type: "roving", required: true, constraint: "one item 0, the rest -1" },
        { field: "arrow keys", type: "Left/Right, Home/End", required: true, constraint: "move focus and the 0 together" },
        { field: "toggle state", type: "aria-pressed", required: false, constraint: "mirrors the visual state" }
      ],
      mutations: [
        {
          id: "div-buttons",
          label: "Replace buttons with clickable divs",
          diffSummary: "- <button>Bold</button>\n+ <div onClick={toggleBold}>Bold</div>",
          severity: "breaking",
          failingChecks: ["native element or full role and keyboard support", "item is focusable"],
          downstreamImpact: "Keyboard users cannot reach or activate the items, and screen readers announce plain text."
        },
        {
          id: "positive-tabindex",
          label: "Force order with tabindex=3",
          diffSummary: "+ tabindex=3 on the Save button",
          severity: "breaking",
          failingChecks: ["no positive tabindex"],
          downstreamImpact: "Save jumps ahead of the page's natural order, disorienting every keyboard user."
        },
        {
          id: "all-tabbable",
          label: "Give every item tabindex=0",
          diffSummary: "- tabindex roving (one 0, rest -1)\n+ tabindex=0 on all 12 items",
          severity: "warning",
          failingChecks: ["single Tab stop for a composite widget"],
          downstreamImpact: "Twelve Tab presses to get past the toolbar: usable, but tiring on every page."
        },
        {
          id: "aria-pressed",
          label: "Add aria-pressed to toggle buttons",
          diffSummary: "+ aria-pressed={isBold}",
          severity: "compatible",
          failingChecks: [],
          downstreamImpact: "Screen readers now announce whether Bold is on."
        }
      ]
    }
  },
  {
    slug: "interruptible-gesture-transitions",
    term: "Interruptible Animations & Gesture Physics",
    aka: ["interruptible animation", "gesture physics", "velocity handoff", "momentum projection", "rubber banding"],
    domain: "frontend-ui-engineering",
    short: "Motion should retarget mid-flight from its current position and velocity, so gestures never wait on animations.",
    definition: "An interruptible animation can be redirected at any moment, starting the new motion from the element's current position and velocity instead of snapping to an end state or queueing behind the running animation. CSS transitions retarget from the current value when interrupted, whereas keyframe animations restart from their first frame, and spring-driven animations also preserve velocity so a flicked sheet continues naturally. Gesture-driven UI adds physics on release: projecting momentum to choose the destination, rubber-banding past boundaries, and deciding dismissal by velocity as well as distance.",
    voiceLineage: {
      primaryVoice: "Rauno Freiberg · Interaction Design",
      voiceId: "kowalski-freiberg",
      traditionNote: "Comes from the interaction-design craft of making interfaces feel like direct manipulation, where the user can change their mind at any instant and the interface follows without hesitation."
    },
    typicalValues: [
      "Dismiss a sheet on a fast flick (roughly 0.5–1 px/ms) or on a drag past about 30–50% of its height.",
      "Rubber-band resistance past a boundary, for example scaling overscroll by about 0.3–0.5.",
      "Release velocity handed to the spring rather than restarting the animation from rest."
    ],
    implementationNotes: [
      "Use CSS transitions or springs for state changes users can reverse mid-flight; reserve keyframes for one-shot or looping motion.",
      "Track pointer velocity during drags and pass it into the release animation.",
      "Decide gesture outcomes from the projected end position (position plus decayed velocity), not raw distance.",
      "Move elements with transform and use pointer capture so the gesture stays smooth and owns the pointer."
    ],
    antiPatterns: [
      "Keyframe animations for open/close, so a quick re-toggle jumps back to frame one.",
      "Blocking input until the current animation finishes.",
      "Dismissing sheets on distance alone, ignoring a fast flick.",
      "Hard stops at scroll or drag boundaries with no resistance."
    ],
    triggerPhrases: [
      "animation jumps when clicked quickly",
      "swipe to dismiss drawer",
      "drag gesture feels stiff",
      "animation restarts when toggled",
      "make the sheet follow my finger",
      "momentum on release"
    ],
    companionTerms: ["spring-physics-easing-curves", "reduced-motion-accessible-focus"],
    relatedTerms: ["spring-physics-easing-curves", "reduced-motion-accessible-focus", "optimistic-ui-updates", "layout-thrashing-reflow"],
    promptRule: "Make reversible motion interruptible with transitions or springs, and carry gesture velocity into release animations.",
    promptAvoid: "keyframe animations for reversible state, and input blocked during animation.",
    demoConfig: {
      archetype: "architecture-tradeoff-dial",
      caption: "Four ways to animate, scored on interruptibility and velocity handoff. Weight the axes to see why toggles want transitions, gestures want springs and only loops want keyframes.",
      axes: ["Interruptibility", "Velocity continuity", "Authoring simplicity", "Main-thread independence", "Loops & multi-step sequences"],
      options: [
        { id: "keyframes", label: "CSS keyframe animation", scores: [15, 10, 85, 90, 95], bestFor: "One-shot entrances and loops such as spinners and skeleton shimmer.", avoidWhen: "Anything the user can reverse mid-flight, such as toggles and drawers." },
        { id: "transition", label: "CSS transition", scores: [80, 35, 90, 90, 15], bestFor: "Hover, toggles and open/close states that may reverse quickly.", avoidWhen: "Gesture releases where the finger's velocity must carry through." },
        { id: "spring", label: "Velocity-aware JS spring", scores: [95, 95, 50, 40, 25], bestFor: "Drag, swipe and flick interactions such as sheets and carousels.", avoidWhen: "Simple hover effects where a transition is enough." },
        { id: "tween", label: "Fixed-duration JS tween", scores: [40, 20, 60, 40, 85], bestFor: "Scripted sequences that need exact timing.", avoidWhen: "Interactions the user can interrupt or drive with a gesture." }
      ],
      presets: [
        { id: "toggle", label: "Accordion that users re-toggle quickly", recommendedOptionId: "transition", rationale: "Transitions retarget from the current value, so a quick second click reverses smoothly." },
        { id: "sheet", label: "Swipe-to-dismiss bottom sheet", recommendedOptionId: "spring", rationale: "The release must inherit the finger's velocity and project its destination." },
        { id: "spinner", label: "Loading spinner", recommendedOptionId: "keyframes", rationale: "Never interrupted, loops indefinitely and can run off the main thread." }
      ]
    }
  }
];
