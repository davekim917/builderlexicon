import type { LexiconTerm } from '../types';

/** UI/UX Design, Visual Hierarchy, Information Architecture & Interaction Craft terms. */
export const UI_UX_DESIGN_TERMS: LexiconTerm[] = [
  {
    slug: "visual-hierarchy-squint-test",
    term: "Visual hierarchy & squint test",
    aka: ["visual hierarchy", "squint test", "blur test", "focal point hierarchy", "preattentive weight"],
    domain: "ui-ux-design",
    short: "Order attention by size, weight, contrast and space; blurring the screen reveals what actually wins the eye.",
    definition: "Visual hierarchy directs a viewer's eye through an interface in intended priority order using deliberate differences in size, contrast, weight, color and surrounding whitespace. The squint test — blurring a screen to roughly 5–10 px or viewing it through narrowed eyes — strips away copy so only preattentive visual weight remains. If secondary controls, decorative icons or borders shout as loudly as the primary heading and call to action, users scan aimlessly instead of knowing where to start.",
    voiceLineage: {
      primaryVoice: "Steve Schoger · Visual Hierarchy",
      voiceId: "norman-wroblewski-design",
      traditionNote: "Draws on the practical UI craft tradition that builds hierarchy by de-emphasizing supporting elements rather than endlessly making the primary headline louder."
    },
    typicalValues: [
      "At most 1 primary action per viewport region; secondary actions use lower-contrast fills or subtle outlines.",
      "Three distinct typographic emphasis levels (primary, secondary, muted metadata) cover most product screens.",
      "Squint or 6–8 px Gaussian blur test should isolate 1 clear focal entry point within 2 seconds."
    ],
    implementationNotes: [
      "Run a blur pass over every key screen and verify that the intended primary heading and action dominate the silhouette.",
      "Demote metadata, timestamps and table headers with softer neutral tones and lighter weight instead of shrinking them to illegible sizes.",
      "Limit bold saturated brand fills to the single primary action in a section; style peer actions as neutral secondary or ghost buttons.",
      "Combine at most two emphasis levers per step (such as size plus weight) so the page stays calm rather than noisy."
    ],
    antiPatterns: [
      "Styling three sibling buttons in the same toolbar with identical solid primary fills so nothing reads as the default path.",
      "Relying solely on font size while keeping labels, helper copy and headings at identical pure-black contrast.",
      "Adding colorful badges, heavy card borders and drop shadows to every widget until every surface competes equally.",
      "Solving weak hierarchy by making the headline huge instead of quieting the surrounding chrome."
    ],
    triggerPhrases: [
      "screen feels cluttered and everything competes for attention",
      "users miss the primary call to action",
      "how do I test visual hierarchy",
      "squint test for UI layout",
      "all buttons look equally important",
      "page looks flat and hard to scan"
    ],
    companionTerms: ["typographic-scale-measure-leading", "whitespace-spacing-scale"],
    relatedTerms: ["gestalt-proximity-common-region", "oklch-perceptual-color-contrast", "design-critique-heuristic-evaluation", "call-to-action", "wireframe"],
    promptRule: "Establish one clear primary focal point per view by quieting secondary chrome and verifying emphasis under a squint or blur test.",
    promptAvoid: "competing solid primary buttons, uniform high-contrast metadata, and fixing flat hierarchy by inflating sizes alone.",
    demoConfig: {
      archetype: "eval-rubric-grader",
      caption: "Auditing two dashboard header layouts under a squint-test rubric. Flip human checks or toggle strict mode to see how competing primary buttons break focal clarity.",
      cases: [
        {
          id: "flat-toolbar",
          prompt: "Audit a billing overview header with three solid blue buttons (Export, Share, Upgrade) and pure-black metadata labels.",
          outputExcerpt: "Header: [Billing] [Export: solid #2563EB] [Share: solid #2563EB] [Upgrade: solid #2563EB]\nSubtitle: Last synced 2m ago (#000000, 14px, 600 weight)",
          rubricChecks: [
            { criterion: "Single primary CTA stands out at 8 px blur", humanPass: false, judgePass: false, failureMode: "Three equal solid brand fills compete for focal weight" },
            { criterion: "Metadata is visually quieter than section title", humanPass: false, judgePass: false, failureMode: "Subtitle uses pure black semi-bold matching heading contrast" },
            { criterion: "Clear reading entry point in top-left", humanPass: true, judgePass: true },
            { criterion: "Chrome borders stay subordinate to content", humanPass: true, judgePass: false, failureMode: "Strict judge flagged heavy 2px divider bars" }
          ]
        },
        {
          id: "tiered-toolbar",
          prompt: "Audit the revised header with one solid primary button, two neutral secondary controls, and muted slate metadata.",
          outputExcerpt: "Header: [Billing 24px/700] [Export: ghost] [Share: neutral outline] [Upgrade: solid #1D4ED8]\nSubtitle: Last synced 2m ago (#52525B, 13px, 400 weight)",
          rubricChecks: [
            { criterion: "Single primary CTA stands out at 8 px blur", humanPass: true, judgePass: true },
            { criterion: "Metadata is visually quieter than section title", humanPass: true, judgePass: true },
            { criterion: "Clear reading entry point in top-left", humanPass: true, judgePass: true },
            { criterion: "Chrome borders stay subordinate to content", humanPass: true, judgePass: true }
          ]
        }
      ],
      strictModeToggleLabel: "Enforce per-criterion hierarchy checks"
    }
  },
  {
    slug: "typographic-scale-measure-leading",
    term: "Typographic scale, measure & leading",
    aka: ["type scale", "line length measure", "leading line height", "vertical rhythm", "modular type scale"],
    domain: "ui-ux-design",
    short: "Set a restrained font-size scale, 45–75 character line measure, and tighter line-height as text grows larger.",
    definition: "Interface typography rests on three coupled variables: a small discrete size scale that creates clear steps between roles, line measure (characters per line) that keeps return sweeps effortless, and leading (line-height) that separates lines without breaking paragraphs into disconnected strips. Body prose reads best around 45–75 characters per line with 1.45–1.6 line-height, whereas large display headings need tighter leading (1.1–1.25) and slightly negative letter-spacing so multi-line titles hold together as one shape. Using a tight set of named roles prevents font-size drift across screens.",
    voiceLineage: {
      primaryVoice: "Erik Kennedy · Interface Typography",
      voiceId: "norman-wroblewski-design",
      traditionNote: "Grounds UI typography in pragmatic readability ratios where line-height tightens inversely with font size and measure stays bounded by a container max-width."
    },
    typicalValues: [
      "Body prose measure: 50–75 characters (max-width: 60ch–68ch) for comfortable return sweeps.",
      "Body leading: 1.45–1.6 at 15–16 px; display headings: 1.08–1.22 with −0.02em to −0.03em tracking.",
      "5–7 named type sizes cover most web apps (12, 14, 16, 20, 24, 32, 44 px)."
    ],
    implementationNotes: [
      "Cap long-form paragraphs, settings descriptions and empty-state copy at roughly 60–68ch even on ultrawide monitors.",
      "Decrease line-height as font size rises: use unitless ratios around 1.5 for body text and 1.15 for 36 px headings.",
      "Apply slightly positive letter-spacing (+0.04em to +0.08em) only to small uppercase labels, and slight negative tracking to large display headings.",
      "Enable tabular numerals (font-variant-numeric: tabular-nums) for tables, timers, KPI counters and financial columns."
    ],
    antiPatterns: [
      "Stretching body text across a 1200 px viewport so readers lose their place sweeping back to the left margin.",
      "Applying a global line-height: 1.6 to hero headings so two-line titles drift apart vertically.",
      "Shipping 14 ad hoc font sizes separated by 1 px increments that blur role distinctions.",
      "Setting uppercase labels at default tight tracking or using proportional numerals in live updating counters."
    ],
    triggerPhrases: [
      "paragraphs are too wide to read comfortably",
      "multi-line headings look spaced too far apart",
      "what line height and line length should I use",
      "typographic scale for a web app",
      "too many random font sizes across pages",
      "numbers jitter horizontally in my table"
    ],
    companionTerms: ["visual-hierarchy-squint-test", "fluid-responsive-type-scale"],
    relatedTerms: ["whitespace-spacing-scale", "optical-alignment-vs-geometric", "responsive-breakpoints-content-first", "font-loading-display-swap-fallback"],
    promptRule: "Constrain prose measure to 50–75 characters, tighten line-height as font size increases, and lock interfaces to 5–7 named type roles.",
    promptAvoid: "full-bleed 120-character prose lines, uniform 1.6 line-height on headings, and ad hoc 1 px size increments.",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "Comparing uncalibrated default typography against calibrated UI tokens across four text roles. Notice how line-height tightens as size increases and prose stays bounded.",
      rowLabels: ["Hero H1", "Section H2", "Body prose", "Micro label"],
      colLabels: ["Size", "Line-height", "Measure / Tracking"],
      colorScale: "status",
      modes: [
        {
          id: "uncalibrated",
          label: "Uncalibrated defaults",
          cells: [
            [
              { value: 44, display: "44 px", detail: "Large display heading." },
              { value: 1.6, display: "1.60", detail: "Inherited body line-height splits wrapped headings into two disconnected lines.", state: "warn" },
              { value: 95, display: "95 ch · 0em", detail: "Unbounded width and loose tracking make display type feel airy and weak.", state: "warn" }
            ],
            [
              { value: 22, display: "22 px", detail: "Close to body size with weak separation." },
              { value: 1.55, display: "1.55", detail: "Too loose for a heading paired directly above a paragraph.", state: "warn" },
              { value: 110, display: "110 ch · 0em", detail: "Spans full card width." }
            ],
            [
              { value: 15, display: "15 px", detail: "Readable size on desktop." },
              { value: 1.25, display: "1.25", detail: "Cramped lines cause readers to re-read the same row.", state: "warn" },
              { value: 118, display: "118 ch · 0em", detail: "Nearly double optimal measure; eye loses line start on return sweep.", state: "warn" }
            ],
            [
              { value: 11, display: "11 px CAPS", detail: "Small uppercase tag." },
              { value: 1.2, display: "1.20", detail: "Acceptable for single-line badges." },
              { value: 0, display: "0em tracking", detail: "Dense all-caps letters blur together without positive letter-spacing.", state: "warn" }
            ]
          ],
          summaryReadout: { label: "Roles meeting readability targets", value: "0 of 4" }
        },
        {
          id: "calibrated",
          label: "Calibrated UI scale",
          cells: [
            [
              { value: 44, display: "44 px", detail: "Clear primary step above H2." },
              { value: 1.12, display: "1.12", detail: "Tight display leading binds wrapped lines into one visual block." },
              { value: 28, display: "28 ch · −0.025em", detail: "Slight negative tracking tightens big letterforms cleanly." }
            ],
            [
              { value: 24, display: "24 px", detail: "Distinct 1.5× jump above 16 px body." },
              { value: 1.25, display: "1.25", detail: "Compact heading block stays anchored to its following copy." },
              { value: 45, display: "45 ch · −0.015em", detail: "Scannable section anchor." }
            ],
            [
              { value: 16, display: "16 px", detail: "Comfortable default for desktop and mobile." },
              { value: 1.55, display: "1.55", detail: "Generous vertical channel guides the eye across lines." },
              { value: 64, display: "64 ch · 0em", detail: "Sits squarely inside the 50–75 character comfort zone." }
            ],
            [
              { value: 12, display: "12 px CAPS", detail: "Legible minimum for secondary metadata." },
              { value: 1.3, display: "1.30", detail: "Clean vertical balance." },
              { value: 6, display: "+0.06em tracking", detail: "Open letter-spacing makes uppercase labels effortless to scan." }
            ]
          ],
          summaryReadout: { label: "Roles meeting readability targets", value: "4 of 4" }
        }
      ]
    }
  },
  {
    slug: "optical-alignment-vs-geometric",
    term: "Optical alignment vs. geometric alignment",
    aka: ["optical alignment", "visual centering", "optical compensation", "overshoot", "visual weight balancing"],
    domain: "ui-ux-design",
    short: "Align elements by perceived center of mass rather than raw bounding boxes so icons, curves and text look truly balanced.",
    definition: "Geometric alignment places elements by the exact coordinates of their rectangular bounding boxes, which often looks subtly crooked to human eyes. Asymmetric shapes like a right-pointing play triangle, rounded letterforms, hanging punctuation and icon-plus-label buttons distribute visual mass unevenly inside their boxes. Optical alignment shifts those shapes by 1–3 px or adds subtle visual overshoot so the perceived center of gravity matches the surrounding container.",
    voiceLineage: {
      primaryVoice: "Rauno Freiberg · Optical Craft",
      voiceId: "kowalski-freiberg",
      traditionNote: "Reflects the craft-driven interaction tradition where mathematical centering is treated as a starting point and the human eye makes the final 1–2 px call."
    },
    typicalValues: [
      "Play triangle inside a circle: shift +1 to +2 px right (roughly 6–8% of icon width) to align its centroid.",
      "Button with leading icon + text: reduce leading padding by 2–4 px relative to trailing padding so both edges feel even.",
      "Concentric nested radii: inner radius = outer radius − padding (when outer > padding) so corners stay visually parallel."
    ],
    implementationNotes: [
      "Nudge triangular play icons, carets and asymmetric glyphs toward their visual center of mass inside circular or square containers.",
      "Use slightly tighter padding on the icon side of icon-plus-label buttons because icon bounding boxes already include internal whitespace.",
      "Match nested border radii concentrically (outerRadius − gap) instead of reusing the same border-radius on both parent card and inner button.",
      "Apply hanging punctuation or slight left optical overhang (−1 to −2 px) on large display headings above flush-left body copy."
    ],
    antiPatterns: [
      "Centering a play triangle strictly by its SVG bounding box inside a circular button so it visibly leans left.",
      "Using equal left and right padding on pill buttons with an icon on one side, creating an obvious heavy gap.",
      "Giving a card and its tightly inset inner tile the exact same 16 px border radius, creating pinched corners.",
      "Aligning circular avatars and sharp-cornered badges to the same bounding edge without adjusting for circular area loss."
    ],
    triggerPhrases: [
      "play icon looks off center inside the circle",
      "button padding looks uneven with an icon",
      "nested rounded corners look pinched",
      "mathematically centered but looks crooked",
      "optical vs geometric alignment in UI",
      "heading left edge looks indented relative to body text"
    ],
    companionTerms: ["visual-hierarchy-squint-test", "typographic-scale-measure-leading"],
    relatedTerms: ["whitespace-spacing-scale", "micro-interaction-popover-origin", "design-critique-heuristic-evaluation"],
    promptRule: "Adjust asymmetric icons, icon-label padding and nested corner radii optically so perceived mass and curvature look balanced.",
    promptAvoid: "relying blindly on bounding-box centering for triangles, uneven icon buttons, or identical radii on concentric containers.",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "Four common UI craft details where exact bounding-box geometry looks subtly broken until small optical offsets restore perceived balance.",
      rowLabels: ["Play icon in 40px circle", "Icon + label button", "Card + inset image", "48px display H1 + body"],
      colLabels: ["Applied rule", "Edge / offset delta", "Visual verdict"],
      colorScale: "status",
      modes: [
        {
          id: "geometric",
          label: "Strict geometric math",
          cells: [
            [
              { value: 0, display: "center box", detail: "Bounding box centered at x = 20px, while triangle centroid sits left of center." },
              { value: 0, display: "0 px", detail: "No horizontal compensation.", state: "warn" },
              { value: 0, display: "Leans left", detail: "Heavy vertical edge pulls eye left inside the circle.", state: "warn" }
            ],
            [
              { value: 16, display: "px: 16 / 16", detail: "Identical left and right padding around 16px icon + text." },
              { value: 0, display: "0 px", detail: "Icon's internal 2px canvas gutter adds extra apparent left padding.", state: "warn" },
              { value: 0, display: "Left-heavy gap", detail: "Button looks padded looser on the left than the right.", state: "warn" }
            ],
            [
              { value: 16, display: "r: 16px / 16px", detail: "Same radius on outer card and inset 8px-padded image." },
              { value: 8, display: "mismatch 8 px", detail: "Corner thickness balloons diagonally because arcs are not concentric.", state: "warn" },
              { value: 0, display: "Pinched corners", detail: "Gap looks thicker in the corners than along the straight sides.", state: "warn" }
            ],
            [
              { value: 0, display: "x: 0 / 0", detail: "Both H1 and body start at x = 0." },
              { value: 0, display: "0 px", detail: "Large font sidebearing creates visible inset at 48px.", state: "warn" },
              { value: 0, display: "H1 looks indented", detail: "Display headline appears shifted right compared to body below.", state: "warn" }
            ]
          ],
          summaryReadout: { label: "Elements reading as balanced", value: "0 of 4" }
        },
        {
          id: "optical",
          label: "Optical compensation",
          cells: [
            [
              { value: 2, display: "centroid align", detail: "Triangle shifted right so visual center of mass sits on circle center." },
              { value: 2, display: "+2 px X", detail: "Compensates for wider base on left side." },
              { value: 1, display: "Centered", detail: "Reads dead-center at a glance." }
            ],
            [
              { value: 12, display: "px: 12 / 16", detail: "Trims 4px on icon edge to absorb internal icon padding." },
              { value: -4, display: "−4 px left", detail: "Balances icon visual weight with text end." },
              { value: 1, display: "Even margins", detail: "Left and right breathing room match optically." }
            ],
            [
              { value: 8, display: "r: 16px / 8px", detail: "Inner radius equals outer radius (16) minus padding (8)." },
              { value: 0, display: "concentric", detail: "Uniform 8px visual thickness around the entire arc." },
              { value: 1, display: "Parallel arcs", detail: "Card and inset media feel purposefully nested." }
            ],
            [
              { value: -2, display: "margin-left −2px", detail: "Pulls large glyph stem flush with body text column." },
              { value: -2, display: "−2 px X", detail: "Cancels proportional left sidebearing on 48px cap." },
              { value: 1, display: "Flush column", detail: "Eye runs cleanly down a single left rail." }
            ]
          ],
          summaryReadout: { label: "Elements reading as balanced", value: "4 of 4" }
        }
      ]
    }
  },
  {
    slug: "gestalt-proximity-common-region",
    term: "Gestalt proximity & common region",
    aka: ["Gestalt principles", "law of proximity", "law of common region", "visual grouping", "perceptual grouping"],
    domain: "ui-ux-design",
    short: "Users perceive nearby items or items sharing a bounded surface as related long before they read labels or headings.",
    definition: "Gestalt psychology describes how the brain automatically groups visual elements before conscious reading begins. The Law of Proximity makes items placed closer together feel related and items separated by larger gaps feel distinct, while the Law of Common Region overrides proximity by binding anything inside a shared background surface or border into one unit. Relying on proximity first keeps interfaces airy and scannable; reserving cards, tints and dividers for heterogeneous or dense groups prevents box-inside-box clutter.",
    voiceLineage: {
      primaryVoice: "Don Norman · Visual Perception",
      voiceId: "norman-wroblewski-design",
      traditionNote: "Builds on human-factors perception principles where spatial structure communicates logical relationships directly, reducing reliance on explanatory text."
    },
    typicalValues: [
      "Label-to-input gap (4–6 px) must be noticeably smaller than field-to-field gap (16–24 px) — at least a 3× ratio.",
      "Section-to-section spacing should be 1.5×–2× the spacing between items inside a section.",
      "Avoid nesting more than 2 levels of bordered common-region containers on a single screen."
    ],
    implementationNotes: [
      "Anchor every form label tightly to its own input and add generous margin above the next label so ownership is unambiguous.",
      "Group homogeneous lists (such as settings rows or feed items) with spacing and subtle alignment before reaching for card borders.",
      "Use subtle surface tinting (common region) when a card contains mixed content types like an image, title, metadata and action buttons.",
      "Remove redundant divider lines whenever whitespace alone already separates two groups cleanly."
    ],
    antiPatterns: [
      "Placing equal 12 px vertical spacing above and below form labels so users cannot tell which input each label owns.",
      "Wrapping every single list row, metric and paragraph in nested bordered cards (divitis / boxitis).",
      "Grouping an unrelated promotional banner inside the same background box as a primary workflow step.",
      "Using thick 1–2 px high-contrast borders between every table row and sidebar item instead of soft spacing."
    ],
    triggerPhrases: [
      "labels float halfway between form fields",
      "too many boxes inside boxes",
      "when should I use a card border vs whitespace",
      "items look disconnected or randomly grouped",
      "gestalt proximity and common region in UI",
      "dashboard feels like a grid of heavy borders"
    ],
    companionTerms: ["whitespace-spacing-scale", "visual-hierarchy-squint-test"],
    relatedTerms: ["information-architecture-card-sorting", "progressive-disclosure-complexity", "responsive-breakpoints-content-first", "wireframe"],
    promptRule: "Communicate relationships first through a clear proximity ratio (inner gap << outer gap), and reserve common-region containers for genuinely heterogeneous groups.",
    promptAvoid: "ambiguous equal vertical margins around labels and nested bordered cards on homogeneous lists.",
    demoConfig: {
      archetype: "architecture-tradeoff-dial",
      caption: "Choosing how to group elements on a screen. Adjust priority weights to see when spacing-only proximity, soft surface tints, or explicit bordered cards fit best.",
      axes: ["Visual calm", "Mixed-content clarity", "Dense-screen separation", "Low chrome overhead"],
      options: [
        {
          id: "proximity-only",
          label: "Whitespace proximity only",
          scores: [95, 50, 45, 95],
          bestFor: "Settings lists, forms, editorial pages and single-type feeds with generous space.",
          avoidWhen: "Heterogeneous cards sit side by side in dense multi-column grids."
        },
        {
          id: "surface-tint",
          label: "Borderless surface tint (common region)",
          scores: [78, 88, 72, 75],
          bestFor: "Dashboards and multi-element panels that need clear grouping without hard line noise.",
          avoidWhen: "Ultra-high-contrast environments or nested regions where tints wash out."
        },
        {
          id: "bordered-cards",
          label: "Explicit 1px bordered cards",
          scores: [45, 92, 95, 40],
          bestFor: "Interactive multi-column grids, drag-and-drop boards and dense comparison views.",
          avoidWhen: "Simple vertical stacks where cards get nested inside other cards."
        }
      ],
      presets: [
        {
          id: "settings-form",
          label: "Settings & forms",
          recommendedOptionId: "proximity-only",
          rationale: "Tight label-to-input gaps and wide section spacing deliver maximum calm with zero border clutter."
        },
        {
          id: "mixed-dashboard",
          label: "Mixed summary panels",
          recommendedOptionId: "surface-tint",
          rationale: "Soft tinted regions bind titles, charts and actions cleanly while keeping visual noise low."
        },
        {
          id: "dense-kanban",
          label: "Dense interactive board",
          recommendedOptionId: "bordered-cards",
          rationale: "Crisp 1px borders preserve unmistakable boundaries when dozens of compact items sit tightly packed."
        }
      ]
    }
  },
  {
    slug: "whitespace-spacing-scale",
    term: "Whitespace & spacing scale",
    aka: ["whitespace grouping", "negative space", "spacing system", "8pt grid", "information density"],
    domain: "ui-ux-design",
    short: "Use a constrained spacing scale to group content and tune information density intentionally to the user's task.",
    definition: "Whitespace is an active structural element, not leftover empty canvas: consistent spacing tokens establish rhythm while deliberate jumps in scale show where one group ends and the next begins. Rather than chasing a single universal density, strong interfaces calibrate whitespace to user expertise and task frequency — generous editorial breathing room for onboarding and marketing, balanced rhythm for everyday SaaS, and compact scannable rows for high-frequency operational tools. Starting with generous space and tightening deliberately yields cleaner layouts than cramming everything in and trying to rescue it later.",
    voiceLineage: {
      primaryVoice: "Steve Schoger · Spatial Rhythm",
      voiceId: "norman-wroblewski-design",
      traditionNote: "Follows the systematic UI design tradition where a small geometric spacing scale replaces arbitrary pixel nudging and density is chosen per workflow."
    },
    typicalValues: [
      "4 px base spacing grid with wider steps at the top: 4, 8, 12, 16, 24, 32, 48, 64 px.",
      "Outer container padding should equal or exceed inner element gaps (never tighter outside than inside).",
      "Compact data tables: 32–40 px row height; comfortable SaaS tables: 44–52 px row height."
    ],
    implementationNotes: [
      "Lock spacing to a small token ladder (4, 8, 12, 16, 24, 32, 48, 64 px) so adjacent gaps differ by at least 33–50%.",
      "Enforce the outer-padding rule: card padding must be greater than or equal to the spacing between elements inside the card.",
      "Offer an explicit compact vs. comfortable density setting only in power-user tables and inboxes where screen real estate drives speed.",
      "Start new screens with more whitespace than feels necessary, then tighten only when scrolling hides comparisons the user needs side by side."
    ],
    antiPatterns: [
      "Using arbitrary spacing like 13 px, 17 px and 21 px so gaps look accidental instead of rhythmic.",
      "Making outer modal or card padding smaller than the gap between its internal sections, causing elements to feel detached from their box.",
      "Forcing airy marketing padding onto an operations table so power users see only 4 rows per viewport.",
      "Compressing every element to fit 'above the fold', leaving zero visual pause between unrelated controls."
    ],
    triggerPhrases: [
      "how much whitespace should a dashboard have",
      "spacing feels cramped or inconsistent",
      "8pt spacing scale for UI",
      "card padding vs internal gap",
      "compact vs comfortable density modes",
      "everything feels jammed above the fold"
    ],
    companionTerms: ["gestalt-proximity-common-region", "visual-hierarchy-squint-test"],
    relatedTerms: ["typographic-scale-measure-leading", "design-tokens-semantic-theming", "responsive-breakpoints-content-first"],
    promptRule: "Snap layout spacing to a discrete 4/8 px scale, keep outer padding >= inner gaps, and calibrate density to the workflow's scan frequency.",
    promptAvoid: "arbitrary pixel spacing, tighter outer margins than inner gaps, and forcing one density across both onboarding and data tables.",
    demoConfig: {
      archetype: "architecture-tradeoff-dial",
      caption: "Calibrating spatial density to the task. Shift weights between first-time comprehension, rows visible per screen, and touch comfort to select the right density profile.",
      axes: ["First-time comprehension", "Rows visible per viewport", "Touch comfort", "Cross-row comparison"],
      options: [
        {
          id: "airy-editorial",
          label: "Airy / Editorial (48–64px sections)",
          scores: [95, 25, 92, 30],
          bestFor: "Onboarding flows, landing pages, reading views and infrequent setup wizards.",
          avoidWhen: "Analysts or operators compare dozens of records side by side."
        },
        {
          id: "comfortable-saas",
          label: "Comfortable SaaS (24–32px sections, 48px rows)",
          scores: [78, 62, 80, 68],
          bestFor: "General-purpose web apps, settings screens, CRM lists and mixed mobile/desktop workflows.",
          avoidWhen: "Trading desks, log viewers or high-volume triage queues."
        },
        {
          id: "compact-pro",
          label: "Compact Pro (12–16px gaps, 32px rows)",
          scores: [38, 96, 35, 95],
          bestFor: "Dense issue trackers, spreadsheets, telemetry tables and expert daily tools.",
          avoidWhen: "Touch-primary phones or unfamiliar consumer workflows."
        }
      ],
      presets: [
        {
          id: "onboarding",
          label: "First-run onboarding",
          recommendedOptionId: "airy-editorial",
          rationale: "Generous breathing room lowers cognitive load and focuses attention on one step at a time."
        },
        {
          id: "daily-saas",
          label: "Standard B2B workspace",
          recommendedOptionId: "comfortable-saas",
          rationale: "Balances scannability, comfortable click/touch ergonomics and reasonable list density."
        },
        {
          id: "ops-triage",
          label: "Power-user triage table",
          recommendedOptionId: "compact-pro",
          rationale: "Compact 32 px rows maximize simultaneous comparison and cut constant vertical scrolling."
        }
      ]
    }
  },
  {
    slug: "oklch-perceptual-color-contrast",
    term: "OKLCH",
    aka: ["perceptual color space", "uniform lightness", "HSL lightness trap", "APCA contrast"],
    domain: "ui-ux-design",
    short: "Build UI color ramps in OKLCH so equal lightness numbers actually look equally bright and hit predictable contrast.",
    definition: "OKLCH expresses color by perceptual lightness (L), chroma (C) and hue angle (H), matching how human vision actually judges brightness. In HSL, two colors with the exact same 50% lightness — such as yellow and blue — differ wildly in perceived brightness and WCAG contrast, breaking semantic token ramps whenever you swap hues. Defining palette stops in OKLCH ensures that a 600-step blue, green and amber share consistent perceived weight, stay predictable across dark mode, and avoid muddy hue shifts during gradients.",
    voiceLineage: {
      primaryVoice: "Erik Kennedy · Color Systems",
      voiceId: "norman-wroblewski-design",
      traditionNote: "Extends modern UI color-system engineering where perceptual uniformity replaces guesswork HSL tweaking when generating accessible multi-hue scales."
    },
    typicalValues: [
      "OKLCH lightness L spans 0 (black) to 1 (white); equal L values hold near-identical perceived brightness across hues.",
      "Text on white generally reaches WCAG AA 4.5:1 around OKLCH L <= 0.55–0.58 depending on chroma and hue.",
      "Keep neutral grays slightly tinted (C = 0.005–0.015) for warm or cool harmony without breaking contrast."
    ],
    implementationNotes: [
      "Author brand, status and neutral ramps in OKLCH so matching numeric steps (for example 500 or 700) carry consistent visual weight across hues.",
      "Reduce chroma gently near very light (L > 0.90) and very dark (L < 0.25) stops so colors stay inside the sRGB gamut without unexpected clipping.",
      "Still verify final rendered pairs against WCAG 2.1 contrast (and APCA where applicable), because high chroma in blue or red shifts relative luminance slightly.",
      "Interpolate CSS gradients in `in oklch` to eliminate the dull gray dead-zone that sRGB and HSL produce between complementary hues."
    ],
    antiPatterns: [
      "Generating status badges (success, warning, danger) by rotating HSL hue at a fixed 50% lightness, leaving yellow illegible and blue too dark.",
      "Pushing OKLCH chroma to 0.35 across all stops without checking sRGB gamut fallback on non-P3 monitors.",
      "Treating pure #000000 on #FFFFFF as the only contrast target while letting muted gray body text drop to 3.1:1.",
      "Assuming equal OKLCH lightness guarantees exact WCAG 2.1 numeric parity without testing the rendered hex pairs."
    ],
    triggerPhrases: [
      "yellow badge looks way brighter than blue at the same HSL lightness",
      "why use OKLCH instead of HSL for design tokens",
      "gradients turn muddy gray in the middle",
      "status colors have uneven contrast across hues",
      "perceptually uniform color palette",
      "dark mode color ramp looks unbalanced"
    ],
    companionTerms: ["wcag-contrast-non-color-cues", "design-tokens-semantic-theming"],
    relatedTerms: ["visual-hierarchy-squint-test", "high-contrast-forced-colors-mode", "color-harmony-60-30-10-contrast"],
    promptRule: "Generate multi-hue UI color ramps in OKLCH for uniform perceptual lightness, then verify each foreground/background pair for WCAG contrast.",
    promptAvoid: "rotating HSL hue at fixed lightness for status tokens or pushing out-of-gamut chroma without sRGB checks.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "Comparing a 500-step badge text ramp generated by rotating HSL hue at 45% lightness vs. pinning OKLCH lightness at 0.52. Equal HSL lightness breaks contrast on yellow and green.",
      leftTable: {
        name: "palette_hues",
        columns: ["role", "hue_deg", "bg_surface"],
        rows: [
          ["info (blue)", 250, "#FFFFFF"],
          ["success (green)", 145, "#FFFFFF"],
          ["warning (amber)", 75, "#FFFFFF"],
          ["danger (red)", 25, "#FFFFFF"]
        ]
      },
      modes: [
        {
          id: "hsl-fixed",
          label: "HSL fixed L = 45%",
          sqlSnippet: "SELECT role, hsl(hue_deg, 80%, 45%) AS token, wcag_contrast(token, bg_surface) AS ratio FROM palette_hues;",
          outputColumns: ["role", "token", "contrast_on_white", "aa_text"],
          outputRows: [
            ["info (blue)", "hsl(250 80% 45%)", "7.4:1", "PASS"],
            ["success (green)", "hsl(145 80% 45%)", "2.8:1", "FAIL"],
            ["warning (amber)", "hsl(75 80% 45%)", "2.1:1", "FAIL"],
            ["danger (red)", "hsl(25 80% 45%)", "4.2:1", "FAIL"]
          ],
          status: "error",
          metricReadout: { label: "Roles passing WCAG AA (4.5:1)", value: "1 of 4", delta: "5.3:1 spread" },
          highlightRows: [1, 2, 3]
        },
        {
          id: "oklch-uniform",
          label: "OKLCH pinned L = 0.52",
          sqlSnippet: "SELECT role, oklch(0.52 0.14 hue_deg) AS token, wcag_contrast(token, bg_surface) AS ratio FROM palette_hues;",
          outputColumns: ["role", "token", "contrast_on_white", "aa_text"],
          outputRows: [
            ["info (blue)", "oklch(0.52 0.14 250)", "5.7:1", "PASS"],
            ["success (green)", "oklch(0.52 0.14 145)", "5.2:1", "PASS"],
            ["warning (amber)", "oklch(0.52 0.14 75)", "5.1:1", "PASS"],
            ["danger (red)", "oklch(0.52 0.14 25)", "5.5:1", "PASS"]
          ],
          status: "ok",
          metricReadout: { label: "Roles passing WCAG AA (4.5:1)", value: "4 of 4", delta: "0.6:1 spread" }
        }
      ]
    }
  },
  {
    slug: "affordances-signifiers-feedback",
    term: "Affordances, signifiers & feedback",
    aka: ["affordances", "signifiers", "Gulf of Execution", "Gulf of Evaluation", "Norman doors"],
    domain: "ui-ux-design",
    short: "Affordances are what an element can do; signifiers show where to act; feedback confirms what just happened.",
    definition: "In Don Norman's interaction framework, an affordance is the real action a control makes possible, a signifier is the perceivable cue that communicates that possibility, and feedback is the immediate signal confirming the system's response. Most usability bugs are signifier failures across the Gulf of Execution — users cannot tell an element is clickable, draggable or editable — or feedback failures across the Gulf of Evaluation, where clicks trigger silent network work with no state change. Clear signifiers remove the need for onboarding tooltips, and immediate feedback prevents duplicate clicks and anxiety.",
    voiceLineage: {
      primaryVoice: "Don Norman · Interaction Foundations",
      voiceId: "norman-wroblewski-design",
      traditionNote: "Rooted in the foundational human-centered design framework that separates physical or digital capability from the visual cues and responses that make it discoverable."
    },
    typicalValues: [
      "Interactive controls need distinct rest, hover, focus-visible, active/pressed and disabled states.",
      "Feedback must appear within 100 ms of input so the user attributes the change directly to their action.",
      "If a control requires a permanent 'Click here to...' label, its signifier is broken."
    ],
    implementationNotes: [
      "Give every clickable, draggable or editable element an unmistakable visual signifier (underline, button chrome, drag handle, cursor and focus state) instead of flat undifferentiated text.",
      "Never put button-like pill styling on non-interactive tags next to real clickable filters (false signifiers).",
      "Confirm every state-changing action with local feedback where the user is already looking (pressed state, inline checkmark, updated count) before relying on distant corner toasts.",
      "Keep feedback proportional: routine toggles use quiet inline transitions; failed or consequential operations use clear persistent messaging."
    ],
    antiPatterns: [
      "Ultra-flat UI where clickable actions look identical to static labels until hovered, breaking touch devices completely.",
      "False signifiers: styling static status chips identically to interactive filter buttons so users repeatedly tap dead pills.",
      "Silent submission where clicking Save fires an API call with zero visual state change until completion seconds later.",
      "Hiding primary actions behind undocumented swipe gestures or hover-only icon reveals with no visible affordance."
    ],
    triggerPhrases: [
      "users don't realize this element is clickable",
      "people keep clicking non-interactive badges",
      "difference between affordance and signifier",
      "users double click submit because nothing happens",
      "gulf of execution and evaluation",
      "hover-only actions fail on touch screens"
    ],
    companionTerms: ["mental-models-vs-implementation-model", "doherty-threshold-perceived-speed"],
    relatedTerms: ["fitts-law-target-ergonomics", "wcag-contrast-non-color-cues", "micro-interaction-popover-origin", "aria-landmarks-keyboard-roving", "call-to-action"],
    promptRule: "Pair every interactive affordance with an unmistakable rest-state signifier and immediate local feedback, and avoid false signifiers on static labels.",
    promptAvoid: "hover-only discoverability, flat text masquerading as buttons, and silent clicks with no state change.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "Tracing a user's action loop across the Gulf of Execution and Gulf of Evaluation. Missing signifiers block discovery; missing feedback triggers anxious double-clicks.",
      nodes: [
        { id: "intent", label: "user goal", layer: "Execution" },
        { id: "signifier", label: "perceivable signifier", layer: "Execution" },
        { id: "action", label: "tap / click control", layer: "Interaction" },
        { id: "state", label: "system state change", layer: "System", defaultLatencyMs: 350 },
        { id: "feedback", label: "visible feedback", layer: "Evaluation" }
      ],
      edges: [
        { from: "intent", to: "signifier" },
        { from: "signifier", to: "action" },
        { from: "action", to: "state" },
        { from: "state", to: "feedback" }
      ],
      scenarios: [
        {
          id: "closed-loop",
          label: "Clear signifier + immediate feedback",
          nodeStates: { intent: "healthy", signifier: "healthy", action: "healthy", state: "healthy", feedback: "healthy" },
          summaryMetric: { label: "Loop outcome", value: "1 tap · confident completion" },
          explanation: "Distinct button chrome bridges the Gulf of Execution and immediate pressed/saved feedback closes the Gulf of Evaluation."
        },
        {
          id: "missing-signifier",
          label: "Flat text / hover-only action",
          nodeStates: { intent: "healthy", signifier: "failed", action: "skipped", state: "skipped", feedback: "skipped" },
          summaryMetric: { label: "Loop outcome", value: "Action undiscovered" },
          explanation: "The capability exists in code, but without a visible signifier users never cross the Gulf of Execution."
        },
        {
          id: "silent-click",
          label: "Clickable button, silent async save",
          nodeStates: { intent: "healthy", signifier: "healthy", action: "replaying", state: "degraded", feedback: "failed" },
          summaryMetric: { label: "Loop outcome", value: "3 duplicate clicks" },
          explanation: "No immediate pressed or pending feedback leaves the Gulf of Evaluation open, causing users to click repeatedly."
        }
      ]
    }
  },
  {
    slug: "fitts-law-target-ergonomics",
    term: "Fitts's law",
    aka: ["Fitts law", "touch target size", "hit target ergonomics", "infinite edge"],
    domain: "ui-ux-design",
    short: "Acquisition time scales with distance and inversely with target size; size and place frequent targets accordingly.",
    definition: "Fitts's Law states that the time to move a pointer or thumb to a target grows logarithmically with the ratio of distance to target width. In interface design, this means frequent primary actions should be large, close to the user's current focus or pinned to screen edges where the cursor cannot overshoot, while infrequent destructive actions should sit farther away or require deliberate travel. Expanding the clickable hit area beyond the visible icon and leaving adequate spacing between adjacent targets cuts mis-taps sharply on both touch and desktop.",
    voiceLineage: {
      primaryVoice: "Luke Wroblewski · Touch & Pointer Ergonomics",
      voiceId: "norman-wroblewski-design",
      traditionNote: "Applies human motor-control ergonomics directly to mobile and desktop layout geometry, turning target sizing and placement into measurable error reduction."
    },
    typicalValues: [
      "Touch targets: at least 44×44 CSS px (Apple HIG) to 48×48 dp (Material); WCAG 2.2 AA minimum is 24×24 px with spacing.",
      "Minimum spacing between adjacent touch targets: 8 px so fat-finger taps do not hit neighbors.",
      "Desktop edge-pinned controls (macOS menu bar, full-height scrollbar, edge close target) gain effectively infinite depth."
    ],
    implementationNotes: [
      "Ensure the hit box — not just the 16 px SVG icon — reaches at least 44×44 px on touch devices via padding or pseudo-element expansion.",
      "Place contextual actions close to the selected content (inline toolbars, floating action menus) to shrink pointer travel distance.",
      "Separate destructive buttons (Delete, Reset) from primary confirm buttons by spatial distance and visual weight to prevent slip errors.",
      "Extend clickable targets all the way to container edges in sidebars, menus and tabs so users do not miss by 2 px on a dead margin."
    ],
    antiPatterns: [
      "Shipping 16×16 px close or edit icons with zero padding, forcing pixel-precision clicks and constant mobile mis-taps.",
      "Placing Delete directly beside Save with identical dimensions and 4 px gap.",
      "Leaving a 4 px dead non-clickable gutter along screen edges or between sidebar menu items.",
      "Making entire table rows clickable while nesting tiny unpadded action buttons inside the row."
    ],
    triggerPhrases: [
      "users keep mis-tapping small icons on mobile",
      "minimum touch target size",
      "fitts law in UI design",
      "delete button is too close to save",
      "hard to click tiny close button",
      "menu items have dead gaps between them"
    ],
    companionTerms: ["mobile-thumb-zone-ergonomics", "pointer-events-touch-hit-targets"],
    relatedTerms: ["affordances-signifiers-feedback", "hicks-law-choice-overload", "optical-alignment-vs-geometric"],
    promptRule: "Size touch hit targets to at least 44×44 px with >= 8 px separation, place frequent actions near focus or screen edges, and isolate destructive targets.",
    promptAvoid: "16 px bare icon hitboxes, dead gutters between nav items, and placing Delete immediately adjacent to Save.",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "Comparing naive compact controls against Fitts-calibrated target geometry across four real UI placements. Bigger hit boxes and shorter travel eliminate slip errors.",
      rowLabels: ["Modal close (×)", "Mobile tab item", "Contextual edit", "Danger delete"],
      colLabels: ["Hit box", "Distance / placement", "Mis-tap risk"],
      colorScale: "status",
      modes: [
        {
          id: "uncalibrated",
          label: "Tiny & poorly placed",
          cells: [
            [
              { value: 16, display: "16×16 px", detail: "Raw SVG icon with no surrounding padding.", state: "warn" },
              { value: 420, display: "Far corner + 12px dead gap", detail: "Requires fine deceleration away from edge.", state: "warn" },
              { value: 28, display: "High (28%)", detail: "Frequent missed clicks on trackpads and touch.", state: "warn" }
            ],
            [
              { value: 28, display: "28×28 px", detail: "Below 44px touch floor with 2px neighbor gap.", state: "warn" },
              { value: 640, display: "Top bar (stretch)", detail: "Long thumb travel on large phones.", state: "warn" },
              { value: 22, display: "High (22%)", detail: "Adjacent tabs accidentally triggered.", state: "warn" }
            ],
            [
              { value: 20, display: "20×20 px", detail: "Small inline link." },
              { value: 580, display: "Top-right page header", detail: "Forces long pointer trip back and forth per row.", state: "warn" },
              { value: 15, display: "Medium (15%)", detail: "Slow repetitive acquisition." }
            ],
            [
              { value: 44, display: "44×40 px", detail: "Large target." },
              { value: 4, display: "4px next to Save", detail: "Zero spatial buffer from the high-frequency primary action.", state: "warn" },
              { value: 18, display: "Slip hazard", detail: "Motor slips hit irreversible delete instead of Save.", state: "warn" }
            ]
          ],
          summaryReadout: { label: "Controls passing ergonomic check", value: "0 of 4" }
        },
        {
          id: "fitts-tuned",
          label: "Fitts-calibrated ergonomics",
          cells: [
            [
              { value: 44, display: "44×44 px", detail: "Visual 16px icon centered inside a full 44px interactive button." },
              { value: 400, display: "Flush to dialog corner", detail: "Eliminates dead margin overshoot." },
              { value: 2, display: "Low (<2%)", detail: "Effortless single-attempt click or tap." }
            ],
            [
              { value: 48, display: "72×48 px", detail: "Generous full-column hit target along bottom bar." },
              { value: 120, display: "Bottom thumb arc", detail: "Short travel with screen bottom as physical stop." },
              { value: 1, display: "Low (<1%)", detail: "Zero neighbor overlap." }
            ],
            [
              { value: 36, display: "36×36 px", detail: "Comfortable pointer target." },
              { value: 60, display: "Inline on active row", detail: "Tiny distance keeps workflow fast." },
              { value: 2, display: "Low (<2%)", detail: "Rapid sequential edits." }
            ],
            [
              { value: 40, display: "40×36 px", detail: "Deliberately smaller and lower-contrast than Save." },
              { value: 240, display: "Opposite end / menu", detail: "Deliberate travel prevents accidental slips." },
              { value: 0.2, display: "Protected (<0.5%)", detail: "Intentional acquisition required." }
            ]
          ],
          summaryReadout: { label: "Controls passing ergonomic check", value: "4 of 4" }
        }
      ]
    }
  },
  {
    slug: "hicks-law-choice-overload",
    term: "Hick's law & choice overload",
    aka: ["Hick's law", "Hick-Hyman law", "paradox of choice", "decision paralysis", "choice overload"],
    domain: "ui-ux-design",
    short: "Decision time rises logarithmically with the number and complexity of choices; trim, chunk and highlight defaults.",
    definition: "Hick's Law (Hick-Hyman Law) models reaction time as a logarithmic function of the number of equally probable alternatives. In real products, presenting 20 ungrouped menu items, filters or setup options at once stalls users in comparison paralysis and drives abandonment, especially under time pressure or first-time use. Grouping choices into clear categories, pre-selecting a sensible default and surfacing only the top 3–5 options cuts decision time dramatically — though familiar alphabetized or known-item lookup lists (like country pickers) do not benefit from arbitrary splitting.",
    voiceLineage: {
      primaryVoice: "Don Norman · Decision Ergonomics",
      voiceId: "norman-wroblewski-design",
      traditionNote: "Draws on cognitive ergonomics to reduce decision latency through meaningful chunking, clear defaults and progressive disclosure rather than blind minimalism."
    },
    typicalValues: [
      "Primary navigation or action bars: 5 ± 2 top-level items keep scanning fast.",
      "Recommended option or smart default highlighted when 3–5 peer choices exist.",
      "Exception: known-item search/lookup lists (states, timezones) scan faster flat or searchable than split into nested submenus."
    ],
    implementationNotes: [
      "Promote the 3–5 highest-frequency actions to the primary surface and move rare options into a clearly labeled overflow menu.",
      "Pre-select the safest or most common default option so users can confirm with one click instead of evaluating every branch from scratch.",
      "Group large option sets into mutually exclusive semantic categories rather than flat 20-item walls.",
      "Avoid misapplying Hick's Law by hiding known-item lookups behind extra clicks; pair long lookup lists with instant typeahead search."
    ],
    antiPatterns: [
      "Dumping 25 equal-weight buttons into a single toolbar or 14 top-level tabs into a main header.",
      "Presenting 6 near-identical configuration options with no recommended default or clear differentiation.",
      "Over-splitting a simple known list (like US states) into 4 arbitrary accordion groups that slow down lookup.",
      "Hiding core everyday actions in a hamburger menu just to make the header look minimal."
    ],
    triggerPhrases: [
      "users freeze when given too many options",
      "toolbar has way too many buttons",
      "choice overload in onboarding or menus",
      "how many items should be in navigation",
      "hicks law in UX design",
      "people abandon the selection screen"
    ],
    companionTerms: ["progressive-disclosure-complexity", "information-architecture-card-sorting"],
    relatedTerms: ["visual-hierarchy-squint-test", "search-filter-facet-ergonomics", "multi-step-wizard-vs-single-form"],
    promptRule: "Limit primary decision surfaces to 3–5 chunked options with a clear default, while keeping long known-item lists searchable rather than artificially nested.",
    promptAvoid: "flat 20-option walls without defaults, or hiding frequent actions behind mystery menus in the name of minimalism.",
    demoConfig: {
      archetype: "funnel-flow-sankey",
      caption: "User progression through a workspace template picker: a flat 24-tile wall stalls users in comparison fatigue, while 4 grouped categories with a recommended default double completion.",
      modes: [
        {
          id: "flat-24",
          label: "Flat 24-option wall",
          steps: [
            { label: "Open template picker", count: 1000, pctOfStart: 100 },
            { label: "Preview any option", count: 720, pctOfStart: 72, dropoffNote: "28% bounce immediately facing 24 ungrouped cards" },
            { label: "Pick template (< 30s)", count: 440, pctOfStart: 44, dropoffNote: "28% stall comparing near-duplicate options" },
            { label: "Complete first edit", count: 310, pctOfStart: 31, dropoffNote: "Late fatigue cuts activation" }
          ],
          headlineMetric: { label: "Picker-to-edit completion", value: "31%" }
        },
        {
          id: "chunked-default",
          label: "4 categories + default",
          steps: [
            { label: "Open template picker", count: 1000, pctOfStart: 100 },
            { label: "Select goal or default", count: 890, pctOfStart: 89, dropoffNote: "Clear default removes blank-slate stall" },
            { label: "Pick template (< 30s)", count: 760, pctOfStart: 76, dropoffNote: "4 semantic groups shrink search space" },
            { label: "Complete first edit", count: 650, pctOfStart: 65, dropoffNote: "+34 pp higher activation" }
          ],
          headlineMetric: { label: "Picker-to-edit completion", value: "65%" }
        }
      ]
    }
  },
  {
    slug: "doherty-threshold-perceived-speed",
    term: "Doherty threshold",
    aka: ["400ms threshold", "perceived performance", "response time limits", "interaction latency tiers"],
    domain: "ui-ux-design",
    short: "Keep interactive feedback under 400 ms so users stay in flow; above that, perceived speed drops faster than wall-clock time.",
    definition: "The Doherty Threshold observes that productivity and engagement jump sharply when computer and user interact at a pace under 400 ms so neither has to wait on the other. Paired with Jakob Nielsen's classic response-time limits — under 100 ms feels instantaneous, 100–400 ms maintains uninterrupted flow, 400 ms to 1 s causes noticeable pause, and beyond 1 s breaks the user's train of thought — it turns latency into a UX design boundary, not only a backend metric. When real work takes longer than 400 ms, optimistic feedback, progressive streaming and calm loading choreography preserve the feeling of speed.",
    voiceLineage: {
      primaryVoice: "Emil Kowalski · Interaction Speed",
      voiceId: "kowalski-freiberg",
      traditionNote: "Bridges classic human-factors response thresholds with modern design engineering, treating sub-400 ms interaction rhythm as a core craft requirement."
    },
    typicalValues: [
      "<= 100 ms: feels instantaneous (direct manipulation, button press, typing, tab switch).",
      "100–400 ms: Doherty flow window — noticeable computation, yet zero context switch.",
      "400 ms–1 s: subtle inline indicator needed; > 1 s: skeleton or determinate progress; > 10 s: background job + cancel."
    ],
    implementationNotes: [
      "Deliver local visual acknowledgment (pressed state, selection change, drawer open) within 16–100 ms even when data loads asynchronously.",
      "Avoid blocking transitions or artificial 500 ms animations on high-frequency navigation that push otherwise fast actions past the 400 ms Doherty ceiling.",
      "Stream partial results or render layout-matched skeletons for waits above 400 ms so the user stays oriented instead of staring at a blank screen.",
      "Move tasks exceeding 5–10 seconds into non-blocking background jobs with clear progress and completion notifications."
    ],
    antiPatterns: [
      "Adding 600 ms decorative entrance animations to frequent menus, turning a 50 ms operation into a sluggish drag.",
      "Flashing a loading spinner for 120 ms waits, which makes a fast interaction feel slower than showing nothing.",
      "Freezing the interface for 2–4 seconds with no progress indicator while waiting for a full API payload.",
      "Optimizing only median server latency while ignoring p95 interactive pauses that repeatedly break user flow."
    ],
    triggerPhrases: [
      "app feels sluggish even though API is under a second",
      "what is the doherty threshold",
      "how fast should UI responses feel",
      "perceived speed vs actual latency",
      "400ms interaction latency rule",
      "when does delay break user flow"
    ],
    companionTerms: ["skeleton-vs-spinner-latency-tiers", "optimistic-feedback-latency-masking"],
    relatedTerms: ["core-web-vitals-lcp-inp-cls", "latency-conversion-elasticity", "streaming-sse-perceived-latency"],
    promptRule: "Keep interactive feedback under 100 ms and full task turnaround under the 400 ms Doherty threshold, using progressive or optimistic UX whenever network work exceeds it.",
    promptAvoid: "slow decorative transitions on frequent actions, flashing spinners on < 300 ms loads, and silent multi-second freezes.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "How response time tiers shape user cognition from input to flow state. Crossing 400 ms triggers conscious waiting; crossing 1 s breaks mental context.",
      nodes: [
        { id: "input", label: "user click / key", layer: "Input" },
        { id: "ack", label: "visual ack (<100ms)", layer: "Interface", defaultLatencyMs: 50 },
        { id: "work", label: "data / compute", layer: "Backend", defaultLatencyMs: 280 },
        { id: "paint", label: "updated view", layer: "Interface" },
        { id: "flow", label: "user flow state", layer: "Cognition" }
      ],
      edges: [
        { from: "input", to: "ack" },
        { from: "ack", to: "work" },
        { from: "work", to: "paint" },
        { from: "paint", to: "flow" }
      ],
      scenarios: [
        {
          id: "under-400",
          label: "Doherty zone (220 ms total)",
          nodeStates: { input: "healthy", ack: "healthy", work: "healthy", paint: "healthy", flow: "healthy" },
          summaryMetric: { label: "Perceived experience", value: "220 ms · unbroken flow" },
          explanation: "Immediate pressed state (<50 ms) and fast completion keep both user and system locked in rapid conversational flow."
        },
        {
          id: "slow-unmasked",
          label: "Unmasked 1.8 s wait",
          nodeStates: { input: "healthy", ack: "skipped", work: "degraded", paint: "degraded", flow: "failed" },
          summaryMetric: { label: "Perceived experience", value: "1,800 ms · context switch" },
          explanation: "Without immediate acknowledgment or progressive loading, the user loses train of thought and checks another tab."
        },
        {
          id: "masked-stream",
          label: "1.4 s backend, masked at 60 ms",
          nodeStates: { input: "healthy", ack: "healthy", work: "replaying", paint: "healthy", flow: "healthy" },
          summaryMetric: { label: "Perceived experience", value: "60 ms ack · skeleton + stream" },
          explanation: "Instant transition into a stable layout skeleton keeps the user oriented while data streams in, preserving perceived speed."
        }
      ]
    }
  },
  {
    slug: "progressive-disclosure-complexity",
    term: "Progressive disclosure",
    aka: ["layered complexity", "advanced settings drawer", "staged disclosure", "Tesler's law balancing"],
    domain: "ui-ux-design",
    short: "Show essential 80% controls up front and reveal advanced options on demand so novices stay calm and experts stay fast.",
    definition: "Progressive disclosure manages unavoidable product complexity by staging information and controls across deliberate layers: primary controls for the common 80% workflow appear immediately, while specialized settings live one predictable click deeper in an expandable drawer, popover or secondary tab. Unlike hiding features arbitrarily, effective progressive disclosure keeps clear signifiers showing where advanced controls live and stops at two to three levels so users never get lost in a maze of nested dialogs. It lets one product serve first-time users without dumbing down power workflows.",
    voiceLineage: {
      primaryVoice: "Luke Wroblewski · Progressive Disclosure",
      voiceId: "norman-wroblewski-design",
      traditionNote: "Follows the interface-architecture tradition of preserving power while removing upfront clutter through clear, shallow layers aligned with real task frequency."
    },
    typicalValues: [
      "Primary surface: top 20% of controls that handle ~80% of sessions.",
      "Maximum disclosure depth: 2 levels (primary, then secondary); 3+ nested dialogs create orientation loss.",
      "Remember or summarize active advanced overrides inline (for example 'Custom schedule: 3 rules') so hidden state stays visible."
    ],
    implementationNotes: [
      "Rank controls by real usage frequency and error risk: surface the common path with sensible defaults and move edge-case overrides into an 'Advanced' section.",
      "Always display a concise summary badge when a collapsed advanced setting is modified from its default so users are never surprised by hidden behavior.",
      "Keep disclosure triggers explicitly named ('Custom headers', 'Scheduling options') instead of vague gear icons or mystery 'More' links.",
      "Provide keyboard shortcuts or direct search jumps so power users can bypass the first layer once they know what they want."
    ],
    antiPatterns: [
      "Exposing 35 configuration toggles on the initial creation modal because every stakeholder wanted their option visible.",
      "Burying a setting 4 modals deep so users forget how they got there and lose unsaved edits.",
      "Collapsing active non-default overrides with zero visible summary, causing 'why did this behave weirdly?' bugs.",
      "Moving a mandatory everyday field inside an Advanced accordion just to make the form look shorter."
    ],
    triggerPhrases: [
      "settings page is overwhelming for new users",
      "how to support power users without cluttering beginners",
      "progressive disclosure in UI design",
      "too many fields on the creation modal",
      "advanced options accordion best practices",
      "users forget they turned on a hidden setting"
    ],
    companionTerms: ["hicks-law-choice-overload", "multi-step-wizard-vs-single-form"],
    relatedTerms: ["information-architecture-card-sorting", "mental-models-vs-implementation-model", "onboarding-friction-drop-off"],
    promptRule: "Keep primary views focused on the 80% workflow, reveal advanced controls at most 2 layers deep with explicit labels, and summarize any non-default hidden settings.",
    promptAvoid: "dumping every setting upfront, nesting 3+ layers of modals, or hiding active overrides without an inline badge.",
    demoConfig: {
      archetype: "tree-hierarchy-split",
      caption: "Structuring a report-export workflow. Flat disclosure overwhelms first-time users; two-level progressive disclosure surfaces the common path while keeping custom overrides visible.",
      modes: [
        {
          id: "flat-cockpit",
          label: "Flat cockpit (all 14 controls upfront)",
          rollup: "none",
          root: {
            label: "Export modal (14 visible controls)",
            value: "1 level · high noise",
            children: [
              { label: "Format, Date range, Destination", value: "3 core controls (85% usage)", badge: "core" },
              { label: "Delimiter, Encoding, BOM, Quote char, Null token", value: "5 CSV edge-case controls (4% usage)", badge: "clutter" },
              { label: "Webhook URL, Retry policy, HMAC header, TZ, Compression, Filename mask", value: "6 ops controls (3% usage)", badge: "clutter" }
            ]
          },
          reconciliationNote: "All 14 controls compete on screen 1; novices hesitate over encoding and BOM defaults they never need to change."
        },
        {
          id: "staged-two-level",
          label: "Two-level progressive disclosure",
          rollup: "none",
          root: {
            label: "Export modal (3 core + 2 named drawers)",
            value: "2 levels · calm default",
            children: [
              { label: "Primary surface", value: "Format · Date range · Export CTA", badge: "85% finish here" },
              {
                label: "CSV formatting (collapsed · defaults active)",
                value: "UTF-8 · comma",
                badge: "layer 2",
                children: [
                  { label: "Delimiter, Encoding, Null token", value: "Revealed on demand" }
                ]
              },
              {
                label: "Delivery & automation (1 override active)",
                value: "Webhook enabled",
                badge: "badge visible",
                children: [
                  { label: "Webhook URL, Retries, Filename mask", value: "Summarized on parent row" }
                ]
              }
            ]
          },
          reconciliationNote: "85% of users finish in one glance, experts reach every control in 1 click, and active overrides stay visible via inline summaries."
        }
      ]
    }
  },
  {
    slug: "undo-over-confirmation-dialogs",
    term: "Undo over confirmation dialogs",
    aka: ["undo toast", "undo pattern", "confirmation fatigue", "habituation to dialogs", "optimistic delete with undo"],
    domain: "ui-ux-design",
    short: "Prefer instant action with a clear Undo window over repetitive Are-you-sure modals that users click through blindly.",
    definition: "Confirmation dialogs fail for routine deletions and archives because repetition trains users into reflexively clicking Yes without reading the warning — a phenomenon called habituation. Letting the action happen immediately and offering a prominent Undo affordance (such as a timed toast with a keyboard shortcut and a recoverable trash bin) preserves user flow, respects intent and actually prevents more real mistakes than nagging dialogs. Reserve blocking confirmation dialogs for genuinely irreversible or high-blast-radius actions that cannot be undone.",
    voiceLineage: {
      primaryVoice: "Don Norman · Error Recovery",
      voiceId: "norman-wroblewski-design",
      traditionNote: "Rooted in human-error engineering that treats slips as inevitable and favors forgiving, reversible systems over modal warnings people learn to ignore."
    },
    typicalValues: [
      "Undo toast window: 5–8 seconds minimum (pause timer on hover/focus) plus Cmd/Ctrl+Z support.",
      "Soft-delete / trash retention window: 14–30 days for workspace documents, emails and records.",
      "Reserve modal confirmations strictly for irreversible, external-facing or multi-user destructive actions."
    ],
    implementationNotes: [
      "Perform reversible deletes, archives and moves immediately, then surface an Undo toast near the action or bottom edge with an accessible button.",
      "Pause the undo toast's auto-dismiss timer when the user hovers or focuses it, and wire Cmd/Ctrl+Z while the undo buffer is active.",
      "Back short-lived Undo toasts with a visible Trash or Version History view so mistakes noticed 10 minutes later are still recoverable.",
      "If a server commit is hard to reverse (such as sending an email), delay the actual dispatch by 5–10 seconds while showing 'Sending... Undo'."
    ],
    antiPatterns: [
      "Popping an 'Are you sure you want to archive this item?' modal on every single row of a cleanup queue.",
      "Auto-dismissing an Undo toast in 2 seconds before a user can read it or reach the button with a keyboard or screen reader.",
      "Offering an Undo button that disappears without any Trash or History fallback for permanent data loss.",
      "Using a lightweight Undo toast for an immediately irreversible action like charging a credit card or purging an encryption key."
    ],
    triggerPhrases: [
      "users click through are you sure dialogs without reading",
      "when to use undo vs confirmation modal",
      "archive confirmation dialog feels annoying",
      "how long should an undo toast stay visible",
      "confirmation fatigue in UX",
      "undo send pattern"
    ],
    companionTerms: ["destructive-action-friction-design", "optimistic-feedback-latency-masking"],
    relatedTerms: ["affordances-signifiers-feedback", "empty-loading-error-partial-states", "dark-patterns-deceptive-ux"],
    promptRule: "Replace routine confirmation modals with immediate execution plus an accessible 5–8 s Undo toast and soft-delete recovery; reserve blocking confirmations for irreversible actions.",
    promptAvoid: "habit-forming 'Are you sure?' dialogs on reversible actions, 2-second vanishing undo toasts, or undo buttons on non-reversible writes.",
    demoConfig: {
      archetype: "architecture-tradeoff-dial",
      caption: "Selecting the right error-recovery pattern by blast radius and reversibility. Tune weights between flow speed, habituation resistance, and hard irreversible safety.",
      axes: ["Workflow speed", "Resists blind clicking", "Irreversible safety", "Recovery simplicity"],
      options: [
        {
          id: "undo-toast",
          label: "Instant action + Undo toast (5–8s)",
          scores: [95, 90, 25, 92],
          bestFor: "Archiving emails, deleting drafts, dismissing cards, reordering lists and delayed-send actions.",
          avoidWhen: "The action immediately triggers irreversible external side effects or permanent data purge."
        },
        {
          id: "confirm-modal",
          label: "Specific consequence confirmation modal",
          scores: [55, 62, 72, 50],
          bestFor: "Medium-frequency actions affecting teammates or external state (publishing, revoking access).",
          avoidWhen: "Repeated 20 times in a session, where users habituate and auto-click confirm."
        },
        {
          id: "typed-confirm",
          label: "Typed-name confirmation + cooldown",
          scores: [15, 95, 98, 25],
          bestFor: "Deleting a production workspace, database, billing account or permanent audit purge.",
          avoidWhen: "Everyday content edits where heavy friction punishes routine cleanup."
        }
      ],
      presets: [
        {
          id: "inbox-archive",
          label: "Inbox triage / draft delete",
          recommendedOptionId: "undo-toast",
          rationale: "Instant action with a 6-second Undo toast keeps triage fast and eliminates confirmation fatigue."
        },
        {
          id: "revoke-access",
          label: "Revoke teammate role",
          recommendedOptionId: "confirm-modal",
          rationale: "Infrequent multi-user impact warrants a clear consequence summary without excessive ceremony."
        },
        {
          id: "purge-workspace",
          label: "Delete production workspace",
          recommendedOptionId: "typed-confirm",
          rationale: "High irreversible blast radius justifies deliberate cognitive friction to defeat motor slips."
        }
      ]
    }
  },
  {
    slug: "empty-loading-error-partial-states",
    term: "Empty, loading, error & partial states",
    aka: ["UI states", "five states of UI", "empty state design", "zero-data state", "edge-case states"],
    domain: "ui-ux-design",
    short: "Design every view across all five states — ideal, empty, loading, partial and error — before handing off to engineering.",
    definition: "Most mockups depict only the ideal populated state, leaving engineers to improvise blank white screens, raw JSON error dumps and awkward single-item layouts during real usage. Every data-driven screen actually lives in five distinct states: ideal (rich data), empty (first-run, user-cleared or zero-search-results), loading (initial and incremental), partial (sparse data, missing optional fields or truncated strings), and error (offline, permission denied or partial failure). Designing all five states upfront turns dead ends into helpful guidance and prevents broken layouts on day one.",
    voiceLineage: {
      primaryVoice: "Luke Wroblewski · Interface States",
      voiceId: "norman-wroblewski-design",
      traditionNote: "Codifies the product-design discipline that treats zero-data, loading, sparse and error screens as primary user experiences rather than engineering afterthoughts."
    },
    typicalValues: [
      "Three distinct empty-state subtypes: first-use onboarding, user-cleared (inbox zero), and zero search/filter results.",
      "Error states must answer three questions: what failed, whether user data is safe, and the exact next recovery action.",
      "Test partial states with 1 item, 0 optional fields, and 60-character names before shipping."
    ],
    implementationNotes: [
      "Differentiate first-use empty states (explain value + primary creation CTA) from zero-search-results empty states (show active filters + one-click Reset filters).",
      "Design partial states explicitly: decide what a dashboard with 1 record, a missing avatar, or a 3-line title looks like.",
      "Keep error messages human, specific and local to the failed widget with a direct Retry or fallback action rather than blanking the whole screen.",
      "Include an explicit 5-state checklist (ideal, empty, loading, partial, error) in every design review before implementation starts."
    ],
    antiPatterns: [
      "Shipping a blank white container or bare 'No data' text on first login with no hint on how to create the first record.",
      "Showing the first-run onboarding illustration when a user's search query simply returned zero matches.",
      "Printing raw HTTP codes ('Error 500: undefined') without telling the user if their work was saved or how to recover.",
      "Designing cards only for tidy 2-word names and 4-column rows that collapse when an optional metric is null."
    ],
    triggerPhrases: [
      "page looks blank for brand new users",
      "what states should I design for a screen",
      "empty state vs zero search results",
      "UI breaks when only one item or missing fields exist",
      "five states of UI design",
      "raw error message dumped on screen"
    ],
    companionTerms: ["skeleton-vs-spinner-latency-tiers", "ui-state-machines"],
    relatedTerms: ["error-boundaries-graceful-recovery", "affordances-signifiers-feedback", "onboarding-friction-drop-off", "user-flow"],
    promptRule: "Specify ideal, empty (first-run / cleared / zero-results), loading, partial and actionable error states for every data-driven screen.",
    promptAvoid: "designing only the happy-path mockup, reusing first-run copy for empty search results, or showing dead-end error strings.",
    demoConfig: {
      archetype: "schema-contract-validator",
      caption: "Validating a screen spec against the five-state UI contract. Missing empty, partial, or error definitions create dead ends and broken layouts in production.",
      baselineSchema: [
        { field: "ideal_state", type: "populated view", required: true, constraint: "typical record count + overflow rules" },
        { field: "empty_first_run", type: "onboarding CTA", required: true, constraint: "value copy + create action" },
        { field: "empty_zero_results", type: "filter recovery", required: true, constraint: "active query + Reset filters CTA" },
        { field: "loading_state", type: "layout-matched skeleton", required: true, constraint: "delayed >300ms, zero CLS" },
        { field: "partial_state", type: "sparse/missing fallback", required: true, constraint: "1 item, missing avatar, long title" },
        { field: "error_state", type: "scoped recovery", required: true, constraint: "plain cause + data-safety + Retry" }
      ],
      mutations: [
        {
          id: "happy-path-only",
          label: "Ship ideal mockup only",
          diffSummary: "Omit empty_first_run, empty_zero_results, loading_state, partial_state and error_state from spec.",
          severity: "breaking",
          failingChecks: ["New users land on blank table", "Zero search hits have no filter reset", "API failure renders empty screen"],
          downstreamImpact: "High day-1 activation drop-off and inconsistent engineer-improvised fallbacks."
        },
        {
          id: "merged-empty",
          label: "Reuse first-run copy for empty search",
          diffSummary: "Use empty_first_run ('Create your first project') when search filter yields 0 hits.",
          severity: "warning",
          failingChecks: ["empty_zero_results lacks Reset filters action"],
          downstreamImpact: "Users panic thinking existing projects were deleted instead of realizing a filter is active."
        },
        {
          id: "full-five-states",
          label: "Complete 5-state contract",
          diffSummary: "All 6 baseline states specified with distinct zero-results reset and scoped error retry.",
          severity: "compatible",
          failingChecks: [],
          downstreamImpact: "Smooth first-run activation, graceful sparse layouts and self-service error recovery."
        }
      ]
    }
  },
  {
    slug: "skeleton-vs-spinner-latency-tiers",
    term: "Loading indicators",
    aka: ["skeleton screen", "shimmer placeholder", "loading indicator tiers", "determinate progress bar", "spinner fatigue"],
    domain: "ui-ux-design",
    short: "Match loaders to wait duration: nothing under 300 ms, layout skeletons for 0.3–3 s, and determinate progress beyond.",
    definition: "Different loading indicators set completely different psychological expectations of wait time. Under roughly 300 ms, showing any loader creates a jarring flash that makes the interface feel slower than waiting silently; between 300 ms and a few seconds, layout-matched skeleton screens direct attention toward incoming content structure and eliminate layout shift; for longer multi-second uploads or jobs, determinate progress bars with step labels outperform endless spinners because users can see forward momentum. Indeterminate spinners belong strictly to small, localized button or inline-control waits.",
    voiceLineage: {
      primaryVoice: "Emil Kowalski · Perceived Loading",
      voiceId: "kowalski-freiberg",
      traditionNote: "Treats loading choreography as a calibrated latency-response system where indicator choice, entry delay and geometry fidelity directly govern felt speed."
    },
    typicalValues: [
      "< 250–300 ms: show no loading indicator (delay skeleton/spinner entry by ~200–300 ms).",
      "300 ms–3 s: static or subtly pulsing layout-matched skeleton reserving exact final dimensions.",
      "> 3–5 s: determinate progress bar with step/percentage readout and a cancel option for heavy tasks."
    ],
    implementationNotes: [
      "Debounce or delay the appearance of skeletons and spinners by 200–300 ms so fast cached responses render cleanly with zero flash.",
      "Match skeleton block heights, radii and grid proportions to the real content so replacing the skeleton triggers zero layout jump.",
      "Keep skeleton animation subtle (gentle low-contrast pulse or slow shimmer) and disable motion automatically under prefers-reduced-motion.",
      "Switch from an indeterminate spinner to a determinate progress indicator or milestone steps whenever an operation regularly exceeds 3–4 seconds."
    ],
    antiPatterns: [
      "Rendering 15 independent spinning wheels simultaneously inside every card on a dashboard.",
      "Flashing a full-page skeleton for 80 ms on every cached tab switch.",
      "Using a generic 3-line skeleton that bears no resemblance to the actual card height, causing a huge CLS jump on load.",
      "Showing an infinite bare spinner for a 30-second export with no progress percentage, status label or cancel button."
    ],
    triggerPhrases: [
      "when should I use a skeleton screen vs a spinner",
      "loading spinner flashes briefly on fast responses",
      "too many spinners on one dashboard",
      "skeleton causes layout jump when data loads",
      "long upload has an endless spinner",
      "loading indicator latency thresholds"
    ],
    companionTerms: ["doherty-threshold-perceived-speed", "empty-loading-error-partial-states"],
    relatedTerms: ["layout-shift-aspect-ratio-reservation", "optimistic-feedback-latency-masking", "streaming-sse-perceived-latency"],
    promptRule: "Delay loaders 200–300 ms, use geometry-matched skeletons for 0.3–3 s page/region loads, reserve spinners for inline controls, and show determinate progress past 3–5 s.",
    promptAvoid: "flashing loaders on fast cached loads, multi-spinner card walls, mismatched skeleton heights, and bare spinners on long jobs.",
    demoConfig: {
      archetype: "architecture-tradeoff-dial",
      caption: "Picking the right loading indicator by expected latency and layout scope. Adjust priority weights to see why no single loader fits every wait duration.",
      axes: ["Zero flash (<300ms)", "Layout stability", "Long-wait reassurance", "Low visual noise"],
      options: [
        {
          id: "delayed-none",
          label: "Silent delay (< 250–300 ms)",
          scores: [98, 85, 10, 98],
          bestFor: "Fast cached routes, local filters and sub-300 ms API calls where any loader looks like flicker.",
          avoidWhen: "Waits regularly exceed 400 ms and the user starts wondering if the click registered."
        },
        {
          id: "matched-skeleton",
          label: "Layout-matched skeleton (0.3–3 s)",
          scores: [60, 96, 55, 78],
          bestFor: "Initial page shells, feeds and cards whose rough geometry is known before data arrives.",
          avoidWhen: "Unknown-duration uploads or 20-second batch exports that need real progress feedback."
        },
        {
          id: "determinate-bar",
          label: "Determinate progress + steps (> 3 s)",
          scores: [35, 75, 98, 65],
          bestFor: "File uploads, report exports, migrations and multi-step pipelines with measurable stages.",
          avoidWhen: "Brief sub-second fetches where a progress bar flashes past unread."
        },
        {
          id: "inline-spinner",
          label: "Localized inline button spinner",
          scores: [65, 80, 35, 72],
          bestFor: "Single button submissions or small inline token checks lasting 0.4–2 s.",
          avoidWhen: "Full-page loads or multiple cards simultaneously."
        }
      ],
      presets: [
        {
          id: "cached-tab",
          label: "Fast cached tab (< 250 ms)",
          recommendedOptionId: "delayed-none",
          rationale: "Holding back any loader for 250 ms prevents jarring flicker and maximizes perceived instant speed."
        },
        {
          id: "feed-load",
          label: "1.2 s dashboard & feed load",
          recommendedOptionId: "matched-skeleton",
          rationale: "A geometry-matched skeleton locks layout height, prevents CLS and signals incoming structure calmly."
        },
        {
          id: "csv-import",
          label: "15 s CSV import pipeline",
          recommendedOptionId: "determinate-bar",
          rationale: "Step labels and percentage progress keep users reassured through multi-second waits."
        }
      ]
    }
  },
  {
    slug: "inline-form-validation-timing",
    term: "Inline form validation timing",
    aka: ["inline validation", "reward early punish late", "on-blur validation", "form error timing", "live form feedback"],
    domain: "ui-ux-design",
    short: "Validate on blur when a field finishes, clear errors immediately on typing once flagged, and never scold mid-entry.",
    definition: "Inline form validation timing determines whether error feedback feels helpful or hostile. Following the 'reward early, punish late' principle, avoid flagging an incomplete field while the user is still typing their email or password for the first time — wait until blur (field exit) or submit to surface an error. Once a field is marked invalid, switch to eager validation on every keystroke so the red error vanishes the instant the user fixes it, rewarding correction immediately instead of forcing another blur.",
    voiceLineage: {
      primaryVoice: "Luke Wroblewski · Form Design",
      voiceId: "norman-wroblewski-design",
      traditionNote: "Draws directly on empirical web-form usability studies showing that well-timed inline feedback cuts completion errors and time while premature keystroke errors provoke frustration."
    },
    typicalValues: [
      "First entry: validate on blur (or submit); never scream 'Invalid email' after the first 2 characters.",
      "Correction pass: re-validate on input/keystroke so errors clear immediately upon fix.",
      "Always pair inline field errors with a concise top summary on submit for long forms and screen readers."
    ],
    implementationNotes: [
      "Implement a two-phase field state: validate on blur before the first error, then switch that field to live on-change re-validation until valid.",
      "Write specific, actionable error copy ('Enter a 5-digit ZIP code' rather than 'Invalid input') placed directly beneath the field and linked via aria-describedby.",
      "For complex password rules or username availability, show a neutral live checklist upfront rather than treating unmet rules as red errors while typing.",
      "On submit failure, move focus to the error summary or first invalid field and preserve every value the user already typed."
    ],
    antiPatterns: [
      "Eager on-change error flashing 'Not a valid email!' the moment the user types the letter 'a'.",
      "Leaving a red error message stuck on screen while the user types a valid fix until they click outside the field.",
      "Disabling the Submit button silently with no explanation of which field is incomplete or invalid.",
      "Clearing the entire form or password fields on a single validation error."
    ],
    triggerPhrases: [
      "form yells invalid email while I am still typing",
      "when should inline form validation trigger",
      "reward early punish late validation",
      "disabled submit button with no error message",
      "error message does not clear while fixing input",
      "validate on blur vs on change"
    ],
    companionTerms: ["multi-step-wizard-vs-single-form", "empty-loading-error-partial-states"],
    relatedTerms: ["affordances-signifiers-feedback", "wcag-contrast-non-color-cues", "aria-live-polite-vs-assertive"],
    promptRule: "Use reward-early, punish-late validation: check errors on blur/submit, clear them live on input once flagged, and keep Submit clickable with clear focus-on-error.",
    promptAvoid: "premature red errors on first keystroke, silently disabled Submit buttons, or wiping user input on failure.",
    demoConfig: {
      archetype: "funnel-flow-sankey",
      caption: "Sign-up form progression across validation strategies. Reward-early, punish-late timing eliminates premature keystroke frustration and submit-time error walls.",
      modes: [
        {
          id: "submit-only",
          label: "Submit-only error dump",
          steps: [
            { label: "Start form", count: 1000, pctOfStart: 100 },
            { label: "Reach Submit", count: 810, pctOfStart: 81, dropoffNote: "Silent rules cause hidden mistakes" },
            { label: "Pass validation", count: 520, pctOfStart: 52, dropoffNote: "29% hit multi-field red wall & abandon" },
            { label: "Account created", count: 480, pctOfStart: 48 }
          ],
          headlineMetric: { label: "Form completion rate", value: "48%" }
        },
        {
          id: "eager-nag",
          label: "Eager keystroke nagging",
          steps: [
            { label: "Start form", count: 1000, pctOfStart: 100 },
            { label: "Finish email & password", count: 690, pctOfStart: 69, dropoffNote: "Premature red errors mid-typing trigger irritation" },
            { label: "Pass validation", count: 610, pctOfStart: 61 },
            { label: "Account created", count: 580, pctOfStart: 58 }
          ],
          headlineMetric: { label: "Form completion rate", value: "58%" }
        },
        {
          id: "reward-early-punish-late",
          label: "Blur error + live clear",
          steps: [
            { label: "Start form", count: 1000, pctOfStart: 100 },
            { label: "Finish email & password", count: 860, pctOfStart: 86, dropoffNote: "Calm entry; errors shown only on blur" },
            { label: "Pass validation", count: 810, pctOfStart: 81, dropoffNote: "Flagged fields clear live on fix" },
            { label: "Account created", count: 780, pctOfStart: 78, dropoffNote: "+30 pp vs submit-only" }
          ],
          headlineMetric: { label: "Form completion rate", value: "78%" }
        }
      ]
    }
  },
  {
    slug: "optimistic-feedback-latency-masking",
    term: "Optimistic UI",
    aka: ["latency masking", "optimistic UX feedback", "instantaneous feedback", "pending affordance", "graceful rollback UX"],
    domain: "ui-ux-design",
    short: "Acknowledge high-confidence user actions immediately in the UI and handle network failure with clear, local recovery.",
    definition: "Optimistic feedback masks network round-trip time by reflecting the user's intent on the very next frame — toggling a bookmark, posting a comment in a muted pending state, or sliding a card across columns — while confirmation completes quietly in the background. Good UX latency masking distinguishes between confident reversible gestures (which deserve instant state transitions) and high-stakes commitments like payments, permissions or sends (which require explicit server confirmation). Whenever a masked action fails, the interface must revert gracefully without wiping the user's work and offer a one-click retry right beside the affected item.",
    voiceLineage: {
      primaryVoice: "Emil Kowalski · Felt Responsiveness",
      voiceId: "kowalski-freiberg",
      traditionNote: "Frames perceived responsiveness as a deliberate interaction contract between immediate visual intent, subtle pending cues and honest failure recovery."
    },
    typicalValues: [
      "Target visual state acknowledgment: <= 16–50 ms (next animation frame) for toggles, drags and list edits.",
      "Mask only operations with >= 98% success probability and low reversal cost.",
      "Preserve user-authored text on failure so retries take 1 click instead of retyping."
    ],
    implementationNotes: [
      "Show subtle pending differentiation (for example 70% opacity on a newly sent chat bubble) when the user needs to know an item is still syncing.",
      "Never mask payments, external notifications or destructive purges; show explicit progress until the authoritative confirmation returns.",
      "On failure, revert the optimistic visual state smoothly, keep any drafted content intact, and place an inline Retry control directly on the item.",
      "Coordinate optimistic UX transitions with tactile micro-motion (120–180 ms) so small network waits feel absorbed by the gesture itself."
    ],
    antiPatterns: [
      "Locking a toggle switch behind a full-screen spinner for 600 ms on every tap.",
      "Showing a bold green 'Payment Complete' screen before the gateway actually authorizes the charge.",
      "Silently deleting a user's 3-paragraph comment when an optimistic post fails instead of preserving it with a Retry button.",
      "Displaying a vague 'Something went wrong' corner toast with no indication of which of three rapid clicks failed."
    ],
    triggerPhrases: [
      "should we show optimistic feedback for this action",
      "how to design rollback UX when optimistic save fails",
      "masking network latency in UI interactions",
      "which actions are safe for optimistic feedback",
      "comment disappears when optimistic post fails",
      "toggle feels laggy waiting on server"
    ],
    companionTerms: ["optimistic-ui-updates", "doherty-threshold-perceived-speed"],
    relatedTerms: ["undo-over-confirmation-dialogs", "skeleton-vs-spinner-latency-tiers", "micro-interaction-popover-origin"],
    promptRule: "Use instant optimistic feedback only for high-confidence reversible gestures, subtly signal syncing state when relevant, and preserve user input with local Retry on failure.",
    promptAvoid: "optimistic confirmation of irreversible payments, silent rollback that erases drafted input, or blocking spinners on routine toggles.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "Designing the UX lifecycle of a latency-masked chat message. Immediate muted echo keeps conversation fluid, while honest rollback preserves the draft if delivery fails.",
      nodes: [
        { id: "send", label: "press Send", layer: "Gesture" },
        { id: "echo", label: "muted local bubble (16ms)", layer: "UX Mask" },
        { id: "commit", label: "server commit", layer: "Network", defaultLatencyMs: 650 },
        { id: "confirm", label: "full-contrast delivered", layer: "UX State" },
        { id: "recover", label: "inline Retry (draft kept)", layer: "Recovery" }
      ],
      edges: [
        { from: "send", to: "echo" },
        { from: "echo", to: "commit" },
        { from: "commit", to: "confirm" },
        { from: "commit", to: "recover" }
      ],
      scenarios: [
        {
          id: "masked-success",
          label: "Optimistic echo + server confirm",
          nodeStates: { send: "healthy", echo: "healthy", commit: "healthy", confirm: "healthy", recover: "skipped" },
          summaryMetric: { label: "Felt send latency", value: "16 ms · calm delivery" },
          explanation: "The message appears instantly in subtle pending opacity and settles to full contrast when confirmed."
        },
        {
          id: "masked-failed-preserved",
          label: "Network failure + draft preserved",
          nodeStates: { send: "healthy", echo: "healthy", commit: "failed", confirm: "skipped", recover: "replaying" },
          summaryMetric: { label: "Draft loss", value: "0 chars lost · 1-click Retry" },
          explanation: "The failed bubble flags locally with an inline Retry action so the user never has to retype."
        },
        {
          id: "silent-vanish",
          label: "Bad UX: optimistic vanish on error",
          nodeStates: { send: "healthy", echo: "healthy", commit: "failed", confirm: "skipped", recover: "failed" },
          summaryMetric: { label: "Draft loss", value: "Entire message wiped" },
          explanation: "Reverting state blindly without preserving the message erases user effort and breaks trust."
        }
      ]
    }
  },
  {
    slug: "multi-step-wizard-vs-single-form",
    term: "Multi-step wizard vs. single form",
    aka: ["multi-step form", "wizard flow", "stepper UX", "chunked form", "one-thing-per-page"],
    domain: "ui-ux-design",
    short: "Keep short, familiar forms on one page; use a multi-step wizard when branching logic or > 6–8 fields overwhelm users.",
    definition: "Choosing between a single-page form and a multi-step wizard is a trade-off between overview speed and cognitive pacing. Short, predictable tasks (3–6 fields where users already know every answer, such as contact info or settings) finish faster on a single page with zero artificial Next clicks. Longer onboarding, checkout or branching intake flows (> 6–8 fields, conditional steps, or mixed mental contexts) convert far better when chunked into 3–5 logical steps with a visible progress indicator, backward navigation and automatic draft saving.",
    voiceLineage: {
      primaryVoice: "Luke Wroblewski · Flow Architecture",
      voiceId: "norman-wroblewski-design",
      traditionNote: "Follows empirical form-architecture guidance that aligns page boundaries with natural mental chunks and branching dependencies instead of arbitrary step counts."
    },
    typicalValues: [
      "<= 5–6 homogeneous fields: single-page form with clear section headings.",
      "7+ fields or conditional branching: 3–5 themed wizard steps with explicit step labels (not vague dots).",
      "Always allow clicking back to completed steps without wiping entered data."
    ],
    implementationNotes: [
      "Group wizard steps by coherent user concepts ('Account', 'Team', 'Billing') rather than chopping a long form every 3 fields arbitrarily.",
      "Start with low-friction, high-momentum fields before asking for sensitive information or file uploads (foot-in-the-door pacing).",
      "Show named progress steps ('Step 2 of 4 · Shipping') and include a final Review step whenever a wizard commits irreversible changes.",
      "Persist draft state across steps and browser back/forward navigation so users never lose progress reviewing an earlier answer."
    ],
    antiPatterns: [
      "Splitting a 4-field login or invite flow across 4 separate pages just to look sleek.",
      "Showing an 18-field single wall of inputs on mobile with mixed personal, tax and payment sections.",
      "Using unlabelled progress dots with no step count so users have no idea whether 2 or 12 screens remain.",
      "Clearing Step 2 inputs whenever the user hits Back to fix a typo on Step 1."
    ],
    triggerPhrases: [
      "should this be a multi-step wizard or single page form",
      "users drop off halfway through our long signup form",
      "wizard back button wipes entered data",
      "how many steps should an onboarding wizard have",
      "one thing per page form pattern",
      "form feels like an intimidating wall of inputs"
    ],
    companionTerms: ["inline-form-validation-timing", "progressive-disclosure-complexity"],
    relatedTerms: ["hicks-law-choice-overload", "cart-abandonment-checkout-funnel", "onboarding-friction-drop-off"],
    promptRule: "Use a single form for <= 6 straightforward fields and a 3–5 step named wizard with preserved Back state for longer or branching flows.",
    promptAvoid: "unnecessary multi-page splits on tiny forms, 18-field unchunked input walls, or wizards that wipe state on Back.",
    demoConfig: {
      archetype: "funnel-flow-sankey",
      caption: "Mobile business-account onboarding (14 required fields with conditional tax logic). Splitting into 4 named steps with early momentum lifts completion sharply over an 18-input single wall.",
      modes: [
        {
          id: "single-wall",
          label: "Single 14-field wall",
          steps: [
            { label: "Open onboarding", count: 1000, pctOfStart: 100 },
            { label: "Start typing", count: 640, pctOfStart: 64, dropoffNote: "36% bounce seeing full 14-field scroll wall" },
            { label: "Finish tax & docs", count: 410, pctOfStart: 41, dropoffNote: "Irrelevant conditional fields confuse sole proprietors" },
            { label: "Submit application", count: 340, pctOfStart: 34 }
          ],
          headlineMetric: { label: "Onboarding completion", value: "34%" }
        },
        {
          id: "four-step-wizard",
          label: "4-step branching wizard",
          steps: [
            { label: "Open onboarding", count: 1000, pctOfStart: 100 },
            { label: "Step 1: Basics (3 fields)", count: 880, pctOfStart: 88, dropoffNote: "Low-friction opening builds momentum" },
            { label: "Steps 2–3: Tailored tax", count: 720, pctOfStart: 72, dropoffNote: "Branching hides inapplicable corporate fields" },
            { label: "Step 4: Review & submit", count: 660, pctOfStart: 66, dropoffNote: "+32 pp completion lift" }
          ],
          headlineMetric: { label: "Onboarding completion", value: "66%" }
        }
      ]
    }
  },
  {
    slug: "destructive-action-friction-design",
    term: "Destructive actions",
    aka: ["destructive confirmation", "proportional friction", "type-to-confirm", "blast radius gating", "safe delete UX"],
    domain: "ui-ux-design",
    short: "Scale friction to destructive blast radius, name exact consequences, and never default-focus the danger button.",
    definition: "Good friction protects users when the cost of a slip is high, while bad friction slows routine work. Destructive action design calibrates safeguards strictly to reversibility and blast radius: reversible actions use instant Undo, scoped single-object deletes use a specific consequence dialog naming the item and impact, and irreversible high-blast-radius purges (deleting a workspace, database or production key) require deliberate cognitive engagement such as typing the resource name or waiting through a brief cooldown. Generic OK/Cancel prompts and red buttons pre-focused on Enter defeat the entire purpose of the safeguard.",
    voiceLineage: {
      primaryVoice: "Don Norman · Mistake Prevention",
      voiceId: "norman-wroblewski-design",
      traditionNote: "Applies forcing-function and error-tolerance theory so interface friction rises proportionally to irreversibility instead of blanketing every action equally."
    },
    typicalValues: [
      "Tier 1 (reversible): instant action + Undo toast + Trash recovery; zero modal.",
      "Tier 2 (scoped irreversible): modal stating exact object name + downstream count + specific verb button ('Delete 3 webhooks', not 'OK').",
      "Tier 3 (catastrophic): type exact resource identifier + non-default danger focus + optional recovery grace window."
    ],
    implementationNotes: [
      "Label destructive buttons with the exact verb and object ('Delete repository', 'Revoke API key') — never ambiguous 'Yes' or 'OK'.",
      "Set initial keyboard focus on Cancel (or the confirmation text input) so an accidental double-Enter never triggers permanent deletion.",
      "Quantify the blast radius explicitly inside the dialog ('Permanently deletes 42 dashboards and revokes 6 teammate tokens').",
      "Keep destructive triggers visually subordinate and spatially separated from primary Save or Create controls."
    ],
    antiPatterns: [
      "Using generic 'Are you sure? [Cancel] [OK]' dialogs that omit what will be deleted and what breaks downstream.",
      "Placing autofocus on the red Delete button so hitting Enter reflexively destroys data.",
      "Making users type a 24-character UUID just to archive a single personal draft (disproportionate friction).",
      "Styling both Cancel and Delete in identical neutral buttons or swapping their left/right order inconsistently across dialogs."
    ],
    triggerPhrases: [
      "how to design a safe delete confirmation flow",
      "user accidentally deleted a workspace by pressing enter",
      "type to confirm destructive action UX",
      "ok cancel dialog for delete is unclear",
      "proportional friction for dangerous actions",
      "how to prevent accidental irreversible deletion"
    ],
    companionTerms: ["undo-over-confirmation-dialogs", "focus-trap-inert-modal-dialog"],
    relatedTerms: ["affordances-signifiers-feedback", "dark-patterns-deceptive-ux", "human-in-the-loop-ux-handoff"],
    promptRule: "Match destructive friction to blast radius, quantify exact consequences in copy, use specific verb labels, and never autofocus the destructive submit button.",
    promptAvoid: "generic OK/Cancel delete prompts, auto-focused danger buttons, or type-to-confirm gates on reversible drafts.",
    demoConfig: {
      archetype: "schema-contract-validator",
      caption: "Validating a catastrophic 'Delete Production Project' dialog against the destructive-friction contract. Autofocusing the danger action or hiding blast radius creates irreversible slips.",
      baselineSchema: [
        { field: "specific_verb_cta", type: "button label", required: true, constraint: "'Delete project' (never 'OK' or 'Yes')" },
        { field: "consequence_summary", type: "impact list", required: true, constraint: "exact counts of data, keys and members affected" },
        { field: "safe_initial_focus", type: "keyboard focus", required: true, constraint: "focus Cancel or confirm input, never Delete" },
        { field: "deliberate_challenge", type: "type-to-confirm", required: true, constraint: "matches exact project slug for Tier 3" },
        { field: "visual_separation", type: "danger styling", required: true, constraint: "danger button clearly distinct from safe Cancel" }
      ],
      mutations: [
        {
          id: "generic-ok-autofocus",
          label: "Generic 'Are you sure? [OK]' with autofocus",
          diffSummary: "Use 'OK' label, omit downstream impact, and set autofocus on confirm button.",
          severity: "breaking",
          failingChecks: ["specific_verb_cta missing", "consequence_summary omitted", "safe_initial_focus violated (double-Enter deletes)", "deliberate_challenge missing"],
          downstreamImpact: "Users habituated to pressing Enter wipe production projects in under 300 ms."
        },
        {
          id: "modal-without-challenge",
          label: "Named impact modal without type-to-confirm",
          diffSummary: "List affected keys and focus Cancel, but allow 1-click irreversible purge.",
          severity: "warning",
          failingChecks: ["deliberate_challenge missing for Tier-3 irreversible workspace purge"],
          downstreamImpact: "Safe for single-item deletes, but still vulnerable to misread staging vs. production tabs."
        },
        {
          id: "tier3-hardened",
          label: "Full Tier-3 blast-radius contract",
          diffSummary: "State exact impact (12 tables, 4 API keys), focus slug input, enable 'Delete prod-api' only on match.",
          severity: "compatible",
          failingChecks: [],
          downstreamImpact: "Stops accidental staging/prod mix-ups while keeping intentional deletion clear and fast."
        }
      ]
    }
  },
  {
    slug: "information-architecture-card-sorting",
    term: "Information architecture & card sorting",
    aka: ["information architecture", "IA", "card sorting", "tree testing", "navigation taxonomy"],
    domain: "ui-ux-design",
    short: "Organize navigation around user tasks — validated with card sorting and tree testing — not your internal org chart.",
    definition: "Information architecture (IA) organizes content, menus and terminology so users can predict where something lives before they click. Because internal teams naturally mirror Conway's Law — naming top-level tabs after departments, backend services or release codenames — practitioners use open card sorting (users group items and invent labels) to discover mental categories and tree testing (users find tasks in a text-only hierarchy) to verify findability before drawing pixels. Strong IA favors shallow, mutually exclusive categories with plain task-oriented labels.",
    voiceLineage: {
      primaryVoice: "Alla Kholmatova · Information Architecture",
      voiceId: "norman-wroblewski-design",
      traditionNote: "Draws on systematic information-architecture and design-language practice where shared user vocabulary and tested hierarchies precede visual styling."
    },
    typicalValues: [
      "Open card sort sample: 15–30 representative users (with 30–60 cards) reveal stable clustering patterns.",
      "Tree test target: >= 80% task findability with high directness (minimal backtracking) before committing to visual nav.",
      "Aim for 2–3 hierarchy levels deep and 5–7 mutually exclusive top-level categories."
    ],
    implementationNotes: [
      "Run an open card sort when designing a new IA to uncover user groupings, then follow with a closed sort or tree test to validate your proposed menu labels.",
      "Audit top-level navigation for overlapping buckets (like 'Tools', 'Resources' and 'More') where users have to guess which drawer holds a feature.",
      "Replace internal jargon and branded feature names in primary navigation with plain-language nouns and verbs users already search for.",
      "Keep primary navigation shallow and stable; cross-link related workflows contextually instead of duplicating the same page in three menus."
    ],
    antiPatterns: [
      "Shipping Conway's Law navigation where each internal VP or microservice gets its own top-level tab.",
      "Creating a catch-all 'Settings' or 'Misc' dumping ground containing 40 unrelated items.",
      "Skipping tree testing and discovering post-launch that 60% of users look for 'Invoices' under 'Account' instead of 'Organization'.",
      "Using clever branded marketing names in primary menus that force users to click every tab to learn what it means."
    ],
    triggerPhrases: [
      "users can't find features in our navigation menu",
      "how do I organize top-level navigation categories",
      "card sorting vs tree testing for IA",
      "our navigation reflects our internal org chart",
      "settings menu has become a dumping ground",
      "overlapping menu categories confuse users"
    ],
    companionTerms: ["mental-models-vs-implementation-model", "breadcrumbs-wayfinding-scent"],
    relatedTerms: ["hicks-law-choice-overload", "search-filter-facet-ergonomics", "progressive-disclosure-complexity"],
    promptRule: "Validate navigation taxonomy with open card sorting and tree testing so top-level buckets are shallow, mutually exclusive and named in user task language.",
    promptAvoid: "org-chart navigation tabs, overlapping catch-all buckets, or branded jargon in primary menus.",
    demoConfig: {
      archetype: "tree-hierarchy-split",
      caption: "Comparing an internal org-chart navigation tree against a card-sorted, tree-tested IA. Task-aligned buckets eliminate backtracking and raise direct findability.",
      modes: [
        {
          id: "org-chart-ia",
          label: "Org-chart IA (52% tree-test pass)",
          rollup: "none",
          root: {
            label: "Top Nav (mirroring internal teams)",
            value: "52% direct findability",
            children: [
              {
                label: "Platform Core",
                value: "ambiguous bucket",
                badge: "jargon",
                children: [
                  { label: "API Keys & Webhooks", value: "buried" },
                  { label: "Audit Logs", value: "buried" }
                ]
              },
              {
                label: "Growth Suite",
                value: "marketing label",
                badge: "overlap",
                children: [
                  { label: "Team Invites", value: "users look in Team" },
                  { label: "Usage Exports", value: "users look in Reports" }
                ]
              },
              {
                label: "Admin & Misc",
                value: "catch-all (19 items)",
                badge: "dumping ground"
              }
            ]
          },
          reconciliationNote: "Tree-test participants backtracked across Platform Core and Admin & Misc because labels mirrored team ownership rather than user goals."
        },
        {
          id: "card-sorted-ia",
          label: "Card-sorted IA (91% tree-test pass)",
          rollup: "none",
          root: {
            label: "Top Nav (4 task-oriented pillars)",
            value: "91% direct findability",
            children: [
              {
                label: "Reports & Exports",
                value: "analytics tasks",
                badge: "clear",
                children: [
                  { label: "Dashboards", value: "1 click" },
                  { label: "Usage Exports", value: "1 click" }
                ]
              },
              {
                label: "Developers",
                value: "integration tasks",
                badge: "clear",
                children: [
                  { label: "API Keys & Webhooks", value: "1 click" },
                  { label: "Audit Logs", value: "1 click" }
                ]
              },
              {
                label: "Team & Access",
                value: "people tasks",
                badge: "clear",
                children: [
                  { label: "Members & Invites", value: "1 click" },
                  { label: "Roles & SSO", value: "1 click" }
                ]
              },
              {
                label: "Billing",
                value: "finance tasks",
                badge: "clear"
              }
            ]
          },
          reconciliationNote: "Mutually exclusive task nouns raised tree-test direct success from 52% to 91% before a single pixel of UI was styled."
        }
      ]
    }
  },
  {
    slug: "mental-models-vs-implementation-model",
    term: "Mental models vs. implementation model",
    aka: ["mental model", "conceptual model", "implementation model", "system image", "UX abstraction leak"],
    domain: "ui-ux-design",
    short: "Design the interface around how users think about their work, not the database tables or microservices underneath.",
    definition: "A mental model is the internal picture a user holds of how a product works, while the implementation model is how engineers actually built the database tables, joins and services behind it. Interfaces become confusing whenever raw implementation plumbing leaks directly onto the screen — forcing users to manually create join records, understand foreign-key constraints or navigate separate screens for what they view as one object. The designer's job is to craft a clear represented (conceptual) model that matches the user's mental model closely while staying honest about system behavior.",
    voiceLineage: {
      primaryVoice: "Don Norman · Conceptual Models",
      voiceId: "norman-wroblewski-design",
      traditionNote: "Draws on cognitive engineering's distinction between the designer's conceptual model, the user's mental model and the underlying implementation system."
    },
    typicalValues: [
      "Audit every form and screen for raw schema artifacts: foreign-key IDs, join tables, enum codes and manual cache-flush buttons.",
      "One user-facing concept (for example 'Share document') should require 1 workflow even if it touches 3 backend tables.",
      "Adopt conventions from tools users already know (Jakob's Law) before inventing novel conceptual metaphors."
    ],
    implementationNotes: [
      "Map user interviews to an object-action inventory ('Project', 'Invite', 'Approve') before inspecting database schemas so backend tables never dictate screen boundaries.",
      "Hide join-table mechanics behind inline creation flows (such as typing an email directly in a Share dialog instead of first creating a Contact entity elsewhere).",
      "Translate backend errors and states into domain concepts the user understands ('Invoice already paid' instead of '409 unique constraint violation on ledger_entries').",
      "When an underlying technical rule genuinely matters (such as Git branches or timezone boundaries), teach an honest simplified conceptual model rather than lying about how it works."
    ],
    antiPatterns: [
      "Building one CRUD screen per database table so users must hop across 4 tabs to finish one logical task.",
      "Exposing raw internal identifiers, null flags, or cron expressions to non-technical users.",
      "Forcing users to click 'Sync' or 'Clear local cache' because the UI exposes eventual-consistency plumbing directly.",
      "Inventing a cute metaphor that contradicts how the system actually behaves, causing surprise data loss."
    ],
    triggerPhrases: [
      "UI mirrors our database tables instead of user workflows",
      "mental model vs implementation model",
      "users have to jump across three screens to do one thing",
      "backend jargon leaking into the UI",
      "why do users misunderstand how our app works",
      "CRUD table admin panel feels unintuitive"
    ],
    companionTerms: ["affordances-signifiers-feedback", "information-architecture-card-sorting"],
    relatedTerms: ["progressive-disclosure-complexity", "breadcrumbs-wayfinding-scent", "usability-vs-value-risk"],
    promptRule: "Model screens around user-facing objects and tasks rather than backend table boundaries, hiding join mechanics while keeping the conceptual model honest.",
    promptAvoid: "one-screen-per-table CRUD leaks, raw schema/error jargon, or deceptive metaphors that hide real system limits.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "Mapping a 'Share report with a teammate' workflow. Exposing the raw 3-table implementation forces 3 screens; aligning to the user's mental model collapses it into one inline dialog.",
      leftTable: {
        name: "backend_entities",
        columns: ["table", "primary_purpose", "user_mental_step"],
        rows: [
          ["users", "directory identity", "type teammate email"],
          ["acl_grants", "resource permission join", "pick Can view / Can edit"],
          ["notification_jobs", "async email dispatch", "send invite note"]
        ]
      },
      modes: [
        {
          id: "impl-leak",
          label: "Implementation-model UI (3 screens)",
          sqlSnippet: "-- Exposes each backend table as its own admin screen\nSCREEN 1: Users -> Create User record -> copy user_id\nSCREEN 2: ACL Grants -> Paste user_id + resource_uuid + role_enum\nSCREEN 3: Notifications -> Trigger invite_email job",
          outputColumns: ["step", "ui_surface", "cognitive_cost", "status"],
          outputRows: [
            ["1", "Users admin table", "Copy UUID manually", "FRICTION"],
            ["2", "ACL Grants join form", "Map role_enum codes", "CONFUSING"],
            ["3", "Email queue trigger", "Easy to forget step", "DROP-OFF"]
          ],
          status: "error",
          metricReadout: { label: "Screens & manual IDs required", value: "3 screens · 2 raw IDs" },
          highlightRows: [0, 1, 2]
        },
        {
          id: "mental-aligned",
          label: "Mental-model UI (1 Share dialog)",
          sqlSnippet: "-- Orchestrates all 3 tables behind one conceptual action\nDIALOG: Share Report\n  Input: teammate email (autocomplete or invite)\n  Role: Can view | Can edit\n  CTA: Send invite (writes user + acl_grant + notification atomically)",
          outputColumns: ["step", "ui_surface", "cognitive_cost", "status"],
          outputRows: [
            ["1", "Inline Share dialog", "Type email + pick role", "NATURAL"],
            ["2", "Single 'Send invite' click", "System handles 3 tables", "ATOMIC"]
          ],
          status: "ok",
          metricReadout: { label: "Screens & manual IDs required", value: "1 dialog · 0 raw IDs" }
        }
      ]
    }
  },
  {
    slug: "breadcrumbs-wayfinding-scent",
    term: "Breadcrumbs, wayfinding & information scent",
    aka: ["breadcrumbs", "wayfinding", "information scent", "active nav state", "navigation orientation"],
    domain: "ui-ux-design",
    short: "Always answer where am I, how did I get here, and where can I go next using clear location cues and strong link scent.",
    definition: "Wayfinding gives users constant spatial orientation inside deep applications, answering three questions at a glance: where am I, what parent context am I inside, and what happens if I click this link. Location-based breadcrumbs mirror the site hierarchy (not a messy click history), active navigation highlights anchor the current section, and strong information scent — specific, predictable link labels instead of vague 'Learn more' or 'Click here' text — lets users judge whether a path holds their answer before paying the cost of a click.",
    voiceLineage: {
      primaryVoice: "Luke Wroblewski · Navigation & Wayfinding",
      voiceId: "norman-wroblewski-design",
      traditionNote: "Combines physical wayfinding principles with information-foraging theory so every navigation cue carries concrete scent and unmistakable location feedback."
    },
    typicalValues: [
      "Use breadcrumbs whenever hierarchy depth reaches >= 3 levels or users frequently land deep via search/shared links.",
      "Keep breadcrumb labels concise (< 25–30 chars per crumb) and mark the current page non-clickable with aria-current='page'.",
      "Every link or button label should make sense read completely out of context (zero bare 'Click here' / 'View more')."
    ],
    implementationNotes: [
      "Render location-based hierarchy breadcrumbs (Workspace / Project / Settings) rather than session history, which duplicates the browser Back button unpredictably.",
      "Highlight the active route unmistakably in primary and secondary navigation using shape/weight plus color (not color alone).",
      "Write high-scent link text that names the exact destination or action ('View Q3 billing invoices' instead of 'Click here').",
      "On narrow mobile viewports, collapse long breadcrumb trails into a single parent back-link ('Back to All Projects') to preserve horizontal space without losing orientation."
    ],
    antiPatterns: [
      "Deep 4-level pages reachable via direct URL with no breadcrumb or active sidebar highlight, leaving recipients disoriented.",
      "Wrapping a breadcrumb trail across 3 lines on mobile or making the current-page crumb a dead link that reloads the page.",
      "Filling cards and docs with identical 'Learn more' links that give zero scent to both sighted scanners and screen-reader users.",
      "Using breadcrumbs as a substitute for fixing a broken, overly nested 7-level site hierarchy."
    ],
    triggerPhrases: [
      "users get lost inside nested pages",
      "when should I use breadcrumbs",
      "what is information scent in UX",
      "links just say learn more or click here",
      "mobile breadcrumb design pattern",
      "users landing from shared links don't know where they are"
    ],
    companionTerms: ["information-architecture-card-sorting", "url-as-source-of-truth-state"],
    relatedTerms: ["mental-models-vs-implementation-model", "search-filter-facet-ergonomics", "aria-landmarks-keyboard-roving"],
    promptRule: "Provide location breadcrumbs on >= 3-level views, clear active navigation states, and descriptive high-scent link labels that remain meaningful out of context.",
    promptAvoid: "history-based breadcrumbs, missing active nav highlights, wrapped mobile crumb trails, and generic 'Learn more' link labels.",
    demoConfig: {
      archetype: "tree-hierarchy-split",
      caption: "Evaluating wayfinding when a user lands directly on a nested settings page via a shared URL. Location breadcrumbs and descriptive link scent restore orientation immediately.",
      modes: [
        {
          id: "low-scent-orphan",
          label: "Weak wayfinding & low scent",
          rollup: "none",
          root: {
            label: "Shared URL landing: /org/42/w/9/keys",
            value: "0 location cues",
            children: [
              { label: "Top bar: no active highlight", value: "User cannot tell which section owns this page", badge: "disoriented" },
              { label: "Page header: 'Keys'", value: "Org keys or workspace keys? Unclear", badge: "ambiguous" },
              { label: "CTA: 'Learn more' / 'Go back'", value: "Zero destination scent before clicking", badge: "low scent" }
            ]
          },
          reconciliationNote: "Direct-link visitors lack parent context and hesitate to edit keys because they cannot verify whether changes affect staging or production."
        },
        {
          id: "strong-wayfinding",
          label: "Location breadcrumbs + high scent",
          rollup: "none",
          root: {
            label: "Acme Prod / Payments Service / API Keys",
            value: "3-level location trail",
            children: [
              { label: "Active nav: Developers (accent bar + bold)", value: "Immediate section anchor", badge: "oriented" },
              { label: "Breadcrumb parent links (clickable)", value: "1-click jump to Payments Service or Acme Prod", badge: "wayfinding" },
              { label: "Mobile collapse: 'Back to Payments Service'", value: "Single-line parent back-link on small screens", badge: "responsive" },
              { label: "High-scent link: 'Rotate webhook signing secret'", value: "Exact action known before clicking", badge: "high scent" }
            ]
          },
          reconciliationNote: "Both returning users and direct-URL visitors immediately verify environment scope (Acme Prod) and navigate up or forward with confidence."
        }
      ]
    }
  },
  {
    slug: "search-filter-facet-ergonomics",
    term: "Faceted search",
    aka: ["filter UX", "applied filter chips", "zero-results prevention", "search ergonomics"],
    domain: "ui-ux-design",
    short: "Show live facet counts, surface active filter chips with one-click clear, and prevent dead-end zero-result states.",
    definition: "Search and filtering succeed when users can iteratively narrow large collections without losing track of what constraints are active or stumbling into empty dead ends. Good faceted UX shows live item counts beside each option before the user clicks, renders every active filter as a removable chip right above the results with a single 'Clear all' escape hatch, and preserves query and filter state in the URL so results can be refreshed, bookmarked or shared. Choosing between instant auto-apply filtering (fast desktop lists) and batch Apply drawers (mobile or expensive queries) prevents frustrating page reloads mid-selection.",
    voiceLineage: {
      primaryVoice: "Luke Wroblewski · Search & Filtering",
      voiceId: "norman-wroblewski-design",
      traditionNote: "Draws on e-commerce and data-table search craft that eliminates dead-end filter combinations through visible state, facet counts and effortless reset paths."
    },
    typicalValues: [
      "Display live result counts next to facet checkboxes and disable or clearly dim 0-count options.",
      "Always show active filter chips directly above the result count with individual × removal and one-click 'Clear all'.",
      "Desktop: instant apply when latency < 300 ms; mobile filter sheet: explicit 'Show 42 results' batch Apply button."
    ],
    implementationNotes: [
      "Reflect search terms, active facets and sort order in URL query parameters so browser Back returns users to their exact filtered view.",
      "Support forgiving search behavior: typo tolerance, synonym matching, recent searches and clear result counts ('Showing 18 of 420 items').",
      "On zero results, show which filters caused the empty set and offer one-click suggestions to relax a filter instead of a blank screen.",
      "Keep the search box visible and preserve the user's typed query inside the input so they can refine it rather than retyping from scratch."
    ],
    antiPatterns: [
      "Letting users select 4 filter checkboxes that yield 0 results when facet counts could have prevented the dead end.",
      "Hiding active filters inside a collapsed drawer with no visible badge or removable chips above the results.",
      "Clearing the search input box after pressing Enter so users cannot see or edit their query.",
      "Resetting all filters and scroll position when the user clicks into one item and presses browser Back."
    ],
    triggerPhrases: [
      "users hit zero results when combining filters",
      "people forget they have filters applied",
      "instant filter vs apply button UX",
      "faceted search best practices",
      "browser back button wipes search filters",
      "filter bar gets cluttered with too many options"
    ],
    companionTerms: ["url-as-source-of-truth-state", "empty-loading-error-partial-states"],
    relatedTerms: ["hicks-law-choice-overload", "breadcrumbs-wayfinding-scent", "debouncing-throttling-input-scheduling", "request-race-abort-controller"],
    promptRule: "Show live facet counts, display removable active filter chips with Clear all above results, sync state to the URL, and offer guided recovery on zero hits.",
    promptAvoid: "blind 0-result filter traps, hidden active filters with no chips, clearing the search query on submit, or losing filter state on Back.",
    demoConfig: {
      archetype: "funnel-flow-sankey",
      caption: "Catalog search-to-item-selection funnel. Adding live facet counts, removable filter chips, and URL-preserved state prevents zero-result dead ends and doubles successful finds.",
      modes: [
        {
          id: "blind-filters",
          label: "Blind filters + hidden state",
          steps: [
            { label: "Enter search / catalog", count: 1000, pctOfStart: 100 },
            { label: "Apply 2+ filters", count: 740, pctOfStart: 74 },
            { label: "Non-zero relevant list", count: 430, pctOfStart: 43, dropoffNote: "31% hit 0-result dead ends without facet counts" },
            { label: "Select target item", count: 320, pctOfStart: 32, dropoffNote: "Back button wipes filters, causing bounce" }
          ],
          headlineMetric: { label: "Search-to-selection rate", value: "32%" }
        },
        {
          id: "ergonomic-facets",
          label: "Facet counts + chips + URL state",
          steps: [
            { label: "Enter search / catalog", count: 1000, pctOfStart: 100 },
            { label: "Apply 2+ filters", count: 820, pctOfStart: 82, dropoffNote: "Counts guide valid combinations upfront" },
            { label: "Non-zero relevant list", count: 750, pctOfStart: 75, dropoffNote: "One-click chip removal rescues narrow queries" },
            { label: "Select target item", count: 640, pctOfStart: 64, dropoffNote: "URL state preserves list across Back clicks" }
          ],
          headlineMetric: { label: "Search-to-selection rate", value: "64%" }
        }
      ]
    }
  },
  {
    slug: "responsive-breakpoints-content-first",
    term: "Content-first responsive breakpoints",
    aka: ["content-first breakpoints", "intrinsic responsive design", "fluid layout breakpoints", "device-agnostic breakpoints", "responsive reflow"],
    domain: "ui-ux-design",
    short: "Set responsive breakpoints where content and line measure actually break, not at arbitrary phone or tablet widths.",
    definition: "Device-named breakpoints (targeting specific phone or tablet pixel widths) shatter as soon as new screen sizes, split-screen windows or sidebars appear. Content-first responsive design starts with the narrowest single-column layout, widens the viewport continuously, and introduces a breakpoint only where the content itself degrades — lines stretching past 75 characters, cards turning awkwardly narrow, or navigation links colliding. Pairing a small set of major layout breakpoints with intrinsic CSS primitives (auto-fit grids, container queries and fluid clamp sizing) handles every viewport width smoothly without fragile device chasing.",
    voiceLineage: {
      primaryVoice: "Erik Kennedy · Responsive Layout",
      voiceId: "norman-wroblewski-design",
      traditionNote: "Advances the responsive craft shift away from rigid device-model templates toward intrinsic, content-driven layout adaptation."
    },
    typicalValues: [
      "Test continuously from 320 px to 1440+ px — especially awkward in-between widths like 700 px and 1024 px.",
      "Card minimum width before wrapping: ~260–320 px so titles and actions never crush into 1-word columns.",
      "Limit global page breakpoints to 3–4 tiers and use container queries for components placed inside sidebars or modals."
    ],
    implementationNotes: [
      "Resize the browser slowly from 320 px upward and add a breakpoint only when typography measure, card proportions or navigation genuinely break.",
      "Use intrinsic grids (`grid-template-columns: repeat(auto-fit, minmax(min(100%, 280px), 1fr))`) so columns can shrink below 280px in narrow parents.",
      "Rethink dense desktop tables for mobile intentionally — transform into stacked summary cards, prioritized columns, or horizontal scroll with a sticky first column rather than squishing 8 columns.",
      "Never hide essential actions or data solely because the viewport is narrow; reflow hierarchy instead of stripping capability."
    ],
    antiPatterns: [
      "Designing only at 375 px and 1440 px while ignoring 768–1100 px laptop and split-screen widths where layouts collide.",
      "Hardcoding breakpoints named after specific phone models instead of layout thresholds.",
      "Squishing a 7-column data table into 360 px so every cell wraps one letter per line.",
      "Hiding key account or export controls on mobile with `display: none` instead of moving them into an overflow menu."
    ],
    triggerPhrases: [
      "layout looks broken on tablet or split screen widths",
      "how to choose responsive breakpoints",
      "cards get way too skinny before stacking",
      "desktop table breaks on mobile",
      "device-based vs content-first breakpoints",
      "navbar links wrap awkwardly at 1024px"
    ],
    companionTerms: ["css-container-queries-subgrid", "mobile-thumb-zone-ergonomics"],
    relatedTerms: ["typographic-scale-measure-leading", "whitespace-spacing-scale", "intrinsic-sizing-min-max-clamp"],
    promptRule: "Trigger responsive breakpoints where line measure, card widths or navigation actually degrade, and test awkward intermediate widths from 320 px to 1440 px.",
    promptAvoid: "testing only 375 px and 1440 px, chasing device-model pixel widths, or hiding core actions on smaller screens.",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "Inspecting four viewport widths under rigid device-named templates vs. content-first intrinsic layout rules. The hidden failures cluster at awkward 780 px and 1080 px split-screen widths.",
      rowLabels: ["360 px phone", "780 px split/tablet", "1080 px laptop", "1440 px desktop"],
      colLabels: ["Card grid", "Prose measure", "Top navigation"],
      colorScale: "status",
      modes: [
        {
          id: "device-rigid",
          label: "Rigid 375 / 1440 templates",
          cells: [
            [
              { value: 1, display: "1 col (328px)", detail: "Designed directly for phone." },
              { value: 46, display: "46 ch", detail: "Readable." },
              { value: 1, display: "Drawer", detail: "Fits cleanly." }
            ],
            [
              { value: 4, display: "4 cols (165px)", detail: "Desktop 4-col rule kicks in at 768px, crushing card text.", state: "warn" },
              { value: 92, display: "92 ch", detail: "Unbounded paragraph stretches too wide.", state: "warn" },
              { value: 2, display: "2-line wrap", detail: "7 nav links collide with Search and wrap awkwardly.", state: "warn" }
            ],
            [
              { value: 4, display: "4 cols (230px)", detail: "Action buttons inside cards clip horizontally.", state: "warn" },
              { value: 105, display: "105 ch", detail: "No max-width container cap.", state: "warn" },
              { value: 1, display: "Cramped", detail: "Zero breathing room between links.", state: "warn" }
            ],
            [
              { value: 4, display: "4 cols (320px)", detail: "Designed directly for 1440px mockup." },
              { value: 68, display: "68 ch", detail: "Looks fine only at exact mockup width." },
              { value: 1, display: "Single row", detail: "Clean at 1440px." }
            ]
          ],
          summaryReadout: { label: "Viewports passing layout check", value: "2 of 4" }
        },
        {
          id: "content-first",
          label: "Content-first intrinsic layout",
          cells: [
            [
              { value: 1, display: "1 col (328px)", detail: "Auto-fit uses one column with a 280px minimum here." },
              { value: 48, display: "48 ch", detail: "Comfortable mobile measure." },
              { value: 1, display: "Bottom bar + drawer", detail: "Thumb-friendly." }
            ],
            [
              { value: 2, display: "2 cols (350px)", detail: "Auto-fit wraps to 2 spacious columns automatically." },
              { value: 64, display: "64 ch max", detail: "Capped at 65ch regardless of container." },
              { value: 1, display: "Compact bar + More", detail: "Overflow triggers at nav collision width, never wraps." }
            ],
            [
              { value: 3, display: "3 cols (320px)", detail: "Natural 3-column rhythm keeps every card generous." },
              { value: 65, display: "65 ch max", detail: "Consistent reading comfort." },
              { value: 1, display: "Single row", detail: "Balanced spacing." }
            ],
            [
              { value: 4, display: "4 cols (315px)", detail: "Expands to 4 columns only when space allows." },
              { value: 65, display: "65 ch max", detail: "Consistent reading comfort." },
              { value: 1, display: "Single row", detail: "Clean and stable." }
            ]
          ],
          summaryReadout: { label: "Viewports passing layout check", value: "4 of 4" }
        }
      ]
    }
  },
  {
    slug: "mobile-thumb-zone-ergonomics",
    term: "Thumb zone",
    aka: ["one-handed mobile UX", "bottom sheet navigation", "bottom tab bar", "mobile reachability"],
    domain: "ui-ux-design",
    short: "Put frequent mobile navigation and primary actions in the bottom thumb arc; keep destructive controls out of easy reach.",
    definition: "Observational studies of mobile grip show that most smartphone interactions happen one-handed with the thumb sweeping naturally across the bottom-center and lower edge of the screen, while the top corners require an awkward grip shift or second hand. Mobile thumb-zone ergonomics puts primary tab navigation, key floating or sticky actions, and dismissible action sheets in the comfortable bottom zone, while reserving the harder-to-reach top bar for read-only context, page titles and infrequent destructive or administrative actions. Designing for the bottom arc also pairs naturally with mobile browser chrome and safe-area insets.",
    voiceLineage: {
      primaryVoice: "Luke Wroblewski · Mobile Ergonomics",
      voiceId: "norman-wroblewski-design",
      traditionNote: "Draws on foundational mobile-first ergonomics research mapping natural one-handed thumb arcs to navigation bars, bottom sheets and primary actions."
    },
    typicalValues: [
      "Bottom tab bar: 3–5 primary destinations with 48+ px height and clear icon + text labels.",
      "Always respect safe-area insets (`env(safe-area-inset-bottom)`) above the OS home indicator bar.",
      "Bottom sheets outperform centered modals on phones because actions and drag-to-dismiss sit directly under the thumb."
    ],
    implementationNotes: [
      "Use a persistent bottom tab bar (3–5 destinations) instead of a top-left hamburger menu for core mobile navigation.",
      "Present mobile filters, menus and confirmations in bottom sheets with primary actions anchored near the bottom edge rather than tiny top-right buttons.",
      "Support both right-handed and left-handed grips by keeping primary actions centered or full-width along the lower zone rather than pinned exclusively to one corner.",
      "Account for on-screen keyboard elevation and browser bottom toolbars so sticky CTAs never collide with or disappear behind OS controls."
    ],
    antiPatterns: [
      "Porting a desktop top-left hamburger menu and top-right 'Save' button straight onto a 6.7-inch phone screen.",
      "Packing 7 icon-only items into a bottom tab bar with no labels, shrinking hit areas and hiding meaning.",
      "Placing a destructive 'Delete account' button inside the easy bottom thumb arc right where 'Continue' sits on prior screens.",
      "Ignoring `safe-area-inset-bottom`, causing bottom buttons to overlap the iOS/Android gesture home bar."
    ],
    triggerPhrases: [
      "mobile buttons are hard to reach one-handed",
      "bottom tab bar vs hamburger menu",
      "thumb zone ergonomics for mobile UI",
      "should mobile modals be bottom sheets",
      "bottom CTA overlaps iOS home indicator",
      "where to put primary actions on large phones"
    ],
    companionTerms: ["fitts-law-target-ergonomics", "pointer-events-touch-hit-targets"],
    relatedTerms: ["responsive-breakpoints-content-first", "breadcrumbs-wayfinding-scent", "micro-interaction-popover-origin"],
    promptRule: "Anchor frequent mobile navigation (3–5 labeled bottom tabs), action sheets and primary CTAs in the lower thumb zone with safe-area padding.",
    promptAvoid: "top-left hamburger menus for core navigation, top-corner primary Save buttons on phones, or ignoring bottom safe-area insets.",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "Mapping a 6.7-inch smartphone screen into 3×3 one-handed reachability zones. Compare a desktop-ported layout against a thumb-ergonomic mobile layout.",
      rowLabels: ["Top third (hard)", "Middle third (stretch)", "Bottom third (natural)"],
      colLabels: ["Left edge", "Center", "Right edge"],
      colorScale: "status",
      modes: [
        {
          id: "desktop-port",
          label: "Desktop port (top-heavy)",
          cells: [
            [
              { value: 0, display: "Hamburger nav", detail: "Most frequent control trapped in the hardest top-left corner.", state: "warn" },
              { value: 1, display: "Search bar", detail: "Requires two hands or grip shift on tall phones.", state: "warn" },
              { value: 0, display: "Save / New", detail: "Primary CTA sits in hard top-right corner.", state: "warn" }
            ],
            [
              { value: 1, display: "Content list", detail: "Scrollable body." },
              { value: 1, display: "Content list", detail: "Natural reading zone." },
              { value: 1, display: "Content list", detail: "Scrollable body." }
            ],
            [
              { value: 0, display: "Empty", detail: "Easiest ergonomic real estate left unused." },
              { value: 0, display: "Delete button", detail: "Destructive action sits directly under resting thumb.", state: "warn" },
              { value: 0, display: "Empty", detail: "Unused prime reach area." }
            ]
          ],
          summaryReadout: { label: "Primary actions in natural thumb zone", value: "0 of 3" }
        },
        {
          id: "thumb-ergonomic",
          label: "Thumb-zone mobile layout",
          cells: [
            [
              { value: 1, display: "Back / context", detail: "Infrequent title & parent back link." },
              { value: 1, display: "Page title", detail: "Read-only orientation header." },
              { value: 1, display: "Overflow / Delete", detail: "Rare destructive actions safely out of accidental thumb reach." }
            ],
            [
              { value: 1, display: "Content & cards", detail: "Clean reading & swipe surface." },
              { value: 1, display: "Content & cards", detail: "Comfortable scroll area." },
              { value: 1, display: "Content & cards", detail: "Clean reading & swipe surface." }
            ],
            [
              { value: 2, display: "Tab 1–2 (Home/Search)", detail: "Labeled 48px tabs in effortless lower arc." },
              { value: 2, display: "Primary CTA / Sheet", detail: "Full-width or centered action reachable by left or right thumb." },
              { value: 2, display: "Tab 3–4 (Inbox/You)", detail: "Respects safe-area-inset-bottom above OS bar." }
            ]
          ],
          summaryReadout: { label: "Primary actions in natural thumb zone", value: "3 of 3" }
        }
      ]
    }
  },
  {
    slug: "component-api-composition-slots",
    term: "Component composition",
    aka: ["slot-based composition", "compound components", "boolean prop explosion", "component API design", "composable UI primitives"],
    domain: "ui-ux-design",
    short: "Compose flexible UI components from small sub-parts and slots instead of piling dozens of boolean flags onto one monolith.",
    definition: "Design-system components age cleanly or collapse into unmaintainable monoliths depending on whether their API uses slots and composition or boolean flags. A monolithic `Card` or `Modal` that adds `showHeader`, `hasBackIcon`, `headerRightBadge`, `footerVariant` and `hideDivider` grows exponentially in edge cases and still cannot handle the next team's layout without another prop. Exposing composable slots or compound parts (`Card`, `CardHeader`, `CardBody`, `CardFooter`) keeps every piece predictable, mirrors Figma slot components cleanly, and lets product teams assemble variations without forking the design system.",
    voiceLineage: {
      primaryVoice: "Alla Kholmatova · Design System Craft",
      voiceId: "norman-wroblewski-design",
      traditionNote: "Follows modular design-system craft where small, purposeful building blocks compose cleanly across Figma and code instead of rigid all-in-one templates."
    },
    typicalValues: [
      "Warning sign: > 5–6 boolean layout props (`showX`, `hasY`, `isZ`) on a single component signals missing composition.",
      "Keep strict guardrails on visual variants (size, tone) while using slots for open-ended content structure.",
      "Aim for 1:1 structural parity between Figma slot/nested-instance properties and code subcomponents."
    ],
    implementationNotes: [
      "Split multi-region containers (Card, Dialog, Dropdown, EmptyState) into composable subcomponents (`DialogHeader`, `DialogBody`, `DialogFooter`) instead of passing deeply nested config objects.",
      "Replace mutually exclusive booleans (`isPrimary`, `isDanger`, `isGhost`) with a single explicit union prop (`variant='primary' | 'danger' | 'ghost'`).",
      "Preserve accessibility contracts inside the primitive wrapper (for example wiring `DialogTitle` to `aria-labelledby` automatically via context) so consumers get safety for free.",
      "Provide 1–2 common pre-assembled recipes alongside the composable primitives so routine cases stay terse."
    ],
    antiPatterns: [
      "Boolean prop explosion: `<Modal hasIcon showClose hideFooter isCompact primaryButtonLeft footerNote='...' />` with impossible flag combinations.",
      "Using two booleans (`isPrimary` and `isDanger`) that can both be set to `true` at once.",
      "Making slots so unconstrained that teams drop arbitrary heights and fonts into headers, breaking visual consistency.",
      "Having completely different mental structures in Figma ('Card / Variant 14') and code (`<Card mode='legacy' />`)."
    ],
    triggerPhrases: [
      "our component has 20 boolean props",
      "prop explosion in design system components",
      "slots vs props for UI components",
      "teams keep forking our card or modal component",
      "compound component pattern for design systems",
      "how to keep flexible components consistent"
    ],
    companionTerms: ["design-tokens-semantic-theming", "progressive-disclosure-complexity"],
    relatedTerms: ["css-container-queries-subgrid", "empty-loading-error-partial-states", "design-critique-heuristic-evaluation", "web-components", "design-system"],
    promptRule: "Use explicit variant unions for visual modes and composable slots/compound subcomponents for multi-region layouts instead of accumulating boolean flags.",
    promptAvoid: "boolean prop explosion (`showX`, `hasY`), conflicting mutually exclusive booleans, or rigid monoliths that force teams to fork.",
    demoConfig: {
      archetype: "schema-contract-validator",
      caption: "Auditing a Modal component API contract. Boolean prop sprawl creates conflicting states and forces forks, whereas variant unions + slots scale cleanly.",
      baselineSchema: [
        { field: "variant_union", type: "enum", required: true, constraint: "size: 'sm' | 'md' | 'lg' (no conflicting booleans)" },
        { field: "header_slot", type: "ModalHeader", required: true, constraint: "auto-wires aria-labelledby" },
        { field: "body_slot", type: "ModalBody", required: true, constraint: "handles overflow scroll + padding token" },
        { field: "footer_slot", type: "ModalFooter", required: false, constraint: "standard right-aligned action spacing" },
        { field: "boolean_prop_cap", type: "count <= 3", required: true, constraint: "only true binary behaviors (open, dismissible)" }
      ],
      mutations: [
        {
          id: "boolean-monolith",
          label: "Add 9 boolean layout flags",
          diffSummary: "Add showHeader, hasSubheader, hideDivider, isCompact, isWide, leftAlignFooter, showBackArrow, primaryDanger, customFooter.",
          severity: "breaking",
          failingChecks: ["boolean_prop_cap exceeded (11 booleans)", "variant_union broken (isCompact + isWide can both be true)", "header_slot replaced by rigid strings"],
          downstreamImpact: "2,048 flag combinations, broken edge states, and 4 product teams fork custom modals."
        },
        {
          id: "unwired-raw-div",
          label: "Raw open children div with no subcomponents",
          diffSummary: "Accept arbitrary children without ModalHeader/ModalBody primitives.",
          severity: "warning",
          failingChecks: ["header_slot loses automatic aria-labelledby binding", "inconsistent padding across product screens"],
          downstreamImpact: "Flexibility gained at the cost of accessibility regressions and drifting spacing."
        },
        {
          id: "compound-slots",
          label: "Compound slots + strict size union",
          diffSummary: "Expose size='sm'|'md'|'lg' plus ModalHeader, ModalBody and ModalFooter with built-in spacing and ARIA wiring.",
          severity: "compatible",
          failingChecks: [],
          downstreamImpact: "Zero impossible states, automatic a11y compliance and 0 team forks."
        }
      ]
    }
  },
  {
    slug: "wcag-contrast-non-color-cues",
    term: "WCAG contrast & non-color cues",
    aka: ["WCAG contrast", "color accessibility", "use of color 1.4.1", "non-text contrast 1.4.11", "color-blind safe UI"],
    domain: "ui-ux-design",
    short: "Hit WCAG contrast floors for text (4.5:1) and UI controls (3:1), and never communicate status or errors by color alone.",
    definition: "Accessible visual design rests on two non-negotiable pillars: sufficient luminance contrast so low-vision users and sunlit screens can read every element, and redundant non-color cues so color-blind users never miss meaning. WCAG 2.1 AA requires at least 4.5:1 contrast for normal text, 3:1 for large text (18 pt / 24 px or 14 pt bold / ~18.67 px bold), and 3:1 for interactive UI boundaries, icons, focus rings and chart data marks (SC 1.4.11). Equally critical is SC 1.4.1 (Use of Color): errors, required fields, active tabs, links inside prose and chart series must pair color with an icon, text label, underline, pattern or shape.",
    voiceLineage: {
      primaryVoice: "Sara Soueidan · Inclusive Accessibility",
      voiceId: "norman-wroblewski-design",
      traditionNote: "Grounds UI craft in inclusive web standards where contrast thresholds, visible focus and redundant non-color signifiers are built into visual design from the start."
    },
    typicalValues: [
      "Normal body text (< 24 px): >= 4.5:1 (AA) / 7:1 (AAA); large text: >= 3:1.",
      "Non-text UI controls (input borders, toggle tracks, icons, focus indicators, chart bars): >= 3:1 against adjacent surface.",
      "Inline text links: either underlined by default, or >= 3:1 contrast against surrounding body text PLUS underline on hover/focus."
    ],
    implementationNotes: [
      "Check both text contrast (4.5:1) and non-text input/border/icon contrast (3:1) — ghost inputs with light gray `#E5E7EB` borders on white fail 3:1 badly.",
      "Pair every red/green status dot, badge or form error with an explicit icon (check, warning triangle, cross) and clear text label.",
      "Keep underlines on inline links inside body prose, and give active tabs a solid underline or weight shift rather than a subtle hue swap.",
      "Preview every dashboard and chart in grayscale and red-green deuteranopia simulation before sign-off."
    ],
    antiPatterns: [
      "Signaling an invalid form field solely by turning its 1 px border red with no error icon or helper text.",
      "Using faint `#A1A1AA` placeholder text as the only field label (2.5:1 contrast that disappears once typed).",
      "Relying exclusively on red vs. green dots in a status table or multi-line chart with no icons, labels or stroke patterns.",
      "Designing ultra-subtle 1.4:1 gray input borders and checkbox outlines that vanish on budget monitors and for low-vision users."
    ],
    triggerPhrases: [
      "red border only for form errors fails accessibility",
      "what is the WCAG contrast ratio for buttons and borders",
      "color blind users can't tell red and green status dots apart",
      "light gray placeholder and input border are hard to see",
      "wcag 1.4.1 use of color and 1.4.11 non-text contrast",
      "inline links without underline"
    ],
    companionTerms: ["oklch-perceptual-color-contrast", "reduced-motion-accessible-focus"],
    relatedTerms: ["high-contrast-forced-colors-mode", "screen-reader-accessible-names", "inline-form-validation-timing"],
    promptRule: "Meet >= 4.5:1 contrast for body text and >= 3:1 for non-text UI boundaries/focus rings, and always pair color status with an icon, text, underline or shape.",
    promptAvoid: "color-only error borders or red/green status dots, faint 1.5:1 input borders, and placeholder-only labels.",
    demoConfig: {
      archetype: "eval-rubric-grader",
      caption: "Auditing a form and status table against WCAG AA contrast (4.5:1 text, 3:1 UI bounds) and non-color cue rules. Color-only error states fail even when hues look crisp to trichromatic eyes.",
      cases: [
        {
          id: "color-only-form",
          prompt: "Audit a checkout form with #9CA3AF input borders on #FFFFFF, a red-only invalid border, and red/green status dots.",
          outputExcerpt: "Input border: #D1D5DB on #FFFFFF (1.49:1)\nError state: border-color: #DC2626 (no icon, no helper text)\nStatus column: ● (green) / ● (red) with no label",
          rubricChecks: [
            { criterion: "Body & helper text >= 4.5:1 contrast", humanPass: true, judgePass: true },
            { criterion: "Input border & control boundaries >= 3:1 (SC 1.4.11)", humanPass: false, judgePass: false, failureMode: "#D1D5DB on white is 1.49:1 (needs >= 3:1)" },
            { criterion: "Form errors do not rely on color alone (SC 1.4.1)", humanPass: false, judgePass: false, failureMode: "Red border has no icon or inline message" },
            { criterion: "Status badges pair color with icon or text", humanPass: false, judgePass: false, failureMode: "Bare red/green dots indistinguishable in deuteranopia" }
          ]
        },
        {
          id: "inclusive-form",
          prompt: "Audit the revised checkout form with #71717A borders, error icon + message, and labeled status pills.",
          outputExcerpt: "Input border: #71717A on #FFFFFF (4.8:1)\nError state: #B91C1C border + [!] icon + 'Enter 5-digit ZIP'\nStatus column: [✓ Active] / [✕ Paused] pill badges",
          rubricChecks: [
            { criterion: "Body & helper text >= 4.5:1 contrast", humanPass: true, judgePass: true },
            { criterion: "Input border & control boundaries >= 3:1 (SC 1.4.11)", humanPass: true, judgePass: true },
            { criterion: "Form errors do not rely on color alone (SC 1.4.1)", humanPass: true, judgePass: true },
            { criterion: "Status badges pair color with icon or text", humanPass: true, judgePass: true }
          ]
        }
      ],
      strictModeToggleLabel: "Enforce per-criterion WCAG AA checks"
    }
  },
  {
    slug: "dark-patterns-deceptive-ux",
    term: "Dark patterns & deceptive UX",
    aka: ["dark patterns", "deceptive design patterns", "roach motel", "confirmshaming", "asymmetric friction"],
    domain: "ui-ux-design",
    short: "Reject interfaces that trick or trap users via hidden fees, confirmshaming, pre-checked add-ons or asymmetric cancel flows.",
    definition: "Deceptive design patterns (dark patterns) exploit visual hierarchy, default bias and cognitive fatigue to steer users into choices they would not knowingly make: roach motels (one-click signup, phone-call cancellation), confirmshaming ('No thanks, I hate saving money'), sneak-into-basket pre-checked add-ons, trick double-negative checkboxes, and asymmetric consent dialogs where 'Accept All' is a bold primary button while 'Reject All' is buried three clicks deep. Beyond legal risk under Section 5 of the FTC Act and ROSCA in the US, or GDPR consent rules and Digital Services Act Article 25 in the EU, deceptive UX trades short-term conversion spikes for chargebacks, churn and permanent brand distrust.",
    voiceLineage: {
      primaryVoice: "Don Norman · Design Ethics",
      voiceId: "norman-wroblewski-design",
      traditionNote: "Extends human-centered design into ethical accountability, insisting that usability craft serves user intent rather than coercing short-term metrics."
    },
    typicalValues: [
      "Design guideline: give cancellation and cookie rejection roughly the same click depth and visual prominence as opting in.",
      "Zero pre-checked optional add-ons, marketing opt-ins or auto-renew surprises.",
      "Plain-language decline labels ('No thanks', 'Keep free plan') with zero guilt-tripping copy."
    ],
    implementationNotes: [
      "Audit signup, checkout, cookie consent and cancellation flows for symmetry: equal visual prominence and click depth for Accept vs. Reject and Subscribe vs. Cancel.",
      "Make all optional add-ons, tips, insurance and marketing checkboxes explicitly opt-in (unchecked by default) and show total out-the-door cost upfront.",
      "Replace double-negative opt-out copy ('Uncheck this box if you do not wish to stop receiving emails') with direct affirmative language.",
      "Offer honest pause or downgrade alternatives during cancellation without hiding or disabling the final Cancel button."
    ],
    antiPatterns: [
      "Roach motel: instant online subscription paired with a phone-only or support-ticket-only cancellation maze.",
      "Confirmshaming decline buttons designed to embarrass users out of opting out.",
      "Disguising ads as native UI controls or swapping Yes/No button colors mid-flow to catch muscle memory.",
      "Fake countdown timers or fabricated scarcity badges ('Only 1 seat left!') that reset on page reload."
    ],
    triggerPhrases: [
      "how to spot dark patterns in UX",
      "cancel flow is harder than signup roach motel",
      "cookie banner hides reject all button",
      "confirmshaming popup copy",
      "pre-checked add-on in checkout",
      "deceptive design patterns audit"
    ],
    companionTerms: ["destructive-action-friction-design", "design-critique-heuristic-evaluation"],
    relatedTerms: ["undo-over-confirmation-dialogs", "affordances-signifiers-feedback", "usability-vs-value-risk"],
    promptRule: "Enforce click and visual symmetry across consent and cancellation flows, keep optional add-ons opt-in, and write honest neutral decline labels.",
    promptAvoid: "roach-motel cancellation mazes, confirmshaming copy, pre-checked add-ons, fake urgency timers, or double-negative opt-outs.",
    demoConfig: {
      archetype: "eval-rubric-grader",
      caption: "Auditing a subscription cancellation and consent flow for deceptive patterns. Symmetric click paths, neutral copy and explicit opt-ins help protect user trust.",
      cases: [
        {
          id: "deceptive-cancel",
          prompt: "Audit a cancellation modal with a buried grey 'Keep canceling' link, confirmshaming copy, and a pre-checked email re-engagement box.",
          outputExcerpt: "Modal: [Keep My Savings (solid green)]  [No thanks, I prefer paying full cost (11px gray)]\n[x] Keep sending me partner offers even after canceling\nStep 1 of 4: Contact support chat to finalize cancellation.",
          rubricChecks: [
            { criterion: "Cancel click depth matches signup symmetry (no roach motel)", humanPass: false, judgePass: false, failureMode: "Requires 4 steps + live support chat vs 1-click signup" },
            { criterion: "Neutral decline copy (no confirmshaming)", humanPass: false, judgePass: false, failureMode: "Guilt-tripping button label mocks user choice" },
            { criterion: "Optional marketing consent is unchecked opt-in", humanPass: false, judgePass: false, failureMode: "Partner offers box pre-checked by default" },
            { criterion: "Equal visual legibility on primary and decline options", humanPass: false, judgePass: false, failureMode: "11px low-contrast gray link hides cancel path" }
          ]
        },
        {
          id: "honest-cancel",
          prompt: "Audit a transparent 2-step cancellation flow with optional pause, neutral labels, and clear end-of-cycle billing date.",
          outputExcerpt: "Modal: Your access continues until May 31.\nOptional: Pause for 1 month instead.\n[Keep subscription (secondary)]  [Cancel subscription (clear button)]",
          rubricChecks: [
            { criterion: "Cancel click depth matches signup symmetry (no roach motel)", humanPass: true, judgePass: true },
            { criterion: "Neutral decline copy (no confirmshaming)", humanPass: true, judgePass: true },
            { criterion: "Optional marketing consent is unchecked opt-in", humanPass: true, judgePass: true },
            { criterion: "Equal visual legibility on primary and decline options", humanPass: true, judgePass: true }
          ]
        }
      ],
      strictModeToggleLabel: "Enforce per-criterion deceptive-UX checks"
    }
  },
  {
    slug: "micro-interaction-popover-origin",
    term: "Micro-interaction & popover origin",
    aka: ["popover transform origin", "micro-interaction craft", "trigger-anchored motion", "spatial continuity", "UI motion restraint"],
    domain: "ui-ux-design",
    short: "Anchor popovers to their trigger with transform-origin, use fast ease-out motion (120–180 ms), and skip animation on repeats.",
    definition: "Great micro-interactions clarify spatial cause-and-effect without ever making the user wait. When a dropdown, tooltip or popover opens, anchoring its CSS `transform-origin` to the triggering control and scaling softly from roughly 0.95 to 1.0 with an ease-out curve shows immediately where the surface came from, whereas scaling from the center of the box feels detached and floaty. Equally important is restraint: high-frequency keyboard shortcuts, repeated menu switches and hover tooltips after the first hover should appear nearly instantaneously (0–100 ms) and respect `prefers-reduced-motion`.",
    voiceLineage: {
      primaryVoice: "Emil Kowalski · Micro-Interaction Craft",
      voiceId: "kowalski-freiberg",
      traditionNote: "Embodies modern design-engineering motion craft where spatial origin, short ease-out timing and knowing when not to animate separate tactile UI from gimmicks."
    },
    typicalValues: [
      "Popover / dropdown entrance: 120–180 ms ease-out, starting from `scale(0.95)` + `opacity: 0` at trigger-edge `transform-origin`.",
      "Exit animations: slightly faster than entrances (~100–130 ms) so dismissing feels crisp.",
      "High-frequency controls (keyboard palette, sequential tooltips, repeated clicks): 0–80 ms or instant swap."
    ],
    implementationNotes: [
      "Set `transform-origin` dynamically to match the side where the popover attaches to its trigger (for example `top right` when opening below a top-right button).",
      "Start scale transitions around `0.95–0.97` rather than `0` so the element feels physically anchored instead of zooming in from nowhere.",
      "Skip warm-up delay on adjacent tooltips once one tooltip is already open (tooltip group skip-delay) so scanning a toolbar feels effortless.",
      "Disable spatial movement under `prefers-reduced-motion: reduce`, falling back to a crisp opacity fade or instant toggle."
    ],
    antiPatterns: [
      "Animating a dropdown from `scale(0)` or `transform-origin: center` so it floats disconnected from the button that opened it.",
      "Applying a bouncy 450 ms spring animation to a command palette or context menu used 100 times a day.",
      "Animating layout properties (`height`, `width`, `top`) instead of compositor-friendly `transform` and `opacity`.",
      "Forcing a 500 ms hover delay on every sibling icon as the user slides their cursor across a toolbar."
    ],
    triggerPhrases: [
      "popover animation feels floaty or detached from its button",
      "how fast should dropdown and modal animations be",
      "transform origin for popovers and menus",
      "micro-interaction feels slow on repeated use",
      "tooltip hover delay feels sluggish across toolbar icons",
      "when should UI controls not animate"
    ],
    companionTerms: ["spring-physics-easing-curves", "interruptible-gesture-transitions"],
    relatedTerms: ["optical-alignment-vs-geometric", "reduced-motion-accessible-focus", "compositor-only-transform-opacity", "doherty-threshold-perceived-speed"],
    promptRule: "Anchor popovers to their trigger via transform-origin with subtle 0.95->1.0 ease-out transitions (120–180 ms), skip animation on rapid repeats, and honor reduced motion.",
    promptAvoid: "center-scaled popovers, scale(0) zooms, slow 400 ms+ entrances on frequent menus, or animating layout properties.",
    demoConfig: {
      archetype: "architecture-tradeoff-dial",
      caption: "Choosing popover and menu motion choreography. Balance spatial continuity, repeat-use speed, and reduced-motion safety across three interaction patterns.",
      axes: ["Spatial origin clarity", "Repeat-use speed", "Direct-drag momentum", "Reduced-motion safety"],
      options: [
        {
          id: "origin-ease-out",
          label: "Trigger-anchored scale(0.95) · 150ms ease-out",
          scores: [96, 82, 48, 86],
          bestFor: "Dropdown menus, action popovers and initial tooltips where spatial source matters.",
          avoidWhen: "Power-user command palettes opened dozens of times per minute."
        },
        {
          id: "instant-swap",
          label: "Instant / 60ms opacity fade",
          scores: [45, 98, 15, 98],
          bestFor: "Keyboard command palettes, tab switches, sequential toolbar tooltips and reduced-motion mode.",
          avoidWhen: "Unanchored floating menus where users lose track of which trigger opened them."
        },
        {
          id: "spring-modal",
          label: "Centered 320ms expressive spring",
          scores: [78, 35, 96, 42],
          bestFor: "Rare celebratory dialogs or direct-manipulation drag sheets where momentum continues a gesture.",
          avoidWhen: "Frequent dropdowns, context menus or compact desktop controls."
        }
      ],
      presets: [
        {
          id: "action-popover",
          label: "Button dropdown / popover",
          recommendedOptionId: "origin-ease-out",
          rationale: "Trigger-anchored transform-origin at 150 ms ease-out links control to menu cleanly without slowing the user."
        },
        {
          id: "cmd-palette",
          label: "Keyboard command palette",
          recommendedOptionId: "instant-swap",
          rationale: "High-frequency keyboard workflows demand near-zero latency and instant calm focus."
        },
        {
          id: "gesture-sheet",
          label: "Draggable mobile sheet",
          recommendedOptionId: "spring-modal",
          rationale: "Velocity-preserving springs match physical drag release when motion follows a direct gesture."
        }
      ]
    }
  },
  {
    slug: "design-critique-heuristic-evaluation",
    term: "Design critique & heuristic evaluation",
    aka: ["heuristic evaluation", "Nielsen's 10 heuristics", "structured design critique", "usability severity rating", "design review rubric"],
    domain: "ui-ux-design",
    short: "Ground design reviews in user goals, concrete Nielsen heuristics and severity ratings rather than subjective taste opinions.",
    definition: "Design critique fails when it devolves into personal taste ('I don't like this blue') or silent rubber-stamping; structured critique and Jakob Nielsen's 10 usability heuristics turn review into an objective diagnostic. Evaluators walk key user flows independently — checking visibility of system status, match to real-world mental models, error prevention, consistency, recognition over recall and recovery from errors — and rate every finding from severity 0 (no usability problem) through 1 (cosmetic) to 4 (usability catastrophe). Because a single reviewer typically spots only a fraction of issues, combining 3–5 independent evaluators before merging findings catches most severe flaws cheaply before engineering builds them.",
    voiceLineage: {
      primaryVoice: "Rauno Freiberg · Design Critique",
      voiceId: "kowalski-freiberg",
      traditionNote: "Combines structured usability heuristics with high-bar design craft reviews that diagnose concrete friction and visual intent rather than debating personal preferences."
    },
    typicalValues: [
      "3–5 independent evaluators catch roughly 70–85% of major usability flaws before a single line of production code.",
      "Severity scale: 1 cosmetic, 2 minor, 3 major (fix before ship), 4 catastrophe (blocks release).",
      "Critique framing: name the user goal, the stage of the flow and the exact heuristic or evidence violated — never jump straight to 'move this pixel'."
    ],
    implementationNotes: [
      "Start every design critique by stating the user goal, target persona, constraints and feedback stage (early IA/flow vs. final visual polish).",
      "Have reviewers inspect the flow independently against Nielsen's heuristics for 15–20 minutes before group discussion to prevent anchoring bias.",
      "Tie every critique comment to an observable principle or user failure mode ('Violates error recovery: clearing the filter loses the query') and assign a 1–4 severity.",
      "Validate disputed high-severity heuristic findings with 5 quick moderated usability tests rather than arguing opinions in a meeting."
    ],
    antiPatterns: [
      "Opinion-driven critiques ('Make it pop', 'I prefer green') disconnected from user tasks or hierarchy goals.",
      "Nitpicking 2 px icon alignment during an early wireframe review while the underlying navigation flow is broken.",
      "Reviewing static happy-path Figma slides without walking end-to-end interactive flows, edge states or keyboard paths.",
      "Treating heuristic evaluation as a complete replacement for watching real users attempt the task."
    ],
    triggerPhrases: [
      "design reviews turn into subjective taste arguments",
      "how to run a heuristic evaluation",
      "Nielsen 10 usability heuristics checklist",
      "how to give actionable design critique",
      "severity rating for usability bugs",
      "catching UX flaws before engineering builds"
    ],
    companionTerms: ["visual-hierarchy-squint-test", "dark-patterns-deceptive-ux"],
    relatedTerms: ["affordances-signifiers-feedback", "usability-vs-value-risk", "session-replay-quant-qual", "user-flow"],
    promptRule: "Anchor design reviews to explicit user goals, Nielsen usability heuristics and 1–4 severity ratings across real interactive flows before polishing pixels.",
    promptAvoid: "taste-based critique ('make it pop'), polishing icons before flow validation, or reviewing only static happy-path mocks.",
    demoConfig: {
      archetype: "eval-rubric-grader",
      caption: "Comparing a vague taste-based review comment against a severity-rated Nielsen heuristic evaluation on a billing settings flow.",
      cases: [
        {
          id: "taste-critique",
          prompt: "Review critique notes submitted on a new team-billing checkout mockup.",
          outputExcerpt: "Notes:\n- 'The blue feels a bit corporate, try purple.'\n- 'Maybe make the header pop more?'\n- (No mention of missing VAT error state or unrecoverable seat removal.)",
          rubricChecks: [
            { criterion: "Ties findings to user goal & specific heuristic", humanPass: false, judgePass: false, failureMode: "Purely subjective color/style taste with no task grounding" },
            { criterion: "Assigns actionable 1–4 usability severity", humanPass: false, judgePass: false, failureMode: "No distinction between cosmetic polish and ship-blockers" },
            { criterion: "Covers error prevention & recovery states", humanPass: false, judgePass: false, failureMode: "Missed Severity-4 unrecoverable seat removal bug" },
            { criterion: "Matches feedback depth to review stage", humanPass: true, judgePass: false, failureMode: "Strict judge flagged visual nitpicking on an unverified flow" }
          ]
        },
        {
          id: "heuristic-critique",
          prompt: "Review structured heuristic audit notes on the same team-billing checkout flow.",
          outputExcerpt: "Notes:\n- [Sev 4 · Error prevention] Removing a seat charges proration immediately with no Undo or preview.\n- [Sev 3 · Visibility of status] Saving card shows no loading or confirmation state.\n- [Sev 2 · Recognition over recall] VAT field hides format hint until submit.",
          rubricChecks: [
            { criterion: "Ties findings to user goal & specific heuristic", humanPass: true, judgePass: true },
            { criterion: "Assigns actionable 1–4 usability severity", humanPass: true, judgePass: true },
            { criterion: "Covers error prevention & recovery states", humanPass: true, judgePass: true },
            { criterion: "Matches feedback depth to review stage", humanPass: true, judgePass: true }
          ]
        }
      ],
      strictModeToggleLabel: "Enforce per-criterion heuristic review checks"
    }
  },
  {
    slug: "call-to-action",
    term: "Call to action (CTA)",
    aka: ["CTA", "CTA button", "primary action", "action button", "call to action button"],
    domain: "ui-ux-design",
    short: "A call to action is a button or link that invites someone to take the next step.",
    definition: "A call to action is a button or link that tells someone what they can do next, such as placing an order. Vague labels leave people guessing what a click will do, and equally prominent actions make the main choice harder to find. Choose the main action for the current task, name its immediate effect and give alternatives less emphasis.",
    voiceLineage: {
      primaryVoice: "Luke Wroblewski · Call to action",
      voiceId: "norman-wroblewski-design",
      traditionNote: "Task-centered interface design uses the wording and prominence of controls to help people predict the result of their next action."
    },
    typicalValues: [
      "Use one prominent action when the screen has a single main task.",
      "Use Review order when the next step is a review screen.",
      "Use Place order when the action submits the order.",
      "Give alternatives such as Save draft a secondary button style."
    ],
    implementationNotes: [
      "Write down the main outcome the person is trying to reach on this screen.",
      "Check what happens immediately after each button or link is activated.",
      "Start the main label with a verb and name the object when it clarifies the outcome.",
      "Give the main action a distinctive style and keep alternatives visible with less emphasis.",
      "Ask someone what they expect each control to do before they activate it."
    ],
    antiPatterns: [
      "Labeling the final purchase button Continue leaves the commitment unclear.",
      "Giving Save draft and Submit application identical primary styling makes the intended next step harder to identify.",
      "Using Place order for a link to a review screen makes shoppers expect an order to be submitted too soon.",
      "Repeating a generic label such as Go across different actions forces people to infer the result from surrounding text."
    ],
    triggerPhrases: [
      "what should the main button say",
      "users don't know what to click next",
      "two primary buttons on one screen",
      "CTA button wording",
      "continue or place order",
      "make the main action clear"
    ],
    companionTerms: ["visual-hierarchy-squint-test", "affordances-signifiers-feedback", "usability-testing"],
    relatedTerms: [
      "hicks-law-choice-overload",
      "fitts-law-target-ergonomics",
      "screen-reader-accessible-names",
      "destructive-action-friction-design",
      "user-flow"
    ],
    promptRule: "Identify the main next step, give it a distinct primary control and label it with a verb that describes the immediate result. Keep alternatives visible with less emphasis.",
    promptAvoid: "competing primary buttons, vague labels and wording that hides a commitment",
    demoConfig: {
      archetype: "tree-hierarchy-split",
      caption: "An application is ready to submit. Compare the labels and emphasis of the same three controls before and after choosing a primary action.",
      modes: [
        {
          id: "competing",
          label: "Competing actions",
          root: {
            label: "Review application",
            value: "3 primary buttons",
            children: [
              {
                label: "Continue",
                value: "Submits the application",
                badge: "Primary"
              },
              {
                label: "Save",
                value: "Saves an unfinished draft",
                badge: "Primary"
              },
              {
                label: "Back",
                value: "Opens the edit screen",
                badge: "Primary"
              }
            ]
          },
          reconciliationNote: "All three buttons compete for attention. Continue gives no warning that the application will be submitted.",
          rollup: "none"
        },
        {
          id: "clear",
          label: "One clear next step",
          root: {
            label: "Review application",
            value: "1 primary button",
            children: [
              {
                label: "Submit application",
                value: "Submits the application",
                badge: "Primary"
              },
              {
                label: "Save draft",
                value: "Saves an unfinished draft",
                badge: "Secondary"
              },
              {
                label: "Edit application",
                value: "Opens the edit screen",
                badge: "Link"
              }
            ]
          },
          reconciliationNote: "The primary label names the commitment. Saving and editing remain available without competing for the same emphasis.",
          rollup: "none"
        }
      ]
    }
  },
  {
    slug: "design-system",
    term: "Design system",
    aka: ["UI design system", "design language system", "product design system", "design system guidelines"],
    domain: "ui-ux-design",
    short: "A design system gives teams shared interface parts and rules for using and maintaining them.",
    definition: "A design system combines reusable interface components, named design values called tokens, patterns and guidance for building consistent screens. A component library alone can give teams the same text field while leaving each team to decide how to show an error. Document how the parts work together and assign responsibility for reviewing changes so teams can reuse decisions as well as code.",
    voiceLineage: {
      primaryVoice: "Luke Wroblewski · Design system",
      voiceId: "norman-wroblewski-design",
      traditionNote: "Interface design practice turns recurring user needs into shared patterns that teams can test, document and maintain together."
    },
    typicalValues: [
      "A design token gives a reusable value a name, such as the color for error text.",
      "A component provides a reusable control, such as a text field.",
      "A pattern explains how controls work together, such as showing a form error beside its field and in a summary.",
      "A named owner reviews proposed changes and keeps usage guidance current."
    ],
    implementationNotes: [
      "Compare existing screens and identify recurring tasks that teams handle differently.",
      "Choose a shared implementation for common controls and replace repeated style values with named tokens.",
      "Document when to use each component, including examples of errors and other relevant states.",
      "Combine components into task patterns and test them with users, including people who use assistive technology.",
      "Name a maintainer and publish how teams can propose changes, get support and adopt updates."
    ],
    antiPatterns: [
      "Publishing a component gallery without usage rules leaves teams to invent conflicting behavior.",
      "Copying shared controls into individual projects makes fixes harder to distribute.",
      "Documenting only the successful state leaves teams to improvise error handling.",
      "Accepting a new variant for every request creates overlapping choices that are hard to maintain.",
      "Leaving ownership unclear lets design files, documentation and shipped code drift apart."
    ],
    triggerPhrases: [
      "make the UI consistent across products",
      "design system vs component library",
      "every team has a different form",
      "keep Figma and code in sync",
      "who owns shared components",
      "how to document UI patterns"
    ],
    companionTerms: [
      "design-tokens-semantic-theming",
      "component-api-composition-slots",
      "design-critique-heuristic-evaluation"
    ],
    relatedTerms: [
      "inline-form-validation-timing",
      "empty-loading-error-partial-states",
      "wcag-contrast-non-color-cues",
      "typographic-scale-measure-leading",
      "usability-testing"
    ],
    promptRule: "Reuse shared tokens and components, follow the documented task pattern and cover relevant states. Give new patterns a maintainer, usage examples and a review process.",
    promptAvoid: "treating a component gallery as the whole system, local copies of shared controls and undocumented variants",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "Three forms use the same text field. Compare their validation behavior before and after adopting a shared rule that requires both an inline message and an error summary.",
      rowLabels: ["Registration", "Delivery address", "Account settings"],
      colLabels: ["Shared field", "Inline error", "Error summary"],
      colorScale: "status",
      modes: [
        {
          id: "library",
          label: "Component library alone",
          cells: [
            [
              {
                value: 1,
                display: "Yes",
                detail: "Registration uses the shared text field.",
                state: "active"
              },
              {
                value: 1,
                display: "Yes",
                detail: "The email error appears beside the field.",
                state: "active"
              },
              {
                value: 0,
                display: "Missing",
                detail: "The form gives no overview of errors after submission.",
                state: "warn"
              }
            ],
            [
              {
                value: 1,
                display: "Yes",
                detail: "Delivery address uses the shared text field.",
                state: "active"
              },
              {
                value: 0,
                display: "Missing",
                detail: "The postcode error appears only in the summary.",
                state: "warn"
              },
              {
                value: 1,
                display: "Yes",
                detail: "A summary lists the invalid postcode.",
                state: "active"
              }
            ],
            [
              {
                value: 1,
                display: "Yes",
                detail: "Account settings uses the shared text field.",
                state: "active"
              },
              {
                value: 1,
                display: "Yes",
                detail: "The name error appears beside the field.",
                state: "active"
              },
              {
                value: 1,
                display: "Yes",
                detail: "A summary also lists the name error.",
                state: "active"
              }
            ]
          ],
          summaryReadout: {
            label: "Forms meeting all three checks",
            value: "1 of 3"
          }
        },
        {
          id: "system",
          label: "Shared validation pattern",
          cells: [
            [
              {
                value: 1,
                display: "Yes",
                detail: "Registration retains the shared text field.",
                state: "active"
              },
              {
                value: 1,
                display: "Yes",
                detail: "The email error remains beside the field.",
                state: "active"
              },
              {
                value: 1,
                display: "Yes",
                detail: "Registration now includes the email error in a summary.",
                state: "active"
              }
            ],
            [
              {
                value: 1,
                display: "Yes",
                detail: "Delivery address retains the shared text field.",
                state: "active"
              },
              {
                value: 1,
                display: "Yes",
                detail: "The postcode error now appears beside the field.",
                state: "active"
              },
              {
                value: 1,
                display: "Yes",
                detail: "The summary still lists the postcode error.",
                state: "active"
              }
            ],
            [
              {
                value: 1,
                display: "Yes",
                detail: "Account settings retains the shared text field.",
                state: "active"
              },
              {
                value: 1,
                display: "Yes",
                detail: "The name error remains beside the field.",
                state: "active"
              },
              {
                value: 1,
                display: "Yes",
                detail: "The summary still lists the name error.",
                state: "active"
              }
            ]
          ],
          summaryReadout: {
            label: "Forms meeting all three checks",
            value: "3 of 3"
          }
        }
      ]
    }
  },
  {
    slug: "usability-testing",
    term: "Usability testing",
    aka: [
      "user testing",
      "moderated usability test",
      "task-based usability testing",
      "prototype testing",
      "think-aloud testing"
    ],
    domain: "ui-ux-design",
    short: "Usability testing means watching people try realistic tasks to find where a product is hard to use.",
    definition: "Usability testing is a research method in which intended users attempt tasks with a product or prototype while researchers observe what happens. Asking whether a screen looks easy can miss problems that appear during use. Give people a goal without revealing the steps, then record where they hesitate, take a wrong turn or need help.",
    voiceLineage: {
      primaryVoice: "Luke Wroblewski · Usability testing",
      voiceId: "norman-wroblewski-design",
      traditionNote: "Human-centered design grounds interface decisions in observations of people trying to accomplish their own goals."
    },
    typicalValues: [
      "Give a realistic goal such as finding a receipt for a recent purchase.",
      "Define success as an observable result, such as opening the correct receipt.",
      "Record independent completion, completion with help and failure separately.",
      "Use an open follow-up such as What did you expect to happen?"
    ],
    implementationNotes: [
      "Recruit people who use the product or are likely to need it.",
      "Choose a task, prepare realistic starting data and define what counts as success.",
      "Write a neutral prompt that omits button names and navigation instructions.",
      "Observe the attempt, note wrong turns and record any help you give.",
      "Ask about confusing moments, revise the design and test the task again."
    ],
    antiPatterns: [
      "Naming the menu or button in the task hides whether participants can find it.",
      "Asking only whether a feature seems easy leaves actual task completion unobserved.",
      "Stepping in at the first pause prevents you from seeing whether participants can recover.",
      "Counting assisted attempts as independent successes makes the interface appear easier to use.",
      "Accepting a participant's claim of success without checking the result can hide an incomplete task."
    ],
    triggerPhrases: [
      "how to run a usability test",
      "watch users try a prototype",
      "write neutral user testing tasks",
      "users say it's easy but get stuck",
      "how to stop leading participants",
      "how to record task success",
      "when should a moderator help"
    ],
    companionTerms: ["usability-vs-value-risk", "user-flow", "wireframe"],
    relatedTerms: [
      "customer-interview-mom-test",
      "design-critique-heuristic-evaluation",
      "mental-models-vs-implementation-model",
      "information-architecture-card-sorting",
      "session-replay-quant-qual"
    ],
    promptRule: "Give intended users a realistic goal without naming the route. Define observable success, watch the attempt and record independent completion, assistance and failure separately.",
    promptAvoid: "leading task prompts, premature coaching, opinion-only questions and counting assisted attempts as independent successes",
    demoConfig: {
      archetype: "tree-hierarchy-split",
      caption: "Three people try to find a receipt. Compare two ways of reporting the same fictional sessions, then inspect the help each person received.",
      modes: [
        {
          id: "coached",
          label: "Count every finish as success",
          root: {
            label: "Find the March receipt",
            value: "3 reported successes",
            children: [
              {
                label: "Participant A",
                value: "Opened the correct receipt",
                badge: "Success",
                children: [
                  {
                    label: "Moderator",
                    value: "Gave the goal only"
                  },
                  {
                    label: "Observed behavior",
                    value: "Found the receipt in order history"
                  }
                ]
              },
              {
                label: "Participant B",
                value: "Opened the correct receipt",
                badge: "Success",
                children: [
                  {
                    label: "Moderator",
                    value: "Suggested opening order history"
                  },
                  {
                    label: "Observed behavior",
                    value: "Looked under payments until prompted"
                  }
                ]
              },
              {
                label: "Participant C",
                value: "Opened the correct receipt",
                badge: "Success",
                children: [
                  {
                    label: "Moderator",
                    value: "Pointed out the receipt link"
                  },
                  {
                    label: "Observed behavior",
                    value: "Reached the order but missed the link"
                  }
                ]
              }
            ]
          },
          reconciliationNote: "All three people opened the receipt. Reporting every finish as independent success hides two different places where help was needed.",
          rollup: "none"
        },
        {
          id: "observed",
          label: "Separate assisted attempts",
          root: {
            label: "Find the March receipt",
            value: "1 independent, 2 assisted",
            children: [
              {
                label: "Participant A",
                value: "Opened the correct receipt",
                badge: "Independent",
                children: [
                  {
                    label: "Moderator",
                    value: "Gave the goal only"
                  },
                  {
                    label: "Observed behavior",
                    value: "Found the receipt in order history"
                  }
                ]
              },
              {
                label: "Participant B",
                value: "Opened the correct receipt",
                badge: "Assisted",
                children: [
                  {
                    label: "Moderator",
                    value: "Suggested opening order history"
                  },
                  {
                    label: "Observed behavior",
                    value: "Looked under payments until prompted"
                  }
                ]
              },
              {
                label: "Participant C",
                value: "Opened the correct receipt",
                badge: "Assisted",
                children: [
                  {
                    label: "Moderator",
                    value: "Pointed out the receipt link"
                  },
                  {
                    label: "Observed behavior",
                    value: "Reached the order but missed the link"
                  }
                ]
              }
            ]
          },
          reconciliationNote: "Only A finished unaided. Investigate where people expect receipts to live and whether they can spot the link on an order.",
          rollup: "none"
        }
      ]
    }
  },
  {
    slug: "user-flow",
    term: "User flow",
    aka: ["user flow diagram", "UX flowchart", "user flow map", "interaction flow"],
    domain: "ui-ux-design",
    short: "A user flow maps the screens, actions and choices someone goes through to complete a task.",
    definition: "A user flow shows how someone gets from a starting point to a goal in a product. Designing screens separately can leave people stranded when a choice is unavailable or an action fails. Before building, trace the main route and decide where each alternative, error and exit leads.",
    voiceLineage: {
      primaryVoice: "Luke Wroblewski · User flow",
      voiceId: "norman-wroblewski-design",
      traditionNote: "Task-centered interaction design follows what a person is trying to accomplish across screens, including the moments when something goes wrong."
    },
    typicalValues: [
      "Name the goal as an outcome, such as a confirmed booking.",
      "Mark entry points such as a search result, an email link or a saved booking.",
      "Label each branch with the choice or condition that sends someone down it.",
      "Give each recoverable error a next action and each deliberate exit a destination."
    ],
    implementationNotes: [
      "Write down who is doing the task, where they can start and what tells them they have finished.",
      "Draw the main route and label each arrow with the action that changes the screen or its state.",
      "Add branches wherever a choice or a system response changes what happens next.",
      "Show where Back, Cancel and Retry lead and which inputs survive each transition.",
      "Walk through each route before coding and turn its expected outcome into an acceptance test."
    ],
    antiPatterns: [
      "Starting every route at the home page leaves direct links to later steps unaccounted for.",
      "Drawing only the successful route leaves users without a next step when an option becomes unavailable.",
      "Sending every error back to the start forces people to repeat valid work.",
      "Ending the diagram at Submit leaves the team guessing how users learn whether the task succeeded."
    ],
    triggerPhrases: [
      "map out the signup screens",
      "what happens after the user clicks submit",
      "draw the checkout flow with error paths",
      "users get stuck when a booking fails",
      "where should cancel take the user",
      "plan the different ways into onboarding"
    ],
    companionTerms: ["wireframe", "empty-loading-error-partial-states", "user-stories-acceptance-criteria"],
    relatedTerms: [
      "design-critique-heuristic-evaluation",
      "path-analysis-sankey",
      "ui-state-machines",
      "multi-step-wizard-vs-single-form",
      "usability-testing"
    ],
    promptRule: "Map the task from each entry point to a visible outcome before building screens. Label decisions, recovery actions and exits, and specify what users keep when they go back or retry.",
    promptAvoid: "isolated screens, success-only routes and errors with no way forward",
    demoConfig: {
      archetype: "tree-hierarchy-split",
      caption: "A visitor opens a workshop link and tries to reserve a seat. Follow the full-session branch to see whether they can still book another time.",
      modes: [
        {
          id: "dead-end",
          label: "Booking with a dead end",
          root: {
            label: "Open workshop link",
            value: "Choose the morning session",
            children: [
              {
                label: "Seat available",
                value: "Enter contact details",
                children: [
                  {
                    label: "Reserve seat",
                    value: "Morning booking confirmed"
                  }
                ]
              },
              {
                label: "Session full",
                value: "Show full-session notice",
                badge: "Dead end"
              },
              {
                label: "Cancel",
                value: "Return to workshop list"
              }
            ]
          },
          reconciliationNote: "The notice explains why the booking stopped. It offers no route to the available afternoon session.",
          rollup: "none"
        },
        {
          id: "alternate-session",
          label: "Offer another session",
          root: {
            label: "Open workshop link",
            value: "Choose the morning session",
            children: [
              {
                label: "Seat available",
                value: "Enter contact details",
                children: [
                  {
                    label: "Reserve seat",
                    value: "Morning booking confirmed"
                  }
                ]
              },
              {
                label: "Session full",
                value: "Show available afternoon session",
                badge: "Recovery",
                children: [
                  {
                    label: "Choose afternoon",
                    value: "Enter contact details, reserve seat and see afternoon confirmation"
                  },
                  {
                    label: "Decline alternative",
                    value: "Return to workshop list"
                  }
                ]
              },
              {
                label: "Cancel",
                value: "Return to workshop list"
              }
            ]
          },
          reconciliationNote: "The visitor can book the available session or leave deliberately. Both choices have a destination.",
          rollup: "none"
        }
      ]
    }
  },
  {
    slug: "wireframe",
    term: "Wireframe",
    aka: ["low-fidelity wireframe", "lo-fi wireframe", "UI sketch", "website wireframe", "screen wireframe"],
    domain: "ui-ux-design",
    short: "A wireframe is a rough screen layout that shows where content and controls go before you settle the visual style.",
    definition: "A wireframe is a sketch of a screen that shows what belongs on it, how items are grouped and where people can act. A polished design can draw feedback toward colors and fonts while a missing action or confusing layout goes unnoticed. Keep the sketch simple until people can find the information they need and point to their next step.",
    voiceLineage: {
      primaryVoice: "Luke Wroblewski · Wireframe",
      voiceId: "norman-wroblewski-design",
      traditionNote: "Early interface sketching makes it easy to rearrange content and compare ways of supporting a task before committing to visual details."
    },
    typicalValues: [
      "Use plain boxes for images and simple outlines for controls.",
      "Write realistic headings and action labels wherever the wording affects a choice.",
      "Sketch alternative arrangements while the order and grouping of content are still open.",
      "Add a short note for behavior that a static sketch cannot show."
    ],
    implementationNotes: [
      "Name the task someone should be able to complete on the screen.",
      "List the information they need to decide and the controls they need to act.",
      "Sketch the layout in grayscale and place related information and actions together.",
      "Give someone the task and ask them to point out what they would read and select.",
      "Revise the grouping and labels where they hesitate, then add visual styling once the structure works."
    ],
    antiPatterns: [
      "Adding brand colors and finished artwork immediately can steer feedback away from the layout.",
      "Filling every block with placeholder text makes it hard to tell whether the screen answers the user's question.",
      "Drawing identical unlabeled buttons leaves reviewers guessing what each action does.",
      "Polishing the first arrangement before comparing alternatives makes a weak structure expensive to change."
    ],
    triggerPhrases: [
      "sketch the page before coding it",
      "show me a low fidelity layout",
      "where should the main button go",
      "review the screen without colors or fonts",
      "mock up the content hierarchy",
      "people can't tell which button goes with which item"
    ],
    companionTerms: ["user-flow", "visual-hierarchy-squint-test", "gestalt-proximity-common-region"],
    relatedTerms: [
      "design-critique-heuristic-evaluation",
      "usability-testing",
      "prototype-vs-mvp-trap",
      "information-architecture-card-sorting",
      "call-to-action"
    ],
    promptRule: "Sketch a low-fidelity layout with realistic headings, content groups and action labels. Check that someone can find what they need and identify the next action before styling the screen.",
    promptAvoid: "premature visual polish, meaningless placeholders and controls detached from the content they affect",
    demoConfig: {
      archetype: "tree-hierarchy-split",
      caption: "Try to book the afternoon pottery class. Compare a screen that separates times from buttons with a wireframe that groups each time with its own action.",
      modes: [
        {
          id: "detached-actions",
          label: "Separate times and buttons",
          root: {
            label: "Pottery workshop",
            value: "Choose a session",
            children: [
              {
                label: "Session times",
                value: "Top of screen",
                children: [
                  {
                    label: "Morning",
                    value: "10:00 AM"
                  },
                  {
                    label: "Afternoon",
                    value: "2:00 PM"
                  }
                ]
              },
              {
                label: "Booking buttons",
                value: "Bottom of screen",
                badge: "Unclear pairing",
                children: [
                  {
                    label: "Button A",
                    value: "Book"
                  },
                  {
                    label: "Button B",
                    value: "Book"
                  }
                ]
              }
            ]
          },
          reconciliationNote: "Both buttons say Book. The reader has to guess whether their order matches the session times.",
          rollup: "none"
        },
        {
          id: "grouped-actions",
          label: "Group each time with its button",
          root: {
            label: "Pottery workshop",
            value: "Choose a session",
            children: [
              {
                label: "Morning session",
                value: "10:00 AM",
                children: [
                  {
                    label: "Button",
                    value: "Book morning session"
                  }
                ]
              },
              {
                label: "Afternoon session",
                value: "2:00 PM",
                children: [
                  {
                    label: "Button",
                    value: "Book afternoon session"
                  }
                ]
              }
            ]
          },
          reconciliationNote: "Each session has its own labeled button. The reader can identify the afternoon action without relying on color or matching separate lists.",
          rollup: "none"
        }
      ]
    }
  }
];
