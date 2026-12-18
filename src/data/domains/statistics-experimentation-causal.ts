import type { LexiconTerm } from '../types';

/** Statistics, Experimentation & Causal Inference (2 of 32 — Batch 1 migrates the v1 terms; new terms land in later batches). */
export const STATISTICS_EXPERIMENTATION_CAUSAL_TERMS: LexiconTerm[] = [
  {
    slug: "survivorship-bias",
    term: "Survivorship Bias",
    aka: [
      "survivor bias",
      "denominator bias",
      "missing churned users",
      "selection bias"
    ],
    domain: "statistics-experimentation-causal",
    short: "Metrics computed only on entities that survived silently drop the ones that churned or failed.",
    definition: "Survivorship bias distorts metrics when your query only includes entities that \"survived\" (e.g., active customers or completed orders) and silently drops those that churned, failed, or canceled. Averages, conversion rates and lifetime values then describe only the winners, overstating how well the whole population performs.",
    voiceLineage: {
      primaryVoice: "Ron Kohavi / Judea Pearl",
      voiceId: "kohavi-pearl",
      traditionNote: "A selection effect studied in both experimentation and causal inference, where conditioning on an outcome distorts every statistic computed afterward."
    },
    typicalValues: [
      "Start from the full denominator table (all signups / all accounts)",
      "LEFT JOIN to activity, never INNER JOIN",
      "Never hard-delete churned records from analytics tables"
    ],
    implementationNotes: [
      "Query from the starting denominator table (all signups, all accounts created).",
      "Use LEFT JOIN to activity tables and treat missing activity as zero.",
      "Keep churned and deleted entities in analytics models with status flags."
    ],
    antiPatterns: [
      "INNER JOIN users to orders when asked for \"average revenue per user\", excluding non-converters.",
      "Computing LTV or activation only over currently active customers.",
      "Comparing current-customer behavior to prospects and calling the difference a treatment effect."
    ],
    triggerPhrases: [
      "average revenue per user",
      "arpu",
      "ltv",
      "lifetime value",
      "active customers",
      "churn",
      "churned",
      "activation rate",
      "success rate",
      "inner join",
      "completed orders",
      "customers who"
    ],
    companionTerms: [
      "cohort-retention",
      "simpsons-paradox"
    ],
    relatedTerms: [
      "cohort-retention",
      "logo-vs-net-dollar-retention",
      "simpsons-paradox",
      "data-leakage"
    ],
    promptRule: "Compute per-user metrics from the full starting denominator with LEFT JOINs; never drop churned entities.",
    promptAvoid: "INNER JOINs that silently exclude non-converters.",
    demoConfig: {
      archetype: "distribution-drift-lab",
      caption: "Deleting churned accounts removes the lowest-value buckets, so average lifetime value jumps with no change in the business.",
      metricLabel: "Customer lifetime value",
      baselineBins: [
        38,
        30,
        22,
        14,
        10,
        6
      ],
      binLabels: [
        "$0–100",
        "$100–200",
        "$200–400",
        "$400–700",
        "$700–1k",
        "$1k+"
      ],
      sliders: [
        {
          id: "truncateBelow",
          label: "Churned buckets dropped from the query",
          min: 0,
          max: 3,
          step: 1,
          defaultValue: 0
        }
      ],
      toggles: [
        {
          id: "showReference",
          label: "Show full population",
          defaultChecked: true
        }
      ],
      statLabel: "Mean Shift %",
      alertThreshold: 15
    }
  },
  {
    slug: "simpsons-paradox",
    term: "Simpson's Paradox",
    aka: [
      "mix shift",
      "aggregation reversal",
      "composition effect",
      "traffic mix"
    ],
    domain: "statistics-experimentation-causal",
    short: "An aggregate trend reverses inside every segment because the segment mix shifted.",
    definition: "Simpson's Paradox occurs when a trend appears in aggregated data (e.g., overall conversion rate drops) but reverses inside every individual segment (both Desktop and Mobile conversion actually rose) due to a shift in traffic mix. The reversal comes from comparing groups with different segment mixes, so the right comparison is stratified or re-weighted to a common mix.",
    voiceLineage: {
      primaryVoice: "Judea Pearl · Causal Inference",
      voiceId: "kohavi-pearl",
      traditionNote: "A classic causal inference lesson: whether to aggregate or stratify depends on the causal structure, not on the data alone."
    },
    typicalValues: [
      "Check mix across device, channel, geo, new vs. returning",
      "Use weighted / stratified comparisons when mix shifts"
    ],
    implementationNotes: [
      "Always decompose a top-line change into rate effect vs. mix effect.",
      "Compare segment-level rates and segment shares before declaring a regression.",
      "Use stratified or re-weighted comparisons when traffic mix differs between periods or variants."
    ],
    antiPatterns: [
      "Reporting top-line blended percentage changes without checking whether channel or device mix changed.",
      "Declaring an A/B test loser from the blended rate when every segment improved.",
      "Choosing between the blended and the stratified answer by which one looks better."
    ],
    triggerPhrases: [
      "conversion dropped",
      "conversion rate",
      "a/b test",
      "ab test",
      "experiment",
      "why did it drop",
      "mobile",
      "desktop",
      "channel mix",
      "segment",
      "blended",
      "overall rate",
      "root cause",
      "metric dropped"
    ],
    companionTerms: [
      "funnel-conversion-window",
      "survivorship-bias"
    ],
    relatedTerms: [
      "funnel-conversion-window",
      "survivorship-bias",
      "concept-drift",
      "cohort-retention"
    ],
    promptRule: "Decompose top-line changes into rate vs. mix effects across device, channel, geo before concluding.",
    promptAvoid: "blended percentage changes reported without a mix check.",
    demoConfig: {
      archetype: "ab-stat-calculator",
      caption: "Variant B converts better on desktop and on mobile; shift its traffic toward mobile and its blended rate drops below A anyway.",
      calculatorId: "simpsons-paradox",
      sliders: [
        {
          id: "bMobileShare",
          label: "B traffic on mobile",
          min: 10,
          max: 90,
          step: 5,
          defaultValue: 20,
          unit: "%"
        }
      ],
      toggles: [
        {
          id: "stratify",
          label: "Compare at the same device mix",
          defaultChecked: false
        }
      ],
      verdictLabels: {
        pass: "Comparison agrees with every segment",
        fail: "Paradox: blended rate reverses every segment"
      }
    }
  }
];
