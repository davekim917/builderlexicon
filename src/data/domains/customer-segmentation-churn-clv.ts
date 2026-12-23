import type { LexiconTerm } from '../types';

/** Customer Segmentation, Churn & CLV (55 of 55). */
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
    relatedTerms: ["funnel-conversion-window", "rfm-segmentation", "resurrection-reactivation-rate"],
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
    term: "Logo Churn vs. Net Dollar Retention (NDR / GRR)",
    aka: [
      "NDR",
      "NRR",
      "net revenue retention",
      "GDR",
      "gross dollar retention",
      "logo churn",
      "customer churn",
      "GRR"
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
    relatedTerms: ["survivorship-bias", "rfm-segmentation", "gamma-gamma-monetary-model"],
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
    term: "RFM Segmentation (Recency, Frequency, Monetary)",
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
      "Recency and Monetary scored 1–5 with `NTILE(5)`; bin Frequency by explicit order-count thresholds (e.g. 1, 2, 3, 4–5, 6+) so tied one-time buyers are not split arbitrarily",
      "Recency inverted: fewest days = score 5",
      "Rolling 12-month window; persist segment snapshots"
    ],
    implementationNotes: [
      "Use quantile bins (`NTILE(5)`) for continuous Recency and Monetary to resist outliers, and explicit order-count thresholds for Frequency when one-time buyers dominate (see `rfm-quintile-tie-breaking`).",
      "Invert Recency so the most recent buyers score highest.",
      "Persist historical segment snapshots to track migration between segments."
    ],
    antiPatterns: [
      "Scoring Recency ascending, giving lapsed customers a 5 instead of a 1.",
      "Using `NTILE(5)` on Frequency when most customers bought once, splitting identical one-time buyers across quintiles.",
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
    relatedTerms: ["survivorship-bias", "calibration-curve", "non-contractual-lapsed-window-tuning", "decile-concentration-lorenz-gini"],
    promptRule: "Score Recency (inverted) and Monetary with NTILE(5) quantiles on a rolling 12-month window, and bin Frequency with explicit order-count thresholds when ties dominate.",
    promptAvoid: "ascending Recency scores, outlier-skewed averages, and NTILE(5) splitting tied one-time buyers.",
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
  },
  {
    slug: "customer-base-audit",
    term: "Customer-Base Audit (Five Lenses)",
    aka: ["five lenses audit", "customer base diagnostic", "C3 cohort revenue chart", "Lens 1 to Lens 5"],
    domain: "customer-segmentation-churn-clv",
    short: "Diagnose a customer base through five fixed lenses before modeling: one period, two periods, one cohort, cohorts, firm.",
    definition: "A customer-base audit reads transaction history through five standard lenses: how different customers are within one period, how behavior changes between two periods, how a single acquisition cohort evolves, how cohorts compare, and how cohorts add up to total firm performance. Each lens answers a descriptive question with a fixed table or chart, so heterogeneity, decay and cohort quality are visible before anyone fits a model or sets a target. The audit replaces one blended revenue line with additive splits that reconcile to the reported total.",
    voiceLineage: {
      primaryVoice: "Peter Fader · Customer-Base Audit",
      voiceId: "peter-fader",
      traditionNote: "Grows out of customer-centric marketing research that treats the firm as a portfolio of acquisition cohorts, so totals are always explained by who bought, when they were acquired and how their behavior changed."
    },
    typicalValues: [
      "Lens 1 and 2 on a fiscal year; Lens 3 and 4 on acquisition-cohort tenure months or quarters",
      "Every split must reconcile to booked revenue within rounding (0.5%)",
      "Lens 2 bridge: prior revenue − lost customers ± retained change + new customers = current revenue",
      "Decile tables on customers active in the period, not the all-time file"
    ],
    implementationNotes: [
      "Build one customer-period fact (`customer_id`, `period`, `orders`, `revenue`, `first_order_period`) and derive every lens from it.",
      "Lens 1: rank customers by period revenue with `NTILE(10)` and report each decile's share of customers, orders and revenue.",
      "Lens 2: classify each customer as new, retained or lost between two periods and publish the bridge that sums to the revenue change.",
      "Lens 3 to 5: pivot the same fact by `first_order_period` and tenure, then stack cohort contributions (the C3 chart) to show how much of this year's revenue each cohort supplies.",
      "Reconcile each lens to the finance revenue table before sharing it."
    ],
    antiPatterns: [
      "Explaining a revenue change from the blended total without splitting new, retained and lost customers.",
      "Mixing overlapping buckets (repeat customers and 2+ order customers) in one split, so the parts exceed the total.",
      "Ranking deciles over the all-time customer file, which buries the active base under dormant records.",
      "Jumping straight to a churn or CLV model before checking whether recent cohorts look like older ones."
    ],
    triggerPhrases: [
      "understand our customer base",
      "where is revenue coming from",
      "are newer customers worse",
      "customer health of the business",
      "explain the revenue change by customer",
      "customer diagnostic before modeling"
    ],
    companionTerms: ["cohort-retention", "rfm-segmentation", "table-grain"],
    relatedTerms: ["logo-vs-net-dollar-retention", "survivorship-bias", "simpsons-paradox", "semi-additive-facts", "rfm-quintile-tie-breaking"],
    promptRule: "Audit the customer base through additive lenses (period deciles, new/retained/lost bridge, cohort stacks) that reconcile to booked revenue before modeling.",
    promptAvoid: "blended revenue trends and overlapping buckets that double count customers.",
    demoConfig: {
      archetype: "tree-hierarchy-split",
      caption: "Switch lenses on the same FY2026 revenue. The cohort, decile and bridge splits each reconcile to their parent; the overlapping-buckets view double counts and the roll-up check flags it.",
      modes: [
        {
          id: "lens5-cohorts",
          label: "Lens 5 · by acquisition cohort",
          root: {
            label: "FY2026 revenue",
            value: "$12.40M",
            children: [
              { label: "Acquired before FY2023", value: "$4.10M", badge: "33%" },
              { label: "FY2023 cohort", value: "$2.30M", badge: "19%" },
              { label: "FY2024 cohort", value: "$2.60M", badge: "21%" },
              { label: "FY2025 cohort", value: "$2.20M", badge: "18%" },
              {
                label: "FY2026 cohort (new)",
                value: "$1.20M",
                badge: "10%",
                children: [
                  { label: "Customers acquired", value: "21,000" },
                  { label: "Revenue per new customer", value: "$57" }
                ]
              }
            ]
          },
          reconciliationNote: "Cohort contributions sum to $12.40M. Older cohorts still supply a third of revenue, and the newest cohort is the smallest contributor, a signal to check Lens 4 for falling cohort quality."
        },
        {
          id: "lens1-deciles",
          label: "Lens 1 · deciles in one period",
          root: {
            label: "FY2026 revenue",
            value: "$12.40M",
            children: [
              { label: "Top decile of active customers", value: "$5.58M", badge: "45%" },
              { label: "Deciles 2 and 3", value: "$3.47M", badge: "28%" },
              { label: "Deciles 4 to 6", value: "$2.11M", badge: "17%" },
              { label: "Deciles 7 to 10", value: "$1.24M", badge: "10%" }
            ]
          },
          reconciliationNote: "Deciles of customers active in FY2026 sum to $12.40M. The top tenth of buyers supplies 45% of revenue, the heterogeneity every later lens and model has to respect."
        },
        {
          id: "lens2-bridge",
          label: "Lens 2 · FY2025 to FY2026 bridge",
          root: {
            label: "Revenue change, FY2025 to FY2026 ($M)",
            value: "+1.10",
            children: [
              { label: "Retained customers: spend change", value: "+1.40", badge: "expansion" },
              { label: "Lost customers: FY2025 spend", value: "-1.50", badge: "churn" },
              { label: "New customers: FY2026 spend", value: "+1.20", badge: "acquisition" }
            ]
          },
          reconciliationNote: "The +$1.10M headline growth splits into $1.20M from the FY2026 cohort (matching Lens 5) and a net −$0.10M from existing customers, where $1.40M of retained-customer growth fails to replace $1.50M lost to churn: all of the growth is acquisition-funded."
        },
        {
          id: "overlap",
          label: "Overlapping buckets (wrong)",
          root: {
            label: "FY2026 revenue",
            value: "$12.40M",
            children: [
              { label: "Repeat-customer revenue", value: "$9.10M", badge: "overlaps" },
              { label: "Customers with 2+ orders", value: "$8.30M", badge: "overlaps" },
              { label: "New-customer revenue", value: "$1.20M" }
            ]
          },
          reconciliationNote: "These buckets sum to $18.60M against $12.40M booked: repeat customers and 2+ order customers are mostly the same people, so the split double counts. Each lens needs mutually exclusive, exhaustive groups."
        }
      ]
    }
  },
  {
    slug: "bg-nbd-buy-til-you-die",
    term: "BG/NBD (Buy 'Til You Die) Non-Contractual CLV",
    aka: ["BG/NBD", "beta-geometric negative binomial", "buy till you die model", "BTYD", "BetaGeoModel"],
    domain: "customer-segmentation-churn-clv",
    short: "Model repeat buying as Poisson purchases plus a silent dropout chance after each purchase, then project future orders.",
    definition: "BG/NBD models a non-contractual customer as buying at a personal Poisson rate while alive and, immediately after each repeat purchase, dying with a personal probability p that is never observed directly. Purchase rates follow a gamma distribution and dropout probabilities a beta distribution across customers, so four parameters fitted on each customer's frequency, recency and age (x, t_x, T) yield expected future transactions and P(alive) per customer. Paired with a spend model it produces a forward-looking CLV without needing a churn label.",
    voiceLineage: {
      primaryVoice: "Peter Fader · Probabilistic CLV",
      voiceId: "peter-fader",
      traditionNote: "Comes from stochastic models of buyer behavior that treat purchasing and silent defection as two latent random processes, trading the Pareto/NBD continuous-dropout assumption for a simpler dropout-after-purchase story that fits from summary statistics."
    },
    typicalValues: [
      "Inputs per customer: x = repeat purchases, t_x = time from first to last purchase, T = time from first purchase to the end of observation",
      "Calibrate on one window, validate expected vs actual repeat purchases on a holdout window",
      "Customers with x = 0 have P(alive) = 1 by construction (dropout only follows a purchase)",
      "Fit on the same time unit (weeks or days) used for t_x and T"
    ],
    implementationNotes: [
      "Build the RFM summary table from orders with the first purchase removed from the repeat count (using `pymc_marketing.clv.rfm_summary` or equivalent SQL; note that the older `lifetimes` library is archived and unmaintained).",
      "Fit `pymc_marketing.clv.BetaGeoModel` (recommended over the archived `lifetimes` `BetaGeoFitter`) and inspect posterior r, α, a, b for convergence and degenerate values.",
      "Plot expected vs observed repeat purchases by frequency bucket on a holdout period before trusting the forecast.",
      "Score each customer with `model.expected_purchases(future_t=t)` and `model.expected_probability_alive()`.",
      "Combine with a Gamma-Gamma spend model and a discount rate to turn expected transactions into CLV."
    ],
    antiPatterns: [
      "Fitting BG/NBD to subscription data where cancellation is observed; use a contractual retention model instead.",
      "Counting the first purchase in x, which shifts every customer one transaction too far.",
      "Treating the high P(alive) of one-time buyers as evidence they are engaged, when it is a model artifact.",
      "Reporting in-sample fit only, with no holdout comparison of predicted vs actual repeat purchases."
    ],
    triggerPhrases: [
      "predict future purchases per customer",
      "clv for ecommerce",
      "customers do not cancel they just stop buying",
      "how many orders will this customer make",
      "lifetime value without a churn date",
      "buy till you die"
    ],
    companionTerms: ["rfm-segmentation", "walk-forward-validation", "cohort-retention"],
    relatedTerms: ["survivorship-bias", "prediction-interval", "calibration-curve", "logo-vs-net-dollar-retention"],
    promptRule: "Fit BG/NBD on repeat frequency, recency and age (x, t_x, T) with a holdout check before projecting non-contractual purchases.",
    promptAvoid: "churn labels invented for non-contractual buyers and in-sample-only fits.",
    demoConfig: {
      archetype: "curve-slider-sim",
      caption: "One customer type with a fixed dropout chance p after every repeat purchase. At p = 10%, 28.2% are still alive after 12 repeat purchases and half are gone by 6.6. The full model mixes p across customers, which flattens the aggregate curve.",
      xLabel: "Repeat purchases made",
      yLabel: "% of customers still alive",
      xRange: [0, 20],
      yRange: [0, 100],
      formulaId: "exponential-decay",
      sliders: [
        { id: "churn", label: "Dropout chance after each purchase (p)", min: 2, max: 30, step: 1, defaultValue: 10, unit: "%" }
      ],
      presets: [
        { label: "Habitual category (p = 5%)", values: { churn: 5 } },
        { label: "Fickle category (p = 20%)", values: { churn: 20 } }
      ],
      readouts: [
        { id: "logoAt12", label: "Alive after 12 repeat purchases", unit: "%" },
        { id: "logoAtEnd", label: "Alive after 20 repeat purchases", unit: "%" },
        { id: "halfLife", label: "Purchases until half drop out" }
      ]
    }
  },
  {
    slug: "gamma-gamma-monetary-model",
    term: "Gamma-Gamma Expected Spend Model",
    aka: ["Gamma-Gamma submodel", "expected average order value model", "monetary value model", "GG spend model"],
    domain: "customer-segmentation-churn-clv",
    short: "Estimate each customer's expected order value by shrinking their observed average toward the population mean.",
    definition: "The Gamma-Gamma model treats each order value as gamma-distributed around a customer-specific mean, which itself varies across customers by a second gamma distribution. A customer's expected spend is therefore a weighted blend of their own observed average and the population mean, with more weight on their own average as their number of orders grows. It is fitted only on repeat buyers and assumes order value is independent of purchase frequency, which must be checked before it is paired with BG/NBD.",
    voiceLineage: {
      primaryVoice: "Peter Fader · Probabilistic CLV",
      voiceId: "peter-fader",
      traditionNote: "Adapts the empirical-Bayes logic of earlier normal-normal spend models to strictly positive, right-skewed order values, keeping the monetary submodel separate from the transaction model so each can be validated alone."
    },
    typicalValues: [
      "Fit on customers with frequency ≥ 1 (repeat buyers) and monetary value > 0",
      "Independence check: correlation of frequency and average order value near zero (|r| below about 0.1)",
      "Posterior weight on own average rises with order count x; one-order customers stay near the population mean",
      "Exclude returns and zero-value orders before averaging"
    ],
    implementationNotes: [
      "Compute per-customer `frequency` and `monetary_value` (mean of repeat order values, net of returns) from the same summary table used for BG/NBD.",
      "Check `corr(frequency, monetary_value)` on repeat buyers; if it is material, segment first or use a joint model instead.",
      "Fit `pymc_marketing.clv.GammaGammaModel` (recommended over the archived and unmaintained `lifetimes` `GammaGammaFitter`) and compare the model's implied population mean with the observed mean order value.",
      "Compute expected average spend per customer (`expected_customer_spend` in PyMC-Marketing), then multiply by gross margin before any CLV sum."
    ],
    antiPatterns: [
      "Ranking customers on raw average order value, so a single large order makes a one-time buyer look like a whale.",
      "Fitting on all customers including one-time buyers, which the model's repeat-spend setup does not describe.",
      "Skipping the frequency-spend independence check and multiplying two correlated forecasts.",
      "Feeding gross revenue instead of margin into the CLV that the spend estimate feeds."
    ],
    triggerPhrases: [
      "predict how much each customer will spend",
      "average order value per customer forecast",
      "monetary part of clv",
      "one big order skews the customer value",
      "spend per transaction model"
    ],
    companionTerms: ["rfm-segmentation", "mean-vs-median-skewed"],
    relatedTerms: ["regression-to-the-mean", "survivorship-bias", "box-cox-variance-stabilization", "logo-vs-net-dollar-retention"],
    promptRule: "Estimate expected order value with Gamma-Gamma shrinkage on repeat buyers after checking frequency and spend are independent.",
    promptAvoid: "raw per-customer averages and one-time buyers in the spend fit.",
    demoConfig: {
      archetype: "distribution-drift-lab",
      caption: "Raw average order value of repeat buyers. Spread below 1 pulls each average toward the population mean, as Gamma-Gamma does for customers with few orders; KS at or above 0.10 means ranking on raw averages would misplace many customers.",
      metricLabel: "Average order value per repeat customer",
      baselineBins: [180, 620, 840, 610, 380, 290, 140, 60],
      binLabels: ["0–20", "20–40", "40–60", "60–80", "80–100", "100–150", "150–250", "250+"],
      sliders: [
        { id: "spread", label: "Weight on own average (1 = raw, lower = more shrinkage)", min: 0.3, max: 1, step: 0.05, defaultValue: 1 },
        { id: "tailInflate", label: "Whale-order inflation in the top bins", min: 0, max: 2, step: 0.1, defaultValue: 0 }
      ],
      toggles: [{ id: "showReference", label: "Show raw-average reference", defaultChecked: true }],
      statLabel: "KS",
      alertThreshold: 0.1
    }
  },
  {
    slug: "contractual-vs-non-contractual",
    term: "Contractual vs. Non-Contractual Churn Settings",
    aka: ["contractual setting", "non-contractual setting", "observed vs latent churn", "discrete vs continuous purchase opportunities"],
    domain: "customer-segmentation-churn-clv",
    short: "Choose churn and CLV methods by whether you observe the customer leaving and whether purchases happen at fixed times.",
    definition: "In a contractual setting the firm observes the moment a customer leaves, such as a cancelled subscription or a lapsed renewal, so churn is a recorded event and retention can be modeled directly. In a non-contractual setting customers simply stop buying without notice, so churn is latent and must be inferred from silence with models such as BG/NBD or Pareto/NBD. A second axis separates discrete purchase opportunities (renewal dates, annual events) from continuous ones (shopping any day), and the two axes together decide which model family applies.",
    voiceLineage: {
      primaryVoice: "Peter Fader · Customer Centricity",
      voiceId: "peter-fader",
      traditionNote: "Formalized in customer-base analysis as a two-by-two classification of business settings, because the right churn model depends on whether defection is observed and whether transactions occur at fixed or arbitrary times."
    },
    typicalValues: [
      "Contractual + discrete renewals: shifted-beta-geometric (sBG) or survival models on tenure",
      "Non-contractual + continuous: BG/NBD or Pareto/NBD with Gamma-Gamma spend",
      "Non-contractual + discrete occasions: BG/BB on yes/no attendance per occasion",
      "Hybrid businesses: model each revenue stream in its own setting"
    ],
    implementationNotes: [
      "Write down, per revenue stream, whether a cancellation or non-renewal event exists in the source data.",
      "Check whether transactions can occur at any time or only at fixed opportunities (billing dates, events, seasons).",
      "Pick the model family from that two-by-two grid and document the choice in the metric definition.",
      "For subscription businesses with add-on purchases, split the contractual base fee from the non-contractual add-on stream."
    ],
    antiPatterns: [
      "Labeling retail customers as churned after an arbitrary 90 days and training a classifier on that invented label.",
      "Fitting BG/NBD to a subscription product where every cancellation date is already known.",
      "Treating monthly-billing customers who stop using the product but keep paying as retained in a usage-based CLV.",
      "Using one blended churn rate for a business that mixes contracts and one-off orders."
    ],
    triggerPhrases: [
      "how do we define churn",
      "customers never cancel they just disappear",
      "which churn model should we use",
      "subscription vs ecommerce churn",
      "when is a customer lost"
    ],
    companionTerms: ["cohort-retention", "logo-vs-net-dollar-retention"],
    relatedTerms: ["rfm-segmentation", "survivorship-bias", "metric-registry", "table-grain"],
    promptRule: "Classify each revenue stream as contractual or non-contractual and discrete or continuous before choosing a churn or CLV model.",
    promptAvoid: "arbitrary inactivity cut-offs used as churn labels.",
    demoConfig: {
      archetype: "architecture-tradeoff-dial",
      caption: "Pick a business setting or weight the axes yourself. Observed cancellations favor sBG retention, any-time buying favors BG/NBD, fixed occasions with silent churn favor BG/BB, and RFM rules win only on explainability.",
      axes: ["Cancellation is observed", "Purchases can happen any time", "Discrete occasions, silent churn", "Forecasts value, not just risk", "Explainable to non-modelers"],
      options: [
        { id: "sbg", label: "Contractual · sBG / survival on tenure", scores: [95, 20, 40, 75, 60], bestFor: "Subscriptions, memberships and contracts with a recorded cancel or non-renewal date.", avoidWhen: "Customers can leave without telling you; there is no churn event to count." },
        { id: "bgnbd", label: "Non-contractual · BG/NBD + Gamma-Gamma", scores: [5, 95, 35, 90, 35], bestFor: "Retail and e-commerce buyers who can order on any day and drop out silently.", avoidWhen: "Cancellations are observed, or buying is restricted to a few fixed occasions." },
        { id: "bgbb", label: "Discrete non-contractual · BG/BB", scores: [10, 15, 95, 80, 40], bestFor: "Annual events, donation drives or seasonal programs with yes/no participation per occasion.", avoidWhen: "Purchase timing is continuous or quantities per occasion matter." },
        { id: "rfm", label: "RFM rules / recency threshold", scores: [30, 55, 30, 20, 95], bestFor: "Fast CRM triage and campaign lists when no model is fitted yet.", avoidWhen: "You need forecasts of future transactions or value per customer." }
      ],
      presets: [
        { id: "saas", label: "Monthly SaaS subscription", recommendedOptionId: "sbg", rationale: "Every cancellation is logged with a date, so retention is observed and tenure-based models apply directly." },
        { id: "ecommerce", label: "Online retailer", recommendedOptionId: "bgnbd", rationale: "Buyers can order any day and never announce leaving, so churn must be inferred from purchase timing." },
        { id: "events", label: "Annual conference attendees", recommendedOptionId: "bgbb", rationale: "One attendance opportunity per year and no cancellation record: a discrete-time latent-attrition model fits." },
        { id: "triage", label: "CRM list for next week's campaign", recommendedOptionId: "rfm", rationale: "When the goal is a transparent list rather than a forecast, simple recency and frequency rules are enough." }
      ]
    }
  },
  {
    slug: "probability-alive-p-alive",
    term: "P(Alive) — Probability a Customer Is Still Active",
    aka: ["P(alive)", "probability alive", "conditional probability alive", "alive probability score"],
    domain: "customer-segmentation-churn-clv",
    short: "The model-implied chance a silent non-contractual customer has not dropped out, given their frequency and recency.",
    definition: "P(alive) is the posterior probability, from a latent-attrition model such as BG/NBD or Pareto/NBD, that a customer is still active given how often they bought and how long they have been silent. The same silence means different things for different buyers: a weekly buyer silent for two months is probably gone, while a twice-a-year buyer silent for two months is behaving normally. Under BG/NBD the score falls faster with silence the more repeat purchases a customer has, and a repeat buyer starts below 1 even at zero silence because dropout can follow the last purchase.",
    voiceLineage: {
      primaryVoice: "Peter Fader · Probabilistic CLV",
      voiceId: "peter-fader",
      traditionNote: "Derives from Bayesian updating in latent-attrition models, where an unobserved alive or dead state is inferred from the gap between a customer's own purchase rhythm and the time since their last purchase."
    },
    typicalValues: [
      "Customers with zero repeat purchases score P(alive) = 1 under BG/NBD; treat that as unknown, not engaged",
      "Use one calendar cut-off date. T is the time from each customer's first purchase to that date",
      "Common win-back trigger: P(alive) falls below about 0.5 while expected spend stays high"
    ],
    implementationNotes: [
      "Fit BG/NBD or Pareto/NBD on (x, t_x, T) and score `conditional_probability_alive(x, t_x, T)` per customer.",
      "Plot P(alive) against days since last order for a few frequency buckets to confirm frequent buyers decline faster.",
      "Rank win-back targets by expected future value, not by P(alive) alone. Multiply that value by P(alive) only if the forecast assumes the customer is active today.",
      "Rescore on a fixed cadence and store the score with its as-of date so history is reproducible."
    ],
    antiPatterns: [
      "Applying one inactivity threshold to all customers regardless of their purchase rhythm.",
      "Reading P(alive) = 1 for one-time buyers as a strong engagement signal.",
      "Using P(alive) from a model fitted on a different time unit than the recency inputs.",
      "Treating P(alive) as a calibrated churn probability without checking it against holdout repeat purchases."
    ],
    triggerPhrases: [
      "is this customer still active",
      "who has quietly churned",
      "which lapsed customers to win back",
      "how long before a customer is gone",
      "inactive customer score"
    ],
    companionTerms: ["rfm-segmentation", "calibration-curve"],
    relatedTerms: ["cohort-retention", "survivorship-bias", "precision-recall-threshold", "walk-forward-validation"],
    promptRule: "Score P(alive) from frequency and recency with a latent-attrition model instead of one inactivity cut-off for everyone.",
    promptAvoid: "fixed inactivity thresholds and P(alive) = 1 one-time buyers read as engaged.",
    demoConfig: {
      archetype: "curve-slider-sim",
      caption: "A stylized curve of 1 − P(alive): the chance a customer has already dropped out after this much silence. At the presets, a frequent buyer is 90% likely gone after 82 days of silence; an occasional buyer only after 310.",
      xLabel: "Days since last purchase",
      yLabel: "1 − P(alive), % likely dropped out",
      xRange: [0, 365],
      yRange: [0, 100],
      formulaId: "sigmoid-response",
      sliders: [
        { id: "midpoint", label: "Silence at which P(alive) = 50%", min: 20, max: 300, step: 10, defaultValue: 120, unit: "days" },
        { id: "steepness", label: "Rise rate (steeper for more repeat purchases)", min: 0.01, max: 0.2, step: 0.01, defaultValue: 0.04 }
      ],
      presets: [
        { label: "Frequent buyer (12 repeat orders)", values: { midpoint: 60, steepness: 0.1 } },
        { label: "Occasional buyer (2 repeat orders)", values: { midpoint: 200, steepness: 0.02 } }
      ],
      readouts: [
        { id: "x90", label: "Silence until 90% likely gone", unit: "days" },
        { id: "slopeAtMid", label: "Rise per extra day at the midpoint", unit: "pp" }
      ]
    }
  },
  {
    slug: "customer-heterogeneity-whale",
    term: "Customer Heterogeneity & Whale Curve Concentration",
    aka: ["whale curve", "customer value concentration", "top-decile revenue share", "customer profitability curve"],
    domain: "customer-segmentation-churn-clv",
    short: "Customers differ enormously in value; a few drive most revenue, and this year's whales partly regress next year.",
    definition: "Customer heterogeneity is the spread in purchase rates, spend and profitability across customers, and it is usually large enough that a small share of buyers supplies most revenue. A whale curve plots cumulative profit against customers ranked from most to least profitable, and it often peaks above total profit because the tail of unprofitable customers destroys value. Ranking on one period mixes persistent differences with luck, so a whale list selected this year regresses toward the average next year even if nobody changes anything.",
    voiceLineage: {
      primaryVoice: "Peter Fader · Customer-Base Audit",
      voiceId: "peter-fader",
      traditionNote: "Rests on the customer-centric premise that customers are not interchangeable averages, combined with activity-based costing work that ranked customers by profit and showed cumulative profit rising above the total before the unprofitable tail pulls it back."
    },
    typicalValues: [
      "Report the top-decile and top-20% shares of revenue and gross profit for the active base",
      "Profit-based whale curves need cost-to-serve (returns, support, discounts), not revenue alone",
      "Expected next-period z-score of a top group = this period's z-score × the year-over-year correlation of the ranking metric"
    ],
    implementationNotes: [
      "Rank active customers by period gross profit, compute the running sum with `SUM(gross_profit) OVER (ORDER BY gross_profit DESC)` and plot it against customer percentile.",
      "Allocate cost-to-serve (returns, support tickets, shipping subsidies, discounts) before ranking, or the curve hides loss-making customers.",
      "Measure the persistence of the ranking metric: correlation of log spend between consecutive years on customers active in both.",
      "Judge whale programs against a holdout of eligible whales, because the untreated group also falls back."
    ],
    antiPatterns: [
      "Crediting a VIP program with the spend drop it did not stop, or the recovery it did not cause, by comparing whales to themselves a year later.",
      "Describing customers by the average order value or average CLV, which no real customer resembles.",
      "Drawing a revenue-only concentration chart and calling it profitability.",
      "Targeting last year's top decile as if membership were permanent."
    ],
    triggerPhrases: [
      "who are our best customers",
      "a few customers drive most revenue",
      "vip customers spend dropped",
      "unprofitable customers",
      "pareto of customers"
    ],
    companionTerms: ["regression-to-the-mean", "rfm-segmentation", "mean-vs-median-skewed"],
    relatedTerms: ["survivorship-bias", "simpsons-paradox", "logo-vs-net-dollar-retention", "selection-bias-truncation"],
    promptRule: "Report customer value concentration on profit for the active base and expect a period-selected top group to regress next period.",
    promptAvoid: "average-customer summaries and before/after comparisons of a whale list.",
    demoConfig: {
      archetype: "curve-slider-sim",
      caption: "Log spend this year vs next under heterogeneity plus noise. With a 0.6 year-over-year correlation, customers above z = 1.3 average 1.77 this year and 1.06 next, a 0.71 drop with no intervention at all.",
      xLabel: "This year's log-spend z-score",
      yLabel: "Next year's log-spend z-score",
      xRange: [-3, 3],
      yRange: [-3, 3],
      formulaId: "regression-to-mean",
      sliders: [
        { id: "reliability", label: "Year-over-year correlation of log spend", min: 0.2, max: 0.95, step: 0.05, defaultValue: 0.6 },
        { id: "selectZ", label: "Whale cut-off (z of log spend)", min: 1, max: 2.5, step: 0.1, defaultValue: 1.3 }
      ],
      presets: [
        { label: "Stable B2B accounts (r = 0.85)", values: { reliability: 0.85, selectZ: 1.3 } },
        { label: "Gift-driven retail (r = 0.35)", values: { reliability: 0.35, selectZ: 1.3 } }
      ],
      readouts: [
        { id: "groupMeanAtSelection", label: "Whales this year (mean z)" },
        { id: "groupMeanAtRetest", label: "Same customers next year (mean z)" },
        { id: "phantomChange", label: "Drop with no intervention (z)" }
      ]
    }
  },
  {
    slug: "cohort-triangle-retention-matrix",
    term: "Cohort Retention Triangle Matrix",
    aka: ["cohort triangle", "retention matrix", "cohort-by-tenure grid", "acquisition cohort grid"],
    domain: "customer-segmentation-churn-clv",
    short: "A grid of acquisition cohorts by months since acquisition, read along rows, columns and diagonals.",
    definition: "A cohort retention triangle puts acquisition cohorts in rows and periods since acquisition in columns, so each cell is the share of a cohort still active at that tenure. Rows show how one cohort decays, columns compare cohorts at the same age, and diagonals show calendar periods, which is where seasonality, outages and price changes appear. The right edge is ragged by design, and its last diagonal is usually an incomplete period that must be excluded rather than read as a sudden drop.",
    voiceLineage: {
      primaryVoice: "Peter Fader / Reforge · Cohort Analysis",
      voiceId: "peter-fader",
      traditionNote: "Combines customer-base analysis, which separates tenure effects from calendar effects by indexing behavior to acquisition date, with growth-practitioner habits of reading retention grids along rows, columns and diagonals."
    },
    typicalValues: [
      "Rows = acquisition period, columns = periods since acquisition (M0 = 100%)",
      "Exclude the in-progress calendar period, which forms the last diagonal",
      "Weight cross-cohort averages by cohort size",
      "Read diagonals for calendar shocks and columns for cohort quality"
    ],
    implementationNotes: [
      "Compute `cohort_month = DATE_TRUNC('month', first_order_at)` and `months_since = DATEDIFF('month', cohort_month, activity_month)` from one customer-month activity table.",
      "Divide active customers by cohort size with a fixed denominator per row, never by the previous month's actives.",
      "Filter `activity_month < DATE_TRUNC('month', CURRENT_DATE)` so the open month never enters the grid.",
      "Add a size column and compute weighted column averages for the summary line."
    ],
    antiPatterns: [
      "Including the current partial month, so every cohort appears to fall off a cliff on the last diagonal.",
      "Averaging column percentages without weighting, letting a tiny cohort swing the summary.",
      "Reading a diagonal dip (a calendar event) as cohort decay.",
      "Using the previous period's actives as the denominator, which turns retention into a conditional rate."
    ],
    triggerPhrases: [
      "build a cohort table",
      "retention by signup month",
      "why did retention drop last month",
      "compare new cohorts to old ones",
      "monthly retention grid"
    ],
    companionTerms: ["cohort-retention", "date-spine-gap-filling"],
    relatedTerms: ["logo-vs-net-dollar-retention", "simpsons-paradox", "late-arriving-data", "survivorship-bias"],
    promptRule: "Build the cohort triangle with fixed cohort-size denominators, size-weighted averages and the in-progress period excluded.",
    promptAvoid: "partial-month diagonals and unweighted column averages.",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "Acquisition cohorts by months since first order, data pulled on 15 July. Switch to the open-month view and the last diagonal looks like a crash; the size-weighted month-1 retention drops from 43.3% to 38.5%.",
      rowLabels: ["Feb 2026 · 1,200", "Mar 2026 · 1,350", "Apr 2026 · 1,100", "May 2026 · 1,500", "Jun 2026 · 1,400", "Jul 2026 · filling"],
      colLabels: ["M0", "M1", "M2", "M3", "M4", "M5"],
      colorScale: "sequential",
      modes: [
        { id: "complete", label: "Closed months only", cells: [[{"value": 100, "display": "100%", "detail": "Feb 2026 cohort · M0 · 1,200 of 1,200 active"}, {"value": 44, "display": "44%", "detail": "Feb 2026 cohort · M1 · 528 of 1,200 active"}, {"value": 35, "display": "35%", "detail": "Feb 2026 cohort · M2 · 420 of 1,200 active"}, {"value": 31, "display": "31%", "detail": "Feb 2026 cohort · M3 · 372 of 1,200 active"}, {"value": 29, "display": "29%", "detail": "Feb 2026 cohort · M4 · 348 of 1,200 active"}, {"value": 0, "display": "", "detail": "In-progress July month excluded until it closes", "state": "pruned"}], [{"value": 100, "display": "100%", "detail": "Mar 2026 cohort · M0 · 1,350 of 1,350 active"}, {"value": 43, "display": "43%", "detail": "Mar 2026 cohort · M1 · 580 of 1,350 active"}, {"value": 34, "display": "34%", "detail": "Mar 2026 cohort · M2 · 459 of 1,350 active"}, {"value": 30, "display": "30%", "detail": "Mar 2026 cohort · M3 · 405 of 1,350 active"}, {"value": 0, "display": "", "detail": "In-progress July month excluded until it closes", "state": "pruned"}, {"value": 0, "display": "", "detail": "Not yet observable", "state": "pruned"}], [{"value": 100, "display": "100%", "detail": "Apr 2026 cohort · M0 · 1,100 of 1,100 active"}, {"value": 46, "display": "46%", "detail": "Apr 2026 cohort · M1 · 506 of 1,100 active"}, {"value": 37, "display": "37%", "detail": "Apr 2026 cohort · M2 · 407 of 1,100 active"}, {"value": 0, "display": "", "detail": "In-progress July month excluded until it closes", "state": "pruned"}, {"value": 0, "display": "", "detail": "Not yet observable", "state": "pruned"}, {"value": 0, "display": "", "detail": "Not yet observable", "state": "pruned"}], [{"value": 100, "display": "100%", "detail": "May 2026 cohort · M0 · 1,500 of 1,500 active"}, {"value": 41, "display": "41%", "detail": "May 2026 cohort · M1 · 615 of 1,500 active"}, {"value": 0, "display": "", "detail": "In-progress July month excluded until it closes", "state": "pruned"}, {"value": 0, "display": "", "detail": "Not yet observable", "state": "pruned"}, {"value": 0, "display": "", "detail": "Not yet observable", "state": "pruned"}, {"value": 0, "display": "", "detail": "Not yet observable", "state": "pruned"}], [{"value": 100, "display": "100%", "detail": "Jun 2026 cohort · M0 · 1,400 of 1,400 active"}, {"value": 0, "display": "", "detail": "In-progress July month excluded until it closes", "state": "pruned"}, {"value": 0, "display": "", "detail": "Not yet observable", "state": "pruned"}, {"value": 0, "display": "", "detail": "Not yet observable", "state": "pruned"}, {"value": 0, "display": "", "detail": "Not yet observable", "state": "pruned"}, {"value": 0, "display": "", "detail": "Not yet observable", "state": "pruned"}], [{"value": 0, "display": "", "detail": "In-progress July month excluded until it closes", "state": "pruned"}, {"value": 0, "display": "", "detail": "Not yet observable", "state": "pruned"}, {"value": 0, "display": "", "detail": "Not yet observable", "state": "pruned"}, {"value": 0, "display": "", "detail": "Not yet observable", "state": "pruned"}, {"value": 0, "display": "", "detail": "Not yet observable", "state": "pruned"}, {"value": 0, "display": "", "detail": "Not yet observable", "state": "pruned"}]], summaryReadout: { label: "Month-1 retention (size-weighted)", value: "43.3%" } },
        { id: "partial", label: "Open month included", cells: [[{"value": 100, "display": "100%", "detail": "Feb 2026 cohort · M0 · 1,200 of 1,200 active"}, {"value": 44, "display": "44%", "detail": "Feb 2026 cohort · M1 · 528 of 1,200 active"}, {"value": 35, "display": "35%", "detail": "Feb 2026 cohort · M2 · 420 of 1,200 active"}, {"value": 31, "display": "31%", "detail": "Feb 2026 cohort · M3 · 372 of 1,200 active"}, {"value": 29, "display": "29%", "detail": "Feb 2026 cohort · M4 · 348 of 1,200 active"}, {"value": 15, "display": "15%", "detail": "Feb 2026 cohort · M5 falls in July, only half over: 15% so far is an open-month artifact", "state": "warn"}], [{"value": 100, "display": "100%", "detail": "Mar 2026 cohort · M0 · 1,350 of 1,350 active"}, {"value": 43, "display": "43%", "detail": "Mar 2026 cohort · M1 · 580 of 1,350 active"}, {"value": 34, "display": "34%", "detail": "Mar 2026 cohort · M2 · 459 of 1,350 active"}, {"value": 30, "display": "30%", "detail": "Mar 2026 cohort · M3 · 405 of 1,350 active"}, {"value": 14, "display": "14%", "detail": "Mar 2026 cohort · M4 falls in July, only half over: 14% so far is an open-month artifact", "state": "warn"}, {"value": 0, "display": "", "detail": "Not yet observable", "state": "pruned"}], [{"value": 100, "display": "100%", "detail": "Apr 2026 cohort · M0 · 1,100 of 1,100 active"}, {"value": 46, "display": "46%", "detail": "Apr 2026 cohort · M1 · 506 of 1,100 active"}, {"value": 37, "display": "37%", "detail": "Apr 2026 cohort · M2 · 407 of 1,100 active"}, {"value": 18, "display": "18%", "detail": "Apr 2026 cohort · M3 falls in July, only half over: 18% so far is an open-month artifact", "state": "warn"}, {"value": 0, "display": "", "detail": "Not yet observable", "state": "pruned"}, {"value": 0, "display": "", "detail": "Not yet observable", "state": "pruned"}], [{"value": 100, "display": "100%", "detail": "May 2026 cohort · M0 · 1,500 of 1,500 active"}, {"value": 41, "display": "41%", "detail": "May 2026 cohort · M1 · 615 of 1,500 active"}, {"value": 16, "display": "16%", "detail": "May 2026 cohort · M2 falls in July, only half over: 16% so far is an open-month artifact", "state": "warn"}, {"value": 0, "display": "", "detail": "Not yet observable", "state": "pruned"}, {"value": 0, "display": "", "detail": "Not yet observable", "state": "pruned"}, {"value": 0, "display": "", "detail": "Not yet observable", "state": "pruned"}], [{"value": 100, "display": "100%", "detail": "Jun 2026 cohort · M0 · 1,400 of 1,400 active"}, {"value": 21, "display": "21%", "detail": "Jun 2026 cohort · M1 falls in July, only half over: 21% so far is an open-month artifact", "state": "warn"}, {"value": 0, "display": "", "detail": "Not yet observable", "state": "pruned"}, {"value": 0, "display": "", "detail": "Not yet observable", "state": "pruned"}, {"value": 0, "display": "", "detail": "Not yet observable", "state": "pruned"}, {"value": 0, "display": "", "detail": "Not yet observable", "state": "pruned"}], [{"value": 100, "display": "100%", "detail": "July cohort still filling: 780 customers so far, M0 is 100% by definition", "state": "warn"}, {"value": 0, "display": "", "detail": "Not yet observable", "state": "pruned"}, {"value": 0, "display": "", "detail": "Not yet observable", "state": "pruned"}, {"value": 0, "display": "", "detail": "Not yet observable", "state": "pruned"}, {"value": 0, "display": "", "detail": "Not yet observable", "state": "pruned"}, {"value": 0, "display": "", "detail": "Not yet observable", "state": "pruned"}]], summaryReadout: { label: "Month-1 retention (size-weighted)", value: "38.5% (open month drags it down)" } }
      ]
    }
  },
  {
    slug: "kaplan-meier-survival-curve",
    term: "Kaplan–Meier Survival Curve & Right-Censoring",
    aka: ["Kaplan-Meier estimator", "KM curve", "product-limit estimator", "right-censored tenure"],
    domain: "customer-segmentation-churn-clv",
    short: "Estimate the share of customers surviving to each tenure while keeping still-active customers in the math.",
    definition: "The Kaplan–Meier estimator builds a survival curve as a running product of (1 − churned ÷ at risk) at each tenure where churn occurs. Customers who are still active are right-censored: they count in the risk set up to their last observed tenure and then leave it, without being counted as churned. This uses every customer's partial history, unlike a naive churned-over-total ratio, but it assumes censoring is unrelated to the chance of churning.",
    voiceLineage: {
      primaryVoice: "Peter Fader · Survival Analysis",
      voiceId: "peter-fader",
      traditionNote: "Borrowed from biostatistics, where the product-limit estimator handles patients still alive at study end, and adopted in customer analytics because subscription tenure has the same structure of known exits and still-open lives."
    },
    typicalValues: [
      "Median tenure = first tenure where S(t) ≤ 0.5; report it only if the curve crosses 0.5",
      "Show the at-risk count under the curve; treat tails with under about 30 at risk as unreliable",
      "Compare segments with a log-rank test",
      "Greenwood standard errors for confidence bands"
    ],
    implementationNotes: [
      "Build one row per customer with `tenure_months` (to churn or to the data cut-off) and `churned` (1 = event, 0 = censored).",
      "Fit with `lifelines.KaplanMeierFitter().fit(durations, event_observed)` or R `survival::survfit(Surv(tenure, churned) ~ 1)`.",
      "Plot with the at-risk table and confidence band, and stop the curve where the risk set gets thin.",
      "Check that censoring is non-informative: customers censored early (recent signups) should not differ in churn risk from those observed longer."
    ],
    antiPatterns: [
      "Dividing churned customers by all customers ever acquired, which mixes tenures and ignores censoring.",
      "Dropping still-active customers from the data, which leaves only churners and makes survival look terrible.",
      "Treating still-active customers as churned at the cut-off date.",
      "Reading the far right of the curve when only a handful of customers remain at risk."
    ],
    triggerPhrases: [
      "how long do customers stay",
      "average customer lifetime",
      "median tenure",
      "churn curve with active customers",
      "survival analysis for subscribers"
    ],
    companionTerms: ["cohort-retention", "survivorship-bias"],
    relatedTerms: ["logo-vs-net-dollar-retention", "selection-bias-truncation", "prediction-interval", "late-arriving-data"],
    promptRule: "Estimate tenure with Kaplan–Meier, keeping still-active customers as right-censored observations and showing the at-risk count.",
    promptAvoid: "churned-over-total ratios and dropping or force-churning active customers.",
    demoConfig: {
      archetype: "curve-slider-sim",
      caption: "A smooth stand-in for the survival curve a Kaplan–Meier fit traces for a subscription cohort, with hazard falling over tenure. At the defaults 75.1% survive month 1, 38.6% month 12 and 32% month 24, where few customers remain at risk.",
      xLabel: "Tenure (months)",
      yLabel: "S(t), % of customers surviving",
      xRange: [0, 24],
      yRange: [0, 100],
      formulaId: "power-law-retention",
      sliders: [
        { id: "decay", label: "Early hazard (how fast the curve drops)", min: 0.2, max: 1.2, step: 0.05, defaultValue: 0.5 },
        { id: "floor", label: "Long-term survivor share", min: 0, max: 40, step: 1, defaultValue: 15, unit: "%" }
      ],
      presets: [
        { label: "Sticky B2B subscription", values: { decay: 0.35, floor: 30 } },
        { label: "Consumer app with trial churn", values: { decay: 1, floor: 5 } }
      ],
      readouts: [
        { id: "m1", label: "S(1)", unit: "%" },
        { id: "m12", label: "S(12)", unit: "%" },
        { id: "atEnd", label: "S(24), thin risk set", unit: "%" }
      ]
    }
  },
  {
    slug: "cox-proportional-hazards",
    term: "Cox Proportional Hazards Churn Modeling",
    aka: ["Cox regression", "proportional hazards model", "hazard ratio model", "CoxPH"],
    domain: "customer-segmentation-churn-clv",
    short: "Regress churn timing on customer attributes; each coefficient multiplies the churn hazard at every tenure.",
    definition: "A Cox proportional hazards model relates customer attributes to the hazard of churning, the instantaneous risk among customers still active at a given tenure. Each coefficient β becomes a hazard ratio exp(β) that multiplies the baseline hazard at every tenure, while the baseline itself is left unspecified, and censored customers contribute their observed time just as in Kaplan–Meier. The multiplicative effect must be checked, because covariates whose influence fades or grows with tenure violate the assumption and need time-varying terms or stratification.",
    voiceLineage: {
      primaryVoice: "Peter Fader · Survival Analysis",
      voiceId: "peter-fader",
      traditionNote: "Imported from medical survival analysis, where a semi-parametric partial likelihood estimates covariate effects without assuming a hazard shape, and applied to subscription tenure to explain who churns sooner rather than only whether they churn."
    },
    typicalValues: [
      "Hazard ratio = exp(β); HR 2.0 doubles the churn hazard at every tenure",
      "Check proportional hazards with scaled Schoenfeld residuals (p < 0.05 flags a violation)",
      "Concordance index around 0.5 = no ranking power; report it on a time-based holdout",
      "About 10 or more churn events per covariate as a minimum for stable estimates"
    ],
    implementationNotes: [
      "Use one row per customer with `tenure`, `churned` and covariates measured at or before the start of follow-up.",
      "Fit `lifelines.CoxPHFitter(penalizer=0.01).fit(df, duration_col='tenure', event_col='churned')` and read `exp(coef)` with confidence intervals.",
      "Run `check_assumptions` (Schoenfeld residuals); stratify or add covariate × time interactions for any variable that fails.",
      "Validate concordance on a later cohort, not the training customers."
    ],
    antiPatterns: [
      "Using covariates measured after the churn date (final-month usage), which leaks the outcome.",
      "Reporting coefficients as percentage-point churn changes instead of hazard ratios.",
      "Ignoring a proportional-hazards violation for a covariate whose effect clearly fades after onboarding.",
      "Dropping censored customers and fitting on churners only."
    ],
    triggerPhrases: [
      "what drives churn timing",
      "which customers churn sooner",
      "effect of a feature on churn risk",
      "hazard ratio",
      "survival regression"
    ],
    companionTerms: ["survivorship-bias", "data-leakage", "cohort-retention"],
    relatedTerms: ["logo-vs-net-dollar-retention", "confounding-backdoor-criterion", "calibration-curve", "walk-forward-validation"],
    promptRule: "Model churn timing with Cox regression on pre-period covariates, report hazard ratios and test the proportional-hazards assumption.",
    promptAvoid: "post-churn covariates and coefficients read as percentage-point effects.",
    demoConfig: {
      archetype: "curve-slider-sim",
      caption: "Survival under a constant monthly baseline hazard multiplied by a hazard ratio. At 3%, median tenure is 22.8 months; a failed-payment segment with HR 2.0 (6%) halves it to 11.2, and an annual-plan HR 0.5 (1.5%) doubles it to 45.9.",
      xLabel: "Tenure (months)",
      yLabel: "% of segment still subscribed",
      xRange: [0, 36],
      yRange: [0, 100],
      formulaId: "exponential-decay",
      sliders: [
        { id: "churn", label: "Monthly hazard = baseline × hazard ratio", min: 0.5, max: 12, step: 0.5, defaultValue: 3, unit: "%" }
      ],
      presets: [
        { label: "Baseline segment (HR 1.0)", values: { churn: 3 } },
        { label: "Recent failed payment (HR 2.0)", values: { churn: 6 } },
        { label: "Switched to annual plan (HR 0.5)", values: { churn: 1.5 } }
      ],
      readouts: [
        { id: "halfLife", label: "Median tenure (months)" },
        { id: "logoAt12", label: "S(12)", unit: "%" },
        { id: "logoAtEnd", label: "S(36)", unit: "%" }
      ]
    }
  },
  {
    slug: "voluntary-vs-involuntary-churn",
    term: "Voluntary vs. Involuntary (Failed Payment) Churn",
    aka: ["involuntary churn", "passive churn", "failed-payment churn", "active vs passive cancellation"],
    domain: "customer-segmentation-churn-clv",
    short: "Split churn into customers who chose to cancel and customers lost to failed payments, because the fixes differ.",
    definition: "Voluntary churn is a customer deciding to cancel, while involuntary churn is a subscription ending because a renewal payment failed and was never recovered, often without the customer intending to leave. The two respond to completely different levers: voluntary churn to product value, pricing and save offers, involuntary churn to card updaters, retry timing and dunning messages. Reporting one blended churn rate hides a large share of losses that billing operations, not the product team, can recover.",
    voiceLineage: {
      primaryVoice: "Brian Balfour / Reforge · Subscription Churn",
      voiceId: "brian-balfour-reforge",
      traditionNote: "Comes from subscription growth practice, which decomposes churn by cause so each part maps to an owner and a lever, treating payment recovery as a retention channel rather than a finance afterthought."
    },
    typicalValues: [
      "Classify by the subscription end reason in billing: customer cancel vs payment failure after the retry window",
      "Report voluntary, involuntary and total churn on the same starting base",
      "Track involuntary share of total churn as its own trend line"
    ],
    implementationNotes: [
      "Join subscription end events to the billing provider's invoice and charge history to label each churn as voluntary or involuntary.",
      "Treat cancellations made during an open dunning period as a separate bucket, since intent is ambiguous.",
      "Compute both rates over the same period start base: `churned_by_cause / active_at_period_start`.",
      "Route the involuntary bucket to billing fixes (card updater, smart retries, pre-expiry emails) and measure recovery separately."
    ],
    antiPatterns: [
      "Counting a failed-payment account as churned on the first decline, before retries finish.",
      "Sending payment-failure churners into voluntary win-back offers built around discounts.",
      "Running product-churn analyses that include customers who never chose to leave.",
      "Comparing churn across billing providers or regions without splitting the cause."
    ],
    triggerPhrases: [
      "failed payments churn",
      "customers churned because card expired",
      "why is churn so high",
      "split churn by reason",
      "passive churn"
    ],
    companionTerms: ["logo-vs-net-dollar-retention", "cohort-retention"],
    relatedTerms: ["metric-registry", "simpsons-paradox", "survivorship-bias"],
    promptRule: "Split churn into voluntary cancellations and unrecovered payment failures on the same starting base before choosing a fix.",
    promptAvoid: "one blended churn rate and first-decline churn counting.",
    demoConfig: {
      archetype: "funnel-flow-sankey",
      caption: "The same 4.2% monthly churn, first blended, then split: 40% of it is unrecovered failed payments. The third view adds a card updater and smart retries, halving the involuntary loss and cutting total churn to 3.35%.",
      modes: [
        {
          id: "blended",
          label: "Blended churn",
          steps: [
            { label: "Active subscribers at month start", count: 10000, pctOfStart: 100 },
            { label: "Still active at month end", count: 9580, pctOfStart: 95.8, dropoffNote: "420 churned, cause unknown" }
          ],
          headlineMetric: { label: "Monthly churn", value: "4.2%" }
        },
        {
          id: "split",
          label: "Split by cause",
          steps: [
            { label: "Active subscribers at month start", count: 10000, pctOfStart: 100 },
            { label: "Did not cancel", count: 9750, pctOfStart: 97.5, dropoffNote: "250 chose to cancel (voluntary, 2.5%)" },
            { label: "Renewal paid or recovered", count: 9580, pctOfStart: 95.8, dropoffNote: "170 lost to failed payments after retries (involuntary, 1.7%)" }
          ],
          headlineMetric: { label: "Involuntary share of churn", value: "40%" }
        },
        {
          id: "recovery",
          label: "With card updater + smart retries",
          steps: [
            { label: "Active subscribers at month start", count: 10000, pctOfStart: 100 },
            { label: "Did not cancel", count: 9750, pctOfStart: 97.5, dropoffNote: "250 voluntary cancels, unchanged" },
            { label: "Renewal paid or recovered", count: 9665, pctOfStart: 96.65, dropoffNote: "85 involuntary losses, half the previous 170" }
          ],
          headlineMetric: { label: "Monthly churn", value: "3.35%" }
        }
      ]
    }
  },
  {
    slug: "dunning-recovery-rate",
    term: "Dunning & Payment-Retry Recovery Rate",
    aka: ["dunning recovery", "payment recovery rate", "failed charge recovery", "smart retry recovery"],
    domain: "customer-segmentation-churn-clv",
    short: "The share of failed renewal payments collected within the grace window through retries, emails and card updates.",
    definition: "Dunning is the sequence a subscription business runs after a renewal charge fails: automatic retries timed to likely success, customer emails or in-app prompts to update the card, and a grace period before the subscription is cancelled. The recovery rate is the share of failed renewals that end up paid within that window, measured on a fixed cohort of failures. Soft declines such as insufficient funds recover far more often than hard declines such as a closed or stolen card, so the two must be tracked separately.",
    voiceLineage: {
      primaryVoice: "Brian Balfour / Reforge · Subscription Churn",
      voiceId: "brian-balfour-reforge",
      traditionNote: "Grew out of subscription billing operations, where collections practice was reframed as a retention funnel with stages, conversion rates and experiments, because each recovered payment is a customer who never meant to leave."
    },
    typicalValues: [
      "Cohort = renewal charges that failed on their first attempt in a period; outcome = paid within the grace window",
      "Split soft declines (insufficient funds, do not honor) from hard declines (lost, stolen, closed account)",
      "Report recovery by channel: retry success, card-update email, in-app prompt, account updater"
    ],
    implementationNotes: [
      "Build a `failed_renewals` table keyed by invoice with first-failure timestamp, decline code and final status at grace-period end.",
      "Compute recovery as `paid_within_grace / failed_first_attempt` per weekly cohort, only after each cohort's grace window has closed.",
      "Attribute each recovery to the step that preceded payment (retry n, email n, card update) for funnel analysis.",
      "Test retry schedules and email timing with randomized holdouts, then check that recovered customers' next-cycle churn does not rise."
    ],
    antiPatterns: [
      "Reporting recovery for cohorts whose grace period has not ended yet, which understates it.",
      "Mixing hard and soft declines, so a shift in decline mix looks like a dunning change.",
      "Retrying hard declines repeatedly, which raises processor risk flags without recovering revenue.",
      "Counting a payment as recovered when the customer cancels at the next renewal anyway, without tracking that follow-on churn."
    ],
    triggerPhrases: [
      "failed payment recovery",
      "dunning emails performance",
      "how many declined cards do we save",
      "retry logic for subscriptions",
      "grace period churn"
    ],
    companionTerms: ["logo-vs-net-dollar-retention", "cohort-retention"],
    relatedTerms: ["funnel-conversion-window", "late-arriving-data", "metric-registry"],
    promptRule: "Measure dunning recovery on closed cohorts of first-attempt failures, split by soft and hard decline.",
    promptAvoid: "open-cohort recovery rates and mixed decline types.",
    demoConfig: {
      archetype: "funnel-flow-sankey",
      caption: "3,000 failed renewals moving through a 21-day dunning sequence. The full sequence recovers 67%; a single retry with no emails recovers 28%; hard declines alone recover 35% even with the full sequence.",
      modes: [
        {
          id: "full",
          label: "Smart retries + emails",
          steps: [
            { label: "Failed renewal charges", count: 3000, pctOfStart: 100 },
            { label: "Unpaid after retries (day 7)", count: 1500, pctOfStart: 50, dropoffNote: "1,500 recovered by timed retries" },
            { label: "Unpaid after card-update emails (day 14)", count: 1140, pctOfStart: 38, dropoffNote: "360 updated their card" },
            { label: "Unpaid at grace-period end (day 21)", count: 990, pctOfStart: 33, dropoffNote: "150 paid after the final notice" }
          ],
          headlineMetric: { label: "Recovery rate", value: "67.0%" }
        },
        {
          id: "single",
          label: "One retry, no emails",
          steps: [
            { label: "Failed renewal charges", count: 3000, pctOfStart: 100 },
            { label: "Unpaid after retries (day 7)", count: 2250, pctOfStart: 75, dropoffNote: "750 recovered by one retry" },
            { label: "Unpaid after card-update emails (day 14)", count: 2250, pctOfStart: 75, dropoffNote: "No emails sent" },
            { label: "Unpaid at grace-period end (day 21)", count: 2160, pctOfStart: 72, dropoffNote: "90 customers fixed the card on their own" }
          ],
          headlineMetric: { label: "Recovery rate", value: "28.0%" }
        },
        {
          id: "hard",
          label: "Hard declines only",
          steps: [
            { label: "Failed renewal charges (hard declines)", count: 800, pctOfStart: 100 },
            { label: "Unpaid after retries (day 7)", count: 760, pctOfStart: 95, dropoffNote: "Retries rarely succeed on closed or stolen cards" },
            { label: "Unpaid after card-update emails (day 14)", count: 560, pctOfStart: 70, dropoffNote: "200 entered a new card" },
            { label: "Unpaid at grace-period end (day 21)", count: 520, pctOfStart: 65 }
          ],
          headlineMetric: { label: "Recovery rate", value: "35.0%" }
        }
      ]
    }
  },
  {
    slug: "ltv-to-cac-ratio-payback",
    term: "LTV:CAC Ratio & CAC Payback Period",
    aka: ["LTV to CAC", "CAC payback", "months to recover CAC", "unit economics ratio"],
    domain: "customer-segmentation-churn-clv",
    short: "Compare a customer's lifetime gross margin to the cost of acquiring them, and how many months recover that cost.",
    definition: "The LTV:CAC ratio divides the expected lifetime gross margin of a newly acquired customer by the fully loaded cost of acquiring one, and CAC payback counts the months of gross margin needed to earn that cost back. Both are only meaningful when LTV is margin-based and churn-adjusted and CAC includes all acquisition spend for the same cohort. A blended ratio averages cheap organic customers with expensive paid ones, so the marginal ratio on the next unit of spend can be near break-even while the blended figure still looks healthy.",
    voiceLineage: {
      primaryVoice: "Peter Fader / Reforge · Unit Economics",
      voiceId: "peter-fader",
      traditionNote: "Joins customer-valuation research, which insists on margin-based, cohort-level lifetime value, with growth-practitioner unit economics that judge acquisition channels by how fast and how fully they repay their cost."
    },
    typicalValues: [
      "LTV:CAC of about 3 or more is a common planning bar; well above 5 can signal under-investment in growth",
      "Simple CAC payback = CAC ÷ (ARPA × gross margin %); churn-adjusted payback is longer",
      "Common payback expectations: about 12 months or less for self-serve, longer for enterprise contracts",
      "Use marginal CAC by channel for budget decisions, blended CAC for board reporting"
    ],
    implementationNotes: [
      "Compute CAC per acquisition cohort: (paid media + sales and marketing payroll + tooling) ÷ new customers in the same window.",
      "Compute LTV from the cohort's gross-margin curve with churn and a discount rate, not from revenue ÷ churn rate.",
      "Build cumulative gross margin per acquired customer by month and report the first month it exceeds CAC as payback.",
      "Estimate marginal CAC from spend-response curves or geo holdouts before raising budgets on a good blended ratio."
    ],
    antiPatterns: [
      "Using revenue instead of gross margin in LTV, inflating the ratio by the inverse of the margin.",
      "Dividing by paid-media spend only while counting organic customers in the denominator.",
      "Extrapolating LTV from an early cohort with a steady-state churn rate it never showed.",
      "Scaling spend on a blended 3:1 ratio when the marginal ratio is close to 1."
    ],
    triggerPhrases: [
      "is our acquisition profitable",
      "how much can we spend to acquire a customer",
      "ltv cac",
      "payback period",
      "unit economics check",
      "should we increase marketing spend"
    ],
    companionTerms: ["logo-vs-net-dollar-retention", "cohort-retention", "adstock-diminishing-returns"],
    relatedTerms: ["metric-registry", "survivorship-bias", "simpsons-paradox", "difference-in-differences"],
    promptRule: "Compute LTV:CAC from margin-based, churn-adjusted cohort LTV and fully loaded CAC, and check the marginal ratio before scaling spend.",
    promptAvoid: "revenue-based LTV and blended ratios used for budget increases.",
    demoConfig: {
      archetype: "curve-slider-sim",
      caption: "Lifetime gross margin of customers acquired at each spend level; the dashed break-even line is LTV:CAC = 1. At 100k the blended ratio is 3.31x but the next unit returns only 1.03x; at 150k it falls to 0.57x.",
      xLabel: "Monthly acquisition spend (k)",
      yLabel: "Lifetime gross margin acquired (k)",
      xRange: [0, 200],
      yRange: [0, 500],
      formulaId: "adstock-hill",
      sliders: [
        { id: "evalSpend", label: "Monthly acquisition spend (k)", min: 10, max: 200, step: 10, defaultValue: 100 },
        { id: "halfSat", label: "Reachable-audience depth", min: 40, max: 200, step: 10, defaultValue: 90 },
        { id: "maxResponse", label: "Lifetime margin ceiling of the market (k)", min: 200, max: 600, step: 20, defaultValue: 480 },
        { id: "slope", label: "Curve shape (1 = diminishing from the first unit)", min: 0.6, max: 2, step: 0.1, defaultValue: 1 }
      ],
      presets: [
        { label: "Current budget (100k)", values: { evalSpend: 100 } },
        { label: "Scale to 150k", values: { evalSpend: 150 } },
        { label: "Early stage (30k)", values: { evalSpend: 30 } }
      ],
      readouts: [
        { id: "roas", label: "Blended LTV:CAC", unit: "x" },
        { id: "mroas", label: "Marginal LTV:CAC (next unit)", unit: "x" },
        { id: "responseAtEval", label: "Lifetime margin acquired (k)" }
      ]
    }
  },
  {
    slug: "gross-margin-adjusted-clv",
    term: "Gross-Margin & Discount-Rate Adjusted CLV",
    aka: ["margin-based CLV", "discounted customer lifetime value", "contribution CLV", "NPV of a customer"],
    domain: "customer-segmentation-churn-clv",
    short: "Customer lifetime value as discounted future gross margin weighted by survival, not revenue divided by churn.",
    definition: "Customer lifetime value is the present value of the gross margin a customer is expected to generate, summing each future period's margin times the probability the customer is still active, divided by (1 + d) raised to that period for a discount rate d. With constant retention r and per-period margin m, the closed form is m × (1 + d) ÷ (1 + d − r) when the first margin is collected at acquisition and m × r ÷ (1 + d − r) when it is not. Revenue-based, undiscounted versions such as ARPU ÷ churn can overstate value by more than half, and should not drive acquisition budgets.",
    voiceLineage: {
      primaryVoice: "Peter Fader · Customer Valuation",
      voiceId: "peter-fader",
      traditionNote: "Applies corporate-finance discounting to customer relationships, treating each customer as an asset whose expected cash flows depend on survival, so value is margin-based, forward-looking and comparable to the cost of acquiring it."
    },
    typicalValues: [
      "Margin per period = revenue × gross margin % after returns, payment fees and cost to serve",
      "Monthly discount rate ≈ (1 + annual rate)^(1/12) − 1; about 0.8% a month for 10% a year",
      "Worked example: ARPU 50, 80% margin, 97% monthly retention, 1% monthly discount: 40 × 1.01 ÷ 0.04 = 1,010 vs 1,667 for ARPU ÷ churn",
      "State whether the first period's margin is included; the two closed forms differ by one full margin"
    ],
    implementationNotes: [
      "Compute per-cohort monthly gross margin per original customer, `SUM(gross_margin) / cohort_size`, so churn is already in the curve.",
      "Discount each month: `SUM(margin_per_original_customer / POWER(1 + monthly_rate, month_index))` over observed months.",
      "Extrapolate beyond observed months with a fitted retention curve (sBG or power law), not a constant churn rate from the first months.",
      "Cap the horizon (for example 5 years) and report how much value sits beyond it, so the terminal assumption is visible."
    ],
    antiPatterns: [
      "Computing LTV as ARPU ÷ churn, which ignores margin and discounting and assumes constant churn.",
      "Using early-cohort churn as the steady-state rate, which understates long-run survival for curves that flatten.",
      "Summing undiscounted value over an unlimited horizon.",
      "Mixing the include-first-period and exclude-first-period closed forms between reports."
    ],
    triggerPhrases: [
      "what is a customer worth",
      "calculate lifetime value properly",
      "ltv formula",
      "clv with margin",
      "how much is a subscriber worth"
    ],
    companionTerms: ["logo-vs-net-dollar-retention", "cohort-retention"],
    relatedTerms: ["metric-registry", "survivorship-bias", "prediction-interval", "semi-additive-facts"],
    promptRule: "Compute CLV as survival-weighted gross margin discounted at a stated rate, and state whether the first period is included.",
    promptAvoid: "ARPU ÷ churn revenue LTVs and unlimited undiscounted horizons.",
    demoConfig: {
      archetype: "curve-slider-sim",
      caption: "Survival is the weight on every future month's margin. At 3% monthly churn half the cohort is gone by month 22.8 and 16.1% remain at month 60; discounting shrinks that tail further, so extra years of horizon add little CLV.",
      xLabel: "Months since acquisition",
      yLabel: "% of cohort still active",
      xRange: [0, 60],
      yRange: [0, 100],
      formulaId: "exponential-decay",
      sliders: [
        { id: "churn", label: "Monthly churn", min: 0.5, max: 10, step: 0.5, defaultValue: 3, unit: "%" }
      ],
      presets: [
        { label: "Consumer subscription (3%)", values: { churn: 3 } },
        { label: "B2B contract base (1.5%)", values: { churn: 1.5 } },
        { label: "Low-commitment app (8%)", values: { churn: 8 } }
      ],
      readouts: [
        { id: "halfLife", label: "Months until half the cohort is gone" },
        { id: "logoAt12", label: "Survival weight at month 12", unit: "%" },
        { id: "logoAtEnd", label: "Survival weight at month 60", unit: "%" }
      ]
    }
  },
  {
    slug: "repeat-purchase-rate-interpurchase",
    term: "Repeat Purchase Rate & Inter-Purchase Time",
    aka: ["repeat rate", "inter-purchase interval", "time between orders", "purchase cycle length"],
    domain: "customer-segmentation-churn-clv",
    short: "Share of buyers who order again within a window, and the distribution of days between consecutive orders.",
    definition: "Repeat purchase rate is the share of a cohort's first-time buyers who place another order within a fixed window, and inter-purchase time is the gap between consecutive orders for the same customer. Both depend on the measurement window: a short window cannot observe long gaps, so it understates repeat rate and makes the typical cycle look shorter than it is. Comparisons are only valid on cohorts with the same full observation window, and the gap distribution is usually right-skewed enough that the median and percentiles describe it better than the mean.",
    voiceLineage: {
      primaryVoice: "Peter Fader · Customer-Base Audit",
      voiceId: "peter-fader",
      traditionNote: "Comes from the customer-base audit habit of describing repeat buying with cohort-aligned windows and full gap distributions, because truncated observation silently removes the slowest buyers from every summary."
    },
    typicalValues: [
      "Repeat rate at fixed windows (90, 180, 365 days after first order), each on cohorts old enough to have the full window",
      "Report inter-purchase time as median, p75 and p90, not only the mean",
      "Exclude same-day split shipments and order edits before computing gaps"
    ],
    implementationNotes: [
      "Compute gaps with `DATEDIFF('day', LAG(order_date) OVER (PARTITION BY customer_id ORDER BY order_date), order_date)` on deduplicated orders.",
      "Restrict repeat-rate cohorts to `first_order_date <= CURRENT_DATE - INTERVAL '365 days'` for a 365-day window.",
      "Plot the gap histogram per category; long-cycle categories need longer windows.",
      "Treat customers without a second order as censored at their observation length if you model time to second purchase."
    ],
    antiPatterns: [
      "Comparing the 90-day repeat rate of a cohort acquired 30 days ago with an older cohort.",
      "Averaging only observed gaps in a short window, which drops long gaps and makes customers look faster.",
      "Counting split shipments of one order as repeat purchases.",
      "Reporting a mean gap on a heavily skewed distribution."
    ],
    triggerPhrases: [
      "how often do customers reorder",
      "repeat customer rate",
      "days between orders",
      "when should we send a replenishment reminder",
      "purchase frequency"
    ],
    companionTerms: ["rfm-segmentation", "cohort-retention", "selection-bias-truncation"],
    relatedTerms: ["survivorship-bias", "mean-vs-median-skewed", "sessionization", "funnel-conversion-window"],
    promptRule: "Measure repeat rate and inter-purchase gaps on cohorts with the full observation window and report gap percentiles.",
    promptAvoid: "short-window gap averages and cohorts with unequal windows.",
    demoConfig: {
      archetype: "distribution-drift-lab",
      caption: "Days between consecutive orders. Truncate the top bins to mimic a short observation window: long gaps vanish and the mean gap falls past the 10% alert, though no customer changed behavior.",
      metricLabel: "Inter-purchase gap (days)",
      baselineBins: [900, 1300, 1100, 800, 900, 550, 420, 260, 140],
      binLabels: ["0–15", "15–30", "30–45", "45–60", "60–90", "90–120", "120–180", "180–270", "270–365"],
      sliders: [
        { id: "truncateAbove", label: "Gap bins hidden by a short window", min: 0, max: 5, step: 1, defaultValue: 0 },
        { id: "meanShift", label: "Real cadence change (bins)", min: -2, max: 2, step: 0.25, defaultValue: 0 }
      ],
      toggles: [{ id: "showReference", label: "Show full-window reference", defaultChecked: true }],
      statLabel: "Mean Shift %",
      alertThreshold: 10
    }
  },
  {
    slug: "cohort-quality-degradation",
    term: "Acquisition Cohort Quality Degradation Over Time",
    aka: ["cohort quality decline", "worsening new cohorts", "acquisition quality drift", "newer cohorts retain worse"],
    domain: "customer-segmentation-churn-clv",
    short: "Newer acquisition cohorts retaining or spending less than older ones at the same tenure, often from channel mix.",
    definition: "Cohort quality degradation is a sustained decline in how newer acquisition cohorts perform at the same tenure, read down the columns of a cohort triangle. It commonly comes from saturating the best audiences, shifting budget into lower-intent channels or promotions, or loosening targeting to hit volume goals, rather than from the product getting worse. Separating mix from within-channel change requires re-weighting each cohort to a fixed channel mix and checking whether each channel's own curve moved.",
    voiceLineage: {
      primaryVoice: "Peter Fader · Customer-Base Audit",
      voiceId: "peter-fader",
      traditionNote: "Reflects the audit lens that compares cohorts at equal tenure, because growth in customer counts can conceal that each successive cohort is worth less than the one before."
    },
    typicalValues: [
      "Compare cohorts at the same tenure column (M1, M3, M6, M12), never at the same calendar date",
      "Decompose the change into channel-mix and within-channel parts with a fixed reference mix",
      "Watch the share of new customers from promotions and paid social as a leading indicator"
    ],
    implementationNotes: [
      "Tag every customer with an acquisition channel and first-order discount flag at the cohort grain.",
      "Compute retention per cohort × channel, then re-weight each cohort to the reference cohort's channel mix.",
      "Report raw, mix-adjusted and within-channel trends side by side.",
      "Feed the degradation into CLV forecasts instead of applying older cohorts' curves to new ones."
    ],
    antiPatterns: [
      "Projecting CLV for new cohorts with curves fitted on older, better cohorts.",
      "Blaming the product for a decline that is entirely channel mix.",
      "Comparing cohorts on calendar-period retention, which mixes tenures.",
      "Celebrating rising customer counts while every new cohort retains worse."
    ],
    triggerPhrases: [
      "new customers are worse",
      "retention getting worse for recent cohorts",
      "quality of acquired customers",
      "did growth bring bad customers",
      "cohort comparison over time"
    ],
    companionTerms: ["cohort-retention", "simpsons-paradox"],
    relatedTerms: ["survivorship-bias", "logo-vs-net-dollar-retention", "rfm-segmentation", "metric-registry"],
    promptRule: "Compare acquisition cohorts at equal tenure and split any decline into channel-mix and within-channel parts.",
    promptAvoid: "older cohorts' curves applied to new cohorts and mix shifts read as product decline.",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "Retention by acquisition quarter at fixed tenures. Raw M1 retention falls 10 pp; re-weighted to the Q1 2025 channel mix it falls only 2 pp, and paid social on its own is flat at 30% while its share of new customers grew from 15% to 60%.",
      rowLabels: ["Q1 2025 · 15% paid social", "Q2 2025 · 20%", "Q3 2025 · 30%", "Q4 2025 · 40%", "Q1 2026 · 50%", "Q2 2026 · 60%"],
      colLabels: ["M1", "M3", "M6", "M12"],
      colorScale: "sequential",
      modes: [
        { id: "raw", label: "Raw cohort retention", cells: [[{"value": 48, "display": "48%", "detail": "Q1 2025 cohort · M1 · all channels"}, {"value": 38, "display": "38%", "detail": "Q1 2025 cohort · M3 · all channels"}, {"value": 32, "display": "32%", "detail": "Q1 2025 cohort · M6 · all channels"}, {"value": 27, "display": "27%", "detail": "Q1 2025 cohort · M12 · all channels"}], [{"value": 47, "display": "47%", "detail": "Q2 2025 cohort · M1 · all channels"}, {"value": 36, "display": "36%", "detail": "Q2 2025 cohort · M3 · all channels"}, {"value": 31, "display": "31%", "detail": "Q2 2025 cohort · M6 · all channels"}, {"value": 26, "display": "26%", "detail": "Q2 2025 cohort · M12 · all channels"}], [{"value": 44, "display": "44%", "detail": "Q3 2025 cohort · M1 · all channels"}, {"value": 34, "display": "34%", "detail": "Q3 2025 cohort · M3 · all channels"}, {"value": 29, "display": "29%", "detail": "Q3 2025 cohort · M6 · all channels"}, {"value": 24, "display": "24%", "detail": "Q3 2025 cohort · M12 · all channels"}], [{"value": 42, "display": "42%", "detail": "Q4 2025 cohort · M1 · all channels", "state": "warn"}, {"value": 32, "display": "32%", "detail": "Q4 2025 cohort · M3 · all channels"}, {"value": 27, "display": "27%", "detail": "Q4 2025 cohort · M6 · all channels"}, {"value": 0, "display": "", "detail": "Tenure not yet reached", "state": "pruned"}], [{"value": 40, "display": "40%", "detail": "Q1 2026 cohort · M1 · all channels", "state": "warn"}, {"value": 30, "display": "30%", "detail": "Q1 2026 cohort · M3 · all channels"}, {"value": 25, "display": "25%", "detail": "Q1 2026 cohort · M6 · all channels"}, {"value": 0, "display": "", "detail": "Tenure not yet reached", "state": "pruned"}], [{"value": 38, "display": "38%", "detail": "Q2 2026 cohort · M1 · all channels", "state": "warn"}, {"value": 28, "display": "28%", "detail": "Q2 2026 cohort · M3 · all channels"}, {"value": 0, "display": "", "detail": "Tenure not yet reached", "state": "pruned"}, {"value": 0, "display": "", "detail": "Tenure not yet reached", "state": "pruned"}]], summaryReadout: { label: "M1 retention, Q1 2025 → Q2 2026", value: "48% → 38% (−10 pp)" } },
        { id: "mixadj", label: "Re-weighted to Q1 2025 mix", cells: [[{"value": 48, "display": "48%", "detail": "Q1 2025 cohort · M1 · channels re-weighted to Q1 2025 mix"}, {"value": 38, "display": "38%", "detail": "Q1 2025 cohort · M3 · channels re-weighted to Q1 2025 mix"}, {"value": 32, "display": "32%", "detail": "Q1 2025 cohort · M6 · channels re-weighted to Q1 2025 mix"}, {"value": 27, "display": "27%", "detail": "Q1 2025 cohort · M12 · channels re-weighted to Q1 2025 mix"}], [{"value": 48, "display": "48%", "detail": "Q2 2025 cohort · M1 · channels re-weighted to Q1 2025 mix"}, {"value": 37, "display": "37%", "detail": "Q2 2025 cohort · M3 · channels re-weighted to Q1 2025 mix"}, {"value": 31, "display": "31%", "detail": "Q2 2025 cohort · M6 · channels re-weighted to Q1 2025 mix"}, {"value": 27, "display": "27%", "detail": "Q2 2025 cohort · M12 · channels re-weighted to Q1 2025 mix"}], [{"value": 47, "display": "47%", "detail": "Q3 2025 cohort · M1 · channels re-weighted to Q1 2025 mix"}, {"value": 37, "display": "37%", "detail": "Q3 2025 cohort · M3 · channels re-weighted to Q1 2025 mix"}, {"value": 31, "display": "31%", "detail": "Q3 2025 cohort · M6 · channels re-weighted to Q1 2025 mix"}, {"value": 26, "display": "26%", "detail": "Q3 2025 cohort · M12 · channels re-weighted to Q1 2025 mix"}], [{"value": 47, "display": "47%", "detail": "Q4 2025 cohort · M1 · channels re-weighted to Q1 2025 mix"}, {"value": 37, "display": "37%", "detail": "Q4 2025 cohort · M3 · channels re-weighted to Q1 2025 mix"}, {"value": 31, "display": "31%", "detail": "Q4 2025 cohort · M6 · channels re-weighted to Q1 2025 mix"}, {"value": 0, "display": "", "detail": "Tenure not yet reached", "state": "pruned"}], [{"value": 47, "display": "47%", "detail": "Q1 2026 cohort · M1 · channels re-weighted to Q1 2025 mix"}, {"value": 36, "display": "36%", "detail": "Q1 2026 cohort · M3 · channels re-weighted to Q1 2025 mix"}, {"value": 31, "display": "31%", "detail": "Q1 2026 cohort · M6 · channels re-weighted to Q1 2025 mix"}, {"value": 0, "display": "", "detail": "Tenure not yet reached", "state": "pruned"}], [{"value": 46, "display": "46%", "detail": "Q2 2026 cohort · M1 · channels re-weighted to Q1 2025 mix"}, {"value": 36, "display": "36%", "detail": "Q2 2026 cohort · M3 · channels re-weighted to Q1 2025 mix"}, {"value": 0, "display": "", "detail": "Tenure not yet reached", "state": "pruned"}, {"value": 0, "display": "", "detail": "Tenure not yet reached", "state": "pruned"}]], summaryReadout: { label: "M1 retention, Q1 2025 → Q2 2026", value: "48% → 46% (−2 pp): 8 of 10 pp is mix" } },
        { id: "paidsocial", label: "Paid social only", cells: [[{"value": 30, "display": "30%", "detail": "Q1 2025 paid-social customers · M1"}, {"value": 21, "display": "21%", "detail": "Q1 2025 paid-social customers · M3"}, {"value": 16, "display": "16%", "detail": "Q1 2025 paid-social customers · M6"}, {"value": 12, "display": "12%", "detail": "Q1 2025 paid-social customers · M12"}], [{"value": 30, "display": "30%", "detail": "Q2 2025 paid-social customers · M1"}, {"value": 21, "display": "21%", "detail": "Q2 2025 paid-social customers · M3"}, {"value": 16, "display": "16%", "detail": "Q2 2025 paid-social customers · M6"}, {"value": 12, "display": "12%", "detail": "Q2 2025 paid-social customers · M12"}], [{"value": 30, "display": "30%", "detail": "Q3 2025 paid-social customers · M1"}, {"value": 21, "display": "21%", "detail": "Q3 2025 paid-social customers · M3"}, {"value": 16, "display": "16%", "detail": "Q3 2025 paid-social customers · M6"}, {"value": 12, "display": "12%", "detail": "Q3 2025 paid-social customers · M12"}], [{"value": 30, "display": "30%", "detail": "Q4 2025 paid-social customers · M1"}, {"value": 21, "display": "21%", "detail": "Q4 2025 paid-social customers · M3"}, {"value": 16, "display": "16%", "detail": "Q4 2025 paid-social customers · M6"}, {"value": 0, "display": "", "detail": "Tenure not yet reached", "state": "pruned"}], [{"value": 30, "display": "30%", "detail": "Q1 2026 paid-social customers · M1"}, {"value": 21, "display": "21%", "detail": "Q1 2026 paid-social customers · M3"}, {"value": 16, "display": "16%", "detail": "Q1 2026 paid-social customers · M6"}, {"value": 0, "display": "", "detail": "Tenure not yet reached", "state": "pruned"}], [{"value": 30, "display": "30%", "detail": "Q2 2026 paid-social customers · M1"}, {"value": 21, "display": "21%", "detail": "Q2 2026 paid-social customers · M3"}, {"value": 0, "display": "", "detail": "Tenure not yet reached", "state": "pruned"}, {"value": 0, "display": "", "detail": "Tenure not yet reached", "state": "pruned"}]], summaryReadout: { label: "Paid social M1 retention", value: "Flat at 30%; share of new customers 15% → 60%" } }
      ]
    }
  },
  {
    slug: "expansion-contraction-mrr",
    term: "Expansion, Contraction & Net New MRR",
    aka: ["MRR bridge", "MRR movements", "net new MRR", "SaaS quick ratio"],
    domain: "customer-segmentation-churn-clv",
    short: "Split MRR change into new, reactivation, expansion, contraction and churned components so growth quality is visible.",
    definition: "Net new MRR is the month's change in monthly recurring revenue, decomposed into new MRR from new customers, reactivation from returning customers, expansion from existing customers paying more, contraction from downgrades and churned MRR from cancellations. Gross revenue retention uses only churn and contraction on the starting book, while net revenue retention adds expansion, so a business can show strong net retention while losing many customers. The SaaS quick ratio, (new + reactivation + expansion) ÷ (contraction + churn), summarizes how efficiently the business replaces lost revenue.",
    voiceLineage: {
      primaryVoice: "Brian Balfour / Reforge · SaaS Economics",
      voiceId: "brian-balfour-reforge",
      traditionNote: "Follows SaaS growth accounting, which treats recurring revenue as a stock moved by four flows, so each flow can be owned, forecast and diagnosed instead of reading one net change."
    },
    typicalValues: [
      "Ending MRR = starting MRR + new + reactivation + expansion − contraction − churned",
      "GRR = (start − churn − contraction) ÷ start, capped at 100%; NRR adds expansion",
      "Quick ratio above about 4 is often cited as efficient growth; near 1 means losses cancel gains",
      "Classify movements per customer per month from MRR snapshots, not from invoice totals"
    ],
    implementationNotes: [
      "Snapshot MRR per customer at month end and compare with the prior snapshot using a full outer join on `customer_id`.",
      "Label each customer's delta as new (first paid month), reactivated (back after churn), churned (no current MRR), expansion (up) or contraction (down).",
      "Normalize annual and multi-month contracts to monthly before differencing.",
      "Check that all signed movements sum exactly to the change in total MRR each month."
    ],
    antiPatterns: [
      "Netting expansion against churn inside one account list, hiding how many customers left.",
      "Counting a one-off usage spike as expansion and then forecasting it to repeat.",
      "Classifying an annual prepayment as a huge new MRR month instead of normalizing it.",
      "Treating reactivated customers as new, which inflates acquisition and hides win-back."
    ],
    triggerPhrases: [
      "mrr bridge",
      "where did revenue growth come from",
      "net new mrr",
      "expansion revenue",
      "downgrades and upgrades",
      "quick ratio"
    ],
    companionTerms: ["logo-vs-net-dollar-retention", "semi-additive-facts"],
    relatedTerms: ["cohort-retention", "periodic-snapshot-fact", "metric-registry", "simpsons-paradox"],
    promptRule: "Decompose MRR change into new, reactivation, expansion, contraction and churn from per-customer snapshots that reconcile to the total.",
    promptAvoid: "net MRR change alone and one-off expansion treated as recurring.",
    demoConfig: {
      archetype: "funnel-flow-sankey",
      caption: "One quarter's MRR movements three ways. The starting book keeps 93% gross but 102% net; net new MRR is 70k with a quick ratio of 3.0, but without one account's 40k one-off expansion it drops to 30k and 1.86.",
      modes: [
        {
          id: "grr",
          label: "Starting book (GRR / NRR)",
          steps: [
            { label: "Starting MRR", count: 500000, pctOfStart: 100 },
            { label: "After churned MRR", count: 475000, pctOfStart: 95, dropoffNote: "25,000 churned from cancelled accounts" },
            { label: "After contraction", count: 465000, pctOfStart: 93, dropoffNote: "10,000 lost to downgrades; expansion of 45,000 lifts NRR to 102%" }
          ],
          headlineMetric: { label: "GRR · NRR", value: "93.0% · 102.0%" }
        },
        {
          id: "netnew",
          label: "Net new MRR",
          steps: [
            { label: "Gross MRR added (60k new + 45k expansion)", count: 105000, pctOfStart: 100 },
            { label: "After contraction", count: 95000, pctOfStart: 90.48, dropoffNote: "10,000 contraction" },
            { label: "Net new MRR after churn", count: 70000, pctOfStart: 66.67, dropoffNote: "25,000 churned" }
          ],
          headlineMetric: { label: "Net new MRR · quick ratio", value: "+70,000 · 3.0" }
        },
        {
          id: "oneoff",
          label: "Without the one-off expansion",
          steps: [
            { label: "Gross MRR added (60k new + 5k expansion)", count: 65000, pctOfStart: 100 },
            { label: "After contraction", count: 55000, pctOfStart: 84.62, dropoffNote: "10,000 contraction" },
            { label: "Net new MRR after churn", count: 30000, pctOfStart: 46.2, dropoffNote: "25,000 churned" }
          ],
          headlineMetric: { label: "Net new MRR · quick ratio", value: "+30,000 · 1.86" }
        }
      ]
    }
  },
  {
    slug: "customer-health-score",
    term: "Composite Customer Health Score (Leading Indicators)",
    aka: ["customer health score", "account health index", "CS health score", "churn early-warning score"],
    domain: "customer-segmentation-churn-clv",
    short: "Blend leading behavioral signals into one account score whose weights are backtested against later churn.",
    definition: "A customer health score combines signals such as product usage depth, active seat share, support friction, billing problems and stakeholder engagement into one number that customer success teams can act on before renewal. Its value depends entirely on whether higher scores actually precede lower churn, so the components and weights should be chosen by backtesting against renewals that happened later, not by intuition. A score that separates churn risk only weakly is worse than no score, because it creates confident but wrong prioritization.",
    voiceLineage: {
      primaryVoice: "Brian Balfour / Reforge · Churn Prevention",
      voiceId: "brian-balfour-reforge",
      traditionNote: "Comes from customer-success practice, where retention teams needed an early-warning signal, refined by growth practitioners who insist the score be validated as a leading indicator of churn rather than a dashboard of everything measurable."
    },
    typicalValues: [
      "Validate on a time split: score accounts at T, observe churn over the next 1, 2 and 4 quarters",
      "Show churn rate by score band; the bottom band should churn several times more than the top",
      "Prefer leading behaviors (usage trend, seat activation, failed payments) over lagging ones (cancellation-page visits)",
      "Re-fit weights at least yearly and after pricing or packaging changes"
    ],
    implementationNotes: [
      "Assemble a monthly account snapshot of candidate signals, each measured strictly before the outcome window.",
      "Fit a simple model (logistic regression or a survival model) on past snapshots to learn weights, then convert to a 0–100 score.",
      "Backtest by score band on a later period and publish the churn table next to the score.",
      "Route bands to actions with owners (CSM call, onboarding fix, billing outreach) and track saves against a holdout."
    ],
    antiPatterns: [
      "Hand-picking equal weights for every available metric and never checking whether the score predicts churn.",
      "Including signals that only appear after a customer has decided to leave, which flatters the backtest.",
      "Using survey scores alone as the health signal.",
      "Measuring the score's success by how many accounts are green instead of by churn separation."
    ],
    triggerPhrases: [
      "which accounts are at risk",
      "build a health score",
      "early warning for churn",
      "customer success prioritization",
      "account risk dashboard"
    ],
    companionTerms: ["precision-recall-threshold", "data-leakage", "calibration-curve"],
    relatedTerms: ["logo-vs-net-dollar-retention", "shap-feature-attribution", "walk-forward-validation", "class-imbalance-pr-auc"],
    promptRule: "Weight health-score components by backtesting against later churn and publish churn rates by score band.",
    promptAvoid: "equal-weight scores that are never validated and post-decision signals.",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "Later churn by health-score band for 1,250 accounts. Backtested weights separate risk sharply (4% vs 45% four-quarter churn); equal weights over every metric barely do (13% vs 23%) with the same overall churn.",
      rowLabels: ["Score 80–100", "Score 60–79", "Score 40–59", "Score below 40"],
      colLabels: ["Churned within 1 quarter", "Within 2 quarters", "Within 4 quarters"],
      colorScale: "sequential",
      modes: [
        { id: "backtested", label: "Backtested weights", cells: [[{"value": 1, "display": "1%", "detail": "300 accounts scored 80–100 · 3 churned within 1 quarter (backtested weights)"}, {"value": 2, "display": "2%", "detail": "300 accounts scored 80–100 · 6 churned within 2 quarters (backtested weights)"}, {"value": 4, "display": "4%", "detail": "300 accounts scored 80–100 · 12 churned within 4 quarters (backtested weights)"}], [{"value": 3, "display": "3%", "detail": "450 accounts scored 60–79 · 14 churned within 1 quarter (backtested weights)"}, {"value": 6, "display": "6%", "detail": "450 accounts scored 60–79 · 27 churned within 2 quarters (backtested weights)"}, {"value": 10, "display": "10%", "detail": "450 accounts scored 60–79 · 45 churned within 4 quarters (backtested weights)"}], [{"value": 7, "display": "7%", "detail": "350 accounts scored 40–59 · 24 churned within 1 quarter (backtested weights)"}, {"value": 13, "display": "13%", "detail": "350 accounts scored 40–59 · 46 churned within 2 quarters (backtested weights)"}, {"value": 22, "display": "22%", "detail": "350 accounts scored 40–59 · 77 churned within 4 quarters (backtested weights)"}], [{"value": 18, "display": "18%", "detail": "150 accounts scored below 40 · 27 churned within 1 quarter (backtested weights)", "state": "warn"}, {"value": 30, "display": "30%", "detail": "150 accounts scored below 40 · 45 churned within 2 quarters (backtested weights)", "state": "warn"}, {"value": 45, "display": "45%", "detail": "150 accounts scored below 40 · 68 churned within 4 quarters (backtested weights)", "state": "warn"}]], summaryReadout: { label: "4-quarter churn, top vs bottom band", value: "4% vs 45% (11x)" } },
        { id: "equal", label: "Equal weights, all metrics", cells: [[{"value": 4, "display": "4%", "detail": "280 accounts scored 80–100 · 11 churned within 1 quarter (equal weights)"}, {"value": 7, "display": "7%", "detail": "280 accounts scored 80–100 · 20 churned within 2 quarters (equal weights)"}, {"value": 13, "display": "13%", "detail": "280 accounts scored 80–100 · 36 churned within 4 quarters (equal weights)"}], [{"value": 5, "display": "5%", "detail": "470 accounts scored 60–79 · 24 churned within 1 quarter (equal weights)"}, {"value": 9, "display": "9%", "detail": "470 accounts scored 60–79 · 42 churned within 2 quarters (equal weights)"}, {"value": 15, "display": "15%", "detail": "470 accounts scored 60–79 · 70 churned within 4 quarters (equal weights)"}], [{"value": 6, "display": "6%", "detail": "340 accounts scored 40–59 · 20 churned within 1 quarter (equal weights)"}, {"value": 11, "display": "11%", "detail": "340 accounts scored 40–59 · 37 churned within 2 quarters (equal weights)"}, {"value": 17, "display": "17%", "detail": "340 accounts scored 40–59 · 58 churned within 4 quarters (equal weights)"}], [{"value": 8, "display": "8%", "detail": "160 accounts scored below 40 · 13 churned within 1 quarter (equal weights)"}, {"value": 15, "display": "15%", "detail": "160 accounts scored below 40 · 24 churned within 2 quarters (equal weights)"}, {"value": 23, "display": "23%", "detail": "160 accounts scored below 40 · 37 churned within 4 quarters (equal weights)"}]], summaryReadout: { label: "4-quarter churn, top vs bottom band", value: "13% vs 23% (1.8x)" } }
      ]
    }
  },
  {
    slug: "churn-propensity-vs-uplift",
    term: "Churn Propensity vs. Uplift (Persuadables) Modeling",
    aka: ["uplift modeling", "persuadables", "sleeping dogs", "treatment effect targeting", "retention-uplift-model"],
    domain: "customer-segmentation-churn-clv",
    short: "Target retention offers at customers the offer changes, not at those most likely to churn regardless.",
    definition: "A churn propensity model ranks customers by how likely they are to leave, while an uplift model ranks them by how much a retention action changes that likelihood. The highest-propensity customers are often lost causes who leave anyway, and some low-risk customers are sleeping dogs whom contact actually prompts to cancel. Uplift is a conditional treatment effect, so it can only be learned from a randomized holdout of the retention action, using estimators such as the two-model (T-learner) approach, X-learners or causal forests.",
    voiceLineage: {
      primaryVoice: "Judea Pearl / Peter Fader · Retention",
      voiceId: "kohavi-pearl",
      traditionNote: "Joins causal inference, which separates predicting an outcome from predicting the effect of an action on it, with customer-centric retention practice that spends offers only where they change behavior."
    },
    typicalValues: [
      "Four segments: persuadables, sure things, lost causes, sleeping dogs",
      "Randomized holdout of 10–20% of eligible customers to train and evaluate uplift",
      "Evaluate with Qini or uplift curves, not AUC on churn",
      "Net saves = persuaded customers − sleeping dogs triggered, minus offer cost"
    ],
    implementationNotes: [
      "Randomize the retention action within the eligible population and log treatment, outcome window and offer cost.",
      "Fit an uplift model (two-model T-learner, X-learner or causal forest via `econml` or `causalml`) on pre-treatment features.",
      "Rank by predicted uplift × customer value and choose the cut-off where incremental value covers offer cost.",
      "Keep a permanent holdout to re-measure incrementality as offers and customers change."
    ],
    antiPatterns: [
      "Sending discounts to the top churn-propensity decile and calling the saves incremental.",
      "Training uplift on observational data where only some customers were contacted by CSM choice.",
      "Evaluating an uplift model with churn AUC.",
      "Ignoring sleeping dogs, so outreach to calm customers increases churn."
    ],
    triggerPhrases: [
      "who should get the retention offer",
      "churn model for targeting",
      "save offers not working",
      "which customers can we save",
      "retention campaign targeting"
    ],
    companionTerms: ["counterfactual-potential-outcomes", "precision-recall-threshold"],
    relatedTerms: ["confounding-backdoor-criterion", "do-calculus-intervention", "propensity-score-matching", "statistical-power-mde"],
    promptRule: "Target retention actions by uplift estimated from a randomized holdout, not by churn propensity alone.",
    promptAvoid: "top-propensity targeting presented as incremental saves.",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "Where 1,000 contacted customers land among the four response types. Targeting the top churn-propensity decile reaches mostly lost causes (net 100 saves); targeting by uplift reaches persuadables (net 420).",
      rowLabels: ["Would churn if not contacted", "Would stay if not contacted"],
      colLabels: ["Stays if contacted", "Churns if contacted"],
      colorScale: "diverging",
      modes: [
        { id: "propensity", label: "Top propensity decile", cells: [[{"value": 20, "display": "20%", "detail": "Persuadables: churn unless contacted, the only group an offer saves · 200 of 1,000 contacted", "state": "active"}, {"value": 55, "display": "55%", "detail": "Lost causes: churn either way, the offer is wasted · 550 of 1,000 contacted"}], [{"value": 15, "display": "15%", "detail": "Sure things: stay either way, the offer is wasted · 150 of 1,000 contacted"}, {"value": 10, "display": "10%", "detail": "Sleeping dogs: contact prompts them to cancel · 100 of 1,000 contacted", "state": "warn"}]], summaryReadout: { label: "Net saves per 1,000 contacted", value: "100 (200 persuaded − 100 sleeping dogs)" } },
        { id: "uplift", label: "Top uplift decile", cells: [[{"value": 45, "display": "45%", "detail": "Persuadables: churn unless contacted, the only group an offer saves · 450 of 1,000 contacted", "state": "active"}, {"value": 20, "display": "20%", "detail": "Lost causes: churn either way, the offer is wasted · 200 of 1,000 contacted"}], [{"value": 32, "display": "32%", "detail": "Sure things: stay either way, the offer is wasted · 320 of 1,000 contacted"}, {"value": 3, "display": "3%", "detail": "Sleeping dogs: contact prompts them to cancel · 30 of 1,000 contacted", "state": "warn"}]], summaryReadout: { label: "Net saves per 1,000 contacted", value: "420 (450 persuaded − 30 sleeping dogs)" } }
      ]
    }
  },
  {
    slug: "clustering-kmeans-behavioral",
    term: "Behavioral Clustering (k-Means / GMM) & Feature Scaling",
    aka: ["k-means segmentation", "Gaussian mixture segmentation", "behavioral clusters", "feature standardization for clustering"],
    domain: "customer-segmentation-churn-clv",
    short: "Cluster customers on behavior only after transforming and scaling features so no single unit dominates distance.",
    definition: "Behavioral clustering groups customers by similarity in features such as order frequency, spend, category mix and recency, using k-means (hard assignments that minimize within-cluster squared distance) or Gaussian mixture models (soft, elliptical clusters). Because both rely on distances or covariances, a feature measured in large units or with a heavy right tail dominates the result, producing clusters that are just spend bands plus a few singleton whales. Log-transforming skewed features, standardizing them and choosing k with stability checks are prerequisites, not refinements.",
    voiceLineage: {
      primaryVoice: "Andrew Ng / Peter Fader · Segmentation",
      voiceId: "andrew-ng",
      traditionNote: "Pairs the machine-learning teaching that distance-based methods need normalized features with customer-base analysis that segments on observed behavior, so clusters describe how customers act rather than the units their data happens to use."
    },
    typicalValues: [
      "log1p-transform spend and counts, then z-score (mean 0, sd 1) every feature",
      "Choose k with silhouette or BIC (for GMM) plus bootstrap stability, typically comparing k = 3 to 8",
      "Adjusted Rand index between reruns or resamples above about 0.8 suggests stable clusters"
    ],
    implementationNotes: [
      "Build one row per customer of behavioral features over a fixed window, excluding identifiers and outcomes.",
      "Apply `np.log1p` to skewed features, then `StandardScaler`; cap extreme values at a high percentile if needed.",
      "Fit `KMeans(n_clusters=k, n_init=20)` or `GaussianMixture(n_components=k)` across k values and compare silhouette or BIC.",
      "Check stability by refitting on bootstrap samples and profile each cluster with medians before naming it."
    ],
    antiPatterns: [
      "Clustering on raw currency spend next to counts, so spend alone defines the segments.",
      "Naming clusters from centroids distorted by a handful of whales.",
      "Including churn or CLV outcomes as clustering features and then claiming clusters predict them.",
      "Picking k because it matches the number of marketing personas."
    ],
    triggerPhrases: [
      "segment our customers",
      "customer personas from data",
      "cluster customers by behavior",
      "k-means on customer data",
      "find customer groups"
    ],
    companionTerms: ["rfm-segmentation", "box-cox-variance-stabilization"],
    relatedTerms: ["mean-vs-median-skewed", "bias-variance-tradeoff", "hyperparameter-tuning-overfit", "embedding-representation-learning"],
    promptRule: "Log-transform and standardize behavioral features before k-means or GMM, and choose k with stability checks.",
    promptAvoid: "raw-unit features and personas forced onto clusters.",
    demoConfig: {
      archetype: "distribution-drift-lab",
      caption: "Spend as the clustering algorithm sees it, against a log-transformed, standardized reference. The defaults mimic raw currency values: inflated variance and a long right tail push KS past 0.10. Set spread to 1 and skew to 0 to standardize.",
      metricLabel: "Annual spend feature (z-score bins)",
      baselineBins: [50, 83, 152, 220, 248, 220, 152, 83, 50],
      binLabels: ["below −1.75", "−1.75 to −1.25", "−1.25 to −0.75", "−0.75 to −0.25", "−0.25 to 0.25", "0.25 to 0.75", "0.75 to 1.25", "1.25 to 1.75", "above 1.75"],
      sliders: [
        { id: "spread", label: "Feature variance vs other features (1 = standardized)", min: 1, max: 3, step: 0.1, defaultValue: 2 },
        { id: "skew", label: "Right skew of raw values (0 = log-transformed)", min: 0, max: 8, step: 0.5, defaultValue: 4 }
      ],
      toggles: [{ id: "showReference", label: "Show standardized reference", defaultChecked: true }],
      statLabel: "KS",
      alertThreshold: 0.1
    }
  },
  {
    slug: "segment-stability-migration",
    term: "Customer Segment Migration Matrix (Markov Transitions)",
    aka: ["segment migration", "transition matrix", "Markov chain segments", "segment flow matrix"],
    domain: "customer-segmentation-churn-clv",
    short: "Track the share of each segment that moves to every other segment between periods, and project it forward.",
    definition: "A segment migration matrix records, for customers in each segment at one period, the share found in each segment at the next, so every row sums to 100%. Treated as a Markov chain, multiplying the matrix by itself projects movements further ahead and its stationary distribution shows where the base drifts if nothing changes. It turns static segment counts into flows, exposing whether champions are being replenished from loyal customers or slowly draining into lapsed.",
    voiceLineage: {
      primaryVoice: "Peter Fader · Customer-Base Audit",
      voiceId: "peter-fader",
      traditionNote: "Extends the audit's period-to-period lens with Markov-chain customer models from marketing science, which treat segment membership as a state that customers move through over time."
    },
    typicalValues: [
      "Rows = segment at T, columns = segment at T+1, each row sums to 100%",
      "Two-period projection = P × P under the Markov (memoryless) assumption",
      "Freeze segment rules for the whole comparison; changing thresholds creates fake migration",
      "Include new and lapsed states so the chain is closed"
    ],
    implementationNotes: [
      "Assign segments with the same rules at each period end and join T to T+1 on `customer_id`.",
      "Compute `COUNT(*) / SUM(COUNT(*)) OVER (PARTITION BY segment_t)` for each (segment_t, segment_t1) pair.",
      "Multiply matrices to project and compare the projection with the actual T+2 matrix to test the Markov assumption.",
      "Report flows in customer counts as well as shares so small segments are not over-read."
    ],
    antiPatterns: [
      "Comparing segment sizes over time without the flows that explain them.",
      "Re-running a clustering each period, so segment labels do not mean the same thing across periods.",
      "Projecting many periods ahead without checking the memoryless assumption against actual data.",
      "Dropping customers who become inactive, which makes rows sum to less than 100%."
    ],
    triggerPhrases: [
      "how do customers move between segments",
      "are champions churning",
      "segment changes quarter over quarter",
      "customer journey between tiers",
      "segment flow"
    ],
    companionTerms: ["rfm-segmentation", "cohort-retention"],
    relatedTerms: ["survivorship-bias", "regression-to-the-mean", "scd-type-2", "periodic-snapshot-fact"],
    promptRule: "Report segment movements as a row-normalized transition matrix with fixed segment rules and check projections against actuals.",
    promptAvoid: "segment counts without flows and re-clustered labels across periods.",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "Quarter-to-quarter segment transitions (rows sum to 100%). Switch to two quarters: only 42.6% of champions are still champions, and if flows stay constant the base drifts to 53.8% lapsed.",
      rowLabels: ["From Champions", "From Loyal", "From At risk", "From Lapsed"],
      colLabels: ["To Champions", "To Loyal", "To At risk", "To Lapsed"],
      colorScale: "sequential",
      modes: [
        { id: "one", label: "Next quarter (P)", cells: [[{"value": 62, "display": "62%", "detail": "62% of this quarter's Champions are Champions next quarter", "state": "active"}, {"value": 25, "display": "25%", "detail": "25% of this quarter's Champions are Loyal next quarter"}, {"value": 10, "display": "10%", "detail": "10% of this quarter's Champions are At risk next quarter"}, {"value": 3, "display": "3%", "detail": "3% of this quarter's Champions are Lapsed next quarter"}], [{"value": 15, "display": "15%", "detail": "15% of this quarter's Loyal are Champions next quarter"}, {"value": 55, "display": "55%", "detail": "55% of this quarter's Loyal are Loyal next quarter", "state": "active"}, {"value": 22, "display": "22%", "detail": "22% of this quarter's Loyal are At risk next quarter"}, {"value": 8, "display": "8%", "detail": "8% of this quarter's Loyal are Lapsed next quarter"}], [{"value": 4, "display": "4%", "detail": "4% of this quarter's At risk are Champions next quarter"}, {"value": 18, "display": "18%", "detail": "18% of this quarter's At risk are Loyal next quarter"}, {"value": 43, "display": "43%", "detail": "43% of this quarter's At risk are At risk next quarter", "state": "active"}, {"value": 35, "display": "35%", "detail": "35% of this quarter's At risk are Lapsed next quarter"}], [{"value": 1, "display": "1%", "detail": "1% of this quarter's Lapsed are Champions next quarter"}, {"value": 4, "display": "4%", "detail": "4% of this quarter's Lapsed are Loyal next quarter"}, {"value": 10, "display": "10%", "detail": "10% of this quarter's Lapsed are At risk next quarter"}, {"value": 85, "display": "85%", "detail": "85% of this quarter's Lapsed are Lapsed next quarter", "state": "active"}]], summaryReadout: { label: "Champions retained next quarter", value: "62%" } },
        { id: "two", label: "Two quarters ahead (P × P)", cells: [[{"value": 42.6, "display": "42.6%", "detail": "42.6% of today's Champions are Champions two quarters out (P × P)", "state": "active"}, {"value": 31.2, "display": "31.2%", "detail": "31.2% of today's Champions are Loyal two quarters out (P × P)"}, {"value": 16.3, "display": "16.3%", "detail": "16.3% of today's Champions are At risk two quarters out (P × P)"}, {"value": 9.9, "display": "9.9%", "detail": "9.9% of today's Champions are Lapsed two quarters out (P × P)"}], [{"value": 18.5, "display": "18.5%", "detail": "18.5% of today's Loyal are Champions two quarters out (P × P)"}, {"value": 38.3, "display": "38.3%", "detail": "38.3% of today's Loyal are Loyal two quarters out (P × P)", "state": "active"}, {"value": 23.9, "display": "23.9%", "detail": "23.9% of today's Loyal are At risk two quarters out (P × P)"}, {"value": 19.3, "display": "19.3%", "detail": "19.3% of today's Loyal are Lapsed two quarters out (P × P)"}], [{"value": 7.3, "display": "7.3%", "detail": "7.3% of today's At risk are Champions two quarters out (P × P)"}, {"value": 20.0, "display": "20.0%", "detail": "20.0% of today's At risk are Loyal two quarters out (P × P)"}, {"value": 26.3, "display": "26.3%", "detail": "26.3% of today's At risk are At risk two quarters out (P × P)", "state": "active"}, {"value": 46.4, "display": "46.4%", "detail": "46.4% of today's At risk are Lapsed two quarters out (P × P)"}], [{"value": 2.5, "display": "2.5%", "detail": "2.5% of today's Lapsed are Champions two quarters out (P × P)"}, {"value": 7.6, "display": "7.6%", "detail": "7.6% of today's Lapsed are Loyal two quarters out (P × P)"}, {"value": 13.8, "display": "13.8%", "detail": "13.8% of today's Lapsed are At risk two quarters out (P × P)"}, {"value": 76.1, "display": "76.1%", "detail": "76.1% of today's Lapsed are Lapsed two quarters out (P × P)", "state": "active"}]], summaryReadout: { label: "Champions still champions · long-run lapsed share", value: "42.6% · 53.8%" } }
      ]
    }
  },
  {
    slug: "early-life-vs-steady-state-churn",
    term: "Early-Life (Onboarding) vs. Steady-State Churn",
    aka: ["early-life churn", "onboarding churn", "first-90-day churn", "infant mortality churn"],
    domain: "customer-segmentation-churn-clv",
    short: "Churn is concentrated in the first weeks; separate that onboarding drop from the slow steady-state rate after it.",
    definition: "Most subscription and app cohorts lose a large share of customers in the first weeks or months, when users who never reached value leave, and then settle into a much lower steady-state churn among customers who found a use. Treating the two as one average rate misattributes onboarding failures to the core product and makes forecasts too pessimistic for mature customers and too optimistic for new ones. Early-life churn responds to activation and onboarding fixes, while steady-state churn responds to ongoing value, pricing and competition.",
    voiceLineage: {
      primaryVoice: "Brian Balfour / Reforge · Retention",
      voiceId: "brian-balfour-reforge",
      traditionNote: "Comes from growth practice that reads retention curves in phases, treating the initial drop as an activation problem and the flattened tail as a product-value problem, each with its own team and metrics."
    },
    typicalValues: [
      "Report churn by tenure band (0–30, 31–90, 91–365, 365+ days), not one monthly average",
      "Steady-state rate = churn hazard after the curve flattens, typically measured from about month 3 or 4 onward",
      "Tie early-life churn to an activation milestone (first value event) reached or not"
    ],
    implementationNotes: [
      "Compute the monthly churn hazard by tenure month from cohort data: churned in month k ÷ active at the start of month k.",
      "Mark the tenure where the hazard stabilizes and report early-life and steady-state churn separately.",
      "Split early churners by whether they reached the activation milestone, then aim onboarding work at the non-activated group.",
      "Forecast revenue with tenure-specific hazards applied to the current tenure mix."
    ],
    antiPatterns: [
      "Quoting one average monthly churn rate for a base that mixes week-old and year-old customers.",
      "Celebrating a churn drop that came only from slower acquisition, which shifts the tenure mix toward mature customers.",
      "Fixing steady-state product issues to address what is really onboarding failure.",
      "Projecting a new cohort with the steady-state rate of mature customers."
    ],
    triggerPhrases: [
      "people churn right after signing up",
      "onboarding drop off",
      "first month churn",
      "churn is high for new customers",
      "why do new users leave"
    ],
    companionTerms: ["cohort-retention", "survivorship-bias"],
    relatedTerms: ["logo-vs-net-dollar-retention", "simpsons-paradox", "funnel-conversion-window", "rfm-segmentation"],
    promptRule: "Report churn by tenure band and separate early-life (onboarding) churn from the steady-state hazard.",
    promptAvoid: "single average churn rates across mixed tenures.",
    demoConfig: {
      archetype: "curve-slider-sim",
      caption: "Cohort survival with a fast early drop and a steady-state floor. Compare the presets: fixing onboarding keeps far more customers through month 3, while the long-term floor is a separate lever that onboarding work does not move.",
      xLabel: "Months since signup",
      yLabel: "% of cohort still active",
      xRange: [0, 24],
      yRange: [0, 100],
      formulaId: "power-law-retention",
      sliders: [
        { id: "decay", label: "Early-life drop (onboarding loss)", min: 0.2, max: 1.5, step: 0.05, defaultValue: 0.8 },
        { id: "floor", label: "Steady-state retained base", min: 0, max: 60, step: 1, defaultValue: 30, unit: "%" }
      ],
      presets: [
        { label: "Leaky onboarding", values: { decay: 0.8, floor: 30 } },
        { label: "Onboarding fixed", values: { decay: 0.4, floor: 30 } },
        { label: "Weak core value", values: { decay: 0.8, floor: 10 } }
      ],
      readouts: [
        { id: "m1", label: "Month 1", unit: "%" },
        { id: "m3", label: "Month 3", unit: "%" },
        { id: "m12", label: "Month 12", unit: "%" }
      ]
    }
  },
  {
    slug: "annual-vs-monthly-plan-lockin",
    term: "Billing-Interval Mix Shift & Cohort Retention",
    aka: ["billing interval mix", "annual plan lock-in", "prepaid plan retention illusion", "monthly vs annual cohorts"],
    domain: "customer-segmentation-churn-clv",
    short: "More annual plans lift in-year retention mechanically; judge cohorts by plan type and at the first renewal.",
    definition: "Annual plans cannot churn until renewal, so a cohort with more annual subscribers shows higher retention for the first eleven months even if nobody's behavior changed. Blended cohort curves therefore improve whenever pricing, discounts or sales incentives shift the mix toward annual billing, and the real test arrives as a renewal cliff at month 12. Retention must be reported per billing interval, with annual cohorts judged on renewal rate and monthly cohorts on their monthly curve.",
    voiceLineage: {
      primaryVoice: "Brian Balfour / Reforge · Subscription Economics",
      voiceId: "brian-balfour-reforge",
      traditionNote: "Reflects subscription-growth practice that treats billing interval as a structural driver of observed retention, separating the commitment a contract enforces from the value a customer actually perceives."
    },
    typicalValues: [
      "Report retention separately for monthly and annual plans; never blend before month 12",
      "Annual-plan health = first-renewal rate, plus usage trend in the months before renewal",
      "Track the annual share of each acquisition cohort alongside its retention curve"
    ],
    implementationNotes: [
      "Add `billing_interval` at acquisition to the cohort table and pivot retention by it.",
      "For annual plans, measure renewal at month 12 (and the usage leading up to it) instead of monthly survival.",
      "Decompose any blended retention change into a mix effect (annual share) and within-plan changes.",
      "Use usage-based leading indicators for annual customers, since billing cannot reveal disengagement until renewal."
    ],
    antiPatterns: [
      "Crediting a retention improvement to the product when an annual-plan discount changed the billing mix.",
      "Reading 100% in-year retention of annual plans as engagement.",
      "Comparing a heavily annual cohort with a mostly monthly one on month-6 retention.",
      "Ignoring the month-12 renewal cliff in revenue forecasts."
    ],
    triggerPhrases: [
      "retention improved after annual discount",
      "annual vs monthly plan churn",
      "should we push annual plans",
      "retention looks too good",
      "renewal cliff"
    ],
    companionTerms: ["cohort-retention", "simpsons-paradox", "logo-vs-net-dollar-retention"],
    relatedTerms: ["survivorship-bias", "metric-registry", "semi-additive-facts"],
    promptRule: "Report retention per billing interval, judge annual plans at first renewal and separate mix effects from behavior.",
    promptAvoid: "blended in-year retention across annual and monthly plans.",
    demoConfig: {
      archetype: "curve-slider-sim",
      caption: "In-year retention of a cohort that mixes annual plans (locked until month 12) with monthly plans that decay. Raising the annual share from 20% to 60% lifts month-6 retention from 44.9% to 72.4% with no change in monthly-plan behavior.",
      xLabel: "Months since signup (before first annual renewal)",
      yLabel: "% of cohort still subscribed",
      xRange: [0, 11],
      yRange: [0, 100],
      formulaId: "power-law-retention",
      sliders: [
        { id: "floor", label: "Annual-plan share of the cohort", min: 0, max: 80, step: 5, defaultValue: 20, unit: "%" },
        { id: "decay", label: "Monthly-plan decay", min: 0.2, max: 1.2, step: 0.05, defaultValue: 0.6 }
      ],
      presets: [
        { label: "20% annual (before discount)", values: { floor: 20, decay: 0.6 } },
        { label: "60% annual (after discount)", values: { floor: 60, decay: 0.6 } }
      ],
      readouts: [
        { id: "m3", label: "Month 3", unit: "%" },
        { id: "m6", label: "Month 6", unit: "%" },
        { id: "atEnd", label: "Month 11, before renewals", unit: "%" }
      ]
    }
  },
  {
    slug: "reactivation-lapsed-definition",
    term: "Empirical Lapsed-Customer Threshold (No Arbitrary 90 Days)",
    aka: ["lapsed customer definition", "inactivity threshold", "data-driven lapse window", "dormancy cut-off"],
    domain: "customer-segmentation-churn-clv",
    short: "Set the lapsed cut-off from the observed gap distribution of your own repeat buyers, not a round number of days.",
    definition: "A lapsed or dormant threshold should come from the distribution of gaps between consecutive purchases for the product or segment, typically a high percentile such as the 90th or 95th, so that only unusually long silences count as lapsed. A fixed 90 days fits a weekly grocery habit and a yearly furniture purchase equally badly, mislabeling normal buyers as lapsed in slow categories and missing real defection in fast ones. Where latent-attrition models are available, P(alive) per customer replaces any single threshold.",
    voiceLineage: {
      primaryVoice: "Peter Fader · Customer-Base Audit",
      voiceId: "peter-fader",
      traditionNote: "Follows customer-base analysis in deriving inactivity rules from observed purchase rhythms, treating silence as meaningful only relative to how often a given kind of customer normally buys."
    },
    typicalValues: [
      "Threshold = p90 or p95 of observed inter-purchase gaps for the category or segment",
      "Recompute per category, channel or frequency tier where purchase cycles differ",
      "Validate: share of lapsed-flagged customers who buy again within the next window should be low"
    ],
    implementationNotes: [
      "Compute all consecutive gaps per customer with `LAG(order_date)`, using customers with at least two orders and a full observation window.",
      "Take `PERCENTILE_CONT(0.9) WITHIN GROUP (ORDER BY gap_days)` per category or segment as the lapse threshold.",
      "Backtest: flag customers lapsed at a past date and measure how many purchased again later (false lapses).",
      "Store thresholds in a versioned config so CRM and reporting use the same definition."
    ],
    antiPatterns: [
      "Using 90 days because it is a round quarter, regardless of the purchase cycle.",
      "Deriving gaps from a short window, which drops long gaps and makes the threshold too tight.",
      "Applying one threshold across categories with very different cycles.",
      "Counting win-back campaign responses from customers who were never really lapsed as reactivations."
    ],
    triggerPhrases: [
      "when is a customer lapsed",
      "how many days until a customer is inactive",
      "define dormant customers",
      "win back campaign audience",
      "90 day inactive rule"
    ],
    companionTerms: ["rfm-segmentation", "survivorship-bias"],
    relatedTerms: ["cohort-retention", "mean-vs-median-skewed", "selection-bias-truncation", "metric-registry"],
    promptRule: "Derive the lapsed threshold from a high percentile of observed inter-purchase gaps per category instead of a fixed number of days.",
    promptAvoid: "round-number inactivity rules applied to every category.",
    demoConfig: {
      archetype: "distribution-drift-lab",
      caption: "Gaps between repeat orders in one category: 24% of normal gaps already exceed 90 days, and the 90th percentile sits in the 120–180 day bin. Shift the purchase cycle and the mean gap moves past 20%, so the threshold must be re-derived.",
      metricLabel: "Days between consecutive orders",
      baselineBins: [3200, 2600, 1500, 900, 700, 400, 200, 100],
      binLabels: ["0–30", "30–60", "60–90", "90–120", "120–180", "180–270", "270–365", "365+"],
      sliders: [
        { id: "meanShift", label: "Slower or faster purchase cycle (bins)", min: -1, max: 3, step: 0.25, defaultValue: 0 },
        { id: "spread", label: "Spread of gaps across customers", min: 0.5, max: 2, step: 0.1, defaultValue: 1 }
      ],
      toggles: [{ id: "showReference", label: "Show the category the threshold was set on", defaultChecked: true }],
      statLabel: "Mean Shift %",
      alertThreshold: 20
    }
  },
  {
    slug: "multi-product-cross-sell-lift",
    term: "Cross-Sell Depth & Multi-Product Retention Lift",
    aka: ["multi-product retention", "product holding depth", "cross-sell retention lift", "breadth of relationship"],
    domain: "customer-segmentation-churn-clv",
    short: "Customers with more products retain better, but much of that gap is engagement selection, not cross-sell effect.",
    definition: "Customers who hold several products or buy across several categories almost always retain and spend more than single-product customers. Much of that gap exists because already-engaged customers are the ones who adopt more products, so the raw comparison overstates what pushing a second product would achieve. The causal lift of cross-selling has to be estimated by adjusting for prior engagement or, better, by randomizing the cross-sell offer.",
    voiceLineage: {
      primaryVoice: "Peter Fader · Customer Centricity",
      voiceId: "peter-fader",
      traditionNote: "Comes from customer-centric strategy that values deepening relationships with the right customers, tempered by the causal caution that observed correlations between relationship breadth and loyalty are partly self-selection."
    },
    typicalValues: [
      "Compare retention by product count only within strata of prior engagement or tenure",
      "Estimate cross-sell effect with a randomized offer and a holdout of eligible single-product customers",
      "Define product depth at a fixed date and measure retention after it, never over the same window"
    ],
    implementationNotes: [
      "Measure product holdings and engagement (usage, tenure, prior spend) at a snapshot date, and retention in the following window.",
      "Report the raw retention gap and the gap after stratifying or matching on prior engagement.",
      "Randomize cross-sell outreach among eligible single-product customers to estimate the causal lift.",
      "Value the cross-sell by incremental retention × margin, net of cannibalization of existing products."
    ],
    antiPatterns: [
      "Projecting the full multi-product retention gap onto every customer a campaign converts.",
      "Measuring product count over the same window as retention, so survivors mechanically hold more products.",
      "Ignoring cannibalization when the second product replaces spend on the first.",
      "Targeting cross-sell at disengaged customers based on a correlation learned from engaged ones."
    ],
    triggerPhrases: [
      "customers with more products churn less",
      "value of cross selling",
      "multi product customers retention",
      "should we push a second product",
      "bundle adoption retention"
    ],
    companionTerms: ["confounding-backdoor-criterion", "survivorship-bias"],
    relatedTerms: ["do-calculus-intervention", "propensity-score-matching", "simpsons-paradox", "rfm-segmentation"],
    promptRule: "Estimate the retention lift of cross-selling after adjusting for prior engagement or with a randomized offer.",
    promptAvoid: "raw multi-product retention gaps presented as cross-sell impact.",
    demoConfig: {
      archetype: "ab-stat-calculator",
      caption: "Multi-product holders retain 8.6 pp better, but 56% of them are highly engaged customers vs 12% of single-product holders. Adjusting for engagement leaves the causal cross-sell lift at 2.0 pp. Toggle adjustment.",
      calculatorId: "do-intervention",
      sliders: [
        { id: "heavyShare", label: "Highly engaged share of customers", min: 5, max: 60, step: 5, defaultValue: 30, unit: "%" },
        { id: "exposureGap", label: "Gap in multi-product rate, engaged vs not", min: 0, max: 80, step: 5, defaultValue: 50, unit: "pp" },
        { id: "effect", label: "Causal retention lift of a second product", min: 0, max: 8, step: 0.5, defaultValue: 2, unit: "pp" },
        { id: "heavyLift", label: "Retention advantage of engaged customers", min: 0, max: 30, step: 1, defaultValue: 15, unit: "pp" }
      ],
      toggles: [{ id: "adjust", label: "Adjust for prior engagement", defaultChecked: false }],
      verdictLabels: { pass: "Causal cross-sell lift isolated", fail: "Engagement selection inflates the lift" }
    }
  },
  {
    slug: "net-promoter-score-nps-limits",
    term: "Survey CSAT / NPS vs. Behavioral Retention Signals",
    aka: ["NPS limitations", "CSAT vs behavior", "stated vs revealed loyalty", "survey-based churn signal"],
    domain: "customer-segmentation-churn-clv",
    short: "Survey scores are sparse, biased by who answers and confounded by usage; behavior predicts retention better.",
    definition: "NPS and CSAT capture stated attitudes from the minority of customers who answer, so they are sparse at the account level, skewed toward engaged or upset respondents and noisy because NPS discards the middle of an 11-point scale. Promoters do retain better, but largely because heavy, long-tenured users are both happier and stickier, so raising the score would change retention far less than the raw gap suggests. Behavioral signals such as usage trends, purchase recency and payment events cover every customer and usually predict churn better, with surveys most useful for explaining why.",
    voiceLineage: {
      primaryVoice: "Peter Fader · Customer Insights",
      voiceId: "peter-fader",
      traditionNote: "Reflects the customer-analytics preference for revealed behavior over stated intentions, treating survey scores as diagnostic context rather than as the primary measure or driver of customer value."
    },
    typicalValues: [
      "NPS = % promoters (9–10) − % detractors (0–6), ranging from −100 to +100",
      "Report survey response rate and respondent mix next to any score",
      "Compare promoter and detractor retention only within usage or tenure strata",
      "Detecting a few points of NPS change needs large samples because the score's variance is high"
    ],
    implementationNotes: [
      "Join survey responses to behavioral history and model churn with behavior alone, then with the survey added, on a time split.",
      "Compare respondents with non-respondents on usage and tenure to size response bias.",
      "Use verbatims and reason codes to explain churn drivers found in behavior, not to rank accounts.",
      "Track the survey as a lagging diagnostic and behavioral health as the leading signal."
    ],
    antiPatterns: [
      "Setting retention targets on NPS and assuming churn will follow.",
      "Treating non-respondents as neutral or as satisfied.",
      "Reading the promoter vs detractor retention gap as the effect of improving satisfaction.",
      "Comparing NPS across segments with very different response rates."
    ],
    triggerPhrases: [
      "nps predicts churn",
      "use survey scores for retention",
      "customers say they are happy but leave",
      "csat and churn",
      "is nps a good kpi"
    ],
    companionTerms: ["confounding-backdoor-criterion", "survivorship-bias"],
    relatedTerms: ["selection-bias-truncation", "mediator-vs-confounder", "metric-registry", "statistical-power-mde"],
    promptRule: "Treat NPS and CSAT as diagnostic context, adjust promoter gaps for usage and lead churn prediction with behavioral signals.",
    promptAvoid: "survey scores used as the primary churn predictor or as a causal lever.",
    demoConfig: {
      archetype: "ab-stat-calculator",
      caption: "Promoters retain 7.0 pp better than detractors, but usage drives both the score and retention: 6.0 pp of the gap is confounding. Toggle adjustment to see the 1.0 pp left for satisfaction itself.",
      calculatorId: "confounder-adjustment",
      sliders: [
        { id: "trueEffect", label: "Retention effect of satisfaction itself", min: 0, max: 5, step: 0.5, defaultValue: 1, unit: "pp" },
        { id: "confounding", label: "Retention gain per unit of usage gap", min: 0, max: 1, step: 0.1, defaultValue: 0.5, unit: "pp" },
        { id: "confounderGap", label: "Usage gap, promoters vs detractors", min: 0, max: 20, step: 1, defaultValue: 12 }
      ],
      toggles: [{ id: "adjust", label: "Stratify on usage and tenure", defaultChecked: false }],
      verdictLabels: { pass: "Survey effect isolated from usage", fail: "Usage confounds the promoter gap" }
    }
  },
  {
    slug: "voice-of-customer-topic-coding",
    term: "Voice-of-Customer (VoC) Cancellation Reason Taxonomy",
    aka: ["cancellation reason coding", "churn reason taxonomy", "VoC tagging", "exit survey coding"],
    domain: "customer-segmentation-churn-clv",
    short: "Code free-text cancellation reasons into a fixed, versioned taxonomy and check the coder against human labels.",
    definition: "A cancellation reason taxonomy is a fixed, versioned set of mutually exclusive reason codes (price, low usage, missing feature, competitor, support, involuntary payment failure and so on) applied to exit surveys, tickets and call notes. When an LLM or classifier does the coding at scale, its labels must be graded criterion by criterion against a human-coded sample, because keyword shortcuts such as reading too expensive as a price problem when the comment describes low usage quietly distort the churn-driver mix. Payment failures and blank comments should be routed to their own buckets rather than forced into a reason.",
    voiceLineage: {
      primaryVoice: "Hamel Husain / Reforge · Customer Insights",
      voiceId: "huyen-husain-yan-liu",
      traditionNote: "Combines qualitative coding practice from customer research, which builds stable codebooks before counting themes, with LLM evaluation practice that validates automated labelers against human judgments before trusting their aggregates."
    },
    typicalValues: [
      "8–15 top-level reason codes, each with a definition and two example comments",
      "Primary plus optional secondary code; blank and payment-failure cases get their own buckets",
      "Human double-coding on 100–200 comments; agreement measured with Cohen's κ (about 0.7 or higher)",
      "Re-validate the coder whenever the taxonomy version or prompt changes"
    ],
    implementationNotes: [
      "Draft the codebook from a sample of a few hundred real comments, then freeze it as a versioned config.",
      "Have two humans code a stratified sample and resolve disagreements to create the reference labels.",
      "Run the LLM coder with the codebook in the prompt and structured output (`primary_code`, `secondary_code`, `evidence_span`).",
      "Grade coder vs human per criterion, inspect disagreements by code and fix the codebook or prompt before reporting shares."
    ],
    antiPatterns: [
      "Letting an LLM invent free-form themes each run, so reason shares are not comparable across months.",
      "Mapping keywords such as expensive straight to price without reading the rest of the comment.",
      "Assigning a voluntary reason to involuntary payment-failure churn.",
      "Reporting reason shares without the response rate and without human validation of the coder."
    ],
    triggerPhrases: [
      "why are customers cancelling",
      "analyze cancellation survey comments",
      "churn reasons from feedback",
      "tag exit survey responses",
      "classify customer feedback with ai"
    ],
    companionTerms: ["llm-as-a-judge", "judge-alignment-cohens-kappa", "error-analysis-failure-taxonomy"],
    relatedTerms: ["structured-outputs-constrained", "golden-dataset-eval-curation", "logo-vs-net-dollar-retention", "survivorship-bias"],
    promptRule: "Code cancellation reasons into a frozen, versioned taxonomy and validate the automated coder against human-coded samples per criterion.",
    promptAvoid: "free-form AI themes and keyword-to-reason shortcuts.",
    demoConfig: {
      archetype: "eval-rubric-grader",
      caption: "LLM-coded cancellation comments graded criterion by criterion against a human coder. Disagreements cluster where a keyword misleads (expensive is not always price) and on blank or payment-failure cases that should never get a reason.",
      cases: [
        {
          id: "price-vs-usage",
          prompt: "Code the primary and secondary cancellation reason: Honestly too expensive for how little my team ended up using it.",
          outputExcerpt: "primary_code: PRICE · secondary_code: none · evidence_span: too expensive",
          rubricChecks: [
            { criterion: "Primary code matches the human reference label", humanPass: false, judgePass: true, failureMode: "Keyword expensive mapped straight to PRICE; the comment describes low usage" },
            { criterion: "Secondary reason captured", humanPass: false, judgePass: false, failureMode: "Second reason in the comment dropped" },
            { criterion: "Code exists in taxonomy v3", humanPass: true, judgePass: true },
            { criterion: "Evidence span supports the code", humanPass: false, judgePass: true, failureMode: "Span quoted without the qualifying clause" }
          ]
        },
        {
          id: "payment-failure",
          prompt: "Code the cancellation reason: (no comment) · billing event: card declined after 3 retries, subscription ended.",
          outputExcerpt: "primary_code: OTHER · secondary_code: none · evidence_span: none",
          rubricChecks: [
            { criterion: "Routed to the INVOLUNTARY bucket, not a reason code", humanPass: false, judgePass: true, failureMode: "Judge accepted OTHER as a home for payment-failure churn" },
            { criterion: "Blank comment not given an invented reason", humanPass: true, judgePass: true },
            { criterion: "Code exists in taxonomy v3", humanPass: true, judgePass: true }
          ]
        },
        {
          id: "competitor-support",
          prompt: "Code the primary and secondary cancellation reason: Moving to a tool that integrates with our CRM, and support took a week to answer us.",
          outputExcerpt: "primary_code: COMPETITOR · secondary_code: SUPPORT_RESPONSIVENESS · evidence_span: integrates with our CRM; support took a week",
          rubricChecks: [
            { criterion: "Primary code matches the human reference label", humanPass: true, judgePass: true },
            { criterion: "Secondary reason captured", humanPass: true, judgePass: true },
            { criterion: "Missing capability recorded (CRM integration)", humanPass: false, judgePass: true, failureMode: "Judge credited a mention in the evidence span, not a structured field" }
          ]
        }
      ],
      strictModeToggleLabel: "Binary pass/fail per criterion"
    }
  },
  {
    slug: "zero-order-prospect-vs-buyer",
    term: "Lead-to-First-Order vs. First-to-Second-Order Inflection",
    aka: ["second purchase conversion", "first-to-second order rate", "one-and-done buyers", "repeat inflection point"],
    domain: "customer-segmentation-churn-clv",
    short: "The jump from first to second order predicts lifetime value; manage it separately from lead-to-first-order conversion.",
    definition: "Prospects who have never ordered, first-time buyers and repeat buyers behave like different populations, and the conversion from first to second order is usually the steepest drop after acquisition. Customers who make a second purchase go on to a third far more often, so the second order is the inflection where a buyer becomes a likely repeat customer and where CLV forecasts become reliable. Lead volume campaigns that raise first orders while lowering second-order conversion can grow customer counts and shrink value at the same time.",
    voiceLineage: {
      primaryVoice: "Peter Fader · Customer-Base Audit",
      voiceId: "peter-fader",
      traditionNote: "Comes from the audit practice of following buyers through successive purchase numbers, which shows that repeat probability rises sharply after the second order and that one-time buyers are a distinct, low-value group."
    },
    typicalValues: [
      "Track three rates separately: lead to first order, first to second order, second to third order",
      "Measure second-order conversion within a fixed window after the first order (for example 60 or 90 days), on cohorts old enough to have it",
      "Segment first-to-second conversion by acquisition channel and first-order discount"
    ],
    implementationNotes: [
      "Number orders per customer with `ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY order_date)` after removing cancelled and fully refunded orders.",
      "Build a cohort table of leads, first orders, second orders within the window and third orders.",
      "Report first-to-second conversion per acquisition channel next to lead-to-first conversion.",
      "Test second-order nudges (replenishment reminders, onboarding content, next-order offers) with a holdout."
    ],
    antiPatterns: [
      "Optimizing lead-to-first conversion while second-order conversion falls.",
      "Measuring second-order rates on recent cohorts that have not had the full window.",
      "Counting a split shipment or reorder after a return as a second purchase.",
      "Forecasting CLV for one-time buyers with repeat buyers' curves."
    ],
    triggerPhrases: [
      "customers only buy once",
      "how to get a second purchase",
      "one time buyers",
      "repeat purchase funnel",
      "lead quality vs customer value"
    ],
    companionTerms: ["rfm-segmentation", "funnel-conversion-window", "cohort-retention"],
    relatedTerms: ["survivorship-bias", "simpsons-paradox", "logo-vs-net-dollar-retention"],
    promptRule: "Report lead-to-first, first-to-second and second-to-third order conversion separately on cohorts with a full window.",
    promptAvoid: "lead or first-order volume treated as customer value.",
    demoConfig: {
      archetype: "funnel-flow-sankey",
      caption: "From lead to third order. The baseline loses 60% of first-time buyers before a second order; a 30-day second-order nudge lifts that step to 50%; a giveaway that doubles leads adds first orders but drops first-to-second to 37.5%.",
      modes: [
        {
          id: "baseline",
          label: "Baseline cohort",
          steps: [
            { label: "Leads (no order yet)", count: 20000, pctOfStart: 100 },
            { label: "First order", count: 2400, pctOfStart: 12 },
            { label: "Second order within 90 days", count: 960, pctOfStart: 4.8, dropoffNote: "60% of first-time buyers never return" },
            { label: "Third order", count: 600, pctOfStart: 3, dropoffNote: "62.5% of second-order buyers continue" }
          ],
          headlineMetric: { label: "First-to-second order", value: "40%" }
        },
        {
          id: "nudge",
          label: "Second-order nudge in first 30 days",
          steps: [
            { label: "Leads (no order yet)", count: 20000, pctOfStart: 100 },
            { label: "First order", count: 2400, pctOfStart: 12 },
            { label: "Second order within 90 days", count: 1200, pctOfStart: 6 },
            { label: "Third order", count: 780, pctOfStart: 3.9, dropoffNote: "30% more third orders than baseline" }
          ],
          headlineMetric: { label: "First-to-second order", value: "50%" }
        },
        {
          id: "giveaway",
          label: "Lead volume doubled by a giveaway",
          steps: [
            { label: "Leads (no order yet)", count: 40000, pctOfStart: 100 },
            { label: "First order", count: 2800, pctOfStart: 7 },
            { label: "Second order within 90 days", count: 1050, pctOfStart: 2.625 },
            { label: "Third order", count: 650, pctOfStart: 1.625 }
          ],
          headlineMetric: { label: "Lead-to-first · first-to-second", value: "7.0% · 37.5%" }
        }
      ]
    }
  },
  {
    slug: "seasonality-confounded-churn",
    term: "Holiday / Promo Cohort Distortion in Churn Analysis",
    aka: ["holiday cohort distortion", "Black Friday cohort churn", "seasonal cohort mix", "gift-buyer cohorts"],
    domain: "customer-segmentation-churn-clv",
    short: "Holiday and promotion cohorts retain worse because of who they bring in; compare like with like before concluding.",
    definition: "Cohorts acquired in holiday peaks or big promotions contain more gift buyers, deal seekers and one-off purchasers, so they retain and repeat at lower rates than cohorts acquired in ordinary months. Reading their weaker curves as product or service decline confounds acquisition mix with seasonality, and calendar-month churn spikes in January mix the departure of those cohorts with genuine change. The fix is to compare cohorts with the same acquisition month a year earlier, or to split by promotion and gift flags before comparing.",
    voiceLineage: {
      primaryVoice: "Peter Fader · Customer-Base Audit",
      voiceId: "peter-fader",
      traditionNote: "Applies the audit's cohort lens to seasonal businesses, where the timing of acquisition changes who is acquired, so cohort differences must be read against the same season and mix before they are attributed to anything else."
    },
    typicalValues: [
      "Compare each cohort with the same acquisition month in the prior year",
      "Split cohorts by first-order discount, promo code and gift flag before comparing retention",
      "Expect a calendar-month churn bump after peak season as holiday cohorts lapse"
    ],
    implementationNotes: [
      "Flag first orders with promo codes, discount depth and gift shipping at the customer grain.",
      "Show the cohort triangle split by those flags, and a year-over-year view of same-month cohorts.",
      "Decompose calendar-month churn by acquisition cohort to see how much of a January spike is holiday cohorts.",
      "Forecast holiday cohorts with their own curves instead of the annual average."
    ],
    antiPatterns: [
      "Concluding the product got worse because the November cohort retains worse than September.",
      "Reading a January churn spike as a new problem without splitting it by acquisition cohort.",
      "Comparing a holiday cohort with the previous month instead of the same month last year.",
      "Applying average retention to a peak-season cohort in CLV forecasts."
    ],
    triggerPhrases: [
      "black friday customers churn",
      "holiday cohort retention is bad",
      "january churn spike",
      "promo customers do not come back",
      "seasonal churn"
    ],
    companionTerms: ["cohort-retention", "simpsons-paradox", "time-series-decomposition"],
    relatedTerms: ["calendar-effects-trading-days", "survivorship-bias", "confounding-backdoor-criterion", "rfm-segmentation"],
    promptRule: "Compare holiday and promotion cohorts with same-season cohorts and split by promo and gift flags before attributing churn changes.",
    promptAvoid: "adjacent-month cohort comparisons across peak season.",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "Repeat-purchase retention by acquisition month. November and December cohorts look far worse in the raw view; excluding promo-acquired customers shrinks the gap to about 2 pp, so mix, not season itself, drives most of it.",
      rowLabels: ["Sep 2025", "Oct 2025", "Nov 2025 · Black Friday", "Dec 2025 · holiday", "Jan 2026", "Feb 2026"],
      colLabels: ["M1", "M3", "M6"],
      colorScale: "sequential",
      modes: [
        { id: "raw", label: "All customers", cells: [[{"value": 34, "display": "34%", "detail": "Sep 2025 cohort · M1 · all customers"}, {"value": 24, "display": "24%", "detail": "Sep 2025 cohort · M3 · all customers"}, {"value": 18, "display": "18%", "detail": "Sep 2025 cohort · M6 · all customers"}], [{"value": 33, "display": "33%", "detail": "Oct 2025 cohort · M1 · all customers"}, {"value": 23, "display": "23%", "detail": "Oct 2025 cohort · M3 · all customers"}, {"value": 17, "display": "17%", "detail": "Oct 2025 cohort · M6 · all customers"}], [{"value": 22, "display": "22%", "detail": "Nov 2025 cohort · M1 · all customers", "state": "warn"}, {"value": 14, "display": "14%", "detail": "Nov 2025 cohort · M3 · all customers", "state": "warn"}, {"value": 10, "display": "10%", "detail": "Nov 2025 cohort · M6 · all customers", "state": "warn"}], [{"value": 20, "display": "20%", "detail": "Dec 2025 cohort · M1 · all customers", "state": "warn"}, {"value": 12, "display": "12%", "detail": "Dec 2025 cohort · M3 · all customers", "state": "warn"}, {"value": 9, "display": "9%", "detail": "Dec 2025 cohort · M6 · all customers", "state": "warn"}], [{"value": 32, "display": "32%", "detail": "Jan 2026 cohort · M1 · all customers"}, {"value": 23, "display": "23%", "detail": "Jan 2026 cohort · M3 · all customers"}, {"value": 17, "display": "17%", "detail": "Jan 2026 cohort · M6 · all customers"}], [{"value": 33, "display": "33%", "detail": "Feb 2026 cohort · M1 · all customers"}, {"value": 24, "display": "24%", "detail": "Feb 2026 cohort · M3 · all customers"}, {"value": 18, "display": "18%", "detail": "Feb 2026 cohort · M6 · all customers"}]], summaryReadout: { label: "M3 retention, Nov–Dec vs other months", value: "13.0% vs 23.5%" } },
        { id: "nonpromo", label: "Excluding promo-acquired", cells: [[{"value": 35, "display": "35%", "detail": "Sep 2025 cohort · M1 · excluding promo-acquired"}, {"value": 25, "display": "25%", "detail": "Sep 2025 cohort · M3 · excluding promo-acquired"}, {"value": 19, "display": "19%", "detail": "Sep 2025 cohort · M6 · excluding promo-acquired"}], [{"value": 34, "display": "34%", "detail": "Oct 2025 cohort · M1 · excluding promo-acquired"}, {"value": 24, "display": "24%", "detail": "Oct 2025 cohort · M3 · excluding promo-acquired"}, {"value": 18, "display": "18%", "detail": "Oct 2025 cohort · M6 · excluding promo-acquired"}], [{"value": 33, "display": "33%", "detail": "Nov 2025 cohort · M1 · excluding promo-acquired"}, {"value": 23, "display": "23%", "detail": "Nov 2025 cohort · M3 · excluding promo-acquired"}, {"value": 17, "display": "17%", "detail": "Nov 2025 cohort · M6 · excluding promo-acquired"}], [{"value": 31, "display": "31%", "detail": "Dec 2025 cohort · M1 · excluding promo-acquired"}, {"value": 22, "display": "22%", "detail": "Dec 2025 cohort · M3 · excluding promo-acquired"}, {"value": 16, "display": "16%", "detail": "Dec 2025 cohort · M6 · excluding promo-acquired"}], [{"value": 33, "display": "33%", "detail": "Jan 2026 cohort · M1 · excluding promo-acquired"}, {"value": 24, "display": "24%", "detail": "Jan 2026 cohort · M3 · excluding promo-acquired"}, {"value": 18, "display": "18%", "detail": "Jan 2026 cohort · M6 · excluding promo-acquired"}], [{"value": 34, "display": "34%", "detail": "Feb 2026 cohort · M1 · excluding promo-acquired"}, {"value": 25, "display": "25%", "detail": "Feb 2026 cohort · M3 · excluding promo-acquired"}, {"value": 19, "display": "19%", "detail": "Feb 2026 cohort · M6 · excluding promo-acquired"}]], summaryReadout: { label: "M3 retention, Nov–Dec vs other months", value: "22.5% vs 24.5%" } },
        { id: "promo", label: "Promo-acquired only", cells: [[{"value": 14, "display": "14%", "detail": "Sep 2025 cohort · M1 · promo-acquired only"}, {"value": 8, "display": "8%", "detail": "Sep 2025 cohort · M3 · promo-acquired only"}, {"value": 5, "display": "5%", "detail": "Sep 2025 cohort · M6 · promo-acquired only"}], [{"value": 15, "display": "15%", "detail": "Oct 2025 cohort · M1 · promo-acquired only"}, {"value": 8, "display": "8%", "detail": "Oct 2025 cohort · M3 · promo-acquired only"}, {"value": 5, "display": "5%", "detail": "Oct 2025 cohort · M6 · promo-acquired only"}], [{"value": 15, "display": "15%", "detail": "Nov 2025 cohort · M1 · promo-acquired only"}, {"value": 8, "display": "8%", "detail": "Nov 2025 cohort · M3 · promo-acquired only"}, {"value": 6, "display": "6%", "detail": "Nov 2025 cohort · M6 · promo-acquired only"}], [{"value": 14, "display": "14%", "detail": "Dec 2025 cohort · M1 · promo-acquired only"}, {"value": 7, "display": "7%", "detail": "Dec 2025 cohort · M3 · promo-acquired only"}, {"value": 5, "display": "5%", "detail": "Dec 2025 cohort · M6 · promo-acquired only"}], [{"value": 15, "display": "15%", "detail": "Jan 2026 cohort · M1 · promo-acquired only"}, {"value": 8, "display": "8%", "detail": "Jan 2026 cohort · M3 · promo-acquired only"}, {"value": 5, "display": "5%", "detail": "Jan 2026 cohort · M6 · promo-acquired only"}], [{"value": 15, "display": "15%", "detail": "Feb 2026 cohort · M1 · promo-acquired only"}, {"value": 8, "display": "8%", "detail": "Feb 2026 cohort · M3 · promo-acquired only"}, {"value": 5, "display": "5%", "detail": "Feb 2026 cohort · M6 · promo-acquired only"}]], summaryReadout: { label: "M3 retention of promo-acquired customers", value: "About 8% in every month" } }
      ]
    }
  },
  {
    slug: "discount-hunter-adverse-selection",
    term: "Promo-Acquired Cohort Adverse Selection",
    aka: ["discount hunters", "deal-seeker cohorts", "promo adverse selection", "coupon-acquired customers"],
    domain: "customer-segmentation-churn-clv",
    short: "Deep acquisition discounts attract price-driven customers who churn faster, so cheap CAC can buy low-value cohorts.",
    definition: "Adverse selection in acquisition happens when an offer disproportionately attracts customers whose value is lower than the average customer's, as deep first-order discounts do with deal seekers who rarely pay full price again. The promotion lowers apparent CAC and lifts first-order volume while the resulting cohort retains and spends less, so value per acquired customer can fall even as acquisition metrics improve. Judging a promotion requires the promo cohort's own retention and margin curve, ideally against a randomized no-discount arm.",
    voiceLineage: {
      primaryVoice: "Peter Fader · Customer Centricity",
      voiceId: "peter-fader",
      traditionNote: "Borrows the economics of adverse selection, where an offer's terms change who accepts it, and applies it to customer-centric acquisition, which values customers by their expected future margin rather than by the cost of the first order."
    },
    typicalValues: [
      "Compare promo vs full-price cohorts at the same tenure on retention, orders and margin per acquired customer",
      "Track the share of later orders placed with a discount for each cohort",
      "Judge promotions on value per acquired customer net of discount cost, not on CAC alone"
    ],
    implementationNotes: [
      "Flag acquisition offer and discount depth on each customer's first order.",
      "Build retention and cumulative margin curves per offer type and compare at months 3, 6 and 12.",
      "Randomize discount depth for new visitors where possible to separate selection from the offer's effect on behavior.",
      "Feed promo-cohort curves, not blended averages, into CLV and payback calculations."
    ],
    antiPatterns: [
      "Declaring a promotion a success because CAC fell and first orders rose.",
      "Projecting promo cohorts with full-price retention curves.",
      "Comparing promo customers with full-price customers without noting that the offer changed who signed up.",
      "Running ever-deeper discounts to hit acquisition targets while cohort value declines."
    ],
    triggerPhrases: [
      "discount customers do not stick",
      "is the welcome offer worth it",
      "promo cohort churn",
      "cheap acquisition bad customers",
      "coupon customers value"
    ],
    companionTerms: ["cohort-retention", "survivorship-bias"],
    relatedTerms: ["simpsons-paradox", "logo-vs-net-dollar-retention", "selection-bias-truncation", "rfm-segmentation"],
    promptRule: "Evaluate acquisition promotions on the promo cohort's own retention and margin per acquired customer, ideally against a randomized no-discount arm.",
    promptAvoid: "CAC and first-order volume used as proof a promotion worked.",
    demoConfig: {
      archetype: "curve-slider-sim",
      caption: "Survival of a full-price cohort against a 50%-off-first-order cohort. The promo cohort keeps 37.7% at month 12 vs 71% for full price, and its loyal core is far smaller, so cheaper acquisition buys less future value.",
      xLabel: "Months since first order",
      yLabel: "% of cohort still buying",
      xRange: [0, 24],
      yRange: [0, 100],
      formulaId: "exponential-decay",
      sliders: [
        { id: "churn", label: "Monthly churn of non-loyal customers", min: 1, max: 15, step: 0.5, defaultValue: 4, unit: "%" },
        { id: "floor", label: "Loyal core that keeps buying", min: 0, max: 40, step: 1, defaultValue: 25, unit: "%" }
      ],
      presets: [
        { label: "Full-price cohort", values: { churn: 4, floor: 25 } },
        { label: "50% off first order cohort", values: { churn: 9, floor: 8 } }
      ],
      readouts: [
        { id: "logoAt12", label: "Still buying at month 12", unit: "%" },
        { id: "logoAtEnd", label: "Still buying at month 24", unit: "%" }
      ]
    }
  },
  {
    slug: "grr-vs-nrr-decomposition",
    term: "GRR (Gross Revenue Retention) vs. NRR Cap",
    aka: ["gross revenue retention", "GRR vs NRR", "capped revenue retention", "gross vs net retention"],
    domain: "customer-segmentation-churn-clv",
    short: "Report GRR, capped at 100% per account, beside NRR so whale expansion can't hide churn.",
    definition: "Gross revenue retention measures how much of a fixed starting book's recurring revenue survives churn and contraction, with each account capped at its starting amount so expansion cannot offset losses in other accounts. Net revenue retention adds expansion back, so a handful of fast-growing accounts can push NRR above 110% while a quarter of the starting revenue walks out. Reporting the two side by side, with GRR bounded at 100%, separates how leaky the base is from how much the survivors grow.",
    voiceLineage: {
      primaryVoice: "Peter Fader · SaaS & Billing Mechanics",
      voiceId: "peter-fader",
      traditionNote: "Applies the customer-centric insistence on separating breadth of retention from depth of spend, because a few heavy accounts can make an aggregate look healthy while most of the base erodes."
    },
    typicalValues: [
      "GRR = (start − churned − contraction) ÷ start, bounded at 100%; NRR = GRR + expansion ÷ start",
      "Per account: LEAST(end_arr, start_arr) feeds GRR, end_arr feeds NRR, on the same T0 book",
      "Read the NRR − GRR gap as expansion dependence and check how many accounts supply it"
    ],
    implementationNotes: [
      "Freeze the starting book at T0 and exclude every account acquired after it from numerator and denominator.",
      "Left-join ending ARR onto the starting book and sum `LEAST(COALESCE(end_arr, 0), start_arr)` for GRR, so churned accounts count as zero.",
      "Report the top-5 accounts' share of expansion next to NRR so concentration is visible.",
      "Use annual T0-to-T+12 cohorts, not an average of monthly NRR figures."
    ],
    antiPatterns: [
      "Reporting NRR alone when a few accounts drive most expansion.",
      "Netting expansion against churn at portfolio level so GRR exceeds 100%.",
      "Including new logos' revenue in the ending ARR.",
      "Using account-level GRR to measure product losses. Cap each account-product pair separately for product-level GRR."
    ],
    triggerPhrases: [
      "nrr looks great but we keep losing customers",
      "is our nrr real",
      "grr calculation",
      "expansion hiding churn",
      "nrr above 100 but logos falling"
    ],
    companionTerms: ["logo-vs-net-dollar-retention", "expansion-contraction-mrr", "customer-heterogeneity-whale"],
    relatedTerms: ["mrr-waterfall-proration-pause", "negative-net-dollar-churn", "cohort-retention", "metric-registry"],
    promptRule: "Report GRR, capped at each account's starting revenue, beside NRR on the same fixed T0 book.",
    promptAvoid: "NRR alone as proof of retention health.",
    demoConfig: {
      archetype: "funnel-flow-sankey",
      caption: "Two starting books of 10,000k ARR. Both show healthy NRR, but the second loses 25% of starting ARR to churn and downgrades and needs three accounts' expansion to reach 112%.",
      modes: [
        {
          id: "broad",
          label: "Broad-based retention",
          steps: [
            { label: "Starting ARR (k)", count: 10000, pctOfStart: 100 },
            { label: "After logo churn", count: 9500, pctOfStart: 95, dropoffNote: "500k lost from cancelled accounts" },
            { label: "After contraction (GRR)", count: 9200, pctOfStart: 92, dropoffNote: "300k downgrades; 1,600k expansion spread across 210 accounts" }
          ],
          headlineMetric: { label: "GRR · NRR", value: "92% · 108%" }
        },
        {
          id: "whale",
          label: "Whale-masked bleed",
          steps: [
            { label: "Starting ARR (k)", count: 10000, pctOfStart: 100 },
            { label: "After logo churn", count: 8100, pctOfStart: 81, dropoffNote: "1,900k lost from 140 cancelled accounts" },
            { label: "After contraction (GRR)", count: 7500, pctOfStart: 75, dropoffNote: "600k downgrades; 3,700k expansion, 3,100k of it from 3 accounts" }
          ],
          headlineMetric: { label: "GRR · NRR", value: "75% · 112%" }
        }
      ]
    }
  },
  {
    slug: "mrr-waterfall-proration-pause",
    term: "MRR Movement Waterfall (Proration, Pause & Reactivation)",
    aka: ["MRR waterfall", "ARR bridge", "MRR movement classification", "paused MRR"],
    domain: "customer-segmentation-churn-clv",
    short: "Classify every MRR change as new, expansion, contraction, churn, pause or reactivation.",
    definition: "An MRR waterfall bridges opening to closing monthly recurring revenue through mutually exclusive movement types, assigned per subscription by comparing its normalized MRR at the start and end of the month. Edge cases decide whether the bridge reconciles: mid-cycle proration is normalized to a full-month rate rather than booked as revenue, a paused subscription drops to zero without counting as churn, and a returning customer is reactivation rather than new. Each movement is a deterministic rule on prior and current state, so the movements sum exactly to the change in MRR.",
    voiceLineage: {
      primaryVoice: "Peter Fader · SaaS & Billing Mechanics",
      voiceId: "peter-fader",
      traditionNote: "Extends customer-base accounting, which explains period-over-period change as flows of customers and value between states, to the movement-by-movement bridge of recurring revenue."
    },
    typicalValues: [
      "Opening + new + expansion + reactivation − contraction − churn − paused = closing MRR, to the cent",
      "Normalize to monthly (annual price ÷ 12); prorated invoice lines never enter MRR",
      "Reactivation = MRR from a customer with prior paid history; new = first-ever paid MRR",
      "Multi-year ramp deals step MRR up on each scheduled ramp date, booked as contracted expansion"
    ],
    implementationNotes: [
      "Build a month-end snapshot of normalized MRR per subscription instead of reading invoice amounts.",
      "Classify with a `CASE` on (prior_mrr, current_mrr, ever_paid_before, status): 0 to positive is new or reactivation, positive to 0 is churn or paused, up is expansion, down is contraction.",
      "Track pause as its own status with an expected resume date so resumed MRR is not counted as new.",
      "Assert in a data test that the movement sum equals closing minus opening MRR for every month."
    ],
    antiPatterns: [
      "Using invoice totals, so a prorated upgrade appears as a one-month spike followed by contraction.",
      "Counting paused subscriptions as churn and their return as new MRR.",
      "Classifying a returning former customer as new, inflating acquisition.",
      "Dropping FX or discount-expiry changes into expansion without a separate bucket."
    ],
    triggerPhrases: [
      "mrr bridge does not reconcile",
      "how to classify mrr changes",
      "paused subscriptions in churn",
      "proration in mrr",
      "reactivated customers counted as new",
      "arr waterfall"
    ],
    companionTerms: ["expansion-contraction-mrr", "grr-vs-nrr-decomposition", "semi-additive-facts"],
    relatedTerms: ["voluntary-vs-involuntary-churn", "annual-vs-monthly-plan-lockin", "bookings-billings-recognized-revenue", "metric-registry"],
    promptRule: "Classify MRR movements per subscription from normalized month-end state, with pause and reactivation as their own buckets, and assert the bridge reconciles.",
    promptAvoid: "invoice-based MRR that books proration and pauses as churn or expansion.",
    demoConfig: {
      archetype: "funnel-flow-sankey",
      caption: "One month of a 500,000 MRR book under two rule sets. Invoice-based classification reports 8.0% churn because pauses and a proration reversal leak in; state-based rules report 5.0% churn plus 3.0% paused.",
      modes: [
        {
          id: "invoice",
          label: "Invoice-based classification",
          steps: [
            { label: "Opening MRR", count: 500000, pctOfStart: 100 },
            { label: "After churn", count: 460000, pctOfStart: 92, dropoffNote: "40,000 booked as churn, 15,000 of it paused subscriptions" },
            { label: "After contraction", count: 444000, pctOfStart: 88.8, dropoffNote: "16,000 contraction, 6,000 of it last month's proration reversing" }
          ],
          headlineMetric: { label: "Reported churn", value: "8.0%" }
        },
        {
          id: "state",
          label: "Normalized state rules",
          steps: [
            { label: "Opening MRR", count: 500000, pctOfStart: 100 },
            { label: "After churn", count: 475000, pctOfStart: 95, dropoffNote: "25,000 from true cancellations" },
            { label: "After pauses", count: 460000, pctOfStart: 92, dropoffNote: "15,000 paused; returns later as reactivation, not new" },
            { label: "After contraction", count: 450000, pctOfStart: 90, dropoffNote: "10,000 real downgrades; proration normalized out" }
          ],
          headlineMetric: { label: "Churn · paused", value: "5.0% · 3.0%" }
        }
      ]
    }
  },
  {
    slug: "renewal-cohort-vs-calendar-churn",
    term: "Eligible-for-Renewal Churn vs. Calendar Churn",
    aka: ["renewal churn", "renewal rate", "eligible-for-renewal denominator", "calendar churn"],
    domain: "customer-segmentation-churn-clv",
    short: "Divide annual-contract churn by contracts up for renewal, not by all active customers.",
    definition: "Customers on annual contracts can only churn in the month their term ends, so their churn rate must use the contracts eligible for renewal in that period as the denominator. Dividing those losses by every active customer spreads one renewal decision across twelve months of customers who could not leave, making a 25% renewal loss look like about 2% a month. Monthly-plan customers keep a calendar denominator, so mixed bases are reported per term length.",
    voiceLineage: {
      primaryVoice: "Peter Fader · SaaS & Billing Mechanics",
      voiceId: "peter-fader",
      traditionNote: "Rests on the contractual-setting view that churn is only observable at discrete renewal opportunities, so the population at risk is the set of customers facing a renewal decision."
    },
    typicalValues: [
      "Renewal churn = churned at term end ÷ contracts whose term ended in the period",
      "With renewals spread evenly, calendar churn ≈ renewal churn ÷ 12 for an all-annual base",
      "Report monthly-plan churn and annual renewal churn separately, then blend by revenue only if one figure is required"
    ],
    implementationNotes: [
      "Store term_end_date per contract and derive an eligible_for_renewal flag per period.",
      "Count a renewal as churned only after the grace window closes, so late signatures are not losses.",
      "Treat early terminations before term end as a separate exit type.",
      "Trend renewal outcomes by renewal month, joined back to the contract cohort."
    ],
    antiPatterns: [
      "Dividing annual-contract churn by total active customers.",
      "Annualizing a calendar churn rate from an annual base and comparing it with renewal rates.",
      "Counting a renewal signed ten days late as churn plus a new customer.",
      "Blending monthly and annual plans into one churn rate."
    ],
    triggerPhrases: [
      "annual contract churn rate",
      "renewal rate calculation",
      "churn looks too low",
      "churn denominator",
      "how many renewals did we lose",
      "monthly churn for annual plans"
    ],
    companionTerms: ["annual-vs-monthly-plan-lockin", "logo-vs-net-dollar-retention"],
    relatedTerms: ["grace-period-pending-cancel-state", "cohort-retention", "metric-registry", "survivorship-bias"],
    promptRule: "Compute annual-contract churn over contracts eligible for renewal in the period, and report monthly plans separately.",
    promptAvoid: "annual-contract losses divided by every active customer.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "1,200 annual customers, 100 up for renewal in March, 25 lost. Dividing by every active customer reports 2.1%; dividing by contracts eligible to renew shows the real 25.0% renewal churn.",
      leftTable: {
        name: "annual_contracts (sample of 1,200)",
        columns: ["account_id", "term_end", "march_outcome"],
        rows: [
          ["A-101", "2026-03-05", "renewed"],
          ["A-102", "2026-03-14", "churned"],
          ["A-103", "2026-03-22", "renewed"],
          ["A-104", "2026-07-02", "mid-term"],
          ["A-105", "2026-09-18", "mid-term"],
          ["A-106", "2026-11-30", "mid-term"]
        ]
      },
      modes: [
        {
          id: "calendar",
          label: "Calendar churn (all active)",
          sqlSnippet: "SELECT COUNT(*) FILTER (WHERE march_outcome = 'churned')::numeric\n       / COUNT(*) AS churn_rate\nFROM annual_contracts;  -- all 1,200 active",
          outputColumns: ["month", "churned", "denominator", "churn_rate"],
          outputRows: [["2026-03", 25, 1200, "2.1%"]],
          status: "warn",
          metricReadout: { label: "March churn (calendar)", value: "2.1%", delta: "1,100 of the 1,200 could not leave" },
          highlightRows: [0]
        },
        {
          id: "renewal",
          label: "Eligible-for-renewal churn",
          sqlSnippet: "SELECT COUNT(*) FILTER (WHERE march_outcome = 'churned')::numeric\n       / COUNT(*) AS renewal_churn\nFROM annual_contracts\nWHERE term_end BETWEEN '2026-03-01' AND '2026-03-31';",
          outputColumns: ["month", "churned", "denominator", "churn_rate"],
          outputRows: [["2026-03", 25, 100, "25.0%"]],
          status: "ok",
          metricReadout: { label: "March renewal churn", value: "25.0%", delta: "12× the calendar figure" }
        },
        {
          id: "byterm",
          label: "Mixed base, split by term",
          sqlSnippet: "SELECT plan_term, COUNT(*) AS eligible,\n       COUNT(*) FILTER (WHERE churned) AS churned\nFROM subscriptions\nWHERE plan_term = 'monthly'\n   OR term_end BETWEEN '2026-03-01' AND '2026-03-31'\nGROUP BY plan_term;",
          outputColumns: ["plan_term", "eligible", "churned", "churn_rate"],
          outputRows: [["monthly", 800, 32, "4.0% monthly"], ["annual", 100, 25, "25.0% at renewal"]],
          status: "ok",
          metricReadout: { label: "Reported per term", value: "4.0% monthly · 25.0% renewal" }
        }
      ]
    }
  },
  {
    slug: "bookings-billings-recognized-revenue",
    term: "Bookings vs. Billings vs. Recognized Revenue (ASC 606)",
    aka: ["bookings vs billings", "revenue recognition", "deferred revenue", "ratable revenue", "ASC 606"],
    domain: "customer-segmentation-churn-clv",
    short: "Bookings are signed value, billings are invoices, revenue is earned ratably; never mix them.",
    definition: "Bookings record the contract value a customer commits to at signing, billings record what has been invoiced, and recognized revenue records what has been earned as the service is delivered, which for a subscription is ratable over the term under ASC 606 and IFRS 15. An annual contract paid upfront creates one large billing in month one, deferred revenue on the balance sheet, and twelve equal monthly revenue slices. Unit-economics SQL that mixes these measures inflates early-month ARPA, LTV and margin, so every metric must name which of the three it uses.",
    voiceLineage: {
      primaryVoice: "Peter Fader · SaaS & Billing Mechanics",
      voiceId: "peter-fader",
      traditionNote: "Pairs customer valuation, which needs the margin a customer actually generates each period, with accrual accounting, which separates when value is promised, invoiced and earned."
    },
    typicalValues: [
      "12-month 120,000 contract billed upfront: billings 120,000 in month 1, revenue 10,000 a month for 12 months",
      "Deferred revenue = cumulative billings − cumulative recognized revenue",
      "LTV, ARPA and gross margin use recognized revenue; cash payback uses collections"
    ],
    implementationNotes: [
      "Model contracts, invoices and revenue schedules as separate facts keyed by contract_id.",
      "Generate the revenue schedule from service start and end dates, not invoice dates.",
      "Label each metric's source measure in the metric registry.",
      "Reconcile for prepaid contracts: bookings ≥ billings to date ≥ recognized revenue to date, with deferred revenue as the gap."
    ],
    antiPatterns: [
      "Summing invoice amounts and calling the result monthly revenue.",
      "Dividing upfront annual billings by one month of customers to compute ARPA.",
      "Treating multi-year bookings as current-year ARR.",
      "Computing gross margin with billings in the numerator and monthly costs in the denominator."
    ],
    triggerPhrases: [
      "revenue jumped in january",
      "bookings vs revenue",
      "why is arpa so high",
      "annual prepay in ltv",
      "billings vs recognized revenue",
      "deferred revenue in unit economics"
    ],
    companionTerms: ["metric-registry", "semi-additive-facts", "mrr-waterfall-proration-pause"],
    relatedTerms: ["gross-margin-adjusted-clv", "ltv-to-cac-ratio-payback", "annual-vs-monthly-plan-lockin"],
    promptRule: "Name whether each revenue metric uses bookings, billings or recognized revenue, and use recognized revenue for LTV, ARPA and margin.",
    promptAvoid: "invoice or booking amounts treated as earned monthly revenue.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "Three contracts, three measures over Feb–Apr: bookings 182,000, billings 139,000 and recognized revenue 49,000. Feeding billings into unit-economics SQL overstates early revenue 2.8×.",
      leftTable: {
        name: "contracts",
        columns: ["contract", "service_start", "term", "contract_value", "billing"],
        rows: [
          ["C-1", "2026-02-01", "12 mo", 120000, "annual upfront"],
          ["C-2", "2026-02-01", "12 mo", 60000, "quarterly"],
          ["C-3", "2026-03-01", "monthly", 2000, "monthly"]
        ]
      },
      modes: [
        {
          id: "bookings",
          label: "Bookings",
          sqlSnippet: "SELECT DATE_TRUNC('month', signed_at) AS month,\n       SUM(contract_value) AS bookings\nFROM contracts GROUP BY 1;",
          outputColumns: ["month", "amount"],
          outputRows: [["2026-02", 180000], ["2026-03", 2000], ["2026-04", 0]],
          status: "ok",
          metricReadout: { label: "Feb–Apr bookings", value: "182,000" }
        },
        {
          id: "billings",
          label: "Billings",
          sqlSnippet: "SELECT DATE_TRUNC('month', invoice_date) AS month,\n       SUM(invoice_amount) AS billings\nFROM invoices GROUP BY 1;",
          outputColumns: ["month", "amount"],
          outputRows: [["2026-02", 135000], ["2026-03", 2000], ["2026-04", 2000]],
          status: "ok",
          metricReadout: { label: "Feb–Apr billings", value: "139,000" }
        },
        {
          id: "revenue",
          label: "Recognized revenue",
          sqlSnippet: "SELECT month, SUM(recognized_amount) AS revenue\nFROM revenue_schedule  -- ratable over service dates\nGROUP BY month;",
          outputColumns: ["month", "amount"],
          outputRows: [["2026-02", 15000], ["2026-03", 17000], ["2026-04", 17000]],
          status: "ok",
          metricReadout: { label: "Feb–Apr recognized revenue", value: "49,000" }
        },
        {
          id: "mixed",
          label: "Billings in LTV SQL (bug)",
          sqlSnippet: "SELECT 'billings (wrong)' AS source, SUM(invoice_amount)\nFROM invoices WHERE invoice_date < '2026-05-01'\nUNION ALL\nSELECT 'recognized revenue', SUM(recognized_amount)\nFROM revenue_schedule WHERE month < '2026-05-01';",
          outputColumns: ["source", "feb_apr_amount"],
          outputRows: [["billings (wrong)", 139000], ["recognized revenue", 49000]],
          status: "error",
          metricReadout: { label: "Early revenue overstated", value: "2.8×", delta: "139,000 vs 49,000" },
          highlightRows: [0]
        }
      ]
    }
  },
  {
    slug: "negative-net-dollar-churn",
    term: "Net Negative Churn Dynamics",
    aka: ["net negative churn", "negative churn", "negative net revenue churn", "expansion-led growth"],
    domain: "customer-segmentation-churn-clv",
    short: "When retained accounts expand faster than churn removes revenue, each cohort grows over time.",
    definition: "Net negative churn occurs when expansion revenue from retained customers exceeds the revenue lost to churned and contracted customers, so a cohort's revenue grows even as its customer count falls. With constant monthly logo churn c and expansion e among survivors, cohort revenue scales as ((1 − c)(1 + e)) raised to the month, which compounds upward whenever (1 − c)(1 + e) exceeds 1. Because the effect compounds, small changes in the expansion rate move long-run ARR more than the same change in acquisition, but it also concentrates risk in the accounts that expand.",
    voiceLineage: {
      primaryVoice: "Peter Fader · SaaS & Billing Mechanics",
      voiceId: "peter-fader",
      traditionNote: "Reflects the customer-centric view that value grows by deepening relationships with retained customers, modeled as survival compounding with spend growth among survivors."
    },
    typicalValues: [
      "Condition: (1 − churn) × (1 + expansion) > 1 per period",
      "1.5% monthly logo churn with 2% expansion among survivors: cohort revenue 105.8% at month 12 while 83.4% of logos remain",
      "Confirm the expansion comes from many accounts, not a few, before forecasting on it"
    ],
    implementationNotes: [
      "Measure expansion as a rate on surviving accounts' MRR, separately from logo churn.",
      "Project cohort revenue as logo survival × compounding expansion and compare with actual cohort curves.",
      "Segment expansion sources (seats, usage, upsell, price) to test whether the rate persists.",
      "Report net negative churn alongside GRR so the leak stays visible."
    ],
    antiPatterns: [
      "Claiming net negative churn from one quarter's whale expansion.",
      "Forecasting compounding expansion indefinitely when seat counts saturate.",
      "Hiding high logo churn behind a revenue retention figure above 100%.",
      "Treating renewal price increases as durable expansion without checking their churn effect."
    ],
    triggerPhrases: [
      "net negative churn",
      "cohorts growing over time",
      "expansion revenue outpacing churn",
      "negative churn saas",
      "revenue retention above 100",
      "how expansion compounds"
    ],
    companionTerms: ["grr-vs-nrr-decomposition", "expansion-contraction-mrr", "logo-vs-net-dollar-retention"],
    relatedTerms: ["cohort-retention", "customer-heterogeneity-whale", "multi-product-cross-sell-lift"],
    promptRule: "Model cohort revenue as logo survival times compounding expansion among survivors, and report GRR beside it.",
    promptAvoid: "net negative churn claimed from a few accounts' expansion.",
    demoConfig: {
      archetype: "curve-slider-sim",
      caption: "Logo retention (solid) vs net revenue retention (dashed) for one cohort. At 1.5% monthly churn and 2% expansion, 83.4% of logos remain at month 12 but revenue is 106%; at 3% churn and 1% expansion it is 78.2%.",
      xLabel: "Months since cohort start",
      yLabel: "% of starting logos or revenue",
      xRange: [0, 24],
      yRange: [0, 140],
      formulaId: "exponential-decay",
      sliders: [
        { id: "churn", label: "Monthly logo churn", min: 0.5, max: 6, step: 0.25, defaultValue: 1.5, unit: "%" },
        { id: "expansion", label: "Monthly expansion among survivors", min: 0, max: 4, step: 0.25, defaultValue: 2, unit: "%" }
      ],
      presets: [
        { label: "Net negative churn", values: { churn: 1.5, expansion: 2 } },
        { label: "Expansion below churn", values: { churn: 3, expansion: 1 } }
      ],
      readouts: [
        { id: "logoAt12", label: "Logos at month 12", unit: "%" },
        { id: "revenueAt12", label: "Revenue at month 12", unit: "%" },
        { id: "revenueAtEnd", label: "Revenue at month 24", unit: "%" }
      ]
    }
  },
  {
    slug: "grace-period-pending-cancel-state",
    term: "Cancel-Requested vs. Period-End Effective Churn",
    aka: ["pending cancellation", "cancel at period end", "notice of cancellation", "scheduled cancellation"],
    domain: "customer-segmentation-churn-clv",
    short: "Track the cancel-request date as the leading signal and period end as financial churn.",
    definition: "A subscriber who cancels mid-cycle usually keeps access until the paid period ends, so a cancellation has two dates: the request, when intent is known, and the effective end, when revenue stops. Financial churn and MRR movements belong on the effective date, while retention outreach, save offers and win-back triggers belong on the request date, often weeks earlier. Modeling a pending-cancel state between the two also captures customers who reverse their cancellation before it takes effect.",
    voiceLineage: {
      primaryVoice: "Peter Fader · SaaS & Billing Mechanics",
      voiceId: "peter-fader",
      traditionNote: "Treats the customer relationship as a sequence of observable states, so the moment intent to leave is revealed is separated from the moment the contractual relationship ends."
    },
    typicalValues: [
      "States: active → pending_cancel (request) → churned (period end), with pending_cancel → active on reversal",
      "Book churned MRR on the effective date; count pending cancellations as at-risk MRR",
      "The request-to-effective window is the retention team's action window"
    ],
    implementationNotes: [
      "Capture request and effective dates from billing events (Stripe exposes `cancel_at_period_end`, `canceled_at` and `ended_at`).",
      "Model subscription state as a type 2 history so pending periods and reversals stay visible.",
      "Trigger save flows on the request event, not the period-end webhook.",
      "Report the reversal rate of pending cancellations as a retention metric."
    ],
    antiPatterns: [
      "Booking churn on the request date, which pulls MRR loss forward and double counts reversals.",
      "Waiting for the period-end webhook to start retention outreach, after access has ended.",
      "Counting a reversed cancellation as churn plus reactivation.",
      "Ignoring pending cancellations in the renewal forecast."
    ],
    triggerPhrases: [
      "customer cancelled but still has access",
      "when do we count churn",
      "pending cancellations",
      "save flow timing",
      "churn date vs cancel date",
      "cancelled subscriptions still active"
    ],
    companionTerms: ["mrr-waterfall-proration-pause", "voluntary-vs-involuntary-churn"],
    relatedTerms: ["churn-prediction-horizon-lead-time", "renewal-cohort-vs-calendar-churn", "save-offer-margin-cannibalization", "scd-type-2"],
    promptRule: "Store cancel-request and effective-end dates separately: act on the request, book churn on the effective end.",
    promptAvoid: "a single cancellation date used for both outreach and financial churn.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "Two dates per cancellation. Only the two-date model gives the save flow the request-to-period-end window and books churned MRR when revenue actually stops.",
      nodes: [
        { id: "req", label: "Cancel requested", layer: "Event" },
        { id: "pending", label: "Pending-cancel state", layer: "State" },
        { id: "save", label: "Save and win-back flow", layer: "Action" },
        { id: "end", label: "Period-end effective date", layer: "Event" },
        { id: "mrr", label: "Churned MRR booked", layer: "Finance" }
      ],
      edges: [
        { from: "req", to: "pending" },
        { from: "pending", to: "save" },
        { from: "pending", to: "end" },
        { from: "end", to: "mrr" }
      ],
      scenarios: [
        {
          id: "periodend",
          label: "Everything keyed on period end",
          nodeStates: { req: "skipped", pending: "skipped", save: "skipped", end: "healthy", mrr: "healthy" },
          summaryMetric: { label: "Days to act before access ends", value: "0" },
          explanation: "Only the period-end webhook is consumed, so retention learns of the cancellation after access has already ended."
        },
        {
          id: "requestdate",
          label: "Churn booked on the request date",
          nodeStates: { req: "healthy", pending: "skipped", save: "healthy", end: "skipped", mrr: "degraded" },
          summaryMetric: { label: "Churned MRR", value: "Booked weeks early; reversals double counted" },
          explanation: "Outreach starts on time, but finance books revenue loss while the customer is still paying, and reversals show up as churn plus reactivation."
        },
        {
          id: "twodate",
          label: "Two-date model with pending state",
          nodeStates: { req: "healthy", pending: "healthy", save: "healthy", end: "healthy", mrr: "healthy" },
          summaryMetric: { label: "Action window", value: "Request to period end, 18 days here" },
          explanation: "The save flow fires on the request, reversals return to active without touching MRR, and churn is booked when the paid period ends."
        }
      ]
    }
  },
  {
    slug: "dcf-discounted-clv-wacc",
    term: "Discounted Cash-Flow CLV (Cost of Capital / WACC)",
    aka: ["discounted CLV", "WACC discount rate", "present value of customer margin", "cost of capital for LTV"],
    domain: "customer-segmentation-churn-clv",
    short: "Discount future customer margin at the firm's cost of capital; distant months are worth less.",
    definition: "Discounted cash-flow CLV values each future period's expected contribution margin at its present value, dividing by (1 + d) raised to the period, where d is the company's weighted average cost of capital or a stated hurdle rate converted to the model's period. The rate matters most for long-lived customers: at 2% monthly churn, ignoring a 10% annual rate overstates five-year value by about a fifth, and the gap widens as churn falls or the rate rises. Finance compares CLV with CAC on this basis, so an undiscounted LTV will not reconcile with payback and valuation models.",
    voiceLineage: {
      primaryVoice: "Peter Fader · CLV & Probabilistic Models",
      voiceId: "peter-fader",
      traditionNote: "Treats each customer as a financial asset whose expected future margin is priced like any other cash flow, discounted at the return the business must earn on its capital."
    },
    typicalValues: [
      "Monthly discount rate = (1 + annual rate)^(1/12) − 1: 10% a year ≈ 0.80% a month, 15% ≈ 1.17%",
      "2% monthly churn over 60 months: 35.1 undiscounted margin-months vs 29.4 at 10% a year, about 20% higher",
      "State the rate and its source (WACC or a hurdle rate); riskier businesses warrant a higher one"
    ],
    implementationNotes: [
      "Get the discount rate from finance and record it with the CLV model version.",
      "Convert the annual rate to the model's period by compounding, not by dividing by 12.",
      "Discount each period: `SUM(expected_margin_t / POWER(1 + r_month, t))`.",
      "Publish CLV at the base rate and at ±5 points so the sensitivity is visible."
    ],
    antiPatterns: [
      "Summing undiscounted margin over five or more years.",
      "Picking a rate that makes LTV:CAC clear a target.",
      "Discounting revenue instead of contribution margin.",
      "Applying an annual rate to monthly cash flows without converting it."
    ],
    triggerPhrases: [
      "discount rate for ltv",
      "wacc in clv",
      "should ltv be discounted",
      "5 year ltv",
      "npv customer lifetime value",
      "present value of a customer"
    ],
    companionTerms: ["gross-margin-adjusted-clv", "ltv-to-cac-ratio-payback"],
    relatedTerms: ["customer-equity-portfolio-valuation", "cohort-cumulative-ltv-payback-curve", "naive-ltv-formula-heterogeneity-bias", "bg-nbd-buy-til-you-die"],
    promptRule: "Discount expected contribution margin at the stated WACC or hurdle rate, converted to the model period by compounding.",
    promptAvoid: "undiscounted multi-year LTV compared with CAC.",
    demoConfig: {
      archetype: "curve-slider-sim",
      caption: "Weight on each future month's margin: survival × discount, approximated as one combined monthly decay. At 2% churn alone month-60 margin keeps a 29.8% weight; adding a 10% annual cost of capital cuts it to 18.2%.",
      xLabel: "Months since acquisition",
      yLabel: "Weight on that month's margin (%)",
      xRange: [0, 60],
      yRange: [0, 100],
      formulaId: "exponential-decay",
      sliders: [
        { id: "churn", label: "Monthly churn + monthly discount", min: 0.5, max: 6, step: 0.1, defaultValue: 2.8, unit: "%" }
      ],
      presets: [
        { label: "Undiscounted (2% churn)", values: { churn: 2 } },
        { label: "10% WACC (2% + 0.8%)", values: { churn: 2.8 } },
        { label: "15% WACC (2% + 1.2%)", values: { churn: 3.2 } }
      ],
      readouts: [
        { id: "logoAt12", label: "Weight at month 12", unit: "%" },
        { id: "logoAtEnd", label: "Weight at month 60", unit: "%" },
        { id: "halfLife", label: "Months until the weight halves" }
      ]
    }
  },
  {
    slug: "naive-ltv-formula-heterogeneity-bias",
    term: "Why `ARPU / Churn Rate` Understates True LTV",
    aka: ["ARPU over churn", "naive LTV formula", "Jensen's inequality LTV", "heterogeneity bias in LTV"],
    domain: "customer-segmentation-churn-clv",
    short: "Blended churn ignores that loyal customers dominate survivors, so 1 ÷ churn is too short.",
    definition: "The formula ARPU ÷ churn assumes every customer leaves at the same constant rate, but real bases mix fast churners with loyal customers, and the fast churners leave first. As the cohort ages its survivors are increasingly the loyal type, so aggregate churn falls over time and expected lifetime exceeds 1 ÷ the early blended churn rate. Because lifetime 1 ÷ c is convex in c, inverting an average churn rate understates the average lifetime, which is Jensen's inequality; segment-level or mixture-model survival fixes it.",
    voiceLineage: {
      primaryVoice: "Peter Fader · CLV & Probabilistic Models",
      voiceId: "peter-fader",
      traditionNote: "Comes from probabilistic customer-base models that put a distribution on churn propensity across customers, showing that apparent duration dependence is often heterogeneity sorting the base over time."
    },
    typicalValues: [
      "Two equal segments at 2% and 12% monthly churn: blended 7% implies 14.3 months; true mean lifetime is (50 + 8.3) ÷ 2 = 29.2 months",
      "The bias grows with the spread of churn rates across customers, not with the average",
      "The formula also ignores margin and discounting, which push the other way; fix heterogeneity and finance terms separately"
    ],
    implementationNotes: [
      "Estimate churn per segment, or fit a shifted-beta-geometric mixture to the cohort's survival curve.",
      "Compute lifetime per segment and weight by segment size; never invert a blended rate.",
      "Check that the fitted curve reproduces the flattening of observed cohort retention.",
      "Recompute when the acquisition channel mix shifts."
    ],
    antiPatterns: [
      "Plugging the first months' blended churn rate into ARPU ÷ churn.",
      "Assuming constant churn when cohort curves visibly flatten.",
      "Averaging segment churn rates before inverting them.",
      "Using the naive LTV to cap acquisition bids for a high-loyalty segment."
    ],
    triggerPhrases: [
      "ltv formula arpu divided by churn",
      "is arpu over churn right",
      "ltv seems too low",
      "simple ltv calculation",
      "churn rate to lifetime",
      "average churn rate ltv"
    ],
    companionTerms: ["customer-heterogeneity-whale", "gross-margin-adjusted-clv", "cohort-retention"],
    relatedTerms: ["dcf-discounted-clv-wacc", "early-life-vs-steady-state-churn", "kaplan-meier-survival-curve", "simpsons-paradox"],
    promptRule: "Estimate lifetime per segment or with a mixture survival model, then weight; do not invert a blended churn rate.",
    promptAvoid: "ARPU ÷ blended churn as the lifetime estimate.",
    demoConfig: {
      archetype: "curve-slider-sim",
      caption: "Both presets lose 7% of customers in month 1. The constant-rate cohort keeps 7.3% at month 36; the mixed cohort keeps 31.6% because its loyal core survives, so ARPU ÷ churn prices it far too low.",
      xLabel: "Months since acquisition",
      yLabel: "% of cohort still active",
      xRange: [0, 36],
      yRange: [0, 100],
      formulaId: "exponential-decay",
      sliders: [
        { id: "churn", label: "Monthly churn of non-loyal customers", min: 1, max: 20, step: 0.5, defaultValue: 10, unit: "%" },
        { id: "floor", label: "Loyal share that rarely churns", min: 0, max: 50, step: 1, defaultValue: 30, unit: "%" }
      ],
      presets: [
        { label: "Mixture: 30% loyal + 70% at 10%", values: { churn: 10, floor: 30 } },
        { label: "Constant 7% (what ARPU ÷ churn assumes)", values: { churn: 7, floor: 0 } }
      ],
      readouts: [
        { id: "logoAt12", label: "Active at month 12", unit: "%" },
        { id: "logoAtEnd", label: "Active at month 36", unit: "%" }
      ]
    }
  },
  {
    slug: "cohort-cumulative-ltv-payback-curve",
    term: "Cohort Cumulative Gross-Margin LTV Curve",
    aka: ["cumulative margin per customer", "LTV payback curve", "empirical LTV curve", "cohort gross profit curve"],
    domain: "customer-segmentation-churn-clv",
    short: "Plot cumulative gross margin per acquired customer by month; payback is where it crosses CAC.",
    definition: "A cumulative gross-margin LTV curve sums, for each acquisition cohort, the gross profit generated through each month and divides it by the number of customers originally acquired, so churned customers stay in the denominator. Overlaying fully loaded CAC per acquired customer turns the curve into a payback chart: the crossing month is empirical payback, and the slope after it shows how fast surplus accrues. Because it is observed rather than modeled, it exposes cohorts whose curves flatten before reaching CAC, which formula LTVs hide.",
    voiceLineage: {
      primaryVoice: "Peter Fader · CLV & Probabilistic Models",
      voiceId: "peter-fader",
      traditionNote: "Follows the customer-base audit habit of reading value cohort by cohort from observed transactions before trusting any model that extrapolates it."
    },
    typicalValues: [
      "Read at M1, M3, M6, M12 and M24 per acquisition cohort and channel",
      "Denominator = customers acquired in the cohort, never customers still active",
      "Payback month = first month cumulative margin per acquired customer ≥ fully loaded CAC"
    ],
    implementationNotes: [
      "Aggregate gross margin by cohort and months since acquisition, then take a cumulative sum within each cohort.",
      "Divide by the original cohort size so churn lowers the curve.",
      "Attach channel-level fully loaded CAC (media, sales and onboarding costs) to each cohort.",
      "Mark the partial latest month and do not extend young cohorts past observed months without a fitted model."
    ],
    antiPatterns: [
      "Dividing by surviving customers, which makes the curve rise as churners leave.",
      "Using revenue instead of gross margin.",
      "Comparing against media-only CAC.",
      "Blending channels whose payback months differ widely."
    ],
    triggerPhrases: [
      "cac payback by cohort",
      "when do we pay back cac",
      "cumulative ltv curve",
      "gross margin per customer over time",
      "payback month",
      "ltv by month since acquisition"
    ],
    companionTerms: ["ltv-to-cac-ratio-payback", "gross-margin-adjusted-clv", "cohort-retention"],
    relatedTerms: ["dcf-discounted-clv-wacc", "cohort-quality-degradation", "discount-hunter-adverse-selection"],
    promptRule: "Plot cumulative gross margin per originally acquired customer by cohort month and read payback where it crosses fully loaded CAC.",
    promptAvoid: "payback computed from surviving customers or revenue.",
    demoConfig: {
      archetype: "curve-slider-sim",
      caption: "Stylized cumulative margin per acquired customer for a cohort whose margin ramps as accounts grow. With CAC at half of lifetime margin, the marker is payback: 240 by month 9, while 90% of lifetime margin arrives only by month 17.8.",
      xLabel: "Months since acquisition",
      yLabel: "Cumulative gross margin per acquired customer",
      xRange: [0, 36],
      yRange: [0, 600],
      formulaId: "sigmoid-response",
      sliders: [
        { id: "ceiling", label: "Lifetime gross margin per acquired customer", min: 200, max: 600, step: 20, defaultValue: 480 },
        { id: "midpoint", label: "Payback month (margin = CAC at a 2:1 ratio)", min: 2, max: 24, step: 1, defaultValue: 9 },
        { id: "steepness", label: "Margin accrual speed", min: 0.1, max: 0.6, step: 0.05, defaultValue: 0.25 }
      ],
      presets: [
        { label: "Land-and-expand cohort", values: { midpoint: 9, steepness: 0.25 } },
        { label: "Slow-ramp cohort", values: { midpoint: 14, steepness: 0.25 } }
      ],
      readouts: [
        { id: "atMid", label: "Cumulative margin at payback (= CAC)" },
        { id: "x90", label: "Month 90% of lifetime margin is banked" }
      ]
    }
  },
  {
    slug: "non-contractual-lapsed-window-tuning",
    term: "Empirically Calibrated Lapsed-Customer Window",
    aka: ["lapse window calibration", "per-tier inactivity window", "buyer-cadence lapse rule", "inactivity cutoff backtest"],
    domain: "customer-segmentation-churn-clv",
    short: "Calibrate the lapsed cutoff per buying tier from purchase gaps, then backtest false lapses.",
    definition: "In a non-contractual business nobody announces churn, so a lapsed window is a classifier and should be calibrated like one: derive a candidate cutoff from a high percentile, typically the 90th, of observed inter-purchase gaps for each buying-frequency tier, then backtest how many flagged customers buy again. Gaps must come from a lookback long enough to contain slow buyers' full cycles, and the still-open gap since each customer's last order is right-censored, so dropping it biases the percentile low. Recalibrate when a tier's gap distribution shifts, because a window tuned on weekly buyers mislabels monthly buyers as lapsed.",
    voiceLineage: {
      primaryVoice: "Peter Fader · CLV & Probabilistic Models",
      voiceId: "peter-fader",
      traditionNote: "Comes from the non-contractual setting, where defection is latent and silence is only meaningful relative to each kind of customer's normal buying rhythm."
    },
    typicalValues: [
      "Candidate cutoff = p90 of closed inter-purchase gaps per frequency tier",
      "False-lapse rate = share flagged lapsed at date D who buy within the next cutoff-length window",
      "Lookback of several times the tier's p90 gap, so long cycles are observed"
    ],
    implementationNotes: [
      "Compute closed gaps with `LAG(order_date)` per customer and tag each customer's frequency tier from the prior year.",
      "Take `PERCENTILE_CONT(0.9)` per tier as the candidate cutoff and sweep 0.8–0.95 in the backtest.",
      "Choose the percentile whose false-lapse rate the CRM team accepts, and record it in versioned config.",
      "Re-run monthly and alert when a tier's gap distribution drifts."
    ],
    antiPatterns: [
      "Applying one window tuned on frequent buyers to every tier.",
      "Computing gaps only from customers with many orders, which drops slow buyers.",
      "Ignoring the open gap since each customer's last order.",
      "Never measuring how many lapsed-flagged customers come back on their own."
    ],
    triggerPhrases: [
      "how long until a customer is churned",
      "lapsed window per segment",
      "non-contractual churn definition",
      "silent churn threshold",
      "customers who stopped buying",
      "inactivity cutoff by segment"
    ],
    companionTerms: ["reactivation-lapsed-definition", "repeat-purchase-rate-interpurchase", "probability-alive-p-alive"],
    relatedTerms: ["contractual-vs-non-contractual", "bg-nbd-buy-til-you-die", "selection-bias-truncation", "rfm-segmentation"],
    promptRule: "Calibrate lapsed windows per frequency tier from p90 inter-purchase gaps and backtest the false-lapse rate before use.",
    promptAvoid: "one inactivity window for every tier, never backtested.",
    demoConfig: {
      archetype: "distribution-drift-lab",
      caption: "Closed gaps for the tier the window was tuned on: the 90th percentile falls at about 90 days. Shift one bin toward a slower tier and KS reaches 0.257, past the 0.15 alert, so that tier needs its own window.",
      metricLabel: "Days between consecutive orders",
      baselineBins: [2200, 2400, 1700, 1100, 1000, 500, 300, 150],
      binLabels: ["0–15", "15–30", "30–45", "45–60", "60–90", "90–120", "120–180", "180+"],
      sliders: [
        { id: "meanShift", label: "Slower-buying tier (bins)", min: 0, max: 2, step: 0.25, defaultValue: 0 },
        { id: "truncateAbove", label: "Long gaps cut by a short lookback (bins)", min: 0, max: 3, step: 1, defaultValue: 0 }
      ],
      toggles: [{ id: "showReference", label: "Show the tier the window was tuned on", defaultChecked: true }],
      statLabel: "KS",
      alertThreshold: 0.15
    }
  },
  {
    slug: "competing-risks-survival-analysis",
    term: "Competing Risks in Customer Survival",
    aka: ["competing risks", "cumulative incidence function", "cause-specific hazard", "Fine-Gray model"],
    domain: "customer-segmentation-churn-clv",
    short: "Model each exit type separately; 1 − Kaplan-Meier for one cause overstates its probability.",
    definition: "Competing risks arise when a customer can exit in several mutually exclusive ways, such as a voluntary cancel, an involuntary payment failure or a downgrade to a free plan, and one exit prevents the others from being observed. Treating other exits as censored and reporting 1 − Kaplan-Meier for one cause overstates that cause's probability, because it imagines that customers who already left could still cancel later. The cumulative incidence function gives the true probability of each exit by time t, cause-specific hazards show what drives each exit rate, and the Fine-Gray model regresses directly on cumulative incidence.",
    voiceLineage: {
      primaryVoice: "Peter Fader · CLV & Probabilistic Models",
      voiceId: "peter-fader",
      traditionNote: "Borrows the biostatistics of multiple failure types and applies it to customer duration models, where how a customer leaves matters as much as when."
    },
    typicalValues: [
      "2% monthly voluntary and 1.5% involuntary hazard: 1 − KM for cancels gives 21.5% by month 12; the cumulative incidence is 19.9%",
      "Cumulative incidences across causes sum to 1 − overall survival",
      "Cause-specific Cox models explain drivers; Fine-Gray predicts the risk of one exit type"
    ],
    implementationNotes: [
      "Record exit type and exit date per customer, with active customers censored at the analysis date.",
      "Estimate cumulative incidence per cause with lifelines `AalenJohansenFitter` or R `cmprsk::cuminc`.",
      "Fit cause-specific Cox models for the drivers of each exit type.",
      "Report exit probabilities by cause at fixed horizons that sum to total churn."
    ],
    antiPatterns: [
      "Lumping cancels, card failures and downgrades into one hazard curve.",
      "Reporting 1 − KM per cause, so cause shares add up to more than total churn.",
      "Censoring involuntary exits when estimating the probability of voluntary churn.",
      "Interpreting Fine-Gray coefficients as effects on the cause-specific hazard."
    ],
    triggerPhrases: [
      "churn by reason over time",
      "multiple churn types survival",
      "voluntary and involuntary churn curves",
      "probability of cancel vs payment failure",
      "survival analysis with different exit reasons",
      "competing risks churn"
    ],
    companionTerms: ["kaplan-meier-survival-curve", "voluntary-vs-involuntary-churn", "cox-proportional-hazards"],
    relatedTerms: ["payment-retry-smart-dunning-schedule", "survivorship-bias", "early-life-vs-steady-state-churn"],
    promptRule: "Estimate cumulative incidence per exit type, with cause-specific hazards for drivers, instead of 1 − Kaplan-Meier per cause.",
    promptAvoid: "other exit types treated as censored when estimating one exit's probability.",
    demoConfig: {
      archetype: "curve-slider-sim",
      caption: "With both exit types active, 65.2% are still subscribed at month 12. The cancel-only curve keeps 78.5% because it treats card-failure leavers as still at risk, so 1 − 78.5% overstates cancellations.",
      xLabel: "Months since subscription start",
      yLabel: "% still subscribed",
      xRange: [0, 24],
      yRange: [0, 100],
      formulaId: "exponential-decay",
      sliders: [
        { id: "churn", label: "Monthly exit hazard", min: 0.5, max: 8, step: 0.25, defaultValue: 3.5, unit: "%" }
      ],
      presets: [
        { label: "All exits (2% cancel + 1.5% card failure)", values: { churn: 3.5 } },
        { label: "Cancels only, card failures censored", values: { churn: 2 } }
      ],
      readouts: [
        { id: "logoAt12", label: "Still subscribed at month 12", unit: "%" },
        { id: "halfLife", label: "Months until half have exited" }
      ]
    }
  },
  {
    slug: "customer-equity-portfolio-valuation",
    term: "Customer Equity & Acquisition-vs-Retention Allocation",
    aka: ["customer equity", "customer base valuation", "residual CLV of the base", "retention vs acquisition budget"],
    domain: "customer-segmentation-churn-clv",
    short: "Value the base as the sum of residual CLVs, then fund the next dollar where equity rises most.",
    definition: "Customer equity is the sum of residual lifetime value across all current customers, optionally plus the expected value of customers yet to be acquired, which turns the customer base into an asset that can be valued and tracked over time. Expressed this way, retention and acquisition spend compete on one unit: incremental customer equity per dollar. Retention money belongs only where uplift-tested saves add residual CLV, acquisition money only where new-customer CLV exceeds CAC, and the split shifts at the margin until the next dollar returns the same in both.",
    voiceLineage: {
      primaryVoice: "Peter Fader · CLV & Probabilistic Models",
      voiceId: "peter-fader",
      traditionNote: "Follows customer-based corporate valuation, which values a firm by summing the expected future margin of its current and future customers."
    },
    typicalValues: [
      "Customer equity = Σ over active customers of residual CLV (future margin only, discounted)",
      "Retention dollar value = incremental saves × residual CLV of the saved segment − offer cost",
      "Acquisition dollar value = customers acquired × expected new-customer CLV − spend"
    ],
    implementationNotes: [
      "Score every active customer with a residual CLV model (BG/NBD with Gamma-Gamma, or survival × margin).",
      "Roll residual CLV up by lifecycle segment and track customer equity quarter over quarter.",
      "Estimate incremental saves from randomized retention holdouts, not from observed retention.",
      "Allocate budget in tranches and re-estimate marginal returns after each tranche."
    ],
    antiPatterns: [
      "Comparing retention ROI from observed retention against acquisition ROI from incrementality tests.",
      "Including margin already earned in residual CLV.",
      "Funding retention for customers whose residual CLV is below the offer cost.",
      "Judging base health by customer counts instead of customer equity."
    ],
    triggerPhrases: [
      "what is our customer base worth",
      "retention vs acquisition budget",
      "where to spend the next dollar",
      "value of existing customers",
      "should we spend on retention or acquisition",
      "customer equity"
    ],
    companionTerms: ["gross-margin-adjusted-clv", "churn-propensity-vs-uplift", "customer-base-audit"],
    relatedTerms: ["dcf-discounted-clv-wacc", "ltv-to-cac-ratio-payback", "bg-nbd-buy-til-you-die", "uplift-qini-auuc-evaluation"],
    promptRule: "Value the base as summed residual CLV and allocate retention and acquisition spend by incremental equity per dollar.",
    promptAvoid: "retention budgets justified by observed rather than incremental retention.",
    demoConfig: {
      archetype: "tree-hierarchy-split",
      caption: "Illustrative base of 55,000 customers. The first view values the base; the next two compare where an extra $1.00M adds the most equity, and splitting by marginal return beats either all-in option.",
      modes: [
        {
          id: "base",
          label: "Residual CLV of the base",
          root: {
            label: "Customer equity of the active base",
            value: "$41.02M",
            children: [
              { label: "Champions", value: "$19.20M", badge: "8,000 × $2,400" },
              { label: "Loyal", value: "$13.00M", badge: "20,000 × $650" },
              { label: "At risk", value: "$5.70M", badge: "15,000 × $380" },
              { label: "New, first 90 days", value: "$3.12M", badge: "12,000 × $260" }
            ]
          },
          reconciliationNote: "19.20 + 13.00 + 5.70 + 3.12 = $41.02M; champions are 15% of customers and hold 47% of customer equity."
        },
        {
          id: "allin",
          label: "Next $1.00M, all-in",
          root: {
            label: "Next $1.00M of spend",
            value: "net equity added",
            children: [
              {
                label: "All to acquisition",
                value: "+$0.30M net",
                children: [
                  { label: "2,500 customers at $400 CAC", value: "$1.00M spent" },
                  { label: "× $520 expected new-customer CLV", value: "$1.30M equity" }
                ]
              },
              {
                label: "All to retention offers",
                value: "+$0.14M net",
                children: [
                  { label: "12,500 at-risk offers at $80", value: "$1.00M spent" },
                  { label: "3,000 incremental saves (24% uplift) × $380", value: "$1.14M equity" }
                ]
              }
            ]
          },
          reconciliationNote: "Acquisition: 1.30 − 1.00 = +$0.30M. Retention: 1.14 − 1.00 = +$0.14M, because offers to the average at-risk customer save few."
        },
        {
          id: "split",
          label: "Next $1.00M, split at the margin",
          root: {
            label: "Next $1.00M split by marginal return",
            value: "+$0.505M net",
            children: [
              {
                label: "Retention, top-uplift half only",
                value: "+$0.355M net",
                children: [
                  { label: "6,250 offers at $80", value: "$0.50M spent" },
                  { label: "2,250 saves (36% uplift) × $380", value: "$0.855M equity" }
                ]
              },
              {
                label: "Acquisition with the rest",
                value: "+$0.15M net",
                children: [
                  { label: "1,250 customers at $400 CAC", value: "$0.50M spent" },
                  { label: "× $520 expected new-customer CLV", value: "$0.65M equity" }
                ]
              }
            ]
          },
          reconciliationNote: "0.355 + 0.15 = +$0.505M, more than either all-in option: the top-uplift half saves 36% versus 12% in the bottom half (24% average)."
        }
      ]
    }
  },
  {
    slug: "behavioral-vs-demographic-segmentation",
    term: "Behavioral vs. Demographic/Firmographic Segmentation",
    aka: ["behavioral segmentation", "demographic segmentation", "firmographic segmentation", "needs-based vs behavioral segments"],
    domain: "customer-segmentation-churn-clv",
    short: "Segment existing customers on what they do and what they earn you, not on who they seem to be.",
    definition: "Behavioral segmentation groups customers by observed actions such as purchase cadence, recency, category mix, channel and margin, while demographic and firmographic segmentation groups them by descriptors such as age, region, company size or industry. For customers with transaction history, behavior usually predicts future value and response better than descriptors, which often vary more within a segment than between segments. Descriptors still earn a place where behavior does not yet exist, for prospects and first-order customers, and for routing such as territories or compliance rules.",
    voiceLineage: {
      primaryVoice: "Peter Fader · Segmentation Pitfalls",
      voiceId: "peter-fader",
      traditionNote: "Reflects the customer-base analysis principle that past buying behavior is the strongest available predictor of future buying behavior, ahead of who the customer appears to be."
    },
    typicalValues: [
      "Customers with 2+ orders: lead with behavioral features (RFM, cadence, margin, category breadth)",
      "Prospects and first-order customers: firmographic or acquisition-source features until behavior accrues",
      "Judge a segmentation by how well it separates future 12-month margin on a holdout, not by how intuitive it sounds"
    ],
    implementationNotes: [
      "Build behavioral features from orders and events over a fixed lookback window.",
      "Compare behavioral and demographic segmentations on out-of-time future margin and campaign response.",
      "Use descriptors as cold-start features and move customers to behavioral segments once history exists.",
      "Document which segmentation drives which decision."
    ],
    antiPatterns: [
      "Building marketing segments on age and region when two years of purchase history exist.",
      "Labeling clusters with demographic personas that the clustering features never used.",
      "Assuming company size predicts expansion without checking usage.",
      "Using protected attributes for targeting or pricing decisions."
    ],
    triggerPhrases: [
      "how should we segment customers",
      "customer segmentation by age and income",
      "firmographic segments",
      "segment customers by behavior",
      "b2b account segmentation",
      "demographics vs behavior for targeting"
    ],
    companionTerms: ["rfm-segmentation", "clustering-kmeans-behavioral", "actionable-segment-activation-test"],
    relatedTerms: ["customer-base-audit", "segment-stability-migration", "cluster-stability-bootstrap-ari"],
    promptRule: "Segment customers with history on behavioral and margin features; use descriptors only for cold start and routing.",
    promptAvoid: "demographic personas used where purchase history exists.",
    demoConfig: {
      archetype: "architecture-tradeoff-dial",
      caption: "Scores are judgment calls on a 0–100 scale. Behavior wins wherever purchase or usage history exists; descriptors win only before it does, and B2B planning usually needs both.",
      axes: ["Predicts future value", "Available before first purchase", "Actionable in CRM", "Stable month to month", "Easy to explain"],
      options: [
        { id: "behavioral", label: "Behavioral (RFM, cadence, margin)", scores: [90, 10, 85, 60, 70], bestFor: "Existing customers with purchase or usage history", avoidWhen: "Most of the base has no history yet" },
        { id: "demographic", label: "Demographic or firmographic", scores: [30, 90, 50, 95, 90], bestFor: "Prospect targeting and cold start", avoidWhen: "History exists and value prediction matters" },
        { id: "hybrid", label: "Hybrid: descriptors, then behavior", scores: [80, 70, 80, 70, 60], bestFor: "Mixed bases where new customers lack history", avoidWhen: "The team cannot maintain two feature sets" },
        { id: "needs", label: "Needs or attitudinal (survey)", scores: [55, 40, 45, 50, 75], bestFor: "Positioning and messaging research", avoidWhen: "Every customer must be assigned a segment in the CRM" }
      ],
      presets: [
        { id: "repeat", label: "Repeat-buyer marketing", recommendedOptionId: "behavioral", rationale: "Purchase history predicts margin and response; descriptors add little once it exists." },
        { id: "prospects", label: "Prospect and first-order targeting", recommendedOptionId: "demographic", rationale: "No behavior exists yet, so firmographic or acquisition-source features are what is available." },
        { id: "b2b", label: "B2B account planning", recommendedOptionId: "hybrid", rationale: "Firmographics route territory and size while usage behavior predicts expansion and churn." }
      ]
    }
  },
  {
    slug: "cluster-stability-bootstrap-ari",
    term: "Cluster Stability & Adjusted Rand Index (ARI)",
    aka: ["cluster stability", "bootstrap clustering stability", "adjusted rand index", "clusterboot Jaccard"],
    domain: "customer-segmentation-churn-clv",
    short: "Refit clusters on bootstrap resamples and keep segments only if assignments reproduce.",
    definition: "Cluster stability asks whether a segmentation would reappear if the data were resampled, by refitting k-means or a Gaussian mixture on bootstrap samples and comparing assignments with the original fit. The adjusted Rand index scores whole-partition agreement corrected for chance (1 is identical, about 0 is random), and Hennig's clusterwise Jaccard check flags individual segments that dissolve. Internal scores such as silhouette can rise while stability falls, for example when raw spend lets whales form tiny isolated clusters, so stability is checked alongside them before segments ship.",
    voiceLineage: {
      primaryVoice: "Andrew Ng · Segmentation Pitfalls",
      voiceId: "andrew-ng",
      traditionNote: "Applies the machine-learning discipline of validating a model's output on resampled data before trusting it, here to unsupervised segments that have no labels to score against."
    },
    typicalValues: [
      "fpc clusterboot guidance: mean Jaccard ≥ 0.75 stable, 0.6–0.75 pattern only, below 0.6 not trusted, ≤ 0.5 dissolved",
      "B = 100 bootstrap resamples, the clusterboot default",
      "Prefer the most stable k the business can act on over the k with the best silhouette"
    ],
    implementationNotes: [
      "Fix preprocessing (log, standardize) before resampling so it is part of what is tested.",
      "For each k, refit on 100 bootstrap samples and compute `sklearn.metrics.adjusted_rand_score` on the customers shared with the original fit.",
      "Run per-cluster Jaccard with `fpc::clusterboot` to find which segments dissolve.",
      "Re-check stability on a later time window before naming segments."
    ],
    antiPatterns: [
      "Choosing k from the elbow plot or silhouette alone.",
      "Running k-means once with one seed and shipping the labels.",
      "Comparing cluster labels across runs without matching them, since labels are arbitrary.",
      "Reporting average stability while one large segment dissolves."
    ],
    triggerPhrases: [
      "are my customer segments real",
      "how many clusters",
      "kmeans gives different results each run",
      "validate customer clusters",
      "choose k for segmentation",
      "segments change every time"
    ],
    companionTerms: ["clustering-kmeans-behavioral", "feature-scaling-skew-clustering"],
    relatedTerms: ["segment-stability-migration", "behavioral-vs-demographic-segmentation", "actionable-segment-activation-test", "rfm-segmentation"],
    promptRule: "Validate customer clusters with bootstrap refits (ARI and per-cluster Jaccard) before naming or activating segments.",
    promptAvoid: "k chosen from silhouette or the elbow alone with a single k-means run.",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "Illustrative bootstrap results for five choices of k. On raw dollars silhouette rises with k while every k has a segment below 0.6 Jaccard; after log and standardization k = 4 is stable (ARI 0.91, worst Jaccard 0.86).",
      rowLabels: ["k = 3", "k = 4", "k = 5", "k = 6", "k = 8"],
      colLabels: ["Mean ARI (100 bootstraps)", "Worst-cluster Jaccard", "Silhouette"],
      colorScale: "sequential",
      modes: [
        {
          id: "raw",
          label: "Raw dollars and counts",
          cells: [
            [{ value: 0.71, display: "0.71", detail: "Raw dollars and counts, k = 3: mean ARI 0.71 between the original fit and 100 bootstrap refits" }, { value: 0.52, display: "0.52", detail: "Raw dollars and counts, k = 3: least stable segment has mean Jaccard 0.52 (below 0.6, do not trust)", state: "warn" }, { value: 0.58, display: "0.58", detail: "Raw dollars and counts, k = 3: average silhouette 0.58" }],
            [{ value: 0.55, display: "0.55", detail: "Raw dollars and counts, k = 4: mean ARI 0.55 between the original fit and 100 bootstrap refits" }, { value: 0.38, display: "0.38", detail: "Raw dollars and counts, k = 4: least stable segment has mean Jaccard 0.38 (below 0.6, do not trust)", state: "warn" }, { value: 0.61, display: "0.61", detail: "Raw dollars and counts, k = 4: average silhouette 0.61" }],
            [{ value: 0.48, display: "0.48", detail: "Raw dollars and counts, k = 5: mean ARI 0.48 between the original fit and 100 bootstrap refits" }, { value: 0.31, display: "0.31", detail: "Raw dollars and counts, k = 5: least stable segment has mean Jaccard 0.31 (below 0.6, do not trust)", state: "warn" }, { value: 0.63, display: "0.63", detail: "Raw dollars and counts, k = 5: average silhouette 0.63" }],
            [{ value: 0.44, display: "0.44", detail: "Raw dollars and counts, k = 6: mean ARI 0.44 between the original fit and 100 bootstrap refits" }, { value: 0.22, display: "0.22", detail: "Raw dollars and counts, k = 6: least stable segment has mean Jaccard 0.22 (below 0.6, do not trust)", state: "warn" }, { value: 0.64, display: "0.64", detail: "Raw dollars and counts, k = 6: average silhouette 0.64" }],
            [{ value: 0.39, display: "0.39", detail: "Raw dollars and counts, k = 8: mean ARI 0.39 between the original fit and 100 bootstrap refits" }, { value: 0.18, display: "0.18", detail: "Raw dollars and counts, k = 8: least stable segment has mean Jaccard 0.18 (below 0.6, do not trust)", state: "warn" }, { value: 0.66, display: "0.66", detail: "Raw dollars and counts, k = 8: average silhouette 0.66" }]
          ],
          summaryReadout: { label: "Most stable k", value: "None: a segment dissolves at every k" }
        },
        {
          id: "log",
          label: "Log and standardized",
          cells: [
            [{ value: 0.88, display: "0.88", detail: "Log and standardized, k = 3: mean ARI 0.88 between the original fit and 100 bootstrap refits" }, { value: 0.81, display: "0.81", detail: "Log and standardized, k = 3: least stable segment has mean Jaccard 0.81" }, { value: 0.34, display: "0.34", detail: "Log and standardized, k = 3: average silhouette 0.34" }],
            [{ value: 0.91, display: "0.91", detail: "Log and standardized, k = 4: mean ARI 0.91 between the original fit and 100 bootstrap refits", state: "active" }, { value: 0.86, display: "0.86", detail: "Log and standardized, k = 4: least stable segment has mean Jaccard 0.86", state: "active" }, { value: 0.37, display: "0.37", detail: "Log and standardized, k = 4: average silhouette 0.37", state: "active" }],
            [{ value: 0.74, display: "0.74", detail: "Log and standardized, k = 5: mean ARI 0.74 between the original fit and 100 bootstrap refits" }, { value: 0.58, display: "0.58", detail: "Log and standardized, k = 5: least stable segment has mean Jaccard 0.58 (below 0.6, do not trust)", state: "warn" }, { value: 0.36, display: "0.36", detail: "Log and standardized, k = 5: average silhouette 0.36" }],
            [{ value: 0.62, display: "0.62", detail: "Log and standardized, k = 6: mean ARI 0.62 between the original fit and 100 bootstrap refits" }, { value: 0.44, display: "0.44", detail: "Log and standardized, k = 6: least stable segment has mean Jaccard 0.44 (below 0.6, do not trust)", state: "warn" }, { value: 0.33, display: "0.33", detail: "Log and standardized, k = 6: average silhouette 0.33" }],
            [{ value: 0.51, display: "0.51", detail: "Log and standardized, k = 8: mean ARI 0.51 between the original fit and 100 bootstrap refits" }, { value: 0.35, display: "0.35", detail: "Log and standardized, k = 8: least stable segment has mean Jaccard 0.35 (below 0.6, do not trust)", state: "warn" }, { value: 0.3, display: "0.30", detail: "Log and standardized, k = 8: average silhouette 0.30" }]
          ],
          summaryReadout: { label: "Most stable k", value: "k = 4 (ARI 0.91, worst Jaccard 0.86)" }
        }
      ]
    }
  },
  {
    slug: "feature-scaling-skew-clustering",
    term: "Log-Transform & Scaling Before Distance Clustering",
    aka: ["log transform before clustering", "feature scaling for k-means", "robust scaling", "skewed spend features"],
    domain: "customer-segmentation-churn-clv",
    short: "Log and standardize skewed features so raw dollars don't swamp order counts in distances.",
    definition: "Distance-based methods such as k-means and hierarchical clustering weight each feature by its numeric range, so annual spend from 0 to 50,000 contributes millions of times more to squared Euclidean distance than order count from 1 to 20. A log transform such as log1p compresses the right tail so whales stop defining their own clusters, and standardizing each feature afterwards gives every feature comparable influence. Without both steps the clusters are effectively spend bands, however many behavioral features were supplied.",
    voiceLineage: {
      primaryVoice: "Andrew Ng · Segmentation Pitfalls",
      voiceId: "andrew-ng",
      traditionNote: "Carries the machine-learning fundamentals of feature normalization into customer clustering, where an unscaled feature silently decides the geometry of every distance."
    },
    typicalValues: [
      "Range check: spend 0–50,000 vs orders 1–20 gives spend about 7 million times the squared-distance weight",
      "log1p for money and counts that include zeros, then z-score or robust (median and IQR) scaling",
      "Winsorize at a high percentile when a log alone leaves extreme values"
    ],
    implementationNotes: [
      "Inspect skew per feature and apply log1p to heavily right-skewed money or count features.",
      "Standardize with `StandardScaler` or `RobustScaler` fitted on the training window and reused at scoring time.",
      "Check each feature's contribution to cluster separation after scaling.",
      "Store the transform pipeline with the model so new customers are scored identically."
    ],
    antiPatterns: [
      "Running k-means on raw dollars and counts together.",
      "Standardizing without logging, so whales still sit many standard deviations out.",
      "Fitting the scaler on full history, then scoring new data with a different scaler.",
      "Reading centroids in transformed units without back-transforming them."
    ],
    triggerPhrases: [
      "kmeans clusters are just spend bands",
      "clustering dominated by revenue",
      "should i scale features before kmeans",
      "skewed features clustering",
      "whales in their own cluster",
      "normalize customer features"
    ],
    companionTerms: ["clustering-kmeans-behavioral", "cluster-stability-bootstrap-ari"],
    relatedTerms: ["customer-heterogeneity-whale", "mean-vs-median-skewed", "rfm-segmentation", "box-cox-variance-stabilization"],
    promptRule: "Log-transform skewed money and count features and standardize all features before distance-based clustering.",
    promptAvoid: "k-means on raw dollars mixed with counts.",
    demoConfig: {
      archetype: "distribution-drift-lab",
      caption: "Spend on log-spaced bins, as log1p sees it. Tripling the whale bins moves the mean, which is what pulls a k-means centroid, only 9.8%, under the 10% alert; skew left in the feature pushes it past the alert fast.",
      metricLabel: "Annual spend after log1p (log-spaced bins)",
      baselineBins: [300, 900, 1800, 2400, 2100, 1300, 600, 200],
      binLabels: ["<30", "30–100", "100–300", "300–1k", "1k–3k", "3k–10k", "10k–30k", "30k+"],
      sliders: [
        { id: "tailInflate", label: "Extra whales in the top two bins", min: 0, max: 1.5, step: 0.25, defaultValue: 0 },
        { id: "skew", label: "Right skew left after the transform", min: 0, max: 6, step: 1, defaultValue: 0 }
      ],
      toggles: [{ id: "showReference", label: "Show the transformed baseline", defaultChecked: true }],
      statLabel: "Mean Shift %",
      alertThreshold: 10
    }
  },
  {
    slug: "decile-concentration-lorenz-gini",
    term: "Revenue Concentration Curve (Lorenz / Gini / 80-20)",
    aka: ["Lorenz curve", "Gini coefficient", "80/20 rule", "revenue concentration", "top 20% share"],
    domain: "customer-segmentation-churn-clv",
    short: "Rank customers by margin and measure what share the top 1%, 5% and 20% contribute.",
    definition: "A concentration curve ranks customers from highest to lowest margin and plots cumulative share of margin against cumulative share of customers, so the top-20% point answers the 80/20 question directly. The Gini coefficient is twice the area between the curve and the equality diagonal, from 0 when every customer contributes equally to near 1 when a few customers supply almost everything. Reading the 1%, 5% and 20% points sizes VIP service tiers and concentration risk, and computing it on margin rather than revenue avoids crediting customers who buy a lot but cost more to serve.",
    voiceLineage: {
      primaryVoice: "Peter Fader · Segmentation Pitfalls",
      voiceId: "peter-fader",
      traditionNote: "Puts the customer-base audit's concentration lens into the economist's inequality measures, so the skew in customer value is quantified rather than assumed."
    },
    typicalValues: [
      "Read the top 1%, 5%, 10% and 20% shares, not one 80/20 headline",
      "Gini = 1 − 2 × area under the ascending Lorenz curve (trapezoid rule on percentiles)",
      "Compute on gross margin after returns; revenue concentration usually differs",
      "Use a 12-month window so one-off large orders do not dominate the top"
    ],
    implementationNotes: [
      "Aggregate 12-month gross margin per customer, keeping zero-margin and negative-margin customers.",
      "Rank with `NTILE(100) OVER (ORDER BY margin DESC)` and cumulative-sum margin by percentile.",
      "Compute Gini with the trapezoid rule on the cumulative shares.",
      "Track the top-5% share and Gini over time and by acquisition cohort."
    ],
    antiPatterns: [
      "Quoting 80/20 without measuring it.",
      "Dropping negative-margin customers, which hides the tail that destroys value.",
      "Measuring concentration on one month, where a few large orders inflate the top.",
      "Building VIP tiers from revenue rank when margin rank differs."
    ],
    triggerPhrases: [
      "what share of revenue comes from top customers",
      "80 20 customers",
      "customer concentration",
      "gini coefficient customers",
      "how concentrated is revenue",
      "top 1% of customers"
    ],
    companionTerms: ["customer-heterogeneity-whale", "customer-base-audit"],
    relatedTerms: ["rfm-segmentation", "mean-vs-median-skewed", "customer-equity-portfolio-valuation", "behavioral-vs-demographic-segmentation"],
    promptRule: "Measure margin concentration at the top 1%, 5%, 10% and 20% of customers plus a Gini, keeping negative-margin customers.",
    promptAvoid: "an assumed 80/20 split or revenue-only concentration.",
    demoConfig: {
      archetype: "curve-slider-sim",
      caption: "Stylized lognormal concentration curve; the marker is the top-X% cut. The concentrated base gets 84.2% of margin from its top 20% and needs 43.2% of customers for 95%; the flatter base gets 39.0% from its top 20%.",
      xLabel: "Top % of customers by margin",
      yLabel: "% of total margin",
      xRange: [0, 100],
      yRange: [0, 100],
      formulaId: "lateness-cdf",
      sliders: [
        { id: "medianLag", label: "Customer share that supplies half the margin", min: 1, max: 30, step: 0.5, defaultValue: 6, unit: "%" },
        { id: "spread", label: "Spend inequality (lognormal σ)", min: 0.4, max: 2.5, step: 0.1, defaultValue: 1.2 },
        { id: "watermark", label: "Read at the top X% of customers", min: 1, max: 50, step: 1, defaultValue: 20, unit: "%" }
      ],
      presets: [
        { label: "Concentrated base", values: { medianLag: 6, spread: 1.2, watermark: 20 } },
        { label: "Flatter base", values: { medianLag: 25, spread: 0.8, watermark: 20 } }
      ],
      readouts: [
        { id: "completeness", label: "Margin share of the top X%", unit: "%" },
        { id: "delayFor95", label: "Customer share needed for 95% of margin", unit: "%" }
      ]
    }
  },
  {
    slug: "rfm-quintile-tie-breaking",
    term: "RFM Quantile Tie-Breaking (One-Time Buyer Mass)",
    aka: ["NTILE ties", "RFM frequency ties", "one-time buyer mass", "business-threshold RFM bins"],
    domain: "customer-segmentation-churn-clv",
    short: "NTILE splits tied one-time buyers across quintiles; bin frequency by explicit thresholds.",
    definition: "When most customers share the same frequency, typically one order, `NTILE(5)` still puts 20% of rows in each bucket, so identical one-time buyers land in F1, F2, F3 and part of F4 depending on arbitrary row order. The resulting scores are unstable between runs and meaningless within the tie, and segments built on them mix one-time buyers with repeat buyers. Frequency, and often monetary value, should be binned with explicit business thresholds or tie-aware ranks so that equal values always get equal scores.",
    voiceLineage: {
      primaryVoice: "Peter Fader · Segmentation Pitfalls",
      voiceId: "peter-fader",
      traditionNote: "Follows the customer-base audit's attention to the one-time buyer mass, which dominates most transaction logs and breaks any scoring scheme that assumes evenly spread values."
    },
    typicalValues: [
      "If one frequency value holds more than 20% of customers, NTILE quintiles will split it",
      "Frequency bins such as 1, 2, 3, 4–5 and 6+ orders, set with the business",
      "`PERCENT_RANK()` or `DENSE_RANK()` keep ties together but can leave quintiles empty"
    ],
    implementationNotes: [
      "Profile the distinct values of frequency and monetary value before choosing a binning method.",
      "Replace `NTILE(5)` on frequency with a `CASE` on order-count thresholds agreed with marketing.",
      "Keep quantile scoring for continuous fields such as recency days, with deterministic tie handling.",
      "Add a data test that customers with equal frequency always receive equal F scores."
    ],
    antiPatterns: [
      "Scoring frequency with `NTILE(5)` when most customers bought once.",
      "Relying on unspecified row order inside a tie.",
      "Comparing F-score segments over time when the tie split changes every run.",
      "Treating F3 one-time buyers as more loyal than F1 one-time buyers."
    ],
    triggerPhrases: [
      "rfm scores look random",
      "ntile frequency rfm",
      "most customers have one order",
      "rfm segments unstable",
      "rfm frequency bins",
      "one-time buyers rfm"
    ],
    companionTerms: ["rfm-segmentation", "zero-order-prospect-vs-buyer"],
    relatedTerms: ["customer-base-audit", "repeat-purchase-rate-interpurchase", "segment-stability-migration"],
    promptRule: "Bin RFM frequency with explicit order-count thresholds so tied customers always share a score.",
    promptAvoid: "NTILE quintiles on frequency when one value dominates.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "10,000 customers, 65% with one order. NTILE spreads identical one-time buyers over F1–F4, PERCENT_RANK keeps ties together but leaves F2 and F3 empty, and explicit order-count thresholds give stable bins.",
      leftTable: {
        name: "customers_by_frequency",
        columns: ["order_count", "customers"],
        rows: [[1, 6500], [2, 1500], [3, 800], ["4–5", 700], ["6+", 500]]
      },
      modes: [
        {
          id: "ntile",
          label: "NTILE(5)",
          sqlSnippet: "SELECT customer_id,\n       NTILE(5) OVER (ORDER BY order_count) AS f_score\nFROM customers;",
          outputColumns: ["f_score", "order_count range", "customers"],
          outputRows: [[1, "1", 2000], [2, "1", 2000], [3, "1", 2000], [4, "1–2", 2000], [5, "3–6+", 2000]],
          status: "error",
          metricReadout: { label: "One-time buyers split across", value: "4 F scores", delta: "identical customers, different scores" },
          highlightRows: [0, 1, 2, 3]
        },
        {
          id: "percentrank",
          label: "PERCENT_RANK buckets",
          sqlSnippet: "SELECT customer_id,\n       LEAST(5, 1 + FLOOR(5 * PERCENT_RANK() OVER (ORDER BY order_count))) AS f_score\nFROM customers;",
          outputColumns: ["f_score", "order_count range", "customers"],
          outputRows: [[1, "1", 6500], [2, "none", 0], [3, "none", 0], [4, "2", 1500], [5, "3–6+", 2000]],
          status: "warn",
          metricReadout: { label: "Empty F buckets", value: "2 of 5", delta: "ties respected, scale broken" },
          highlightRows: [1, 2]
        },
        {
          id: "thresholds",
          label: "Explicit thresholds",
          sqlSnippet: "SELECT customer_id,\n       CASE WHEN order_count = 1 THEN 1\n            WHEN order_count = 2 THEN 2\n            WHEN order_count = 3 THEN 3\n            WHEN order_count <= 5 THEN 4\n            ELSE 5 END AS f_score\nFROM customers;",
          outputColumns: ["f_score", "order_count range", "customers"],
          outputRows: [[1, "1", 6500], [2, "2", 1500], [3, "3", 800], [4, "4–5", 700], [5, "6+", 500]],
          status: "ok",
          metricReadout: { label: "One-time buyers split across", value: "1 F score" }
        }
      ]
    }
  },
  {
    slug: "actionable-segment-activation-test",
    term: "Segment Actionability & Channel-Differentiation Test",
    aka: ["segment actionability", "vanity personas", "segment activation test", "actionable segmentation criteria"],
    domain: "customer-segmentation-churn-clv",
    short: "Keep a segment only if it gets a different offer, cadence or channel and responds differently.",
    definition: "A segment earns its place only if the business will treat it differently, with its own offer, message cadence, channel or product experience, and if that treatment changes its response compared with treating everyone the same. The test has four parts: the segment is identifiable in the data used for activation, large enough to justify separate treatment, mapped to a concrete action, and shown in a holdout to respond differently. Personas that pass on narrative appeal but fail these checks add reporting overhead without changing any decision.",
    voiceLineage: {
      primaryVoice: "Peter Fader · Segmentation Pitfalls",
      voiceId: "peter-fader",
      traditionNote: "Follows customer-centric practice, where segments exist to allocate different treatment and resources to customers, not to describe them."
    },
    typicalValues: [
      "Four checks per segment: identifiable, substantial, mapped to a distinct action, differential response in a holdout",
      "Merge segments that receive the same treatment",
      "Re-test segments that have not changed a decision in two planning cycles"
    ],
    implementationNotes: [
      "List each proposed segment with the action it triggers and the system that will execute it.",
      "Confirm the CRM or ad platform can select the segment from available fields.",
      "Run a segment × treatment holdout to show the tailored action beats the default for that segment.",
      "Retire segments whose response does not differ."
    ],
    antiPatterns: [
      "Shipping personas defined by survey attitudes that cannot be matched to CRM records.",
      "Creating ten segments that all receive the same email.",
      "Judging a segmentation by how vivid the persona descriptions are.",
      "Never testing whether tailored treatment beats the default."
    ],
    triggerPhrases: [
      "are these segments useful",
      "what do we do with these segments",
      "segments nobody uses",
      "make segmentation actionable",
      "too many customer segments",
      "personas not driving decisions"
    ],
    companionTerms: ["behavioral-vs-demographic-segmentation", "rfm-segmentation"],
    relatedTerms: ["cluster-stability-bootstrap-ari", "churn-propensity-vs-uplift", "customer-base-audit"],
    promptRule: "Accept a segment only if it is identifiable, substantial, mapped to a distinct action and shown in a holdout to respond differently.",
    promptAvoid: "personas judged on narrative appeal alone.",
    demoConfig: {
      archetype: "eval-rubric-grader",
      caption: "Proposed segments graded on the four actionability checks. A judge that rewards a compelling description passes the survey persona; the human audit fails it because it cannot be selected in the CRM or shown to respond differently.",
      cases: [
        {
          id: "eco-explorers",
          prompt: "Grade proposed segment: Eco-Conscious Explorers (18% of buyers), defined from an attitudes survey.",
          outputExcerpt: "action: sustainability-themed newsletter · selectable in CRM: survey respondents only · holdout: none",
          rubricChecks: [
            { criterion: "Identifiable in activation data", humanPass: false, judgePass: true, failureMode: "Only survey respondents can be matched; the rest of the segment is invisible to the CRM" },
            { criterion: "Large enough to justify separate treatment", humanPass: true, judgePass: true },
            { criterion: "Mapped to a distinct action", humanPass: true, judgePass: true },
            { criterion: "Responds differently in a holdout", humanPass: false, judgePass: true, failureMode: "Judge accepted a plausible story with no test" }
          ]
        },
        {
          id: "lapsing-replenishers",
          prompt: "Grade proposed segment: Lapsing replenishers, 2+ orders and now past 1.5× their usual reorder gap (9% of buyers).",
          outputExcerpt: "action: reorder reminder with refill bundle · selectable in CRM: yes · holdout: +3.1 pp reorder rate vs the generic email",
          rubricChecks: [
            { criterion: "Identifiable in activation data", humanPass: true, judgePass: true },
            { criterion: "Large enough to justify separate treatment", humanPass: true, judgePass: true },
            { criterion: "Mapped to a distinct action", humanPass: true, judgePass: true },
            { criterion: "Responds differently in a holdout", humanPass: true, judgePass: true }
          ]
        },
        {
          id: "weekend-shoppers",
          prompt: "Grade proposed segment: Weekend shoppers (31% of buyers), most orders placed on Saturdays.",
          outputExcerpt: "action: same weekly email as all buyers · selectable in CRM: yes · holdout: not planned",
          rubricChecks: [
            { criterion: "Identifiable in activation data", humanPass: true, judgePass: true },
            { criterion: "Mapped to a distinct action", humanPass: false, judgePass: true, failureMode: "Receives the same email as everyone else" },
            { criterion: "Responds differently in a holdout", humanPass: false, judgePass: false }
          ]
        }
      ],
      strictModeToggleLabel: "Binary pass/fail per check"
    }
  },
  {
    slug: "uplift-qini-auuc-evaluation",
    term: "Uplift Modeling Evaluation (Qini Curve / AUUC)",
    aka: ["Qini curve", "AUUC", "uplift curve", "Qini coefficient"],
    domain: "customer-segmentation-churn-clv",
    short: "Score retention-targeting models on incremental saves per contacted customer, not churn AUC.",
    definition: "Uplift models are evaluated on randomized treatment and control data by ranking customers on predicted uplift and plotting, at each targeting depth, the incremental outcome: treated saves minus control saves scaled to the treated group's size. The resulting Qini or uplift curve, and the area under it (AUUC, or the Qini coefficient relative to random targeting), measures how well the ranking finds persuadables. A churn model with excellent AUC can score near random on this curve, because ranking by risk puts lost causes and sure things first.",
    voiceLineage: {
      primaryVoice: "Ron Kohavi · Churn Intervention",
      voiceId: "kohavi-pearl",
      traditionNote: "Extends controlled-experiment practice from measuring one average treatment effect to evaluating how well a model ranks individuals by their effect, using the randomized holdout as ground truth."
    },
    typicalValues: [
      "Qini at depth k = treated saves in the top k − control saves in the top k × (treated count ÷ control count)",
      "Compare against the random-targeting diagonal; a curve that falls at full depth signals sleeping dogs",
      "Set the cut-off where incremental margin per contact falls to the offer cost"
    ],
    implementationNotes: [
      "Hold out a randomized control group within the eligible population before training.",
      "Score both groups with the uplift model and compute the curve with scikit-uplift `qini_auc_score` or causalml gain and Qini plots.",
      "Report the curve's peak depth and incremental saves, not only the area.",
      "Re-evaluate on a fresh randomized test before scaling a new targeting policy."
    ],
    antiPatterns: [
      "Evaluating a retention-targeting model by churn AUC.",
      "Computing uplift curves on observational data where contact was not randomized.",
      "Treating the top of a risk ranking as the best targeting audience.",
      "Ignoring a curve that turns down at full depth, which signals harm from contact."
    ],
    triggerPhrases: [
      "how to evaluate an uplift model",
      "qini curve",
      "churn model auc high but campaign failed",
      "measure retention targeting model",
      "incremental saves by decile",
      "auuc"
    ],
    companionTerms: ["churn-propensity-vs-uplift", "sleeping-dog-negative-uplift", "counterfactual-potential-outcomes"],
    relatedTerms: ["save-offer-margin-cannibalization", "precision-recall-threshold", "customer-equity-portfolio-valuation", "statistical-power-mde"],
    promptRule: "Evaluate retention-targeting models with Qini or uplift curves on randomized holdout data and choose depth by incremental margin.",
    promptAvoid: "churn AUC used to judge a targeting model.",
    demoConfig: {
      archetype: "curve-slider-sim",
      caption: "Incremental margin as the offer budget goes deeper into a ranking; dashed is break-even. At 60k the uplift ranking saves 225k (3.75x) vs 129k for churn risk, and its next 1k returns only 0.94x, so stop there.",
      xLabel: "Retention offer budget (k)",
      yLabel: "Incremental saved margin (k)",
      xRange: [0, 200],
      yRange: [0, 320],
      formulaId: "adstock-hill",
      sliders: [
        { id: "evalSpend", label: "Offer budget, best-ranked customers first (k)", min: 10, max: 200, step: 10, defaultValue: 60 },
        { id: "halfSat", label: "Ranking quality (lower = persuadables found first)", min: 20, max: 200, step: 10, defaultValue: 40 },
        { id: "maxResponse", label: "Saveable margin among persuadables (k)", min: 150, max: 400, step: 10, defaultValue: 300 },
        { id: "slope", label: "Curve shape", min: 0.6, max: 2, step: 0.1, defaultValue: 1 }
      ],
      presets: [
        { label: "Ranked by uplift model", values: { halfSat: 40 } },
        { label: "Ranked by churn risk", values: { halfSat: 160 } }
      ],
      readouts: [
        { id: "responseAtEval", label: "Incremental saved margin (k)" },
        { id: "roas", label: "Saved margin per offer dollar", unit: "x" },
        { id: "mroas", label: "Return on the next 1k", unit: "x" }
      ]
    }
  },
  {
    slug: "sleeping-dog-negative-uplift",
    term: "Sleeping-Dog Effect (Churn-Triggering Reminders)",
    aka: ["sleeping dog effect", "negative uplift", "contact-triggered churn", "do-not-disturb segment"],
    domain: "customer-segmentation-churn-clv",
    short: "Contacting quiet auto-renewers can remind them to cancel; find them with a holdout first.",
    definition: "Sleeping dogs are customers whose probability of leaving rises when they are contacted, typically quiet subscribers on auto-renewal who would have kept paying until a we-miss-you email, renewal notice or survey reminded them of an unused subscription. Their negative uplift is invisible in observational data and in churn propensity scores, which rate them low risk, so it surfaces only when a randomized campaign holdout shows higher churn among contacted customers in that segment. The fix is to estimate uplift by segment and suppress contact where it is negative, unless rules such as required renewal notices make contact mandatory.",
    voiceLineage: {
      primaryVoice: "Ron Kohavi · Churn Intervention",
      voiceId: "kohavi-pearl",
      traditionNote: "Rests on the experimentation principle that any customer-facing action can harm a subgroup, so effects are measured against a randomized control and broken out by segment."
    },
    typicalValues: [
      "Holdout of 10–20% per campaign, analyzed by segment as well as in aggregate",
      "A small positive average effect can hide a negative effect in a large tenured segment",
      "Required notices such as auto-renewal disclosures cannot be suppressed; test their wording and timing instead"
    ],
    implementationNotes: [
      "Randomize campaign exposure within each lifecycle segment and log contact and churn windows.",
      "Estimate the effect per segment, or with a CATE model, and flag negative-uplift segments.",
      "Add a suppression rule for negative-uplift segments to the campaign audience query.",
      "Keep a standing holdout to catch new sleeping-dog segments as offers change."
    ],
    antiPatterns: [
      "Sending re-engagement emails to every inactive subscriber because their churn scores are low.",
      "Judging a retention campaign only on the average effect across all recipients.",
      "Assuming contact is harmless because it is free to send.",
      "Suppressing legally required renewal notices to avoid reminding customers."
    ],
    triggerPhrases: [
      "we miss you email increased cancellations",
      "should we email inactive subscribers",
      "retention campaign made churn worse",
      "do not contact list",
      "reminding customers to cancel",
      "contact triggers cancellation"
    ],
    companionTerms: ["churn-propensity-vs-uplift", "uplift-qini-auuc-evaluation"],
    relatedTerms: ["save-offer-margin-cannibalization", "counterfactual-potential-outcomes", "statistical-power-mde"],
    promptRule: "Test retention contact against a randomized holdout by segment and suppress segments where uplift is negative.",
    promptAvoid: "blanket outreach to quiet subscribers judged by the average effect.",
    demoConfig: {
      archetype: "ab-stat-calculator",
      caption: "A re-engagement email lifts retention 4 pp for new subscribers but cuts it 2 pp for tenured auto-renewers. Sent to everyone the net is +0.1 pp with 65% of the base harmed; suppressing the tenured segment yields +1.4 pp.",
      calculatorId: "cate-heterogeneity",
      sliders: [
        { id: "shareNew", label: "Subscribers in their first 90 days", min: 0, max: 100, step: 5, defaultValue: 35, unit: "%" },
        { id: "cateNew", label: "Retention effect of the email, new subscribers", min: -4, max: 10, step: 0.5, defaultValue: 4, unit: "pp" },
        { id: "cateReturning", label: "Retention effect, tenured auto-renewers", min: -6, max: 4, step: 0.5, defaultValue: -2, unit: "pp" }
      ],
      toggles: [{ id: "targetPositive", label: "Email only segments with positive uplift", defaultChecked: false }],
      verdictLabels: { pass: "Campaign helps and wakes no sleeping dogs", fail: "Campaign wakes sleeping dogs" }
    }
  },
  {
    slug: "save-offer-margin-cannibalization",
    term: "Save-Offer Discount Cannibalization",
    aka: ["save offer cannibalization", "cancel-flow discount", "retention offer deadweight", "save offer incrementality"],
    domain: "customer-segmentation-churn-clv",
    short: "Many who take a cancel-flow discount would have stayed anyway; measure saves with a holdout.",
    definition: "A save offer in the cancellation flow is accepted mostly by customers who were least committed to leaving, so comparing retention of accepters with decliners mistakes selection for effect. The true save rate is the retention difference between customers randomized to see the offer and those randomized not to, and every accepter beyond that difference is a full-price customer converted to a discounted one. Net value is incremental saves times residual margin, minus the discount given to all accepters for its duration.",
    voiceLineage: {
      primaryVoice: "Peter Fader · Churn Intervention",
      voiceId: "peter-fader",
      traditionNote: "Applies customer-centric economics, which spends retention money only where it changes behavior, to the cancel flow, where offers mostly reach customers who were already likely to stay."
    },
    typicalValues: [
      "Incremental save rate = retention in the offer arm − retention in the no-offer arm, measured at 90+ days",
      "Cannibalized share = 1 − incremental saves ÷ accepters",
      "Net value = incremental saves × residual margin − discount × accepters × discount months"
    ],
    implementationNotes: [
      "Randomize offer exposure in the cancel flow, keeping a no-offer arm of 10–20%.",
      "Track retention past the discount's end, since many saves leave when full price returns.",
      "Compute net margin impact, including the discount paid to accepters who would have stayed.",
      "Test smaller or non-price offers such as pause or downgrade against the discount."
    ],
    antiPatterns: [
      "Reporting every accepted offer as a save.",
      "Comparing accepters with decliners, who differed in intent before the offer.",
      "Measuring retention only during the discount period.",
      "Raising discount depth because acceptance rose."
    ],
    triggerPhrases: [
      "save offer success rate",
      "cancel flow discount working",
      "how many saves are real",
      "retention discount roi",
      "are save offers worth it",
      "cancellation offer results"
    ],
    companionTerms: ["churn-propensity-vs-uplift", "discount-hunter-adverse-selection"],
    relatedTerms: ["sleeping-dog-negative-uplift", "uplift-qini-auuc-evaluation", "grace-period-pending-cancel-state", "counterfactual-potential-outcomes"],
    promptRule: "Measure save offers against a randomized no-offer arm past the discount period and net out discounts given to accepters who would have stayed.",
    promptAvoid: "accepted offers counted as saves.",
    demoConfig: {
      archetype: "ab-stat-calculator",
      caption: "Accepters retain 30 pp better than decliners, but 24 pp of that is stay intent they had before the offer. The randomized comparison shows 6 pp, so 80% of the apparent saves would have stayed anyway.",
      calculatorId: "confounder-adjustment",
      sliders: [
        { id: "trueEffect", label: "Retention effect of the offer itself", min: 0, max: 15, step: 0.5, defaultValue: 6, unit: "pp" },
        { id: "confounding", label: "Retention gain per point of stay intent", min: 0, max: 1, step: 0.1, defaultValue: 0.8, unit: "pp" },
        { id: "confounderGap", label: "Stay-intent gap, accepters vs decliners", min: 0, max: 40, step: 1, defaultValue: 30 }
      ],
      toggles: [{ id: "adjust", label: "Compare randomized offer vs no-offer arms", defaultChecked: false }],
      verdictLabels: { pass: "Saves measured as incremental", fail: "Selection counted as saves" }
    }
  },
  {
    slug: "churn-prediction-horizon-lead-time",
    term: "Churn Lead-Time Horizon vs. Intervention Window",
    aka: ["churn prediction horizon", "churn lead time", "intervention window", "actionable churn label"],
    domain: "customer-segmentation-churn-clv",
    short: "Predict churn early enough for someone to act; a 2-day warning is accurate and useless.",
    definition: "A churn model's label horizon fixes how much warning it gives: a model trained to predict cancellation in the next two days can score very well, because the customer is already on the cancel page, but leaves no time for a CSM call, success plan or lifecycle sequence. The horizon should come from the intervention's lead time, for example 30 to 60 days before renewal when a success play needs a month, with features snapshotted at the prediction date so nothing from inside the window leaks in. Accuracy falls as the horizon lengthens, so the model is judged on the saves it enables within the window, not on AUC alone.",
    voiceLineage: {
      primaryVoice: "Peter Fader · Churn Intervention",
      voiceId: "peter-fader",
      traditionNote: "Follows the customer-centric view that a prediction is only valuable if it arrives in time to change how the firm treats the customer."
    },
    typicalValues: [
      "Prediction date = renewal date − intervention lead time, for example 45 days",
      "Features use only data available at the prediction date; cancel-page and downgrade events inside the window are excluded",
      "Report precision at the CSM team's capacity, at the chosen horizon"
    ],
    implementationNotes: [
      "Map each intervention to the time it needs to work and set the label window from it.",
      "Build point-in-time feature snapshots at each prediction date.",
      "Train separate horizons for different interventions instead of one short-horizon model.",
      "Evaluate on saves achieved in pilot interventions, not only offline AUC."
    ],
    antiPatterns: [
      "Training on churn within 7 days because it gives the highest AUC.",
      "Including cancel-flow visits or downgrade requests as features.",
      "Scoring accounts after the renewal decision has effectively been made.",
      "Choosing the horizon without asking how long the intervention takes."
    ],
    triggerPhrases: [
      "churn model flags customers too late",
      "how far ahead to predict churn",
      "churn prediction window",
      "high auc churn model useless",
      "csm needs earlier warning",
      "churn label definition"
    ],
    companionTerms: ["churn-propensity-vs-uplift", "data-leakage", "customer-health-score"],
    relatedTerms: ["grace-period-pending-cancel-state", "renewal-cohort-vs-calendar-churn", "precision-recall-threshold", "uplift-qini-auuc-evaluation"],
    promptRule: "Set the churn label horizon from the intervention's lead time and build features as of the prediction date.",
    promptAvoid: "short-horizon churn labels chosen for AUC.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "Same accounts, three label designs. Only the 45-day horizon with point-in-time features leaves the success play time to run before the renewal decision.",
      nodes: [
        { id: "snap", label: "Feature snapshot", layer: "Data" },
        { id: "score", label: "Churn score", layer: "Model" },
        { id: "queue", label: "CSM and lifecycle queue", layer: "Action" },
        { id: "play", label: "Success play (30+ days)", layer: "Action" },
        { id: "renew", label: "Renewal decision", layer: "Outcome" }
      ],
      edges: [
        { from: "snap", to: "score" },
        { from: "score", to: "queue" },
        { from: "queue", to: "play" },
        { from: "play", to: "renew" }
      ],
      scenarios: [
        {
          id: "twoday",
          label: "2-day horizon (cancel-page features)",
          nodeStates: { snap: "degraded", score: "healthy", queue: "healthy", play: "skipped", renew: "failed" },
          summaryMetric: { label: "Actionable lead time", value: "2 days" },
          explanation: "The score flags accounts already in the cancel flow; offline AUC is high but the 30-day success play never gets to run."
        },
        {
          id: "fortyfive",
          label: "45-day horizon, point-in-time features",
          nodeStates: { snap: "healthy", score: "healthy", queue: "healthy", play: "healthy", renew: "healthy" },
          summaryMetric: { label: "Actionable lead time", value: "45 days" },
          explanation: "Lower AUC than the 2-day model, but flagged accounts reach CSMs early enough for the success play to finish before renewal."
        },
        {
          id: "leaky",
          label: "45-day label, features computed at renewal",
          nodeStates: { snap: "failed", score: "degraded", queue: "healthy", play: "degraded", renew: "degraded" },
          summaryMetric: { label: "Live precision", value: "Far below the inflated offline score" },
          explanation: "Features built after the prediction date contain in-window signals, so offline evaluation overstates what the live model can see."
        }
      ]
    }
  },
  {
    slug: "payment-retry-smart-dunning-schedule",
    term: "Smart Dunning & Soft vs. Hard Decline Routing",
    aka: ["smart dunning", "soft decline", "hard decline", "decline code routing", "account updater"],
    domain: "customer-segmentation-churn-clv",
    short: "Retry soft declines when funds are likely; route hard declines to card updaters and prompts.",
    definition: "Card declines split into soft declines, such as insufficient funds or a temporary issuer error, which may succeed on a later retry, and hard declines, such as a lost, stolen or closed card, which will never succeed on the same credentials. Smart dunning routes on the decline code: soft declines get retries timed to when funds are likely, such as just after common paydays, while hard declines go straight to network account updater services and prompts to replace the card. Blind fixed-interval retries on hard declines recover nothing, waste attempts and can breach card-network retry rules.",
    voiceLineage: {
      primaryVoice: "Peter Fader · Churn Intervention",
      voiceId: "peter-fader",
      traditionNote: "Treats involuntary churn as a distinct exit process with its own levers, so recovery effort is matched to why each payment failed rather than applied uniformly."
    },
    typicalValues: [
      "Soft (insufficient funds, do not honor, issuer unavailable) → timed retries; hard (lost, stolen, closed account, invalid number) → no retry on the same card",
      "Run the network account updater before or alongside the first retry",
      "Measure recovery per decline category on a fixed cohort of failed renewals"
    ],
    implementationNotes: [
      "Persist the processor decline code and category on every failed charge.",
      "Schedule soft-decline retries by expected funds timing (start of month, payday cadence) rather than a fixed every-3-days interval.",
      "Trigger in-app and email card-update prompts immediately for hard declines.",
      "Report recovery rate, days to recover and retries per recovery by category."
    ],
    antiPatterns: [
      "Retrying a stolen-card decline on the same card on a fixed schedule.",
      "Running all failed payments through one dunning stream.",
      "Cancelling access before the soft-decline retry window ends.",
      "Exceeding card-network retry limits and incurring excessive-retry fees."
    ],
    triggerPhrases: [
      "failed payment retries",
      "dunning schedule",
      "card declined subscription",
      "involuntary churn recovery",
      "when to retry failed payments",
      "insufficient funds retry"
    ],
    companionTerms: ["dunning-recovery-rate", "voluntary-vs-involuntary-churn"],
    relatedTerms: ["competing-risks-survival-analysis", "grace-period-pending-cancel-state", "mrr-waterfall-proration-pause"],
    promptRule: "Route failed charges by decline code: timed retries for soft declines, account updater and card prompts for hard declines.",
    promptAvoid: "fixed-interval retries applied to every decline.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "One failed renewal, three dunning designs. Routing on the decline code sends soft declines to timed retries and hard declines straight to the account updater and a card prompt.",
      nodes: [
        { id: "fail", label: "Renewal charge fails", layer: "Billing" },
        { id: "classify", label: "Decline-code classifier", layer: "Routing" },
        { id: "retry", label: "Payday-timed retries", layer: "Soft path" },
        { id: "updater", label: "Network account updater", layer: "Hard path" },
        { id: "prompt", label: "In-app card prompt", layer: "Hard path" },
        { id: "recovered", label: "Renewal recovered", layer: "Outcome" }
      ],
      edges: [
        { from: "fail", to: "classify" },
        { from: "classify", to: "retry" },
        { from: "classify", to: "updater" },
        { from: "updater", to: "prompt" },
        { from: "retry", to: "recovered" },
        { from: "prompt", to: "recovered" }
      ],
      scenarios: [
        {
          id: "blind",
          label: "Fixed 3-day retries for every decline",
          nodeStates: { fail: "healthy", classify: "skipped", retry: "degraded", updater: "skipped", prompt: "skipped", recovered: "degraded" },
          summaryMetric: { label: "Hard declines", value: "Retried on dead cards, never prompted" },
          explanation: "Soft declines recover only when a fixed retry happens to land after funds arrive; hard declines burn every attempt and the customer is never asked for a new card."
        },
        {
          id: "routed",
          label: "Routed by decline code",
          nodeStates: { fail: "healthy", classify: "healthy", retry: "healthy", updater: "healthy", prompt: "healthy", recovered: "healthy" },
          summaryMetric: { label: "Routing", value: "Soft → timed retries · Hard → updater + prompt" },
          explanation: "Each failure takes the path that can actually succeed, and no attempts are spent retrying credentials that will never work."
        },
        {
          id: "updaterdown",
          label: "Account updater outage",
          nodeStates: { fail: "healthy", classify: "healthy", retry: "healthy", updater: "failed", prompt: "healthy", recovered: "degraded" },
          summaryMetric: { label: "Hard-decline recovery", value: "Prompt-only fallback" },
          explanation: "Soft declines still recover through retries; hard declines rely on customers responding to the card prompt until the updater returns."
        }
      ]
    }
  }
];
