import type { LexiconTerm } from '../types';

/** Customer Segmentation, Churn & CLV (3 of 32 — Batch 1 migrates the v1 terms; new terms land in later batches). */
export const CUSTOMER_SEGMENTATION_CHURN_CLV_TERMS: LexiconTerm[] = [
  {
    slug: "cohort-retention",
    term: "Cohort Retention Curve",
    aka: [
      "retention curve",
      "cohort analysis",
      "retention triangle",
      "cohort heatmap"
    ],
    domain: "customer-segmentation-churn-clv",
    short: "Track each signup cohort over periods to see whether retention flattens or bleeds to zero.",
    definition: "A cohort retention curve groups users by their signup or first-purchase period and tracks what percentage return in Period 1, 2, 3… revealing whether retention flattens (product-market fit) or decays to zero. Comparing curves across cohorts shows whether product changes improved retention or whether growth is masking decay.",
    voiceLineage: {
      primaryVoice: "Peter Fader / Brian Balfour · Retention",
      voiceId: "peter-fader",
      secondaryVoice: "Brian Balfour / Reforge · Retention",
      traditionNote: "Rooted in customer-base analysis, which reads behavior cohort by cohort so acquisition growth cannot hide decay."
    },
    typicalValues: [
      "Retention event = the core value action, not login",
      "Anchor each user to their first qualifying period",
      "Exclude incomplete rightmost periods"
    ],
    implementationNotes: [
      "Define the exact retention event (the core value action, not just login).",
      "Anchor each user to their first qualifying cohort period.",
      "Exclude incomplete rightmost periods from trend lines."
    ],
    antiPatterns: [
      "Plotting raw active users over time, conflating acquisition growth with retention.",
      "Including partial current-month cohorts that look like a fake cliff drop.",
      "Averaging retention across cohorts of very different sizes without weighting."
    ],
    triggerPhrases: [
      "retention",
      "retain",
      "churn",
      "churn dashboard",
      "cohort",
      "cohorts",
      "come back",
      "returning users",
      "stickiness",
      "dau/mau",
      "dau",
      "mau",
      "engagement",
      "product-market fit",
      "pmf",
      "user growth"
    ],
    companionTerms: [
      "survivorship-bias",
      "logo-vs-net-dollar-retention"
    ],
    relatedTerms: [
      "logo-vs-net-dollar-retention",
      "survivorship-bias",
      "funnel-conversion-window",
      "rfm-segmentation"
    ],
    promptRule: "Measure retention by signup cohort on the core value action and exclude incomplete periods.",
    promptAvoid: "blended active-user trends presented as retention.",
    demoConfig: {
      archetype: "curve-slider-sim",
      caption: "A curve that flattens to a floor signals a retained core; one that keeps decaying toward zero means every cohort eventually leaves.",
      xLabel: "Months since signup",
      yLabel: "% of cohort active",
      xRange: [
        0,
        12
      ],
      yRange: [
        0,
        100
      ],
      formulaId: "power-law-retention",
      sliders: [
        {
          id: "decay",
          label: "Early decay rate",
          min: 0.1,
          max: 1.5,
          step: 0.05,
          defaultValue: 0.6
        },
        {
          id: "floor",
          label: "Retained floor",
          min: 0,
          max: 50,
          step: 1,
          defaultValue: 25,
          unit: "%"
        }
      ],
      presets: [
        {
          label: "Flattens (retained core)",
          values: {
            decay: 0.6,
            floor: 25
          }
        },
        {
          label: "Decays toward zero",
          values: {
            decay: 1.2,
            floor: 0
          }
        }
      ],
      readouts: [
        {
          id: "m1",
          label: "Month 1",
          unit: "%"
        },
        {
          id: "m6",
          label: "Month 6",
          unit: "%"
        },
        {
          id: "m12",
          label: "Month 12",
          unit: "%"
        }
      ]
    }
  },
  {
    slug: "logo-vs-net-dollar-retention",
    term: "Logo Churn vs. Net Dollar Retention (NDR)",
    aka: [
      "NDR",
      "NRR",
      "net revenue retention",
      "GDR",
      "gross dollar retention",
      "logo churn",
      "customer churn"
    ],
    domain: "customer-segmentation-churn-clv",
    short: "Logo churn counts customers lost; NDR measures revenue kept after churn, contraction and expansion.",
    definition: "Logo churn counts the percentage of customers lost, while Net Dollar Retention (NDR) measures total revenue kept from an existing cohort after accounting for churn, contraction, and expansion. The two can move in opposite directions, so both are reported per cohort with the same start date and population.",
    voiceLineage: {
      primaryVoice: "Peter Fader / Reforge · SaaS & Subscription",
      voiceId: "peter-fader",
      traditionNote: "Follows the customer-centric view that counts and value must be tracked separately, because a few accounts can dominate revenue."
    },
    typicalValues: [
      "Report Logo Retention, GDR (capped at 100%) and NDR together",
      "Fixed starting cohort: existing customers at T0",
      "Exclude new-logo revenue from T1"
    ],
    implementationNotes: [
      "Compute all three on the same fixed starting cohort.",
      "GDR = (start − churned − contraction) / start; NDR = GDR + expansion / start.",
      "Compound cohort retention over periods instead of averaging monthly rates."
    ],
    antiPatterns: [
      "Including new-customer revenue inside the NDR numerator, inflating NDR.",
      "Averaging monthly churn rates instead of compounding cohort retention.",
      "Reporting logo churn alone for a business whose revenue is concentrated in a few accounts."
    ],
    triggerPhrases: [
      "churn",
      "churn dashboard",
      "churn rate",
      "cancel",
      "cancels",
      "cancellation",
      "cancellations",
      "who will cancel",
      "retention",
      "ndr",
      "nrr",
      "net revenue retention",
      "expansion",
      "upsell",
      "arr",
      "mrr",
      "saas metrics",
      "subscription"
    ],
    companionTerms: [
      "cohort-retention",
      "metric-registry"
    ],
    relatedTerms: [
      "cohort-retention",
      "survivorship-bias",
      "metric-registry",
      "rfm-segmentation"
    ],
    promptRule: "Report Logo Retention, GDR and NDR together on a fixed T0 cohort, excluding new-logo revenue.",
    promptAvoid: "new-customer revenue in the NDR numerator or averaged monthly churn.",
    demoConfig: {
      archetype: "curve-slider-sim",
      caption: "With 2% monthly logo churn and expansion among retained accounts, revenue retention can stay near 100% while the customer count shrinks.",
      xLabel: "Months since cohort start",
      yLabel: "% of starting cohort",
      xRange: [
        0,
        24
      ],
      yRange: [
        0,
        160
      ],
      formulaId: "exponential-decay",
      sliders: [
        {
          id: "churn",
          label: "Monthly logo churn",
          min: 0.5,
          max: 8,
          step: 0.5,
          defaultValue: 2,
          unit: "%"
        },
        {
          id: "expansion",
          label: "Monthly expansion (retained)",
          min: 0,
          max: 5,
          step: 0.25,
          defaultValue: 2,
          unit: "%"
        }
      ],
      presets: [
        {
          label: "Expansion-led",
          values: {
            churn: 2,
            expansion: 2.5
          }
        },
        {
          label: "Leaky bucket",
          values: {
            churn: 6,
            expansion: 0.5
          }
        }
      ],
      readouts: [
        {
          id: "logoAt12",
          label: "Logo retention (12 mo)",
          unit: "%"
        },
        {
          id: "revenueAt12",
          label: "Net dollar retention (12 mo)",
          unit: "%"
        }
      ]
    }
  },
  {
    slug: "rfm-segmentation",
    term: "RFM Segmentation",
    aka: [
      "RFM",
      "recency frequency monetary",
      "customer segmentation",
      "value segments"
    ],
    domain: "customer-segmentation-churn-clv",
    short: "Score customers on Recency, Frequency and Monetary value to separate champions from lapsing buyers.",
    definition: "RFM scores customers along three behavioral axes — Recency (days since last purchase), Frequency (order count), and Monetary (total spend) — to separate champions from at-risk and lapsed buyers. Scores are usually quantile-based within the customer base, and recency must be scored so that recent buyers rank highest.",
    voiceLineage: {
      primaryVoice: "Peter Fader · Customer-Base Audit",
      voiceId: "peter-fader",
      traditionNote: "Recency and frequency are the core signals in customer-base analysis and probabilistic CLV, with monetary value layered on top."
    },
    typicalValues: [
      "Each axis scored 1–5 with `NTILE(5)`",
      "Recency inverted: fewest days = score 5",
      "Rolling 12-month window; persist segment snapshots"
    ],
    implementationNotes: [
      "Use quantile bins (NTILE) rather than raw averages to resist outliers.",
      "Invert Recency so the most recent buyers score highest.",
      "Persist historical segment snapshots to track migration between segments."
    ],
    antiPatterns: [
      "Scoring Recency ascending, giving lapsed customers a 5 instead of a 1.",
      "Using raw averages skewed by extreme B2B/whale outliers instead of quantiles.",
      "Treating RFM cells as stable personas without tracking how customers migrate between them."
    ],
    triggerPhrases: [
      "segment",
      "segments",
      "segmentation",
      "customer segments",
      "best customers",
      "vip",
      "loyal customers",
      "at risk",
      "at-risk",
      "lapsed",
      "win back",
      "win-back",
      "crm",
      "email targeting",
      "personalization",
      "rfm"
    ],
    companionTerms: [
      "cohort-retention",
      "logo-vs-net-dollar-retention"
    ],
    relatedTerms: [
      "cohort-retention",
      "logo-vs-net-dollar-retention",
      "survivorship-bias",
      "calibration-curve"
    ],
    promptRule: "Score RFM with NTILE(5) quantiles on a rolling 12-month window, Recency inverted.",
    promptAvoid: "ascending Recency scores and outlier-skewed averages.",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "Recency × frequency cells with average spend. Score recency backwards and lapsed whales are labeled Champions.",
      rowLabels: [
        "R3 · ≤ 30 days",
        "R2 · 31–120 days",
        "R1 · 120+ days"
      ],
      colLabels: [
        "F1 · 1 order",
        "F2 · 2–4",
        "F3 · 5+"
      ],
      colorScale: "sequential",
      slider: {
        id: "minSpend",
        label: "Highlight avg spend ≥",
        min: 0,
        max: 2000,
        step: 100,
        defaultValue: 0,
        unit: "$"
      },
      modes: [
        {
          id: "correct",
          label: "Recency scored correctly",
          cells: [
            [
              {
                value: 85,
                display: "$85",
                detail: "New buyers · 640 customers"
              },
              {
                value: 410,
                display: "$410",
                detail: "Promising · 380 customers"
              },
              {
                value: 1800,
                display: "$1,800",
                detail: "Champions · 210 customers"
              }
            ],
            [
              {
                value: 70,
                display: "$70",
                detail: "Needs attention · 520 customers"
              },
              {
                value: 360,
                display: "$360",
                detail: "Loyal, cooling · 450 customers"
              },
              {
                value: 1650,
                display: "$1,650",
                detail: "At-risk whales · 160 customers"
              }
            ],
            [
              {
                value: 60,
                display: "$60",
                detail: "Lapsed one-timers · 1,900 customers"
              },
              {
                value: 300,
                display: "$300",
                detail: "Hibernating · 700 customers"
              },
              {
                value: 1400,
                display: "$1,400",
                detail: "Can't lose them · 90 customers"
              }
            ]
          ],
          summaryReadout: {
            label: "Champions (R3 · F3)",
            value: "210 customers, ordered ≤ 30 days ago"
          }
        },
        {
          id: "reversed",
          label: "Bug: recency ascending",
          cells: [
            [
              {
                value: 60,
                display: "$60",
                detail: "Lapsed one-timers labeled recent · 1,900",
                state: "warn"
              },
              {
                value: 300,
                display: "$300",
                detail: "Hibernating labeled promising · 700",
                state: "warn"
              },
              {
                value: 1400,
                display: "$1,400",
                detail: "Lapsed whales labeled Champions · 90",
                state: "warn"
              }
            ],
            [
              {
                value: 70,
                display: "$70",
                detail: "Needs attention · 520 customers"
              },
              {
                value: 360,
                display: "$360",
                detail: "Loyal, cooling · 450 customers"
              },
              {
                value: 1650,
                display: "$1,650",
                detail: "At-risk whales · 160 customers"
              }
            ],
            [
              {
                value: 85,
                display: "$85",
                detail: "New buyers flagged as lapsed · 640",
                state: "warn"
              },
              {
                value: 410,
                display: "$410",
                detail: "Promising buyers flagged as lapsed · 380",
                state: "warn"
              },
              {
                value: 1800,
                display: "$1,800",
                detail: "Real champions flagged as lapsed · 210",
                state: "warn"
              }
            ]
          ],
          summaryReadout: {
            label: "Champions (R3 · F3)",
            value: "90 customers, lapsed 120+ days"
          }
        }
      ]
    }
  }
];
