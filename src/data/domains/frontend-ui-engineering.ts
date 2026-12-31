import type { LexiconTerm } from '../types';

/** Frontend, UI & Web Performance terms. Order must match this domain's rows in src/data/catalog.ts (tests/data.test.ts). */
export const FRONTEND_UI_ENGINEERING_TERMS: LexiconTerm[] = [
  {
    slug: "hydration-selective-hydration",
    term: "Hydration & selective hydration",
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
    relatedTerms: ["progressive-enhancement-html-first", "core-web-vitals-lcp-inp-cls", "reconciliation-virtual-dom"],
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
      "For LCP, put hero text in the initial HTML and optimize its CSS and fonts. Give the hero image fetchpriority=high and preload it if discovered late.",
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
    relatedTerms: ["hydration-selective-hydration", "virtualized-list-windowing", "progressive-enhancement-html-first", "latency-conversion-elasticity", "responsive-images-srcset-sizes"],
    promptRule: "Judge performance on field p75 LCP, INP and CLS per device class, and fix the specific vital that fails.",
    promptAvoid: "optimizing a lab Lighthouse score as if it were user experience.",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "Same four pages, two lenses. All four pass the desktop lab checks. At mobile p75, Product misses LCP and CLS, while Search and Checkout miss INP.",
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
              { value: 1.4, display: "1.4 s", detail: "Hero image downloads quickly on the test machine's fast network." },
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
          summaryReadout: { label: "Pages passing all lab checks", value: "4 of 4" }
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
    term: "Optimistic UI updates",
    aka: ["optimistic update", "optimistic mutation", "useOptimistic", "latency compensation"],
    domain: "frontend-ui-engineering",
    short: "Show a mutation's expected result immediately, then confirm or roll back when the server responds.",
    definition: "An optimistic update applies the expected result of a user action to the UI before the server confirms it, so likes, reorders and edits feel instant regardless of network latency. It needs a way to undo the failed change, explain the failure and reconcile with the server response. A snapshot or a separate optimistic layer can support rollback. It suits actions that almost always succeed and are cheap to undo; payments, irreversible deletes and actions the server often rejects are poor fits.",
    voiceLineage: {
      primaryVoice: "Emil Kowalski · Perceived Performance",
      voiceId: "kowalski-freiberg",
      traditionNote: "Follows the design-engineering view that perceived speed is part of the interface, so feedback should land within a frame of intent without hiding failure from the user."
    },
    typicalValues: [
      "Visual feedback within about 100 ms of input; slower responses read as lag.",
      "Reserve for actions with a very high server success rate (roughly 99%+) that are cheap to reverse.",
      "Reuse one idempotency key across retries of a mutation and have the server enforce it, so it applies only once."
    ],
    implementationNotes: [
      "For isolated writes, snapshot the affected cache entries before updating them. For overlapping writes, keep pending changes separate.",
      "On error, undo only the failed change and show an inline, recoverable message next to the control.",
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
    relatedTerms: ["core-web-vitals-lcp-inp-cls", "streaming-sse-perceived-latency", "optimistic-vs-pessimistic-locking"],
    promptRule: "Show the expected result immediately, then reconcile with the server. On failure, roll back only that change and show an inline error.",
    promptAvoid: "optimistic writes without rollback, or for irreversible actions.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "A Like button over a 600 ms network. Optimism buys a next-frame response, and rollback restores the correct count when the server rejects.",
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
          summaryMetric: { label: "Time to visible feedback", value: "600 ms (count updates)" },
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
          explanation: "The request failed but nothing undid the optimistic change, so the UI is wrong until the next full reload."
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
    term: "Reconciliation & virtual DOM",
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
    relatedTerms: ["hydration-selective-hydration", "layout-thrashing-reflow", "interruptible-gesture-transitions"],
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
    term: "Stacking context & CSS containment",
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
    relatedTerms: ["virtualized-list-windowing", "aria-landmarks-keyboard-roving", "reconciliation-virtual-dom"],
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
    term: "Layout thrashing & forced reflow",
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
    relatedTerms: ["spring-physics-easing-curves", "stacking-context-css-containment", "reconciliation-virtual-dom"],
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
    term: "Spring physics & easing curves",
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
    relatedTerms: ["layout-thrashing-reflow", "design-tokens-semantic-theming", "virtualized-list-windowing"],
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
    term: "Reduced motion & accessible focus",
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
    relatedTerms: ["interruptible-gesture-transitions", "design-tokens-semantic-theming", "optimistic-ui-updates"],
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
    term: "Code splitting & tree shaking",
    aka: ["code splitting", "tree shaking", "dynamic import", "dead code elimination", "bundle splitting"],
    domain: "frontend-ui-engineering",
    short: "Ship only the JavaScript a route needs: split by route or interaction and let the bundler drop unused exports.",
    definition: "Code splitting breaks an application bundle into chunks loaded on demand, usually per route and per heavy interaction, via dynamic import() so the first visit downloads, parses and executes only what that screen needs. Tree shaking removes unused code that the bundler can safely drop. Static ES module imports help identify unused exports, and sideEffects metadata helps the bundler skip whole modules. Together they cut JavaScript cost, which on mid-range phones is dominated by parse and execution time rather than download size.",
    voiceLineage: {
      primaryVoice: "Addy Osmani · JavaScript Cost",
      voiceId: "addy-osmani",
      traditionNote: "Draws on the performance argument that JavaScript is the most expensive byte a page ships, because it must be downloaded, parsed, compiled and executed on the user's device."
    },
    typicalValues: [
      "An initial-JS budget per route, often around 100–200 KB compressed for mobile-first pages, enforced in CI.",
      "In `package.json`, set `\"sideEffects\": false` only for side-effect-free packages. Otherwise list files with side effects, including CSS and initialization code.",
      "Split points at every route plus heavy widgets (editors, charts, maps) loaded on interaction or visibility."
    ],
    implementationNotes: [
      "Lazy-load route components and heavy, below-the-fold or interaction-only widgets with dynamic import().",
      "Import named exports from ESM packages. Check whether barrel files or namespace imports keep unused code in the bundle.",
      "Run a bundle analyzer in CI and fail builds that exceed the route budget.",
      "Prefetch the next likely chunk on hover or idle so splitting does not add a waterfall on navigation."
    ],
    antiPatterns: [
      "Importing an entire utility or icon library for one function or icon.",
      "Splitting into hundreds of tiny chunks that create request waterfalls.",
      "Lazy-loading above-the-fold content, delaying the main paint.",
      "Depending on CommonJS-only builds that limit the bundler's ability to remove unused code."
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
    relatedTerms: ["hydration-selective-hydration", "react-server-components-boundary", "progressive-enhancement-html-first", "lazy-loading"],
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
    term: "Speculative loading",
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
    relatedTerms: ["client-cache-stale-while-revalidate", "progressive-enhancement-html-first", "optimistic-ui-updates"],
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
    term: "Finite state machines for UI",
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
    relatedTerms: ["reconciliation-virtual-dom", "interruptible-gesture-transitions", "state-machine-bounded-autonomy"],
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
              { value: 1, display: "to loading", detail: "The only valid way out of idle." },
              { value: 0, display: "ignored", detail: "No transition: late responses cannot write data.", state: "pruned" },
              { value: 0, display: "ignored", detail: "No transition.", state: "pruned" },
              { value: 0, display: "ignored", detail: "Nothing to retry.", state: "pruned" }
            ],
            [
              { value: 0, display: "ignored", detail: "Double submit is impossible: the event has no transition here.", state: "pruned" },
              { value: 1, display: "to success", detail: "Data enters with the success state." },
              { value: 1, display: "to error", detail: "Loading ends atomically as the error state begins." },
              { value: 0, display: "ignored", detail: "Already loading.", state: "pruned" }
            ],
            [
              { value: 1, display: "to loading", detail: "Explicit refetch." },
              { value: 0, display: "ignored", detail: "Late responses cannot overwrite current data.", state: "pruned" },
              { value: 0, display: "ignored", detail: "No transition.", state: "pruned" },
              { value: 0, display: "ignored", detail: "Nothing failed.", state: "pruned" }
            ],
            [
              { value: 1, display: "to loading", detail: "The error clears as loading begins." },
              { value: 0, display: "ignored", detail: "No request is in flight.", state: "pruned" },
              { value: 0, display: "ignored", detail: "Already in error.", state: "pruned" },
              { value: 1, display: "to loading", detail: "Retry is an explicit transition." }
            ]
          ],
          summaryReadout: { label: "Transitions producing racy or impossible states", value: "0 of 16 (10 events ignored)" }
        }
      ]
    }
  },
  {
    slug: "design-tokens-semantic-theming",
    term: "Design tokens",
    aka: ["semantic tokens", "semantic vs. primitive tokens", "three-tier design tokens", "design system tokens", "dark mode tokens", "theming", "CSS custom properties"],
    domain: "frontend-ui-engineering",
    short: "Name colors, spacing and motion by purpose, so themes and dark mode remap one layer instead of every component.",
    definition: "Design tokens are named, platform-agnostic design decisions (color, spacing, type, radius, motion) stored as data and compiled to CSS custom properties or native platform values. Primitive tokens hold raw values (violet-700), semantic tokens express intent (color-text-muted, color-surface-raised), and optional component tokens override a specific widget; components otherwise consume only the semantic names. Theming, dark mode, high-contrast modes and rebrands then remap the semantic layer to different primitives without touching component code. When screens bind straight to primitives like gray-100, each new theme means hunting down hundreds of raw references, and contrast breaks.",
    voiceLineage: {
      primaryVoice: "Rauno Freiberg · Design Systems",
      voiceId: "kowalski-freiberg",
      traditionNote: "Reflects the design-engineering habit of encoding taste as reusable decisions, so consistency comes from a shared vocabulary rather than from reviewers catching stray values."
    },
    typicalValues: ["Two required tiers, primitive and semantic; add a component tier only for genuine multi-brand divergence.", "About 25–45 core semantic color tokens, so people can find the right role.", "Every semantic text and surface pair at 4.5:1 or better in every theme; 3:1 for large text and UI parts.", "Themes switched by one root attribute or the light-dark() function, with no per-component media queries."],
    implementationNotes: ["Store tokens as data (for example JSON in the Design Tokens Community Group format), generate CSS variables and platform outputs, and use the same semantic names in Figma and code.", "Let product screens and Figma components reference semantic tokens only; lint against raw hex values and primitive tokens in component styles.", "Name tokens by role and state (color-border-danger, color-bg-hover), and pair foreground with background explicitly (surface-danger-subtle + text-danger).", "Define every semantic token in every theme and test contrast pairs automatically.", "Audit new token requests: if an existing semantic role fits, reuse it instead of adding a one-off component token."],
    antiPatterns: ["Hardcoded hex values or primitives in components, so dark mode means rewriting every file.", "Semantic names that describe appearance (color-blue, bg-white) and become false in dark mode or after a rebrand.", "Dark mode built by inverting the light palette, producing low-contrast or garish pairs.", "A 1:1 semantic alias for every primitive (color-primary-500 wrapping blue-500), or hundreds of component tokens before the semantic roles settle.", "Overloading one semantic token (accent-primary) for links, primary buttons, charts and error highlights."],
    triggerPhrases: ["add dark mode", "hardcoded colors everywhere", "dark mode breaks because components use gray-100 directly", "rebrand the app colors", "css variables for theming", "naming convention for design system color tokens", "too many design tokens nobody knows which one to use", "designer and engineer token names don't match"],
    companionTerms: ["stacking-context-css-containment", "reduced-motion-accessible-focus"],
    relatedTerms: ["spring-physics-easing-curves", "aria-landmarks-keyboard-roving", "interruptible-gesture-transitions", "component-api-composition-slots", "design-system"],
    promptRule: "Reference only semantic design tokens in components, pair foreground and background roles, and remap them per theme with contrast checks.",
    promptAvoid: "raw hex or primitive tokens in components, appearance-named tokens and premature component-token tiers.",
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
    term: "Progressive enhancement",
    aka: ["HTML-first", "works without JavaScript", "resilient web design"],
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
    relatedTerms: ["aria-landmarks-keyboard-roving", "code-splitting-tree-shaking", "core-web-vitals-lcp-inp-cls"],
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
    term: "List virtualization",
    aka: ["windowing", "virtual scrolling", "react-window", "content-visibility"],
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
    relatedTerms: ["core-web-vitals-lcp-inp-cls", "stacking-context-css-containment", "keyset-cursor-pagination"],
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
    term: "Stale-while-revalidate",
    aka: ["SWR", "query cache", "TanStack Query", "cache invalidation"],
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
    relatedTerms: ["ui-state-machines", "read-after-write-consistency", "cache-stampede-singleflight"],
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
    term: "Server vs. client component boundaries",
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
    relatedTerms: ["progressive-enhancement-html-first", "client-cache-stale-while-revalidate", "aria-landmarks-keyboard-roving"],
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
    term: "ARIA semantics & roving tabindex",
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
    relatedTerms: ["ui-state-machines", "stacking-context-css-containment", "design-tokens-semantic-theming"],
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
    term: "Interruptible animations",
    aka: ["interruptible animation", "interruptible gesture-driven springs", "velocity inheritance", "velocity handoff", "gesture physics", "momentum projection", "rubber banding"],
    domain: "frontend-ui-engineering",
    short: "Motion should retarget mid-flight from its current position and velocity, so gestures never wait on animations.",
    definition: "An interruptible animation can be redirected at any moment, starting from the element's current position and velocity instead of snapping to an end state or queueing behind the running animation. CSS transitions retarget from the current value but do not carry a gesture's velocity, while keyframe animations restart from their first frame. A spring defined by stiffness, damping and mass accepts both current position and release velocity, so a flicked sheet keeps its momentum. On release, gesture-driven UI projects that momentum to choose the destination, rubber-bands past boundaries, and stays grabbable while it settles.",
    voiceLineage: {
      primaryVoice: "Rauno Freiberg · Interaction Design",
      voiceId: "kowalski-freiberg",
      traditionNote: "Comes from the interaction-design craft of making interfaces feel like direct manipulation, where the user can change their mind at any instant and the interface follows without hesitation."
    },
    typicalValues: ["Dismiss a sheet on a fast flick (roughly 0.5–1 px/ms) or on a drag past about 30–50% of its height", "Snap target: project release velocity 100–180 ms forward from the drop position", "Release spring: damping ratio ζ = 0.85–1.0, stiffness 260–420; below ζ = 0.5 it visibly oscillates before settling", "Rubber-band resistance past a boundary: scale overscroll by about 0.3–0.5"],
    implementationNotes: ["Use CSS transitions or springs for state changes users can reverse mid-flight; reserve keyframes for one-shot or looping motion.", "Track smoothed pointer velocity over the last 30–60 ms so one noisy touch event does not launch the sheet off-screen.", "On pointerup, pass current displacement and release velocity (px/s) into the spring, clamping extreme velocities to a sensible ceiling.", "On pointerdown, cancel the running animation and hand control back to the finger at once; input lock during settle is 0 ms.", "Move elements with transform and use pointer capture so the gesture stays smooth and owns the pointer."],
    antiPatterns: ["Keyframe animations for open/close, so a quick re-toggle jumps back to frame one.", "Blocking input until the animation finishes, for example `pointer-events: none` on a settling sheet.", "A fixed 300 ms cubic-bezier after a swipe release, which discards the user's flick speed.", "Choosing the snap or dismiss target from drop position alone, ignoring a fast flick.", "Hard stops at scroll or drag boundaries with no resistance."],
    triggerPhrases: ["animation jumps when clicked quickly", "animation restarts when toggled", "swipe to dismiss drawer", "drag gesture feels stiff", "swipe release feels abrupt", "make the sheet follow my finger", "momentum on release", "sheet snap momentum"],
    companionTerms: ["spring-physics-easing-curves", "reduced-motion-accessible-focus"],
    relatedTerms: ["optimistic-ui-updates", "layout-thrashing-reflow", "reconciliation-virtual-dom"],
    promptRule: "Make reversible motion interruptible with transitions or springs. On release, pass gesture velocity into a near-critically damped spring and pick the target from the projected position.",
    promptAvoid: "keyframes for reversible state, restarting from zero velocity after a gesture, or blocking input during animation.",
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
  },
  {
    slug: "streaming-ssr-suspense-boundaries",
    term: "Streaming SSR & Suspense boundaries",
    aka: ["streaming SSR", "renderToPipeableStream", "out-of-order streaming", "HTML streaming", "Suspense SSR"],
    domain: "frontend-ui-engineering",
    short: "Flush the HTML shell immediately and stream slow subtrees out of order as their data resolves.",
    definition: "Streaming server-side rendering sends the document head, navigation shell and fallback markup over an open HTTP response as soon as the first byte is ready, instead of buffering the entire page until the slowest database or API call finishes. Each Suspense boundary registers a fallback slot in the initial HTML and later streams an inline template and small swap script when its data resolves, replacing the placeholder without blocking unrelated regions. Because the browser receives stylesheets and hero markup hundreds of milliseconds earlier, Time to First Byte and Largest Contentful Paint improve dramatically while status codes must be decided before the shell flushes.",
    voiceLineage: {
      primaryVoice: "Dan Abramov · React Rendering",
      voiceId: "abramov-comeau",
      traditionNote: "Extends the declarative tree model across time on the wire, letting independent UI boundaries declare their own loading states instead of coupling the whole document to its slowest query."
    },
    typicalValues: [
      "Shell TTFB under 200 ms even when secondary panels take 800–1500 ms to resolve.",
      "Wrap above-the-fold primary content outside slow boundaries so the LCP element lands in the initial shell.",
      "Wait for critical redirects and 404 checks before flushing headers, because HTTP status codes cannot change mid-stream."
    ],
    implementationNotes: [
      "Place Suspense boundaries around genuinely independent, slower data regions such as recommendations, comments or plan options.",
      "Match fallback skeleton geometry to the resolved subtree so out-of-order swaps do not trigger layout shift.",
      "Configure reverse proxies, CDNs and compression middleware to flush chunks incrementally rather than buffering the full response.",
      "Attach an abort timeout on the server stream so a hung upstream call falls back cleanly instead of holding the socket open forever."
    ],
    antiPatterns: [
      "Awaiting every query in a single top-level loader before calling render, turning streaming back into buffered SSR.",
      "Putting the LCP hero inside a slow Suspense boundary so users stare at a spinner until secondary data arrives.",
      "Streaming through a proxy or gzip buffer that holds the entire body until EOF, silently erasing the TTFB win.",
      "Trying to issue a 404 or redirect inside a streamed child after the 200 OK shell has already flushed."
    ],
    triggerPhrases: [
      "ssr ttfb is slow because of one api call",
      "stream html with suspense",
      "out of order html streaming",
      "page waits for slowest query before sending html",
      "rendertopipeablestream buffering",
      "suspense fallback flashes on ssr"
    ],
    companionTerms: ["hydration-selective-hydration", "suspense-waterfall-elimination"],
    relatedTerms: ["react-server-components-boundary", "islands-architecture-partial-hydration", "module-preload-critical-rendering-path", "rendering-strategies-csr-ssr-ssg-isr"],
    promptRule: "Flush the critical shell and LCP content immediately, isolate slow regions in Suspense boundaries, and verify proxies do not buffer the stream.",
    promptAvoid: "awaiting slow secondary queries before streaming the shell, or placing status-code decisions inside streamed children.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "A product page where reviews take 950 ms. Buffered SSR holds the entire HTML response for 950 ms; streaming SSR flushes the shell and hero in 120 ms and swaps reviews in when ready.",
      nodes: [
        { id: "shell", label: "HTML shell + hero", layer: "Server", defaultLatencyMs: 120 },
        { id: "reviews", label: "reviews query", layer: "Upstream", defaultLatencyMs: 950 },
        { id: "proxy", label: "CDN / response stream", layer: "Network" },
        { id: "lcp", label: "browser LCP paint", layer: "Browser" },
        { id: "swap", label: "out-of-order slot swap", layer: "Browser" }
      ],
      edges: [
        { from: "shell", to: "proxy" },
        { from: "reviews", to: "proxy" },
        { from: "proxy", to: "lcp" },
        { from: "proxy", to: "swap" }
      ],
      scenarios: [
        {
          id: "buffered",
          label: "Buffered SSR (wait for all data)",
          nodeStates: { shell: "healthy", reviews: "degraded", proxy: "degraded", lcp: "failed", swap: "skipped" },
          summaryMetric: { label: "TTFB / LCP", value: "980 ms TTFB · 1,650 ms LCP" },
          explanation: "The server buffers the entire response until reviews resolve, delaying CSS discovery and hero paint for nearly a second."
        },
        {
          id: "streaming",
          label: "Streaming SSR with Suspense boundary",
          nodeStates: { shell: "healthy", reviews: "replaying", proxy: "healthy", lcp: "healthy", swap: "healthy" },
          summaryMetric: { label: "TTFB / LCP", value: "120 ms TTFB · 720 ms LCP" },
          explanation: "The shell and hero flush immediately with a reserved skeleton for reviews; the reviews chunk streams at 950 ms and swaps cleanly into place."
        },
        {
          id: "buffered-proxy",
          label: "Streaming app behind buffering proxy",
          nodeStates: { shell: "healthy", reviews: "degraded", proxy: "failed", lcp: "degraded", swap: "degraded" },
          summaryMetric: { label: "TTFB / LCP", value: "970 ms TTFB (proxy buffered chunks)" },
          explanation: "The app streamed chunks promptly, but Nginx response buffering held every byte until the stream closed."
        }
      ]
    }
  },
  {
    slug: "islands-architecture-partial-hydration",
    term: "Islands architecture & partial hydration",
    aka: ["islands architecture", "partial hydration", "zero-JS by default", "Astro islands", "selective client widgets"],
    domain: "frontend-ui-engineering",
    short: "Ship static HTML for the page and hydrate only the small interactive islands that actually need client JavaScript.",
    definition: "Islands architecture renders the page as static or server-generated HTML with zero client JavaScript by default, then mounts isolated interactive widgets as independent islands hydrated on explicit triggers such as page load, idle time or viewport visibility. Unlike monolithic SPA hydration, which ships and executes component code for static prose, headers and footers, partial hydration bounds JavaScript cost to the interactive surface area rather than total document size. Islands communicate through URL state, custom events or tiny shared stores, keeping each widget decoupled and independently upgradeable.",
    voiceLineage: {
      primaryVoice: "Addy Osmani · Loading Strategy",
      voiceId: "addy-osmani",
      traditionNote: "Embodies the web-performance principle of paying the JavaScript tax only where interactivity genuinely requires it, leaving static content as zero-cost HTML."
    },
    typicalValues: [
      "Static HTML pages with 2–5 isolated interactive islands instead of one root hydration tree.",
      "Hydration triggers: client:load for above-the-fold controls, client:idle for secondary UI, client:visible for below-the-fold widgets.",
      "60–90% smaller client JS payloads on content-heavy marketing, docs and storefront pages."
    ],
    implementationNotes: [
      "Default every page and layout component to server-only HTML with no client runtime attached.",
      "Assign each island the laziest hydration trigger that still meets user intent (visible or idle before load).",
      "Keep island props minimal and JSON-serializable because they are embedded directly in the HTML payload.",
      "Coordinate state across sibling islands via URL parameters, nanostores or custom DOM events instead of lifting hydration to a root wrapper."
    ],
    antiPatterns: [
      "Wrapping the entire page in a single interactive provider island, which re-hydrates the whole document.",
      "Marking below-the-fold carousels or comment boxes with immediate eager hydration on load.",
      "Passing megabytes of raw API payloads as serialized island props into the HTML document.",
      "Forcing a highly stateful collaborative canvas app into dozens of disconnected islands that constantly fight over shared state."
    ],
    triggerPhrases: [
      "ship less javascript on content pages",
      "astro islands vs spa",
      "partial hydration architecture",
      "hydrate only interactive components",
      "static html page downloads huge react bundle",
      "zero js by default"
    ],
    companionTerms: ["hydration-selective-hydration", "streaming-ssr-suspense-boundaries"],
    relatedTerms: ["code-splitting-tree-shaking", "progressive-enhancement-html-first", "react-server-components-boundary", "rendering-strategies-csr-ssr-ssg-isr"],
    promptRule: "Keep non-interactive markup as zero-JS HTML and hydrate only isolated interactive islands using the laziest trigger that fits user intent.",
    promptAvoid: "hydrating static layout wrappers or shipping a full SPA runtime for content-first pages.",
    demoConfig: {
      archetype: "architecture-tradeoff-dial",
      caption: "Four client rendering architectures scored on initial JS cost, rich cross-widget state, content SEO and authoring ergonomics. Weight the axes for your app type.",
      axes: ["Minimal client JS", "Shared cross-screen state", "Initial load speed", "Single-framework simplicity"],
      options: [
        { id: "static-html", label: "Pure static HTML (zero JS)", scores: [100, 10, 100, 85], bestFor: "Documentation, blogs and marketing pages with no rich client widgets.", avoidWhen: "Pages need interactive filters, carts or live editors." },
        { id: "islands", label: "Islands (partial hydration)", scores: [92, 45, 95, 70], bestFor: "Storefronts, publishing sites and dashboards with mostly static content and isolated widgets.", avoidWhen: "Every panel on screen mutates one tightly coupled in-memory graph." },
        { id: "rsc-ssr", label: "Streaming SSR + Server Components", scores: [75, 80, 85, 80], bestFor: "Data-heavy web apps that mix server-rendered shells with shared client navigation and state.", avoidWhen: "Ultra-lean static publishing where even a small framework runtime is unnecessary." },
        { id: "csr-spa", label: "Client-only SPA", scores: [20, 98, 35, 90], bestFor: "Authenticated canvas tools, IDEs and offline-capable editors.", avoidWhen: "Public content or commerce pages judged on cold-load LCP and SEO." }
      ],
      presets: [
        { id: "storefront", label: "Content-rich storefront with cart & filters", recommendedOptionId: "islands", rationale: "Most of the page is static product copy and imagery; only the cart drawer and filter controls need JS." },
        { id: "saas-app", label: "Interactive SaaS workspace with shared state", recommendedOptionId: "rsc-ssr", rationale: "Combines fast server-rendered shells with cohesive client navigation and shared state." },
        { id: "canvas", label: "Browser-based vector design editor", recommendedOptionId: "csr-spa", rationale: "Everything on screen is live shared state; cold-load SEO matters far less than deep client interactivity." }
      ]
    }
  },
  {
    slug: "compositor-only-transform-opacity",
    term: "Composited animations",
    aka: ["compositor properties", "GPU-accelerated CSS", "transform and opacity", "layer promotion", "will-change"],
    domain: "frontend-ui-engineering",
    short: "Animate transform, opacity and clip-path on the compositor thread so frames stay smooth even during main-thread work.",
    definition: "When CSS animations mutate layout properties such as width, height, top or left, the browser must rerun layout, paint and composite on the main thread every frame, dropping frames whenever JavaScript runs. By contrast, transform, opacity and certain filter or clip-path animations can be handed to the compositor thread, which transforms pre-rasterized GPU textures independently of main-thread stalls. Layer promotion is not free: overusing will-change or promoting hundreds of huge elements exhausts GPU texture memory and causes blurry scaled text or mobile tab crashes.",
    voiceLineage: {
      primaryVoice: "Addy Osmani · Rendering Performance",
      voiceId: "addy-osmani",
      traditionNote: "Grounds animation engineering in the browser compositor architecture, treating GPU layer memory as a finite budget alongside main-thread frame time."
    },
    typicalValues: [
      "Compositor-safe animations target 60–120 fps with under 1 ms of main-thread work per frame.",
      "Apply will-change sparingly and remove it after the transition finishes; never set it globally on `*`.",
      "Use FLIP (First, Last, Invert, Play) to turn layout geometry changes into pure transform animations."
    ],
    implementationNotes: [
      "Replace top/left movement with transform: translate3d() or translate(), and width/height reveals with scale() or clip-path.",
      "Verify in browser DevTools Layers and Performance panels that animations run on the compositor without repaint flashes.",
      "Use the FLIP technique when an element's layout box changes size or order, animating the inverted transform delta instead of width or margin.",
      "Keep promoted layer counts and pixel areas bounded, especially on low-RAM mobile devices."
    ],
    antiPatterns: [
      "Animating height, width, margin or top/left on drawers, accordions and hover states.",
      "Sprinkling will-change: transform across every card in a list, blowing out GPU texture memory.",
      "Animating box-shadow directly instead of fading opacity on a pseudo-element that holds the shadow.",
      "Assuming transform: scale() on rasterized text stays sharp without considering subpixel snapping or inverse child scaling."
    ],
    triggerPhrases: [
      "animate height smoothly without jank",
      "which css properties run on gpu",
      "compositor thread animation",
      "will-change memory leak",
      "box-shadow transition is laggy",
      "flip animation technique"
    ],
    companionTerms: ["layout-thrashing-reflow", "scroll-driven-overscroll-containment"],
    relatedTerms: ["spring-physics-easing-curves", "interruptible-gesture-transitions", "stacking-context-css-containment"],
    promptRule: "Animate transform, opacity or clip-path on the compositor thread, use FLIP for layout transitions, and budget GPU layer promotion carefully.",
    promptAvoid: "animating layout or paint properties like width, top or box-shadow, and global will-change declarations.",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "Pipeline stages triggered per frame by six common CSS animations. Compare animating layout/paint properties against compositor-only equivalents during a 40 ms main-thread task.",
      rowLabels: ["Drawer slide", "Card shadow hover", "Accordion reveal", "Progress bar fill"],
      colLabels: ["Style", "Layout", "Paint", "Composite", "Frame result under JS load"],
      colorScale: "status",
      modes: [
        {
          id: "layout-paint",
          label: "Layout & paint properties (left, shadow, height, width)",
          cells: [
            [
              { value: 1, display: "runs", detail: "Animating left recalculates style every frame." },
              { value: 0, display: "runs", detail: "Changing left invalidates geometry and triggers layout.", state: "warn" },
              { value: 0, display: "runs", detail: "Moved geometry forces repaint.", state: "warn" },
              { value: 1, display: "runs", detail: "Composite waits for main-thread layout and paint." },
              { value: 0, display: "jank (28 fps)", detail: "Stalls behind the 40 ms main-thread task.", state: "warn" }
            ],
            [
              { value: 1, display: "runs", detail: "Animating box-shadow recalculates style." },
              { value: 1, display: "skipped", detail: "Shadow does not affect layout geometry." },
              { value: 0, display: "runs", detail: "Blur radius repaints every frame on the main thread.", state: "warn" },
              { value: 1, display: "runs", detail: "Texture re-uploads to GPU each frame." },
              { value: 0, display: "dropped frames", detail: "Large shadow repaints miss the 16.7 ms budget.", state: "warn" }
            ],
            [
              { value: 1, display: "runs", detail: "Animating height recalculates style." },
              { value: 0, display: "runs", detail: "Every sibling below reflows on every frame.", state: "warn" },
              { value: 0, display: "runs", detail: "Shifted content repaints every frame.", state: "warn" },
              { value: 1, display: "runs", detail: "Blocked until reflow finishes." },
              { value: 0, display: "stutter (22 fps)", detail: "Reflow cascades down the entire document.", state: "warn" }
            ],
            [
              { value: 1, display: "runs", detail: "Animating width recalculates style." },
              { value: 0, display: "runs", detail: "Width triggers layout inside the track.", state: "warn" },
              { value: 0, display: "runs", detail: "Track repaints every frame.", state: "warn" },
              { value: 1, display: "runs", detail: "Uploads new paint bitmap." },
              { value: 0, display: "choppy", detail: "Main-thread stalls freeze the bar.", state: "warn" }
            ]
          ],
          summaryReadout: { label: "Animations running off the main thread", value: "0 of 4" }
        },
        {
          id: "compositor",
          label: "Compositor-only (transform, opacity, clip-path)",
          cells: [
            [
              { value: 1, display: "once", detail: "transform: translateX() hands keyframes to the compositor." },
              { value: 1, display: "skipped", detail: "No layout invalidation." },
              { value: 1, display: "skipped", detail: "Pre-rasterized drawer texture moves on GPU." },
              { value: 1, display: "GPU 60 fps", detail: "Compositor updates matrix independently." },
              { value: 1, display: "smooth 60 fps", detail: "Keeps moving even during the 40 ms JS task." }
            ],
            [
              { value: 1, display: "once", detail: "Fade opacity on a ::after layer holding the final shadow." },
              { value: 1, display: "skipped", detail: "No geometry change." },
              { value: 1, display: "skipped", detail: "Shadow is painted once, then alpha-blended." },
              { value: 1, display: "GPU 60 fps", detail: "Alpha blend is nearly free on the compositor." },
              { value: 1, display: "smooth 60 fps", detail: "Zero per-frame shadow rasterization." }
            ],
            [
              { value: 1, display: "once", detail: "clip-path: inset() or FLIP transform reveals content." },
              { value: 1, display: "skipped", detail: "Layout happens once at start/end, not per frame." },
              { value: 1, display: "skipped", detail: "Compositor clips the existing layer." },
              { value: 1, display: "GPU 60 fps", detail: "Steady frame pacing." },
              { value: 1, display: "smooth 60 fps", detail: "No cascading sibling reflow per frame." }
            ],
            [
              { value: 1, display: "once", detail: "transform: scaleX() with transform-origin: left." },
              { value: 1, display: "skipped", detail: "No layout pass needed." },
              { value: 1, display: "skipped", detail: "Bar texture scales on the GPU." },
              { value: 1, display: "GPU 60 fps", detail: "Compositor scales directly." },
              { value: 1, display: "smooth 60 fps", detail: "Stays fluid while background JS parses data." }
            ]
          ],
          summaryReadout: { label: "Animations running off the main thread", value: "4 of 4" }
        }
      ]
    }
  },
  {
    slug: "main-thread-long-tasks-yielding",
    term: "Long tasks",
    aka: ["scheduler.yield", "main-thread yielding", "Long Animation Frames", "LoAF"],
    domain: "frontend-ui-engineering",
    short: "Break JavaScript tasks over 50 ms into chunks that yield so input events and paints never stall behind queued work.",
    definition: "The browser main thread executes JavaScript, handles user input and paints frames sequentially from one event loop, so any synchronous task exceeding 50 ms blocks clicks, taps and keystrokes until it finishes. Breaking heavy initialization, filtering or state updates into smaller slices and yielding via scheduler.yield() or a macrotask boundary lets the browser process pending input and paint the next frame before resuming. Unlike setTimeout(0), scheduler.yield() prioritizes continuation ahead of unrelated queued work while still allowing urgent user input to jump the line.",
    voiceLineage: {
      primaryVoice: "Addy Osmani · Responsiveness & INP",
      voiceId: "addy-osmani",
      traditionNote: "Treats the browser main thread as a shared single-lane queue where cooperative yielding is required to keep Interaction to Next Paint under 200 ms on mid-tier phones."
    },
    typicalValues: [
      "Long Task threshold: > 50 ms on the main thread; Long Animation Frame (LoAF) tracks render + script total.",
      "Target INP ≤ 200 ms at p75; leave headroom so input delay stays under 50 ms.",
      "Yield every 16–32 ms during multi-step loops or large startup work."
    ],
    implementationNotes: [
      "Profile with the Performance panel and Long Animation Frames API to isolate whether INP comes from input delay, handler duration or presentation delay.",
      "Use scheduler.yield() (with a setTimeout fallback) between independent units of work in click handlers and startup scripts.",
      "Separate urgent visual feedback (pressing a toggle, updating an input) from deferred heavy work via startTransition or post-paint yielding.",
      "Avoid microtask loops (Promise.resolve().then) for yielding because microtasks drain completely before the browser can paint or handle input."
    ],
    antiPatterns: [
      "Running JSON parsing, sorting, analytics init and DOM updates synchronously inside a single click handler.",
      "Yielding with Promise.resolve() and assuming the browser can paint between microtasks.",
      "Testing responsiveness only on a fast laptop where a 30 ms task becomes a 240 ms stall on a budget Android phone.",
      "Running all third-party tag managers synchronously during hydration when users try to tap navigation."
    ],
    triggerPhrases: [
      "long task blocking main thread",
      "inp is over 200ms",
      "ui freezes when clicking filter",
      "how to use scheduler yield",
      "break up long javascript tasks",
      "total blocking time too high"
    ],
    companionTerms: ["web-workers-off-main-thread", "core-web-vitals-lcp-inp-cls"],
    relatedTerms: ["debouncing-throttling-input-scheduling", "layout-thrashing-reflow", "virtualized-list-windowing", "event-loop"],
    promptRule: "Keep main-thread slices under 50 ms, yield with scheduler.yield() between work chunks, and paint immediate feedback before running heavy follow-up work.",
    promptAvoid: "monolithic synchronous event handlers and microtask-only pseudo-yielding.",
    demoConfig: {
      archetype: "curve-slider-sim",
      caption: "Main-thread input queue latency as task arrival rate and slice duration grow. Keeping task slices short keeps input delay well below the 200 ms INP budget.",
      xLabel: "Task arrival rate (tasks/s)",
      yLabel: "Input-to-paint latency (ms)",
      xRange: [1, 25],
      yRange: [0, 600],
      formulaId: "queue-saturation",
      sliders: [
        { id: "serviceMs", label: "Task slice length", min: 10, max: 120, step: 5, defaultValue: 35, unit: "ms" },
        { id: "inputRate", label: "Main-thread load", min: 2, max: 20, step: 1, defaultValue: 10, unit: "tasks/s" },
        { id: "capacity", label: "Thread throughput cap", min: 22, max: 60, step: 2, defaultValue: 30, unit: "tasks/s" },
        { id: "sloMs", label: "INP budget", min: 100, max: 300, step: 25, defaultValue: 200, unit: "ms" }
      ],
      presets: [
        { label: "Yielded 20 ms slices", values: { serviceMs: 20, inputRate: 10, capacity: 40, sloMs: 200 } },
        { label: "Unchunked 95 ms handler", values: { serviceMs: 95, inputRate: 16, capacity: 24, sloMs: 200 } },
        { label: "Mobile CPU 4x slowdown", values: { serviceMs: 110, inputRate: 18, capacity: 22, sloMs: 200 } }
      ],
      readouts: [
        { id: "latencyAtRate", label: "Expected interaction latency", unit: "ms" },
        { id: "utilization", label: "Main-thread saturation", unit: "%" },
        { id: "maxRateAtSlo", label: "Max load within INP budget", unit: "tasks/s" }
      ]
    }
  },
  {
    slug: "web-workers-off-main-thread",
    term: "Web workers & off-main-thread architecture",
    aka: ["Web Workers", "off-main-thread", "OMT", "Transferable objects", "Comlink"],
    domain: "frontend-ui-engineering",
    short: "Run CPU-heavy parsing, indexing and crypto in a Web Worker so the main thread stays free for input and paint.",
    definition: "Web Workers run JavaScript on a dedicated OS thread with no direct DOM access, communicating with the main thread via message passing. Offloading heavy work such as client-side full-text search, CSV or Parquet parsing, syntax highlighting, image encoding or SQLite queries keeps the UI responsive at 60 fps even while seconds of computation run. The performance boundary is serialization: structured cloning large objects across postMessage can itself stall the main thread unless you pass zero-copy Transferable ArrayBuffers or keep payloads compact.",
    voiceLineage: {
      primaryVoice: "Addy Osmani · Main-Thread Architecture",
      voiceId: "addy-osmani",
      traditionNote: "Advances the off-main-thread architecture pattern that reserves the browser UI thread strictly for user interaction and rendering while delegating compute to workers."
    },
    typicalValues: [
      "Worker startup overhead is roughly 30–50 ms; keep a long-lived worker pool rather than spawning per action.",
      "Transferring a 20 MB ArrayBuffer via transfer list takes < 1 ms vs 40–100 ms for structured clone.",
      "Best fit for tasks lasting > 50 ms that return small results or transferable binary buffers."
    ],
    implementationNotes: [
      "Keep a small typed RPC wrapper (or Comlink) over a persistent worker so callers get promise-based APIs with cancellation.",
      "Transfer ArrayBuffers, MessagePorts and OffscreenCanvas via the transfer list to avoid copying megabytes of memory.",
      "Batch small messages rather than chatting across postMessage thousands of times per second.",
      "Handle worker crashes with onerror listeners and recreate or degrade gracefully if a worker terminates."
    ],
    antiPatterns: [
      "Structured-cloning a 50,000-row JSON tree back and forth on every keystroke, spending more time serializing than computing.",
      "Spawning a brand-new Worker inside a loop or click handler and never calling terminate().",
      "Offloading a 2 ms function to a worker, paying more in message-passing latency than the work itself.",
      "Assuming workers can access window, localStorage or DOM nodes directly."
    ],
    triggerPhrases: [
      "ui freezes when parsing csv in browser",
      "move heavy computation off main thread",
      "web worker postmessage is slow",
      "use transferable arraybuffer",
      "client side search blocks typing",
      "offscreen canvas worker"
    ],
    companionTerms: ["main-thread-long-tasks-yielding", "offline-first-optimistic-sync-queue"],
    relatedTerms: ["core-web-vitals-lcp-inp-cls", "debouncing-throttling-input-scheduling", "code-splitting-tree-shaking", "event-loop"],
    promptRule: "Offload > 50 ms pure compute to a long-lived Web Worker and pass large payloads via Transferable buffers rather than structured cloning.",
    promptAvoid: "spawning ephemeral workers per call or cloning huge object graphs across postMessage.",
    demoConfig: {
      archetype: "architecture-tradeoff-dial",
      caption: "Four execution strategies for client-side compute. Compare main-thread responsiveness, serialization cost, DOM access and setup simplicity.",
      axes: ["Main-thread responsiveness", "Zero serialization overhead", "Direct DOM access", "Implementation simplicity"],
      options: [
        { id: "sync-main", label: "Synchronous on main thread", scores: [15, 100, 100, 95], bestFor: "Fast UI state updates under 5 ms that touch DOM or React state directly.", avoidWhen: "Parsing large files, indexing or crunching data over 50 ms." },
        { id: "yielded-main", label: "Chunked main thread (scheduler.yield)", scores: [65, 100, 100, 75], bestFor: "Medium work (50–200 ms) that must read or mutate DOM/state incrementally.", avoidWhen: "Multi-second CPU-bound parsing, compression or WASM execution." },
        { id: "worker-clone", label: "Web Worker (structured clone)", scores: [88, 45, 10, 65], bestFor: "Heavy compute with small JSON inputs and small returned summaries.", avoidWhen: "Moving tens of megabytes of rows or pixel buffers every frame." },
        { id: "worker-transfer", label: "Web Worker + Transferable / WASM", scores: [98, 88, 10, 40], bestFor: "Large binary parsing, image/video processing, client SQLite and vector search.", avoidWhen: "Trivial 3 ms helpers where worker bootstrap costs more than the task." }
      ],
      presets: [
        { id: "csv-parser", label: "Browser CSV & chart aggregation (25 MB file)", recommendedOptionId: "worker-transfer", rationale: "Transferring the ArrayBuffer avoids copy stalls and keeps scrolling and typing at 60 fps during parsing." },
        { id: "dom-highlight", label: "Incremental DOM text highlighting", recommendedOptionId: "yielded-main", rationale: "Needs direct DOM access, so chunking with scheduler.yield keeps inputs responsive without serialization." },
        { id: "small-filter", label: "Filtering 80 menu items", recommendedOptionId: "sync-main", rationale: "Sub-millisecond work finishes faster synchronously than posting a message to a worker." }
      ]
    }
  },
  {
    slug: "bfcache-back-forward-cache",
    term: "Back/forward cache (bfcache)",
    aka: ["bfcache", "back-forward cache", "pageshow persisted", "pagehide lifecycle", "instant back navigation"],
    domain: "frontend-ui-engineering",
    short: "Preserve the full JS heap and DOM snapshot on history navigation so Back and Forward restore pages instantaneously.",
    definition: "The browser Back/Forward Cache keeps a complete in-memory snapshot of a page—DOM, scroll position and JavaScript heap—after the user navigates away, restoring it in under 50 ms when they press Back or Forward without re-fetching HTML or re-running scripts. Legacy unload listeners, open WebSockets or IndexedDB locks, and Cache-Control: no-store headers can prevent caching. Back and Forward account for roughly 10–20% of navigations. Restored pages do not fire load again, so apps must listen to pageshow with event.persisted to refresh stale state or re-open live sockets.",
    voiceLineage: {
      primaryVoice: "Addy Osmani · Navigation Performance",
      voiceId: "addy-osmani",
      traditionNote: "Applies field-measured performance discipline to history navigations, fixing subtle lifecycle blockers that silently turn instant restores into full reloads."
    },
    typicalValues: [
      "Back/Forward navigations represent roughly 10–20% of desktop and mobile web navigations.",
      "bfcache restore completes in ~10–50 ms with zero network round trips.",
      "Use Cache-Control: no-cache, private instead of no-store on personalized pages that can still safely revalidate."
    ],
    implementationNotes: [
      "Replace unload with pagehide or visibilitychange. Attach beforeunload only to warn about unsaved changes and remove it once saved.",
      "Close open WebSockets, EventSources, BroadcastChannels and IndexedDB connections in pagehide, and reconnect in pageshow when event.persisted is true.",
      "Test eligibility in Chrome DevTools Application > Back/forward cache and track notRestoredReasons in RUM.",
      "Refresh time-sensitive UI such as cart count or auth state on pageshow when event.persisted is true."
    ],
    antiPatterns: [
      "Attaching window.addEventListener('unload', ...) in app code or third-party analytics SDKs.",
      "Sending Cache-Control: no-store on every HTML response when private, no-cache suffices.",
      "Leaving an open WebSocket or pending IndexedDB write lock active during pagehide.",
      "Assuming DOMContentLoaded or mount effects run again on Back navigation, leaving stale prices or tokens on screen."
    ],
    triggerPhrases: [
      "back button reloads the whole page",
      "bfcache not restored reasons",
      "unload listener breaks bfcache",
      "stale data after pressing browser back",
      "pageshow persisted event",
      "cache-control no-store blocks bfcache"
    ],
    companionTerms: ["speculative-prefetching-preloading", "websocket-sse-client-reconnection"],
    relatedTerms: ["core-web-vitals-lcp-inp-cls", "url-as-source-of-truth-state", "module-preload-critical-rendering-path"],
    promptRule: "Keep pages bfcache-eligible by banning unload handlers, releasing sockets/locks on pagehide, avoiding blanket no-store, and refreshing stale state on persisted pageshow.",
    promptAvoid: "unload listeners, blanket Cache-Control: no-store, and leaked sockets across pagehide.",
    demoConfig: {
      archetype: "schema-contract-validator",
      caption: "A bfcache eligibility contract for a storefront page. An unload beacon or no-store header can prevent instant Back navigation. Releasing sockets on pagehide helps preserve eligibility.",
      baselineSchema: [
        { field: "unload", type: "forbidden", required: true, constraint: "use pagehide or visibilitychange. Reserve beforeunload for unsaved changes" },
        { field: "Cache-Control", type: "private, no-cache", required: true, constraint: "no-store only on highly sensitive pages" },
        { field: "live connections", type: "closed on pagehide", required: true, constraint: "WebSocket, SSE and IDB locks released" },
        { field: "pageshow(persisted)", type: "refresh handler", required: true, constraint: "re-syncs cart/auth and reconnects sockets" }
      ],
      mutations: [
        {
          id: "add-unload",
          label: "Add window unload analytics beacon",
          diffSummary: "+ window.addEventListener('unload', sendBeacon)",
          severity: "breaking",
          failingChecks: ["no unload listeners registered"],
          downstreamImpact: "Some browsers exclude the page from bfcache, so Back navigation can require a reload."
        },
        {
          id: "blanket-no-store",
          label: "Set Cache-Control: no-store on catalog HTML",
          diffSummary: "- Cache-Control: private, no-cache\n+ Cache-Control: no-store",
          severity: "breaking",
          failingChecks: ["bfcache-compatible Cache-Control header"],
          downstreamImpact: "Product pages can lose bfcache eligibility in some browsers, slowing Back/Forward navigation."
        },
        {
          id: "skip-pageshow-refresh",
          label: "Omit persisted pageshow cart refresh",
          diffSummary: "- window.addEventListener('pageshow', refreshCartIfPersisted)",
          severity: "warning",
          failingChecks: ["stale state reconciled on restore"],
          downstreamImpact: "bfcache restores instantly, but the header badge displays an outdated cart count after checkout."
        },
        {
          id: "pagehide-cleanup",
          label: "Close SSE stream on pagehide and resume on pageshow",
          diffSummary: "+ on pagehide: sse.close(); on pageshow(persisted): reconnect()",
          severity: "compatible",
          failingChecks: [],
          downstreamImpact: "Closing the stream helps preserve bfcache eligibility. Live updates resume on restore."
        }
      ]
    }
  },
  {
    slug: "view-transitions-api-morphing",
    term: "View Transition API",
    aka: ["View Transitions API", "document.startViewTransition", "view-transition-name", "shared-element transition", "cross-document view transitions"],
    domain: "frontend-ui-engineering",
    short: "Capture before/after compositor snapshots to morph shared elements across DOM updates or multi-page navigations.",
    definition: "The View Transitions API lets the browser capture a GPU snapshot of the current visual state, apply a DOM update or cross-document navigation, capture the new live state, and animate smoothly between them in a dedicated pseudo-element tree. Assigning a matching view-transition-name to one element in both states morphs its size, position and cross-fade automatically without hand-rolling FLIP math or keeping two routes mounted at once. Transitions must respect prefers-reduced-motion, keep transition names strictly unique per frame, and avoid blocking input during slow async updates.",
    voiceLineage: {
      primaryVoice: "Rauno Freiberg · Motion & Transitions",
      voiceId: "kowalski-freiberg",
      traditionNote: "Applies native browser snapshot primitives to preserve spatial continuity across route changes, replacing brittle JS clone overlays with declarative compositor motion."
    },
    typicalValues: [
      "Default cross-fade runs ~250 ms; tighten shared-element morphs to 180–300 ms with ease-out.",
      "Every active view-transition-name in the document must be globally unique at snapshot time, or the transition aborts.",
      "Always feature-detect document.startViewTransition and fall back to an instant DOM update."
    ],
    implementationNotes: [
      "Keep the callback inside document.startViewTransition() fast and synchronous after data is already prefetched; never await slow network calls inside it.",
      "Assign view-transition-name dynamically only to the clicked item right before navigating so lists do not collide or rasterize dozens of snapshots.",
      "Use view-transition-class to share timing and easing across named elements without repeating CSS rules.",
      "Disable or shorten geometry morphs under @media (prefers-reduced-motion: reduce), falling back to a subtle fade or instant swap."
    ],
    antiPatterns: [
      "Giving every card in a grid the same static view-transition-name, causing the browser to abort the transition silently.",
      "Awaiting a 1-second fetch inside startViewTransition, freezing the old page screenshot and blocking pointer events until the network resolves.",
      "Morphing elements with very different aspect ratios without tuning object-fit or view-transition-old/new scaling, creating stretched smears.",
      "Assuming startViewTransition exists in all browsers without a direct fallback callback."
    ],
    triggerPhrases: [
      "shared element transition between pages",
      "document startviewtransition freezes page",
      "duplicate view-transition-name error",
      "morph card thumbnail into hero image",
      "cross document view transitions",
      "animate route changes natively"
    ],
    companionTerms: ["compositor-only-transform-opacity", "reduced-motion-accessible-focus"],
    relatedTerms: ["spring-physics-easing-curves", "interruptible-gesture-transitions", "bfcache-back-forward-cache"],
    promptRule: "Feature-detect View Transitions, keep transition names unique per frame, resolve data before calling startViewTransition, and degrade cleanly for reduced motion.",
    promptAvoid: "awaiting slow network requests inside startViewTransition or duplicating view-transition-name values.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "Clicking a product thumbnail to open its detail view. Prefetching before startViewTransition keeps the morph instant; awaiting a slow API inside the transition freezes clicks.",
      nodes: [
        { id: "click", label: "click card", layer: "Input" },
        { id: "snap", label: "capture old snapshot", layer: "Compositor", defaultLatencyMs: 8 },
        { id: "update", label: "DOM / route update", layer: "Main thread" },
        { id: "morph", label: "pseudo-element morph", layer: "Compositor", defaultLatencyMs: 220 },
        { id: "live", label: "interactive detail view", layer: "Browser" }
      ],
      edges: [
        { from: "click", to: "snap" },
        { from: "snap", to: "update" },
        { from: "update", to: "morph" },
        { from: "morph", to: "live" }
      ],
      scenarios: [
        {
          id: "clean-morph",
          label: "Prefetched data + unique transition name",
          nodeStates: { click: "healthy", snap: "healthy", update: "healthy", morph: "healthy", live: "healthy" },
          summaryMetric: { label: "Frozen time / total", value: "12 ms update · 220 ms GPU morph" },
          explanation: "Data is already cached, the thumbnail gets a unique view-transition-name, and the compositor smoothly morphs it into the hero image."
        },
        {
          id: "slow-fetch-inside",
          label: "Slow fetch awaited inside startViewTransition",
          nodeStates: { click: "healthy", snap: "healthy", update: "failed", morph: "degraded", live: "degraded" },
          summaryMetric: { label: "Frozen time / total", value: "900 ms frozen UI before morph starts" },
          explanation: "The browser freezes rendering on the old snapshot while the 900 ms API call runs, making the page look hung and ignoring clicks."
        },
        {
          id: "duplicate-name",
          label: "Duplicate view-transition-name on list items",
          nodeStates: { click: "healthy", snap: "failed", update: "healthy", morph: "skipped", live: "healthy" },
          summaryMetric: { label: "Transition status", value: "aborted (instant jump)" },
          explanation: "Two visible cards shared view-transition-name: product-hero, so the browser skipped the transition entirely."
        }
      ]
    }
  },
  {
    slug: "shadow-dom-style-encapsulation",
    term: "Shadow DOM & style encapsulation",
    aka: ["Shadow DOM", "Web Components encapsulation", "CSS custom properties piercing", "::part", "declarative Shadow DOM"],
    domain: "frontend-ui-engineering",
    short: "Isolate a component's internal DOM and styles behind a shadow root while exposing explicit theming hooks.",
    definition: "Shadow DOM attaches an encapsulated subtree to a host element so global page stylesheets cannot accidentally restyle internal markup and internal selectors cannot leak out to the host page. It is ideal for third-party embeds, micro-frontends and cross-framework design-system primitives that must survive hostile host CSS, while CSS custom properties, inherited font properties and ::part() selectors provide intentional styling hooks across the boundary. Encapsulation also carries engineering costs: ARIA ID references like aria-labelledby cannot cross shadow roots natively, form participation needs ElementInternals, and SSR requires Declarative Shadow DOM to avoid flash of unstyled content.",
    voiceLineage: {
      primaryVoice: "Josh Comeau · CSS Architecture",
      voiceId: "abramov-comeau",
      traditionNote: "Treats the shadow boundary as an explicit encapsulation contract in CSS architecture, weighing hard style isolation against accessibility, SSR and theming ergonomics."
    },
    typicalValues: [
      "Prefer open shadow roots. Closed roots hinder testing and assistive debugging without providing security isolation.",
      "Expose theme variables via CSS custom properties and targeted ::part() hooks instead of expecting global utility classes to penetrate.",
      "Use Declarative Shadow DOM (<template shadowrootmode=\"open\">) whenever Web Components are server-rendered."
    ],
    implementationNotes: [
      "Reach for Shadow DOM for embeddable widgets, third-party scripts or multi-framework component libraries where host CSS is untrusted.",
      "Pass design tokens through CSS custom properties, which naturally inherit across shadow boundaries.",
      "Keep linked ARIA IDs (label + input, aria-controls, aria-describedby) inside the same shadow root; ElementInternals sets semantics on the host only, not on inner elements.",
      "Prefer CSS Modules or CSS Cascade Layers over Shadow DOM inside a single-framework app where shared utility classes and global forms matter."
    ],
    antiPatterns: [
      "Expecting Tailwind or global reset stylesheets to style elements inside a shadow root without adoptedStyleSheets.",
      "Splitting a <label for> in light DOM from its <input id> inside a shadow root, silently breaking screen-reader labeling.",
      "Shipping client-only shadow roots on above-the-fold SSR content, causing FOUC and CLS until JS upgrades the element.",
      "Using closed shadow roots everywhere and breaking automated UI tests and browser extensions."
    ],
    triggerPhrases: [
      "isolate embed widget css from host page",
      "shadow dom breaks aria-labelledby",
      "global styles dont apply inside web component",
      "declarative shadow dom ssr",
      "style web component with css variables and part",
      "shadow dom vs css modules"
    ],
    companionTerms: ["css-cascade-layers-specificity", "design-tokens-semantic-theming"],
    relatedTerms: ["stacking-context-css-containment", "focus-trap-inert-modal-dialog", "xss-csp-trusted-types-sanitization", "web-components"],
    promptRule: "Use Shadow DOM for genuine third-party or cross-framework style isolation, expose CSS custom properties and ::part() hooks, and keep ARIA ID references inside one root.",
    promptAvoid: "splitting ARIA ID references across shadow boundaries or shipping SSR Web Components without Declarative Shadow DOM.",
    demoConfig: {
      archetype: "tree-hierarchy-split",
      caption: "What crosses a Shadow DOM boundary and what stops at it. Encapsulation protects widget markup from hostile host CSS, but also blocks global resets and cross-root ARIA ID refs.",
      modes: [
        {
          id: "isolated",
          label: "Embeddable widget in Shadow DOM",
          rollup: "none",
          root: {
            label: "Host page (light DOM)",
            value: "button { color: red !important }",
            children: [
              { label: "Host global CSS selector", value: "blocked at shadow boundary", badge: "isolated" },
              { label: "--brand-accent custom property", value: "inherits through boundary", badge: "theming hook" },
              {
                label: "#shadow-root (open)",
                value: "adoptedStyleSheets + internal DOM",
                children: [
                  { label: "label + input pair", value: "same root: aria-labelledby resolves" },
                  { label: "button[part=submit]", value: "host styles via ::part(submit)" }
                ]
              }
            ]
          },
          reconciliationNote: "Host !important rules cannot corrupt internal buttons, while CSS variables and ::part() provide a controlled public styling API."
        },
        {
          id: "broken-aria",
          label: "Split light/shadow ARIA & no DSD",
          rollup: "none",
          root: {
            label: "Host page (light DOM)",
            value: "<label for='email'> + <my-input>",
            children: [
              { label: "Cross-root id='email' lookup", value: "fails across shadow boundary", badge: "a11y bug" },
              { label: "SSR initial paint", value: "unupgraded custom element collapses to 0px", badge: "CLS flash" },
              {
                label: "#shadow-root (client-only)",
                value: "mounts 400 ms later on JS upgrade",
                children: [
                  { label: "internal <input id='email'>", value: "unnamed to screen readers" }
                ]
              }
            ]
          },
          reconciliationNote: "Without Declarative Shadow DOM and same-root ARIA (or ElementInternals), SSR flashes unstyled markup and form labels silently disconnect."
        }
      ]
    }
  },
  {
    slug: "request-race-abort-controller",
    term: "Request race conditions & AbortController",
    aka: ["AbortController", "stale request race", "out-of-order responses", "fetch cancellation", "request sequencing"],
    domain: "frontend-ui-engineering",
    short: "Cancel or discard superseded async requests so a slow earlier response never overwrites a newer user query.",
    definition: "Network responses do not always arrive in the order requests were sent: when a user types into a search box or switches filter tabs quickly, an earlier slow request for an old query can resolve after a faster newer request and overwrite fresh UI with stale results. Aborting an in-flight fetch can save bandwidth, but the server may keep working. Check a request sequence counter or cleanup flag before updating state to discard stale results. Cancellation must treat AbortError as an expected control-flow outcome rather than flashing an error banner to the user.",
    voiceLineage: {
      primaryVoice: "Dan Abramov · Async UI State",
      voiceId: "abramov-comeau",
      traditionNote: "Draws directly from the effect-cleanup mental model where every async subscription or fetch paired with state must tear down or ignore stale completions when inputs change."
    },
    typicalValues: [
      "Pair AbortController.abort() with a cleanup guard to cancel pending fetches and block stale state commits.",
      "Check err.name === 'AbortError' before setting error state; a timeout raises TimeoutError and should still show.",
      "Combine with AbortSignal.timeout(ms) and AbortSignal.any() to bound both user cancellation and network hangs."
    ],
    implementationNotes: [
      "Create a fresh AbortController per effect or query transition, pass controller.signal to fetch, and call controller.abort() on cleanup.",
      "When using a library or RPC client without native signal support, guard state commits with a boolean ignore flag or monotonic request id.",
      "Ignore AbortError in catch blocks so intentional cancellation never triggers error toasts or retries.",
      "Prefer a keyed client query cache (such as TanStack Query) for server reads, passing its provided signal into your fetcher."
    ],
    antiPatterns: [
      "Calling setResults(data) unconditionally after await fetch() inside a keystroke handler or effect.",
      "Assuming debouncing alone eliminates race conditions; two debounced requests can still resolve out of order.",
      "Showing an error banner whenever fetch rejects with AbortError after the user typed another character.",
      "Sharing one AbortController instance across unrelated components or requests."
    ],
    triggerPhrases: [
      "old search results overwrite new ones",
      "fetch race condition in react",
      "cancel previous fetch request",
      "abortcontroller cleanup in useeffect",
      "out of order api responses in ui",
      "aborterror shows error banner"
    ],
    companionTerms: ["debouncing-throttling-input-scheduling", "ui-state-machines"],
    relatedTerms: ["client-cache-stale-while-revalidate", "derived-state-vs-effect-sync", "url-as-source-of-truth-state"],
    promptRule: "Pass an AbortController signal to fetch, abort superseded requests on cleanup, guard state updates and ignore AbortError in error UI.",
    promptAvoid: "unconditional setState after await fetch or relying solely on debounce to prevent out-of-order responses.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "User switches filter from All (slow, 700 ms) to Active (fast, 120 ms). Without cancellation or a state guard, the slow All response lands last and corrupts the Active view.",
      nodes: [
        { id: "req1", label: "GET ?status=all", layer: "Request 1", defaultLatencyMs: 700 },
        { id: "req2", label: "GET ?status=active", layer: "Request 2", defaultLatencyMs: 120 },
        { id: "guard", label: "AbortController / signal", layer: "Client" },
        { id: "state", label: "visible results list", layer: "UI" }
      ],
      edges: [
        { from: "req1", to: "guard" },
        { from: "req2", to: "guard" },
        { from: "guard", to: "state" }
      ],
      scenarios: [
        {
          id: "racy",
          label: "No cancellation or guard (last arrival wins)",
          nodeStates: { req1: "degraded", req2: "healthy", guard: "skipped", state: "failed" },
          summaryMetric: { label: "Rendered rows under Active tab", value: "stale All rows (overwritten at 700 ms)" },
          explanation: "Active renders correctly at 120 ms, then the slow All response finishes at 700 ms and silently replaces the table."
        },
        {
          id: "aborted",
          label: "AbortController on filter change",
          nodeStates: { req1: "skipped", req2: "healthy", guard: "healthy", state: "healthy" },
          summaryMetric: { label: "Rendered rows under Active tab", value: "Active rows (Request 1 aborted)" },
          explanation: "Switching tabs aborts Request 1 immediately; AbortError is ignored and Request 2 owns the view."
        },
        {
          id: "abort-toast-bug",
          label: "Aborted without ignoring AbortError",
          nodeStates: { req1: "skipped", req2: "healthy", guard: "degraded", state: "degraded" },
          summaryMetric: { label: "Rendered UI", value: "false error banner on valid switch" },
          explanation: "Request 1 was cancelled cleanly, but the catch block treated AbortError as a network failure and wiped out the screen."
        }
      ]
    }
  },
  {
    slug: "normalized-client-cache",
    term: "Normalized client cache",
    aka: ["normalized cache", "entity store", "byId lookup table", "Apollo InMemoryCache", "relational client state"],
    domain: "frontend-ui-engineering",
    short: "Store each server entity once by stable ID and let views reference IDs, so one update stays consistent everywhere.",
    definition: "A normalized client cache stores domain records in flat dictionaries keyed by type and ID (such as usersById and issuesById) while lists, filters and detail panes store only arrays of IDs referencing that single record. When a user renames a project, toggles an assignee or receives a WebSocket patch, mutating one normalized entry immediately updates every sidebar, table row and detail drawer without hunting through nested response trees. Document-level query caches (keyed by endpoint) are simpler for mostly independent pages; normalized caches earn their complexity when the same mutable entities appear across multiple simultaneous views.",
    voiceLineage: {
      primaryVoice: "John Ousterhout · Client State Design",
      voiceId: "ousterhout-fowler",
      traditionNote: "Applies database normalization and single-source-of-truth design to client memory, eliminating duplicated state copies that drift out of sync across screens."
    },
    typicalValues: [
      "Entity key format: `${typename}:${id}` stored in a flat Map or Record with O(1) lookup.",
      "Document query cache suits CRUD apps with isolated views; normalized cache suits collaborative workspaces like issue trackers or chat.",
      "Garbage-collect unreferenced entities on TTL or route eviction so long-lived tabs do not leak memory."
    ],
    implementationNotes: [
      "Decide explicitly between document caching (invalidate query keys) and normalized entity caching before mixing both haphazardly.",
      "Merge partial entity updates carefully so a lightweight list payload does not wipe out detail-only fields on the same entity.",
      "Use stable global IDs and explicit __typename keys so two different resource types with integer ID 42 never collide.",
      "Pair normalized entity writes with list-membership updates (inserts, deletes, sort-order changes) because mutating an entity does not automatically re-filter list IDs."
    ],
    antiPatterns: [
      "Duplicating full user or ticket objects inside five nested React states and manually patching each array on edit.",
      "Overwriting a full normalized entity with a sparse summary response, deleting fields needed by open components.",
      "Building a custom normalized cache for a simple marketing or CRUD app where query-key invalidation takes five lines.",
      "Forgetting cache eviction or pagination merge rules so memory grows unbounded across a day-long session."
    ],
    triggerPhrases: [
      "updating item in modal doesnt update table and sidebar",
      "normalized cache vs query cache",
      "duplicate entity state across components",
      "byId entity store pattern",
      "partial response overwrites cached fields",
      "keep entity consistent across multiple views"
    ],
    companionTerms: ["client-cache-stale-while-revalidate", "optimistic-ui-updates"],
    relatedTerms: ["offline-first-optimistic-sync-queue", "derived-state-vs-effect-sync", "rest-graphql-rpc-tradeoffs"],
    promptRule: "Use a normalized entity cache keyed by type and ID when the same mutable records render across multiple concurrent views; otherwise prefer keyed document caching with invalidation.",
    promptAvoid: "copying nested server objects into multiple local states or overwriting full entities with sparse payloads.",
    demoConfig: {
      archetype: "tree-hierarchy-split",
      caption: "Renaming Issue #42 while it appears in the board card, sidebar recent list and detail header. Nested query copies drift; a normalized entity store updates all three views from one record.",
      modes: [
        {
          id: "denormalized",
          label: "Denormalized per-view copies",
          rollup: "none",
          root: {
            label: "Client state after rename in drawer",
            value: "3 separate copies of Issue #42",
            children: [
              { label: "detailDrawer.issue", value: "title: Fix login timeout", badge: "updated" },
              { label: "boardColumns[0].cards[2]", value: "title: Login bug", badge: "stale copy" },
              { label: "sidebar.recentItems[0]", value: "title: Login bug", badge: "stale copy" }
            ]
          },
          reconciliationNote: "Each view cloned its own JSON tree from a different endpoint, so patching one leaves two visible screens contradicting it."
        },
        {
          id: "normalized",
          label: "Normalized entity store + ID refs",
          rollup: "none",
          root: {
            label: "entities['Issue:42']",
            value: "{ id: 42, title: 'Fix login timeout' }",
            children: [
              { label: "detailDrawer", value: "reads ref Issue:42", badge: "in sync" },
              { label: "boardColumns[0]", value: "ids: ['Issue:18', 'Issue:42']", badge: "in sync" },
              { label: "sidebar.recent", value: "ids: ['Issue:42', 'Issue:9']", badge: "in sync" }
            ]
          },
          reconciliationNote: "One merge into entities['Issue:42'] updates every subscribed view atomically with zero duplicate objects."
        }
      ]
    }
  },
  {
    slug: "url-as-source-of-truth-state",
    term: "URL state",
    aka: ["searchParams state", "deep-linkable UI", "shareable filter state", "router state"],
    domain: "frontend-ui-engineering",
    short: "Keep shareable view state—filters, sort, pagination and tabs—in URL parameters instead of ephemeral memory.",
    definition: "Keeping navigation-relevant state—search queries, active filters, sort order, pagination cursors and selected tabs—in the URL makes every view bookmarkable, shareable across teammates, resilient to reloads and naturally integrated with browser Back and Forward history. Separating URL state from ephemeral local state (such as unsaved draft text, hover state or tooltip visibility) avoids both brittle reload resets and noisy history pollution. Schema-validating query parameters on read prevents broken bookmarks or malformed hand-edited links from crashing the view.",
    voiceLineage: {
      primaryVoice: "Dan Abramov · State Architecture",
      voiceId: "abramov-comeau",
      traditionNote: "Applies the single-source-of-truth principle to the browser address bar itself, treating URL search parameters as canonical state rather than syncing them back and forth with local useState."
    },
    typicalValues: [
      "Use history.replaceState for rapid keystroke/slider updates; use pushState for discrete navigation steps like tab or page changes.",
      "Keep URLs concise and under ~2,000 characters; persist complex multi-kilobyte saved views server-side by ID.",
      "Validate and coerce every search param against defaults on read so invalid values degrade cleanly."
    ],
    implementationNotes: [
      "Read filters and pagination directly from URL searchParams instead of mirroring them into local React state with synchronization effects.",
      "Parse searchParams through a typed schema (for example Zod or nuqs) with safe fallbacks for missing or invalid enums.",
      "Omit default values from the query string so clean views keep clean URLs.",
      "Use replace for incremental search typing so hitting Back leaves the page instead of undoing one character at a time."
    ],
    antiPatterns: [
      "Storing table filters, date ranges and page numbers only in useState, so refreshing or sharing a link resets the view.",
      "Pushing a new browser history entry on every keystroke, trapping users behind 20 Back presses.",
      "Mirroring URL params into useState and syncing both directions with two effects that loop or drift.",
      "Stuffing unbounded JSON blobs or sensitive PII tokens directly into query strings."
    ],
    triggerPhrases: [
      "sharing link loses selected filters",
      "back button resets table pagination",
      "sync searchparams with react state",
      "store filter state in url",
      "back button undoes one letter at a time",
      "deep link into modal or tab"
    ],
    companionTerms: ["derived-state-vs-effect-sync", "bfcache-back-forward-cache"],
    relatedTerms: ["progressive-enhancement-html-first", "request-race-abort-controller", "normalized-client-cache", "state-management"],
    promptRule: "Keep shareable view state (filters, sort, page, tab) directly in validated URL searchParams, using replace for rapid edits and push for discrete steps.",
    promptAvoid: "duplicating URL params into local useState via effects, pushing history on every keystroke, or putting secrets in query strings.",
    demoConfig: {
      archetype: "architecture-tradeoff-dial",
      caption: "Where to place UI state across four storage tiers. Compare shareability, reload survival, high-frequency edit cost and payload size.",
      axes: ["Shareable & deep-linkable", "Survives reload & Back", "High-frequency keystroke speed", "Large/private payload safety"],
      options: [
        { id: "local-state", label: "Component memory (useState)", scores: [5, 10, 100, 95], bestFor: "Hover states, open popovers, unsaved form input and animation frames.", avoidWhen: "Users expect to share links, reload or use the Back button." },
        { id: "url-params", label: "URL searchParams", scores: [100, 95, 65, 25], bestFor: "Filters, sort order, search query, pagination cursor and active tab.", avoidWhen: "Sensitive PII, tokens or multi-kilobyte draft documents." },
        { id: "web-storage", label: "localStorage / IndexedDB", scores: [10, 90, 80, 75], bestFor: "User preferences (sidebar width, theme) and offline draft buffers.", avoidWhen: "Links teammates need to open to see the exact same view." },
        { id: "server-view", label: "Server-saved view ID in URL", scores: [95, 95, 45, 98], bestFor: "Complex saved dashboards, SQL queries and large filter sets shared across teams.", avoidWhen: "Simple ad-hoc filters where a round trip to save a view adds friction." }
      ],
      presets: [
        { id: "catalog-filters", label: "Storefront facet filters & sort", recommendedOptionId: "url-params", rationale: "Shoppers share links, open tabs and hit Back constantly; compact query params handle all three." },
        { id: "bi-saved-view", label: "Complex 30-filter analytics report", recommendedOptionId: "server-view", rationale: "Persisting the configuration server-side behind a short URL ID keeps links shareable without URL length limits or leaking private filters." },
        { id: "draft-editor", label: "Unsaved comment textarea draft", recommendedOptionId: "local-state", rationale: "Keystroke-level ephemeral UI state does not belong in browser history or the address bar." }
      ]
    }
  },
  {
    slug: "derived-state-vs-effect-sync",
    term: "Derived state",
    aka: ["You Might Not Need an Effect", "redundant state", "effect waterfall", "computed during render"],
    domain: "frontend-ui-engineering",
    short: "Compute values derivable from props or state directly during render instead of copying them into state via effects.",
    definition: "Whenever a value can be computed from existing props or state—such as a filtered list, full name, cart subtotal or validation summary—storing a separate copy in state and syncing it inside an effect guarantees an extra render with stale data on every change. Computing derived values directly during render (memoizing only when profiling proves an expensive computation) keeps state minimal, eliminates out-of-sync flashes and removes cascading effect chains. Effects belong strictly at the boundary with external systems such as network requests, DOM observers, timers or third-party widgets.",
    voiceLineage: {
      primaryVoice: "Dan Abramov · React State",
      voiceId: "abramov-comeau",
      traditionNote: "Core lesson of the declarative React mental model: keep the minimal canonical state and derive everything else synchronously during render rather than imperatively patching copies in effects."
    },
    typicalValues: [
      "Zero useEffect hooks whose only job is calling setState from props or other state.",
      "Resetting child state on entity change: pass key={entityId} instead of a prop-watching reset effect.",
      "Reserve useMemo for measurably slow derivations (> 1–2 ms) or referential stability required by a memoized child."
    ],
    implementationNotes: [
      "Audit every useEffect: if it does not synchronize with an external system (network, DOM, subscription, browser API), remove it and compute in render or an event handler.",
      "Move user-triggered side effects (like POSTing a form or showing a toast) into the event handler that caused them, not an effect watching state.",
      "Store minimal canonical IDs (selectedId) instead of duplicating whole objects (selectedItem) that go stale when the list updates.",
      "Use React key props on subtrees when changing an entity should discard all local draft state cleanly in one pass."
    ],
    antiPatterns: [
      "useEffect(() => setFiltered(items.filter(...)), [items, query]), causing a stale frame and double render on every keystroke.",
      "Chaining three effects where state A updates state B which updates state C.",
      "Resetting form fields inside useEffect([userId]) instead of keying the form by userId.",
      "Firing a purchase POST request from an effect watching a boolean submitted flag, risking duplicate submits on remount."
    ],
    triggerPhrases: [
      "useeffect infinite loop",
      "double render when syncing props to state",
      "component flashes old data for one frame",
      "you might not need an effect",
      "reset child component state when prop changes",
      "derived state in react"
    ],
    companionTerms: ["reconciliation-virtual-dom", "url-as-source-of-truth-state"],
    relatedTerms: ["ui-state-machines", "request-race-abort-controller", "error-boundaries-graceful-recovery", "state-management"],
    promptRule: "Compute every derivable value during render, trigger action side effects in event handlers, and reserve effects solely for external system synchronization.",
    promptAvoid: "copying props or filtered lists into state via useEffect, or chaining state-sync effects.",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "Four common UI patterns implemented with effect synchronization versus direct render derivation and event handlers. Effect syncing creates stale frames, extra commits and double-fire bugs.",
      rowLabels: ["Filtered search list", "Cart subtotal", "Reset form on user switch", "Submit order notification"],
      colLabels: ["Render passes", "Stale frame visible?", "External system?", "Verdict"],
      colorScale: "status",
      modes: [
        {
          id: "effect-sync",
          label: "Copied state + useEffect sync",
          cells: [
            [
              { value: 0, display: "2 passes", detail: "Renders with old filteredItems, commits, then effect calls setFilteredItems.", state: "warn" },
              { value: 0, display: "yes (1 frame)", detail: "User briefly sees results for the previous query.", state: "warn" },
              { value: 0, display: "no", detail: "Pure in-memory array filtering needs no effect.", state: "warn" },
              { value: 0, display: "redundant state", detail: "Double work and visible flicker.", state: "warn" }
            ],
            [
              { value: 0, display: "2 passes", detail: "Effect recalculates total and triggers a second render.", state: "warn" },
              { value: 0, display: "yes (old total)", detail: "Line items update one frame before the total.", state: "warn" },
              { value: 0, display: "no", detail: "Arithmetic sum of cart items is pure.", state: "warn" },
              { value: 0, display: "drift risk", detail: "Total can disagree with line items.", state: "warn" }
            ],
            [
              { value: 0, display: "2 passes", detail: "Renders previous user's draft text for one frame before effect clears it.", state: "warn" },
              { value: 0, display: "yes (data leak)", detail: "User A's draft flashes on User B's profile.", state: "warn" },
              { value: 0, display: "no", detail: "Lifecycle reset belongs to React key identity.", state: "warn" },
              { value: 0, display: "stale flash", detail: "Error-prone as form fields grow.", state: "warn" }
            ],
            [
              { value: 0, display: "re-fires on remount", detail: "StrictMode or route remount replays effect if flag stays true.", state: "warn" },
              { value: 0, display: "duplicate toast", detail: "Notification fires again without a new click.", state: "warn" },
              { value: 1, display: "event action", detail: "Caused by a click, not by mounting the view." },
              { value: 0, display: "wrong lifecycle", detail: "Belongs in onSubmit handler.", state: "warn" }
            ]
          ],
          summaryReadout: { label: "Patterns with zero stale frames", value: "0 of 4" }
        },
        {
          id: "derived",
          label: "Derived in render + key + event handler",
          cells: [
            [
              { value: 1, display: "1 pass", detail: "const filtered = items.filter(...) runs inline during render." },
              { value: 1, display: "no", detail: "Query and filtered results always commit together." },
              { value: 1, display: "no effect needed", detail: "Zero extra state or cleanup." },
              { value: 1, display: "clean", detail: "Single source of truth." }
            ],
            [
              { value: 1, display: "1 pass", detail: "const total = items.reduce(...) computes synchronously." },
              { value: 1, display: "no", detail: "Cart total can never disagree with items." },
              { value: 1, display: "no effect needed", detail: "Zero synchronization code." },
              { value: 1, display: "clean", detail: "Impossible to go stale." }
            ],
            [
              { value: 1, display: "1 pass", detail: "<ProfileForm key={userId} /> mounts clean initial state immediately." },
              { value: 1, display: "no", detail: "Previous user's draft is never painted on the new user." },
              { value: 1, display: "no effect needed", detail: "React resets the entire subtree automatically." },
              { value: 1, display: "clean", detail: "Scales to any number of fields." }
            ],
            [
              { value: 1, display: "exact once per click", detail: "Toast and POST execute directly inside handleSubmit." },
              { value: 1, display: "no", detail: "Never replays on StrictMode or tab re-entry." },
              { value: 1, display: "event handler", detail: "Tied directly to user intent." },
              { value: 1, display: "clean", detail: "Predictable and idempotent." }
            ]
          ],
          summaryReadout: { label: "Patterns with zero stale frames", value: "4 of 4" }
        }
      ]
    }
  },
  {
    slug: "suspense-waterfall-elimination",
    term: "Request waterfall",
    aka: ["render-as-you-fetch", "fetch-on-render", "parallel data prefetching", "route loaders"],
    domain: "frontend-ui-engineering",
    short: "Start independent data and code fetches in parallel at the route boundary instead of chaining them component by component.",
    definition: "A frontend request waterfall happens when a parent component fetches data, mounts a child only after resolving, and the child then initiates its own fetch—turning three independent 250 ms requests into a 750 ms serial chain. The same trap occurs with sequential awaits in Server Components or nested Suspense boundaries whose child queries are only triggered when the child renders. Eliminating waterfalls means hoisting data requirements to route loaders, kicking off promises in parallel via Promise.all or preloading before rendering, and adopting render-as-you-fetch so code and data download concurrently.",
    voiceLineage: {
      primaryVoice: "Dan Abramov · Data Fetching",
      voiceId: "abramov-comeau",
      traditionNote: "Rooted in the render-as-you-fetch pattern that decouples when a request starts from when a component mounts, turning serial render trees into parallel network graphs."
    },
    typicalValues: [
      "Three nested 250 ms serial fetches take 750 ms; hoisted in parallel they finish in ~250 ms.",
      "Co-locate data requirements statically (route loaders, GraphQL fragments or preloaders) so navigation starts every fetch at t = 0.",
      "Inspect the browser Network waterfall tab for staircase patterns where each bar begins only when the prior one ends."
    ],
    implementationNotes: [
      "Initiate all independent requests concurrently with Promise.all or kick off promises before awaiting the first one.",
      "Use route-level loaders or prefetch-on-intent so data fetching begins in parallel with lazy route chunk downloads.",
      "In Server Components, avoid awaiting a parent query before passing down promises for independent child queries.",
      "Batch small related reads on the server or via a BFF endpoint when round-trip latency dominates on mobile networks."
    ],
    antiPatterns: [
      "Fetch-on-render inside nested useEffect hooks where Child cannot even start fetching until Parent finishes.",
      "Sequential `const a = await getA(); const b = await getB();` when B does not depend on A.",
      "Lazy-loading a route component that only starts fetching its data after the JS chunk downloads, parses and mounts.",
      "Putting every Suspense boundary in a nested parent-child chain instead of sibling boundaries with parallel promises."
    ],
    triggerPhrases: [
      "network waterfall in react app",
      "nested components fetch data sequentially",
      "page takes 2 seconds because of chained requests",
      "render as you fetch vs fetch on render",
      "parallel data loading with suspense",
      "eliminate client request waterfall"
    ],
    companionTerms: ["streaming-ssr-suspense-boundaries", "module-preload-critical-rendering-path"],
    relatedTerms: ["react-server-components-boundary", "speculative-prefetching-preloading", "n-plus-one-query-problem"],
    promptRule: "Start independent data and route-chunk fetches in parallel at navigation or before awaiting, avoiding nested fetch-on-render chains.",
    promptAvoid: "serial nested useEffect fetches and unnecessary sequential awaits for independent queries.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "Loading a workspace page needing User (180 ms), Projects (260 ms) and Activity (240 ms). Fetch-on-render serializes them into 680 ms; hoisting starts all three at navigation.",
      nodes: [
        { id: "nav", label: "route navigation", layer: "Trigger" },
        { id: "user", label: "GET /me", layer: "API", defaultLatencyMs: 180 },
        { id: "proj", label: "GET /projects", layer: "API", defaultLatencyMs: 260 },
        { id: "act", label: "GET /activity", layer: "API", defaultLatencyMs: 240 },
        { id: "ready", label: "page interactive", layer: "UI" }
      ],
      edges: [
        { from: "nav", to: "user" },
        { from: "nav", to: "proj" },
        { from: "nav", to: "act" },
        { from: "user", to: "ready" },
        { from: "proj", to: "ready" },
        { from: "act", to: "ready" }
      ],
      scenarios: [
        {
          id: "waterfall",
          label: "Nested fetch-on-render (serial)",
          nodeStates: { nav: "healthy", user: "healthy", proj: "degraded", act: "failed", ready: "failed" },
          summaryMetric: { label: "Total wait to full page", value: "680 ms (180 + 260 + 240)" },
          explanation: "Projects waits for User to render, and Activity waits for Projects to render, forming a three-step staircase."
        },
        {
          id: "parallel",
          label: "Route loader parallel prefetch",
          nodeStates: { nav: "healthy", user: "healthy", proj: "healthy", act: "healthy", ready: "healthy" },
          summaryMetric: { label: "Total wait to full page", value: "260 ms (max of 3 parallel calls)" },
          explanation: "All three requests launch at t = 0 alongside the route chunk, cutting total wait time by more than 60%."
        }
      ]
    }
  },
  {
    slug: "websocket-sse-client-reconnection",
    term: "WebSocket & SSE client reconnection",
    aka: ["WebSocket reconnect", "SSE Last-Event-ID", "realtime client recovery", "heartbeat ping-pong", "thundering herd reconnect"],
    domain: "frontend-ui-engineering",
    short: "Reconnect dropped streams with jittered backoff, heartbeats and cursor replay, plus a snapshot when the gap is too old.",
    definition: "Long-lived browser connections over WebSockets or Server-Sent Events drop routinely on laptop sleep, mobile handoffs, proxy idle timeouts and deploys, and silent half-open TCP sockets often never fire an immediate close event. A resilient client pairs application-level heartbeats with capped exponential backoff plus full jitter—so thousands of clients dropped by one server restart do not hammer the backend simultaneously—and requests server replay via SSE Last-Event-ID or a WebSocket sequence cursor. When the gap is too old to replay or the page resumes from background sleep, the client must fall back to a full snapshot resync instead of silently leaving UI state drifted.",
    voiceLineage: {
      primaryVoice: "Google SRE · Client Resilience",
      voiceId: "hightower-google-sre",
      traditionNote: "Brings distributed-systems failure discipline into browser clients, treating every persistent connection as ephemeral and bounding reconnect storms with jitter and explicit resync semantics."
    },
    typicalValues: [
      "Backoff schedule: 1 s base, 2x multiplier, 30–60 s cap, with full random jitter.",
      "Heartbeat ping/pong interval: 15–30 s with a 5–10 s pong timeout to detect silent zombie sockets.",
      "Pause or cleanly close sockets on pagehide/offline and trigger an immediate jittered reconnect on online/pageshow."
    ],
    implementationNotes: [
      "Prefer SSE for one-way streams, served over HTTP/2. Set `id:` on each event so EventSource sends Last-Event-ID on reconnect; a newly created EventSource needs the cursor in its URL. The server must retain and replay missed events.",
      "Track the last processed event sequence number and pass it on reconnect; if the server reports a cursor gap, refetch the full state snapshot.",
      "Detect zombie connections with application heartbeats because navigator.onLine and TCP close events miss silent carrier drops.",
      "Surface subtle connection states (live, reconnecting, offline) so users know whether displayed data is real time."
    ],
    antiPatterns: [
      "Reconnecting immediately in a fixed 1-second loop on close, creating a synchronized thundering herd after every deploy.",
      "Assuming WebSocket onclose fires promptly when Wi-Fi drops, leaving the UI stuck claiming Connected forever.",
      "Reconnecting without replaying missed events or refetching state, silently losing messages sent during a 20-second tunnel.",
      "Opening a second socket on mount without closing the first, causing duplicated live updates."
    ],
    triggerPhrases: [
      "websocket disconnects silently on mobile",
      "all clients reconnect at once after deploy",
      "missed messages while websocket was reconnecting",
      "sse vs websocket reconnection",
      "detect zombie websocket in browser",
      "realtime feed stops updating after laptop sleep"
    ],
    companionTerms: ["offline-first-optimistic-sync-queue", "bfcache-back-forward-cache"],
    relatedTerms: ["exponential-backoff-jitter", "streaming-sse-perceived-latency", "ui-state-machines"],
    promptRule: "Pair realtime browser streams with heartbeat liveness checks, capped jittered backoff, cursor replay and snapshot fallback on gaps.",
    promptAvoid: "fixed-interval reconnect loops, trusting navigator.onLine alone, and reconnecting without catching up missed state.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "A live order board after a 15-second deploy restart. Fixed retries storm the server and drop missed events; jittered backoff with server replay from Last-Event-ID recovers seamlessly.",
      nodes: [
        { id: "drop", label: "socket drop / zombie", layer: "Network" },
        { id: "detect", label: "heartbeat timeout", layer: "Client", defaultLatencyMs: 5000 },
        { id: "backoff", label: "jittered backoff", layer: "Client" },
        { id: "replay", label: "cursor replay / resync", layer: "Server" },
        { id: "ui", label: "live board state", layer: "UI" }
      ],
      edges: [
        { from: "drop", to: "detect" },
        { from: "detect", to: "backoff" },
        { from: "backoff", to: "replay" },
        { from: "replay", to: "ui" }
      ],
      scenarios: [
        {
          id: "naive-retry",
          label: "Fixed 1 s retry, no cursor replay",
          nodeStates: { drop: "failed", detect: "skipped", backoff: "failed", replay: "skipped", ui: "failed" },
          summaryMetric: { label: "Recovery result", value: "50k simultaneous reconnects · 14 missed events" },
          explanation: "Every client hammers the restarted server at the exact same second, and events emitted during the outage never appear."
        },
        {
          id: "resilient",
          label: "Heartbeat + jittered backoff + cursor replay",
          nodeStates: { drop: "degraded", detect: "healthy", backoff: "healthy", replay: "replaying", ui: "healthy" },
          summaryMetric: { label: "Recovery result", value: "spread over 1–8 s · 0 missed events" },
          explanation: "Heartbeat detects the dead link, jitter spreads reconnect load, and the server uses Last-Event-ID to replay all 14 missed updates in order."
        },
        {
          id: "gap-fallback",
          label: "Long offline gap (> replay buffer)",
          nodeStates: { drop: "degraded", detect: "healthy", backoff: "healthy", replay: "degraded", ui: "healthy" },
          summaryMetric: { label: "Recovery result", value: "Cursor-expired event leads to full snapshot resync" },
          explanation: "The server signals the cursor fell off the replay window, so the client cleanly replaces state from a fresh GET snapshot."
        }
      ]
    }
  },
  {
    slug: "offline-first-optimistic-sync-queue",
    term: "Offline-first sync",
    aka: ["offline-first", "mutation outbox queue", "IndexedDB sync", "local-first", "offline mutation queue"],
    domain: "frontend-ui-engineering",
    short: "Persist user mutations into a durable local queue with idempotency keys and drain them in order when connectivity returns.",
    definition: "An offline-first client writes user edits to durable local storage such as IndexedDB immediately and appends each intent to a persistent mutation queue—essentially a client-side outbox—rather than failing when the network drops. A background sync worker drains queued mutations in causal order once connectivity returns, attaching a stable client-generated idempotency key to every mutation so retries after uncertain timeouts never duplicate records on the server. Honest offline UX also requires explicit conflict resolution rules (server timestamps, version checks or CRDT merges) and clear pending/failed sync indicators so edits are never silently discarded.",
    voiceLineage: {
      primaryVoice: "Martin Fowler · Client Sync Architecture",
      voiceId: "ousterhout-fowler",
      traditionNote: "Adapts reliable messaging and outbox architecture to browser storage, decoupling local user progress from intermittent mobile and Wi-Fi links."
    },
    typicalValues: [
      "Persist queue items in IndexedDB (not in-memory arrays) so mutations survive tab reloads and crashes.",
      "Every queued mutation carries a UUID idempotencyKey, createdAt timestamp and baseVersion.",
      "Surface three explicit states per record: synced, pending sync, and conflict/needs attention."
    ],
    implementationNotes: [
      "Store mutations as an append-only IndexedDB queue and replay them sequentially per entity to preserve causal ordering.",
      "Send a stable client-generated Idempotency-Key header on every queued request and deduplicate on the backend.",
      "Use optimistic concurrency (ETag or version number) so stale offline edits surface a merge or conflict prompt instead of silently clobbering newer server data.",
      "Distinguish transient network errors (keep in queue and retry with backoff) from permanent 4xx validation rejections (park in a dead-letter UI state)."
    ],
    antiPatterns: [
      "Keeping the offline queue only in React state, losing every queued edit when the user refreshes the tab.",
      "Replaying mutations in parallel without ordering guarantees, letting an older edit overwrite a newer delete.",
      "Retrying offline POSTs without idempotency keys, creating duplicate invoices or comments on flaky networks.",
      "Silently dropping failed offline mutations after 3 retries without telling the user."
    ],
    triggerPhrases: [
      "app loses user edits when wifi drops",
      "queue mutations offline in indexeddb",
      "offline first sync architecture web",
      "replay failed requests when back online",
      "handle conflicts after offline edits",
      "local first client mutation queue"
    ],
    companionTerms: ["optimistic-ui-updates", "websocket-sse-client-reconnection"],
    relatedTerms: ["normalized-client-cache", "api-idempotency-keys", "web-workers-off-main-thread"],
    promptRule: "Persist offline mutations in an ordered IndexedDB queue with stable idempotency keys, version checks and visible pending/conflict states.",
    promptAvoid: "in-memory-only queues, unordered parallel replay, or silent drops on sync failure.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "Field inspector completes a checklist in an elevator with no signal. Durable IndexedDB queuing with idempotency keys preserves every edit and resolves version conflicts cleanly.",
      nodes: [
        { id: "edit", label: "offline edit", layer: "UI" },
        { id: "idb", label: "IndexedDB queue", layer: "Local storage" },
        { id: "drain", label: "ordered sync worker", layer: "Network" },
        { id: "server", label: "idempotent API + version check", layer: "Server" },
        { id: "status", label: "reconciled UI state", layer: "UI" }
      ],
      edges: [
        { from: "edit", to: "idb" },
        { from: "idb", to: "drain" },
        { from: "drain", to: "server" },
        { from: "server", to: "status" }
      ],
      scenarios: [
        {
          id: "memory-only",
          label: "In-memory queue + tab refresh",
          nodeStates: { edit: "healthy", idb: "skipped", drain: "failed", server: "skipped", status: "failed" },
          summaryMetric: { label: "Data durability", value: "3 edits permanently lost on reload" },
          explanation: "Because mutations were only held in React memory, refreshing the page while offline wiped them out."
        },
        {
          id: "durable-sync",
          label: "IndexedDB outbox + idempotency key",
          nodeStates: { edit: "healthy", idb: "healthy", drain: "replaying", server: "healthy", status: "healthy" },
          summaryMetric: { label: "Data durability", value: "3 of 3 synced · 0 duplicates" },
          explanation: "Edits survive reload in IndexedDB, replay in order once online, and deduplicate safely when one response times out."
        },
        {
          id: "version-conflict",
          label: "409 conflict on stale offline edit",
          nodeStates: { edit: "healthy", idb: "healthy", drain: "replaying", server: "degraded", status: "degraded" },
          summaryMetric: { label: "Conflict handling", value: "parked for user merge (no silent clobber)" },
          explanation: "Another teammate edited the same item while offline; the version check rejects a blind overwrite and shows a clear merge prompt."
        }
      ]
    }
  },
  {
    slug: "debouncing-throttling-input-scheduling",
    term: "Debouncing and throttling",
    aka: ["debounce", "throttle", "useDeferredValue", "startTransition", "input scheduling"],
    domain: "frontend-ui-engineering",
    short: "Match rate-limiting to intent: debounce trailing queries, throttle continuous gestures, and keep typed input unblocked.",
    definition: "High-frequency browser events such as typing, scrolling, pointer movement and window resizing can fire 60–120 times per second, overwhelming APIs or heavy render trees if handled naively on every event. Debouncing waits for a quiet gap before firing (ideal for search-as-you-type network queries), throttling caps execution to at most once per interval (ideal for scroll progress or drag telemetry), and frame-level scheduling via requestAnimationFrame or concurrent transitions (startTransition, useDeferredValue) keeps the controlled input instant while deferring expensive list re-renders. Choosing the wrong primitive either makes typing feel delayed or floods the backend with redundant requests.",
    voiceLineage: {
      primaryVoice: "Emil Kowalski · Responsive Input",
      voiceId: "kowalski-freiberg",
      traditionNote: "Treats input responsiveness as an immediate perceptual contract: keystrokes and pointer echoes must reflect on the very next frame while expensive derived work is scheduled cleanly."
    },
    typicalValues: [
      "Search API debounce: 150–300 ms trailing wait (always paired with AbortController).",
      "Visual scroll/resize updates: throttle to requestAnimationFrame (~16.7 ms) rather than arbitrary timers.",
      "Controlled input state: 0 ms delay; only debounce the network fetch or defer the heavy result list."
    ],
    implementationNotes: [
      "Never debounce the controlled input value itself; update the text box synchronously and debounce only the outbound query.",
      "Use requestAnimationFrame coalescing for scroll, resize and pointer-move visual updates so work runs at most once per frame.",
      "Prefer React startTransition or useDeferredValue over artificial timers for pure local filtering so fast devices update immediately without fixed lag.",
      "Flush or cancel pending debounce timers on unmount or explicit Enter submit so stale timers never fire late."
    ],
    antiPatterns: [
      "Debouncing the text input's onChange state so typed characters lag behind the keyboard by 300 ms.",
      "Firing an API search request on every single keystroke without debouncing or AbortController.",
      "Using a 500 ms debounce on a scroll or drag indicator so the UI freezes until the user stops moving.",
      "Leaving a trailing debounce timer running after form submission, triggering a duplicate stale search."
    ],
    triggerPhrases: [
      "debounce vs throttle",
      "search input fires too many api requests",
      "typing lags when filtering large list",
      "usedeferredvalue vs debounce",
      "throttle scroll handler with requestanimationframe",
      "cancel debounce on unmount"
    ],
    companionTerms: ["request-race-abort-controller", "main-thread-long-tasks-yielding"],
    relatedTerms: ["ime-composition-keyboard-handling", "pointer-events-touch-hit-targets", "core-web-vitals-lcp-inp-cls"],
    promptRule: "Keep text input updates synchronous, debounce outbound network queries (150–300 ms + AbortController), coalesce continuous visual events to rAF, and use transitions for heavy local renders.",
    promptAvoid: "debouncing controlled input state, firing unthrottled fetches per keystroke, or using timers for frame-synced visual tracking.",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "Comparing four input-handling tasks under naive unscheduled handlers versus the right scheduling primitive. Matching the primitive eliminates both lag and request floods.",
      rowLabels: ["Search autocomplete API", "Local 5,000-row table filter", "Drag / pointer follower", "Button double-click guard"],
      colLabels: ["Events in 1 s burst", "Work executions", "Input feel", "Right primitive"],
      colorScale: "status",
      modes: [
        {
          id: "unscheduled",
          label: "Naive / mismatched scheduling",
          cells: [
            [
              { value: 8, display: "8 keystrokes", detail: "User types 'checkout' in 1 second." },
              { value: 0, display: "8 API calls", detail: "Every character hits the backend and races.", state: "warn" },
              { value: 0, display: "flickering results", detail: "Out-of-order responses flash.", state: "warn" },
              { value: 0, display: "none (flood)", detail: "Needs trailing debounce + abort.", state: "warn" }
            ],
            [
              { value: 8, display: "8 keystrokes", detail: "User types a filter term." },
              { value: 0, display: "8 sync renders", detail: "Each render takes 90 ms on the main thread.", state: "warn" },
              { value: 0, display: "sluggish typing", detail: "Keystrokes queue behind 90 ms renders.", state: "warn" },
              { value: 0, display: "blocking sync", detail: "Needs startTransition / useDeferredValue.", state: "warn" }
            ],
            [
              { value: 120, display: "120 pointer events", detail: "High-polling mouse or touch screen." },
              { value: 0, display: "120 writes (or 0 until stop)", detail: "Either wastes work or freezes if debounced.", state: "warn" },
              { value: 0, display: "stutters / freezes", detail: "Never debounce continuous motion.", state: "warn" },
              { value: 0, display: "debounce (wrong)", detail: "Needs rAF coalescing.", state: "warn" }
            ],
            [
              { value: 2, display: "2 rapid clicks", detail: "User double-clicks Pay now." },
              { value: 0, display: "2 POST charges", detail: "Trailing debounce still lags first click.", state: "warn" },
              { value: 0, display: "double submit", detail: "Needs leading-edge lock / FSM.", state: "warn" },
              { value: 0, display: "trailing debounce", detail: "Wrong tool for mutations.", state: "warn" }
            ]
          ],
          summaryReadout: { label: "Interactions properly scheduled", value: "0 of 4" }
        },
        {
          id: "matched",
          label: "Intent-matched scheduling",
          cells: [
            [
              { value: 8, display: "8 keystrokes", detail: "Text input updates synchronously at 0 ms." },
              { value: 1, display: "1 API call", detail: "200 ms trailing debounce + AbortController." },
              { value: 1, display: "crisp & quiet", detail: "Instant echo, single clean search." },
              { value: 1, display: "trailing debounce", detail: "Fires once typing pauses (or on Enter)." }
            ],
            [
              { value: 8, display: "8 keystrokes", detail: "Input state stays urgent." },
              { value: 1, display: "interruptible renders", detail: "Deferred render abandons stale work automatically." },
              { value: 1, display: "instant keystrokes", detail: "Fast devices see zero artificial delay." },
              { value: 1, display: "useDeferredValue", detail: "Adapts to device speed without magic timers." }
            ],
            [
              { value: 120, display: "120 pointer events", detail: "Latest coordinates stored cheaply." },
              { value: 1, display: "60 frame commits", detail: "Coalesced to 1 transform write per display frame." },
              { value: 1, display: "locked 60 fps", detail: "Follows finger continuously with minimal latency." },
              { value: 1, display: "rAF throttle", detail: "Matches display refresh rate." }
            ],
            [
              { value: 2, display: "2 rapid clicks", detail: "First click transitions FSM to submitting." },
              { value: 1, display: "1 POST + idempotency", detail: "Second click ignored while in-flight." },
              { value: 1, display: "instant feedback", detail: "Zero artificial delay on the first click." },
              { value: 1, display: "leading lock / FSM", detail: "Immediate action, duplicate-proof." }
            ]
          ],
          summaryReadout: { label: "Interactions properly scheduled", value: "4 of 4" }
        }
      ]
    }
  },
  {
    slug: "focus-trap-inert-modal-dialog",
    term: "Modal focus management",
    aka: ["focus trap", "inert attribute", "native dialog showModal", "focus restoration"],
    domain: "frontend-ui-engineering",
    short: "Contain keyboard and screen-reader focus inside modals via showModal() or inert, and restore focus on close.",
    definition: "When a modal dialog opens, keyboard Tab navigation and screen-reader virtual cursors must be confined to the dialog while the background document becomes non-interactive, or users silently tab into hidden controls behind the backdrop. Opening a native HTML `<dialog>` via `showModal()` gives you the browser top layer, Escape dismissal, automatic inertness for background content and focus containment out of the box; custom dialogs must apply the HTML `inert` attribute to sibling roots and implement explicit focus trapping. On close, focus must always return to the triggering control (or a sensible fallback if that trigger was unmounted), and Escape should dismiss without breaking nested popovers.",
    voiceLineage: {
      primaryVoice: "Emil Kowalski · Accessible Overlays",
      voiceId: "kowalski-freiberg",
      traditionNote: "Treats overlay focus containment, Escape behavior and focus restoration as core mechanics of modal craft, preferring native top-layer and inert primitives over fragile JS hacks."
    },
    typicalValues: [
      "Native `<dialog>.showModal()` renders in the top layer and marks the rest of the document inert automatically.",
      "Move initial focus inside the dialog on open (first interactive control or, for long content, a heading with `tabindex=\"-1\"`) and restore it to the trigger on close.",
      "Always pair `inert` (not just `aria-hidden=\"true\"`) on background roots when building custom modals so Tab cannot reach hidden links."
    ],
    implementationNotes: [
      "Prefer `<dialog>` with `showModal()` (or a battle-tested primitive like Radix/React Aria) over hand-rolled div overlays.",
      "Ensure the dialog carries an accessible name via `aria-labelledby` pointing to its heading, plus `aria-describedby` for brief warning copy.",
      "Test destructive confirmation dialogs carefully: focus the safe cancel button or a heading with `tabindex=\"-1\"` rather than pre-focusing Delete.",
      "If the trigger element disappears after the modal action (such as deleting a row), explicitly move focus to the next row or parent container."
    ],
    antiPatterns: [
      "Rendering a modal with a dark backdrop div while leaving background buttons focusable via Tab and clickable by screen readers.",
      "Setting `aria-hidden=\"true\"` on background content without `inert`, leaving keyboard focus trapped behind the overlay.",
      "Dropping focus back to `document.body` when the modal closes so keyboard users must Tab through the whole page again.",
      "Calling `<dialog>.show()` instead of `showModal()`, which opens a non-modal dialog without inertness or backdrop."
    ],
    triggerPhrases: [
      "tab key escapes modal dialog",
      "how to trap focus inside modal",
      "native dialog showmodal vs custom modal",
      "inert attribute for modals",
      "focus lost after closing dialog",
      "screen reader reads background behind modal"
    ],
    companionTerms: ["aria-landmarks-keyboard-roving", "reduced-motion-accessible-focus"],
    relatedTerms: ["stacking-context-css-containment", "screen-reader-accessible-names", "aria-live-polite-vs-assertive"],
    promptRule: "Use `<dialog>.showModal()`, or `inert` background roots plus explicit focus trapping, to keep keyboard and assistive focus inside modals, and restore focus to the trigger on close.",
    promptAvoid: "div overlays without focus containment, aria-hidden without inert, or dropping focus to body on close.",
    demoConfig: {
      archetype: "schema-contract-validator",
      caption: "Modal dialog accessibility contract. Omitting inert breaks keyboard containment, and skipping focus restoration loses the user's place; opening with showModal() and naming the dialog from its heading passes every check.",
      baselineSchema: [
        { field: "background isolation", type: "showModal() or inert", required: true, constraint: "background controls unreachable via Tab or screen reader" },
        { field: "accessible name", type: "aria-labelledby", required: true, constraint: "points to visible dialog heading" },
        { field: "Escape dismissal", type: "cancel event", required: true, constraint: "closes top-most overlay cleanly" },
        { field: "focus restoration", type: "trigger.focus()", required: true, constraint: "returns focus to opener or valid fallback on close" }
      ],
      mutations: [
        {
          id: "div-no-inert",
          label: "Render div modal without inert or focus trap",
          diffSummary: "+ <div className='modal-backdrop'><div className='modal'>...</div></div>",
          severity: "breaking",
          failingChecks: ["background controls unreachable via Tab", "top-layer stacking isolation"],
          downstreamImpact: "Keyboard users press Tab twice and disappear into links behind the backdrop while screen readers traverse the background page."
        },
        {
          id: "drop-restore",
          label: "Remove focus restoration on close",
          diffSummary: "- openerRef.current?.focus() on close",
          severity: "breaking",
          failingChecks: ["focus returns to trigger on close"],
          downstreamImpact: "Closing the dialog resets focus to document.body, forcing keyboard users to navigate from the top of the page."
        },
        {
          id: "autofocus-delete",
          label: "Autofocus destructive Delete button on open",
          diffSummary: "+ autoFocus on <button>Delete workspace</button>",
          severity: "warning",
          failingChecks: ["safe initial focus in destructive dialogs"],
          downstreamImpact: "An accidental Enter keypress immediately triggers permanent deletion; focus Cancel or a dialog heading with tabindex=\"-1\" instead."
        },
        {
          id: "native-showmodal",
          label: "Use native <dialog> opened with showModal()",
          diffSummary: "+ dialogRef.current.showModal() + aria-labelledby='dialog-title'",
          severity: "compatible",
          failingChecks: [],
          downstreamImpact: "Browser top layer, background inertness, Escape handling and accessible labeling work reliably together."
        }
      ]
    }
  },
  {
    slug: "aria-live-polite-vs-assertive",
    term: "ARIA live regions: polite vs. assertive",
    aka: ["aria-live", "role=status", "role=alert", "live region announcements", "screen reader toasts"],
    domain: "frontend-ui-engineering",
    short: "Announce dynamic status updates without stealing focus by mounting persistent polite or assertive live regions.",
    definition: "Screen readers only announce dynamic DOM updates that occur outside the focused element when those updates happen inside an ARIA live region (`aria-live=\"polite\"`, `aria-live=\"assertive\"`, or implicit roles `status` and `alert`). Polite regions wait until the user finishes speaking or navigating before announcing routine feedback like saved drafts or filtered result counts, whereas assertive regions interrupt immediately and should be reserved strictly for urgent errors or session-expiry warnings. Because assistive technologies watch mutations inside an already-mounted live container, conditionally rendering the container and its message in the same tick frequently drops the announcement entirely.",
    voiceLineage: {
      primaryVoice: "Emil Kowalski · Accessible Feedback",
      voiceId: "kowalski-freiberg",
      traditionNote: "Extends interaction feedback to non-visual channels, treating screen-reader pacing and interruption budgets with the same care as visual toast timing."
    },
    typicalValues: [
      "Use `role=\"status\"` (`aria-live=\"polite\"`, `aria-atomic=\"true\"`) for 90%+ of updates: saves, filter counts, upload progress.",
      "Reserve `role=\"alert\"` (`aria-live=\"assertive\"`) strictly for critical errors, failed payments or imminent timeouts.",
      "Mount the empty live-region container on initial render and update its text content when an announcement fires."
    ],
    implementationNotes: [
      "Keep a single persistent visually-hidden polite announcer in the app shell and inject short text updates into it rather than mounting/unmounting live divs.",
      "Throttle or debounce rapid updates (such as download percentages or live chat tickers) inside live regions so screen readers do not queue dozens of stale sentences.",
      "Never place interactive buttons (Undo, Retry) inside an ephemeral `role=\"alert\"` toast as the only way to act, because live regions do not move focus.",
      "Test live announcements with VoiceOver and NVDA, noting that identical repeated strings may require toggling a trailing non-breaking space or clearing first."
    ],
    antiPatterns: [
      "Conditionally mounting `<div role=\"status\">Saved</div>` at the same instant the message appears, so NVDA and VoiceOver miss it.",
      "Using `aria-live=\"assertive\"` for every toast, search result count or typing indicator, constantly cutting off the user's speech output.",
      "Marking an entire table or feed container `aria-live=\"polite\"`, causing the screen reader to recite 200 cells on every filter change.",
      "Putting an auto-dismissing 3-second toast with an Undo button and no persistent way for keyboard users to reach it."
    ],
    triggerPhrases: [
      "screen reader doesnt announce toast message",
      "aria-live polite vs assertive",
      "role status vs role alert",
      "announce search result count to screen reader",
      "live region not working when dynamically mounted",
      "screen reader reads too much on filter update"
    ],
    companionTerms: ["screen-reader-accessible-names", "focus-trap-inert-modal-dialog"],
    relatedTerms: ["aria-landmarks-keyboard-roving", "optimistic-ui-updates", "error-boundaries-graceful-recovery"],
    promptRule: "Keep live-region containers mounted before inserting text, default to polite `role=\"status\"`, and reserve assertive `role=\"alert\"` for urgent interruptions.",
    promptAvoid: "conditionally mounting live regions with their text, overusing assertive alerts, or wrapping large tables in aria-live.",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "How four dynamic UI updates behave when wired with naive conditional alerts versus persistent, properly prioritized ARIA live regions.",
      rowLabels: ["Filter matches updated (14 items)", "Draft auto-saved toast", "Payment card declined", "Upload progress (0 to 100%)"],
      colLabels: ["Region role", "Mounted early?", "Screen-reader behavior", "UX quality"],
      colorScale: "status",
      modes: [
        {
          id: "misused",
          label: "Misused live regions",
          cells: [
            [
              { value: 0, display: "aria-live on <table>", detail: "Entire results table marked live.", state: "warn" },
              { value: 1, display: "yes", detail: "Table exists in DOM." },
              { value: 0, display: "reads all 14 rows aloud", detail: "Floods speech output for 45 seconds.", state: "warn" },
              { value: 0, display: "unusable noise", detail: "Should announce only a concise count summary.", state: "warn" }
            ],
            [
              { value: 0, display: "role=alert (assertive)", detail: "Treats a routine save as an emergency.", state: "warn" },
              { value: 0, display: "mounted on save", detail: "Conditionally rendered in same tick.", state: "warn" },
              { value: 0, display: "dropped or interrupts typing", detail: "Flaky across AT and cuts off current speech.", state: "warn" },
              { value: 0, display: "jarring / flaky", detail: "Should use persistent polite status.", state: "warn" }
            ],
            [
              { value: 0, display: "plain <div>", detail: "Visual red banner with no live role or focus.", state: "warn" },
              { value: 0, display: "mounted on error", detail: "No assistive notification.", state: "warn" },
              { value: 0, display: "silent", detail: "Blind user has no idea why checkout stalled.", state: "warn" },
              { value: 0, display: "critical failure", detail: "Needs role=alert or focused error summary.", state: "warn" }
            ],
            [
              { value: 0, display: "polite on every 1%", detail: "Fires 100 updates in 4 seconds.", state: "warn" },
              { value: 1, display: "yes", detail: "Mounted early." },
              { value: 0, display: "queues 100 utterances", detail: "Speaks '42%... 43%...' long after upload ends.", state: "warn" },
              { value: 0, display: "speech backlog", detail: "Throttle to milestones (25%, 50%, done).", state: "warn" }
            ]
          ],
          summaryReadout: { label: "Updates announced cleanly", value: "0 of 4" }
        },
        {
          id: "proper",
          label: "Persistent polite/assertive live regions",
          cells: [
            [
              { value: 1, display: "role=status (polite)", detail: "Small dedicated summary node outside the table." },
              { value: 1, display: "always mounted", detail: "Empty node present from initial render." },
              { value: 1, display: "'14 results shown'", detail: "Speaks concisely after current utterance." },
              { value: 1, display: "clear & calm", detail: "Zero speech flooding." }
            ],
            [
              { value: 1, display: "role=status (polite)", detail: "Non-interrupting confirmation." },
              { value: 1, display: "always mounted", detail: "Text injected into persistent announcer." },
              { value: 1, display: "'Draft saved'", detail: "Reliably spoken on VoiceOver, NVDA and JAWS." },
              { value: 1, display: "reliable", detail: "Never interrupts active reading." }
            ],
            [
              { value: 1, display: "role=alert (assertive)", detail: "Reserved for genuinely blocking errors." },
              { value: 1, display: "always mounted", detail: "Alert container ready before submit." },
              { value: 1, display: "speaks error immediately", detail: "User knows right away why payment failed." },
              { value: 1, display: "appropriate urgency", detail: "Paired with inline field error link." }
            ],
            [
              { value: 1, display: "role=status (throttled)", detail: "Polite announcements at meaningful milestones." },
              { value: 1, display: "always mounted", detail: "Updates at 0%, 50% and Complete." },
              { value: 1, display: "3 calm milestones", detail: "No speech queue backlog." },
              { value: 1, display: "respectful", detail: "Progress bar holds exact aria-valuenow." }
            ]
          ],
          summaryReadout: { label: "Updates announced cleanly", value: "4 of 4" }
        }
      ]
    }
  },
  {
    slug: "ime-composition-keyboard-handling",
    term: "IME composition & keyboard event handling",
    aka: ["IME composition", "isComposing", "compositionstart compositionend", "CJK keyboard bug", "Enter key IME"],
    domain: "frontend-ui-engineering",
    short: "Guard Enter, Escape and search shortcuts against active IME composition so CJK and accent input never prematurely submits.",
    definition: "Input Method Editors (IMEs) for Japanese, Chinese, Korean and dead-key accents let users type a phonetic sequence and press Enter to confirm the candidate characters rather than to submit a form or send a chat message. Keydown handlers that inspect `event.key === 'Enter'` without checking `event.isComposing` (and Safari's legacy `event.keyCode === 229` quirk) intercept the confirmation keypress and fire premature submits, send half-formed chat messages or trigger stray autocomplete selections. Reliable keyboard handling also separates physical key location (`event.code`) from character output (`event.key`) and respects platform modifiers (Cmd on macOS, Ctrl on Windows/Linux) without hijacking browser defaults.",
    voiceLineage: {
      primaryVoice: "Rauno Freiberg · Input Engineering",
      voiceId: "kowalski-freiberg",
      traditionNote: "Exemplifies input-engineering rigor: international keyboards, IME sessions and browser quirks are tested as primary interaction paths rather than edge cases."
    },
    typicalValues: [
      "Guard every Enter/Escape/shortcut handler with `if (e.isComposing || e.keyCode === 229) return;`.",
      "Track `compositionstart` / `compositionend` explicitly when suppressing live search queries or validation mid-syllable.",
      "Use `event.key` for character shortcuts and `event.code` only for physical spatial keys (like WASD games)."
    ],
    implementationNotes: [
      "In chat composers, tag inputs and command palettes, ignore Enter and Escape whenever `event.nativeEvent.isComposing` is true or `keyCode === 229`.",
      "Account for Safari firing `compositionend` right before the confirming `keydown` on older WebKit builds by checking `keyCode === 229` alongside a brief composing ref.",
      "Defer expensive autocomplete fetches or regex sanitization until `compositionend` so controlled inputs do not corrupt in-progress Hangul or Hiragana buffers.",
      "Never call `preventDefault()` on standard OS/browser shortcuts (Cmd+L, Cmd+T, Cmd+R, Tab) unless inside an explicitly documented modal or editor mode."
    ],
    antiPatterns: [
      "Handling chat send with `if (e.key === 'Enter' && !e.shiftKey) send()` without checking `isComposing`.",
      "Mutating or stripping characters from a controlled `<input>` value on every `onChange` while an IME composition is in progress.",
      "Hardcoding `ctrlKey` for shortcuts like Save or Command Palette while ignoring `metaKey` on macOS.",
      "Using deprecated `keyCode` alone for letter shortcuts, which breaks on AZERTY, Dvorak and non-Latin keyboard layouts."
    ],
    triggerPhrases: [
      "pressing enter in japanese ime sends chat message",
      "iscomposing safari bug keycode 229",
      "chinese korean input breaks controlled react input",
      "compositionstart compositionend handling",
      "keyboard shortcuts break on azerty or mac",
      "ime enter submits form prematurely"
    ],
    companionTerms: ["debouncing-throttling-input-scheduling", "pointer-events-touch-hit-targets"],
    relatedTerms: ["aria-landmarks-keyboard-roving", "ui-state-machines", "request-race-abort-controller"],
    promptRule: "Guard keyboard handlers against `isComposing` and `keyCode === 229`, avoid mutating input values mid-composition, and handle cross-platform/non-Latin layouts cleanly.",
    promptAvoid: "bare `e.key === 'Enter'` submit handlers without IME guards, or stripping characters during active composition.",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "Typing a Japanese message ('東京') and pressing Enter to confirm kanji, then Enter again to send. Without IME guards, the first Enter sends unconverted romaji/hiragana.",
      rowLabels: ["Type 'toukyou'", "Press Space (pick 漢字)", "Press Enter #1 (confirm IME)", "Press Enter #2 (send)"],
      colLabels: ["isComposing", "key / keyCode", "Naive handler", "IME-safe handler"],
      colorScale: "status",
      modes: [
        {
          id: "naive",
          label: "Naive: if (e.key === 'Enter') send()",
          cells: [
            [
              { value: 1, display: "true", detail: "compositionstart fired; buffer holds とうきょう." },
              { value: 1, display: "Process / 229", detail: "IME owns the keystrokes." },
              { value: 0, display: "fires 7 searches", detail: "Runs search/sanitizer mid-composition.", state: "warn" },
              { value: 1, display: "waits", detail: "Defers search until compositionend." }
            ],
            [
              { value: 1, display: "true", detail: "Candidate picker opens for 東京." },
              { value: 1, display: "Process / 229", detail: "Space cycles IME candidates." },
              { value: 1, display: "no-op", detail: "Space not bound to send." },
              { value: 1, display: "waits", detail: "Lets OS IME handle candidate list." }
            ],
            [
              { value: 1, display: "true (229)", detail: "Enter confirms 東京 inside the IME." },
              { value: 0, display: "Enter / 229", detail: "Naive check sees key === 'Enter'!", state: "warn" },
              { value: 0, display: "sends prematurely!", detail: "Submits half-finished sentence immediately.", state: "warn" },
              { value: 1, display: "commits '東京' only", detail: "Guard ignores Enter while composing." }
            ],
            [
              { value: 1, display: "false", detail: "Composition has ended." },
              { value: 1, display: "Enter / 13", detail: "Real user intent to send." },
              { value: 0, display: "already sent empty", detail: "Message was already sent broken.", state: "warn" },
              { value: 1, display: "sends '東京'", detail: "Cleanly dispatches the completed message." }
            ]
          ],
          summaryReadout: { label: "IME session integrity (naive)", value: "broken on Enter #1" }
        },
        {
          id: "safe",
          label: "IME-safe: guard isComposing || keyCode === 229",
          cells: [
            [
              { value: 1, display: "true", detail: "compositionstart sets composing state." },
              { value: 1, display: "Process / 229", detail: "Input value stays untouched by sanitizers." },
              { value: 1, display: "guarded", detail: "No premature validation or API storm." },
              { value: 1, display: "clean buffer", detail: "Phonetic underline renders natively." }
            ],
            [
              { value: 1, display: "true", detail: "User chooses 東京 from OS candidate popup." },
              { value: 1, display: "Process / 229", detail: "No custom shortcut intercepts Space." },
              { value: 1, display: "guarded", detail: "Shortcut layer stays out of the way." },
              { value: 1, display: "smooth", detail: "Native IME UI operates normally." }
            ],
            [
              { value: 1, display: "true (229)", detail: "Confirming Enter caught by guard." },
              { value: 1, display: "Enter / 229", detail: "Skipped on Chrome, Firefox and Safari." },
              { value: 1, display: "ignored", detail: "Does not submit the composer." },
              { value: 1, display: "commits '東京'", detail: "User can keep typing the rest of the sentence." }
            ],
            [
              { value: 1, display: "false", detail: "Outside composition." },
              { value: 1, display: "Enter / 13", detail: "Confirmed submit intent." },
              { value: 1, display: "sends", detail: "Submits complete message once." },
              { value: 1, display: "sends '東京'", detail: "Exact expected chat behavior." }
            ]
          ],
          summaryReadout: { label: "IME session integrity (guarded)", value: "100% accurate across browsers" }
        }
      ]
    }
  },
  {
    slug: "pointer-events-touch-hit-targets",
    term: "Pointer events",
    aka: ["touch-action", "setPointerCapture", "hit target size", "hover media query"],
    domain: "frontend-ui-engineering",
    short: "Unify mouse, touch and pen via Pointer Events, size touch targets generously, and never gate essential actions behind hover.",
    definition: "Pointer Events unify mouse, touch and stylus input into one model (`pointerdown`, `pointermove`, `pointerup`, `pointercancel`) with `setPointerCapture` so drags never break when a pointer leaves the element, and `touch-action` tells the browser compositor which gestures it may scroll natively without waiting on JS listeners. On touchscreens there is no reliable hover state and finger tips obscure pixels, so interactive targets need generous hit areas (at least 44x44 CSS px on touch or expanded invisible hit padding around compact icons) and hover-only actions must remain accessible via tap and keyboard. Gating hover polish behind `@media (hover: hover) and (pointer: fine)` prevents sticky phantom hover states after tapping on mobile.",
    voiceLineage: {
      primaryVoice: "Rauno Freiberg · Pointer & Touch Craft",
      voiceId: "kowalski-freiberg",
      traditionNote: "Treats pointer precision, touch ergonomics and scroll arbitration as first-class interface physics so controls feel effortless across mouse, trackpad, stylus and thumb."
    },
    typicalValues: [
      "Touch target size: ≥ 44x44 CSS px (Apple HIG / WCAG AAA); WCAG 2.2 AA minimum 24x24 CSS px with spacing.",
      "Use `touch-action: pan-y` on horizontal carousels/sliders so vertical page scrolling stays instant on the compositor.",
      "Scope hover styles inside `@media (hover: hover) and (pointer: fine)` so touch taps never leave sticky hover states."
    ],
    implementationNotes: [
      "Implement drags and sliders with Pointer Events plus `el.setPointerCapture(e.pointerId)` and handle `pointercancel` cleanly so OS gestures never leave stuck drag states.",
      "Expand small icon buttons (16–20 px glyph) to a 44x44 px hit area using padding or an invisible `::before` pseudo-element without distorting visual alignment.",
      "Attach passive scroll/wheel/touch listeners (`{ passive: true }`) by default and declare `touch-action` in CSS instead of calling `preventDefault()` on touchmove.",
      "Never hide critical actions (Delete, Edit, Copy) exclusively behind `:hover` without exposing them on focus-within and coarse touch devices."
    ],
    antiPatterns: [
      "Listening to separate `mousedown` and `touchstart` handlers that fire twice on hybrid devices and miss stylus input.",
      "Placing a 14x14 px close icon in a corner with no hit-area padding so mobile users repeatedly mis-tap.",
      "Calling `e.preventDefault()` in a non-passive `touchstart` listener, stalling browser scrolling on every touch.",
      "Hiding row action buttons with `opacity: 0; pointer-events: none` until `:hover`, making them unreachable on tablets and phones."
    ],
    triggerPhrases: [
      "drag breaks when mouse leaves element",
      "sticky hover state on mobile tap",
      "touch target too small on mobile",
      "touch-action pan-y horizontal carousel",
      "hover only action buttons unreachable on touch",
      "pointer events vs mouse and touch events"
    ],
    companionTerms: ["interruptible-gesture-transitions", "ime-composition-keyboard-handling"],
    relatedTerms: ["scroll-driven-overscroll-containment", "reduced-motion-accessible-focus", "core-web-vitals-lcp-inp-cls"],
    promptRule: "Use Pointer Events with pointer capture and explicit `touch-action`, ensure ≥ 44x44 px touch hit targets, and gate hover-only polish behind `(hover: hover)`.",
    promptAvoid: "duplicate mouse/touch listeners, tiny unpadded icon targets, non-passive touch blockers, and hover-only actions.",
    demoConfig: {
      archetype: "schema-contract-validator",
      caption: "Pointer and touch engineering contract for an interactive list row with swipe and icon actions. Tiny hit boxes and hover-only actions break mobile usability; Pointer Events + expanded hit areas pass.",
      baselineSchema: [
        { field: "hit target", type: "≥ 44×44 CSS px", required: true, constraint: "via padding or ::before hit slop on compact icons" },
        { field: "input model", type: "Pointer Events", required: true, constraint: "setPointerCapture + pointercancel cleanup" },
        { field: "scroll handoff", type: "touch-action: pan-y", required: true, constraint: "no non-passive touchstart preventDefault" },
        { field: "hover gating", type: "@media (hover: hover)", required: true, constraint: "essential actions remain visible on touch & focus" }
      ],
      mutations: [
        {
          id: "tiny-icon",
          label: "Shrink close button hit area to 16×16 px",
          diffSummary: "- padding: 14px (44×44 hit area)\n+ width: 16px; height: 16px; padding: 0",
          severity: "breaking",
          failingChecks: ["minimum touch target size (WCAG 2.2 / HIG)"],
          downstreamImpact: "Thumb taps miss the close icon repeatedly or accidentally trigger the adjacent row link."
        },
        {
          id: "hover-only-delete",
          label: "Hide row actions until :hover only",
          diffSummary: "+ .row-actions { display: none } .row:hover .row-actions { display: flex }",
          severity: "breaking",
          failingChecks: ["essential actions reachable on touch and keyboard"],
          downstreamImpact: "Mobile, tablet and keyboard-only users can never see or activate Delete or Edit."
        },
        {
          id: "miss-pointercancel",
          label: "Omit pointercancel listener on swipe drag",
          diffSummary: "- onPointerCancel={resetDrag}",
          severity: "warning",
          failingChecks: ["pointercancel resets active gesture state"],
          downstreamImpact: "If a notification or iOS edge swipe interrupts the gesture, the row stays frozen mid-slide."
        },
        {
          id: "pan-y-capture",
          label: "Use touch-action: pan-y + setPointerCapture",
          diffSummary: "+ touch-action: pan-y; e.currentTarget.setPointerCapture(e.pointerId)",
          severity: "compatible",
          failingChecks: [],
          downstreamImpact: "Vertical scrolling stays on the compositor while horizontal drags stay locked smoothly to the pointer."
        }
      ]
    }
  },
  {
    slug: "screen-reader-accessible-names",
    term: "Accessible name",
    aka: ["AccName", "aria-label vs aria-labelledby", "aria-describedby", "visually hidden label"],
    domain: "frontend-ui-engineering",
    short: "Give every control a concise accessible name computed in priority order, separate from longer helper descriptions.",
    definition: "Assistive technologies read controls from the browser accessibility tree, where each element's Accessible Name is computed by a deterministic algorithm (AccName): `aria-labelledby` wins first, followed by `aria-label`, then native host labels (`<label for>`, `alt`, button text), and finally fallback attributes like `title`. An accessible name must be short, unique among sibling controls and match any visible text label (so voice-control users can speak what they see), while secondary hints, formatting rules or validation errors belong in `aria-describedby`. Decorative icons must be hidden with `aria-hidden=\"true\"` so icon buttons announce clean intent instead of raw SVG filenames or silence.",
    voiceLineage: {
      primaryVoice: "Emil Kowalski · Assistive Semantics",
      voiceId: "kowalski-freiberg",
      traditionNote: "Treats the accessibility tree as a parallel user interface rendered in audio and braille, where every control's name and description must read as cleanly as its visual layout."
    },
    typicalValues: [
      "AccName priority: aria-labelledby > aria-label > native label/text content > placeholder/title fallback.",
      "WCAG 2.5.3 Label in Name: when a control has visible text, its accessible name must contain that visible text.",
      "Inspect computed Name and Description directly in Chrome DevTools Accessibility pane rather than guessing from markup."
    ],
    implementationNotes: [
      "Prefer visible text or native `<label htmlFor>` first; reach for `aria-label` on icon-only buttons and `aria-labelledby` when reusing an existing heading.",
      "Attach field hints and error messages with `aria-describedby` (combining multiple IDs when both hint and error appear) instead of cramming sentences into the label.",
      "Hide decorative SVGs inside labeled buttons with `aria-hidden=\"true\"` and `focusable=\"false\"`.",
      "Disambiguate repeated buttons in lists or cards (for example `Edit Acme Corp` via `aria-labelledby` combining the button text and row title) so screen-reader element lists are usable."
    ],
    antiPatterns: [
      "Shipping icon-only `<button><TrashIcon /></button>` with no `aria-label` or `.sr-only` text, announcing merely 'button'.",
      "Using `placeholder` as the only label on an input, which disappears as soon as the user types and fails contrast/AccName rules.",
      "Putting an `aria-label` that contradicts visible text (visible 'Buy', aria-label 'Purchase item'), breaking voice dictation commands.",
      "Applying `aria-label` to generic `<div>` or `<span>` elements with no ARIA role, which many screen readers silently ignore."
    ],
    triggerPhrases: [
      "icon button announced as unlabeled button",
      "aria-label vs aria-labelledby vs aria-describedby",
      "placeholder is not an accessible label",
      "repeated edit buttons in table accessibility",
      "accessible name computation order",
      "label in name voice control bug"
    ],
    companionTerms: ["aria-landmarks-keyboard-roving", "aria-live-polite-vs-assertive"],
    relatedTerms: ["focus-trap-inert-modal-dialog", "high-contrast-forced-colors-mode", "progressive-enhancement-html-first"],
    promptRule: "Give every control a concise accessible name matching visible text (native label first, then aria-labelledby/aria-label) and place hints/errors in aria-describedby.",
    promptAvoid: "unlabeled icon buttons, placeholder-only inputs, mismatched visible vs aria-label names, and aria-label on plain divs.",
    demoConfig: {
      archetype: "tree-hierarchy-split",
      caption: "How the browser AccName algorithm resolves an accessible name and description for an icon action button and a form field. Compare unlabeled markup against clean semantics.",
      modes: [
        {
          id: "clean-accname",
          label: "Clean AccName + aria-describedby",
          rollup: "none",
          root: {
            label: "Accessibility Tree (Product Row)",
            value: "computed by browser AccName spec",
            children: [
              {
                label: "button#edit-12 (aria-labelledby='edit-12 title-12')",
                value: "Name: 'Edit Espresso Grinder'",
                badge: "unique + matches visible text",
                children: [
                  { label: "svg.pencil (aria-hidden='true')", value: "excluded from accessibility tree" }
                ]
              },
              {
                label: "input#sku (label + aria-describedby='sku-hint sku-err')",
                value: "Name: 'SKU code'",
                badge: "Description: '8 chars. Already in use.'",
                children: [
                  { label: "aria-invalid='true'", value: "announced as invalid entry" }
                ]
              }
            ]
          },
          reconciliationNote: "Every control has an unambiguous Name matching visible words, and validation details read calmly as the Description."
        },
        {
          id: "broken-accname",
          label: "Unlabeled icon + placeholder-only input",
          rollup: "none",
          root: {
            label: "Accessibility Tree (Broken Row)",
            value: "missing required names",
            children: [
              {
                label: "button (<svg> only, no label)",
                value: "Name: '' (empty)",
                badge: "announced as 'button'",
                children: [
                  { label: "10 identical table rows", value: "screen reader sees 10 nameless buttons" }
                ]
              },
              {
                label: "input (placeholder='SKU code', no label)",
                value: "Name: '' or unstable fallback",
                badge: "disappears on typing",
                children: [
                  { label: "red error <p> (unlinked)", value: "never spoken when input is focused" }
                ]
              }
            ]
          },
          reconciliationNote: "Without explicit labels and aria-describedby bindings, screen-reader and voice-control users cannot tell buttons apart or hear why a field failed."
        }
      ]
    }
  },
  {
    slug: "high-contrast-forced-colors-mode",
    term: "Forced colors & high-contrast mode",
    aka: ["forced-colors", "Windows High Contrast Mode", "WHCM", "CSS system colors", "prefers-contrast"],
    domain: "frontend-ui-engineering",
    short: "Keep borders, focus rings, SVGs and selected states visible when OS forced-colors mode strips custom backgrounds and shadows.",
    definition: "In operating-system high-contrast themes such as Windows Contrast Themes, browsers activate `@media (forced-colors: active)` and override author background colors, text colors and box-shadows with a limited user-chosen system palette (`Canvas`, `CanvasText`, `LinkText`, `Highlight`, `ButtonText`). UI patterns that rely solely on background fills or subtle box-shadows to define buttons, cards, focus rings or toggle switches become completely invisible unless they carry real CSS borders (`border: 1px solid transparent`) or explicit `outline` declarations that the browser recolors automatically. Icons and charts should inherit `currentColor` or system color keywords rather than hardcoded hex fills, and `forced-color-adjust: none` must be restricted strictly to true color swatches where exact pigment is the content itself.",
    voiceLineage: {
      primaryVoice: "Josh Comeau · Accessible CSS",
      voiceId: "abramov-comeau",
      traditionNote: "Extends CSS layout and theming craft to user-controlled contrast palettes, using transparent borders and system keywords so components survive forced color overrides automatically."
    },
    typicalValues: [
      "Add `border: 1px solid transparent` on filled buttons and cards so forced-colors mode reveals crisp boundaries.",
      "Use `outline: 2px solid transparent` on `:focus-visible` (instead of `outline: none` + `box-shadow`) so focus rings survive.",
      "Use `currentColor` on inline SVG icons and CSS system keywords (`Canvas`, `CanvasText`, `Highlight`, `Mark`) inside `@media (forced-colors: active)`."
    ],
    implementationNotes: [
      "Emulate `forced-colors: active` in Chrome DevTools Rendering panel on every new component before shipping.",
      "Never replace native `outline` focus rings with `box-shadow` alone, because forced-colors mode strips `box-shadow` completely.",
      "Ensure selected tabs, active pills and toggle switches use border thickness, checkmarks or `Highlight`/`HighlightText` system colors rather than background tint alone.",
      "Use `forced-color-adjust: none` only for literal color pickers or product shade swatches, never to opt an entire component out of user accessibility settings."
    ],
    antiPatterns: [
      "Drawing focus rings with `outline: none; box-shadow: 0 0 0 3px blue`, which vanishes completely in forced-colors mode.",
      "Styling primary buttons with only a background fill and `border: none`, turning them into floating plain text under high contrast.",
      "Hardcoding dark hex strokes on SVGs so icons turn black-on-black in dark high-contrast themes.",
      "Putting `forced-color-adjust: none` on `:root` to bypass OS high-contrast mode."
    ],
    triggerPhrases: [
      "focus ring disappears in windows high contrast mode",
      "buttons lose borders in forced colors",
      "svg icons invisible in high contrast mode",
      "forced-colors media query best practices",
      "box-shadow stripped in high contrast",
      "system colors canvas canvastext highlight"
    ],
    companionTerms: ["design-tokens-semantic-theming", "reduced-motion-accessible-focus"],
    relatedTerms: ["screen-reader-accessible-names", "css-cascade-layers-specificity", "fluid-responsive-type-scale"],
    promptRule: "Preserve component boundaries and focus rings in forced-colors mode using real transparent borders/outlines, `currentColor` SVGs and CSS system colors.",
    promptAvoid: "box-shadow-only focus rings, borderless fill-only buttons, hardcoded SVG hex fills, and global `forced-color-adjust: none`.",
    demoConfig: {
      archetype: "schema-contract-validator",
      caption: "Component CSS contract under `@media (forced-colors: active)`. Box-shadow focus rings and borderless filled buttons vanish; transparent borders and currentColor SVGs adapt automatically.",
      baselineSchema: [
        { field: "button boundary", type: "border: 1px solid transparent", required: true, constraint: "browser recolors border to ButtonText in forced-colors" },
        { field: "focus indicator", type: "outline (not box-shadow alone)", required: true, constraint: "outline survives forced-colors stripping" },
        { field: "SVG icon fills", type: "currentColor", required: true, constraint: "adapts to light and dark contrast themes" },
        { field: "selected state", type: "Highlight / border / icon cue", required: true, constraint: "distinguishable without custom background tints" }
      ],
      mutations: [
        {
          id: "shadow-focus",
          label: "Use box-shadow focus ring with outline: none",
          diffSummary: "- outline: 2px solid var(--focus)\n+ outline: none; box-shadow: 0 0 0 3px var(--focus)",
          severity: "breaking",
          failingChecks: ["focus ring survives forced-colors mode"],
          downstreamImpact: "Windows High Contrast strips box-shadow entirely, leaving keyboard users with zero visible focus indicator."
        },
        {
          id: "opt-out-root",
          label: "Set forced-color-adjust: none on component root",
          diffSummary: "+ .card { forced-color-adjust: none; }",
          severity: "breaking",
          failingChecks: ["respects user high-contrast preference"],
          downstreamImpact: "Overrides the user's accessibility palette and renders unreadable low-contrast surfaces."
        },
        {
          id: "hardcoded-svg",
          label: "Hardcode fill='#111827' on inline SVG icon",
          diffSummary: "- fill='currentColor'\n+ fill='#111827'",
          severity: "warning",
          failingChecks: ["SVG adapts to dark forced-colors Canvas"],
          downstreamImpact: "Icon becomes dark gray on a black background in dark contrast themes."
        },
        {
          id: "transparent-border",
          label: "Add 1px solid transparent border to filled pill button",
          diffSummary: "+ border: 1px solid transparent; outline-offset: 2px;",
          severity: "compatible",
          failingChecks: [],
          downstreamImpact: "Invisible in normal themes, yet renders a crisp high-contrast button outline automatically under forced-colors."
        }
      ]
    }
  },
  {
    slug: "css-container-queries-subgrid",
    term: "CSS container queries & subgrid",
    aka: ["container queries", "@container", "container-type: inline-size", "CSS subgrid", "component-driven responsive layout"],
    domain: "frontend-ui-engineering",
    short: "Let components adapt to their own parent container's width via @container and align nested tracks cleanly with CSS subgrid.",
    definition: "Viewport media queries assume a component always occupies a known fraction of the screen, which breaks the moment a reusable card moves from a wide main column into a narrow sidebar or split-pane drawer. CSS container queries (`container-type: inline-size` plus `@container`) let a component adapt its layout, typography and density to the actual space its container provides, making components genuinely portable across any layout slot. Pairing container queries with CSS `subgrid` (`grid-template-rows: subgrid`) aligns nested headings, media and footers across sibling cards without brittle fixed heights or JavaScript height-equalization hacks.",
    voiceLineage: {
      primaryVoice: "Josh Comeau · Modern CSS Layout",
      voiceId: "abramov-comeau",
      traditionNote: "Embraces intrinsic component-level CSS layout where each widget responds to its immediate box and participates in parent grid tracks instead of hardcoding viewport assumptions."
    },
    typicalValues: [
      "Use `container-type: inline-size` (not `size`), because `size` ignores content when sizing both axes and can collapse an auto-height wrapper.",
      "Name containers (`container-name: card-slot`) so nested components query the intended ancestor rather than the nearest wrapper.",
      "Use `grid-template-rows: subgrid; grid-row: span 3;` on cards to align titles, body copy and CTA footers across every column."
    ],
    implementationNotes: [
      "Put `container-type: inline-size` on the layout wrapper outside the component, because an element cannot query its own container size.",
      "Use `cqi` units inside clamped fluid spacing or type within reusable widgets; `cqb` does not resolve against an `inline-size` wrapper.",
      "Apply `subgrid` on repeated card grids when variable-length headlines otherwise push action buttons out of horizontal alignment.",
      "`container-type: inline-size` adds style and inline-size containment and an independent formatting context. Do not rely on it to create a stacking context."
    ],
    antiPatterns: [
      "Setting `container-type: size` on a normal flow wrapper, letting its height collapse to zero while its children overflow.",
      "Duplicating `CardDesktop`, `CardSidebar` and `CardCompact` variants controlled by brittle viewport breakpoints or ResizeObserver hooks.",
      "Forcing `height: 360px` or `min-height` magic numbers on card titles to fake cross-card alignment instead of using `subgrid`.",
      "Querying `@container` on the exact same element that declares `container-type`, which never matches itself."
    ],
    triggerPhrases: [
      "card breaks when placed in narrow sidebar",
      "css container query not matching",
      "align card headers and footers across grid row",
      "container-type size collapses height to zero",
      "css subgrid card layout",
      "replace resizeobserver with container queries"
    ],
    companionTerms: ["intrinsic-sizing-min-max-clamp", "stacking-context-css-containment"],
    relatedTerms: ["fluid-responsive-type-scale", "layout-shift-aspect-ratio-reservation", "css-cascade-layers-specificity"],
    promptRule: "Use `container-type: inline-size` on slot wrappers for portable responsive components and `subgrid` to align nested tracks across sibling cards.",
    promptAvoid: "`container-type: size` on auto-height wrappers, viewport media queries inside reusable cards, or fixed-pixel card height hacks.",
    demoConfig: {
      archetype: "architecture-tradeoff-dial",
      caption: "Four ways to adapt a reusable Product Card across a wide grid, narrow sidebar and split modal. Compare portability, first-paint stability, row alignment, JS pixel access and simplicity.",
      axes: ["Portable across layout slots", "Zero JS / first-paint stability", "Cross-card row alignment", "Numeric JS / canvas control", "Authoring simplicity"],
      options: [
        { id: "viewport-mq", label: "Viewport @media queries", scores: [25, 100, 35, 10, 95], bestFor: "Top-level page shell layout (header, sidebar rail, main columns).", avoidWhen: "A reusable widget appears in both wide and narrow slots on the same viewport." },
        { id: "resize-obs", label: "JS ResizeObserver + class toggle", scores: [85, 25, 30, 98, 40], bestFor: "Canvas or WebGL widgets that genuinely need numeric pixel dimensions in JS.", avoidWhen: "Standard HTML/CSS cards whose layout can adapt without JS measurement." },
        { id: "container-subgrid", label: "@container + CSS subgrid", scores: [98, 100, 95, 15, 80], bestFor: "Design-system cards, widgets and multi-column grids with variable content lengths.", avoidWhen: "Legacy environments that cannot rely on modern baseline browsers." },
        { id: "prop-variants", label: "Manual compact/wide props", scores: [60, 100, 40, 30, 75], bestFor: "Explicit semantic variants that differ in content, not just available width.", avoidWhen: "Every parent layout has to guess and pass breakpoint flags manually." }
      ],
      presets: [
        { id: "ds-card", label: "Design-system card used in grid + sidebar", recommendedOptionId: "container-subgrid", rationale: "Adapts automatically to slot width on first paint and aligns headings/footers across rows with zero JS." },
        { id: "page-shell", label: "App shell collapsing sidebar on mobile", recommendedOptionId: "viewport-mq", rationale: "Top-level page structure depends directly on viewport width and needs nothing more than a media query." },
        { id: "canvas-chart", label: "Interactive WebGL chart needing pixel buffers", recommendedOptionId: "resize-obs", rationale: "Canvas backing-store resolution must be resized in JavaScript from observed pixel dimensions." }
      ]
    }
  },
  {
    slug: "css-cascade-layers-specificity",
    term: "CSS cascade layers (`@layer`) & specificity",
    aka: ["CSS cascade layers", "@layer", "CSS specificity wars", "selector specificity", "unlayered overrides"],
    domain: "frontend-ui-engineering",
    short: "Order resets, vendor CSS, components and utilities with @layer so architecture—not specificity—decides overrides.",
    definition: "CSS Cascade Layers (`@layer`) introduce an explicit architectural priority tier that takes precedence over selector specificity: among normal author rules, a higher-priority layer beats a higher-specificity selector in a lower layer without needing `!important`. Declaring the layer order once at the top of the stylesheet (`@layer reset, base, components, utilities;`) lets third-party vendor styles or resets sit safely below app components while single-class utilities reliably override multi-class component selectors. Two subtleties trip teams up: normal unlayered styles outrank normal layered styles, and `!important` reverses the whole order, so important styles in earlier layers beat those in later layers, and both beat important unlayered styles.",
    voiceLineage: {
      primaryVoice: "Josh Comeau · CSS Cascade",
      voiceId: "abramov-comeau",
      traditionNote: "Replaces specificity escalation and !important warfare with an explicit mental model of the CSS cascade, encoding styling architecture in a single upfront layer declaration."
    },
    typicalValues: [
      "Declare layer order in one first line: `@layer reset, tokens, vendor, base, components, utilities;`.",
      "Normal unlayered author CSS beats normal layered author CSS regardless of specificity; keep app styles inside layers once adopted.",
      "Keep selector specificity flat (0,1,0 single class or `:where()` at 0,0,0) inside each layer."
    ],
    implementationNotes: [
      "Declare the canonical `@layer` order statement before any `@import` or rule so bundle chunk order never changes cascade precedence.",
      "Wrap third-party component library CSS inside `@import url(...) layer(vendor);` so local component rules override it cleanly without `!important`.",
      "Use `:where(...)` for low-specificity defaults inside base and component layers so sibling overrides stay simple.",
      "Audit any unlayered global CSS files when migrating to `@layer`, because normal unlayered rules silently beat normal layered utilities."
    ],
    antiPatterns: [
      "Chaining `.app .sidebar ul li a.active` or slapping `!important` to beat a third-party stylesheet.",
      "Mixing unlayered component CSS with `@layer utilities`, making utility classes like `.hidden` or `.mt-4` mysteriously fail to override component styles.",
      "Using `!important` inside a low layer like `reset`, unaware that `!important` flips cascade layer priority in reverse.",
      "Relying on bundler CSS import order across code-split routes to determine which stylesheet wins."
    ],
    triggerPhrases: [
      "utility class doesnt override component css",
      "css specificity war with third party library",
      "how does css @layer order work",
      "unlayered css beats @layer",
      "css import order changes styles in production build",
      "stop using !important in css"
    ],
    companionTerms: ["shadow-dom-style-encapsulation", "design-tokens-semantic-theming"],
    relatedTerms: ["stacking-context-css-containment", "css-container-queries-subgrid", "high-contrast-forced-colors-mode"],
    promptRule: "Declare a single upfront `@layer` order (reset, vendor, base, components, utilities) and keep all app CSS layered so architecture—not import order or !important—governs overrides.",
    promptAvoid: "unlayered component rules alongside layered utilities, specificity escalation, and !important inside base layers.",
    demoConfig: {
      archetype: "tree-hierarchy-split",
      caption: "How the CSS cascade resolves a button padding override. With upfront `@layer` order, a single `.p-0` utility cleanly beats a complex vendor selector; unlayered styles break that contract.",
      modes: [
        {
          id: "layered",
          label: "Upfront @layer reset, vendor, components, utilities",
          rollup: "none",
          root: {
            label: "Cascade winner: .p-0 (utilities layer)",
            value: "padding: 0",
            children: [
              { label: "Layer 1: vendor", value: "#app .vendor-btn.primary { padding: 12px }", badge: "specificity (1,2,0) loses" },
              { label: "Layer 2: components", value: ".card-cta { padding: 8px 16px }", badge: "beats vendor cleanly" },
              { label: "Layer 3: utilities", value: ".p-0 { padding: 0 }", badge: "winner despite (0,1,0)" }
            ]
          },
          reconciliationNote: "Layer order outranks selector specificity, so a clean utility class overrides both vendor and component styles regardless of bundle chunk import order."
        },
        {
          id: "unlayered-trap",
          label: "Stray unlayered component file + @layer utilities",
          rollup: "none",
          root: {
            label: "Cascade winner: unlayered .card-cta",
            value: "padding: 8px 16px (utility ignored!)",
            children: [
              { label: "Layer 3: utilities", value: "@layer utilities { .p-0 { padding: 0 } }", badge: "loses to unlayered" },
              { label: "Unlayered legacy.css", value: ".card-cta { padding: 8px 16px }", badge: "normal unlayered beats normal layered" }
            ]
          },
          reconciliationNote: "Because unlayered normal declarations sit above every named `@layer`, one unlayered stylesheet silently breaks utility overrides across the app."
        }
      ]
    }
  },
  {
    slug: "intrinsic-sizing-min-max-clamp",
    term: "Intrinsic sizing: `min()`, `max()`, `clamp()` & `minmax()`",
    aka: ["intrinsic web design", "CSS clamp min max", "grid auto-fit minmax", "min-width: 0 flex overflow", "fit-content"],
    domain: "frontend-ui-engineering",
    short: "Size layouts from content and space via CSS math functions and intrinsic grid tracks instead of rigid pixel breakpoints.",
    definition: "Intrinsic sizing uses CSS comparison functions (`min()`, `max()`, `clamp()`), content keywords (`min-content`, `max-content`, `fit-content`) and responsive Grid definitions (`repeat(auto-fit, minmax(min(100%, 16rem), 1fr))`) so layouts adapt smoothly to every viewport without dozens of fragile pixel breakpoints. Rather than hardcoding widths that clip on narrow phones or stretch unreadably wide on 4K monitors, a single declaration like `width: min(100% - 2rem, 68rem)` expresses both the breathing room and the ceiling simultaneously. Two classic traps still bite senior engineers: forgetting `min(100%, ...)` inside `minmax()` causes horizontal overflow on small screens, and forgetting `min-width: 0` on flex/grid children prevents text truncation and lets long strings blow out columns.",
    voiceLineage: {
      primaryVoice: "Josh Comeau · Fluid Layout",
      voiceId: "abramov-comeau",
      traditionNote: "Captures the intrinsic-sizing school of CSS layout, writing resilient mathematical constraints instead of brittle pixel overrides for every device width."
    },
    typicalValues: [
      "Centered page wrapper: `width: min(100% - 2rem, 72rem); margin-inline: auto;`.",
      "Overflow-safe responsive grid: `grid-template-columns: repeat(auto-fit, minmax(min(100%, 260px), 1fr))`.",
      "Always pair `min-width: 0` (or `minmax(0, 1fr)`) on flex/grid tracks that contain long unbroken strings or scrollable tables."
    ],
    implementationNotes: [
      "Guard every `minmax(X, 1fr)` grid track with `min(100%, X)` so containers narrower than X shrink instead of triggering horizontal scroll.",
      "Use `minmax(0, 1fr)` in CSS Grid and `min-width: 0` on flex items whenever children use `text-overflow: ellipsis`, `<pre>` blocks or horizontal scroll containers.",
      "Distinguish `auto-fit` (collapses empty tracks so items expand) from `auto-fill` (preserves empty tracks to keep column widths consistent when few items exist).",
      "Replace magic-number media-query spacing ladders with `clamp(min, preferred, max)` fluid spacing tokens."
    ],
    antiPatterns: [
      "Writing `grid-template-columns: repeat(auto-fit, minmax(320px, 1fr))`, which overflows every 300 px sidebar or narrow phone.",
      "Leaving default `min-width: auto` on a flex child holding a long URL or code block, blowing out the entire layout horizontally.",
      "Using fixed pixel widths (`width: 480px`) on cards or modals instead of `width: min(100% - 2rem, 480px)`.",
      "Writing five media queries to tweak padding by 4 px increments when one `clamp()` expression handles every width smoothly."
    ],
    triggerPhrases: [
      "flex child overflows container with long text",
      "css grid minmax causes horizontal scroll on mobile",
      "auto-fit vs auto-fill css grid",
      "text-overflow ellipsis not working inside flexbox",
      "responsive grid without media queries",
      "use min max clamp for layout width"
    ],
    companionTerms: ["css-container-queries-subgrid", "fluid-responsive-type-scale"],
    relatedTerms: ["layout-shift-aspect-ratio-reservation", "scroll-driven-overscroll-containment", "layout-thrashing-reflow"],
    promptRule: "Express layout bounds with `min()`, `clamp()`, `minmax(min(100%, X), 1fr)` and `min-width: 0` on flex/grid children so components never cause horizontal overflow.",
    promptAvoid: "unguarded `minmax(320px, 1fr)`, fixed pixel widths, and missing `min-width: 0` on truncating flex items.",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "Four layout constraints tested across 280 px (narrow sidebar), 375 px (mobile) and 1440 px (desktop). Guarded intrinsic CSS prevents horizontal overflow at every width.",
      rowLabels: ["Card grid", "Centered modal", "Flex row with long URL", "Section inline padding"],
      colLabels: ["280 px slot", "375 px phone", "1440 px desktop", "Horizontal overflow?"],
      colorScale: "status",
      modes: [
        {
          id: "rigid",
          label: "Rigid px / unguarded minmax & flex",
          cells: [
            [
              { value: 0, display: "320 px track", detail: "minmax(320px, 1fr) exceeds the 280 px container.", state: "warn" },
              { value: 1, display: "1 col (375 px)", detail: "Fits by luck on 375 px." },
              { value: 1, display: "4 cols", detail: "Looks fine on desktop." },
              { value: 0, display: "yes (+40 px)", detail: "Clips or adds horizontal scrollbar in narrow slots.", state: "warn" }
            ],
            [
              { value: 0, display: "480 px wide", detail: "Fixed width: 480px pushes off-screen.", state: "warn" },
              { value: 0, display: "480 px wide", detail: "Close button clipped off right edge of phone.", state: "warn" },
              { value: 1, display: "480 px wide", detail: "Works only on desktop." },
              { value: 0, display: "yes (+105 px)", detail: "Broken on every phone.", state: "warn" }
            ],
            [
              { value: 0, display: "540 px URL", detail: "Default min-width: auto ignores ellipsis.", state: "warn" },
              { value: 0, display: "540 px URL", detail: "Pushes action buttons off screen.", state: "warn" },
              { value: 1, display: "fits", detail: "Hidden until someone pastes a long token." },
              { value: 0, display: "yes (blowout)", detail: "Breaks page scroll width.", state: "warn" }
            ],
            [
              { value: 0, display: "64 px each side", detail: "Leaves only 152 px for content.", state: "warn" },
              { value: 0, display: "64 px each side", detail: "Cramped 247 px column.", state: "warn" },
              { value: 1, display: "64 px", detail: "Tuned only for desktop." },
              { value: 0, display: "cramped text", detail: "Needs fluid clamp() padding.", state: "warn" }
            ]
          ],
          summaryReadout: { label: "Components overflow-safe across all widths", value: "0 of 4" }
        },
        {
          id: "intrinsic",
          label: "Intrinsic min() / clamp() / min-width: 0",
          cells: [
            [
              { value: 1, display: "1 col (280 px)", detail: "minmax(min(100%, 320px), 1fr) shrinks cleanly to 100%." },
              { value: 1, display: "1 col (375 px)", detail: "Full single column with zero overflow." },
              { value: 1, display: "4 cols", detail: "Fills desktop evenly without media queries." },
              { value: 1, display: "0 px", detail: "Safe at every container width." }
            ],
            [
              { value: 1, display: "248 px", detail: "min(100% - 2rem, 480px) keeps 16 px gutters." },
              { value: 1, display: "343 px", detail: "Centered with clean mobile breathing room." },
              { value: 1, display: "480 px", detail: "Caps at optimal dialog width." },
              { value: 1, display: "0 px", detail: "Never clips off-screen." }
            ],
            [
              { value: 1, display: "truncates cleanly", detail: "min-width: 0 lets overflow: hidden + ellipsis work." },
              { value: 1, display: "truncates cleanly", detail: "Action button remains pinned and reachable." },
              { value: 1, display: "full URL", detail: "Expands naturally when room exists." },
              { value: 1, display: "0 px", detail: "Immune to long unbroken strings." }
            ],
            [
              { value: 1, display: "16 px", detail: "clamp(1rem, 4vw, 4rem) floors at comfortable 16 px." },
              { value: 1, display: "16 px", detail: "Generous readable text column." },
              { value: 1, display: "58–64 px", detail: "Scales smoothly up to desktop cap." },
              { value: 1, display: "0 px", detail: "Balanced proportion everywhere." }
            ]
          ],
          summaryReadout: { label: "Components overflow-safe across all widths", value: "4 of 4" }
        }
      ]
    }
  },
  {
    slug: "scroll-driven-overscroll-containment",
    term: "Scroll-driven animations",
    aka: ["animation-timeline: scroll()", "overscroll-behavior: contain", "scroll chaining", "scroll-snap"],
    domain: "frontend-ui-engineering",
    short: "Bind scroll motion to compositor timelines and use overscroll-behavior: contain to stop nested scroll chaining.",
    definition: "Traditional scroll-linked effects attach JavaScript `scroll` listeners on the main thread, causing one-frame lag, jitter and dropped frames on mobile browsers because scrolling runs on the compositor thread. CSS Scroll-Driven Animations (`animation-timeline: scroll()` and `view()`) bind compositor-only keyframe animations directly to scroll progress with zero JavaScript execution per frame, eliminating jank and main-thread wakeups. Separately, `overscroll-behavior: contain` (and `scrollbar-gutter: stable`) stops scroll gestures inside modals, sidebars and chat panes from chaining into the underlying page or triggering accidental pull-to-refresh.",
    voiceLineage: {
      primaryVoice: "Emil Kowalski · Scroll Mechanics",
      voiceId: "kowalski-freiberg",
      traditionNote: "Combines compositor-native scroll timelines with clean scroll containment so scroll-linked interfaces feel physically locked to the finger instead of trailing a frame behind."
    },
    typicalValues: [
      "Add `overscroll-behavior: contain` to every scrollable modal body, drawer, dropdown list and chat pane.",
      "Reserve `scrollbar-gutter: stable` on scroll containers whose content toggles scrollbars to prevent horizontal layout jump.",
      "Wrap CSS scroll-driven animations in `@supports (animation-timeline: scroll())` and `@media (prefers-reduced-motion: no-preference)`."
    ],
    implementationNotes: [
      "Use `animation-timeline: scroll()` for reading progress bars and sticky header elevation, and `view()` for element-in-viewport reveals—animating only `transform` and `opacity`.",
      "Apply `overscroll-behavior-y: contain` on nested scroll regions so hitting the bottom of a sidebar does not yank the main document.",
      "Avoid body-scroll-lock hacks (`position: fixed; top: -scrollY`) when native `<dialog>` plus `overscroll-behavior: contain` solves scroll chaining cleanly without scroll-position jumps.",
      "When fallback JS is required for browsers without CSS scroll timelines, drive updates via `IntersectionObserver` or a passive scroll listener throttled to rAF."
    ],
    antiPatterns: [
      "Reading `window.scrollY` and writing `el.style.top` on every scroll event, causing rubber-band jitter and main-thread jank.",
      "Leaving default `overscroll-behavior: auto` on a scrollable modal or command palette so scrolling past the end scrolls the background page.",
      "Using `scroll-snap-type: y mandatory` on tall variable-height sections where users cannot read content taller than the viewport.",
      "Shipping heavy parallax scroll effects with no `prefers-reduced-motion` guard."
    ],
    triggerPhrases: [
      "scrolling modal scrolls background page",
      "scroll animation lags behind finger on mobile",
      "css animation-timeline scroll view",
      "overscroll-behavior contain drawer",
      "scrollbar appearing shifts page layout horizontally",
      "scroll linked progress bar without javascript"
    ],
    companionTerms: ["compositor-only-transform-opacity", "pointer-events-touch-hit-targets"],
    relatedTerms: ["layout-thrashing-reflow", "reduced-motion-accessible-focus", "view-transitions-api-morphing"],
    promptRule: "Use CSS scroll-driven animations on transform/opacity with feature and reduced-motion guards, and set `overscroll-behavior: contain` on nested scroll containers.",
    promptAvoid: "main-thread scroll listeners mutating layout styles, uncontained nested scrollers, and mandatory scroll-snap on oversized sections.",
    demoConfig: {
      archetype: "architecture-tradeoff-dial",
      caption: "Four techniques for scroll-linked UI effects. Compare compositor smoothness, zero main-thread cost, complex trigger flexibility and fallback breadth.",
      axes: ["Compositor frame lock", "Zero main-thread CPU", "Arbitrary JS logic hooks", "Legacy browser reach"],
      options: [
        { id: "css-scroll-timeline", label: "CSS animation-timeline (scroll/view)", scores: [100, 100, 20, 70], bestFor: "Reading progress bars, sticky header reveals and compositor parallax with progressive enhancement.", avoidWhen: "Scroll position must drive imperative WebGL cameras or non-CSS state machines." },
        { id: "io-observer", label: "IntersectionObserver + CSS transition", scores: [90, 90, 65, 100], bestFor: "Threshold-based reveal-once animations, lazy loading and active TOC section highlighting.", avoidWhen: "Continuous pixel-by-pixel scrubbed progress tied to exact scroll offset." },
        { id: "raf-scroll", label: "Passive scroll + rAF + transform", scores: [65, 45, 95, 100], bestFor: "Custom scrubbed canvas/3D scenes or cross-browser fallbacks needing exact JS math.", avoidWhen: "Simple progress bars or fades that CSS scroll timelines handle natively." },
        { id: "sync-scroll", label: "Sync scroll listener mutating top/height", scores: [10, 10, 95, 100], bestFor: "Almost never; creates frame lag and forced reflows.", avoidWhen: "Any production UI, especially on mobile touchscreens." }
      ],
      presets: [
        { id: "reading-bar", label: "Article reading progress bar", recommendedOptionId: "css-scroll-timeline", rationale: "Pure transform: scaleX() bound to scroll() runs at 120 fps on the compositor with zero JS." },
        { id: "toc-spy", label: "Docs table-of-contents active section", recommendedOptionId: "io-observer", rationale: "Only threshold crossings matter, so IntersectionObserver wakes JS sparsely with universal support." },
        { id: "webgl-scrolly", label: "Interactive 3D product scrub canvas", recommendedOptionId: "raf-scroll", rationale: "WebGL camera matrices require JS math, coalesced safely to one rAF commit per frame." }
      ]
    }
  },
  {
    slug: "fluid-responsive-type-scale",
    term: "Fluid typography",
    aka: ["clamp() font-size", "WCAG 1.4.4 resize text", "rem + vw formula", "accessible type scale"],
    domain: "frontend-ui-engineering",
    short: "Scale type smoothly with clamp() and test that users can double text size without losing content or functionality.",
    definition: "Fluid typography uses `clamp(min, preferred, max)` to interpolate heading and body sizes smoothly between mobile and desktop viewports instead of jumping abruptly at media-query breakpoints. With `font-size: clamp(1rem, 4vw, 3rem)`, the narrowing CSS viewport can cancel out page zoom while `4vw` controls the size. Mixing in `rem`, as in `clamp(1.5rem, 1rem + 2vw, 2.75rem)`, helps text grow, but `vw` can still offset part of the zoom. For WCAG 1.4.4, verify that text can double without loss of content or functionality.",
    voiceLineage: {
      primaryVoice: "Josh Comeau · CSS Typography",
      voiceId: "abramov-comeau",
      traditionNote: "Combines fluid CSS math with accessibility rigor, proving that a single rem-anchored clamp expression satisfies both visual proportion and WCAG 200% zoom."
    },
    typicalValues: [
      "Always include a `rem` component in the middle argument: `clamp(1.25rem, 1rem + 1.5vw, 2.25rem)`.",
      "Check actual text enlargement. Even `max <= 2.5 * min` can fall short at 200% zoom.",
      "Constrain body line length to `55ch–70ch` with unitless line-height (`1.5–1.6` for body, `1.1–1.25` for display)."
    ],
    implementationNotes: [
      "Never set `html { font-size: 10px }` in px; keep root font-size relative (`100%`) so users who raise OS/browser default font sizes get scaled text everywhere.",
      "Test every fluid heading at 100%, 200% and 400% browser zoom on a 1280 px viewport to check actual enlargement, clipping, overlap and usability.",
      "Use unitless `line-height` values rather than fixed px heights so line spacing scales with the font.",
      "Prefer `ch` or `rem` for max-width on reading columns so line length scales proportionally with font size."
    ],
    antiPatterns: [
      "Writing `font-size: clamp(1rem, 5vw, 3rem)` with a pure `vw` middle term that can cancel out page zoom.",
      "Setting `font-size: 62.5%` or `10px` on `html` and forgetting how third-party widgets or fixed px fallbacks interact with user font preferences.",
      "Fixing `line-height: 24px` or `height: 44px; overflow: hidden` on cards, clipping text when zoomed to 200%.",
      "Scaling body copy below `1rem` (16 px) on mobile or letting display headings grow so wide they wrap one word per line."
    ],
    triggerPhrases: [
      "clamp font size fails 200 percent zoom accessibility",
      "vw font size doesnt zoom in browser",
      "fluid typography formula with rem and vw",
      "wcag 1.4.4 resize text failure",
      "text clips or overlaps at 200 zoom",
      "unitless line height vs pixel line height"
    ],
    companionTerms: ["intrinsic-sizing-min-max-clamp", "font-loading-display-swap-fallback"],
    relatedTerms: ["css-container-queries-subgrid", "high-contrast-forced-colors-mode", "design-tokens-semantic-theming"],
    promptRule: "Use `rem` + `vw` in `clamp()`, unitless line-heights and relative root sizing. Verify text can double without loss of content or functionality.",
    promptAvoid: "pure-`vw` font sizes, fixed-pixel root font overrides, and fixed-height containers that clip zoomed text.",
    demoConfig: {
      archetype: "schema-contract-validator",
      caption: "Check fluid typography for zoom risks. Test whether text can reach twice its original size without clipping, overlap or loss of functionality.",
      baselineSchema: [
        { field: "root font-size", type: "100% (browser default)", required: true, constraint: "honors user OS/browser base font preference" },
        { field: "fluid clamp() preferred", type: "rem + vw/cqi hybrid", required: true, constraint: "verify actual text enlargement to 200%" },
        { field: "line-height", type: "unitless ratio", required: true, constraint: "1.45–1.65 body; never fixed px" },
        { field: "text containers", type: "min-height (no fixed height)", required: true, constraint: "grows vertically without clipping zoomed copy" }
      ],
      mutations: [
        {
          id: "pure-vw",
          label: "Use pure vw in clamp() preferred value",
          diffSummary: "- font-size: clamp(1.5rem, 1rem + 2vw, 3rem)\n+ font-size: clamp(1.5rem, 4vw, 3rem)",
          severity: "breaking",
          failingChecks: ["text doubles at 200% browser zoom in this test"],
          downstreamImpact: "Zooming to 200% on a 1280 px desktop fails to double text size because `vw` shrinks proportionally as CSS viewport pixels halve."
        },
        {
          id: "fixed-px-height",
          label: "Set fixed height: 48px and line-height: 20px on card title",
          diffSummary: "+ height: 48px; line-height: 20px; overflow: hidden;",
          severity: "breaking",
          failingChecks: ["unitless line-height", "no vertical clipping at 200% zoom"],
          downstreamImpact: "At 200% text zoom, lines can overlap and the fixed-height box can clip the headline."
        },
        {
          id: "root-px",
          label: "Override html font-size to 14px",
          diffSummary: "+ html { font-size: 14px; }",
          severity: "warning",
          failingChecks: ["respects browser default font-size setting"],
          downstreamImpact: "Users who configured Chrome default font size to 24 px for low vision are forced back down to 14 px."
        },
        {
          id: "rem-plus-vw",
          label: "Anchor preferred value in rem + cqi with unitless line-height",
          diffSummary: "+ font-size: clamp(1.5rem, 1.1rem + 1.8cqi, 2.75rem); line-height: 1.2;",
          severity: "warning",
          failingChecks: [],
          downstreamImpact: "Interpolates smoothly, but in a full-width 1280 px container 200% zoom enlarges text only about 1.4×. Test that higher zoom can double it without overlap or lost content."
        }
      ]
    }
  },
  {
    slug: "layout-shift-aspect-ratio-reservation",
    term: "Cumulative layout shift (CLS)",
    aka: ["CLS prevention", "aspect-ratio reservation", "intrinsic image dimensions", "skeleton geometry matching", "layout stability"],
    domain: "frontend-ui-engineering",
    short: "Reserve exact geometry up front for images, embeds, ads and async slots so late-arriving content never pushes the page down.",
    definition: "Cumulative Layout Shift occurs when visible elements move unexpectedly after first paint—typically because images lack intrinsic `width`/`height` or `aspect-ratio`, ads and third-party embeds expand from 0 px after JavaScript loads, or promo banners inject above existing content. Reserving the exact box geometry in the initial HTML and CSS (`width` and `height` attributes on `<img>`, `aspect-ratio` on responsive wrappers, `min-height` on ad/embed slots and geometry-matched skeletons) lets the browser compute the final layout on the very first pass before assets finish downloading. Shifts within 500 ms of a direct user click are excluded from CLS, whereas shifts triggered by late network responses, fonts or unreserved banners count directly against your field budget.",
    voiceLineage: {
      primaryVoice: "Addy Osmani · Visual Stability",
      voiceId: "addy-osmani",
      traditionNote: "Treats visual stability as an upfront layout contract: every asynchronous slot declares its geometric footprint in HTML/CSS before bytes arrive."
    },
    typicalValues: [
      "Good field CLS: ≤ 0.1 at p75; best-in-class pages target ≤ 0.02.",
      "Always declare intrinsic `width` and `height` attributes on `<img>` and `<video>` alongside `max-width: 100%; height: auto;`.",
      "Reserve `min-height` equal to the most frequent ad/embed height (or collapse only off-screen) so fills never shove articles down."
    ],
    implementationNotes: [
      "Include explicit `width` and `height` (or CSS `aspect-ratio`) on every responsive image, video and iframe so the browser computes its box before the first image byte lands.",
      "Render sticky promo bars or cookie banners as fixed bottom overlays (or reserve their top slot in SSR) instead of inserting them above the hero after hydration.",
      "Keep loading skeletons strictly height-matched to the resolved component; a 40 px spinner expanding into a 420 px chart creates a massive CLS spike.",
      "Inspect Layout Shift regions in Chrome DevTools Performance panel and attribute field CLS by DOM selector using the `web-vitals` attribution build."
    ],
    antiPatterns: [
      "Rendering `<img src={url} className=\"w-full\" />` with no `width`, `height` or `aspect-ratio` wrapper.",
      "Injecting an announcement bar or consent banner at the top of `<body>` 800 ms after load.",
      "Putting an empty `<div id=\"ad-slot\"></div>` above the fold that suddenly expands to 250 px once ad scripts load.",
      "Swapping a tiny loading spinner for a tall async widget above content the user is already reading."
    ],
    triggerPhrases: [
      "page jumps when images load",
      "fix high cls score",
      "ad slot pushes content down",
      "aspect-ratio reserve space before image loads",
      "cookie banner causes layout shift",
      "skeleton height mismatch cls"
    ],
    companionTerms: ["core-web-vitals-lcp-inp-cls", "font-loading-display-swap-fallback"],
    relatedTerms: ["intrinsic-sizing-min-max-clamp", "css-container-queries-subgrid", "module-preload-critical-rendering-path", "responsive-images-srcset-sizes"],
    promptRule: "Declare intrinsic dimensions or `aspect-ratio` on all media, match skeleton heights to resolved content, and reserve space for async slots and banners.",
    promptAvoid: "dimensionless images, post-load top banners injected into flow, and 0-height async slots above the fold.",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "CLS impact of four late-arriving page elements before and after reserving geometry in HTML/CSS. Unreserved slots blow past the 0.10 CLS limit; explicit reservation brings CLS near zero.",
      rowLabels: ["Hero product image", "Top promo banner", "Embedded video / ad slot", "Async reviews summary"],
      colLabels: ["Initial box height", "Final height", "Shifted viewport %", "CLS contribution"],
      colorScale: "status",
      modes: [
        {
          id: "unreserved",
          label: "Unreserved async slots",
          cells: [
            [
              { value: 0, display: "0 px", detail: "No width/height or aspect-ratio on <img>.", state: "warn" },
              { value: 360, display: "360 px", detail: "Expands when JPEG header arrives at 650 ms." },
              { value: 0, display: "55%", detail: "Title, price and CTA shoved down half the screen.", state: "warn" },
              { value: 0, display: "0.24", detail: "Single shift alone fails Core Web Vitals.", state: "warn" }
            ],
            [
              { value: 0, display: "0 px", detail: "Injected above header after hydration.", state: "warn" },
              { value: 56, display: "56 px", detail: "Pushes entire document downward." },
              { value: 0, display: "92%", detail: "Nearly the whole viewport shifts.", state: "warn" },
              { value: 0, display: "0.08", detail: "Causes mis-taps on navigation links.", state: "warn" }
            ],
            [
              { value: 0, display: "0 px", detail: "Empty div waits for third-party script.", state: "warn" },
              { value: 250, display: "250 px", detail: "Expands 1.4 s after load." },
              { value: 0, display: "48%", detail: "Article text jumps out from under reader.", state: "warn" },
              { value: 0, display: "0.14", detail: "Severe reading disruption.", state: "warn" }
            ],
            [
              { value: 0, display: "24 px spinner", detail: "Tiny spinner replaced by 180 px rating breakdown.", state: "warn" },
              { value: 180, display: "180 px", detail: "Grows 156 px when fetch resolves." },
              { value: 0, display: "35%", detail: "Pushes add-to-cart reviews below fold.", state: "warn" },
              { value: 0, display: "0.06", detail: "Avoidable skeleton mismatch.", state: "warn" }
            ]
          ],
          summaryReadout: { label: "Total session CLS (budget ≤ 0.10)", value: "0.52 (Poor)" }
        },
        {
          id: "reserved",
          label: "Geometry-reserved HTML & CSS",
          cells: [
            [
              { value: 1, display: "360 px (4/3)", detail: "Intrinsic width/height + aspect-ratio in HTML." },
              { value: 1, display: "360 px", detail: "Image decodes directly into its reserved box." },
              { value: 1, display: "0%", detail: "Zero sibling movement." },
              { value: 1, display: "0.00", detail: "Perfectly stable." }
            ],
            [
              { value: 1, display: "fixed overlay / SSR", detail: "Banner rendered in SSR flow or fixed bottom layer." },
              { value: 1, display: "56 px", detail: "No document reflow after load." },
              { value: 1, display: "0%", detail: "Header never moves." },
              { value: 1, display: "0.00", detail: "Zero mis-taps." }
            ],
            [
              { value: 1, display: "250 px min-height", detail: "Slot reserves standard embed height." },
              { value: 1, display: "250 px", detail: "Embed paints inside pre-allocated box." },
              { value: 1, display: "0%", detail: "Article text stays anchored." },
              { value: 1, display: "0.00", detail: "Reader never loses their line." }
            ],
            [
              { value: 1, display: "180 px skeleton", detail: "Skeleton matches final card geometry." },
              { value: 1, display: "180 px", detail: "In-place cross-fade on resolve." },
              { value: 1, display: "0%", detail: "No downstream shift." },
              { value: 1, display: "0.00", detail: "Calm, predictable paint." }
            ]
          ],
          summaryReadout: { label: "Total session CLS (budget ≤ 0.10)", value: "0.00 (Good)" }
        }
      ]
    }
  },
  {
    slug: "module-preload-critical-rendering-path",
    term: "Critical rendering path & `modulepreload`",
    aka: ["critical rendering path", "CRP", "modulepreload", "fetchpriority", "render-blocking resources"],
    domain: "frontend-ui-engineering",
    short: "Eliminate render-blocking discovery chains so HTML, critical CSS, LCP media and deep ES module graphs download in parallel.",
    definition: "The critical rendering path is the minimum sequence of bytes the browser must fetch, parse and execute before painting the initial viewport: HTML, render-blocking stylesheets, critical fonts, the LCP image and, for interactive routes, ES module dependency trees. Deep ES module graphs (`entry.js` imports `app.js` imports `vendor.js`) create multi-round-trip discovery waterfalls because the browser cannot request a child module until its parent downloads and parses. Emitting `<link rel=\"modulepreload\">` for critical ES chunks, marking the LCP hero `<img fetchpriority=\"high\">` in initial HTML, deferring non-critical scripts and inlining or minimizing blocking CSS collapses those serial round trips into one parallel burst.",
    voiceLineage: {
      primaryVoice: "Addy Osmani · Loading Performance",
      voiceId: "addy-osmani",
      traditionNote: "Applies browser preload-scanner mechanics to eliminate hidden network round trips across HTML, CSS and ES module dependency graphs."
    },
    typicalValues: [
      "Keep critical CSS lean (typically < 14–50 KB gzipped) and eliminate `@import` chains inside stylesheets.",
      "Preload only the 1–3 critical entry/shared chunks via `<link rel=\"modulepreload\">` rather than every lazy route.",
      "Make the LCP image URL visible to the HTML preload scanner with `fetchpriority=\"high\"` and never `loading=\"lazy\"`."
    ],
    implementationNotes: [
      "Audit the browser Network waterfall for serial chains: HTML, then CSS, then `@import` font/CSS, or `entry.js`, then `router.js`, then `chunk.js`.",
      "Configure your bundler (Vite, Rollup, webpack) to emit `<link rel=\"modulepreload\">` tags for direct critical route dependencies.",
      "Remove synchronous `<script>` tags in `<head>`; use `type=\"module\"` (deferred by default) or `defer`/`async` for third-party scripts.",
      "Avoid hiding the LCP image inside CSS `background-image` in an external stylesheet or client-side JS state; emit a real `<img>` in the initial HTML."
    ],
    antiPatterns: [
      "Chaining CSS files via `@import url(...)` inside a stylesheet, forcing serial fetches before first paint.",
      "Shipping a 4-level ES module chain with no `modulepreload`, adding 3 full network RTTs before hydration can even start.",
      "Putting `loading=\"lazy\"` on the above-the-fold hero image or fetching its URL only after React boots.",
      "Adding `<link rel=\"modulepreload\">` for 30 lazy below-the-fold chunks, starving the hero image and critical CSS of bandwidth."
    ],
    triggerPhrases: [
      "es module waterfall slows initial load",
      "critical rendering path optimization",
      "css @import blocks first paint",
      "lcp image discovered too late",
      "modulepreload vs preload",
      "render blocking scripts in head"
    ],
    companionTerms: ["speculative-prefetching-preloading", "suspense-waterfall-elimination"],
    relatedTerms: ["code-splitting-tree-shaking", "font-loading-display-swap-fallback", "core-web-vitals-lcp-inp-cls"],
    promptRule: "Keep the critical rendering path flat: expose the LCP image in initial HTML with `fetchpriority=\"high\"`, ban CSS `@import` chains, and emit `modulepreload` for critical ES dependencies.",
    promptAvoid: "CSS `@import` chains, lazy-loading the LCP hero, blocking head scripts, and unpreloaded deep ES module trees.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "Cold load over a 150 ms RTT mobile connection. Serial CSS `@import` and unpreloaded ES module chains stack 4 round trips; flattening the critical path downloads everything in parallel.",
      nodes: [
        { id: "html", label: "HTML document", layer: "RTT 1", defaultLatencyMs: 180 },
        { id: "css", label: "critical CSS", layer: "Asset", defaultLatencyMs: 160 },
        { id: "lcp", label: "hero LCP image", layer: "Asset", defaultLatencyMs: 220 },
        { id: "mod1", label: "entry.js, then app.js, then ui.js", layer: "Modules", defaultLatencyMs: 450 },
        { id: "paint", label: "LCP + interactive", layer: "Browser" }
      ],
      edges: [
        { from: "html", to: "css" },
        { from: "html", to: "lcp" },
        { from: "html", to: "mod1" },
        { from: "css", to: "paint" },
        { from: "lcp", to: "paint" },
        { from: "mod1", to: "paint" }
      ],
      scenarios: [
        {
          id: "chained",
          label: "Serial discovery (CSS @import + JS-discovered hero + no modulepreload)",
          nodeStates: { html: "healthy", css: "degraded", lcp: "failed", mod1: "failed", paint: "failed" },
          summaryMetric: { label: "LCP / Interactive", value: "2,450 ms LCP · 3,100 ms interactive" },
          explanation: "The browser waits for CSS @import, then JS downloads 3 serial module hops before finally discovering the hero image URL."
        },
        {
          id: "flattened",
          label: "Flat CRP (HTML hero fetchpriority=high + modulepreload)",
          nodeStates: { html: "healthy", css: "healthy", lcp: "healthy", mod1: "healthy", paint: "healthy" },
          summaryMetric: { label: "LCP / Interactive", value: "740 ms LCP · 1,120 ms interactive" },
          explanation: "The preload scanner discovers critical CSS, the high-priority hero image and all 3 critical ES modules immediately from the initial HTML."
        }
      ]
    }
  },
  {
    slug: "font-loading-display-swap-fallback",
    term: "Web font loading, `font-display` & metric overrides",
    aka: ["font-display swap", "FOIT vs FOUT", "size-adjust fallback font", "WOFF2 subsetting", "font layout shift"],
    domain: "frontend-ui-engineering",
    short: "Subset WOFF2 fonts, pick font-display deliberately, and metric-match fallbacks so text paints fast without shifting.",
    definition: "Browsers hide text (Flash of Invisible Text, FOIT) while waiting on custom web fonts by default, delaying readable paint and LCP on mobile networks, whereas `font-display: swap` shows a system fallback immediately but often causes a jarring Flash of Unstyled Text (FOUT) and CLS spike when the web font has wider glyphs. Modern font loading pairs self-hosted, unicode-range-subsetted WOFF2 files with CSS fallback font descriptors (`size-adjust`, `ascent-override`, `descent-override`, `line-gap-override`) so the system fallback occupies virtually the same bounding box as the custom face. Choosing `font-display: optional` for body copy (never shifting after a ~100 ms block window) or metric-adjusted `swap` for brand headings keeps both LCP and CLS green.",
    voiceLineage: {
      primaryVoice: "Addy Osmani · Asset Performance",
      voiceId: "addy-osmani",
      traditionNote: "Treats typography delivery as a first-class loading and stability engineering problem, eliminating invisible text and font-swap CLS through subsetting and metric overrides."
    },
    typicalValues: [
      "Ship WOFF2 only (97%+ browser support), subsetted by `unicode-range` (Latin subset typically 15–30 KB per weight).",
      "Preload at most 1–2 above-the-fold font files (with `crossorigin`) to avoid starving the LCP hero image.",
      "Match fallback metrics via `size-adjust` and `ascent-override` to cut font-swap CLS from ~0.12 down to < 0.01."
    ],
    implementationNotes: [
      "Self-host WOFF2 fonts on your own origin/CDN to eliminate an extra third-party DNS/TLS handshake and double-keyed HTTP cache misses.",
      "Use a variable font when shipping 3+ weights of one family, or individual static subsets when only 1–2 weights are used.",
      "Generate a metric-matched `@font-face` fallback (using tools like Fontaine, Capsize or Next.js font optimization) before applying `font-display: swap`.",
      "Always include the `crossorigin` attribute on `<link rel=\"preload\" as=\"font\">`, otherwise the browser downloads the font twice."
    ],
    antiPatterns: [
      "Using default `font-display: auto/block`, leaving headlines invisible for 3 seconds on slow 3G/4G connections.",
      "Shipping `font-display: swap` without metric overrides when the custom font is 20% wider than Arial, causing multi-line rewraps and high CLS.",
      "Preloading 8 font weights and italic files in `<head>`, congesting bandwidth ahead of critical CSS and the hero image.",
      "Forgetting `crossorigin` on font preload links, causing a duplicate download."
    ],
    triggerPhrases: [
      "text invisible while web font loads",
      "font swap causes layout shift cls",
      "font-display swap vs optional vs fallback",
      "preload font downloads twice crossorigin",
      "size-adjust fallback font metrics",
      "self host woff2 subsetting"
    ],
    companionTerms: ["layout-shift-aspect-ratio-reservation", "fluid-responsive-type-scale"],
    relatedTerms: ["module-preload-critical-rendering-path", "core-web-vitals-lcp-inp-cls", "speculative-prefetching-preloading"],
    promptRule: "Self-host subsetted WOFF2 fonts, match fallback metrics with `size-adjust` overrides, preload at most 1–2 critical faces with `crossorigin`, and pick `swap` or `optional` deliberately.",
    promptAvoid: "invisible FOIT blocking, unadjusted `swap` reflows, preloading every font weight, or omitting `crossorigin` on font preloads.",
    demoConfig: {
      archetype: "architecture-tradeoff-dial",
      caption: "Four web-font loading strategies scored on instant text readability, zero layout shift, brand fidelity on first visit and bandwidth frugality.",
      axes: ["Instant readable text (LCP)", "Zero layout shift (CLS)", "Brand font on cold visit", "Zero extra bytes"],
      options: [
        { id: "block", label: "font-display: block (FOIT)", scores: [25, 95, 100, 35], bestFor: "Icon fonts where fallback letters would show gibberish boxes.", avoidWhen: "Readable headlines or body text where invisible text hurts LCP." },
        { id: "raw-swap", label: "font-display: swap (unadjusted)", scores: [95, 30, 95, 45], bestFor: "Rarely ideal; metric-matched swap strictly dominates it for visual stability.", avoidWhen: "Above-the-fold text where glyph width mismatch causes visible reflow." },
        { id: "matched-swap", label: "Subset WOFF2 + metric-matched swap", scores: [95, 85, 95, 45], bestFor: "Brand headings and product UI that need both fast LCP and brand typography on cold load.", avoidWhen: "Ultra-minimal apps that prefer zero font downloads altogether." },
        { id: "optional", label: "font-display: optional", scores: [92, 100, 72, 65], bestFor: "High-traffic news, docs and body copy where zero CLS beats cold-visit brand font.", avoidWhen: "Display hero typography that marketing requires on the very first uncached load." },
        { id: "system-stack", label: "System UI font stack (no download)", scores: [100, 100, 15, 100], bestFor: "Internal tools, admin dashboards and speed-critical apps where native OS feel is desired.", avoidWhen: "Consumer brands that rely on custom display type." }
      ],
      presets: [
        { id: "brand-hero", label: "Consumer storefront hero & headings", recommendedOptionId: "matched-swap", rationale: "Shows readable metric-matched text immediately and swaps into the brand face with near-zero CLS." },
        { id: "docs-body", label: "High-traffic editorial body copy", recommendedOptionId: "optional", rationale: "Guarantees zero layout shift on cold visits while caching the web font for every subsequent page." },
        { id: "admin-tool", label: "Internal operations dashboard", recommendedOptionId: "system-stack", rationale: "Zero font bytes, zero shift and native OS crispness." }
      ]
    }
  },
  {
    slug: "xss-csp-trusted-types-sanitization",
    term: "Cross-site scripting (XSS)",
    aka: ["XSS prevention", "Strict CSP", "Trusted Types", "DOMPurify sanitization", "DOM XSS sinks"],
    domain: "frontend-ui-engineering",
    short: "Eliminate XSS by avoiding unsafe DOM sinks, sanitizing rich HTML strictly, and enforcing nonce-based CSP plus Trusted Types.",
    definition: "Cross-Site Scripting (XSS) lets attacker-controlled input execute arbitrary JavaScript in a user's origin, stealing session tokens, forging authenticated actions and exfiltrating private data. Defense in depth layers three controls: prefer safe text/attribute APIs (`textContent`, JSX escaping) over raw HTML sinks (`innerHTML`, `dangerouslySetInnerHTML`, `document.write`, `javascript:` URLs), sanitize unavoidable rich HTML through a maintained allowlist sanitizer (such as DOMPurify) right before insertion, and ship a Strict Content Security Policy (`script-src 'nonce-...' 'strict-dynamic'`) backed by `require-trusted-types-for 'script'` so the browser blocks unvetted strings from ever reaching DOM XSS sinks. Storing session auth in `HttpOnly`, `Secure`, `SameSite` cookies rather than `localStorage` further limits blast radius if a third-party script is compromised.",
    voiceLineage: {
      primaryVoice: "Simon Willison · Web Security",
      voiceId: "context-security-practitioners",
      traditionNote: "Applies strict trust-boundary engineering to the browser DOM, treating untrusted strings and third-party scripts as hostile until validated by structural policy and sink-level types."
    },
    typicalValues: [
      "Strict CSP header: `script-src 'nonce-<random>' 'strict-dynamic'; object-src 'none'; base-uri 'none';` — zero `'unsafe-inline'` or `'unsafe-eval'`.",
      "Validate user-supplied link URLs to allow only `https:`, `http:` or `mailto:` (blocking `javascript:` and `data:`).",
      "Enforce `require-trusted-types-for 'script'` in report-only first, then enforcing mode, funneling HTML sinks through one audited policy."
    ],
    implementationNotes: [
      "Never pass user, markdown or LLM-generated HTML straight into `dangerouslySetInnerHTML` or `innerHTML`; sanitize with DOMPurify at the sink or render via a safe AST component tree.",
      "Validate dynamic `href` and `src` props against an explicit protocol allowlist (`new URL(input, origin).protocol`) because JSX escaping does not block `href=\"javascript:...\"`.",
      "Deploy Strict CSP with per-request cryptographic nonces instead of huge domain allowlists that can be bypassed via JSONP or CDN-hosted script gadgets.",
      "Keep session tokens in `HttpOnly` cookies rather than `localStorage` so an XSS gadget cannot read and exfiltrate long-lived credentials."
    ],
    antiPatterns: [
      "Rendering LLM markdown output directly via `dangerouslySetInnerHTML` or regex-stripping `<script>` tags by hand.",
      "Shipping `Content-Security-Policy: script-src 'self' 'unsafe-inline' 'unsafe-eval' https:` which provides almost zero XSS protection.",
      "Binding untrusted URLs directly to `<a href={userUrl}>`, allowing `javascript:alert(1)` execution on click.",
      "Storing bearer JWTs in `localStorage` where any compromised third-party analytics script can steal them."
    ],
    triggerPhrases: [
      "safely render user markdown or llm html",
      "dangerouslysetinnerhtml xss vulnerability",
      "strict csp with nonce and strict-dynamic",
      "href javascript url xss in react",
      "trusted types browser enforcement",
      "localstorage jwt xss risk"
    ],
    companionTerms: ["shadow-dom-style-encapsulation", "error-boundaries-graceful-recovery"],
    relatedTerms: ["zero-trust-least-privilege", "react-server-components-boundary", "progressive-enhancement-html-first"],
    promptRule: "Avoid raw HTML DOM sinks, allowlist-sanitize unavoidable HTML at the sink, validate URL protocols, and enforce nonce-based Strict CSP plus Trusted Types.",
    promptAvoid: "regex HTML sanitization, `'unsafe-inline'` CSP policies, unvalidated `href` props, and session JWTs in `localStorage`.",
    demoConfig: {
      archetype: "schema-contract-validator",
      caption: "Client XSS security contract for an app rendering user and AI markdown. Regex stripping, unvalidated hrefs and unsafe-inline CSP break protection; DOMPurify + Strict CSP + Trusted Types hold.",
      baselineSchema: [
        { field: "DOM HTML sinks", type: "DOMPurify + Trusted Types", required: true, constraint: "no raw innerHTML / dangerouslySetInnerHTML" },
        { field: "dynamic href / src", type: "protocol allowlist", required: true, constraint: "https:, http:, mailto: only (blocks javascript:)" },
        { field: "Content-Security-Policy", type: "nonce + strict-dynamic", required: true, constraint: "no unsafe-inline, no unsafe-eval, base-uri none" },
        { field: "session storage", type: "HttpOnly Secure cookie", required: true, constraint: "tokens inaccessible to document.cookie / localStorage" }
      ],
      mutations: [
        {
          id: "regex-sanitize",
          label: "Replace DOMPurify with regex stripping <script>",
          diffSummary: "- DOMPurify.sanitize(html)\n+ html.replace(/<script.*?>.*?<\\/script>/gi, '')",
          severity: "breaking",
          failingChecks: ["HTML allowlist sanitization at DOM sink"],
          downstreamImpact: "Bypassed trivially by `<img src=x onerror=...>` or SVG onload payloads, yielding full origin XSS."
        },
        {
          id: "raw-href",
          label: "Pass unvalidated URL directly to <a href={link}>",
          diffSummary: "- safeUrl(link)\n+ href={link}",
          severity: "breaking",
          failingChecks: ["URL protocol allowlist enforced"],
          downstreamImpact: "An attacker-supplied `javascript:` URL executes arbitrary script in the victim's session on click."
        },
        {
          id: "unsafe-inline",
          label: "Add 'unsafe-inline' to script-src CSP to silence widget error",
          diffSummary: "+ script-src 'self' 'unsafe-inline'",
          severity: "breaking",
          failingChecks: ["Strict CSP without unsafe-inline"],
          downstreamImpact: "Disables CSP protection against injected inline scripts and event handlers across the entire site."
        },
        {
          id: "trusted-types",
          label: "Enable require-trusted-types-for 'script' with audited policy",
          diffSummary: "+ Content-Security-Policy: require-trusted-types-for 'script'; trusted-types dompurify",
          severity: "compatible",
          failingChecks: [],
          downstreamImpact: "Browser runtime blocks any future accidental assignment of raw strings to innerHTML or script sinks."
        }
      ]
    }
  },
  {
    slug: "error-boundaries-graceful-recovery",
    term: "Error boundary",
    aka: ["fault isolation UI", "React componentDidCatch", "resetKeys recovery", "graceful degradation"],
    domain: "frontend-ui-engineering",
    short: "Isolate widget crashes behind granular error boundaries with retry and telemetry so one fault never white-screens.",
    definition: "Without error boundaries, a single uncaught runtime exception inside a secondary widget—such as a malformed chart datum or missing optional field—unmounts the entire client component tree and leaves the user staring at a blank white screen. Placing granular error boundaries around independent regions (navigation shell, primary workspace, secondary widgets) acts as a frontend bulkhead: the crashing panel swaps to a localized fallback with a retry or reset action (`resetKeys` tied to route or selection changes) while the rest of the page stays usable. Because React error boundaries only catch render and lifecycle errors—not async promises or event handlers—complete frontend resilience pairs them with explicit async error states, chunk-load reload recovery and structured error reporting.",
    voiceLineage: {
      primaryVoice: "Google SRE · Frontend Fault Isolation",
      voiceId: "hightower-google-sre",
      traditionNote: "Translates bulkhead fault isolation and graceful degradation from distributed services to browser UI trees, bounding blast radius per widget instead of failing the whole page."
    },
    typicalValues: [
      "Layer at least three tiers: root safety net, per-route boundary, and per-widget boundaries around risky/third-party panels.",
      "Reset boundary state automatically when route params or `resetKeys` change so navigating away clears the fallback.",
      "Log structured error context (boundary name, route, release SHA, component stack) to observability—never swallow silently."
    ],
    implementationNotes: [
      "Place error boundaries around third-party embeds, data visualizations, rich editors and independently fetched panels so a crash never kills navigation or checkout.",
      "Provide a real recovery path in every fallback UI: a Retry button that resets query cache and boundary state, or a link back to a safe route.",
      "Handle stale code-split chunk failures (`ChunkLoadError` after a new deploy) by prompting or performing a guarded one-time reload instead of looping forever.",
      "Remember that event handlers and async callbacks bypass React error boundaries; catch them explicitly or forward fatal errors into state."
    ],
    antiPatterns: [
      "Shipping zero error boundaries (or only one root boundary), so a single broken chart white-screens the entire checkout page.",
      "Rendering a dead-end 'Something went wrong' box with no Retry action, no way to navigate out and no telemetry logged.",
      "Forgetting to reset the error boundary on route change so the crash fallback stays stuck after clicking a new nav link.",
      "Assuming an Error Boundary catches rejected promises inside `onClick` handlers."
    ],
    triggerPhrases: [
      "one broken widget white screens entire react app",
      "where to place error boundaries",
      "error boundary doesnt clear on route change",
      "chunkloaderror after deploy",
      "error boundary doesnt catch async errors",
      "graceful fallback ui with retry"
    ],
    companionTerms: ["streaming-ssr-suspense-boundaries", "aria-live-polite-vs-assertive"],
    relatedTerms: ["service-circuit-breaker-bulkhead", "xss-csp-trusted-types-sanitization", "derived-state-vs-effect-sync"],
    promptRule: "Wrap routes and risky widgets in granular error boundaries with `resetKeys`, actionable retry recovery, telemetry logging and explicit async/chunk error handling.",
    promptAvoid: "root-only or missing error boundaries, dead-end fallbacks with no retry/reset, and assuming boundaries catch async handler errors.",
    demoConfig: {
      archetype: "funnel-flow-sankey",
      caption: "An illustrative 10,000 checkout sessions where a secondary recommendations widget throws on malformed data. Without a widget boundary, every crash kills checkout; granular boundaries isolate the blast radius.",
      modes: [
        {
          id: "no-boundary",
          label: "No widget error boundary (root crash)",
          steps: [
            { label: "Checkout page opened", count: 10000, pctOfStart: 100 },
            { label: "Recommendations widget throws", count: 10000, pctOfStart: 100, dropoffNote: "Uncaught render error bubbles to root and unmounts the entire tree." },
            { label: "User sees usable checkout form", count: 0, pctOfStart: 0, dropoffNote: "Blank white screen blocks payment." },
            { label: "Order completed", count: 0, pctOfStart: 0, dropoffNote: "100% revenue loss from a non-critical widget." }
          ],
          headlineMetric: { label: "Affected sessions completing checkout", value: "0%" }
        },
        {
          id: "granular-boundary",
          label: "Granular widget boundary + retry",
          steps: [
            { label: "Checkout page opened", count: 10000, pctOfStart: 100 },
            { label: "Widget isolated to local fallback", count: 10000, pctOfStart: 100, dropoffNote: "Error reported to telemetry; Pay button and cart stay mounted." },
            { label: "User sees usable checkout form", count: 9850, pctOfStart: 98.5, dropoffNote: "Minor drop from users who paused to retry recommendations." },
            { label: "Order completed", count: 9600, pctOfStart: 96, dropoffNote: "Core checkout succeeds despite secondary widget failure." }
          ],
          headlineMetric: { label: "Affected sessions completing checkout", value: "96.0%" }
        }
      ]
    }
  },
  {
    slug: "rendering-strategies-csr-ssr-ssg-isr",
    term: "Rendering strategies: CSR, SSR, SSG & ISR",
    aka: [
      "ssr vs csr",
      "ssg vs ssr",
      "incremental static regeneration",
      "static site generation",
      "server-side rendering"
    ],
    domain: "frontend-ui-engineering",
    short: "Choose per route whether HTML is built in the browser, per request, at build time, or by revalidation.",
    definition: "A rendering strategy decides where and when a route's HTML is produced: in the browser (CSR), on the server for each request (SSR), once at build time (SSG), or ahead of time and then regenerated after an interval or an event (ISR). Pick the wrong one and a page goes stale, shows an empty shell until JavaScript runs, or repeats server work for content that rarely changes. Decide per route by asking whether the HTML differs per user, how old it may be, and whether crawlers need it. Shared pages can be static or regenerated, per-user pages need SSR or CSR, and public pages should carry their main content in the initial HTML.",
    voiceLineage: {
      primaryVoice: "Addy Osmani · Rendering on the Web",
      voiceId: "addy-osmani",
      traditionNote: "Web performance practice treats rendering as a choice about where work happens, weighing first paint, interactivity, freshness and server load for each kind of page."
    },
    typicalValues: [
      "Same HTML for everyone, changes only when you deploy: SSG. Examples are docs, changelogs and legal pages.",
      "Same HTML for everyone, may be minutes or hours old: ISR. In the Next.js App Router without Cache Components, `export const revalidate = 3600` sets a one-hour interval.",
      "HTML depends on the user or must be current on every request: SSR. Send personalized HTML with `Cache-Control: private, no-store`.",
      "Behind a login, highly interactive, no need for indexing: CSR is acceptable."
    ],
    implementationNotes: [
      "List every route and record three facts: does the HTML differ per user, how old may it be, and must crawlers or link previews read it.",
      "Start each route as static. Move it to ISR if content changes between deploys and may be slightly old, and to SSR if the HTML depends on the request or must always be current.",
      "Keep a mostly shared page static and load the small personal part, such as a cart count, separately.",
      "For ISR, set the interval from the accepted age and also trigger revalidation when content is published. With time-based revalidation in Next.js, the first request after the interval still gets the old page while a new one is generated.",
      "Check a production build: fetch the raw HTML and confirm the main content is there, then inspect the cache headers for each route."
    ],
    antiPatterns: [
      "Using one strategy for the whole app, so marketing pages repeat server work on every visit or account pages show old data.",
      "Reading cookies in a shared root layout. In the Next.js App Router this can switch every route below it to per-request rendering and lose static caching.",
      "Letting a shared CDN cache personalized SSR HTML, so one user's data is served to another user.",
      "Building public product or article pages as CSR only, so crawlers and link preview bots that do not run JavaScript see an empty page.",
      "Rebuilding a large site for every content edit, so a small text fix waits for thousands of unchanged pages."
    ],
    triggerPhrases: [
      "should this page be ssr or static",
      "ssr vs ssg vs isr which one",
      "page shows old content until I redeploy",
      "google sees a blank page on my react app",
      "link preview is empty when I share my page",
      "every page is server rendered and slow",
      "how to update a static page without a rebuild"
    ],
    companionTerms: [
      "streaming-ssr-suspense-boundaries",
      "edge-cdn-stale-while-revalidate",
      "react-server-components-boundary",
      "hydration-selective-hydration"
    ],
    relatedTerms: [
      "islands-architecture-partial-hydration",
      "core-web-vitals-lcp-inp-cls",
      "http-caching-etag-conditional-requests",
      "client-cache-stale-while-revalidate",
      "progressive-enhancement-html-first"
    ],
    promptRule: "Per route, note allowed staleness, per-user content and indexing needs, then pick SSG, ISR, SSR or CSR. Default to static; use SSR when HTML is per-user or must be current.",
    promptAvoid: "one strategy for the whole app, CSR for public indexed pages, or shared caching of personalized HTML.",
    demoConfig: {
      archetype: "architecture-tradeoff-dial",
      caption: "A public product page built as CSR sends an empty shell first. Pick a route type to see which strategy fits; scores are illustrative and higher is better.",
      axes: [
        "Data freshness",
        "Per-user content",
        "Content in first HTML",
        "CDN cacheable HTML",
        "Low server work"
      ],
      options: [
        {
          id: "csr",
          label: "CSR: built in the browser",
          scores: [90, 90, 5, 95, 80],
          bestFor: "Tools behind a login, such as editors and internal dashboards, where indexing does not matter",
          avoidWhen: "The page is public. The first HTML is a shell, so content waits for JavaScript and data, and some bots never see it"
        },
        {
          id: "ssr",
          label: "SSR: built per request",
          scores: [95, 95, 95, 20, 20],
          bestFor: "Pages whose HTML depends on the user or must be current on every request",
          avoidWhen: "Everyone gets the same HTML and it rarely changes. The server repeats the same work on every visit"
        },
        {
          id: "ssg",
          label: "SSG: built at deploy",
          scores: [15, 5, 100, 100, 95],
          bestFor: "Docs, legal pages and other shared content that changes only when you deploy",
          avoidWhen: "Content changes between deploys or differs per user. Visitors see the old version until the next build"
        },
        {
          id: "isr",
          label: "ISR: static, then regenerated",
          scores: [65, 5, 100, 90, 80],
          bestFor: "Large sets of shared pages that change between deploys and may be slightly old",
          avoidWhen: "The HTML is personal, or an old value would cause harm, such as an account balance"
        }
      ],
      presets: [
        {
          id: "product-page",
          label: "Public product page, edited a few times a day",
          recommendedOptionId: "isr",
          rationale: "Everyone sees the same HTML, crawlers need it, and a short delay is fine. Regenerate on an interval and when an edit is published."
        },
        {
          id: "docs-page",
          label: "Docs page, changed only by a deploy",
          recommendedOptionId: "ssg",
          rationale: "The content cannot change between deploys, so building it once is enough and the CDN can serve it."
        },
        {
          id: "order-history",
          label: "Order history for a signed-in user",
          recommendedOptionId: "ssr",
          rationale: "The HTML differs per user and must be current. Render it per request and keep it out of shared caches."
        },
        {
          id: "internal-editor",
          label: "Internal diagram editor behind a login",
          recommendedOptionId: "csr",
          rationale: "No crawler needs it and nearly all of the interface depends on JavaScript, so server HTML adds little."
        }
      ]
    }
  },
  {
    slug: "responsive-images-srcset-sizes",
    term: "Responsive images (srcset & sizes)",
    aka: ["srcset w descriptor", "img sizes attribute", "resolution switching", "retina images"],
    domain: "frontend-ui-engineering",
    short: "Offer image files at several widths and tell the browser how wide the image will be on the page.",
    definition: "Responsive images let the browser choose among several files of the same picture. The srcset attribute lists each file with its real pixel width, and sizes states how wide the image will be displayed at each viewport width. The browser usually chooses before layout is known, so without an accurate sizes value it assumes the image fills the viewport and small cards download files that are far too large. Pick candidate widths by multiplying the displayed width by the pixel densities you support.",
    voiceLineage: {
      primaryVoice: "Addy Osmani · Image Loading",
      voiceId: "addy-osmani",
      traditionNote: "Image loading practice in web performance describes the layout in markup so the browser can choose a suitable file early, instead of leaving that choice to scripts."
    },
    typicalValues: [
      "Needed pixel width = displayed width in CSS px × device pixel ratio. A 400 px slot at 2x needs an 800 px file.",
      "With `w` descriptors and no `sizes`, the browser assumes `100vw`.",
      "Files at 400, 800, 1200 and 1600 px wide are a reasonable starting set. Cover the smallest slot at 1x up to the largest slot at 2x.",
      "For an image with one fixed size, such as a 48 px avatar, `1x` and `2x` descriptors are enough and `sizes` is not needed."
    ],
    implementationNotes: [
      "Measure the displayed width of the image at each layout breakpoint in the browser's developer tools.",
      "Generate files from the smallest slot at 1x to the largest slot at 2x. Do not upscale past the original.",
      "List each file with its real width, for example `srcset=\"card-400.jpg 400w, card-800.jpg 800w\"`.",
      "Write `sizes` to match the layout, for example `sizes=\"(max-width: 640px) 100vw, 400px\"`. The first matching condition wins, and the last value has no condition.",
      "Keep `src`, `width` and `height`. Then read `currentSrc` at several viewport widths and densities with an empty cache, since browsers may reuse a larger cached file."
    ],
    antiPatterns: [
      "Adding `w` descriptors without `sizes`, so the browser assumes 100vw and a small card downloads a file meant for the full viewport.",
      "Copying `sizes=\"100vw\"` onto images in a grid, which causes the same oversized downloads.",
      "Writing a `w` value that differs from the file's real width, so the browser computes the wrong density and may pick a blurry or oversized file.",
      "Using a percentage such as `50%` in `sizes`. Percentages are not valid there, so the browser ignores that value.",
      "Using `fill` on the Next.js Image component without `sizes`, so the browser assumes 100vw and small images load large files."
    ],
    triggerPhrases: [
      "images are too big on mobile",
      "properly size images lighthouse warning",
      "how to write the sizes attribute",
      "srcset always loads the largest image",
      "image looks blurry on retina screen",
      "thumbnail downloads the full size photo",
      "next image fill sizes warning"
    ],
    companionTerms: [
      "layout-shift-aspect-ratio-reservation",
      "core-web-vitals-lcp-inp-cls",
      "speculative-prefetching-preloading"
    ],
    relatedTerms: ["responsive-breakpoints-content-first", "css-container-queries-subgrid", "vector-vs-raster-bleed-trim", "edge-cdn-stale-while-revalidate", "lazy-loading"],
    promptRule: "Give content images a srcset with real w widths and a sizes value matching the displayed width at each breakpoint. Keep src, width and height, then check currentSrc at 1x and 2x.",
    promptAvoid: "w descriptors without sizes, 100vw on grid cards, or one large file for every screen.",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "The card is full width up to 640 px and 400 px wide above that. Cells show the file chosen if the browser takes the smallest one covering slot × density; real browsers may differ.",
      rowLabels: ["Phone, 360 px viewport", "Tablet, 768 px viewport", "Desktop, 1440 px viewport"],
      colLabels: ["1x screen", "2x screen"],
      colorScale: "status",
      modes: [
        {
          id: "no-sizes",
          label: "srcset without sizes",
          cells: [
            [
              {
                value: 400,
                display: "400w",
                detail: "The browser assumes 360 px, which happens to be right. It needs 360 px and picks 400w.",
                state: "active"
              },
              {
                value: 800,
                display: "800w",
                detail: "The browser assumes 360 px, which happens to be right. It needs 720 px and picks 800w.",
                state: "active"
              }
            ],
            [
              {
                value: 800,
                display: "800w",
                detail: "The browser assumes 768 px and picks 800w. The 400 px card needs 400 px, so the file is 2 times as wide as needed.",
                state: "warn"
              },
              {
                value: 1600,
                display: "1600w",
                detail: "The browser assumes 768 px × 2 = 1536 px and picks 1600w. The card needs 800 px, so the file is 2 times as wide as needed.",
                state: "warn"
              }
            ],
            [
              {
                value: 1600,
                display: "1600w",
                detail: "The browser assumes 1440 px and picks 1600w. The card needs 400 px, so the file is 4 times as wide as needed.",
                state: "warn"
              },
              {
                value: 1600,
                display: "1600w",
                detail: "The browser assumes 1440 px × 2 = 2880 px. No file is that wide, so it picks the largest, 1600w. The card needs 800 px.",
                state: "warn"
              }
            ]
          ],
          summaryReadout: {
            label: "Cases loading a larger file than necessary",
            value: "4 of 6"
          }
        },
        {
          id: "one-file",
          label: "One 1600 px file for everyone",
          cells: [
            [
              {
                value: 1600,
                display: "1600 px",
                detail: "The slot needs 360 px. The file is about 4.4 times as wide as needed.",
                state: "warn"
              },
              {
                value: 1600,
                display: "1600 px",
                detail: "The slot needs 360 px × 2 = 720 px. The file is about 2.2 times as wide as needed.",
                state: "warn"
              }
            ],
            [
              {
                value: 1600,
                display: "1600 px",
                detail: "The slot needs 400 px. The file is 4 times as wide as needed.",
                state: "warn"
              },
              {
                value: 1600,
                display: "1600 px",
                detail: "The slot needs 400 px × 2 = 800 px. The file is 2 times as wide as needed.",
                state: "warn"
              }
            ],
            [
              {
                value: 1600,
                display: "1600 px",
                detail: "The slot needs 400 px. The file is 4 times as wide as needed.",
                state: "warn"
              },
              {
                value: 1600,
                display: "1600 px",
                detail: "The slot needs 400 px × 2 = 800 px. The file is 2 times as wide as needed.",
                state: "warn"
              }
            ]
          ],
          summaryReadout: {
            label: "Cases loading a larger file than necessary",
            value: "6 of 6"
          }
        },
        {
          id: "matched-sizes",
          label: "srcset with sizes=\"(max-width: 640px) 100vw, 400px\"",
          cells: [
            [
              {
                value: 400,
                display: "400w",
                detail: "The slot is 100vw = 360 px. It needs 360 px, so 400w is the smallest file that covers it.",
                state: "active"
              },
              {
                value: 800,
                display: "800w",
                detail: "The slot is 100vw = 360 px. It needs 720 px, so 800w is the smallest file that covers it.",
                state: "active"
              }
            ],
            [
              {
                value: 400,
                display: "400w",
                detail: "The slot is 400 px. It needs 400 px, so 400w fits exactly.",
                state: "active"
              },
              {
                value: 800,
                display: "800w",
                detail: "The slot is 400 px. It needs 800 px, so 800w fits exactly.",
                state: "active"
              }
            ],
            [
              {
                value: 400,
                display: "400w",
                detail: "The slot is 400 px. It needs 400 px, so 400w fits exactly.",
                state: "active"
              },
              {
                value: 800,
                display: "800w",
                detail: "The slot is 400 px. It needs 800 px, so 800w fits exactly.",
                state: "active"
              }
            ]
          ],
          summaryReadout: {
            label: "Cases loading a larger file than necessary",
            value: "0 of 6"
          }
        }
      ]
    }
  },
  {
    slug: "event-loop",
    term: "Event loop",
    aka: [
      "JavaScript event loop",
      "browser event loop",
      "task queue",
      "microtask queue",
      "macrotasks and microtasks"
    ],
    domain: "frontend-ui-engineering",
    short: "The event loop decides when the browser runs JavaScript callbacks, handles input and updates the screen.",
    definition: "The browser's event loop runs tasks one at a time and coordinates them with rendering. After a task finishes, the browser drains the microtask queue, including promise callbacks and any new microtasks they schedule. A chain of microtasks can keep the page frozen even though the code is asynchronous. Schedule work in a later task when input or rendering needs a chance to run.",
    voiceLineage: {
      primaryVoice: "Addy Osmani · Event loop",
      voiceId: "addy-osmani",
      traditionNote: "Browser performance engineering traces the order of scheduled work to explain when a page can respond to its users."
    },
    typicalValues: [
      "Use queueMicrotask() for a small update that must follow the current synchronous code and precede the next task.",
      "A callback passed to setTimeout(fn, 0) runs in a later task and may wait longer than the requested delay.",
      "The browser can render between tasks, but a task boundary does not guarantee a paint."
    ],
    implementationNotes: [
      "Trace the synchronous work in the input handler before examining its callbacks.",
      "Mark promise reactions and queueMicrotask() callbacks as microtasks.",
      "Check whether each microtask schedules more work before the queue can empty.",
      "Move independent batches of expensive work into separate tasks.",
      "Record the interaction in browser performance tools and check when input and rendering actually run."
    ],
    antiPatterns: [
      "Splitting a calculation into a chain of resolved promises keeps the microtask queue busy and delays input.",
      "Putting expensive synchronous work at the start of an async function still blocks the caller.",
      "Treating a zero-delay timer as an immediate callback produces incorrect execution-order assumptions.",
      "Assuming every task boundary paints a frame can leave a loading indicator invisible during processing."
    ],
    triggerPhrases: [
      "why does async code freeze the browser",
      "promise then runs before setTimeout",
      "microtask vs macrotask order",
      "why doesn't my spinner appear",
      "queueMicrotask blocks rendering",
      "when does the browser paint"
    ],
    companionTerms: ["main-thread-long-tasks-yielding", "web-workers-off-main-thread"],
    relatedTerms: [
      "core-web-vitals-lcp-inp-cls",
      "debouncing-throttling-input-scheduling",
      "layout-thrashing-reflow"
    ],
    promptRule: "Trace synchronous code, microtasks and later tasks in execution order. Schedule expensive batches in separate tasks so the browser can handle input and render.",
    promptAvoid: "using resolved promises to yield for rendering or assuming a timer guarantees a paint",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "A click schedules a zero-delay status timer, then starts two batches. Compare chained microtasks with zero-delay timers scheduled in the same window. The numbers show callback order.",
      rowLabels: ["Status timer", "Batch A", "Batch B"],
      colLabels: ["Run order", "Queue"],
      colorScale: "status",
      modes: [
        {
          id: "microtasks",
          label: "Chain microtasks",
          cells: [
            [
              {
                value: 3,
                display: "3rd",
                detail: "The status callback waits until both microtasks finish.",
                state: "warn"
              },
              {
                value: 1,
                display: "Task",
                detail: "The click handler called setTimeout(showStatus, 0) first.",
                state: "warn"
              }
            ],
            [
              {
                value: 1,
                display: "1st",
                detail: "The first microtask runs after the click handler returns.",
                state: "active"
              },
              {
                value: 0,
                display: "Microtask",
                detail: "The handler called queueMicrotask(batchA).",
                state: "active"
              }
            ],
            [
              {
                value: 2,
                display: "2nd",
                detail: "The browser drains this newly queued microtask before selecting another task.",
                state: "warn"
              },
              {
                value: 0,
                display: "Microtask",
                detail: "Batch A called queueMicrotask(batchB).",
                state: "warn"
              }
            ]
          ],
          summaryReadout: {
            label: "Batches before status callback",
            value: "2 of 2"
          }
        },
        {
          id: "tasks",
          label: "Schedule separate tasks",
          cells: [
            [
              {
                value: 1,
                display: "1st",
                detail: "The first zero-delay timer updates the status before either batch runs.",
                state: "active"
              },
              {
                value: 1,
                display: "Task",
                detail: "The handler called setTimeout(showStatus, 0) before scheduling batch A.",
                state: "active"
              }
            ],
            [
              {
                value: 2,
                display: "2nd",
                detail: "The second timer runs after the status callback.",
                state: "active"
              },
              {
                value: 1,
                display: "Task",
                detail: "The handler called setTimeout(batchA, 0).",
                state: "active"
              }
            ],
            [
              {
                value: 3,
                display: "3rd",
                detail: "Batch B runs in a separate task, giving the browser another chance to handle other work.",
                state: "active"
              },
              {
                value: 1,
                display: "Task",
                detail: "Batch A called setTimeout(batchB, 0).",
                state: "active"
              }
            ]
          ],
          summaryReadout: {
            label: "Batches before status callback",
            value: "0 of 2"
          }
        }
      ]
    }
  },
  {
    slug: "lazy-loading",
    term: "Lazy loading",
    aka: ["on-demand loading", "deferred loading", "image lazy loading", "loading=lazy"],
    domain: "frontend-ui-engineering",
    short: "Lazy loading waits to fetch or initialize a resource until the user is likely to need it.",
    definition: "Lazy loading postpones work until a trigger, such as an image approaching the visible part of a page or a user opening a tool. Loading everything immediately can waste bandwidth on content the user never sees. Deferring the main visible image can delay the page's largest contentful paint. Load essential content early and choose a trigger that gives each remaining resource time to arrive.",
    voiceLineage: {
      primaryVoice: "Addy Osmani · Lazy loading",
      voiceId: "addy-osmani",
      traditionNote: "Web performance engineering prioritizes resources according to when people need them on screen."
    },
    typicalValues: [
      "Use loading=\"lazy\" on images well below the initial viewport.",
      "For an initially visible image, omit loading or set loading=\"eager\", the default behavior for HTML images.",
      "Include the main image's src or srcset in the initial HTML so the browser can discover it early.",
      "Set image width and height to reserve space while the file loads."
    ],
    implementationNotes: [
      "Identify which images appear on the first screen at common mobile and desktop sizes.",
      "Keep the main visible image in the initial HTML and remove any automatic lazy-loading flag from it.",
      "Apply native lazy loading to distant images and reserve their display space.",
      "For optional features, choose a trigger such as opening a panel and identify the resources it needs together.",
      "Inspect the network waterfall on a slow connection and check both initial display and scrolling."
    ],
    antiPatterns: [
      "Adding loading=\"lazy\" to every image can delay the main visible image.",
      "Hiding the main image URL in JavaScript makes discovery wait for script execution.",
      "Omitting image dimensions can move surrounding content when the image arrives.",
      "Starting each independent request only after the previous one finishes makes users wait through a request waterfall."
    ],
    triggerPhrases: [
      "load images only when scrolling",
      "should I lazy load the hero image",
      "loading lazy hurts LCP",
      "page downloads the entire gallery",
      "load a widget when opened",
      "images pop in and move the page"
    ],
    companionTerms: [
      "code-splitting-tree-shaking",
      "responsive-images-srcset-sizes",
      "layout-shift-aspect-ratio-reservation"
    ],
    relatedTerms: [
      "core-web-vitals-lcp-inp-cls",
      "speculative-prefetching-preloading",
      "suspense-waterfall-elimination",
      "module-preload-critical-rendering-path"
    ],
    promptRule: "Keep initially visible images discoverable in the initial HTML and load them eagerly. Defer distant images or optional features behind a clear trigger and reserve their layout space.",
    promptAvoid: "blanket lazy loading, delaying the main image behind JavaScript or chaining independent requests",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "A product page opens with one main photo visible and two gallery photos far below it. Compare the loading instructions sent to the browser. Actual request timing depends on the browser.",
      rowLabels: ["Main photo", "Gallery photo A", "Gallery photo B"],
      colLabels: ["Initial position", "Loading instruction"],
      colorScale: "status",
      modes: [
        {
          id: "lazy-all",
          label: "Defer every image",
          cells: [
            [
              {
                value: 1,
                display: "Visible",
                detail: "The main product photo is on the first screen.",
                state: "active"
              },
              {
                value: 0,
                display: "lazy",
                detail: "The browser must determine proximity before starting this important image.",
                state: "warn"
              }
            ],
            [
              {
                value: 0,
                display: "Offscreen",
                detail: "The first gallery photo is far below the product description.",
                state: "pruned"
              },
              {
                value: 0,
                display: "lazy",
                detail: "The browser can defer this photo until it approaches the viewport.",
                state: "active"
              }
            ],
            [
              {
                value: 0,
                display: "Offscreen",
                detail: "The second gallery photo appears farther down the page.",
                state: "pruned"
              },
              {
                value: 0,
                display: "lazy",
                detail: "This photo can wait until the user approaches the gallery.",
                state: "active"
              }
            ]
          ],
          summaryReadout: {
            label: "Visible images marked lazy",
            value: "1 of 1"
          }
        },
        {
          id: "selective",
          label: "Defer distant images",
          cells: [
            [
              {
                value: 1,
                display: "Visible",
                detail: "The same main product photo appears on the first screen.",
                state: "active"
              },
              {
                value: 1,
                display: "eager",
                detail: "The initial HTML exposes the image URL without a lazy-loading delay.",
                state: "active"
              }
            ],
            [
              {
                value: 0,
                display: "Offscreen",
                detail: "The first gallery photo remains below the description.",
                state: "pruned"
              },
              {
                value: 0,
                display: "lazy",
                detail: "The browser decides when the photo is close enough to fetch.",
                state: "active"
              }
            ],
            [
              {
                value: 0,
                display: "Offscreen",
                detail: "The second gallery photo remains farther down the page.",
                state: "pruned"
              },
              {
                value: 0,
                display: "lazy",
                detail: "The second photo remains eligible for deferred loading.",
                state: "active"
              }
            ]
          ],
          summaryReadout: {
            label: "Visible images marked lazy",
            value: "0 of 1"
          }
        }
      ]
    }
  },
  {
    slug: "state-management",
    term: "State management",
    aka: ["UI state", "application state", "local vs global state", "shared state", "lifting state up"],
    domain: "frontend-ui-engineering",
    short: "State management decides where an app keeps changing data, who can update it and which views use it.",
    definition: "State management is how an application stores, shares and updates the data that determines what its interface shows. When two components keep separate copies of the same fact, an update can leave them showing different answers. Keep private state close to the component that uses it and give shared state one owner that all its readers can reach. Calculate values that follow from existing state when rendering.",
    voiceLineage: {
      primaryVoice: "Addy Osmani · State management",
      voiceId: "addy-osmani",
      traditionNote: "Component-based interface design makes data ownership explicit so changes reach every view that depends on them."
    },
    typicalValues: [
      "Keep a private draft in its editor when no other component needs to read or change it.",
      "In React, move a shared selection to the closest common parent of the components that need it.",
      "Store a selected item's ID and look up the current item in the collection.",
      "Calculate a cart's item count from its quantities whenever the cart renders."
    ],
    implementationNotes: [
      "List the facts the interface needs and identify which ones can be calculated.",
      "For each remaining fact, name the components that read it and the actions that change it.",
      "Choose the narrowest owner that can serve all those readers and handle the updates.",
      "Pass the current value and update handlers to components that need them.",
      "Test a change from each control and check every view that displays the result."
    ],
    antiPatterns: [
      "Giving sibling components independent copies of a shared selection lets them disagree.",
      "Copying an incoming React prop into local state without handling later changes leaves the display stale.",
      "Storing a calculated total separately makes every edit responsible for keeping it accurate.",
      "Sharing one draft value across independent editors lets typing in one editor overwrite the other."
    ],
    triggerPhrases: [
      "where should state live",
      "local state or global store",
      "two components show different values",
      "how to share state between siblings",
      "cart badge does not update",
      "do I need to lift state up"
    ],
    companionTerms: ["derived-state-vs-effect-sync", "url-as-source-of-truth-state", "normalized-client-cache"],
    relatedTerms: [
      "ui-state-machines",
      "optimistic-ui-updates",
      "client-cache-stale-while-revalidate",
      "reconciliation-virtual-dom"
    ],
    promptRule: "Give each changing fact one owner accessible to its readers. Keep private state local, route shared edits through the owner and calculate dependent values from current state.",
    promptAvoid: "independent writable copies of shared facts, stored calculated totals or global state for private drafts",
    demoConfig: {
      archetype: "tree-hierarchy-split",
      caption: "A cart contains two mugs and one notebook. The shopper adds one mug. Compare a header that stores its own count with a header that reads the cart's current quantities.",
      modes: [
        {
          id: "copied-count",
          label: "Independent copies",
          root: {
            label: "Storefront",
            value: "After adding a mug",
            children: [
              {
                label: "Header badge",
                value: "3 items",
                badge: "Stale",
                children: [
                  {
                    label: "Saved count",
                    value: "3"
                  }
                ]
              },
              {
                label: "Cart editor",
                value: "4 items",
                badge: "Updated",
                children: [
                  {
                    label: "Mugs",
                    value: "3"
                  },
                  {
                    label: "Notebooks",
                    value: "1"
                  }
                ]
              }
            ]
          },
          reconciliationNote: "The cart editor changed the mug quantity from 2 to 3. The header kept its original count of 3 and underreports the cart by 1 item.",
          rollup: "none"
        },
        {
          id: "shared-owner",
          label: "One cart owner",
          root: {
            label: "Cart owner",
            value: "3 mugs + 1 notebook",
            children: [
              {
                label: "Header badge",
                value: "4 items",
                badge: "Calculated",
                children: [
                  {
                    label: "Sum of shared quantities",
                    value: "4"
                  }
                ]
              },
              {
                label: "Cart editor",
                value: "4 items",
                badge: "Shared quantities",
                children: [
                  {
                    label: "Mugs",
                    value: "3"
                  },
                  {
                    label: "Notebooks",
                    value: "1"
                  }
                ]
              }
            ]
          },
          reconciliationNote: "The editor sends the change to the cart owner. Both views read the same quantities and show 4 items. The views describe the same cart, so their counts are not added together.",
          rollup: "none"
        }
      ]
    }
  },
  {
    slug: "web-components",
    term: "Web Components",
    aka: ["custom elements", "custom HTML elements", "native web components", "autonomous custom elements"],
    domain: "frontend-ui-engineering",
    short: "Web Components are browser standards for building reusable HTML elements with their own behavior and interfaces.",
    definition: "Web Components are browser standards that let developers define reusable HTML elements with custom behavior and optional encapsulated markup. A custom tag can look like a native control while missing expected behavior such as submitting a value with a form. Choose a custom element when different applications need to use the same HTML interface. For a component used within one framework, weigh that benefit against the work of integrating forms, rendering and themes.",
    voiceLineage: {
      primaryVoice: "Addy Osmani · Web Components",
      voiceId: "addy-osmani",
      traditionNote: "Web platform engineering builds reusable controls around HTML conventions and the browser's element lifecycle."
    },
    typicalValues: [
      "Use a valid hyphenated custom element name such as delivery-picker.",
      "Expose simple configuration through attributes and pass objects or arrays through JavaScript properties.",
      "Dispatch an event when a user changes the component's value so the host can respond.",
      "Use a native form control where it meets the need, or explicitly implement form participation for an autonomous custom element."
    ],
    implementationNotes: [
      "Define the element's attributes, properties, events and styling hooks before building its internal markup.",
      "Extend HTMLElement and register the class with customElements.define().",
      "Set up document-dependent behavior in connectedCallback() and release external subscriptions in disconnectedCallback().",
      "For a form-associated custom control, declare static formAssociated = true, call this.attachInternals() and update the submission value with setFormValue().",
      "Test the element in each host application, including removal, reconnection, theming and form submission where applicable."
    ],
    antiPatterns: [
      "Reading child markup in the constructor can fail because the HTML parser may not have created the children yet.",
      "Adding a fresh external listener on each connection without cleanup can make one action trigger several callbacks.",
      "Passing an object through a plain HTML attribute loses its JavaScript object structure unless the component explicitly serializes and parses it.",
      "Adding a name attribute to an ordinary autonomous custom element leaves its value out of native form submission.",
      "Requiring host applications to reach into private markup makes internal rendering changes break those applications."
    ],
    triggerPhrases: [
      "how to create my own HTML tag",
      "reuse a component across frameworks",
      "custom element value missing from form",
      "connectedCallback runs more than once",
      "web components vs framework components",
      "pass an object to a custom element"
    ],
    companionTerms: [
      "shadow-dom-style-encapsulation",
      "component-api-composition-slots",
      "progressive-enhancement-html-first"
    ],
    relatedTerms: [
      "design-system",
      "design-tokens-semantic-theming",
      "screen-reader-accessible-names",
      "hydration-selective-hydration"
    ],
    promptRule: "Define a custom element's public attributes, properties and events. Pair connection setup with cleanup and verify native form submission for any control that must submit a value.",
    promptAvoid: "assuming a custom tag inherits native control behavior or making host code depend on private markup",
    demoConfig: {
      archetype: "schema-contract-validator",
      caption: "A checkout form has a native postcode input and a delivery-picker custom element named delivery. The shopper selects pickup. Compare what the browser includes in the submitted form.",
      baselineSchema: [
        {
          field: "postcode",
          type: "string",
          required: true,
          constraint: "Expected submitted value is 02139."
        },
        {
          field: "delivery",
          type: "string",
          required: true,
          constraint: "Expected submitted value is pickup."
        }
      ],
      mutations: [
        {
          id: "ordinary-element",
          label: "Custom tag with a name",
          diffSummary: "The picker displays pickup and has name=\"delivery\". It has no native input and does not opt into form association.",
          severity: "breaking",
          failingChecks: [
            "The submitted form contains postcode=02139 but has no delivery field.",
            "The selected pickup value never reaches checkout."
          ],
          downstreamImpact: "Checkout receives 1 of the 2 required fields and cannot determine the delivery choice."
        },
        {
          id: "associated-element",
          label: "Form-associated custom element",
          diffSummary: "The picker declares static formAssociated = true, obtains ElementInternals through attachInternals() and calls setFormValue('pickup') when selected.",
          severity: "compatible",
          failingChecks: [],
          downstreamImpact: "Checkout receives both required fields, postcode=02139 and delivery=pickup."
        }
      ]
    }
  }
];
