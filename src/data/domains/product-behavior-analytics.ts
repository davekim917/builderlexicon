import type { LexiconTerm } from '../types';

/** Product & Behavior Analytics (2 of 32 — Batch 1 migrates the v1 terms; new terms land in later batches). */
export const PRODUCT_BEHAVIOR_ANALYTICS_TERMS: LexiconTerm[] = [
  {
    slug: "funnel-conversion-window",
    term: "Funnel Conversion Window",
    aka: [
      "conversion window",
      "attribution window",
      "funnel window",
      "time to convert"
    ],
    domain: "product-behavior-analytics",
    short: "The maximum time between step 1 and step N for a user to count as converted.",
    definition: "A funnel conversion window sets the maximum time allowed between Step 1 (e.g., Viewed Product) and Step N (e.g., Purchased) for a user to count as converted. The window should match the natural decision cycle of the product, and cohorts whose window is still open must be excluded.",
    voiceLineage: {
      primaryVoice: "Brian Balfour / Reforge · Product Analytics",
      voiceId: "brian-balfour-reforge",
      traditionNote: "A product analytics definition choice: conversion only means something relative to a stated time window and user cohort."
    },
    typicalValues: [
      "Impulse checkout: ~1 hour",
      "B2B trial-to-paid: 7–14 days",
      "Exclude users who entered Step 1 after `NOW() - window`"
    ],
    implementationNotes: [
      "Match the window to the natural decision cycle of the product.",
      "Right-censor: exclude users whose window has not closed yet.",
      "State strict vs. any-order step matching explicitly."
    ],
    antiPatterns: [
      "Unbounded `MIN(step2_at) > MIN(step1_at)` across all history, crediting a purchase months later to one visit.",
      "Including users whose window is still open, artificially depressing recent cohorts.",
      "Comparing funnels built with different windows across teams or time periods."
    ],
    triggerPhrases: [
      "funnel",
      "conversion",
      "conversion rate",
      "checkout",
      "signup flow",
      "drop off",
      "drop-off",
      "onboarding",
      "trial to paid",
      "activation",
      "step",
      "steps",
      "purchase",
      "cart"
    ],
    companionTerms: [
      "sessionization",
      "cohort-retention"
    ],
    relatedTerms: [
      "sessionization",
      "cohort-retention",
      "simpsons-paradox",
      "survivorship-bias"
    ],
    promptRule: "Bound every funnel by an explicit conversion window and exclude users whose window has not closed.",
    promptAvoid: "unbounded all-history step matching.",
    demoConfig: {
      archetype: "funnel-flow-sankey",
      caption: "Shortening the conversion window excludes slower buyers and changes apparent funnel conversion without any product change.",
      modes: [
        {
          id: "24h",
          label: "24-Hour Window",
          steps: [
            {
              label: "Visit",
              count: 10000,
              pctOfStart: 100
            },
            {
              label: "Signup",
              count: 1800,
              pctOfStart: 18
            },
            {
              label: "Activated",
              count: 540,
              pctOfStart: 5.4,
              dropoffNote: "Excludes multi-day evaluators"
            }
          ],
          headlineMetric: {
            label: "End-to-End Conv.",
            value: "5.4%"
          }
        },
        {
          id: "14d",
          label: "14-Day Window",
          steps: [
            {
              label: "Visit",
              count: 10000,
              pctOfStart: 100
            },
            {
              label: "Signup",
              count: 1800,
              pctOfStart: 18
            },
            {
              label: "Activated",
              count: 990,
              pctOfStart: 9.9,
              dropoffNote: "Captures full B2B evaluation cycle"
            }
          ],
          headlineMetric: {
            label: "End-to-End Conv.",
            value: "9.9%"
          }
        }
      ]
    }
  },
  {
    slug: "sessionization",
    term: "Sessionization & Inactivity Timeouts",
    aka: [
      "sessions",
      "session stitching",
      "inactivity timeout",
      "visit grouping"
    ],
    domain: "product-behavior-analytics",
    short: "Group events into visits by starting a new session after an inactivity gap (commonly 30 min).",
    definition: "Sessionization groups a raw stream of timestamped user events into discrete visits by starting a new session whenever the gap between consecutive events exceeds an inactivity timeout (commonly 30 minutes). The timeout is a modeling choice that changes session counts, session length and per-session conversion, so it must be fixed and documented.",
    voiceLineage: {
      primaryVoice: "Brian Balfour / Reforge · Behavior Analytics",
      voiceId: "brian-balfour-reforge",
      traditionNote: "Behavior analytics practice for turning raw event streams into units of intent that funnels and engagement metrics can count."
    },
    typicalValues: [
      "Inactivity timeout: 30 minutes",
      "`LAG(event_at) OVER (PARTITION BY user_id ORDER BY event_at)`",
      "`SUM(is_new_session) OVER (...)` → deterministic session_id"
    ],
    implementationNotes: [
      "Flag gaps > timeout as is_new_session = 1 using LAG over the user's ordered events.",
      "Cumulative-sum the flag to derive a deterministic session_id.",
      "Keep the timeout a named, documented parameter."
    ],
    antiPatterns: [
      "Grouping by DATE(event_at) or DATE_TRUNC('hour', event_at), splitting midnight-spanning visits.",
      "Merging unrelated morning and evening visits into one \"session\".",
      "Changing the timeout without restating historical session metrics."
    ],
    triggerPhrases: [
      "session",
      "sessions",
      "visit",
      "visits",
      "session length",
      "time on site",
      "bounce rate",
      "clickstream",
      "events",
      "event stream",
      "web analytics",
      "user behavior",
      "behavior analytics",
      "engagement time"
    ],
    companionTerms: [
      "funnel-conversion-window",
      "table-grain"
    ],
    relatedTerms: [
      "funnel-conversion-window",
      "cohort-retention",
      "late-arriving-data",
      "table-grain"
    ],
    promptRule: "Sessionize with LAG gaps > a named inactivity timeout (default 30 min) and a cumulative-sum session_id.",
    promptAvoid: "grouping events by calendar day or hour.",
    demoConfig: {
      archetype: "funnel-flow-sankey",
      caption: "Same events, same orders: a shorter inactivity timeout splits visits into more sessions, and per-session conversion falls from 6.0% to 4.3%.",
      slider: {
        id: "timeoutMinutes",
        label: "Inactivity timeout",
        min: 15,
        max: 60,
        step: 15,
        defaultValue: 30,
        unit: "min"
      },
      modes: [
        {
          id: "t15",
          label: "15-min timeout",
          steps: [
            {
              label: "Sessions",
              count: 128000,
              pctOfStart: 100
            },
            {
              label: "Viewed product",
              count: 96000,
              pctOfStart: 75
            },
            {
              label: "Added to cart",
              count: 20480,
              pctOfStart: 16
            },
            {
              label: "Purchased",
              count: 5504,
              pctOfStart: 4.3,
              dropoffNote: "one visit split into several sessions"
            }
          ],
          headlineMetric: {
            label: "Session conversion",
            value: "4.3%"
          }
        },
        {
          id: "t30",
          label: "30-min timeout",
          steps: [
            {
              label: "Sessions",
              count: 104000,
              pctOfStart: 100
            },
            {
              label: "Viewed product",
              count: 81120,
              pctOfStart: 78
            },
            {
              label: "Added to cart",
              count: 19760,
              pctOfStart: 19
            },
            {
              label: "Purchased",
              count: 5512,
              pctOfStart: 5.3
            }
          ],
          headlineMetric: {
            label: "Session conversion",
            value: "5.3%"
          }
        },
        {
          id: "t45",
          label: "45-min timeout",
          steps: [
            {
              label: "Sessions",
              count: 97000,
              pctOfStart: 100
            },
            {
              label: "Viewed product",
              count: 76630,
              pctOfStart: 79
            },
            {
              label: "Added to cart",
              count: 19594,
              pctOfStart: 20.2
            },
            {
              label: "Purchased",
              count: 5520,
              pctOfStart: 5.7
            }
          ],
          headlineMetric: {
            label: "Session conversion",
            value: "5.7%"
          }
        },
        {
          id: "t60",
          label: "60-min timeout",
          steps: [
            {
              label: "Sessions",
              count: 92000,
              pctOfStart: 100
            },
            {
              label: "Viewed product",
              count: 73600,
              pctOfStart: 80
            },
            {
              label: "Added to cart",
              count: 19320,
              pctOfStart: 21
            },
            {
              label: "Purchased",
              count: 5520,
              pctOfStart: 6,
              dropoffNote: "unrelated visits start merging"
            }
          ],
          headlineMetric: {
            label: "Session conversion",
            value: "6.0%"
          }
        }
      ]
    }
  }
];
