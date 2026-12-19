import type { LexiconTerm } from '../types';

/** Customer Segmentation, Churn & CLV (32 of 32). */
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
    term: "Logo Churn vs. Net Dollar Retention (NDR / GRR)",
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
    relatedTerms: ["logo-vs-net-dollar-retention", "survivorship-bias", "simpsons-paradox", "semi-additive-facts"],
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
    aka: ["BG/NBD", "beta-geometric negative binomial", "buy till you die model", "BTYD"],
    domain: "customer-segmentation-churn-clv",
    short: "Model repeat buying as Poisson purchases plus a silent dropout chance after each purchase, then project future orders.",
    definition: "BG/NBD models a non-contractual customer as buying at a personal Poisson rate while alive and, immediately after each purchase, dying with a personal probability p that is never observed directly. Purchase rates follow a gamma distribution and dropout probabilities a beta distribution across customers, so four parameters fitted on each customer's frequency, recency and age (x, t_x, T) yield expected future transactions and P(alive) per customer. Paired with a spend model it produces a forward-looking CLV without needing a churn label.",
    voiceLineage: {
      primaryVoice: "Peter Fader · Probabilistic CLV",
      voiceId: "peter-fader",
      traditionNote: "Comes from stochastic models of buyer behavior that treat purchasing and silent defection as two latent random processes, trading the Pareto/NBD continuous-dropout assumption for a simpler dropout-after-purchase story that fits from summary statistics."
    },
    typicalValues: [
      "Inputs per customer: x = repeat purchases, t_x = time of last purchase, T = age since first purchase",
      "Calibrate on one window, validate expected vs actual repeat purchases on a holdout window",
      "Customers with x = 0 have P(alive) = 1 by construction (dropout only follows a purchase)",
      "Fit on the same time unit (weeks or days) used for t_x and T"
    ],
    implementationNotes: [
      "Build the RFM summary table from orders with the first purchase removed from the repeat count (`lifetimes.utils.summary_data_from_transaction_data` or the equivalent SQL).",
      "Fit `BetaGeoFitter(penalizer_coef=0.001)` (lifetimes) or the PyMC-Marketing `BetaGeoModel` and inspect r, α, a, b for degenerate values.",
      "Plot expected vs observed repeat purchases by frequency bucket on a holdout period before trusting the forecast.",
      "Score `conditional_expected_number_of_purchases_up_to_time(t, x, t_x, T)` and `conditional_probability_alive` per customer.",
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
      "Fit `GammaGammaFitter(penalizer_coef=0.001)` and compare the model's implied population mean with the observed mean order value.",
      "Use `conditional_expected_average_profit(frequency, monetary_value)` per customer, then multiply by gross margin before any CLV sum."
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
      "Score on the same calendar cut-off date for everyone (common T)",
      "Common win-back trigger: P(alive) falls below about 0.5 while expected spend stays high"
    ],
    implementationNotes: [
      "Fit BG/NBD or Pareto/NBD on (x, t_x, T) and score `conditional_probability_alive(x, t_x, T)` per customer.",
      "Plot P(alive) against days since last order for a few frequency buckets to confirm frequent buyers decline faster.",
      "Rank win-back targets by P(alive) × expected future value, not by P(alive) alone.",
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
    short: "Split MRR change into new, expansion, contraction and churned components so growth quality is visible.",
    definition: "Net new MRR is the month's change in monthly recurring revenue, decomposed into new MRR from new customers, expansion from existing customers paying more, contraction from downgrades and churned MRR from cancellations. Gross revenue retention uses only churn and contraction on the starting book, while net revenue retention adds expansion, so a business can show strong net retention while losing many customers. The SaaS quick ratio, (new + expansion) ÷ (contraction + churn), summarizes how efficiently the business replaces lost revenue.",
    voiceLineage: {
      primaryVoice: "Brian Balfour / Reforge · SaaS Economics",
      voiceId: "brian-balfour-reforge",
      traditionNote: "Follows SaaS growth accounting, which treats recurring revenue as a stock moved by four flows, so each flow can be owned, forecast and diagnosed instead of reading one net change."
    },
    typicalValues: [
      "Ending MRR = starting MRR + new + expansion − contraction − churned",
      "GRR = (start − churn − contraction) ÷ start, capped at 100%; NRR adds expansion",
      "Quick ratio above about 4 is often cited as efficient growth; near 1 means losses cancel gains",
      "Classify movements per customer per month from MRR snapshots, not from invoice totals"
    ],
    implementationNotes: [
      "Snapshot MRR per customer at month end and compare with the prior snapshot using a full outer join on `customer_id`.",
      "Label each customer's delta: new (no prior MRR), churned (no current MRR), expansion (up), contraction (down), with reactivations as their own bucket.",
      "Normalize annual and multi-month contracts to monthly before differencing.",
      "Check that the four movements sum exactly to the change in total MRR each month."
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
    promptRule: "Decompose MRR change into new, expansion, contraction and churn from per-customer snapshots that reconcile to the total.",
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
            { label: "Net new MRR after churn", count: 30000, pctOfStart: 46.15, dropoffNote: "25,000 churned" }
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
    aka: ["uplift modeling", "persuadables", "sleeping dogs", "treatment effect targeting"],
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
  }
];
