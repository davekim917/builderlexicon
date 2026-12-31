import type { LexiconTerm } from '../types';

/** Data Visualization & Information Design. */
export const DATA_VISUALIZATION_TERMS: readonly LexiconTerm[] = [
  {
    slug: "cleveland-mcgill-encoding-hierarchy",
    term: "Cleveland-McGill visual encoding hierarchy",
    aka: ["Cleveland-McGill scale", "perceptual encoding ranking", "visual channel accuracy"],
    domain: "data-visualization",
    short: "Rank visual channels by human perceptual accuracy so the primary metric uses position or length, not area or color.",
    definition: "William Cleveland and Robert McGill proved experimentally that readers judge quantitative values most accurately via position along a common scale, followed by position on unaligned scales, length, angle or slope, area, volume, and finally color saturation or hue. Encoding the primary KPI on a weak channel like bubble area or choropleth hue forces rough estimation when a bar or dot plot would expose exact differences immediately. Reserve lower-ranked channels for secondary dimensions or coarse grouping once the most important measure claims position.",
    voiceLineage: {
      primaryVoice: "Tamara Munzner · Visualization Analysis",
      voiceId: "tufte-munzner-viz",
      traditionNote: "An empirical encoding hierarchy grounded in psychophysics that maps quantitative precision to position and length before spending weaker channels like area or color.",
    },
    typicalValues: [
      "Rank 1: Position on common aligned scale (dot plots, aligned bar charts, scatterplots)",
      "Rank 2-3: Position on unaligned scales (small multiples) and length without common baseline",
      "Rank 4-6: Angle/slope, area, volume, and color luminance or saturation (coarse trends only)",
    ],
    implementationNotes: [
      "Assign the highest-priority quantitative measure to spatial position on a common axis before encoding secondary variables.",
      "Replace pie charts and packed bubbles with sorted horizontal bar charts or Cleveland dot plots whenever exact magnitude comparisons matter.",
      "Use color saturation or area only for secondary context where approximate order of magnitude is sufficient.",
      "Audit multi-channel charts by checking whether the visual weight of each channel matches its analytical importance.",
    ],
    antiPatterns: [
      "Encoding the primary KPI as circle area or color shade while leaving spatial position unused or arbitrary.",
      "Comparing values across stacked bar segments far from the baseline where readers lose a common aligned scale.",
      "Using 3D perspective bars or extruded wedges that corrupt length into distorted volume estimates.",
      "Mapping a continuous numeric variable to an unordered rainbow hue scale that has no perceptual magnitude order.",
    ],
    triggerPhrases: [
      "visual encoding hierarchy",
      "cleveland mcgill ranking",
      "position vs area encoding",
      "which visual channel",
      "bubble area hard to compare",
      "accurate chart encoding",
    ],
    companionTerms: ["pre-attentive-visual-popout", "lie-factor-area-distortion", "part-to-whole-encodings"],
    relatedTerms: ["data-color-palettes-viridis", "zero-baseline-truncated-axis", "grammar-of-graphics-layers", "visual-hierarchy-squint-test"],
    promptRule: "Map the primary quantitative measure to position on a common scale or aligned length, reserving area and color luminance for secondary dimensions.",
    promptAvoid: "encoding primary metrics with area, angle, volume, or color hue when exact comparison is required.",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "Human estimation error rises sharply down the Cleveland-McGill hierarchy: exact comparisons need aligned position, while area and color only support coarse overview.",
      rowLabels: ["Position (common axis)", "Length (unaligned)", "Angle / Slope", "Area (bubble / treemap)", "Color saturation"],
      colLabels: ["Median error %", "Precision tier", "Best role"],
      colorScale: "status",
      modes: [
        {
          id: "exact-comparison",
          label: "Exact KPI Comparison",
          cells: [
            [{ value: 95, display: "2%", detail: "Aligned dot or bar chart gives near-exact lookup" }, { value: 95, display: "Rank 1", detail: "Highest perceptual accuracy" }, { value: 95, display: "Primary KPI", detail: "Use for main quantitative measure" }],
            [{ value: 78, display: "6%", detail: "Unaligned bars lose shared baseline precision" }, { value: 78, display: "Rank 2", detail: "Strong for adjacent bars, weaker across gaps" }, { value: 78, display: "Faceted KPI", detail: "Good in small multiples" }],
            [{ value: 52, display: "11%", detail: "Pie angles and unbanked slopes misread small deltas", state: "warn" }, { value: 52, display: "Rank 3", detail: "Moderate error on close values", state: "warn" }, { value: 50, display: "Slope deltas", detail: "Use only for directional change", state: "warn" }],
            [{ value: 30, display: "19%", detail: "Stevens power law compresses perceived circle area", state: "warn" }, { value: 30, display: "Rank 4", detail: "Systematic underestimation of large circles", state: "warn" }, { value: 30, display: "Secondary size", detail: "Weighting context only", state: "warn" }],
            [{ value: 18, display: "28%", detail: "Surrounding colors shift perceived luminance", state: "pruned" }, { value: 18, display: "Rank 5", detail: "Coarse bucketing only", state: "pruned" }, { value: 20, display: "Heatmap tier", detail: "Never use alone for exact lookup", state: "pruned" }],
          ],
          summaryReadout: { label: "Recommended primary channel", value: "Position (2% err)" },
        },
        {
          id: "multi-variable",
          label: "4-Variable Scatter Encoding",
          cells: [
            [{ value: 95, display: "X / Y", detail: "Primary metrics claim horizontal and vertical position" }, { value: 95, display: "Rank 1", detail: "Two high-precision axes" }, { value: 95, display: "Revenue & Margin", detail: "Exact trade-off plane" }],
            [{ value: 65, display: "Unused", detail: "Length redundant once X/Y occupy point coordinates", state: "pruned" }, { value: 65, display: "Rank 2", detail: "Reserved for bar or error whiskers", state: "pruned" }, { value: 65, display: "Error whisker", detail: "Optional uncertainty span", state: "pruned" }],
            [{ value: 60, display: "Trend", detail: "Regression line slope encodes rate of change" }, { value: 60, display: "Rank 3", detail: "Shows direction across points" }, { value: 60, display: "Fit slope", detail: "Reference guide only" }],
            [{ value: 72, display: "Size", detail: "Area-scaled bubble shows order-of-magnitude volume" }, { value: 72, display: "Rank 4", detail: "Acceptable as third variable" }, { value: 72, display: "Account count", detail: "Scale radius by sqrt(value)" }],
            [{ value: 75, display: "Hue", detail: "Categorical hue separates 3-5 customer segments" }, { value: 75, display: "Rank 5", detail: "Effective for nominal identity" }, { value: 75, display: "Region / Tier", detail: "Keep under 6 distinct hues" }],
          ],
          summaryReadout: { label: "Safe channel budget", value: "2 pos + area + hue" },
        },
      ],
    },
  },
  {
    slug: "pre-attentive-visual-popout",
    term: "Pre-attentive attributes & visual pop-out",
    aka: ["pre-attentive processing", "visual pop-out", "attentional highlight", "gray plus accent"],
    domain: "data-visualization",
    short: "Use one high-contrast pre-attentive cue like accent color against muted gray so the key data point pops out in under 250 ms.",
    definition: "Pre-attentive attributes such as hue, luminance, size, orientation, and spatial enclosure are detected by early visual cortex in under 250 milliseconds before conscious serial scanning begins. Visual pop-out works only when a single target feature stands out against a quiet baseline, such as one saturated accent series over muted neutral gray competitors. Combining two or more competing features forces slow conjunction search where scan time scales linearly with the number of marks.",
    voiceLineage: {
      primaryVoice: "Tamara Munzner · Visual Channels",
      voiceId: "tufte-munzner-viz",
      traditionNote: "A perceptual attention discipline that treats visual salience as a scarce budget, reserving bright color and bold weight for the focal insight rather than every series.",
    },
    typicalValues: [
      "Pre-attentive detection latency: < 200-250 ms independent of distractor count",
      "Focal highlight budget: 1 primary accent hue (or 2 contrasting) against muted neutral grays",
      "Safe categorical pop-out ceiling: <= 1-2 highlighted targets per view",
    ],
    implementationNotes: [
      "Start every chart in muted gray and add saturated accent color only to the series, outlier, or cohort that answers the viewer's question.",
      "Never require viewers to search for a conjunction of two channels (such as red squares among red circles and blue squares).",
      "Pair accent hue with stroke weight or direct callout labels so the focal series still pops out in grayscale or color-vision deficiency.",
      "Dim non-selected marks during interactive hover or brushing rather than brightening every mark simultaneously.",
    ],
    antiPatterns: [
      "Coloring all 10 series in equally saturated primary hues so nothing stands out.",
      "Mixing color, shape, dash pattern, and marker size simultaneously so viewers must scan item by item.",
      "Highlighting five different callouts in bright red on one dashboard card, destroying focal hierarchy.",
      "Using animated blinking or bouncing marks to grab attention instead of clean static luminance contrast.",
    ],
    triggerPhrases: [
      "pre-attentive attributes",
      "visual pop-out",
      "highlight key series",
      "too many competing colors",
      "gray plus accent",
      "conjunction search clutter",
    ],
    companionTerms: ["cleveland-mcgill-encoding-hierarchy", "action-titles-callout-hierarchy", "data-color-palettes-viridis"],
    relatedTerms: ["small-multiples-vs-spaghetti", "data-ink-ratio-chartjunk", "visual-hierarchy-squint-test", "gestalt-proximity-common-region"],
    promptRule: "Default background series to muted gray and apply a single pre-attentive accent cue to the focal mark so readers spot the signal in under 250 ms.",
    promptAvoid: "assigning equally saturated colors to every series or forcing conjunction search across competing visual attributes.",
    demoConfig: {
      archetype: "architecture-tradeoff-dial",
      caption: "Choose how a chart guides attention across 12 series; single-accent pop-out wins whenever instant focal detection and executive scannability matter.",
      axes: ["Instant pop-out", "Multi-series lookup", "Colorblind safety", "Low cognitive load"],
      options: [
        { id: "gray-accent", label: "Gray + single accent", scores: [96, 55, 92, 95], bestFor: "Narrative charts spotlighting one target series or anomaly", avoidWhen: "Readers must identify every individual series equally" },
        { id: "small-mult-accent", label: "Small multiples + highlight", scores: [82, 92, 94, 84], bestFor: "Comparing all 8-12 series individually with shared baseline context", avoidWhen: "Canvas height is severely constrained to one compact KPI strip" },
        { id: "shape-hue", label: "Redundant hue + marker", scores: [74, 80, 96, 68], bestFor: "3-5 peer categories in monochrome print or high-a11y reports", avoidWhen: "More than 5 categories turn markers into conjunction search" },
        { id: "all-rainbow", label: "All-saturated palette", scores: [20, 48, 25, 22], bestFor: "Never recommended for analytical encoding", avoidWhen: "Any chart where viewers need clear hierarchy or colorblind clarity" },
      ],
      presets: [
        { id: "exec-spotlight", label: "Spotlight 1 outlier in board deck", recommendedOptionId: "gray-accent", rationale: "Muted gray background lets the single focal series pop out pre-attentively with minimal load." },
        { id: "compare-all", label: "Inspect all 10 regional trajectories", recommendedOptionId: "small-mult-accent", rationale: "Faceting eliminates overlap so every series is readable while keeping highlight context." },
        { id: "print-a11y", label: "Print-safe 4-cohort comparison", recommendedOptionId: "shape-hue", rationale: "Double-encoding hue with distinct marker shapes maximizes accessibility without clutter at N <= 4." },
      ],
    },
  },
  {
    slug: "data-ink-ratio-chartjunk",
    term: "Data-ink ratio",
    aka: ["chartjunk", "decluttering charts", "non-data ink", "data-ink discipline", "editorial infographics", "direct chart labeling"],
    domain: "data-visualization",
    short: "Give most of a chart's ink to data by removing 3D effects, heavy grids, extra borders and decorative clutter.",
    definition: "Edward Tufte defined the data-ink ratio as the share of a graphic's ink that shows non-redundant data, as opposed to frames, heavy gridlines, gradients and other decoration. Marks that neither show data nor clarify structure compete with the signal and slow reading. Decluttering removes enclosing boxes, fades gridlines into faint guides, drops redundant labels or axes and lets white space frame the data. On slides and in editorial charts it also means labeling series directly, coloring only the focal series and stating the takeaway in the title.",
    voiceLineage: {
      primaryVoice: "Edward Tufte · Quantitative Graphics",
      voiceId: "tufte-munzner-viz",
      traditionNote: "Tufte's foundational minimalism standard that treats every non-data line, border, and gradient as visual tax to be erased unless it earns its place by improving legibility.",
    },
    typicalValues: ["Gridlines: light neutral gray at about 6–15% opacity, usually horizontal only, or omitted when direct labels exist", "Chart borders: remove top and right spines; avoid heavy drop shadows and 3D bevels", "Redundancy check: never print both full y-axis ticks and value labels on every bar without purpose", "Color: 1 focal series in the accent color, comparison peers in muted gray"],
    implementationNotes: ["Strip top and right spines, dark plot backgrounds, drop shadows and 3D extrusions by default in chart themes.", "Keep needed gridlines as thin hairlines behind the data, and remove the y-axis when direct bar labels already give every figure.", "Label bars and line ends directly instead of using a remote legend, and gray out non-focal series.", "On slides, write a takeaway title ('Retention jumped 14 pts after onboarding v2'), not a topic label ('Retention Chart').", "Keep useful context: clear units, zero baselines on bar charts, consistent axis intervals, target lines, short annotations and tabular numerals."],
    antiPatterns: ["Rendering 3D bars, tilted or beveled pies, or glossy gradients that distort values and add no information.", "Drawing dark grid cages and thick borders around every chart, or pasting raw spreadsheet gridlines and 5-decimal labels onto a slide.", "Coloring eight line series in eight rainbow hues with a detached legend.", "Truncating a bar chart's y-axis so a 3% difference looks like a collapse.", "Over-stripping until axis units, scale baselines or meaningful reference lines are gone."],
    triggerPhrases: ["data-ink ratio", "remove chartjunk", "declutter chart", "heavy gridlines", "3d bar chart", "slide deck chart clutter", "direct label vs legend", "highlight one chart series"],
    companionTerms: ["direct-labeling-vs-legends", "action-titles-callout-hierarchy", "table-design-craft-tabular-numerals"],
    relatedTerms: ["cleveland-mcgill-encoding-hierarchy", "bullet-graphs-sparklines-kpis", "pre-attentive-visual-popout", "visual-hierarchy-squint-test"],
    promptRule: "Remove 3D effects, heavy borders and redundant labels; mute gridlines, label series directly, color one focal series and keep units, zero baselines and reference lines. On slides, use a takeaway title.",
    promptAvoid: "dark grid cages, drop shadows, rainbow palettes with remote legends and truncated bar baselines.",
    demoConfig: {
      archetype: "eval-rubric-grader",
      caption: "Audit two chart specs against data-ink hygiene: stripping 3D chrome, dark grid cages, and duplicate labels restores immediate signal clarity.",
      strictModeToggleLabel: "Enforce strict Tufte minimalism (require direct labels or muted hairlines)",
      cases: [
        {
          id: "cluttered-3d-bars",
          prompt: "Quarterly revenue bar chart for executive deck",
          outputExcerpt: "3D beveled gradient bars inside a black border box with dark horizontal+vertical gridlines, full y-axis ticks, AND bold value labels on all 8 bars plus a bottom legend for the single series.",
          rubricChecks: [
            { criterion: "No 3D extrusion, bevels, or decorative gradients", humanPass: false, judgePass: false, failureMode: "3D perspective distorts bar height" },
            { criterion: "Muted hairlines or removed grid cage", humanPass: false, judgePass: true, failureMode: "Dark full grid cage competes with bars" },
            { criterion: "No redundant single-series legend or duplicate axis+labels", humanPass: false, judgePass: false, failureMode: "Single-series legend wastes space" },
            { criterion: "Clear units and baseline preserved", humanPass: true, judgePass: true },
          ],
        },
        {
          id: "decluttered-direct-bars",
          prompt: "Quarterly revenue bar chart for executive deck (revised)",
          outputExcerpt: "Flat 2D bars on a zero baseline with no top/right border, no legend, direct tabular labels above each bar, y-axis omitted, and one subtle dashed target line at $12M.",
          rubricChecks: [
            { criterion: "No 3D extrusion, bevels, or decorative gradients", humanPass: true, judgePass: true },
            { criterion: "Muted hairlines or removed grid cage", humanPass: true, judgePass: true },
            { criterion: "No redundant single-series legend or duplicate axis+labels", humanPass: true, judgePass: true },
            { criterion: "Clear units and baseline preserved", humanPass: true, judgePass: true },
          ],
        },
      ],
    },
  },
  {
    slug: "lie-factor-area-distortion",
    term: "Lie factor",
    aka: ["area scaling error", "radius vs area scaling", "graphical distortion"],
    domain: "data-visualization",
    short: "Keep visual effect size proportional to data change (Lie Factor near 1.0) by scaling bubble and pictogram area, never radius.",
    definition: "Tufte's Lie Factor is the ratio of the size of an effect shown in a graphic to the true size of the effect in the data, with honest charts staying within 0.95 to 1.05. The most common violation scales a circle's radius or a pictogram's height linearly with a metric, which squares the rendered area so a 2x data increase (+100%) looks 4x larger (+300% area, Lie Factor = 300% / 100% = 3.0) and a 3D sphere cubes it to 8x (+700%, Lie Factor = 7.0). Always map data values to area by setting radius proportional to the square root of the value.",
    voiceLineage: {
      primaryVoice: "Edward Tufte · Graphical Integrity",
      voiceId: "tufte-munzner-viz",
      traditionNote: "Tufte's quantitative integrity metric that exposes visual exaggeration whenever rendered geometric area or height grows faster than the underlying numbers.",
    },
    typicalValues: [
      "Honest Lie Factor tolerance: 0.95 to 1.05 (exact ideal = 1.00)",
      "Radius scaling formula for circles: r = k * sqrt(value / pi)",
      "Linear radius bug on 2x data increase yields 4x visual area (Lie Factor = 3.0 on % change)",
    ],
    implementationNotes: [
      "Use sqrt scales (such as D3 scaleSqrt) whenever mapping numeric values to circle radius or square side length.",
      "Avoid scaling two-dimensional icons or illustrations proportionally in both width and height; use repeated unit icons (isotypes) instead.",
      "Never apply 3D perspective tilt to pies, bars, or bubbles because foreshortening inflates foreground marks.",
      "Verify rendered pixel ratios between minimum and maximum marks against the actual numeric ratio before shipping.",
    ],
    antiPatterns: [
      "Mapping metric value directly to SVG circle r attribute instead of sqrt(value).",
      "Scaling a pictorial icon (like an oil barrel or dollar bill) in both height and width to represent a 1D count.",
      "Using 3D tilted pie charts whose front slices appear 30-50% larger than equal-value back slices.",
      "Truncating bubble minimums to an arbitrary huge floor radius so zero and small values look identical.",
    ],
    triggerPhrases: [
      "lie factor",
      "radius vs area scaling",
      "bubble size distortion",
      "proportional area",
      "pictogram scaling bug",
      "scale circle by sqrt",
    ],
    companionTerms: ["cleveland-mcgill-encoding-hierarchy", "zero-baseline-truncated-axis", "dual-axis-distortion-indexed-scale"],
    relatedTerms: ["choropleth-area-bias-cartograms", "part-to-whole-encodings", "scatterplots-overplotting-mitigation", "optical-alignment-vs-geometric"],
    promptRule: "Maintain a Lie Factor between 0.95 and 1.05 by scaling 2D mark radii with sqrt(value) and avoiding 3D perspective distortion.",
    promptAvoid: "mapping values linearly to circle radius or scaling pictograms in two dimensions for one-dimensional numbers.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "Scaling circle radius linearly turns a 2x and 4x revenue increase into 4x and 16x visual area; scaling by sqrt(value) restores Lie Factor 1.00.",
      leftTable: {
        name: "region_revenue",
        columns: ["region", "revenue_m", "ratio_vs_west"],
        rows: [
          ["West", 10, "1.0x"],
          ["Central", 20, "2.0x"],
          ["East", 40, "4.0x"],
        ],
      },
      modes: [
        {
          id: "radius-bug",
          label: "Linear radius (r = v)",
          sqlSnippet: "SELECT region, revenue_m,\n  revenue_m AS radius_px,\n  ROUND(PI() * POWER(revenue_m, 2)) AS area_px2,\n  ROUND(POWER(revenue_m / 10.0, 2), 1) AS visual_ratio\nFROM region_revenue;",
          outputColumns: ["region", "radius_px", "area_px2", "visual_ratio", "lie_factor"],
          outputRows: [
            ["West", 10, 314, "1.0x", "1.00"],
            ["Central", 20, 1257, "4.0x", "3.00"],
            ["East", 40, 5027, "16.0x", "5.00"],
          ],
          status: "error",
          metricReadout: { label: "Max Lie Factor", value: "5.00", delta: "4x data looks 16x larger" },
          highlightRows: [1, 2],
        },
        {
          id: "sqrt-area",
          label: "Area-honest (r = k*sqrt(v))",
          sqlSnippet: "SELECT region, revenue_m,\n  ROUND(10 * SQRT(revenue_m / 10.0), 1) AS radius_px,\n  ROUND(PI() * POWER(10 * SQRT(revenue_m / 10.0), 2)) AS area_px2,\n  ROUND(revenue_m / 10.0, 1) AS visual_ratio\nFROM region_revenue;",
          outputColumns: ["region", "radius_px", "area_px2", "visual_ratio", "lie_factor"],
          outputRows: [
            ["West", 10.0, 314, "1.0x", "1.00"],
            ["Central", 14.1, 628, "2.0x", "1.00"],
            ["East", 20.0, 1257, "4.0x", "1.00"],
          ],
          status: "ok",
          metricReadout: { label: "Max Lie Factor", value: "1.00", delta: "Exact area proportionality" },
          highlightRows: [2],
        },
      ],
    },
  },
  {
    slug: "zero-baseline-truncated-axis",
    term: "Zero-baseline rule (bars vs. line charts)",
    aka: ["zero baseline rule", "truncated y-axis", "non-zero axis", "bar baseline integrity"],
    domain: "data-visualization",
    short: "Anchor magnitude bars and filled areas at zero for honest length; line and dot charts may zoom with clear range labels.",
    definition: "Magnitude bars and filled areas encode values by distance from zero, so truncating the value axis exaggerates differences. Floating range bars span two endpoints and need no zero anchor. Line charts, scatterplots, and dot plots encode values via spatial position rather than filled length, so starting at a non-zero baseline is valid when data fluctuates within a narrow band far above zero (such as body temperature or stock prices) provided the axis range is clearly labeled. Never apply a blanket zero-always rule to lines that flattens real variation, and never truncate magnitude bars.",
    voiceLineage: {
      primaryVoice: "Alberto Cairo · Graphical Honesty",
      voiceId: "tufte-munzner-viz",
      traditionNote: "A scale-integrity distinction separating length-encoded marks that require a strict zero anchor from position-encoded marks that benefit from domain-appropriate framing.",
    },
    typicalValues: [
      "Magnitude bars, columns and stacked areas: include zero and the full range of values",
      "Line charts and Cleveland dot plots: non-zero y-axis allowed when zero is uninformative and range is prominent",
      "Alternative for small changes on large totals: plot period-over-period delta bars anchored at zero",
    ],
    implementationNotes: [
      "Include zero and all data values in the value axis domain for magnitude bars and areas. Allow negative values below zero.",
      "Switch from bars to a dot plot or line chart when meaningful movement occurs in a narrow band like 97.5% to 99.8% uptime.",
      "Add an explicit y-axis range subtitle or subtle axis break annotation whenever a line chart starts above zero.",
      "Plot signed delta bars (change vs prior period) anchored at zero when stakeholders need to inspect small percentage shifts cleanly.",
    ],
    antiPatterns: [
      "Truncating a bar chart y-axis at 90% so 94% looks four times as tall as 91%.",
      "Using jagged zigzag break marks inside bar columns to cram an outlier onto a truncated bar scale.",
      "Forcing a line chart of 99.1% to 99.9% SLA uptime down to zero so every outage disappears into a flat ceiling line.",
      "Zooming a line chart's y-axis so tightly around noise that normal 0.1% variance looks like a crash.",
    ],
    triggerPhrases: [
      "zero baseline",
      "truncated y-axis",
      "start y axis at zero",
      "misleading bar chart",
      "non-zero line chart",
      "axis truncation",
    ],
    companionTerms: ["lie-factor-area-distortion", "dual-axis-distortion-indexed-scale", "aspect-ratio-banking-45-degrees"],
    relatedTerms: ["cleveland-mcgill-encoding-hierarchy", "logarithmic-vs-linear-scales", "slopegraphs-dumbbell-connected-dots", "waterfall-bridge-decomposition", "stacked-bar-chart"],
    promptRule: "Anchor magnitude bars and filled areas at zero without clipping negative values, and switch to a clearly labeled line, dot, or zero-anchored delta chart when showing narrow non-zero ranges.",
    promptAvoid: "truncating the value axis of magnitude bars or flattening high-baseline line trends down to an uninformative zero.",
    demoConfig: {
      archetype: "architecture-tradeoff-dial",
      caption: "Match baseline policy to mark geometry: magnitude bars require zero for honest length, whereas narrow-range metrics belong on a zoomed line or zero-anchored delta chart.",
      axes: ["Length honesty", "Small-delta visibility", "Executive clarity", "Zero-context preservation"],
      options: [
        { id: "zero-bar", label: "Zero-baseline bar chart", scores: [98, 42, 92, 98], bestFor: "Comparing total magnitudes where relative share of total matters", avoidWhen: "All values sit between 98% and 99.5% and small shifts matter" },
        { id: "zoomed-line", label: "Zoomed line / dot plot", scores: [78, 95, 84, 52], bestFor: "Tracking narrow-range time series like uptime, latency, or temperature", avoidWhen: "Using filled bars or stacked areas instead of position marks" },
        { id: "delta-bar", label: "Zero-anchored delta bars", scores: [96, 90, 86, 65], bestFor: "Highlighting small period-over-period gains and losses honestly", avoidWhen: "Viewers also need to read the raw absolute level at a glance" },
        { id: "small-mult-ref", label: "Dual panel (total + delta)", scores: [94, 88, 72, 94], bestFor: "Board reviews requiring both absolute scale and fine movement", avoidWhen: "Tight card space allows only a single compact visual" },
      ],
      presets: [
        { id: "totals-compare", label: "Compare regional revenue totals", recommendedOptionId: "zero-bar", rationale: "Bar lengths stay proportional to total revenue with immediate executive clarity." },
        { id: "uptime-sla", label: "Track 99.1%-99.9% uptime SLA", recommendedOptionId: "zoomed-line", rationale: "Position marks zoom cleanly into the meaningful band without violating bar length honesty." },
        { id: "wow-change", label: "Show +/- 1.5% margin shift", recommendedOptionId: "delta-bar", rationale: "Zero-anchored change bars expose small directional deltas while preserving strict length proportionality." },
      ],
    },
  },
  {
    slug: "dual-axis-distortion-indexed-scale",
    term: "Dual-axis chart",
    aka: ["dual y-axis chart", "spurious dual-axis correlation", "indexed base-100 chart", "two-axis trap"],
    domain: "data-visualization",
    short: "Avoid arbitrary dual y-axes that fake crossings; use base-100 indexing, stacked small multiples, or a scatterplot.",
    definition: "A dual-axis chart plots two series with different units or scales on opposing left and right y-axes, allowing the author to manufacture fake intersections, exaggerate divergence, or imply spurious correlation merely by sliding the two axis bounds. Because human perception reads line crossings and parallel slopes as real equivalence, readers unconsciously compare heights across incompatible scales. Replace dual axes with stacked vertically aligned small multiples, a base-100 indexed chart for relative growth, or a connected scatterplot for direct correlation.",
    voiceLineage: {
      primaryVoice: "Alberto Cairo · Truthful Charts",
      voiceId: "tufte-munzner-viz",
      traditionNote: "A strict graphical honesty rule against independent dual y-axes whose arbitrary scaling ranges can turn any two unrelated time series into a convincing fake story.",
    },
    typicalValues: [
      "Indexed base-100 formula: indexed_t = 100 * (value_t / value_t0)",
      "Acceptable dual-axis exception: strictly locked mathematical conversion (Celsius / Fahrenheit or USD / EUR at fixed rate)",
      "Preferred alternative for 2 different units: 2 vertically stacked panels sharing one x-axis",
    ],
    implementationNotes: [
      "Stack two single-axis panels sharing a synchronized x-axis whenever comparing metrics with different units like traffic and conversion rate.",
      "Rebase series to 100 at a shared start date when comparing relative growth rates across disparate magnitudes.",
      "Use a scatterplot (or connected scatterplot) when the real question is whether metric X correlates with metric Y.",
      "Allow a second y-axis only for an exact 1-to-1 unit conversion of the same plotted series (such as meters and feet).",
    ],
    antiPatterns: [
      "Plotting revenue in dollars on the left axis and headcount or conversion rate on the right axis to force lines to cross.",
      "Rescaling the secondary y-axis range independently until an unrelated trend appears to match the primary series.",
      "Relying on tiny color-coded axis titles to excuse readers misreading which line belongs to which side.",
      "Combining dual y-axes with cumulative totals on one side and daily rates on the other.",
    ],
    triggerPhrases: [
      "dual y-axis",
      "two y axes",
      "secondary axis chart",
      "spurious line crossing",
      "indexed base 100",
      "compare two different units",
    ],
    companionTerms: ["zero-baseline-truncated-axis", "small-multiples-vs-spaghetti", "logarithmic-vs-linear-scales"],
    relatedTerms: ["lie-factor-area-distortion", "scatterplots-overplotting-mitigation", "aspect-ratio-banking-45-degrees", "avg-of-averages-simpson-sql"],
    promptRule: "Replace independent dual y-axes with vertically stacked shared-x panels, base-100 indexed normalization, or a scatterplot.",
    promptAvoid: "overlaying two unrelated units on independent left and right y-axes whose crossings are artifacts of scale choice.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "Raw dual axes can make two series cross anywhere depending on axis bounds; indexing both series to Base 100 at Q1 compares growth rates honestly on one shared axis.",
      leftTable: {
        name: "quarterly_growth",
        columns: ["quarter", "signups", "arr_usd"],
        rows: [
          ["Q1", 1000, 500000],
          ["Q2", 1200, 550000],
          ["Q3", 1500, 600000],
          ["Q4", 1800, 625000],
        ],
      },
      modes: [
        {
          id: "arbitrary-dual",
          label: "Arbitrary Dual-Axis Bounds",
          sqlSnippet: "-- Left axis: 0..2000 signups | Right axis: 450k..650k ARR\n-- Shifting right-axis floor makes ARR appear to outpace signups\nSELECT quarter, signups, arr_usd,\n  ROUND((signups / 2000.0) * 100) AS left_height_pct,\n  ROUND(((arr_usd - 450000) / 200000.0) * 100) AS right_height_pct\nFROM quarterly_growth;",
          outputColumns: ["quarter", "left_height_pct", "right_height_pct", "visual_illusion"],
          outputRows: [
            ["Q1", "50%", "25%", "ARR looks far behind"],
            ["Q2", "60%", "50%", "Lines converge"],
            ["Q3", "75%", "75%", "Fake crossing at Q3"],
            ["Q4", "90%", "88%", "ARR looks nearly equal"],
          ],
          status: "error",
          metricReadout: { label: "Visual distortion", value: "Fake Q3 crossover", delta: "Artifact of 450k axis floor" },
          highlightRows: [2, 3],
        },
        {
          id: "indexed-base-100",
          label: "Base-100 Indexed Scale",
          sqlSnippet: "WITH base AS (SELECT signups AS s0, arr_usd AS a0 FROM quarterly_growth WHERE quarter = 'Q1')\nSELECT q.quarter,\n  ROUND(100.0 * q.signups / b.s0, 1) AS signups_idx,\n  ROUND(100.0 * q.arr_usd / b.a0, 1) AS arr_idx,\n  ROUND(100.0 * (q.signups / b.s0 - q.arr_usd / b.a0), 1) AS growth_gap_pts\nFROM quarterly_growth q CROSS JOIN base b;",
          outputColumns: ["quarter", "signups_idx", "arr_idx", "growth_gap_pts"],
          outputRows: [
            ["Q1", 100.0, 100.0, 0.0],
            ["Q2", 120.0, 110.0, 10.0],
            ["Q3", 150.0, 120.0, 30.0],
            ["Q4", 180.0, 125.0, 55.0],
          ],
          status: "ok",
          metricReadout: { label: "Q4 growth gap", value: "+55 index pts", delta: "Signups +80% vs ARR +25%" },
          highlightRows: [3],
        },
      ],
    },
  },
  {
    slug: "logarithmic-vs-linear-scales",
    term: "Logarithmic vs. linear scales",
    aka: ["log scale", "multiplicative scale", "semi-log chart", "symlog transformation"],
    domain: "data-visualization",
    short: "Use log scales with lines or dots for multiplicative growth and multi-order spans; never draw bars or hide zeros.",
    definition: "Linear scales give equal visual distance to equal additive differences, whereas logarithmic scales give equal distance to equal multiplicative ratios so constant percentage growth renders as a straight line and 2x equals 0.5x symmetrically. Log scales prevent heavy-tailed distributions or multi-order-of-magnitude spans from squashing 95% of data onto the bottom pixel. Because log(0) and negative numbers are undefined, log charts must never draw bars from zero, must label tick powers clearly (1, 10, 100), and should use symlog or signed transforms when zeros exist.",
    voiceLineage: {
      primaryVoice: "Claus Wilke · Coordinate Scales",
      voiceId: "tufte-munzner-viz",
      traditionNote: "Wilke's scale-selection guidance emphasizing that log axes turn multiplicative ratios into additive visual geometry while requiring explicit tick labeling and non-bar marks.",
    },
    typicalValues: [
      "Switch to log10 when data spans >= 2-3 orders of magnitude (e.g., 10 to 100,000)",
      "Use base-2 log ticks (1x, 2x, 4x, 8x) for fold-change ratios and doubling-time comparisons",
      "Use dots or lines on log scales; never bars (bar length from zero is undefined on log axes)",
    ],
    implementationNotes: [
      "Annotate log axes prominently in both the axis title and subtitle so non-technical readers do not misread curved flattening as stagnation.",
      "Use round base-10 (1, 10, 100) or base-2 (0.5x, 1x, 2x, 4x) ticks with optional minor log gridlines to signal non-linear spacing visually.",
      "Switch to dots or lines rather than filled bars on log scales because bars imply a zero baseline that does not exist in log space.",
      "Handle zeros or negative values explicitly with a symlog (inverse hyperbolic sine) scale or a separated zero-bucket indicator instead of silent log(x + 1) hacks.",
    ],
    antiPatterns: [
      "Drawing bar charts on a logarithmic y-axis where bar length depends arbitrarily on where the bottom tick starts.",
      "Silently dropping zero or negative rows when applying log10 without telling the reader.",
      "Plotting exponential epidemics or multi-decade revenue on a linear scale where early 10x growth looks completely flat.",
      "Using log scales for an executive audience without explicit doubling-rate reference lines or scale callouts.",
    ],
    triggerPhrases: [
      "log scale vs linear",
      "logarithmic axis",
      "multi order of magnitude",
      "exponential growth chart",
      "zero values log scale",
      "multiplicative ratio chart",
    ],
    companionTerms: ["zero-baseline-truncated-axis", "dual-axis-distortion-indexed-scale", "scatterplots-overplotting-mitigation"],
    relatedTerms: ["power-law-heavy-tail-clt", "box-cox-variance-stabilization", "distribution-plots-bimodality", "aspect-ratio-banking-45-degrees"],
    promptRule: "Use log scales with lines or dots and explicit power ticks for multiplicative growth or multi-order spans, and never draw bars or silently drop zeros.",
    promptAvoid: "placing bars on a log axis, hiding zeros via silent filtering, or cramming 4 orders of magnitude onto a linear scale.",
    demoConfig: {
      archetype: "architecture-tradeoff-dial",
      caption: "Match coordinate scale to data mechanics: linear preserves additive totals, log10 exposes constant growth rates across orders of magnitude, and symlog preserves zeros and negatives.",
      axes: ["Additive total intuition", "Multi-decade span", "Zero & negative support", "Growth-rate slope clarity"],
      options: [
        { id: "linear", label: "Linear scale", scores: [98, 25, 98, 45], bestFor: "Budget totals, additive counts, and narrow 1-order spans", avoidWhen: "Values span 10 to 1,000,000 or comparing % growth rates" },
        { id: "log10", label: "Log-10 dot/line scale", scores: [48, 98, 15, 96], bestFor: "Strictly positive power-law metrics, latency, and compounding rates", avoidWhen: "Dataset contains zeros, negatives, or bar geometries" },
        { id: "symlog", label: "Symlog / asinh scale", scores: [58, 90, 95, 76], bestFor: "Heavy-tailed PnL or net flows spanning negatives, zero, and huge positives", avoidWhen: "Audience is unfamiliar with linear-near-zero hybrid ticks" },
        { id: "indexed-pct", label: "Linear % growth rate", scores: [75, 65, 88, 92], bestFor: "Executive decks comparing YoY growth rates without teaching log ticks", avoidWhen: "Readers also need to see raw magnitude differences" },
      ],
      presets: [
        { id: "budget-share", label: "Quarterly spend across 5 teams", recommendedOptionId: "linear", rationale: "Additive dollar totals stay intuitive on a linear zero-anchored axis." },
        { id: "latency-tail", label: "p50 to p99.99 API latency (5 ms-20 s)", recommendedOptionId: "log10", rationale: "Strictly positive data spanning 4 orders of magnitude becomes readable on a log10 line/dot plot." },
        { id: "pnl-skew", label: "Net customer PnL (-$50k to +$5M)", recommendedOptionId: "symlog", rationale: "Symlog preserves zero and negative losses while compressing multi-order positive tails." },
      ],
    },
  },
  {
    slug: "aspect-ratio-banking-45-degrees",
    term: "Aspect ratio & banking to 45 degrees",
    aka: ["banking to 45 degrees", "chart aspect ratio", "slope perception distortion", "golden ratio chart"],
    domain: "data-visualization",
    short: "Bank line chart slopes near 45 degrees via aspect ratio so trends are neither flattened nor pinched into cliffs.",
    definition: "Human visual perception judges differences between line slopes most accurately when the average absolute slope orientation sits near 45 degrees, a principle William Cleveland called banking to 45 degrees. Stretching a line chart into a tall narrow column exaggerates minor wiggles into terrifying cliffs, while flattening it into a wide ultra-thin ribbon hides steep regime changes. Tuning aspect ratio deliberately—or computing median absolute slope banking—makes trend acceleration and asymmetry immediately legible.",
    voiceLineage: {
      primaryVoice: "Edward Tufte · Slope Perception",
      voiceId: "tufte-munzner-viz",
      traditionNote: "A geometric design rule uniting Cleveland's slope-perception research with Tufte's proportion standards so chart dimensions reveal structure instead of exaggerating or erasing slopes.",
    },
    typicalValues: [
      "Target average absolute slope orientation: ~45 degrees (slope angle 35-55 deg)",
      "General time-series desktop default: 1.5:1 to 2.2:1 width-to-height ratio (wider for long cyclical series)",
      "Seasonal cycle series (e.g., 10+ years of monthly data): wider 3:1 to 4:1 ratio exposes rise vs fall asymmetry",
    ],
    implementationNotes: [
      "Inspect a line chart at two candidate aspect ratios whenever slope asymmetry (fast rise vs slow decay) is analytically important.",
      "Avoid arbitrary card-grid CSS stretching that forces a 10-year time series into a tall 1:2 mobile-style tower.",
      "Keep aspect ratios identical across every panel in a small-multiples grid so slopes are directly comparable.",
      "Use a wide landscape container (e.g., 3:1) for cyclical waveforms like sunspots or weekly seasonality so each cycle banks near 45 degrees.",
    ],
    antiPatterns: [
      "Letting a responsive flexbox container stretch a chart to arbitrary full viewport width while locking height to 120 px.",
      "Squeezing a volatile time series into a narrow tall box so every 3% dip looks like a vertical cliff.",
      "Changing aspect ratio across side-by-side comparison panels, making identical growth rates appear different.",
      "Applying a rigid 16:9 ratio to every chart regardless of series length, periodicity, or slope density.",
    ],
    triggerPhrases: [
      "banking to 45 degrees",
      "chart aspect ratio",
      "stretched line chart",
      "slope perception",
      "chart looks too flat",
      "exaggerated steep slope",
    ],
    companionTerms: ["zero-baseline-truncated-axis", "small-multiples-vs-spaghetti", "responsive-visualization-mobile-reflow"],
    relatedTerms: ["cleveland-mcgill-encoding-hierarchy", "slopegraphs-dumbbell-connected-dots", "bullet-graphs-sparklines-kpis", "layout-shift-aspect-ratio-reservation"],
    promptRule: "Choose line-chart aspect ratios so typical segment slopes center near 45 degrees, and lock identical aspect ratios across small multiples.",
    promptAvoid: "letting arbitrary layout containers squash trends flat or pinch minor variance into vertical cliffs.",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "The same 8-year monthly demand series looks noisy in a narrow box and flat in a ribbon; banking near 45 degrees exposes the fast ramp vs slow seasonal decay.",
      rowLabels: ["Monthly cyclical series", "Steady 18-mo SaaS growth", "Daily alert spike log"],
      colLabels: ["Aspect ratio", "Median slope", "Asymmetry legibility"],
      colorScale: "status",
      modes: [
        {
          id: "unbanked-grid",
          label: "Arbitrary 1:1 Dashboard Card",
          cells: [
            [{ value: 35, display: "1.0 : 1", detail: "Tall square card crams 96 monthly cycles horizontally", state: "warn" }, { value: 30, display: "79 deg", detail: "Near-vertical spikes hide rise vs fall differences", state: "warn" }, { value: 25, display: "Poor", detail: "Cycles collapse into indistinguishable vertical teeth", state: "warn" }],
            [{ value: 65, display: "1.0 : 1", detail: "Slightly too tall for steady growth" }, { value: 62, display: "64 deg", detail: "Modest 4% MoM lift looks artificially steep" }, { value: 65, display: "Fair", detail: "Inflection point harder to judge" }],
            [{ value: 40, display: "1.0 : 1", detail: "Narrow timeline compresses multi-week incidents", state: "warn" }, { value: 35, display: "82 deg", detail: "All incidents look identical", state: "warn" }, { value: 30, display: "Poor", detail: "Recovery slope obscured", state: "warn" }],
          ],
          summaryReadout: { label: "Avg slope deviation from 45°", value: "+30 deg" },
        },
        {
          id: "banked-45",
          label: "Banked Near 45 Degrees",
          cells: [
            [{ value: 94, display: "3.4 : 1", detail: "Wide landscape frame opens up each seasonal wave" }, { value: 95, display: "44 deg", detail: "Optimal perceptual angle for slope comparison" }, { value: 96, display: "High", detail: "Fast Q4 surge vs gradual Q1 taper immediately clear" }],
            [{ value: 92, display: "1.8 : 1", detail: "Balanced rectangular frame for 18-point trend" }, { value: 93, display: "46 deg", detail: "Growth acceleration reads accurately" }, { value: 92, display: "High", detail: "Rate change after launch pops out" }],
            [{ value: 90, display: "2.8 : 1", detail: "Horizontal breathing room separates incident duration" }, { value: 91, display: "43 deg", detail: "Decay tail clearly distinguishable from onset" }, { value: 92, display: "High", detail: "MTTR recovery slope readable at a glance" }],
          ],
          summaryReadout: { label: "Avg slope deviation from 45°", value: "±1.7 deg" },
        },
      ],
    },
  },
  {
    slug: "direct-labeling-vs-legends",
    term: "Direct labeling vs. separate legends",
    aka: ["direct labeling", "end-of-line labels", "legend eye movement", "integrated labels"],
    domain: "data-visualization",
    short: "Place series labels directly on lines or bars to eliminate eye-movement ping-pong back to a detached legend.",
    definition: "A separate legend forces readers to hold a color or dash pattern in working memory, scan away from the data to decode it, and track back to the right line—an error-prone ping-pong loop that breaks down completely for color-vision-deficient viewers. Direct labeling places concise series names and endpoint values directly beside line ends, bar tips, or clusters using Gestalt proximity so identification is instantaneous. Reserve separate legends for continuous color ramps, dense multi-panel shared encodings, or heavily overlapping clusters where direct labels collide.",
    voiceLineage: {
      primaryVoice: "Edward Tufte · Integrated Annotation",
      voiceId: "tufte-munzner-viz",
      traditionNote: "Tufte's principle of integrating words and numbers directly into the graphic field so viewers read the data in one continuous gaze instead of decoding a separate key.",
    },
    typicalValues: [
      "Direct end-of-line labels: ideal for 1-6 series with collision-resolved vertical spacing",
      "Minimum label vertical separation: >= 12-14 px with subtle leader elbow when endpoints converge",
      "Separate legend warranted: continuous colorbars, 4+ shared small-multiple panels, or > 6 dense scatter classes",
    ],
    implementationNotes: [
      "Place colored bold series names right-aligned to the final data point of each line chart and drop the bottom legend completely.",
      "Run a simple 1D vertical relaxation solver (force-directed nudging) so converging end-of-line labels never overlap.",
      "Sort a legend's entries in the same vertical order as the final line endpoints whenever a separate legend is unavoidable.",
      "Include the unit and final value next to the direct label (e.g., Enterprise · 42%) to answer both identity and magnitude in one fixation.",
    ],
    antiPatterns: [
      "Sorting a detached legend alphabetically while lines cross into an unrelated top-to-bottom order.",
      "Keeping a single-series legend on a one-line or one-bar chart whose title already names the metric.",
      "Letting direct endpoint labels collide into unreadable overlapping text instead of running vertical nudging or faceting.",
      "Using tiny 8 px pale legend swatches that make subtle hue distinctions impossible to match back to thin 1 px lines.",
    ],
    triggerPhrases: [
      "direct labeling",
      "remove chart legend",
      "end of line labels",
      "legend hard to match",
      "label collision avoidance",
      "integrated chart labels",
    ],
    companionTerms: ["data-ink-ratio-chartjunk", "action-titles-callout-hierarchy", "responsive-visualization-mobile-reflow"],
    relatedTerms: ["pre-attentive-visual-popout", "small-multiples-vs-spaghetti", "accessible-data-visualization-a11y", "gestalt-proximity-common-region"],
    promptRule: "Label series directly at line endpoints or bar tips with collision nudging, and reserve separate legends for continuous scales or shared multi-panel keys.",
    promptAvoid: "forcing readers to bounce eyes repeatedly between thin colored lines and an alphabetically sorted detached legend.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "Detached legends force multi-step color-matching round trips that fail on close hues; direct endpoint labeling collapses decoding into a single fixation.",
      nodes: [
        { id: "spot", label: "Spot focal line", layer: "1. Gaze", defaultLatencyMs: 220 },
        { id: "scan-legend", label: "Scan detached legend", layer: "2. Lookup", defaultLatencyMs: 650 },
        { id: "match-hue", label: "Match hue in memory", layer: "3. Decode", defaultLatencyMs: 480 },
        { id: "reacquire", label: "Re-acquire line endpoint", layer: "4. Return", defaultLatencyMs: 390 },
        { id: "read-value", label: "Read label & value", layer: "5. Insight", defaultLatencyMs: 180 },
      ],
      edges: [
        { from: "spot", to: "scan-legend" },
        { from: "scan-legend", to: "match-hue" },
        { from: "match-hue", to: "reacquire" },
        { from: "reacquire", to: "read-value" },
      ],
      scenarios: [
        {
          id: "detached-legend",
          label: "Detached Alphabetical Legend",
          nodeStates: { spot: "healthy", "scan-legend": "degraded", "match-hue": "failed", reacquire: "degraded", "read-value": "degraded" },
          summaryMetric: { label: "Decode time / series", value: "1,920 ms" },
          explanation: "Viewers bounce across the canvas four times per series; colorblind readers stall on similar hue swatches.",
        },
        {
          id: "direct-labels",
          label: "Direct Endpoint Labels",
          nodeStates: { spot: "healthy", "scan-legend": "skipped", "match-hue": "skipped", reacquire: "skipped", "read-value": "healthy" },
          summaryMetric: { label: "Decode time / series", value: "400 ms" },
          explanation: "Collision-nudged labels sitting right beside each line end eliminate the legend lookup loop completely.",
        },
      ],
    },
  },
  {
    slug: "data-color-palettes-viridis",
    term: "Color palettes for data (sequential, diverging & Viridis)",
    aka: ["viridis palette", "cividis colorblind palette", "sequential vs diverging color", "okabe-ito categorical"],
    domain: "data-visualization",
    short: "Match sequential, diverging, or categorical palettes to data semantics using Viridis, Cividis, or Okabe-Ito hues.",
    definition: "Data color scales fall into three strict families: sequential ramps for ordered magnitude (low to high), diverging ramps anchored at a meaningful midpoint like zero or target (negative to neutral to positive), and categorical palettes for distinct unordered groups. Rainbow and jet colormaps fail because uneven luminance bands create fake contour cliffs and become unreadable under deuteranopia or grayscale printing. Choose perceptually uniform sequential scales (Viridis, Cividis, Magma), balanced diverging palettes (RdBu, PuOr), and colorblind-safe qualitative sets (Okabe-Ito, Paul Tol) capped at 5 to 8 categories.",
    voiceLineage: {
      primaryVoice: "Claus Wilke · Perceptual Color",
      voiceId: "tufte-munzner-viz",
      traditionNote: "Wilke's perceptual color discipline replacing ad-hoc rainbow palettes with luminance-monotonic sequential scales, zero-centered diverging ramps, and colorblind-tested categorical hues.",
    },
    typicalValues: [
      "Sequential ramps: Viridis, Cividis, Inferno, or single-hue lightness ramps (monotonic luminance)",
      "Categorical limit: <= 5-8 distinct hues (Okabe-Ito or Tol); group long tail into muted Other",
      "Color-vision deficiency prevalence: ~8% of men and ~0.5% of women (avoid red-green only pairs)",
    ],
    implementationNotes: [
      "Use Viridis or Cividis for continuous heatmaps and choropleths so perceptual steps stay uniform even when printed in black and white.",
      "Center diverging scales strictly on the meaningful neutral anchor (0%, target, or national median) with symmetric bounds.",
      "Limit categorical palettes to 5-8 hues from Okabe-Ito or Tol, and collapse remaining minor categories into neutral gray Other.",
      "Simulate deuteranopia, protanopia, and grayscale on every chart before shipping to confirm discriminability.",
    ],
    antiPatterns: [
      "Using jet or rainbow colormaps for continuous data, which inject false yellow/cyan perceptual bands.",
      "Encoding red vs green alone for positive/negative performance without luminance contrast, blue-orange alternatives, or icons.",
      "Applying a diverging palette to strictly positive data with no meaningful midpoint, or offsetting the neutral center off zero.",
      "Assigning 15 unique categorical colors to a legend where adjacent hues become indistinguishable.",
    ],
    triggerPhrases: [
      "viridis cividis palette",
      "sequential vs diverging",
      "colorblind safe chart",
      "rainbow colormap trap",
      "okabe ito palette",
      "categorical color limit",
    ],
    companionTerms: ["pre-attentive-visual-popout", "accessible-data-visualization-a11y", "choropleth-area-bias-cartograms"],
    relatedTerms: ["cleveland-mcgill-encoding-hierarchy", "oklch-perceptual-color-contrast", "wcag-contrast-non-color-cues", "high-contrast-forced-colors-mode", "heatmap"],
    promptRule: "Match sequential, diverging, or categorical palettes to data semantics using Viridis/Cividis, zero-centered diverging ramps, or <= 6-8 Okabe-Ito hues.",
    promptAvoid: "using rainbow/jet colormaps, red-green-only encodings, off-center diverging scales, or > 8 categorical hues.",
    demoConfig: {
      archetype: "architecture-tradeoff-dial",
      caption: "Choose the color family that matches your variable semantics; perceptual uniformity and colorblind safety prevent phantom patterns and unreadable categories.",
      axes: ["Ordered magnitude fidelity", "Midpoint polarity", "Nominal separation", "Colorblind & grayscale safety"],
      options: [
        { id: "viridis", label: "Viridis / Cividis sequential", scores: [98, 25, 35, 98], bestFor: "Continuous positive magnitudes, heatmaps, and density plots", avoidWhen: "Highlighting positive vs negative deviation around zero" },
        { id: "puor-div", label: "PuOr / RdBu diverging", scores: [76, 98, 42, 92], bestFor: "Variance vs target, correlations (-1..+1), and net gains/losses", avoidWhen: "Data has no meaningful neutral midpoint" },
        { id: "okabe-ito", label: "Okabe-Ito categorical (<=7)", scores: [22, 30, 98, 94], bestFor: "Unordered nominal groups like regions, channels, or product lines", avoidWhen: "Encoding ordered numeric magnitude or > 8 categories" },
        { id: "gray-blue", label: "Muted gray + single accent", scores: [45, 50, 72, 96], bestFor: "Spotlight narrative comparing 1 focal group against all peers", avoidWhen: "Readers must identify every individual category separately" },
      ],
      presets: [
        { id: "heatmap-density", label: "Continuous hourly load heatmap", recommendedOptionId: "viridis", rationale: "Monotonic luminance renders continuous density accurately in color and grayscale." },
        { id: "variance-budget", label: "YoY margin delta (-12% to +12%)", recommendedOptionId: "puor-div", rationale: "Zero-anchored diverging ramp separates gains and losses cleanly while staying colorblind-safe." },
        { id: "five-channels", label: "5 acquisition channels on line chart", recommendedOptionId: "okabe-ito", rationale: "Qualitative Okabe-Ito hues maximize separation across nominal groups without implying rank order." },
      ],
    },
  },
  {
    slug: "small-multiples-vs-spaghetti",
    term: "Small multiples (trellis / faceting) vs. spaghetti charts",
    aka: ["small multiples", "trellis chart", "faceted panels", "spaghetti line chart"],
    domain: "data-visualization",
    short: "Split tangled multi-series spaghetti lines into sorted small multiples sharing locked axes and gray peer context.",
    definition: "A spaghetti chart overlays six or more colored lines on a single plot until crossing paths become an unreadable tangle. Small multiples (also called trellis charts or faceting) replace that tangle with a compact grid of identically scaled miniature charts, one per category, often drawing the other series or an overall average as faint gray ghost lines behind each highlighted focal series. Keeping axes, aspect ratios, and sorting consistent lets eyes sweep across the grid to spot outliers and regime shifts instantaneously.",
    voiceLineage: {
      primaryVoice: "Edward Tufte · Small Multiples",
      voiceId: "tufte-munzner-viz",
      traditionNote: "Tufte's signature comparative grammar that answers the question compared to what by repeating one consistent visual design across slices of a dimension.",
    },
    typicalValues: [
      "Switch from single multi-line plot to small multiples once series count exceeds 4-5 overlapping lines",
      "Optimal grid density: 4 to 24 panels sharing locked x and y scales, sorted by meaningful metric (not alphabetically)",
      "Ghost background lines: 15-20% opacity gray behind each panel's focal series for direct peer context",
    ],
    implementationNotes: [
      "Lock identical y-axis scales across panels by default so visual heights remain comparable; flag any free-scale exception explicitly.",
      "Order panels by peak magnitude, final value, or growth rate instead of alphabetical label order so cross-panel trends emerge visually.",
      "Plot the remaining series or cohort median as faint gray ghost lines inside each panel to preserve relative benchmark context.",
      "Drop redundant inner axis titles and tick labels across grid interiors so the panels stay dense and clean.",
    ],
    antiPatterns: [
      "Plotting 12 colored regions on one overlapping line chart and expecting a hover tooltip to rescue readability.",
      "Allowing each small-multiple panel to auto-scale its own y-axis silently so a 2% blip looks as big as a 200% surge.",
      "Sorting faceted panels alphabetically so top performers and declining outliers scatter randomly across the grid.",
      "Repeating full legends, headers, and borders inside every individual facet card.",
    ],
    triggerPhrases: [
      "small multiples",
      "spaghetti chart",
      "trellis faceting",
      "too many overlapping lines",
      "faceted line chart",
      "ghost background lines",
    ],
    companionTerms: ["pre-attentive-visual-popout", "aspect-ratio-banking-45-degrees", "grammar-of-graphics-layers"],
    relatedTerms: ["direct-labeling-vs-legends", "dual-axis-distortion-indexed-scale", "dashboard-information-hierarchy", "cohort-triangle-retention-matrix"],
    promptRule: "Replace 5+ overlapping lines with sorted small multiples sharing locked axes and faint gray ghost peer lines.",
    promptAvoid: "stacking a dozen tangled colored lines onto one chart or silently auto-scaling y-axes per facet.",
    demoConfig: {
      archetype: "eval-rubric-grader",
      caption: "Compare a 10-region spaghetti line chart against sorted small multiples: locking shared scales and ghost benchmarks turns a tangle into an instant comparative grid.",
      strictModeToggleLabel: "Require shared y-axis lock and non-alphabetical panel sorting",
      cases: [
        {
          id: "ten-line-spaghetti",
          prompt: "Monthly retention across 10 acquisition channels",
          outputExcerpt: "Single 600px chart with 10 bright rainbow lines crossing repeatedly, alphabetical legend on the right, and hover tooltip required to read channel names.",
          rubricChecks: [
            { criterion: "Series separated without overlapping tangle (> 5 lines faceted)", humanPass: false, judgePass: false, failureMode: "10 crossing lines create unreadable spaghetti" },
            { criterion: "Shared y-axis scale preserved across categories", humanPass: true, judgePass: true },
            { criterion: "Meaningful sort order (by latest value or delta, not A-Z)", humanPass: false, judgePass: true, failureMode: "Alphabetical legend hides rank order" },
            { criterion: "Peer context visible without legend ping-pong", humanPass: false, judgePass: false, failureMode: "Requires hover to identify individual lines" },
          ],
        },
        {
          id: "sorted-small-multiples",
          prompt: "Monthly retention across 10 acquisition channels (faceted)",
          outputExcerpt: "2x5 grid of small multiples sorted by Month-6 retention, locked 0-100% y-axis on left column only, bold focal line over 15% opacity gray peer ghost lines, direct panel header with final %.",
          rubricChecks: [
            { criterion: "Series separated without overlapping tangle (> 5 lines faceted)", humanPass: true, judgePass: true },
            { criterion: "Shared y-axis scale preserved across categories", humanPass: true, judgePass: true },
            { criterion: "Meaningful sort order (by latest value or delta, not A-Z)", humanPass: true, judgePass: true },
            { criterion: "Peer context visible without legend ping-pong", humanPass: true, judgePass: true },
          ],
        },
      ],
    },
  },
  {
    slug: "distribution-plots-bimodality",
    term: "Distribution plots (histograms, beeswarm, violin & raincloud)",
    aka: ["raincloud plot", "beeswarm plot", "violin plot", "boxplot hides bimodality", "strip plot"],
    domain: "data-visualization",
    short: "Reveal raw spread and bimodality with histograms, beeswarms, violins, or rainclouds instead of bare boxplots.",
    definition: "Summary bars (mean plus error bar) and standard boxplots compress an entire distribution into three to five numbers, silently hiding bimodal peaks, skew, gaps, and sample-size differences—datasets with identical boxplots can have completely opposite underlying shapes. Distribution plots reveal the full empirical density: histograms and kernel density estimates show shape at large N, beeswarm and jittered strip plots expose individual points at small-to-medium N, and raincloud plots combine a half-violin, compact boxplot, and raw jittered dots in one view. Always inspect raw distribution shape before picking a parametric summary.",
    voiceLineage: {
      primaryVoice: "Claus Wilke · Visualizing Distributions",
      voiceId: "tufte-munzner-viz",
      traditionNote: "Wilke's distribution-first visualization practice showing how boxplots and dynamite bar-plus-whisker plots mask bimodality that raincloud, beeswarm, and histogram views reveal.",
    },
    typicalValues: [
      "Small N (<= 150 points per group): beeswarm or jittered strip plot showing every raw observation",
      "Medium-to-large N (> 150): raincloud plot (half-violin + boxplot + dots) or histogram with sensitivity-checked binwidth",
      "Never plot bare bar-plus-error-bar (dynamite plot) for skewed or bimodal distributions",
    ],
    implementationNotes: [
      "Overlay jittered points or a beeswarm onto boxplots whenever N per group is under ~200 so sample size and clusters stay visible.",
      "Use raincloud plots (half-density curve + compact IQR bar + raw strip) to give both statistical quartiles and full shape without clutter.",
      "Always print group sample size (n = ...) beside each distribution so readers never confuse a 5-point group with a 5,000-point group.",
      "Test multiple histogram binwidths or KDE bandwidths so narrow multimodal peaks are not smoothed away.",
    ],
    antiPatterns: [
      "Using dynamite plots (solid mean bar with single standard-error whisker) that hide skew, zero floors, and multimodality.",
      "Showing bare boxplots across groups when one group is strongly bimodal and another is unimodal with identical quartiles.",
      "Rendering full violins for tiny samples (n < 15) where kernel density smoothing invents fake smooth bell tails.",
      "Omitting sample sizes per group, allowing a 4-row outlier segment to look as robust as a 10,000-row segment.",
    ],
    triggerPhrases: [
      "boxplot hides bimodality",
      "raincloud plot",
      "beeswarm vs violin",
      "dynamite plot",
      "visualize distribution shape",
      "show raw data points",
    ],
    companionTerms: ["uncertainty-error-visualization", "aggregation-bias-binning-maup", "scatterplots-overplotting-mitigation"],
    relatedTerms: ["logarithmic-vs-linear-scales", "power-user-curve-l7", "power-law-heavy-tail-clt", "bootstrap-confidence-interval", "histogram"],
    promptRule: "Expose multimodality, skew, and sample sizes using beeswarm, histogram, or raincloud plots rather than bare mean bars or unadorned boxplots.",
    promptAvoid: "summarizing skewed or bimodal groups with dynamite mean bars or bare boxplots that conceal underlying peaks and N.",
    demoConfig: {
      archetype: "architecture-tradeoff-dial",
      caption: "Choose the distribution visual for your sample size and audience: beeswarms preserve exact small-N points, rainclouds pair shape with quartiles, and histograms scale to millions.",
      axes: ["Bimodality visibility", "Small-N point fidelity", "Large-N scalability", "Executive familiarity"],
      options: [
        { id: "raincloud", label: "Raincloud (half-violin + dots)", scores: [98, 92, 74, 68], bestFor: "Comparing 2-6 groups where shape, quartiles, and raw observations all matter", avoidWhen: "Audience needs an ultra-simple single-second KPI summary" },
        { id: "beeswarm", label: "Beeswarm strip plot", scores: [90, 98, 35, 80], bestFor: "Small-to-medium samples (n <= 150) where every point and gap counts", avoidWhen: "Thousands of observations overflow horizontal jitter space" },
        { id: "hist-kde", label: "Histogram + density rug", scores: [88, 45, 98, 92], bestFor: "Large-N continuous metrics (latency, order value) with explicit binwidth check", avoidWhen: "Comparing 6+ overlapping groups on one shared axis" },
        { id: "boxplot-only", label: "Annotated quartile boxplot", scores: [28, 35, 92, 96], bestFor: "High-density comparison of 15+ unimodal groups once shape is verified", avoidWhen: "Data may be bimodal, skewed, or small-N" },
      ],
      presets: [
        { id: "ab-bimodal", label: "Compare 3 experiment arms (n=400 each)", recommendedOptionId: "raincloud", rationale: "Rainclouds expose bimodal responder clusters alongside medians and IQRs." },
        { id: "small-cohort", label: "Inspect 45 enterprise deal cycle times", recommendedOptionId: "beeswarm", rationale: "Beeswarm displays every individual deal without overlap or fake kernel smoothing." },
        { id: "million-rows", label: "Plot 2M API latency observations", recommendedOptionId: "hist-kde", rationale: "Histograms scale effortlessly to millions of rows with high stakeholder familiarity." },
      ],
    },
  },
  {
    slug: "part-to-whole-encodings",
    term: "Part-to-whole charts",
    aka: ["part-to-whole chart", "pie chart vs bar chart", "marimekko mosaic plot", "treemap hierarchy", "pie chart"],
    domain: "data-visualization",
    short: "Use sorted horizontal bars, 100% stacked bars, Marimekko, or treemaps for shares instead of multi-slice pies.",
    definition: "Part-to-whole encodings show how individual categories sum to 100% of a total. Pie and donut charts rely on angle and arc-length perception, which works passably only for 2 to 3 slices anchored at 12 o'clock (such as a dominant 75% share) and breaks down rapidly when comparing similar slices or more than 4 categories. Sorted horizontal bar charts with percentage labels give exact aligned-length comparison, 100% stacked bars track 2 to 3 shares over time, Marimekko (mosaic) plots show joint two-variable composition, and treemaps handle nested hierarchies of 10 to 50 items.",
    voiceLineage: {
      primaryVoice: "Tamara Munzner · Part-to-Whole Marks",
      voiceId: "tufte-munzner-viz",
      traditionNote: "Munzner's mark-and-channel taxonomy explaining why aligned bar lengths beat radial pie angles for comparing shares, while treemaps and Marimekko plots earn their space on dense nested totals.",
    },
    typicalValues: [
      "Pie / donut hard ceiling: <= 2-3 slices with one clear focal share starting at 12 o'clock",
      "Stacked bar limit: <= 3-4 segments (only bottom and top segments share a flat baseline)",
      "Treemap sweet spot: 10-50 strictly positive hierarchical leaf nodes summing to one grand total",
    ],
    implementationNotes: [
      "Default to a sorted horizontal bar chart labeled with both raw value and % of total whenever exact ranking of shares matters.",
      "Place the focal segment at the bottom baseline of a stacked bar chart so its height is judged against a flat aligned zero line.",
      "Collapse long-tail categories under 3-5% into a single muted Other bar or slice so small slivers never crowd labels.",
      "Use a Marimekko chart only when both column width (group total) and vertical segment share are essential and directly labeled.",
    ],
    antiPatterns: [
      "Rendering a 10-slice pie or donut chart with spider-web leader lines and tiny indistinguishable wedges.",
      "Putting two pie charts side by side to compare before-and-after composition instead of a slopegraph or grouped bar chart.",
      "Using a 100% stacked bar chart with 9 rainbow segments where middle slices float on shifting baselines.",
      "Including negative values inside a treemap or pie chart where geometric area cannot represent negative numbers.",
    ],
    triggerPhrases: [
      "pie chart vs bar chart",
      "part to whole chart",
      "donut chart trap",
      "marimekko mosaic chart",
      "treemap vs stacked bar",
      "composition breakdown chart",
    ],
    companionTerms: ["cleveland-mcgill-encoding-hierarchy", "waterfall-bridge-decomposition", "slopegraphs-dumbbell-connected-dots"],
    relatedTerms: ["lie-factor-area-distortion", "data-color-palettes-viridis", "direct-labeling-vs-legends", "sankey-alluvial-flow-diagrams", "stacked-bar-chart"],
    promptRule: "Default part-to-whole comparisons to sorted horizontal bars (or treemaps for dense hierarchies), limiting pies and stacked bars to <= 3-4 clean segments.",
    promptAvoid: "building 8-slice pie/donut charts, side-by-side pie comparisons, or deep multi-segment stacked bars with floating middle baselines.",
    demoConfig: {
      archetype: "tree-hierarchy-split",
      caption: "Part-to-whole structures must reconcile cleanly to 100%: a hierarchical treemap or sorted bar breakdown sums transparently, whereas a 12-slice pie obscures exact shares.",
      modes: [
        {
          id: "treemap-reconciled",
          label: "Hierarchical Revenue Mix ($100M)",
          root: {
            label: "Total ARR",
            value: "$100M",
            children: [
              {
                label: "Enterprise",
                value: "$52M",
                badge: "52% · top",
                children: [
                  { label: "North America", value: "$34M" },
                  { label: "EMEA", value: "$18M" },
                ],
              },
              {
                label: "Mid-Market",
                value: "$31M",
                badge: "31%",
                children: [
                  { label: "North America", value: "$21M" },
                  { label: "EMEA", value: "$10M" },
                ],
              },
              {
                label: "Self-Serve",
                value: "$17M",
                badge: "17%",
              },
            ],
          },
          reconciliationNote: "Every segment is strictly positive and sums cleanly to $100M; bars or a 2-level treemap preserve exact hierarchy without sliver chaos.",
        },
        {
          id: "pie-trap",
          label: "12-Slice Pie Anti-Pattern",
          rollup: "none",
          root: {
            label: "12-Slice Pie (angle-encoded)",
            value: "12 wedges",
            children: [
              { label: "Top 3 wedges (18%, 16%, 15%)", value: "indistinguishable angles", badge: "warn" },
              { label: "Mid 5 wedges (6%-9% each)", value: "spider-web labels", badge: "cluttered" },
              { label: "Long tail (4 wedges < 3%)", value: "unreadable slivers", badge: "collapse to Other" },
            ],
          },
          reconciliationNote: "Human angle perception cannot separate 18% vs 16% vs 15%; convert to sorted horizontal bars with the tail rolled into Other.",
        },
      ],
    },
  },
  {
    slug: "slopegraphs-dumbbell-connected-dots",
    term: "Slopegraphs, dumbbell charts & connected dot plots",
    aka: ["slopegraph", "dumbbell chart", "connected dot plot", "barbell chart", "before after chart"],
    domain: "data-visualization",
    short: "Compare before/after pairs cleanly with slopegraphs for rank shifts or sorted dumbbells for gap magnitude.",
    definition: "When comparing a metric across two periods or two conditions (such as pre vs post launch, or target vs actual) across 5 to 20 entities, clustered bar charts double the ink and bury the gap between pairs. A slopegraph connects each entity's left and right values with a straight line so rank crossovers and direction slopes jump out, while a horizontal dumbbell (connected dot) plot aligns both endpoints on one scale and highlights the horizontal gap segment between them. Sorting dumbbells by gap size or ending value turns a noisy comparison into an instant action list.",
    voiceLineage: {
      primaryVoice: "Edward Tufte · Comparative Slopes",
      voiceId: "tufte-munzner-viz",
      traditionNote: "Tufte's slopegraph lineage paired with Cleveland's dot plots to compare paired before-and-after values via direct position and connecting segments rather than cluttered grouped bars.",
    },
    typicalValues: [
      "Slopegraph sweet spot: 4-12 entities across exactly 2 periods when rank crossovers matter",
      "Dumbbell / barbell sweet spot: 5-25 entities sorted by gap size or ending level",
      "Directional color cue: encode positive gains vs negative drops on the connecting bar, not the dots alone",
    ],
    implementationNotes: [
      "Sort dumbbell rows by ending value, by gap size, or by signed change to rank improvements first (reverse the sign when lower is better).",
      "Use a slopegraph when rank reversals between period 1 and period 2 are the headline story; switch to dumbbells when > 8 lines cross heavily.",
      "Color the connecting bridge segment by direction (gain vs loss) and place direct numeric labels outside the left and right dots.",
      "Reserve non-zero x-axes on dumbbells only when dots encode position cleanly without pretending to be filled zero-anchored bars.",
    ],
    antiPatterns: [
      "Using side-by-side clustered vertical bars for 15 categories across 2 years, forcing eyes to jump across 30 bars.",
      "Drawing a slopegraph with 25 tightly clustered lines that collapse into overlapping horizontal cobwebs and colliding text.",
      "Sorting a dumbbell chart alphabetically so huge gaps and tiny gaps scatter randomly down the table.",
      "Using two identical-looking dots without clear directional encoding (arrow, hue, or filled vs hollow marker) to tell Start from End.",
    ],
    triggerPhrases: [
      "slopegraph vs dumbbell",
      "before and after chart",
      "connected dot plot",
      "barbell gap chart",
      "replace clustered bar chart",
      "rank change comparison",
    ],
    companionTerms: ["part-to-whole-encodings", "zero-baseline-truncated-axis", "direct-labeling-vs-legends"],
    relatedTerms: ["cleveland-mcgill-encoding-hierarchy", "aspect-ratio-banking-45-degrees", "waterfall-bridge-decomposition", "bullet-graphs-sparklines-kpis"],
    promptRule: "Use sorted dumbbell plots for before/after gap magnitude and slopegraphs for 2-period rank shifts across <= 12 entities instead of clustered bars.",
    promptAvoid: "cramming 20 paired categories into clustered bars or letting slopegraph labels collide across crowded ranks.",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "Compare Q1 vs Q4 retention across 5 segments: clustered bars double visual clutter, while a sorted dumbbell plot puts the largest turnaround and biggest drop at the top and bottom. In the sorted view, go by cell details, not row labels.",
      rowLabels: ["Enterprise", "Mid-Market", "Healthcare", "Retail", "SMB"],
      colLabels: ["Q1 %", "Q4 %", "Gap (pp)"],
      colorScale: "diverging",
      modes: [
        {
          id: "unsorted-clustered",
          label: "Unsorted Clustered Bars",
          cells: [
            [{ value: 84, display: "84%", detail: "Q1 bar" }, { value: 91, display: "91%", detail: "Q4 bar" }, { value: 7, display: "+7 pp", detail: "Gain buried in unsorted list" }],
            [{ value: 78, display: "78%", detail: "Q1 bar" }, { value: 74, display: "74%", detail: "Q4 bar" }, { value: -4, display: "-4 pp", detail: "Drop mixed among positives", state: "warn" }],
            [{ value: 71, display: "71%", detail: "Q1 bar" }, { value: 86, display: "86%", detail: "Q4 bar" }, { value: 15, display: "+15 pp", detail: "Largest turnaround hidden in row 3" }],
            [{ value: 80, display: "80%", detail: "Q1 bar" }, { value: 81, display: "81%", detail: "Q4 bar" }, { value: 1, display: "+1 pp", detail: "Flat noise" }],
            [{ value: 69, display: "69%", detail: "Q1 bar" }, { value: 58, display: "58%", detail: "Q4 bar" }, { value: -11, display: "-11 pp", detail: "Severe retention drop at bottom", state: "warn" }],
          ],
          summaryReadout: { label: "Bars drawn (ink count)", value: "10 bars, unsorted" },
        },
        {
          id: "sorted-dumbbell",
          label: "Signed-Change-Sorted Dumbbell View",
          cells: [
            [{ value: 71, display: "71%", detail: "Healthcare Q1 hollow dot" }, { value: 86, display: "86%", detail: "Healthcare Q4 filled dot" }, { value: 15, display: "+15 pp", detail: "Rank #1 turnaround immediately at top" }],
            [{ value: 84, display: "84%", detail: "Enterprise Q1 hollow dot" }, { value: 91, display: "91%", detail: "Enterprise Q4 filled dot" }, { value: 7, display: "+7 pp", detail: "Rank #2 steady expansion" }],
            [{ value: 80, display: "80%", detail: "Retail Q1 hollow dot" }, { value: 81, display: "81%", detail: "Retail Q4 filled dot" }, { value: 1, display: "+1 pp", detail: "Flat baseline middle" }],
            [{ value: 78, display: "78%", detail: "Mid-Market Q1 hollow dot" }, { value: 74, display: "74%", detail: "Mid-Market Q4 filled dot" }, { value: -4, display: "-4 pp", detail: "Moderate decline highlighted", state: "warn" }],
            [{ value: 69, display: "69%", detail: "SMB Q1 hollow dot" }, { value: 58, display: "58%", detail: "SMB Q4 filled dot" }, { value: -11, display: "-11 pp", detail: "Steepest regression isolated at bottom", state: "warn" }],
          ],
          summaryReadout: { label: "Gap span surfaced", value: "+15 pp to -11 pp" },
        },
      ],
    },
  },
  {
    slug: "waterfall-bridge-decomposition",
    term: "Waterfall & bridge charts (additive decomposition)",
    aka: ["waterfall chart", "bridge chart", "variance bridge", "arr bridge chart"],
    domain: "data-visualization",
    short: "Decompose how signed drivers move a starting total to an ending total using floating bars anchored to zero totals.",
    definition: "A waterfall (or bridge) chart visualizes an exact additive identity: Start + Positive Drivers - Negative Drivers = End, where starting and ending totals are grounded on the zero baseline and intermediate components float cumulatively from the prior running subtotal. It is the canonical executive graphic for ARR bridges (starting ARR, new logos, expansion, contraction, churn, ending ARR), margin variance, and cash flow reconciliation. Every floating bar must connect cleanly via faint horizontal leader hairlines and sum strictly to the ending column without hidden plugs.",
    voiceLineage: {
      primaryVoice: "Alberto Cairo · Variance Bridges",
      voiceId: "tufte-munzner-viz",
      traditionNote: "An executive financial-visual standard that makes additive reconciliation unmistakable by grounding totals at zero while floating signed variance components in sequence.",
    },
    typicalValues: [
      "Optimal component count: 4-8 intermediate drivers between Start and End totals",
      "Strict zero baseline on Start, subtotal pillars, and End columns (never truncate waterfall totals)",
      "Color polarity: neutral slate for totals/subtotals, distinct colorblind-safe positive vs negative hues for drivers",
    ],
    implementationNotes: [
      "Ground Start, intermediate subtotals, and End bars on the zero baseline in a neutral color distinct from floating delta bars.",
      "Draw thin horizontal connector hairlines linking the top/bottom of each step to the starting edge of the next floating bar.",
      "Order intermediate components logically (either positive drivers then negative drivers, or canonical P&L / funnel sequence) and label signed values directly.",
      "Verify mathematically that Start + sum(deltas) === End before rendering, surfacing any unattributed residual explicitly as FX / Other.",
    ],
    antiPatterns: [
      "Truncating the Start and End total bars off zero, which makes a 5% churn bar look like half the business vanished.",
      "Using a waterfall chart for non-additive ratios (such as conversion rate or average order value) without proper Shapley or mix-rate decomposition.",
      "Coloring totals the same hue as positive increases so readers mistake the Ending Total for another positive driver.",
      "Hiding a large reconciling discrepancy inside an unlabeled jump between the last driver and the Ending bar.",
    ],
    triggerPhrases: [
      "waterfall chart",
      "arr bridge chart",
      "variance bridge",
      "additive decomposition chart",
      "explain start to end change",
      "floating bridge bars",
    ],
    companionTerms: ["part-to-whole-encodings", "zero-baseline-truncated-axis", "executive-deck-narrative-sequencing"],
    relatedTerms: ["slopegraphs-dumbbell-connected-dots", "sankey-alluvial-flow-diagrams", "action-titles-callout-hierarchy", "table-design-craft-tabular-numerals"],
    promptRule: "Ground Start and End waterfall pillars at zero in neutral color, connect floating signed drivers with hairlines, and verify exact additive reconciliation.",
    promptAvoid: "truncating waterfall baselines, mixing non-additive ratios into bridges, or coloring totals identically to positive drivers.",
    demoConfig: {
      archetype: "tree-hierarchy-split",
      caption: "An honest ARR waterfall reconciles Start + all signed drivers strictly to End; an ungrounded bridge with silent gaps or mixed ratios misleads executive reviews.",
      modes: [
        {
          id: "reconciled-arr",
          label: "Reconciled ARR Bridge ($120M)",
          root: {
            label: "Ending ARR (Q4)",
            value: "$120M",
            children: [
              { label: "Starting ARR (Q3)", value: "$100M", badge: "pillar" },
              { label: "+ New Logos", value: "$24M", badge: "✓ add" },
              { label: "+ Expansion", value: "$11M", badge: "✓ add" },
              { label: "- Contraction", value: "-$6M", badge: "drag" },
              { label: "- Gross Churn", value: "-$9M", badge: "drag" },
            ],
          },
          reconciliationNote: "$100M + $24M + $11M - $6M - $9M = $120M exactly; zero hidden plug and neutral Start/End pillars grounded at zero.",
        },
        {
          id: "broken-ratio-bridge",
          label: "Non-Additive Ratio Anti-Pattern",
          rollup: "none",
          root: {
            label: "Blended Conversion Rate",
            value: "4.2% -> 4.8%",
            children: [
              { label: "Mobile CVR change", value: "+0.9 pp", badge: "segment rate" },
              { label: "Desktop CVR change", value: "+0.4 pp", badge: "segment rate" },
              { label: "Traffic mix shift", value: "omitted!", badge: "≠ broken bridge" },
            ],
          },
          reconciliationNote: "Raw segment rates do not add to the blended rate without mix-rate weighting; never stack unadjusted ratios into a waterfall.",
        },
      ],
    },
  },
  {
    slug: "scatterplots-overplotting-mitigation",
    term: "Overplotting",
    aka: ["hexbin plot", "2d density contour", "alpha blending jitter"],
    domain: "data-visualization",
    short: "Fix dense scatterplot blobs with alpha opacity, hexbins, 2D density contours, or bounded jitter on discrete axes.",
    definition: "A raw scatterplot works cleanly for hundreds of points, but once thousands of observations stack onto identical pixels, solid opaque dots merge into an undifferentiated black blob that completely hides where the density peak sits. Overplotting mitigation matches the remedy to the cause: use small hollow marks or low alpha opacity (5-20%) for medium datasets, switch to hexagonal binning (hexbins) or 2D density contours for 10k to 10M points, and add bounded jitter only when discrete or rounded coordinates stack points identically on grid lines.",
    voiceLineage: {
      primaryVoice: "Claus Wilke · Overplotting Remedies",
      voiceId: "tufte-munzner-viz",
      traditionNote: "Wilke's practical remedy ladder for dense two-variable relationships, escalating smoothly from opacity and jitter to hexagonal binning and 2D contour aggregation.",
    },
    typicalValues: [
      "N <= 500 continuous points: hollow circles or alpha 0.4-0.7",
      "N = 500 to 10,000 points: alpha 0.05-0.20 + optional 2D contour lines or marginal rugs",
      "N > 10,000 points: hexagonal binning (hexbin) or Datashader raster heatmaps with Viridis color scale",
    ],
    implementationNotes: [
      "Lower point opacity (alpha) and shrink marker radius first for 1k-10k points so overlapping clusters darken proportionally to density.",
      "Switch to hexagonal binning (hexbins) with a perceptually uniform sequential ramp (Viridis) above ~10k points to avoid both ink saturation and SVG DOM stalls.",
      "Apply small bounded jitter (<= 30% of step spacing) strictly on discrete integer variables (like 1-5 ratings) and state in a caption that positions are jittered.",
      "Pair a hexbin or density plot with individual highlight markers for extreme outliers so rare anomalies are not averaged away.",
    ],
    antiPatterns: [
      "Plotting 50,000 opaque 6 px solid circles where 99% of points hide behind a solid monochrome smudge.",
      "Adding large unlabelled random jitter to continuous measurements, making exact values appear noisier than reality.",
      "Using square grid bins on diagonal correlations where rectangular edge artifacts distort cluster orientation compared to hexagons.",
      "Randomly subsampling 5% of rows without warning, silently erasing rare tail outliers.",
    ],
    triggerPhrases: [
      "overplotting scatterplot",
      "hexbin plot",
      "alpha blending scatter",
      "2d density contour",
      "solid blob of dots",
      "jitter discrete scatter",
    ],
    companionTerms: ["distribution-plots-bimodality", "svg-canvas-webgl-rendering-thresholds", "data-color-palettes-viridis"],
    relatedTerms: ["logarithmic-vs-linear-scales", "aggregation-bias-binning-maup", "cleveland-mcgill-encoding-hierarchy", "interactive-brushing-cross-filtering", "scatter-plot"],
    promptRule: "Mitigate scatterplot overplotting via alpha transparency and bounded discrete jitter at medium N, and hexagonal binning or 2D contours with outlier pins above 10k points.",
    promptAvoid: "rendering tens of thousands of opaque circles into a solid blob or silently dropping tail outliers via naive subsampling.",
    demoConfig: {
      archetype: "funnel-flow-sankey",
      caption: "With 100,000 observations, raw opaque circles hide almost all density structure behind saturated ink; hexbinning plus outlier overlays preserve legibility from raw data to insight.",
      modes: [
        {
          id: "raw-opaque",
          label: "Raw Opaque Scatter (100k pts)",
          steps: [
            { label: "Total observations plotted", count: 100000, pctOfStart: 100 },
            { label: "Non-occluded pixels visible", count: 18000, pctOfStart: 18, dropoffNote: "82% buried under stacked ink" },
            { label: "Distinguishable density tiers", count: 4200, pctOfStart: 4.2, dropoffNote: "Core cluster saturates solid" },
            { label: "Actionable cluster structure read", count: 900, pctOfStart: 0.9, dropoffNote: "Only outer rim remains legible" },
          ],
          headlineMetric: { label: "Readable signal retained", value: "0.9%" },
        },
        {
          id: "hexbin-contour",
          label: "Hexbin + Viridis + Outlier Pins",
          steps: [
            { label: "Total observations binned", count: 100000, pctOfStart: 100 },
            { label: "Mapped to non-overlapping hexes", count: 96000, pctOfStart: 96, dropoffNote: "Tail extremes kept as raw pins" },
            { label: "Perceptually uniform density tiers", count: 88000, pctOfStart: 88, dropoffNote: "Viridis luminance separates peaks" },
            { label: "Actionable cluster structure read", count: 82000, pctOfStart: 82, dropoffNote: "Core mode + outliers both clear" },
          ],
          headlineMetric: { label: "Readable signal retained", value: "82.0%" },
        },
      ],
    },
  },
  {
    slug: "uncertainty-error-visualization",
    term: "Uncertainty visualization (fan charts, HOPs & error bars)",
    aka: ["confidence bands", "fan chart", "hypothetical outcome plots", "error bar fallacy", "uncertainty intervals"],
    domain: "data-visualization",
    short: "Show forecast and estimate uncertainty with graded fan bands or Hypothetical Outcome Plots and labeled error bars.",
    definition: "Point estimates without uncertainty invite false precision, yet unlabeled error bars are routinely misread: readers confuse standard deviation (data spread), standard error (mean precision), and 95% confidence intervals, and commit the deterministic-construal error of treating a confidence band's edge as a hard cliff. Graded multi-level quantile fan charts (e.g., 50% / 80% / 95% bands) and Hypothetical Outcome Plots (HOPs, animating or small-multiplying random draws from the posterior or forecast distribution) align intuition with actual probability. Always state the exact interval definition and sample size directly on the chart.",
    voiceLineage: {
      primaryVoice: "Claus Wilke · Visualizing Uncertainty",
      voiceId: "tufte-munzner-viz",
      traditionNote: "Wilke's uncertainty visualization synthesis bridging graded confidence bands with Jessica Hullman's Hypothetical Outcome Plots to counter error-bar illusions.",
    },
    typicalValues: [
      "Nested graded intervals: 50% (dark core), 80% (mid band), 95% (light outer fan)",
      "Hypothetical Outcome Plots (HOPs): 20-50 animated draws at ~2-3 draws/sec or 9-12 static draw multiples",
      "Mandatory caption label: explicitly name SD vs SE vs 95% CI vs 80% prediction interval",
    ],
    implementationNotes: [
      "Display graded multi-level intervals (such as 50% / 80% / 95% quantile bands) rather than a single binary 95% edge that implies a hard wall.",
      "Explicitly annotate whether whiskers represent data spread (IQR / SD), parameter uncertainty (95% CI), or future outcome range (prediction interval).",
      "Use Hypothetical Outcome Plots (HOPs) or trajectory spaghetti draws for forecasts so stakeholders experience realistic path volatility directly.",
      "Avoid drawing error bars on solid bars (within-the-bar bias makes values inside the bar look more probable than values just above it).",
    ],
    antiPatterns: [
      "Drawing bare +/- whiskers with zero legend or subtitle telling readers whether they show SD, SE, or 95% CI.",
      "Plotting +/- 1 SE bars that look tiny to executives and trick them into thinking non-overlapping SE bars prove p < 0.05 significance.",
      "Using a single sharp point-forecast line with no prediction interval band in inventory or revenue planning decks.",
      "Attaching error whiskers to solid bars, triggering the psychological within-the-bar probability bias.",
    ],
    triggerPhrases: [
      "error bar fallacy",
      "confidence band fan chart",
      "hypothetical outcome plots",
      "visualize uncertainty",
      "unlabeled error bars",
      "within the bar bias",
    ],
    companionTerms: ["distribution-plots-bimodality", "prediction-interval", "bootstrap-confidence-interval"],
    relatedTerms: ["conformal-prediction-intervals", "quantile-forecasting-pinball", "action-titles-callout-hierarchy", "executive-deck-narrative-sequencing", "standard-deviation"],
    promptRule: "Encode uncertainty with graded multi-level intervals (50%/80%/95%) or Hypothetical Outcome Plots on point/line marks, and explicitly label the interval type.",
    promptAvoid: "shipping unlabeled error bars, bare point forecasts, or error whiskers attached to solid bars.",
    demoConfig: {
      archetype: "eval-rubric-grader",
      caption: "Contrast a misleading mean-bar-plus-SE chart against a graded quantile fan chart: naming the interval type and removing bar fill eliminates the two biggest uncertainty illusions.",
      strictModeToggleLabel: "Require graded multi-level bands (50%/80%/95%) or HOP draws",
      cases: [
        {
          id: "unlabeled-dynamite-se",
          prompt: "Q4 revenue forecast by scenario for finance review",
          outputExcerpt: "Solid blue bars showing point-estimate means with thin unlabeled +/- 1 SE whiskers; no mention of whether whiskers are SD, SE, or 95% prediction intervals.",
          rubricChecks: [
            { criterion: "Explicitly labels interval type (CI, prediction interval, SD, or SE)", humanPass: false, judgePass: false, failureMode: "Unlabeled whiskers confuse SE with 95% CI" },
            { criterion: "Uses point/line geometry (avoids within-the-bar bias)", humanPass: false, judgePass: true, failureMode: "Solid bar fill biases perceived probability inside bar" },
            { criterion: "Graded multi-level bands or HOP draws show tail risk", humanPass: false, judgePass: false, failureMode: "Single cutoff hides wide 95% downside tail" },
            { criterion: "Includes sample size or model calibration basis", humanPass: false, judgePass: false, failureMode: "No empirical backtest coverage cited" },
          ],
        },
        {
          id: "graded-fan-hops",
          prompt: "Q4 revenue forecast with graded fan chart (revised)",
          outputExcerpt: "Point/line median forecast with nested 50%, 80%, and 95% prediction interval bands plus 10 faint posterior trajectory draws; subtitle states 80% band achieved 81% backtest coverage.",
          rubricChecks: [
            { criterion: "Explicitly labels interval type (CI, prediction interval, SD, or SE)", humanPass: true, judgePass: true },
            { criterion: "Uses point/line geometry (avoids within-the-bar bias)", humanPass: true, judgePass: true },
            { criterion: "Graded multi-level bands or HOP draws show tail risk", humanPass: true, judgePass: true },
            { criterion: "Includes sample size or model calibration basis", humanPass: true, judgePass: true },
          ],
        },
      ],
    },
  },
  {
    slug: "choropleth-area-bias-cartograms",
    term: "Choropleth map area bias (normalization, cartograms & tile grids)",
    aka: ["choropleth bias", "land doesnt vote", "population normalized map", "tile grid map", "hex cartogram"],
    domain: "data-visualization",
    short: "Normalize choropleths by population rate and use tile-grid maps or cartograms so empty land area does not dominate.",
    definition: "A raw-count choropleth map shaded by total users, sales, or cases often reflects population size, while geographic projection area biases visual weight toward sprawling low-population states or rural counties over dense urban metros. Honest spatial graphics always normalize choropleths into rates or densities (such as per 100,000 residents or % of eligible households) and use equal-sized hex or square tiles when every region deserves equal visual weight. Use Dorling cartograms or proportional symbols when area should represent a quantity.",
    voiceLineage: {
      primaryVoice: "Alberto Cairo · Cartographic Integrity",
      voiceId: "tufte-munzner-viz",
      traditionNote: "Cairo's cartographic honesty rule countering geographic area bias through rate normalization, equal-area tile grids, and non-map alternatives when geography is secondary.",
    },
    typicalValues: [
      "Choropleth rule: strictly rates, ratios, or per-capita metrics (never raw unnormalized totals)",
      "Classed choropleth bins: 4-7 perceptually uniform Viridis/ColorBrewer bins using Fisher-Jenks or quantile checks",
      "Small dense regions (e.g., RI, DC, Singapore): use equal-area hex tile grids so micro-geographies remain clickable and visible",
    ],
    implementationNotes: [
      "Divide raw counts by population, households, or eligible base before shading polygons on a choropleth map.",
      "Use a uniform-size square or hex tile grid map when comparing US states or electoral units so Wyoming does not visually overwhelm Rhode Island.",
      "Plot raw totals as area-scaled proportional symbols (circles with r proportional to sqrt(value)) on a neutral base map rather than shading land polygons.",
      "Ask first whether a sorted bar chart answers the regional ranking question faster than a map whenever geographic adjacency is not the story.",
    ],
    antiPatterns: [
      "Shading US states by raw total orders on a choropleth, which just draws a California-Texas-New York population map.",
      "Using raw geographic polygons for executive dashboards where tiny high-value territories (DC, Delaware, Singapore) disappear to 2 pixels.",
      "Applying Mercator projection to thematic world choropleths, inflating Greenland to look as large as Africa.",
      "Using a rainbow color scale or 12 indistinguishable lightness bins on a regional map.",
    ],
    triggerPhrases: [
      "choropleth area bias",
      "normalize map by population",
      "tile grid map",
      "cartogram vs choropleth",
      "raw counts on map",
      "geographic area distortion",
    ],
    companionTerms: ["lie-factor-area-distortion", "data-color-palettes-viridis", "aggregation-bias-binning-maup"],
    relatedTerms: ["cleveland-mcgill-encoding-hierarchy", "ecological-fallacy", "part-to-whole-encodings", "interactive-brushing-cross-filtering"],
    promptRule: "Normalize choropleth fills to rates per denominator (never raw counts), use equal-area projections or hex tile grids, and prefer sorted bars when spatial adjacency is irrelevant.",
    promptAvoid: "shading geographic polygons with raw totals, using Mercator thematic maps, or burying dense small regions behind sprawling low-population areas.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "Shading states by raw store orders highlights Texas and California simply because they are populous; normalizing per 100k residents on a tile grid exposes Rhode Island as the true per-capita order leader.",
      leftTable: {
        name: "state_orders",
        columns: ["state", "land_sq_mi", "pop_k", "orders"],
        rows: [
          ["TX", 268596, 30000, 18000],
          ["WY", 97813, 580, 520],
          ["RI", 1545, 1095, 2410],
          ["CA", 163696, 39000, 27300],
        ],
      },
      modes: [
        {
          id: "raw-choropleth",
          label: "Raw-Count Choropleth (Biased)",
          sqlSnippet: "SELECT state, orders AS map_fill,\n  ROUND(100.0 * land_sq_mi / 531650, 1) AS visual_area_pct\nFROM state_orders\nORDER BY orders DESC;",
          outputColumns: ["state", "map_fill", "visual_area_pct", "reader_takeaway"],
          outputRows: [
            ["CA", 27300, "30.8%", "Dominates map (high pop)"],
            ["TX", 18000, "50.5%", "Half the map ink (huge land)"],
            ["RI", 2410, "0.3%", "Invisible 2px speck"],
            ["WY", 520, "18.4%", "Huge pale polygon"],
          ],
          status: "error",
          metricReadout: { label: "RI visual share", value: "0.3% of map", delta: "True leader is invisible" },
          highlightRows: [1, 2],
        },
        {
          id: "normalized-tile-grid",
          label: "Per-100k Rate + Equal Tile Grid",
          sqlSnippet: "SELECT state,\n  ROUND(orders / (pop_k / 100.0), 1) AS orders_per_100k,\n  '25.0%' AS tile_area_pct\nFROM state_orders\nORDER BY orders_per_100k DESC;",
          outputColumns: ["state", "orders_per_100k", "tile_area_pct", "reader_takeaway"],
          outputRows: [
            ["RI", 220.1, "25.0%", "#1 order rate (3.7x TX)"],
            ["WY", 89.7, "25.0%", "#2 surprisingly high order rate"],
            ["CA", 70.0, "25.0%", "#3 mid-pack rate"],
            ["TX", 60.0, "25.0%", "#4 lowest per-capita rate"],
          ],
          status: "ok",
          metricReadout: { label: "RI vs TX rate", value: "3.7x higher", delta: "Equal tiles expose true leader" },
          highlightRows: [0],
        },
      ],
    },
  },
  {
    slug: "sankey-alluvial-flow-diagrams",
    term: "Sankey & alluvial flow diagrams",
    aka: ["sankey diagram", "alluvial diagram", "flow conservation chart", "node-link flow"],
    domain: "data-visualization",
    short: "Show multi-stage flows with proportional ribbons, strict mass conservation, and top-N pruning to prevent hairballs.",
    definition: "Sankey diagrams encode directed quantitative flow between arbitrary stages via ribbon width proportional to volume, while alluvial diagrams are the structured special case showing how a fixed cohort redistributes across discrete time steps or categorical partitions. Both require strict conservation of mass (inflows equal outflows plus explicit drop-off or unallocated nodes) and disciplined node pruning: beyond 4 to 5 stages or 6 to 8 nodes per column, crossing ribbons degrade into an unreadable hairball. Consolidate long-tail paths into an Other node and sort nodes vertically to minimize edge crossings.",
    voiceLineage: {
      primaryVoice: "Mike Bostock · Flow Layouts",
      voiceId: "tufte-munzner-viz",
      traditionNote: "A flow-layout craft refined in D3's sankey relaxation solvers where proportional band width, strict flow conservation, and crossing minimization keep multi-stage transfers legible.",
    },
    typicalValues: [
      "Readability ceiling: 3-5 vertical columns and <= 6-8 nodes per column",
      "Long-tail threshold: merge paths carrying < 2-3% of total flow into a clean Other band",
      "Strict conservation invariant: sum(inflows) === sum(outflows) at every intermediate node",
    ],
    implementationNotes: [
      "Prune low-volume branches (< 2-3% of total volume) into a single muted Other node per stage before computing layout.",
      "Account explicitly for drop-offs, churn, or unspent reserves with terminal exit nodes so every ribbon preserves exact conservation of mass.",
      "Order nodes vertically by flow magnitude and run barycenter crossing-minimization passes so thick bands travel horizontally with minimal overlap.",
      "Highlight connected flows on hover or selection. Trace cohorts end to end only when the data preserves their paths.",
    ],
    antiPatterns: [
      "Feeding 40 raw URLs or 25 unpruned UTM campaigns into a Sankey diagram, producing an opaque spaghetti hairball.",
      "Letting intermediate nodes silently lose or invent volume without an explicit drop-off or residual band.",
      "Using a Sankey diagram for a simple linear conversion funnel where a horizontal bar funnel compares step rates more accurately.",
      "Coloring every ribbon a different bright hue instead of inheriting source-node color at low opacity (30-45%) with hover spotlight.",
    ],
    triggerPhrases: [
      "sankey diagram",
      "alluvial flow chart",
      "sankey hairball",
      "visualize multi stage flow",
      "budget flow diagram",
      "flow conservation sankey",
    ],
    companionTerms: ["part-to-whole-encodings", "waterfall-bridge-decomposition", "interactive-brushing-cross-filtering"],
    relatedTerms: ["path-analysis-sankey", "funnel-conversion-window", "pre-attentive-visual-popout", "direct-labeling-vs-legends"],
    promptRule: "Cap Sankey and alluvial diagrams at <= 5 stages and <= 6-8 nodes per stage by grouping minor paths into Other, enforcing strict inflow-outflow conservation.",
    promptAvoid: "rendering unpruned 30-node flow hairballs, dropping unallocated volume silently, or using Sankeys for simple single-branch funnels.",
    demoConfig: {
      archetype: "funnel-flow-sankey",
      caption: "Consolidating long-tail paths into top-5 nodes plus Other preserves exact volume conservation and shows the major flows between successive stages.",
      modes: [
        {
          id: "consolidated-top-n",
          label: "Pruned Top-5 + Other (Conserved)",
          steps: [
            { label: "Total inbound leads", count: 50000, pctOfStart: 100 },
            { label: "Top-5 channels + Other -> MQL", count: 32000, pctOfStart: 64, dropoffNote: "18,000 explicit disqualifications" },
            { label: "SQL pipeline stages", count: 16000, pctOfStart: 32, dropoffNote: "16,000 explicit nurture/exit" },
            { label: "Closed-won leads", count: 8000, pctOfStart: 16, dropoffNote: "8,000 explicit closed-lost" },
          ],
          headlineMetric: { label: "Total flow accounted for", value: "100% accounted" },
        },
        {
          id: "unfiltered-hairball",
          label: "Unpruned 40-Node Hairball",
          steps: [
            { label: "Total inbound leads", count: 50000, pctOfStart: 100 },
            { label: "40 UTM sources (crossed)", count: 27500, pctOfStart: 55, dropoffNote: "4,500 minor ribbons sub-pixel" },
            { label: "22 unmerged landing flows", count: 9500, pctOfStart: 19, dropoffNote: "Crossing density blocks tracing" },
            { label: "Visible terminal paths", count: 3500, pctOfStart: 7, dropoffNote: "4,500 of 8,000 closed-won leads obscured" },
          ],
          headlineMetric: { label: "Inbound leads visible in closed-won paths", value: "7%" },
        },
      ],
    },
  },
  {
    slug: "bullet-graphs-sparklines-kpis",
    term: "Bullet graphs & sparklines for dense KPI tables",
    aka: ["bullet graph", "sparkline", "word-sized graphics", "stephen few bullet chart", "replace radial gauges"],
    domain: "data-visualization",
    short: "Replace radial gauges with bullet graphs and inline sparklines to pack actual, target, zone, and trend in one row.",
    definition: "Radial speedometer gauges burn huge dashboard real estate to display a single number without history or context. Bullet graphs (invented by Stephen Few) pack a primary performance bar, a perpendicular target marker, and 2 to 3 muted qualitative background bands (poor, satisfactory, good) into a compact linear strip aligned on a zero baseline. Paired with Edward Tufte's sparklines—word-sized, axis-free inline trend lines anchored with start/end dots and a reference band—a single executive KPI table can compare 10 to 20 metrics with history and target variance in the space of two speedometer widgets.",
    voiceLineage: {
      primaryVoice: "Edward Tufte · Word-Sized Graphics",
      voiceId: "tufte-munzner-viz",
      traditionNote: "Unites Tufte's inline word-sized sparklines with Stephen Few's compact linear bullet graph so dense executive scorecards show level, target, qualitative zone, and trend together.",
    },
    typicalValues: [
      "Bullet graph height: 24-36 px per KPI row with 1 primary bar + 1 perpendicular target tick + 3 muted gray range bands",
      "Sparkline aspect ratio: 3:1 to 5:1 width-to-height with highlighted min/max or current endpoint dot",
      "Information density gain: 5-8x more KPIs per screen than circular dashboard gauges",
    ],
    implementationNotes: [
      "Replace speedometer and semicircular dial widgets with horizontal bullet graphs anchored strictly at zero.",
      "Use single-hue light-to-dark gray shading for the poor/satisfactory/good background bands so the dark focal bar and crisp target tick stay high contrast.",
      "Embed inline sparklines directly inside KPI table rows with the final value printed in right-aligned tabular numerals beside the line end.",
      "Add a subtle horizontal reference band (such as interquartile range or SLA target) behind sparklines so readers know whether a flat line is healthy or failing.",
    ],
    antiPatterns: [
      "Filling an executive overview with 6 giant red-yellow-green car-dashboard speedometer gauges that show zero trend history.",
      "Using bright stoplight red/yellow/green fills for the bullet graph background bands, which clashes with the foreground measure bar and fails colorblindness.",
      "Drawing sparklines with hidden radically different y-scales across rows without labeling min/max bounds or percent variance.",
      "Crowding full axis ticks, legends, and gridlines inside a 28 px inline sparkline cell.",
    ],
    triggerPhrases: [
      "bullet graph",
      "inline sparkline",
      "replace speedometer gauge",
      "dense kpi table",
      "word sized graphics",
      "kpi target vs actual",
    ],
    companionTerms: ["table-design-craft-tabular-numerals", "dashboard-information-hierarchy", "data-ink-ratio-chartjunk"],
    relatedTerms: ["zero-baseline-truncated-axis", "aspect-ratio-banking-45-degrees", "slopegraphs-dumbbell-connected-dots", "north-star-vs-guardrail-metrics"],
    promptRule: "Use zero-anchored bullet graphs (muted gray bands + target tick) and inline sparklines inside dense KPI tables instead of radial gauges.",
    promptAvoid: "wasting executive viewport on circular speedometer gauges or bright stoplight backgrounds behind bullet bars.",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "Comparing 4 executive KPIs in the same 320 px card: radial gauges show only current numbers, while bullet graphs + sparklines expose actual, target gap, qualitative zone, and 12-week trajectory.",
      rowLabels: ["Net Revenue", "Gross Margin", "NDR (12m)", "P95 Latency"],
      colLabels: ["Actual vs Target", "Zone", "12-wk Trend"],
      colorScale: "status",
      modes: [
        {
          id: "radial-gauges",
          label: "4 Radial Gauges (No History)",
          cells: [
            [{ value: 85, display: "$14.2M", detail: "Dial fills 160x160 px; target tick tiny" }, { value: 75, display: "Green?", detail: "Bright stoplight arc clashes with needle", state: "warn" }, { value: 20, display: "None", detail: "No trend history visible", state: "pruned" }],
            [{ value: 65, display: "71.4%", detail: "Half-circle hides small 2 pp margin slip" }, { value: 50, display: "Yellow", detail: "Ambiguous boundary", state: "warn" }, { value: 20, display: "None", detail: "Cannot see if falling or recovering", state: "pruned" }],
            [{ value: 90, display: "118%", detail: "Gauge wastes 60% white space around arc" }, { value: 85, display: "Green", detail: "Looks fine without slope context" }, { value: 20, display: "None", detail: "Decelerating trend invisible", state: "pruned" }],
            [{ value: 45, display: "410 ms", detail: "Inverted scale confuses left-to-right scan", state: "warn" }, { value: 35, display: "Red", detail: "Color-only alarm", state: "warn" }, { value: 20, display: "None", detail: "Spike vs chronic creep unknown", state: "pruned" }],
          ],
          summaryReadout: { label: "KPI dimensions shown", value: "1 of 4 (value only)" },
        },
        {
          id: "bullet-sparkline",
          label: "Bullet Graph + Inline Sparkline",
          cells: [
            [{ value: 94, display: "$14.2M / $13.5M", detail: "Dark bar exceeds perpendicular target marker by +5.2%" }, { value: 95, display: "Exceeds", detail: "Muted 3-shade gray band keeps bar crisp" }, { value: 92, display: "↗ +8% QoQ", detail: "Inline sparkline shows steady climb" }],
            [{ value: 68, display: "71.4% / 74.0%", detail: "Bar stops visibly short of target tick (-2.6 pp)", state: "warn" }, { value: 65, display: "Watch", detail: "Sits in middle qualitative gray band", state: "warn" }, { value: 60, display: "↘ 4-wk dip", detail: "Sparkline flags recent COGS drift", state: "warn" }],
            [{ value: 92, display: "118% / 115%", detail: "Clears target tick by +3 pp" }, { value: 90, display: "Strong", detail: "Upper band confirmed" }, { value: 78, display: "→ flattening", detail: "Sparkline reveals growth plateauing early" }],
            [{ value: 40, display: "410 / 250 ms", detail: "Bar crosses SLA threshold tick by +64%", state: "warn" }, { value: 35, display: "Breach", detail: "Icon + label + gray zone flag breach", state: "warn" }, { value: 45, display: "⤴ sharp spike", detail: "Sparkline isolates sudden release regression", state: "warn" }],
          ],
          summaryReadout: { label: "KPI dimensions shown", value: "4 of 4 in 1/5 height" },
        },
      ],
    },
  },
  {
    slug: "grammar-of-graphics-layers",
    term: "Grammar of graphics (data, aesthetics, geoms, scales & facets)",
    aka: ["grammar of graphics", "ggplot2 layers", "vega-lite encoding spec", "declarative chart grammar"],
    domain: "data-visualization",
    short: "Compose charts from orthogonal layers—data, aesthetics, stats, geoms, scales, coords, facets—not rigid templates.",
    definition: "Leland Wilkinson's Grammar of Graphics (popularized in ggplot2, Vega-Lite, and Observable Plot) replaces brittle chart-type pickers with seven composable primitives: tidy data, aesthetic mappings (x, y, color, size), geometric marks (point, line, bar, area), statistical transforms (bin, smooth, quantile), scales, coordinate systems (Cartesian, polar), and facets. Because each layer is orthogonal, switching a stacked bar to a faceted area chart or adding a confidence ribbon requires changing one declaration rather than rewriting bespoke rendering code. Treating visuals as declarative specs makes them reproducible, version-controlled, and auditable.",
    voiceLineage: {
      primaryVoice: "Claus Wilke · Layered Graphics",
      voiceId: "tufte-munzner-viz",
      traditionNote: "A declarative compositional model descended from Leland Wilkinson and Hadley Wickham that treats every graphic as an explicit pipeline of data, aesthetics, geoms, stats, scales, and facets.",
    },
    typicalValues: [
      "7 canonical layers: Data -> Aesthetic Mapping -> Stat Transform -> Geom -> Scale -> Coord -> Facet",
      "Canonical implementations: ggplot2 (R), Vega-Lite / Observable Plot (JS/TS), Altair / Plotnine (Python)",
      "Tidy data contract: 1 column per mapped variable, 1 row per plotted observation before stat transforms",
    ],
    implementationNotes: [
      "Feed long-format tidy tables into declarative specs so grouping, color, and faceting map directly to column names without manual series loops.",
      "Separate statistical transforms (binning, smoothing, aggregation) explicitly from visual mark rendering so auditors can inspect both layers.",
      "Prefer Vega-Lite, Observable Plot, or ggplot2 over imperative chart-type templates when teams need consistent themes, facets, and layered annotations.",
      "Compose multi-layer graphics (such as raw points + regression line + 95% ribbon) by sharing one dataset and coordinate scale across layers.",
    ],
    antiPatterns: [
      "Hardcoding bespoke one-off SVG coordinates for every chart variant instead of parameterizing scales and encodings.",
      "Feeding pivoted wide spreadsheet tables into plotting code, forcing brittle per-column series wiring.",
      "Baking statistical aggregation silently inside a chart widget so analysts cannot verify how values were binned or averaged.",
      "Conflating polar vs Cartesian coordinates with distinct chart types instead of recognizing a pie chart as a stacked bar in polar coordinates.",
    ],
    triggerPhrases: [
      "grammar of graphics",
      "vega lite observable plot",
      "declarative chart layers",
      "aesthetics geoms scales facets",
      "ggplot layered spec",
      "composable visualization",
    ],
    companionTerms: ["cleveland-mcgill-encoding-hierarchy", "small-multiples-vs-spaghetti", "aggregation-bias-binning-maup"],
    relatedTerms: ["distribution-plots-bimodality", "svg-canvas-webgl-rendering-thresholds", "table-grain", "metric-drift-bi-sprawl"],
    promptRule: "Define charts declaratively over tidy data using orthogonal layers (aesthetics, stat transforms, geoms, scales, coordinates, facets) rather than rigid templates.",
    promptAvoid: "hardcoding one-off chart templates over wide unpivoted tables or hiding aggregation math inside opaque UI chart widgets.",
    demoConfig: {
      archetype: "tree-hierarchy-split",
      caption: "A rigid chart picker dead-ends as soon as you need confidence bands or faceting; a Grammar of Graphics spec composes orthogonal layers cleanly from one tidy table.",
      modes: [
        {
          id: "rigid-picker",
          label: "Rigid Chart-Type Picker",
          rollup: "none",
          root: {
            label: "Select Chart Type Dropdown",
            value: "monolithic",
            children: [
              { label: "Line Chart Widget", value: "fixed geom", badge: "no ribbon layer" },
              { label: "Grouped Bar Widget", value: "fixed layout", badge: "no faceting" },
              { label: "Custom D3 One-Off Fork", value: "600 LOC", badge: "unmaintainable" },
            ],
          },
          reconciliationNote: "Every combination (line + 80% CI ribbon + regional facet) requires a brand-new widget or custom fork.",
        },
        {
          id: "layered-grammar",
          label: "Grammar of Graphics Spec",
          rollup: "none",
          root: {
            label: "Layered Graphic Specification",
            value: "6 orthogonal layers",
            children: [
              { label: "Data + Aesthetics", value: "x=date, y=arr, color=tier", badge: "✓ tidy" },
              { label: "Stats + Geoms", value: "quantile band + line + points", badge: "✓ layered" },
              { label: "Scales + Coords", value: "y=linear(0..max), color=Okabe-Ito", badge: "✓ explicit" },
              { label: "Facets", value: "wrap(region, lockY=true)", badge: "✓ 1 line" },
            ],
          },
          reconciliationNote: "Swapping scales, adding a confidence ribbon, or faceting by region is a single declarative line change with zero custom layout code.",
        },
      ],
    },
  },
  {
    slug: "action-titles-callout-hierarchy",
    term: "Chart titles and annotations",
    aka: ["action title", "insight-first chart title", "chart annotations", "callout hierarchy", "kicker subtitle footnote"],
    domain: "data-visualization",
    short: "Lead charts with a declarative action title, backed by metric/unit subtitles, surgical callouts, and source notes.",
    definition: "Most analytical charts waste their highest-attention real estate on passive topic labels like Q3 Revenue by Region, forcing every reader to play detective before grasping the point. An insight-first hierarchy pairs a concise declarative action title (Enterprise expansion drove 72% of Q3 net ARR growth) with a factual subtitle stating metric definition, units, and timeframe, followed by 1 to 2 surgical in-chart annotations explaining inflection points and a muted footer citing data source and sample size. Keep annotations focused on causal context rather than narrating obvious numbers already visible on the axis.",
    voiceLineage: {
      primaryVoice: "Alberto Cairo · Insight-First Charts",
      voiceId: "tufte-munzner-viz",
      traditionNote: "An editorial information-design convention uniting Cairo's layered typography with McKinsey-style action titles so the graphic's verbal and visual hierarchies reinforce one clear finding.",
    },
    typicalValues: [
      "4-tier text hierarchy: Action Title (bold) -> Metric/Units/Period Subtitle -> 1-2 In-Chart Callouts -> Muted Source/N Footnote",
      "Action title length: <= 10-14 words (1 line) naming direction, magnitude, and driver",
      "Annotation cap: <= 2-3 callouts per chart to avoid textbook clutter",
    ],
    implementationNotes: [
      "Write the title as a falsifiable claim answering So what? for executive decks, while keeping exploratory self-serve BI titles neutrally descriptive with dynamic filter subtitles.",
      "Always place units, currency, date window, and exclusion filters in the subtitle directly under the title so numbers cannot be misread out of context.",
      "Anchor callout arrows to the exact inflection date or event (such as Price tier launch: May 14) to explain why a curve shifted.",
      "End every published chart with a compact footer noting source table, refresh timestamp, and sample size (n).",
    ],
    antiPatterns: [
      "Using vague topic titles like Chart 4: Monthly Metrics on executive decision slides.",
      "Omitting units, currency, or time zone from the subtitle so readers guess whether 120 means thousands or millions.",
      "Plastering 8 dense paragraph callout boxes over the plot area until text obscures the data series.",
      "Writing an editorial action title that overclaims causation when the plotted data only shows correlation.",
    ],
    triggerPhrases: [
      "action title chart",
      "insight first title",
      "chart annotations callouts",
      "passive chart title",
      "subtitle units footnote",
      "explain inflection point",
    ],
    companionTerms: ["direct-labeling-vs-legends", "pre-attentive-visual-popout", "executive-deck-narrative-sequencing"],
    relatedTerms: ["data-ink-ratio-chartjunk", "uncertainty-error-visualization", "waterfall-bridge-decomposition", "typographic-scale-measure-leading"],
    promptRule: "Structure chart copy in four tiers: a declarative action title, a factual metric/units/period subtitle, 1-2 event callouts, and a source/N footnote.",
    promptAvoid: "labeling executive charts with passive topic titles, omitting units/timeframes, or crowding the plot with excessive callout text.",
    demoConfig: {
      archetype: "eval-rubric-grader",
      caption: "Compare a passive topic-labeled chart against a 4-tier insight-first graphic: action titles, unit subtitles, and surgical event callouts cut comprehension time from 30 seconds to 3.",
      strictModeToggleLabel: "Require falsifiable action title + explicit units/period + source/N footer",
      cases: [
        {
          id: "passive-topic-chart",
          prompt: "Board slide chart showing post-launch churn drop",
          outputExcerpt: "Title: 'Churn Over Time'. No subtitle, no units on y-axis (raw decimals 0.04, 0.03), no annotation marking when onboarding v2 shipped, no source or cohort size.",
          rubricChecks: [
            { criterion: "Action title states the primary insight concisely", humanPass: false, judgePass: false, failureMode: "Passive label forces reader to hunt for the point" },
            { criterion: "Subtitle defines metric, units, and timeframe", humanPass: false, judgePass: false, failureMode: "Raw decimals omit % and cohort window" },
            { criterion: "1-2 targeted callouts tie inflection points to real events", humanPass: false, judgePass: true, failureMode: "Missing May 14 onboarding launch marker" },
            { criterion: "Footer cites data source and sample size (n)", humanPass: false, judgePass: false, failureMode: "No provenance or sample size" },
          ],
        },
        {
          id: "insight-first-chart",
          prompt: "Board slide chart showing post-launch churn drop (revised)",
          outputExcerpt: "Title: '30-day churn fell 32% after guided onboarding launched in May'. Subtitle: 'Monthly logo churn rate (%), paid self-serve cohorts, Jan-Oct 2026'. One dashed vertical callout at May 14; footer cites warehouse table and n = 18,400.",
          rubricChecks: [
            { criterion: "Action title states the primary insight concisely", humanPass: true, judgePass: true },
            { criterion: "Subtitle defines metric, units, and timeframe", humanPass: true, judgePass: true },
            { criterion: "1-2 targeted callouts tie inflection points to real events", humanPass: true, judgePass: true },
            { criterion: "Footer cites data source and sample size (n)", humanPass: true, judgePass: true },
          ],
        },
      ],
    },
  },
  {
    slug: "dashboard-information-hierarchy",
    term: "Visual information-seeking mantra",
    aka: ["shneiderman visual mantra", "overview first zoom filter details", "dashboard layout hierarchy", "f-pattern dashboard"],
    domain: "data-visualization",
    short: "Layer dashboards from top KPI overview to filtered diagnostics to on-demand detail tables, not a flat chart wall.",
    definition: "Ben Shneiderman's Visual Information-Seeking Mantra—Overview first, zoom and filter, then details on demand—turns chaotic 18-widget dashboards into navigable decision surfaces. Place 3 to 5 governed north-star KPI cards with trend sparklines and target variance in the top left F-pattern entry band, follow with 2 to 4 diagnostic breakdown charts driven by shared global filters in the middle layer, and tuck granular row-level tables or drill-downs into expandable drawers or secondary tabs. Every dashboard should serve one primary user persona and decision cadence rather than piling every team's request onto one scrolling wall.",
    voiceLineage: {
      primaryVoice: "Tamara Munzner · Multi-View Design",
      voiceId: "tufte-munzner-viz",
      traditionNote: "Combines Shneiderman's visual information-seeking mantra with Munzner's multi-view coordination principles to enforce clear top-to-bottom analytical hierarchy.",
    },
    typicalValues: [
      "Top summary strip: 3-5 KPI cards (each with actual, target/prior delta, and inline sparkline)",
      "Primary viewport budget: <= 4-6 distinct visual modules above the fold before drill-down",
      "Target 5-second squint test: viewer immediately identifies health status and where to drill next",
    ],
    implementationNotes: [
      "Anchor the top row to 3-5 governed KPIs showing current value, period/target delta, and freshness timestamp, aligned left-to-right in reading priority.",
      "Keep global time-range and segment filters pinned visibly at the top so every chart below reflects one unmistakable filter state.",
      "Push granular 50-column operational logs into a lower details-on-demand table or slide-over drawer triggered by clicking a chart segment.",
      "Split strategic executive summaries (weekly/monthly cadence) from operational real-time triage views instead of merging both into one cluttered page.",
    ],
    antiPatterns: [
      "Building a flat 20-chart wall of metrics with identical card sizes, no reading order, and five independent date filters.",
      "Putting raw unaggregated 10,000-row tables above the summary KPIs or forcing scrolling through 6 screens to see revenue health.",
      "Showing bare KPI numbers (like 42,810) with zero comparison period, target benchmark, or trend direction.",
      "Hiding active cross-filters off-screen so users misread a filtered regional slice as the company-wide total.",
    ],
    triggerPhrases: [
      "dashboard information hierarchy",
      "overview first zoom filter",
      "wall of charts dashboard",
      "shneiderman mantra",
      "dashboard layout best practices",
      "too many kpi cards",
    ],
    companionTerms: ["bullet-graphs-sparklines-kpis", "interactive-brushing-cross-filtering", "table-design-craft-tabular-numerals"],
    relatedTerms: ["small-multiples-vs-spaghetti", "metric-drift-bi-sprawl", "north-star-metric-input-tree", "visual-hierarchy-squint-test"],
    promptRule: "Structure dashboards in three progressive layers—3-5 contextualized KPIs at top, 2-4 filtered diagnostic visuals in the middle, and details-on-demand tables below.",
    promptAvoid: "dumping 15+ equal-weight charts onto one flat page or displaying bare KPI totals without target, period delta, or visible filter state.",
    demoConfig: {
      archetype: "tree-hierarchy-split",
      caption: "A flat 18-widget dashboard creates decision paralysis; Shneiderman's three-tier hierarchy guides eyes from executive status to diagnostic filters to row-level details on demand.",
      modes: [
        {
          id: "flat-wall",
          label: "Flat 18-Chart Wall (Anti-Pattern)",
          rollup: "none",
          root: {
            label: "Everything Dashboard (18 equal cards)",
            value: "6 screens tall",
            children: [
              { label: "8 disconnected KPI counters", value: "no targets", badge: "no context" },
              { label: "6 unrelated pie/line widgets", value: "3 date filters", badge: "conflicts" },
              { label: "4 raw export tables inline", value: "50 columns", badge: "visual noise" },
            ],
          },
          reconciliationNote: "Equal card weight and conflicting local filters hide whether the business is healthy or burning.",
        },
        {
          id: "shneiderman-3-tier",
          label: "3-Tier Shneiderman Hierarchy",
          rollup: "none",
          root: {
            label: "Revenue Health Dashboard (1 persona)",
            value: "3 layers",
            children: [
              {
                label: "Tier 1: Overview Strip (top)",
                value: "4 KPIs + sparklines",
                badge: "✓ 5s scan",
                children: [
                  { label: "Net ARR vs Plan + 12-wk sparkline", value: "$14.2M (+5%)" },
                  { label: "Global filter bar + data freshness", value: "Q4 · synced 10m ago" },
                ],
              },
              {
                label: "Tier 2: Zoom & Filter Diagnostics",
                value: "3 linked charts",
                badge: "✓ interactive",
                children: [
                  { label: "ARR waterfall bridge", value: "click to filter" },
                  { label: "Regional small multiples", value: "shared y-scale" },
                ],
              },
              {
                label: "Tier 3: Details on Demand",
                value: "expandable drawer",
                badge: "✓ row drill",
                children: [
                  { label: "Account table (sorted by variance)", value: "right-aligned tabular nums" },
                ],
              },
            ],
          },
          reconciliationNote: "One global filter bar drives all tiers; executives finish in Tier 1 while analysts click directly into Tier 2 and Tier 3.",
        },
      ],
    },
  },
  {
    slug: "table-design-craft-tabular-numerals",
    term: "Data table design",
    aka: ["tabular numerals", "tnum font variant", "analytical table design", "conditional heatmap cells", "few table design"],
    domain: "data-visualization",
    short: "Build scannable tables with right-aligned tabular numerals, left-aligned text, light horizontal rules, and tints.",
    definition: "A well-crafted table outperforms a chart whenever readers must look up exact values across multiple units simultaneously, yet default HTML and spreadsheet tables sabotage scannability with centered numbers, proportional fonts, and heavy vertical grid cages. Analytical table craft enforces five mechanics: set font-variant-numeric: tabular-nums so digits align vertically by place value, right-align numbers and their column headers, left-align text labels, replace heavy cell borders with subtle horizontal rules and generous row padding, and optionally add low-saturation conditional heatmap shading or inline bars for rapid magnitude scanning.",
    voiceLineage: {
      primaryVoice: "Edward Tufte · Analytical Tables",
      voiceId: "tufte-munzner-viz",
      traditionNote: "Tufte's and Jon Schwabish's typographic table guidelines treating whitespace, tabular digit alignment, and light horizontal rules as the architecture that lets numbers compare vertically.",
    },
    typicalValues: [
      "CSS numeral rule: font-variant-numeric: tabular-nums lining-nums on all numeric columns",
      "Alignment: left-align strings, right-align numbers & numeric headers, consistent decimal precision per column",
      "Gridlines: remove vertical borders; use subtle 1 px horizontal dividers or faint zebra striping only above ~8 columns",
    ],
    implementationNotes: [
      "Apply font-variant-numeric: tabular-nums and fixed decimal places (e.g., 12.4%, 8.0%) so decimal points stack in a razor-straight vertical column.",
      "Right-align numeric cells AND their column headers, while left-aligning text labels and their headers so headers sit directly over their content.",
      "Strip vertical gridlines and heavy cell boxes; group rows via clean whitespace and subtle horizontal rules beneath headers and totals.",
      "Use soft low-chroma sequential or diverging background fills on conditional heatmap cells while keeping >= 4.5:1 foreground text contrast.",
    ],
    antiPatterns: [
      "Left-aligning or centering numbers with variable decimal places (12.4, 8, 105.23), making magnitude comparison impossible at a glance.",
      "Rendering tables in proportional numerals where 111.11 is half the pixel width of 888.88.",
      "Wrapping every cell in thick black vertical and horizontal gridlines that create a prison-bar optical grid.",
      "Applying bright saturated red/green stoplight cell fills that destroy text contrast and overwhelm the table.",
    ],
    triggerPhrases: [
      "tabular numerals",
      "table design best practices",
      "right align numbers table",
      "table gridlines clutter",
      "conditional heatmap table",
      "decimal alignment table",
    ],
    companionTerms: ["bullet-graphs-sparklines-kpis", "data-ink-ratio-chartjunk", "dashboard-information-hierarchy"],
    relatedTerms: ["typographic-scale-measure-leading", "accessible-data-visualization-a11y", "waterfall-bridge-decomposition", "wcag-contrast-non-color-cues", "heatmap"],
    promptRule: "Format analytical tables with right-aligned tabular-nums, fixed decimal precision, left-aligned text, muted horizontal rules, and WCAG-safe conditional shading.",
    promptAvoid: "centering or left-aligning proportional numbers, mixing decimal precision within a column, or boxing cells in heavy vertical gridlines.",
    demoConfig: {
      archetype: "schema-contract-validator",
      caption: "Validate an analytical KPI table contract: breaking tabular numerals, right-alignment, or contrast-safe horizontal rules immediately degrades vertical scanning accuracy.",
      baselineSchema: [
        { field: "numeric_font", type: "css", required: true, constraint: "font-variant-numeric: tabular-nums" },
        { field: "numeric_alignment", type: "enum", required: true, constraint: "right-aligned cells + headers" },
        { field: "decimal_precision", type: "format", required: true, constraint: "uniform per column (e.g. 0.0%)" },
        { field: "rules_and_borders", type: "style", required: true, constraint: "no vertical grid; subtle horizontal dividers" },
        { field: "heatmap_contrast", type: "wcag", required: true, constraint: ">= 4.5:1 text contrast over cell tint" },
      ],
      mutations: [
        {
          id: "centered-proportional",
          label: "Centered proportional numbers + mixed decimals",
          diffSummary: "text-align: center; proportional digits; values formatted as 8, 12.4, 105.23",
          severity: "breaking",
          failingChecks: ["numeric_font: digits shift horizontally by width", "numeric_alignment: place values unaligned", "decimal_precision: inconsistent decimals"],
          downstreamImpact: "Executives misread 8.9 as larger than 105.2 during rapid vertical column scan.",
        },
        {
          id: "heavy-grid-stoplight",
          label: "Full black cell grid + saturated red/green fills",
          diffSummary: "border: 1px solid #000 on all 4 sides; bright #FF0000 / #00FF00 cell backgrounds",
          severity: "breaking",
          failingChecks: ["rules_and_borders: vertical cage adds non-data ink", "heatmap_contrast: dark text over neon red fails 4.5:1"],
          downstreamImpact: "Prison-bar grid clutter and unreadable red/green cells fail WCAG AA and colorblind review.",
        },
        {
          id: "clean-subtle-stripe",
          label: "Add 2% gray zebra striping on 10-column wide table",
          diffSummary: "Even rows get #F9FAFB tint; tabular-nums and right-alignment intact",
          severity: "compatible",
          failingChecks: [],
          downstreamImpact: "Aids horizontal eye tracking across wide 10+ column tables without adding heavy grid ink.",
        },
      ],
    },
  },
  {
    slug: "interactive-brushing-cross-filtering",
    term: "Brushing and linking",
    aka: ["cross-filtering", "coordinated multiple views", "linked highlighting"],
    domain: "data-visualization",
    short: "Link multiple views so brushing highlights or filters siblings in under 100 ms while preserving total context.",
    definition: "Brushing and linking connects two or more views of the same dataset so selecting a region, time window, or category in one chart immediately updates every sibling view. Linked highlighting (dimming unselected marks while preserving the dimmed total baseline) is usually stronger than destructive cross-filtering because readers see both the selected subset and its share of the whole simultaneously. Keep interaction latency under 100 milliseconds via client-side indexed cross-filter structures (like DuckDB-Wasm, Crossfilter, or Mosaic) or debounced queries, and always surface an explicit active-filter pill with one-click reset.",
    voiceLineage: {
      primaryVoice: "Mike Bostock · Interactive Graphics",
      voiceId: "tufte-munzner-viz",
      traditionNote: "An interactive exploration paradigm from Becker-Cleveland brushing and Crossfilter through Bostock and Mosaic where sub-100ms linked selections turn static dashboards into live analytical instruments.",
    },
    typicalValues: [
      "Perceived direct-manipulation latency budget: <= 16-100 ms per brush move (60 fps ideal)",
      "Preferred linked mode: linked highlight (preserve dimmed 100% total ghost) over destructive hide-everything filtering",
      "Always display active selection predicate pill + single-click Clear / Esc reset",
    ],
    implementationNotes: [
      "Default linked views to highlight-with-context (keeping the unselected total visible in faint gray) so users can judge share-of-total while brushing.",
      "Pre-aggregate or index filterable dimensions client-side (Crossfilter, Mosaic data cubes, or DuckDB-Wasm) so drag-brushing stays smooth under 100 ms.",
      "Display every active brush/click filter as a removable chip in the top bar and support pressing Escape to reset all selections.",
      "Provide explicit visual affordances (cursor crosshair, subtle selection handles, clickable bar hover outline) so users know a chart supports brushing.",
    ],
    antiPatterns: [
      "Firing an unthrottled warehouse SQL query on every mousemove pixel during a brush drag, freezing the UI for 4 seconds.",
      "Applying destructive cross-filtering with no active-filter indicator so users screenshot a filtered subset thinking it is global.",
      "Hiding critical insight exclusively behind hover tooltips that vanish on touchscreens, printouts, and static executive exports.",
      "Rescaling sibling y-axes unpredictably on every click without transition or ghost baseline, destroying spatial memory.",
    ],
    triggerPhrases: [
      "brushing and linking",
      "cross filtering dashboard",
      "linked views visualization",
      "interactive chart selection",
      "brush drag latency",
      "highlight vs filter views",
    ],
    companionTerms: ["dashboard-information-hierarchy", "svg-canvas-webgl-rendering-thresholds", "responsive-visualization-mobile-reflow"],
    relatedTerms: ["scatterplots-overplotting-mitigation", "sankey-alluvial-flow-diagrams", "choropleth-area-bias-cartograms", "search-filter-facet-ergonomics"],
    promptRule: "Coordinate linked views with sub-100ms highlight-in-context brushing, visible removable filter pills, and one-click Escape reset.",
    promptAvoid: "firing unthrottled backend queries on brush drag, hiding active filter state, or locking primary findings behind hover-only tooltips.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "Coordinated brushing needs fast predicate evaluation and clear context: unthrottled server round-trips stall interaction, whereas indexed client-side highlighting responds in < 20 ms.",
      nodes: [
        { id: "brush", label: "Pointer / keyboard brush", layer: "1. Input", defaultLatencyMs: 4 },
        { id: "predicate", label: "Predicate broadcast", layer: "2. State", defaultLatencyMs: 3 },
        { id: "query", label: "Indexed rollup / cube", layer: "3. Compute", defaultLatencyMs: 12 },
        { id: "linked-draw", label: "Sibling view highlight", layer: "4. Render", defaultLatencyMs: 8 },
        { id: "pill-sync", label: "Filter pill & URL sync", layer: "5. Feedback", defaultLatencyMs: 2 },
      ],
      edges: [
        { from: "brush", to: "predicate" },
        { from: "predicate", to: "query" },
        { from: "query", to: "linked-draw" },
        { from: "predicate", to: "pill-sync" },
      ],
      scenarios: [
        {
          id: "unthrottled-sql",
          label: "Unthrottled Warehouse Requery",
          nodeStates: { brush: "healthy", predicate: "healthy", query: "failed", "linked-draw": "degraded", "pill-sync": "skipped" },
          summaryMetric: { label: "Brush update latency", value: "3,400 ms" },
          explanation: "Every drag tick fires a cold SQL query and hides active filters, causing jank and stale out-of-order redraws.",
        },
        {
          id: "indexed-highlight",
          label: "Indexed Linked Highlighting",
          nodeStates: { brush: "healthy", predicate: "healthy", query: "healthy", "linked-draw": "healthy", "pill-sync": "healthy" },
          summaryMetric: { label: "Brush update latency", value: "27 ms" },
          explanation: "Pre-indexed client data cubes dim unselected background marks in 27 ms while showing removable filter pills.",
        },
      ],
    },
  },
  {
    slug: "responsive-visualization-mobile-reflow",
    term: "Responsive visualization (mobile reflow & touch tooltips)",
    aka: ["responsive charts", "mobile data visualization", "touch tooltips", "label collision avoidance"],
    domain: "data-visualization",
    short: "Restructure mobile charts at native pixels—transposing bars, pruning colliding labels, and docking tap readouts.",
    definition: "Shrinking a 960 px desktop SVG via CSS viewBox scaling onto a 375 px phone turns 12 px axis labels into unreadable 4 px ants and breaks hover-only tooltips completely. True responsive visualization restructures geometry by container width: transpose vertical column charts into horizontal bars so category labels read cleanly left-to-right, reduce tick density, run greedy or force-directed label collision pruning, switch wide small-multiples grids to single-column or carousel slices, and replace pointer hover tooltips with fixed top-of-chart tap scrubbing readouts that never hide under the user's thumb.",
    voiceLineage: {
      primaryVoice: "Mike Bostock · Responsive Charts",
      voiceId: "tufte-munzner-viz",
      traditionNote: "An editorial newsroom and Observable Plot responsive engineering craft that redraws layout, typography, and touch interactions per container width instead of blindly scaling desktop SVGs.",
    },
    typicalValues: [
      "Minimum readable mobile chart typography: >= 11-12 px (never CSS-scaled below 10 px)",
      "Mobile tick budget: 3-5 x-axis ticks and 3-4 y-axis ticks (vs 8-12 on desktop)",
      "Touch interaction: fixed summary readout header + tap/drag scrubber instead of finger-occluded floating tooltips",
    ],
    implementationNotes: [
      "Measure container width with ResizeObserver and re-run D3/Plot scales at native CSS pixels so font sizes stay crisp at 12-14 px on every screen.",
      "Transpose vertical bar charts with long category names into horizontal bar charts below ~600 px width instead of rotating x-axis text 45 degrees.",
      "Dock touch scrub readouts cleanly above the plot area so the user's finger never covers the tooltip numbers.",
      "Run deterministic label collision checks that prioritize start, end, min, max, and highlighted focal series on narrow viewports.",
    ],
    antiPatterns: [
      "Using a static SVG viewBox to shrink a 1000 px wide chart proportionally onto a 360 px mobile screen.",
      "Rotating 15 mobile x-axis labels vertically at 90 degrees or letting adjacent tick labels overlap into unreadable ink.",
      "Hiding exact values behind mouseenter-only tooltips that touch devices cannot trigger cleanly.",
      "Maintaining a 16:9 ultra-wide ribbon aspect ratio on mobile so the plot collapses to 90 px tall.",
    ],
    triggerPhrases: [
      "responsive data visualization",
      "mobile chart reflow",
      "touch tooltip chart",
      "svg viewbox shrinks text",
      "overlapping axis labels",
      "transpose bar chart mobile",
    ],
    companionTerms: ["aspect-ratio-banking-45-degrees", "direct-labeling-vs-legends", "accessible-data-visualization-a11y"],
    relatedTerms: ["interactive-brushing-cross-filtering", "responsive-breakpoints-content-first", "layout-shift-aspect-ratio-reservation", "svg-canvas-webgl-rendering-thresholds"],
    promptRule: "Redraw responsive charts at native pixel dimensions—transposing narrow bar charts, thinning ticks, pruning label collisions, and docking tap-scrub readouts above the finger.",
    promptAvoid: "CSS-scaling desktop SVGs down to microscopic mobile text or relying on hover-only tooltips.",
    demoConfig: {
      archetype: "schema-contract-validator",
      caption: "Validate a responsive chart contract across 375 px mobile viewports: blind SVG shrinking, hover-only tooltips, and unpruned ticks break mobile legibility.",
      baselineSchema: [
        { field: "font_size_px", type: "number", required: true, constraint: ">= 12 px native CSS pixels (no viewBox shrink)" },
        { field: "bar_orientation", type: "enum", required: true, constraint: "horizontal bars below 600 px width" },
        { field: "touch_readout", type: "interaction", required: true, constraint: "tap/drag scrubber docked above plot" },
        { field: "label_collision", type: "layout", required: true, constraint: "0 overlapping tick or direct labels" },
      ],
      mutations: [
        {
          id: "viewbox-shrink",
          label: "Scale 960 px SVG via CSS viewBox to 360 px",
          diffSummary: "Desktop SVG shrunk by 0.375x; 12 px ticks render at 4.5 px",
          severity: "breaking",
          failingChecks: ["font_size_px: 4.5 px unreadable on phone", "bar_orientation: vertical labels clipped"],
          downstreamImpact: "Mobile executives pinch-zoom repeatedly and abandon the chart.",
        },
        {
          id: "hover-only-tooltip",
          label: "Mouseover-only floating tooltip + 14 x-ticks",
          diffSummary: "Values visible only on hover; 14 monthly ticks collide horizontally",
          severity: "breaking",
          failingChecks: ["touch_readout: hover unavailable on touch", "label_collision: 14 ticks overlap at 375 px"],
          downstreamImpact: "Touch users cannot inspect values and finger covers floating popovers.",
        },
        {
          id: "adaptive-reflow",
          label: "Transpose to horizontal bars + top tap readout",
          diffSummary: "ResizeObserver switches to horizontal bars, 4 ticks, 12 px labels, docked scrub header",
          severity: "compatible",
          failingChecks: [],
          downstreamImpact: "Labels stay crisp, zero collisions occur, and thumb scrubbing stays unobstructed.",
        },
      ],
    },
  },
  {
    slug: "svg-canvas-webgl-rendering-thresholds",
    term: "SVG vs. Canvas vs. WebGL",
    aka: ["svg vs canvas vs webgl", "chart rendering performance", "large dataset visualization", "dom node bottleneck"],
    domain: "data-visualization",
    short: "Use SVG under 3k marks, Canvas 2D up to 50k, and WebGL plus spatial hit-testing beyond 50k with an SVG overlay.",
    definition: "Every SVG mark creates a live browser DOM node with layout, style, and event overhead: rendering 50,000 SVG circles stalls main-thread frame times, spikes memory, and freezes pan/zoom interaction. Match the rendering backend to mark count: SVG excels up to roughly 1,000 to 3,000 elements with crisp vector scaling and native DOM/ARIA accessibility; HTML5 Canvas 2D paints 3,000 to 50,000 marks smoothly in a single bitmap layer (paired with a D3 quadtree for hover hit-testing); and WebGL/WebGPU (via Deck.gl or custom instanced shaders) handles 100k to 10M+ points at 60 fps. Hybrid layers—Canvas or WebGL for dense data marks underneath a lightweight SVG overlay for axes, annotations, and keyboard-focusable summaries—combine speed with crisp typography.",
    voiceLineage: {
      primaryVoice: "Mike Bostock · Browser Rendering",
      voiceId: "tufte-munzner-viz",
      traditionNote: "A browser-graphics engineering discipline balancing SVG DOM ergonomics against Canvas 2D batching, WebGL GPU instancing, and quadtree spatial indexing as mark counts scale.",
    },
    typicalValues: [
      "SVG sweet spot: <= 1,000-3,000 marks (crisp text, CSS styling, direct ARIA nodes)",
      "Canvas 2D sweet spot: 3,000-50,000 marks (16 ms frame budget with quadtree / offscreen pick buffer)",
      "WebGL / WebGPU threshold: > 50,000 marks or real-time 60 fps pan/zoom over millions of points",
    ],
    implementationNotes: [
      "Use a hybrid stack for large charts: paint the 50k data points on Canvas/WebGL and keep axes, gridlines, annotations, and accessible summaries in a lightweight SVG/HTML overlay.",
      "Pre-aggregate or bin server-side (hexbin, M4/LTTB line downsampling) whenever raw points exceed pixel resolution rather than blindly pushing 2 million rows to the browser.",
      "Pair Canvas/WebGL data layers with a D3 quadtree or flatbush spatial index so hover tooltips resolve in O(log N) under 1 ms.",
      "Scale Canvas backing store by window.devicePixelRatio so lines and dots stay razor-sharp on Retina/HiDPI displays.",
    ],
    antiPatterns: [
      "Mounting 40,000 reactive SVG <circle> components inside React/DOM, locking the main thread for 5+ seconds on every filter change.",
      "Dropping all keyboard navigation and screen-reader access when switching from SVG to Canvas instead of keeping an accessible summary overlay.",
      "Streaming 1,000,000 raw time-series points to a 600 px wide line chart without downsampling for the display (M4 for pixel-column extrema or LTTB for approximate shape).",
      "Forgetting devicePixelRatio scaling on Canvas 2D, leaving charts blurry on high-DPI laptops and phones.",
    ],
    triggerPhrases: [
      "svg vs canvas vs webgl",
      "chart freezes large dataset",
      "too many svg dom nodes",
      "canvas quadtree hit testing",
      "downsample large line chart",
      "100k points browser chart",
    ],
    companionTerms: ["scatterplots-overplotting-mitigation", "interactive-brushing-cross-filtering", "accessible-data-visualization-a11y"],
    relatedTerms: ["grammar-of-graphics-layers", "responsive-visualization-mobile-reflow", "layout-thrashing-reflow", "virtualized-list-windowing"],
    promptRule: "Choose SVG for <= 3k marks, Canvas 2D + quadtree for 3k-50k marks, and WebGL or server-side aggregation above 50k marks with a lightweight SVG/HTML axis and a11y overlay.",
    promptAvoid: "rendering tens of thousands of SVG DOM nodes, shipping blurry 1x Canvas bitmaps, or losing keyboard/screen-reader accessibility on Canvas.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "Rendering 80,000 scatter points in raw SVG stalls layout and paint at 4,200 ms; a WebGL/Canvas data layer with quadtree hit-testing and SVG axis overlay holds 60 fps.",
      nodes: [
        { id: "bind", label: "Data bind (80k pts)", layer: "1. Ingest", defaultLatencyMs: 8 },
        { id: "scale", label: "Scale / downsample", layer: "2. Layout", defaultLatencyMs: 6 },
        { id: "paint", label: "GPU / Canvas raster", layer: "3. Paint", defaultLatencyMs: 4 },
        { id: "overlay", label: "SVG axes + ARIA overlay", layer: "4. Chrome", defaultLatencyMs: 3 },
        { id: "hittest", label: "Quadtree hover lookup", layer: "5. Pick", defaultLatencyMs: 1 },
      ],
      edges: [
        { from: "bind", to: "scale" },
        { from: "scale", to: "paint" },
        { from: "scale", to: "overlay" },
        { from: "paint", to: "hittest" },
      ],
      scenarios: [
        {
          id: "svg-80k-stall",
          label: "Pure SVG DOM (80k <circle>)",
          nodeStates: { bind: "degraded", scale: "degraded", paint: "failed", overlay: "degraded", hittest: "failed" },
          summaryMetric: { label: "Frame time (80k pts)", value: "4,200 ms (0.2 fps)" },
          explanation: "80k DOM nodes exhaust browser style/layout/paint pipelines and freeze brush and hover responsiveness.",
        },
        {
          id: "hybrid-webgl-svg",
          label: "Hybrid WebGL + SVG Overlay + Quadtree",
          nodeStates: { bind: "healthy", scale: "healthy", paint: "healthy", overlay: "healthy", hittest: "healthy" },
          summaryMetric: { label: "Frame time (80k pts)", value: "14 ms (60 fps)" },
          explanation: "Instanced WebGL draws 80k points in 4 ms while a tiny SVG/HTML layer keeps crisp HiDPI labels and keyboard/ARIA access.",
        },
      ],
    },
  },
  {
    slug: "aggregation-bias-binning-maup",
    term: "Aggregation bias in charts (binning & MAUP)",
    aka: ["aggregation honesty", "binning sensitivity", "modifiable areal unit problem", "simpson's paradox in charts"],
    domain: "data-visualization",
    short: "Test bin widths, spatial units (MAUP), incomplete periods, and subgroup mix so aggregation never inverts truth.",
    definition: "Visual patterns are frequently artifacts of how raw observations were grouped before plotting: shifting histogram bin edges or widths can split one peak into two or erase a bimodal dip, redrawing spatial polygons changes regional correlations (the Modifiable Areal Unit Problem, or MAUP), and plotting a single blended trend line can hide Simpson's Paradox where every subgroup moves in the opposite direction of the aggregate. Avoiding aggregation bias requires testing sensitivity across at least two bin widths or spatial scales, checking key confounding segments via small multiples, and never plotting an unweighted average of subgroup percentages.",
    voiceLineage: {
      primaryVoice: "Alberto Cairo · Aggregation Traps",
      voiceId: "tufte-munzner-viz",
      traditionNote: "A statistical-visual integrity safeguard warning that every bin edge, time rollup, and map boundary is an analytical choice that can create or invert the visible story.",
    },
    typicalValues: [
      "Histogram sanity check: inspect 2-3 binwidths (e.g., Freedman-Diaconis plus half and double) before finalizing",
      "Time rollup check: verify weekly/monthly rollups against daily data so boundary spikes or partial final periods do not mislead",
      "Confounder check: facet top-line trend by major mix dimension (device, plan tier, region) to rule out Simpson's reversal",
    ],
    implementationNotes: [
      "Always exclude or visually dash incomplete trailing periods (such as a partial current week or month) so charts never show a fake cliff on the right edge.",
      "Inspect at least two histogram bin widths or pair histograms with a KDE/beeswarm to verify that visible peaks are real structure, not bin-edge artifacts.",
      "Check aggregate trends against small multiples split by key mix segments so Simpson's Paradox reversals are caught before publication.",
      "Document spatial and temporal aggregation units explicitly (e.g., ZIP vs county vs 5 km hex grid) when mapping or rolling up metrics.",
    ],
    antiPatterns: [
      "Plotting an incomplete current month alongside full prior months so the final bar always plunges off a cliff.",
      "Tuning histogram bin edges until a desired narrative bump appears while ignoring alternative bin widths.",
      "Presenting a blended company-wide conversion line without checking whether mobile/desktop mix shift reversed the underlying segment trends.",
      "Taking a naive unweighted mean of regional rates or monthly percentages in a chart aggregation step.",
    ],
    triggerPhrases: ["histogram changes with bin width", "modifiable areal unit problem", "maup", "simpsons paradox in chart", "last month looks like a drop", "aggregate trend hides subgroups"],
    companionTerms: ["distribution-plots-bimodality", "choropleth-area-bias-cartograms", "simpsons-paradox"],
    relatedTerms: ["ecological-fallacy", "avg-of-averages-simpson-sql", "temporal-aggregation-mta", "histogram"],
    promptRule: "Verify chart patterns across alternative bin widths, spatial units, and mix-stratified small multiples, and dash or exclude incomplete trailing periods.",
    promptAvoid: "plotting partial current periods as full drops, cherry-picking histogram bin widths, or hiding Simpson's reversals inside unstratified aggregates.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "Aggregation choices can invert reality before a single pixel renders: checking bin sensitivity, incomplete-period cutoffs, and subgroup mix prevents visual Simpson's reversals.",
      nodes: [
        { id: "raw", label: "Raw event rows", layer: "1. Source", defaultLatencyMs: 5 },
        { id: "cutoff", label: "Complete-period guard", layer: "2. Window", defaultLatencyMs: 3 },
        { id: "bin-check", label: "Bin / MAUP sensitivity", layer: "3. Group", defaultLatencyMs: 8 },
        { id: "stratify", label: "Subgroup mix check", layer: "4. Facet", defaultLatencyMs: 6 },
        { id: "render", label: "Published graphic", layer: "5. Output", defaultLatencyMs: 4 },
      ],
      edges: [
        { from: "raw", to: "cutoff" },
        { from: "cutoff", to: "bin-check" },
        { from: "bin-check", to: "stratify" },
        { from: "stratify", to: "render" },
      ],
      scenarios: [
        {
          id: "naive-rollup",
          label: "Unchecked Blended Rollup",
          nodeStates: { raw: "healthy", cutoff: "failed", "bin-check": "skipped", stratify: "failed", render: "degraded" },
          summaryMetric: { label: "Apparent vs true trend", value: "-4% blended (+3% each)" },
          explanation: "Partial final week fakes a crash while desktop-to-mobile mix shift creates a Simpson's reversal across the aggregate line.",
        },
        {
          id: "verified-agg",
          label: "Sensitivity-Checked & Stratified",
          nodeStates: { raw: "healthy", cutoff: "healthy", "bin-check": "healthy", stratify: "healthy", render: "healthy" },
          summaryMetric: { label: "Apparent vs true trend", value: "+3% both segments" },
          explanation: "Incomplete trailing week is dashed/excluded, bin sensitivity is confirmed, and small multiples expose both improving segments.",
        },
      ],
    },
  },
  {
    slug: "accessible-data-visualization-a11y",
    term: "Accessible data visualization (alt text, keyboard & patterns)",
    aka: ["accessible charts", "chart alt text formula", "dataviz a11y", "keyboard navigable chart", "pattern fill redundancy"],
    domain: "data-visualization",
    short: "Make charts accessible via 4-part alt text, WCAG contrast, non-color redundancy, keyboard navigation, and tables.",
    definition: "Data visualizations routinely lock out blind, low-vision, color-blind, and keyboard-only users by shipping unlabeled canvas/SVG blobs, relying solely on red-green hues, or requiring mouse hover to read values. Accessible visualization applies Amy Cesal's four-part alt-text formula (chart type, data type, headline takeaway, and link to underlying data), enforces WCAG 2.1 AA contrast (>= 4.5:1 text, >= 3:1 graphical marks), pairs color with redundant shape, dash style, direct labels, or pattern fills, supports roving keyboard focus with polite ARIA announcements, and offers a toggleable semantic HTML table or CSV download.",
    voiceLineage: {
      primaryVoice: "Claus Wilke · Inclusive Graphics",
      voiceId: "tufte-munzner-viz",
      traditionNote: "An inclusive visualization standard combining Amy Cesal's alt-text formula, Frank Elavsky's Chartability heuristics, and WCAG contrast so insights reach every reader regardless of modality.",
    },
    typicalValues: [
      "Alt-text formula: [Chart type] of [data type] where [key takeaway]; link/toggle to full data table",
      "WCAG 2.1 AA contrast: >= 4.5:1 for all labels/text and >= 3:1 for adjacent bars, lines, and graphical marks",
      "Redundant encoding: pair every hue with shape, stroke dash, pattern fill, or direct text label",
    ],
    implementationNotes: [
      "Write structured alt text or aria-description covering chart type, axes/variables, and the headline takeaway—never generic strings like chart.png.",
      "Ensure every graphical mark (bars, lines, dots, error whiskers) achieves >= 3:1 contrast against the plot background, and every text label achieves >= 4.5:1.",
      "Double-encode series with stroke dash styles, distinct marker shapes, subtle hatch patterns, or direct labels so color is never the sole carrier of meaning.",
      "Expose keyboard traversal (Tab into chart, Left/Right arrows across points with aria-live readout) plus a semantic HTML table fallback for screen readers.",
    ],
    antiPatterns: [
      "Shipping an interactive chart as an unlabeled <canvas> or bare <svg> with zero alt text, ARIA role, or companion data table.",
      "Encoding pass/fail or multi-series lines with red and green hues alone at identical stroke width and luminance.",
      "Making hover tooltips mouse-only so keyboard-only and screen-reader users can never inspect underlying values.",
      "Using pale gray 2:1 axis labels and faint pastel series strokes that vanish for low-vision users or projectors.",
    ],
    triggerPhrases: [
      "accessible data visualization",
      "chart alt text",
      "screen reader chart",
      "keyboard chart navigation",
      "pattern fill colorblind",
      "wcag chart contrast",
    ],
    companionTerms: ["data-color-palettes-viridis", "direct-labeling-vs-legends", "responsive-visualization-mobile-reflow"],
    relatedTerms: ["wcag-contrast-non-color-cues", "aria-landmarks-keyboard-roving", "screen-reader-accessible-names", "high-contrast-forced-colors-mode"],
    promptRule: "Ship every chart with 4-part alt text, >= 4.5:1 text and >= 3:1 mark contrast, non-color redundancy (labels/patterns/shapes), keyboard traversal, and an HTML data table fallback.",
    promptAvoid: "publishing unlabeled canvas/SVG graphics, red-green-only encodings, faint < 3:1 marks, or mouse-only value readouts.",
    demoConfig: {
      archetype: "schema-contract-validator",
      caption: "Check a chart against accessibility gates before release: omitting alt text, non-color cues, keyboard navigation, or contrast locks out a large share of readers.",
      baselineSchema: [
        { field: "alt_text_summary", type: "string", required: true, constraint: "chart type + variables + key takeaway" },
        { field: "mark_and_text_contrast", type: "wcag", required: true, constraint: ">= 3:1 marks, >= 4.5:1 text" },
        { field: "non_color_redundancy", type: "encoding", required: true, constraint: "direct labels, shapes, dashes, or patterns" },
        { field: "keyboard_and_table", type: "a11y", required: true, constraint: "arrow-key focus + semantic HTML table toggle" },
      ],
      mutations: [
        {
          id: "unlabeled-canvas",
          label: "Bare <canvas> with hover-only tooltip and no table",
          diffSummary: "Missing role/alt summary, no keyboard focus, no data table fallback",
          severity: "breaking",
          failingChecks: ["alt_text_summary: screen reader announces blank region", "keyboard_and_table: unreachable without mouse"],
          downstreamImpact: "Screen-reader and keyboard users receive zero information from the visual.",
        },
        {
          id: "color-only-pastel",
          label: "Red/green pastel lines (2.1:1 contrast) with legend only",
          diffSummary: "Identical 1.5 px solid strokes differentiated solely by low-contrast red vs green",
          severity: "breaking",
          failingChecks: ["mark_and_text_contrast: 2.1:1 fails WCAG 1.4.11", "non_color_redundancy: indistinguishable under deuteranopia"],
          downstreamImpact: "Color-vision-deficient readers and low-vision viewers cannot tell which series won.",
        },
        {
          id: "full-inclusive-chart",
          label: "Okabe-Ito + direct labels + dash style + table toggle",
          diffSummary: "4-part alt text, 4.8:1 text, 3.6:1 strokes, arrow-key scrub + View as Table",
          severity: "compatible",
          failingChecks: [],
          downstreamImpact: "Full insight parity across screen readers, keyboard users, colorblind viewers, and print.",
        },
      ],
    },
  },
  {
    slug: "executive-deck-narrative-sequencing",
    term: "Data storytelling for executives",
    aka: ["narrative sequencing", "data storytelling arc", "setup tension evidence decision", "pyramid principle deck", "executive chart deck"],
    domain: "data-visualization",
    short: "Sequence executive decks in a Setup -> Tension -> Evidence -> Decision arc with one chart per slide, not dumps.",
    definition: "Analysts naturally present work in the chronological order they explored it—table cleaning, five exploratory cuts, then a buried recommendation on slide 19—by which time executives have lost the thread or interrupted on slide 3. Narrative sequencing flips exploratory chronology into a decision arc (aligned with Barbara Minto's Pyramid Principle and Cole Nussbaumer Knaflic's storytelling structure): frame the shared baseline and stakes (Setup), surface the concrete gap or risk demanding action (Tension), present 2 to 3 single-message charts built progressively with consistent color/axis grammar (Evidence), and close with quantified options and a clear ask (Decision). Move secondary cuts, sensitivity checks, and SQL definitions to a clearly indexed appendix.",
    voiceLineage: {
      primaryVoice: "Alberto Cairo · Visual Storytelling",
      voiceId: "tufte-munzner-viz",
      traditionNote: "An executive communication discipline merging Cairo's explanatory visual hierarchy with Pyramid Principle sequencing so every slide advances one decision instead of recapping analyst archaeology.",
    },
    typicalValues: [
      "1 headline claim + 1 primary chart per executive slide (never 4 unrelated micro-charts per slide)",
      "Core narrative arc: 1 Setup slide -> 1 Tension slide -> 2-4 Evidence slides -> 1 Decision/Options slide",
      "Consistent visual grammar: lock series colors, axis orientation, and units across the entire deck",
    ],
    implementationNotes: [
      "State the headline recommendation upfront in the executive summary, then walk Setup -> Tension -> Evidence -> Decision so skeptics see proof in order.",
      "Keep one consistent color assignment for each segment or product line across every slide so executives never re-learn the palette mid-deck.",
      "Build complex multi-series graphics progressively across 2 beats (context baseline first, then highlighted focal driver) rather than dropping 10 lines at once.",
      "Park methodology caveats, full tables, and alternative sensitivity cuts in numbered appendix slides linked to anticipate Q&A without bloating the main arc.",
    ],
    antiPatterns: [
      "Presenting a 25-slide chronological work diary ('first we pulled Stripe data, then we tried three joins...') before reaching the conclusion.",
      "Cramming four miniature dashboards onto one slide with tiny 8 px labels and conflicting color palettes.",
      "Flipping color meanings mid-deck (making Enterprise blue on slide 3 and red on slide 6).",
      "Ending an analytical presentation with 'Here is the data, what do you think?' instead of quantified trade-offs and a clear decision ask.",
    ],
    triggerPhrases: [
      "executive deck storytelling",
      "narrative sequencing charts",
      "setup tension evidence decision",
      "data dump presentation",
      "one chart per slide",
      "pyramid principle analytics",
    ],
    companionTerms: ["action-titles-callout-hierarchy", "waterfall-bridge-decomposition", "pre-attentive-visual-popout"],
    relatedTerms: ["uncertainty-error-visualization", "dashboard-information-hierarchy", "small-multiples-vs-spaghetti", "data-ink-ratio-chartjunk"],
    promptRule: "Sequence executive analytics decks in a Setup -> Tension -> Evidence -> Decision arc with one action-titled chart per slide, locked cross-slide colors, and appendix backup.",
    promptAvoid: "delivering chronological analyst work diaries, cramming multiple micro-charts per slide, or changing color assignments mid-deck.",
    demoConfig: {
      archetype: "funnel-flow-sankey",
      caption: "Executive comprehension drops off sharply across a chronological data-dump deck; a tight Setup -> Tension -> Evidence -> Decision arc carries alignment all the way to an approved decision.",
      modes: [
        {
          id: "data-dump-deck",
          label: "Chronological Data-Dump Deck",
          steps: [
            { label: "Setup: 10 executives start meeting", count: 100, pctOfStart: 100 },
            { label: "Slide 4: 4-chart methodology dump", count: 55, pctOfStart: 55, dropoffNote: "45% derailed debating definitions" },
            { label: "Slide 12: Unrelated exploratory cuts", count: 25, pctOfStart: 25, dropoffNote: "Attention lost before evidence lands" },
            { label: "Decision reached in meeting", count: 10, pctOfStart: 10, dropoffNote: "Deferred to 'follow-up sync'" },
          ],
          headlineMetric: { label: "In-meeting decision alignment", value: "10%" },
        },
        {
          id: "narrative-arc",
          label: "Setup -> Tension -> Evidence -> Decision",
          steps: [
            { label: "Setup: Shared baseline & stakes", count: 100, pctOfStart: 100 },
            { label: "Tension: Quantified churn gap", count: 95, pctOfStart: 95, dropoffNote: "Clear problem framed on slide 2" },
            { label: "Evidence: 3 action-titled charts", count: 90, pctOfStart: 90, dropoffNote: "Locked palette + appendix backup" },
            { label: "Decision: Approved action & owner", count: 85, pctOfStart: 85, dropoffNote: "Clear go/no-go vote in session" },
          ],
          headlineMetric: { label: "In-meeting decision alignment", value: "85%" },
        },
      ],
    },
  },
  {
    slug: "heatmap",
    term: "Heatmap",
    aka: ["heat map", "matrix heatmap", "color-coded matrix", "heatmap chart"],
    domain: "data-visualization",
    short: "A heatmap uses color to show how large each value is across a grid or surface.",
    definition: "A heatmap is a chart where color represents a numeric value at each location. In a grid, the row and column labels identify what each cell measures. Giving every row its own color scale can make very different amounts look identical. Use a shared scale to compare amounts across rows, or clearly label row scaling when comparing patterns within rows.",
    voiceLineage: {
      primaryVoice: "Edward Tufte · Heatmap",
      voiceId: "tufte-munzner-viz",
      traditionNote: "The visual comparison tradition treats color scales and the placement of neighboring values as part of the evidence a chart presents."
    },
    typicalValues: [
      "Use a sequential palette that progresses from light to dark for ordered amounts such as ticket counts.",
      "Use a diverging palette centered on zero for changes that can be positive or negative.",
      "Use the same color limits across panels when readers need to compare absolute values.",
      "Keep chronological columns in time order and place similar rows together when looking for shared patterns."
    ],
    implementationNotes: [
      "Define what each row, column and cell represents, including the unit of measurement.",
      "Choose whether the cells should show counts, rates or positions within each row's range.",
      "Set the color limits and label the legend with the quantity the colors actually represent.",
      "Order rows by a meaningful measure or group similar profiles together. Preserve any natural order on the other axis.",
      "Mark missing observations separately from measured zeros and make the underlying values available."
    ],
    antiPatterns: [
      "Rescaling each row independently while comparing volumes gives small and large peaks the same color.",
      "Comparing raw failure counts across groups with different numbers of attempts can make the busiest group look least reliable.",
      "Using unrelated hues for increasing amounts makes the order of values difficult to read.",
      "Leaving rows in arbitrary import order can separate related patterns and hide clusters.",
      "Filling missing cells with zero makes unavailable measurements look like observed results."
    ],
    triggerPhrases: [
      "color a grid by value",
      "heatmap colors look misleading",
      "normalize heatmap by row or globally",
      "compare counts across heatmap rows",
      "how should I sort a heatmap",
      "heatmap for positive and negative values"
    ],
    companionTerms: ["data-color-palettes-viridis", "table-design-craft-tabular-numerals"],
    relatedTerms: [
      "pre-attentive-visual-popout",
      "cohort-triangle-retention-matrix",
      "accessible-data-visualization-a11y",
      "small-multiples-vs-spaghetti"
    ],
    promptRule: "Define the cell measure, use a labeled shared color scale for comparisons across rows and order rows deliberately. Disclose any normalization and distinguish missing values from zero.",
    promptAvoid: "undisclosed row scaling, arbitrary row order and colors that obscure numeric order",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "Compare ticket volumes across teams. Scaling each row from its minimum to its maximum gives 8 and 80 tickets the same peak color. A shared count scale preserves the difference.",
      rowLabels: ["Billing", "Shipping"],
      colLabels: ["Monday", "Tuesday", "Wednesday"],
      colorScale: "sequential",
      modes: [
        {
          id: "row-scaled",
          label: "Scale each team separately",
          cells: [
            [
              {
                value: 0,
                display: "2",
                detail: "2 tickets is the Billing minimum, at 0% of its range."
              },
              {
                value: 50,
                display: "5",
                detail: "5 tickets is halfway between 2 and 8."
              },
              {
                value: 100,
                display: "8",
                detail: "8 tickets is the Billing maximum, at 100% of its range."
              }
            ],
            [
              {
                value: 0,
                display: "20",
                detail: "20 tickets is the Shipping minimum, at 0% of its range."
              },
              {
                value: 50,
                display: "50",
                detail: "50 tickets is halfway between 20 and 80."
              },
              {
                value: 100,
                display: "80",
                detail: "80 tickets is the Shipping maximum, at 100% of its range."
              }
            ]
          ],
          summaryReadout: {
            label: "Peak color",
            value: "Both teams reach 100% of their own range"
          }
        },
        {
          id: "shared-counts",
          label: "Share one ticket scale",
          cells: [
            [
              {
                value: 2,
                display: "2",
                detail: "Billing received 2 tickets on Monday."
              },
              {
                value: 5,
                display: "5",
                detail: "Billing received 5 tickets on Tuesday."
              },
              {
                value: 8,
                display: "8",
                detail: "Billing received 8 tickets on Wednesday."
              }
            ],
            [
              {
                value: 20,
                display: "20",
                detail: "Shipping received 20 tickets on Monday."
              },
              {
                value: 50,
                display: "50",
                detail: "Shipping received 50 tickets on Tuesday."
              },
              {
                value: 80,
                display: "80",
                detail: "Shipping received 80 tickets on Wednesday."
              }
            ]
          ],
          summaryReadout: {
            label: "Wednesday peak",
            value: "80 tickets versus 8, a tenfold difference"
          }
        }
      ]
    }
  },
  {
    slug: "histogram",
    term: "Histogram",
    aka: ["frequency histogram", "frequency distribution chart", "binned distribution", "density histogram"],
    domain: "data-visualization",
    short: "A histogram groups numeric values into intervals and uses bars to show how often values fall in each.",
    definition: "A histogram shows the distribution of a numeric variable by grouping observations into intervals called bins. With equal-width bins, bar height can show the count in each interval. Wide bins can hide gaps, while narrow bins can make random variation look like separate peaks. Check several widths and boundary positions before drawing conclusions about the shape.",
    voiceLineage: {
      primaryVoice: "Edward Tufte · Histogram",
      voiceId: "tufte-munzner-viz",
      traditionNote: "Exploratory graphics asks the reader to check whether a visible pattern survives reasonable changes to how the observations are grouped."
    },
    typicalValues: [
      "Use equal-width bins and counts when the question is how many observations fall in each interval.",
      "For a bin spanning 10 to 20, one valid convention is to include 10 and exclude 20.",
      "For unequal widths, use count divided by bin width so bar area represents count.",
      "For probability density, use count divided by the product of sample size and bin width so total bar area is 1."
    ],
    implementationNotes: [
      "Choose a numeric variable and label the horizontal axis with its unit.",
      "Set a bin width and starting boundary that make sense for the measurement.",
      "Assign every observation to exactly one bin and retain empty intervals between occupied bins.",
      "Try narrower and wider bins, then shift the boundaries to see which gaps and peaks persist.",
      "Label the vertical axis as count, proportion or density and verify that the counts reconcile to the sample size."
    ],
    antiPatterns: [
      "Accepting the first automatic bin width without inspection can conceal a gap between groups.",
      "Counting both endpoints in adjacent bins counts observations on shared boundaries twice.",
      "Removing empty bins makes separated groups appear adjacent.",
      "Using raw counts as heights for unequal-width bins gives wider intervals disproportionate visual area.",
      "Changing bin boundaries between groups makes their apparent peaks difficult to compare."
    ],
    triggerPhrases: [
      "show how my numbers are distributed",
      "how many bins should a histogram have",
      "histogram changes with bin width",
      "which bin gets the boundary value",
      "histogram count vs density",
      "why did my histogram lose a peak"
    ],
    companionTerms: ["distribution-plots-bimodality", "aggregation-bias-binning-maup"],
    relatedTerms: [
      "mean-vs-median-skewed",
      "zero-baseline-truncated-axis",
      "lie-factor-area-distortion",
      "standard-deviation"
    ],
    promptRule: "Choose explicit bin edges, retain empty bins and check the shape at several widths and starting points. Use density for unequal widths and label the vertical axis.",
    promptAvoid: "unchecked bin defaults, overlapping boundaries, omitted empty bins and unequal-width bars with raw count heights",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "Eight support calls lasted between 1 and 11 minutes. Six-minute bins hide the empty interval from 4 up to 8 minutes. Each block represents one call, and each bin excludes its upper edge.",
      leftTable: {
        name: "calls",
        columns: ["call_id", "minutes"],
        rows: [
          [1, 1],
          [2, 2],
          [3, 2],
          [4, 3],
          [5, 8],
          [6, 9],
          [7, 10],
          [8, 11]
        ]
      },
      rightTable: {
        name: "bins",
        columns: ["width_min", "lo", "hi"],
        rows: [
          [6, 0, 6],
          [6, 6, 12],
          [2, 0, 2],
          [2, 2, 4],
          [2, 4, 6],
          [2, 6, 8],
          [2, 8, 10],
          [2, 10, 12]
        ]
      },
      modes: [
        {
          id: "wide-bins",
          label: "Six-minute bins",
          sqlSnippet: "SELECT b.lo, b.hi, COUNT(c.call_id) AS calls,\n       repeat('█', COUNT(c.call_id)::integer) AS bar\nFROM bins AS b\nLEFT JOIN calls AS c\n  ON c.minutes >= b.lo AND c.minutes < b.hi\nWHERE b.width_min = 6\nGROUP BY b.lo, b.hi\nORDER BY b.lo;",
          outputColumns: ["lo", "hi", "calls", "bar"],
          outputRows: [
            [0, 6, 4, "████"],
            [6, 12, 4, "████"]
          ],
          status: "warn",
          metricReadout: {
            label: "Empty bins",
            value: "0 of 2",
            delta: "8 calls counted"
          }
        },
        {
          id: "narrow-bins",
          label: "Two-minute bins",
          sqlSnippet: "SELECT b.lo, b.hi, COUNT(c.call_id) AS calls,\n       repeat('█', COUNT(c.call_id)::integer) AS bar\nFROM bins AS b\nLEFT JOIN calls AS c\n  ON c.minutes >= b.lo AND c.minutes < b.hi\nWHERE b.width_min = 2\nGROUP BY b.lo, b.hi\nORDER BY b.lo;",
          outputColumns: ["lo", "hi", "calls", "bar"],
          outputRows: [
            [0, 2, 1, "█"],
            [2, 4, 3, "███"],
            [4, 6, 0, ""],
            [6, 8, 0, ""],
            [8, 10, 2, "██"],
            [10, 12, 2, "██"]
          ],
          status: "ok",
          metricReadout: {
            label: "Empty bins",
            value: "2 of 6",
            delta: "Same 8 calls counted"
          },
          highlightRows: [2, 3]
        }
      ]
    }
  },
  {
    slug: "scatter-plot",
    term: "Scatter plot",
    aka: ["scatterplot", "scatter chart", "XY plot", "scatter diagram"],
    domain: "data-visualization",
    short: "A scatter plot places each observation on two numeric axes to show how two measurements relate.",
    definition: "A scatter plot draws a point for each observation using one measurement for its horizontal position and another for its vertical position. Both measurements must come from the same observation, or the chart can show a relationship that never existed. Use it to look for trends, curves, clusters and unusual points. An upward or downward pattern alone cannot establish cause and effect.",
    voiceLineage: {
      primaryVoice: "Edward Tufte · Scatter plot",
      voiceId: "tufte-munzner-viz",
      traditionNote: "Exploratory data graphics preserves individual observations so readers can inspect the evidence behind a proposed relationship."
    },
    typicalValues: [
      "Use one point per delivery with distance in kilometers on x and travel time in minutes on y.",
      "Put the explanatory variable on x and the response on y when those roles are clear.",
      "Use the same axis limits across panels when comparing the spread of different groups.",
      "Keep points unconnected when the observations have no meaningful sequence."
    ],
    implementationNotes: [
      "State what a single point represents and choose two numeric measurements for that observation.",
      "Pair the measurements using the observation ID and any time period needed to identify the record.",
      "Check for duplicate matches and report observations missing either coordinate.",
      "Label both axes with measurement names and units, then inspect the points before adding a fitted line.",
      "Describe the observed pattern and consider other explanations before making a causal claim."
    ],
    antiPatterns: [
      "Sorting the two coordinate columns independently manufactures a rising pattern by pairing small values with small values.",
      "Joining measurements on customer ID alone when each customer has several visits can pair values from different visits.",
      "Plotting group averages and describing the result as an individual relationship can conceal variation within groups.",
      "Drawing a straight trend line without inspecting the points can hide a curved relationship.",
      "Calling a positive association proof of causation can lead to an intervention that has no effect."
    ],
    triggerPhrases: [
      "plot two numeric columns against each other",
      "show the relationship between two variables",
      "what goes on the x and y axis",
      "why does my scatter plot form a perfect line",
      "how to pair data for a scatter plot",
      "does a scatter plot prove causation"
    ],
    companionTerms: ["scatterplots-overplotting-mitigation", "correlation-vs-causation-aha"],
    relatedTerms: [
      "linear-regression",
      "confounding-backdoor-criterion",
      "ecological-fallacy",
      "logarithmic-vs-linear-scales",
      "small-multiples-vs-spaghetti"
    ],
    promptRule: "Plot paired numeric measurements from the same observation, label both axes with units and inspect the points before fitting a trend. Describe associations without claiming causation.",
    promptAvoid: "independently sorted coordinates, mismatched observation IDs and causal claims based on a plotted trend",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "Each dot represents a delivery. A traveled 1 km in 20 minutes, B traveled 2 km in 30 minutes and C traveled 3 km in 10 minutes. Sorting times separately invents a perfect rising line.",
      rowLabels: ["30 min", "20 min", "10 min"],
      colLabels: ["1 km", "2 km", "3 km"],
      colorScale: "status",
      modes: [
        {
          id: "sorted-apart",
          label: "Sort both measurements separately",
          cells: [
            [
              {
                value: 0,
                display: "",
                detail: "No point at 1 km and 30 minutes.",
                state: "pruned"
              },
              {
                value: 0,
                display: "",
                detail: "Delivery B belongs here, but its time was moved.",
                state: "pruned"
              },
              {
                value: 1,
                display: "●",
                detail: "C's distance is incorrectly paired with B's time.",
                state: "warn"
              }
            ],
            [
              {
                value: 0,
                display: "",
                detail: "Delivery A belongs here, but its time was moved.",
                state: "pruned"
              },
              {
                value: 1,
                display: "●",
                detail: "B's distance is incorrectly paired with A's time.",
                state: "warn"
              },
              {
                value: 0,
                display: "",
                detail: "No point at 3 km and 20 minutes.",
                state: "pruned"
              }
            ],
            [
              {
                value: 1,
                display: "●",
                detail: "A's distance is incorrectly paired with C's time.",
                state: "warn"
              },
              {
                value: 0,
                display: "",
                detail: "No point at 2 km and 10 minutes.",
                state: "pruned"
              },
              {
                value: 0,
                display: "",
                detail: "Delivery C belongs here, but its time was moved.",
                state: "pruned"
              }
            ]
          ],
          summaryReadout: {
            label: "Correctly paired deliveries",
            value: "0 of 3"
          }
        },
        {
          id: "paired-observations",
          label: "Keep each delivery together",
          cells: [
            [
              {
                value: 0,
                display: "",
                detail: "No delivery took 30 minutes to travel 1 km.",
                state: "pruned"
              },
              {
                value: 1,
                display: "● B",
                detail: "Delivery B traveled 2 km in 30 minutes.",
                state: "active"
              },
              {
                value: 0,
                display: "",
                detail: "No delivery took 30 minutes to travel 3 km.",
                state: "pruned"
              }
            ],
            [
              {
                value: 1,
                display: "● A",
                detail: "Delivery A traveled 1 km in 20 minutes.",
                state: "active"
              },
              {
                value: 0,
                display: "",
                detail: "No delivery took 20 minutes to travel 2 km.",
                state: "pruned"
              },
              {
                value: 0,
                display: "",
                detail: "No delivery took 20 minutes to travel 3 km.",
                state: "pruned"
              }
            ],
            [
              {
                value: 0,
                display: "",
                detail: "No delivery took 10 minutes to travel 1 km.",
                state: "pruned"
              },
              {
                value: 0,
                display: "",
                detail: "No delivery took 10 minutes to travel 2 km.",
                state: "pruned"
              },
              {
                value: 1,
                display: "● C",
                detail: "Delivery C traveled 3 km in 10 minutes.",
                state: "active"
              }
            ]
          ],
          summaryReadout: {
            label: "Correctly paired deliveries",
            value: "3 of 3"
          }
        }
      ]
    }
  },
  {
    slug: "stacked-bar-chart",
    term: "Stacked bar chart",
    aka: ["stacked column chart", "segmented bar chart", "100% stacked bar chart", "percentage bar chart"],
    domain: "data-visualization",
    short: "A stacked bar chart splits each bar into segments that add up to its total.",
    definition: "A stacked bar chart shows a total and its parts by placing segments end to end in each bar. Middle segments are hard to compare because they start at different positions. Use absolute stacks to compare totals and 100% stacks to compare shares. Put the category readers care about most against the zero baseline.",
    voiceLineage: {
      primaryVoice: "Edward Tufte · Stacked bar chart",
      voiceId: "tufte-munzner-viz",
      traditionNote: "The graphical perception tradition favors a shared baseline when readers need to judge small differences in size."
    },
    typicalValues: [
      "Absolute stacks use the original units and start at zero.",
      "For a 100% stack, divide each segment by its bar's positive total and format the result as a percentage.",
      "Use grouped bars when readers need to compare every category across groups."
    ],
    implementationNotes: [
      "Choose the groups for the bars and the categories for the segments.",
      "Check that categories do not overlap and that their values sum to the intended total.",
      "Choose counts or percentages based on the comparison readers need.",
      "Keep category order and colors consistent across bars. Place the main category first.",
      "Label the axis with the unit and show the original totals alongside percentage bars when volume matters."
    ],
    antiPatterns: [
      "Stacking overlapping categories counts some observations twice and inflates the total.",
      "Putting the main category in the middle makes changes in its size harder to see.",
      "Normalizing every bar to 100% hides differences in total volume.",
      "Sorting segments separately within each bar makes the same category change position across groups."
    ],
    triggerPhrases: [
      "show totals and breakdown in one chart",
      "stacked bars or grouped bars",
      "why are the middle bars hard to compare",
      "make every bar add up to 100 percent",
      "compare category shares across stores"
    ],
    companionTerms: ["part-to-whole-encodings", "zero-baseline-truncated-axis", "cleveland-mcgill-encoding-hierarchy"],
    relatedTerms: [
      "small-multiples-vs-spaghetti",
      "direct-labeling-vs-legends",
      "data-color-palettes-viridis",
      "accessible-data-visualization-a11y"
    ],
    promptRule: "Stack mutually exclusive parts in a consistent order. Use absolute values for totals or 100% stacks for shares, and align the main category at zero.",
    promptAvoid: "floating baselines for the main comparison, overlapping categories, or percentage stacks that hide needed totals",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "Which store sold more online orders? Each square represents 10 orders. Blue shows online sales, orange shows store sales and green shows phone sales.",
      rowLabels: ["North", "South"],
      colLabels: ["Orders by channel", "Online orders", "Total orders"],
      colorScale: "status",
      modes: [
        {
          id: "floating",
          label: "Online in the middle",
          cells: [
            [
              {
                value: 60,
                display: "🟧🟧🟦🟦🟦🟩",
                detail: "20 store orders, 30 online orders and 10 phone orders.",
                state: "warn"
              },
              {
                value: 30,
                display: "30",
                detail: "The blue segment starts at 20 and ends at 50.",
                state: "warn"
              },
              {
                value: 60,
                display: "60",
                detail: "Online orders account for 50% of the total.",
                state: "active"
              }
            ],
            [
              {
                value: 80,
                display: "🟧🟧🟧🟧🟧🟦🟦🟩",
                detail: "50 store orders, 20 online orders and 10 phone orders.",
                state: "warn"
              },
              {
                value: 20,
                display: "20",
                detail: "The blue segment ends farther right at 70 even though it is shorter.",
                state: "warn"
              },
              {
                value: 80,
                display: "80",
                detail: "Online orders account for 25% of the total.",
                state: "active"
              }
            ]
          ],
          summaryReadout: {
            label: "Online segment starting points",
            value: "20 and 50 orders"
          }
        },
        {
          id: "aligned",
          label: "Online against zero",
          cells: [
            [
              {
                value: 60,
                display: "🟦🟦🟦🟧🟧🟩",
                detail: "30 online orders, 20 store orders and 10 phone orders.",
                state: "active"
              },
              {
                value: 30,
                display: "30",
                detail: "The blue segment runs from zero to 30.",
                state: "active"
              },
              {
                value: 60,
                display: "60",
                detail: "Changing the segment order preserves the total.",
                state: "active"
              }
            ],
            [
              {
                value: 80,
                display: "🟦🟦🟧🟧🟧🟧🟧🟩",
                detail: "20 online orders, 50 store orders and 10 phone orders.",
                state: "active"
              },
              {
                value: 20,
                display: "20",
                detail: "The blue segment runs from zero to 20.",
                state: "active"
              },
              {
                value: 80,
                display: "80",
                detail: "South has more orders overall but fewer online orders.",
                state: "active"
              }
            ]
          ],
          summaryReadout: {
            label: "Online orders",
            value: "North leads by 10"
          }
        }
      ]
    }
  }
];


