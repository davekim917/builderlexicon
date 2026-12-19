import type { LexiconTerm } from '../types';

/** Product & Behavior Analytics (32 of 32). */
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
  },
  {
    slug: "north-star-metric-input-tree",
    term: "North Star Metric & Input Metric Tree",
    aka: ["North Star metric", "NSM", "input metric tree", "driver tree", "one metric that matters"],
    domain: "product-behavior-analytics",
    short: "One customer-value output metric decomposed into a few controllable input metrics that individual teams can move.",
    definition: "A North Star metric is the single output that best captures value delivered to customers and predicts durable revenue, such as weekly active teams collaborating or nights booked. On its own it is a lagging scoreboard, so it is decomposed into an input tree of breadth, depth, frequency and efficiency metrics that individual teams can move within a quarter. The tree must state how inputs combine, additively or multiplicatively, so a team's input win can be traced to the output without double counting.",
    voiceLineage: {
      primaryVoice: "Brian Balfour / Reforge · Growth Strategy",
      voiceId: "brian-balfour-reforge",
      traditionNote: "Growth strategy practice treats the North Star as a lagging output and pushes ownership down to leading input metrics, so roadmap bets are judged by the input they move and its modeled contribution to the output."
    },
    typicalValues: [
      "One North Star plus 3–5 first-level inputs; go deeper only where a single team owns the lever",
      "Measure the North Star on a weekly grain (for example weekly active teams) so it reacts within a planning cycle",
      "Pair every input with a counter-metric (quality, retention or margin) so it cannot be gamed in isolation"
    ],
    implementationNotes: [
      "Write the North Star as a formula on governed tables, for example `COUNT(DISTINCT team_id)` of teams with 3+ collaborative actions in the ISO week, and register it in the metric layer.",
      "Decompose it with an explicit combining rule: additive (new + retained + resurrected actives) or multiplicative (reach × conversion × frequency).",
      "Assign one owning team per input and set quarterly targets on inputs rather than on the North Star itself.",
      "Re-validate the tree yearly by checking that input changes across markets or cohorts track North Star changes, and drop inputs that do not move it."
    ],
    antiPatterns: [
      "Choosing revenue or signups as the North Star, which rewards extraction or top-of-funnel volume instead of delivered value.",
      "Summing multiplicative inputs such as reach, conversion rate and frequency and presenting the total as if it reconciled to the output.",
      "Listing ten inputs with no owners, so the tree becomes a dashboard rather than an operating model.",
      "Crediting the whole North Star movement to one team's input when seasonality or acquisition mix moved it."
    ],
    triggerPhrases: [
      "what should our north star be",
      "break our top kpi into drivers",
      "which metric should each team own",
      "build a metric tree for the product",
      "our north star is not moving",
      "leading indicators for our main metric"
    ],
    companionTerms: ["metric-registry", "overall-evaluation-criterion", "semantic-layer"],
    relatedTerms: ["guardrail-metrics-experiment", "metric-drift-bi-sprawl", "cohort-retention", "metricflow-semantic-models"],
    promptRule: "Define one value-based North Star, decompose it into owned input metrics with an explicit additive or multiplicative combining rule, and pair each input with a counter-metric.",
    promptAvoid: "revenue or signups as the North Star and summed multiplicative inputs.",
    demoConfig: {
      archetype: "tree-hierarchy-split",
      caption: "Switch structures: the additive tree (new + retained + resurrected) reconciles exactly to 48,000 weekly active teams, while the multiplicative tree trips the sum check because its inputs multiply rather than add.",
      modes: [
        {
          id: "additive",
          label: "Additive: active-team accounting",
          root: {
            label: "Weekly active teams (North Star)",
            value: "48,000",
            children: [
              {
                label: "New teams activated this week",
                value: "6,500",
                badge: "Onboarding squad",
                children: [
                  { label: "Trial teams created", value: "26,000" },
                  { label: "Activation within 7 days", value: "25%" }
                ]
              },
              {
                label: "Retained from last week",
                value: "38,250",
                badge: "Core product",
                children: [
                  { label: "Last week's active teams", value: "45,000" },
                  { label: "Week-over-week team retention", value: "85%" }
                ]
              },
              {
                label: "Resurrected dormant teams",
                value: "3,250",
                badge: "Lifecycle",
                children: [
                  { label: "Dormant teams (4+ weeks inactive)", value: "65,000" },
                  { label: "Weekly resurrection rate", value: "5%" }
                ]
              }
            ]
          },
          reconciliationNote: "6,500 new + 38,250 retained + 3,250 resurrected = 48,000 weekly active teams, so each owner's input change maps one-to-one onto the North Star; inside each branch the two inputs multiply (26,000 × 25% = 6,500)."
        },
        {
          id: "multiplicative",
          label: "Multiplicative: reach × conversion × depth",
          root: {
            label: "Nights booked per week (North Star)",
            value: "40,000",
            children: [
              { label: "Weekly searchers", value: "200,000", badge: "Growth marketing" },
              { label: "Search-to-booking conversion", value: "4%", badge: "Search & ranking" },
              { label: "Nights per booking", value: "5", badge: "Trip planning" }
            ]
          },
          reconciliationNote: "These inputs multiply: 200,000 searchers × 4% × 5 nights = 40,000 nights. The sum check fires because adding a count, a rate and a ratio is meaningless; attribute changes with a log or ratio decomposition instead."
        }
      ]
    }
  },
  {
    slug: "activation-aha-moment",
    term: "Activation Metric & Setup / Aha / Habit Moments",
    aka: ["activation rate", "aha moment", "setup moment", "habit moment", "activated user definition"],
    domain: "product-behavior-analytics",
    short: "The early behavior that predicts retention, staged as setup (ready), aha (value felt) and habit (repeat use) moments.",
    definition: "Activation is the share of new users who reach the behavior that predicts long-term retention, measured inside a fixed window after signup. Practitioners stage it as setup (the account can deliver value), aha (the user first experiences the core value) and habit (the user repeats the value loop at the product's natural frequency). The threshold is chosen by testing candidate behaviors against later retention and then validated with an experiment, because the correlation alone can reflect user intent rather than cause.",
    voiceLineage: {
      primaryVoice: "Brian Balfour / Reforge · Activation",
      voiceId: "brian-balfour-reforge",
      traditionNote: "Growth practice splits activation into setup, aha and habit milestones so onboarding work targets the specific stage where new users stall, instead of optimizing one vague signup-to-active rate."
    },
    typicalValues: [
      "Fixed activation window, commonly 7 days for daily or weekly products and 14–30 days for B2B workflows",
      "Choose the threshold where later retention stops improving as the bar rises, balancing coverage of users against predictive power",
      "Report setup, aha and habit rates separately for every weekly signup cohort"
    ],
    implementationNotes: [
      "Build `fct_user_milestones` with the first timestamp of the setup, aha and habit events per user, keyed to `signup_at`.",
      "Flag `activated = aha_at <= signup_at + INTERVAL '7 days'` and exclude cohorts whose window has not closed.",
      "Score candidate aha definitions by week-8 retention of users who did vs did not reach them, then confirm the winner with an onboarding experiment.",
      "Define habit as repeat use at the natural frequency, for example active in 3 of the first 4 weeks for a weekly product."
    ],
    antiPatterns: [
      "Defining activation as signup or email verification, which measures setup at best.",
      "Choosing an aha threshold only because activated users retain better, forcing everyone through it and seeing no retention change.",
      "Using an open-ended window so older cohorts look more activated than recent ones.",
      "Blending self-serve and sales-assisted signups, whose setup paths differ, into one activation rate."
    ],
    triggerPhrases: [
      "what is our activation rate",
      "find our aha moment",
      "users sign up but never come back",
      "define an activated user",
      "which onboarding milestone predicts retention",
      "new users do not stick"
    ],
    companionTerms: ["funnel-conversion-window", "cohort-retention", "confounding-backdoor-criterion"],
    relatedTerms: ["survivorship-bias", "overall-evaluation-criterion", "do-calculus-intervention", "sessionization"],
    promptRule: "Define activation as setup, aha and habit milestones inside a fixed post-signup window, chosen against later retention and confirmed with an experiment.",
    promptAvoid: "signup-as-activation and correlation-only aha thresholds.",
    demoConfig: {
      archetype: "funnel-flow-sankey",
      caption: "Compare current onboarding with a guided-setup arm: setup completion jumps from 55% to 75% of signups, but habit moves only from 16.5% to 18.9%, so the stall point shifts to the aha and habit stages.",
      modes: [
        {
          id: "current",
          label: "Current onboarding",
          steps: [
            { label: "Signed up", count: 20000, pctOfStart: 100 },
            { label: "Setup: workspace + data source connected", count: 11000, pctOfStart: 55, dropoffNote: "45% stall before the product can show value" },
            { label: "Aha: first dashboard shared within 7 days", count: 6600, pctOfStart: 33 },
            { label: "Habit: active in 3 of first 4 weeks", count: 3300, pctOfStart: 16.5 }
          ],
          headlineMetric: { label: "Habit rate", value: "16.5%" }
        },
        {
          id: "guided-setup",
          label: "Guided-setup test arm",
          steps: [
            { label: "Signed up", count: 20000, pctOfStart: 100 },
            { label: "Setup: workspace + data source connected", count: 15000, pctOfStart: 75 },
            { label: "Aha: first dashboard shared within 7 days", count: 8400, pctOfStart: 42, dropoffNote: "Newly set-up users reach aha at a lower rate (56% vs 60%)" },
            { label: "Habit: active in 3 of first 4 weeks", count: 3780, pctOfStart: 18.9 }
          ],
          headlineMetric: { label: "Habit rate", value: "18.9%" }
        }
      ]
    }
  },
  {
    slug: "growth-loops-vs-funnels",
    term: "Compounding Growth Loops vs. Linear Funnels",
    aka: ["growth loop", "compounding loop", "acquisition loop", "content loop", "flywheel model"],
    domain: "product-behavior-analytics",
    short: "Model growth as closed loops where each cohort's output brings the next cohort, not as one-way funnels refilled by spend.",
    definition: "A linear funnel converts a fixed input such as ad spend into users and must be refilled every period. A growth loop reinvests its output: users create content, invites or data that bring in the next cohort, so growth compounds when the loop's yield and cycle time are healthy. Modeling growth as loops forces teams to measure yield per cycle and time per cycle, and shows which stage, if broken, starves every later cohort.",
    voiceLineage: {
      primaryVoice: "Brian Balfour / Reforge · Growth Loops",
      voiceId: "brian-balfour-reforge",
      traditionNote: "Growth strategy reframes acquisition from stage-by-stage funnel conversion to closed systems where each user's output becomes the next user's input, so the levers become loop yield, cycle time and the stage that breaks the chain."
    },
    typicalValues: [
      "Loop yield below 1 new user per new user decays without other input; above 1 it compounds until the market saturates",
      "Track cycle time beside yield: halving cycle time doubles the number of compounding turns in a year",
      "Most products run 1–2 primary loops, with the remaining channels acting as supporting funnels"
    ],
    implementationNotes: [
      "Draw each loop as stages with a measured conversion per stage, for example new user → publishes template → indexed page → search visit → signup.",
      "Compute loop yield as the product of stage conversions, attributing signups to the loop through referrer, landing page or invite id.",
      "Measure cycle time as the median days from a cohort's signup to the signups its output generates.",
      "Alert on the loop's weakest link (for example the share of new templates indexed) as a leading indicator of next cycle's signups."
    ],
    antiPatterns: [
      "Booking loop-driven signups as organic and assuming they are free and unaffected by product changes.",
      "Raising one loop stage's conversion while lengthening cycle time, which slows compounding overall.",
      "Assuming a loop compounds when its yield is below 1, so growth silently depends on paid input.",
      "Drawing the loop on a whiteboard without instrumenting the stage that links one cohort to the next."
    ],
    triggerPhrases: [
      "how do we grow without paid ads",
      "is our growth compounding",
      "what drives our organic signups",
      "funnel or flywheel",
      "where does our growth actually come from",
      "map our growth loops"
    ],
    companionTerms: ["funnel-conversion-window", "network-effects-sutva"],
    relatedTerms: ["cohort-retention", "overall-evaluation-criterion", "difference-in-differences"],
    promptRule: "Model growth as loops with measured per-stage conversion, loop yield and cycle time, and name the stage that links one cohort to the next.",
    promptAvoid: "treating loop-driven signups as free organic traffic.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "One cycle of a template loop beside a paid funnel. Pause ads, break search indexing or weaken first-publish activation and see which stages stall: the loop's output seeds the next cohort, the funnel's does not.",
      nodes: [
        { id: "paid_spend", label: "Paid ad spend", layer: "Linear funnel" },
        { id: "landing_visit", label: "Landing page visit", layer: "Linear funnel" },
        { id: "signup", label: "New user signs up", layer: "Shared" },
        { id: "first_publish", label: "Publishes first template", layer: "Loop" },
        { id: "search_index", label: "Template indexed by search", layer: "Loop" },
        { id: "search_visit", label: "Search visitor lands on template", layer: "Loop" },
        { id: "next_cohort", label: "Visitor signs up (next cycle)", layer: "Loop" }
      ],
      edges: [
        { from: "paid_spend", to: "landing_visit" },
        { from: "landing_visit", to: "signup" },
        { from: "signup", to: "first_publish" },
        { from: "first_publish", to: "search_index" },
        { from: "search_index", to: "search_visit" },
        { from: "search_visit", to: "next_cohort" }
      ],
      scenarios: [
        {
          id: "healthy",
          label: "Loop and funnel healthy",
          nodeStates: { paid_spend: "healthy", landing_visit: "healthy", signup: "healthy", first_publish: "healthy", search_index: "healthy", search_visit: "healthy", next_cohort: "healthy" },
          summaryMetric: { label: "Loop yield", value: "0.45 signups per new user" },
          explanation: "60% of new users publish, 75% of templates get indexed and each indexed template brings 1.0 signup over the cycle: 0.6 × 0.75 × 1.0 = 0.45 next-cycle signups per signup, on top of paid volume."
        },
        {
          id: "ads-paused",
          label: "Paid spend paused",
          nodeStates: { paid_spend: "skipped", landing_visit: "skipped", signup: "degraded", first_publish: "healthy", search_index: "healthy", search_visit: "healthy", next_cohort: "healthy" },
          summaryMetric: { label: "Next-cycle signups", value: "0.45 × last cohort" },
          explanation: "A pure funnel drops to zero the day spend stops. The loop keeps producing, but with yield 0.45 each cohort is less than half the previous one, so without fresh input the loop decays rather than compounds."
        },
        {
          id: "indexing-broken",
          label: "Templates shipped with noindex",
          nodeStates: { paid_spend: "healthy", landing_visit: "healthy", signup: "healthy", first_publish: "healthy", search_index: "failed", search_visit: "skipped", next_cohort: "skipped" },
          summaryMetric: { label: "Loop yield", value: "0 signups per new user" },
          explanation: "Paid signups look normal this week, so funnel dashboards stay green; the broken link only shows up one cycle later as missing search signups."
        },
        {
          id: "weak-activation",
          label: "First-publish rate drops 40%",
          nodeStates: { paid_spend: "healthy", landing_visit: "healthy", signup: "healthy", first_publish: "degraded", search_index: "degraded", search_visit: "degraded", next_cohort: "degraded" },
          summaryMetric: { label: "Loop yield", value: "0.27 signups per new user" },
          explanation: "Publishing falls from 60% to 36%, and every later loop stage shrinks with it: 0.36 × 0.75 × 1.0 = 0.27, a 40% cut to next cycle's organic input."
        }
      ]
    }
  },
  {
    slug: "dau-wau-mau-stickiness",
    term: "DAU / WAU / MAU & L-ness Stickiness",
    aka: ["DAU/MAU ratio", "stickiness ratio", "L7 and L28", "daily active users", "monthly active users"],
    domain: "product-behavior-analytics",
    short: "Active-user counts over 1-, 7- and 28/30-day windows, and their ratios, as a measure of how habitually a base returns.",
    definition: "DAU, WAU and MAU count distinct users who performed a qualifying action in trailing 1-, 7- and 28- or 30-day windows, and DAU/MAU divided out is the average share of days a monthly active user shows up. MAU is a reach count that grows whenever acquisition outpaces churn, so it can rise for months while every cohort's engagement decays. Stickiness is therefore read from the ratio, the distribution of active days (L7 or L28) and the cohort curve, with the qualifying action defined as core value rather than any app open.",
    voiceLineage: {
      primaryVoice: "Brian Balfour / Reforge · Engagement",
      voiceId: "brian-balfour-reforge",
      traditionNote: "Engagement analysis moved from raw active-user counts to ratios and active-day distributions because reach counts blend acquisition with retention, while the share of days users return measures habit directly."
    },
    typicalValues: [
      "Use 28-day MAU (4 full weeks) so every window contains the same mix of weekdays and weekend days",
      "DAU/MAU near 1/30 means the average monthly user shows up about once; compare against the product's natural frequency",
      "Qualifying action = a core value event (message sent, file edited), never app open or page view"
    ],
    implementationNotes: [
      "Build a `user_day` activity table with one row per user per active day, filtered to core value events.",
      "Compute trailing windows with a date spine: `COUNT(DISTINCT user_id)` over the last 1, 7 and 28 days for each calendar date.",
      "Derive L28 per user as the number of active days in the trailing 28 and report DAU/MAU as average L28 divided by 28.",
      "Split DAU/MAU by signup cohort or tenure so new-user dilution is visible separately from changes in existing users' habits."
    ],
    antiPatterns: [
      "Celebrating MAU growth that comes entirely from new cohorts while each cohort's retention curve decays.",
      "Counting app opens, push-notification taps or background syncs as active, inflating DAU.",
      "Comparing DAU/MAU across products with different natural frequencies, such as messaging vs tax filing.",
      "Using calendar-month MAU, so February and 31-day months shift the ratio with no behavior change."
    ],
    triggerPhrases: [
      "how sticky is our product",
      "dau mau ratio",
      "our mau is growing but engagement feels flat",
      "daily active users dropped",
      "how many days a month do users come back",
      "engagement metric for leadership"
    ],
    companionTerms: ["cohort-retention", "sessionization", "table-grain"],
    relatedTerms: ["survivorship-bias", "simpsons-paradox", "funnel-conversion-window", "overall-evaluation-criterion"],
    promptRule: "Report DAU, WAU and 28-day MAU on a core value action together with DAU/MAU, the L28 distribution and cohort curves, never MAU growth alone.",
    promptAvoid: "MAU growth presented as engagement and app opens counted as activity.",
    demoConfig: {
      archetype: "curve-slider-sim",
      caption: "Each cohort keeps 41.1% at month 12, yet blended actives (an MAU index) end +610% because a new cohort lands every month. Raise acquisition growth: MAU soars while the cohort curve, the stickiness signal, never moves.",
      xLabel: "Months since launch (cohort age)",
      yLabel: "% of cohort active, or actives index (month 0 = 100)",
      xRange: [0, 12],
      yRange: [0, 800],
      formulaId: "power-law-retention",
      sliders: [
        { id: "decay", label: "Early cohort decay", min: 0.1, max: 1.5, step: 0.05, defaultValue: 0.6 },
        { id: "floor", label: "Retained floor per cohort", min: 0, max: 50, step: 1, defaultValue: 25, unit: "%" },
        { id: "acquisitionGrowth", label: "New-cohort size growth", min: -10, max: 20, step: 1, defaultValue: 0, unit: "% per month" }
      ],
      presets: [
        { label: "Flat acquisition", values: { decay: 0.6, floor: 25, acquisitionGrowth: 0 } },
        { label: "Paid blitz, leaky cohorts", values: { decay: 1.0, floor: 5, acquisitionGrowth: 8 } },
        { label: "Acquisition shrinking", values: { decay: 0.6, floor: 25, acquisitionGrowth: -10 } }
      ],
      readouts: [
        { id: "m1", label: "Cohort active at month 1", unit: "%" },
        { id: "m12", label: "Cohort active at month 12", unit: "%" },
        { id: "blendedGrowth", label: "Blended actives change by month 12", unit: "%" }
      ]
    }
  },
  {
    slug: "natural-usage-frequency",
    term: "Natural Usage Frequency & Retention Interval",
    aka: ["natural frequency", "retention interval", "usage cadence", "return interval", "expected return gap"],
    domain: "product-behavior-analytics",
    short: "Measure retention at the interval users naturally need the product (daily, weekly, monthly), not a default daily cadence.",
    definition: "Natural usage frequency is how often a healthy user needs the product, set by the underlying job: messaging is daily, grocery reordering weekly, expense reporting monthly. The retention interval used in cohort curves, active definitions and churn rules should match it, typically by choosing the window that captures most return gaps among users who keep coming back. Measuring a weekly product on daily retention labels most healthy users as lapsed and pushes teams toward notification spam to manufacture daily visits.",
    voiceLineage: {
      primaryVoice: "Brian Balfour / Reforge · Retention",
      voiceId: "brian-balfour-reforge",
      traditionNote: "Retention practice anchors every engagement definition to the frequency of the job the product solves, so the measurement window follows customer behavior instead of the analytics tool's default daily cadence."
    },
    typicalValues: [
      "Pick the retention interval covering about 80–90% of observed return gaps among repeat users",
      "Daily jobs: day-N retention; weekly jobs: week-N; monthly or episodic jobs: month-N or a 30–60 day lapse rule",
      "Re-check the gap distribution per segment, since power users and casual users often have different cadences"
    ],
    implementationNotes: [
      "Compute each user's gaps with `DATEDIFF('day', LAG(active_date) OVER (PARTITION BY user_id ORDER BY active_date), active_date)` on a core-action daily table.",
      "Plot the cumulative distribution of gaps among users with 3+ active days and read the 80th and 90th percentiles.",
      "Set the cohort retention period and the inactivity (churn) rule from that percentile, and document it in the metric registry.",
      "Exclude right-censored users whose last activity is more recent than the chosen interval from churn counts."
    ],
    antiPatterns: [
      "Reporting day-1 and day-7 retention for a monthly product and concluding nobody retains.",
      "Defining churn as 7 days inactive for a product people use every two weeks.",
      "Measuring gaps on all events, including background syncs, which makes cadence look daily.",
      "Driving daily notifications to lift a daily metric the product's job does not need."
    ],
    triggerPhrases: [
      "should we track daily or weekly retention",
      "how often should users come back",
      "what inactivity window means churned",
      "our day 1 retention looks terrible",
      "right cadence for engagement metrics",
      "how long until a user counts as lapsed"
    ],
    companionTerms: ["cohort-retention", "sessionization", "metric-registry"],
    relatedTerms: ["funnel-conversion-window", "survivorship-bias", "late-arriving-data", "table-grain"],
    promptRule: "Derive the retention interval from the distribution of return gaps among repeat users and use it for cohort periods and churn rules.",
    promptAvoid: "default daily retention applied to weekly or monthly products.",
    demoConfig: {
      archetype: "curve-slider-sim",
      caption: "The curve is the share of users back within x days. For the weekly preset, 90% of eventual returners are back by 11.4 days, so a daily lens mislabels healthy users as lapsed. Try the daily and monthly presets.",
      xLabel: "Days since last core action",
      yLabel: "% of users returned within x days",
      xRange: [0, 60],
      yRange: [0, 100],
      formulaId: "sigmoid-response",
      sliders: [
        { id: "midpoint", label: "Median return gap among returners", min: 1, max: 40, step: 1, defaultValue: 7, unit: "days" },
        { id: "steepness", label: "Cadence regularity", min: 0.1, max: 2, step: 0.05, defaultValue: 0.5 },
        { id: "ceiling", label: "Share who ever return", min: 40, max: 100, step: 5, defaultValue: 80, unit: "%" }
      ],
      presets: [
        { label: "Daily job (team chat)", values: { midpoint: 2, steepness: 1.5, ceiling: 90 } },
        { label: "Weekly job (grocery reorder)", values: { midpoint: 7, steepness: 0.5, ceiling: 80 } },
        { label: "Monthly job (expense reports)", values: { midpoint: 30, steepness: 0.15, ceiling: 70 } }
      ],
      readouts: [
        { id: "x90", label: "Interval covering 90% of returners", unit: "days" },
        { id: "atMid", label: "Share back by the median gap", unit: "%" }
      ]
    }
  },
  {
    slug: "power-user-curve-l7",
    term: "Power User Curve (L7 / L30 Histogram)",
    aka: ["power user curve", "L7 histogram", "L30 histogram", "active days distribution", "engagement smile"],
    domain: "product-behavior-analytics",
    short: "Histogram of active users by days active in a week (L7) or month (L30), showing whether a habitual core exists.",
    definition: "The power user curve plots how many of a period's active users were active on 1, 2, up to 7 days of the week (L7) or 1 to 30 days of the month (L30). A left-heavy curve that only declines means most users drop in occasionally, while a smile with a second hump at the right edge shows a habitual core that engages almost every day. Tracking how the curve shifts over time and by cohort reveals whether product changes deepen engagement or just add casual visitors.",
    voiceLineage: {
      primaryVoice: "Brian Balfour / Reforge · Engagement",
      voiceId: "brian-balfour-reforge",
      traditionNote: "The power user curve came from consumer social products as a richer substitute for DAU/MAU, replacing a single ratio with the full distribution of active days so the habitual segment can be seen and grown."
    },
    typicalValues: [
      "L7 for daily-habit products, L30 (or L28) for weekly-cadence products",
      "Denominator: users active at least once in the period; zero-day users are excluded by construction",
      "Compare the curve month over month and by signup cohort, not as a single snapshot"
    ],
    implementationNotes: [
      "From a `user_day` core-action table, count active days per user in the trailing 7 or 28 days and group by that count.",
      "Normalize to the share of period actives so curves from different months are comparable.",
      "Overlay the curve by signup cohort or plan to see whether the power-user hump comes from tenure or from a segment.",
      "Track mean active days and the share in the top two bins as headline summaries beside the full histogram."
    ],
    antiPatterns: [
      "Filtering out 1-day users as noise, which makes the curve look healthier without any behavior change.",
      "Counting any event as an active day, so background syncs create fake power users.",
      "Reading a growing right hump as success when it comes from churn of casual users shrinking the denominator.",
      "Using L7 for a product whose natural cadence is weekly, which piles everyone into the 1-day bin."
    ],
    triggerPhrases: [
      "how many power users do we have",
      "how many days a week do people use it",
      "distribution of engagement",
      "are our users habitual",
      "l7 l28 engagement",
      "smile curve for engagement"
    ],
    companionTerms: ["cohort-retention", "mean-vs-median-skewed"],
    relatedTerms: ["survivorship-bias", "selection-bias-truncation", "sessionization", "rfm-segmentation"],
    promptRule: "Plot the full L7 or L28 active-day histogram on core actions, normalized to period actives and split by cohort, alongside mean active days.",
    promptAvoid: "dropping 1-day users or counting background events as active days.",
    demoConfig: {
      archetype: "distribution-drift-lab",
      caption: "Weekly actives by days active (L7, mean 3.44 days). Grow the 6–7 day tail or shift engagement and the mean moves; truncating 1-day users fakes a healthier curve though no one's behavior changed.",
      metricLabel: "Share of weekly active users by days active (L7)",
      baselineBins: [30, 16, 11, 9, 8, 9, 17],
      binLabels: ["1 day", "2 days", "3 days", "4 days", "5 days", "6 days", "7 days"],
      sliders: [
        { id: "meanShift", label: "Engagement shift", min: -2, max: 2, step: 0.25, defaultValue: 0, unit: "days" },
        { id: "tailInflate", label: "Power-user tail growth (6–7 days)", min: 0, max: 2, step: 0.1, defaultValue: 0 },
        { id: "truncateBelow", label: "Drop lowest-day bins from the report", min: 0, max: 3, step: 1, defaultValue: 0, unit: "bins" }
      ],
      toggles: [{ id: "showReference", label: "Show last month's curve", defaultChecked: true }],
      statLabel: "Mean Shift %",
      alertThreshold: 10
    }
  },
  {
    slug: "growth-accounting-quick-ratio",
    term: "Growth Accounting (New, Retained, Resurrected, Churned)",
    aka: ["growth accounting", "user quick ratio", "MAU decomposition", "new retained resurrected churned", "active user bridge"],
    domain: "product-behavior-analytics",
    short: "Split the change in active users into new, retained, resurrected and churned, and summarize it with the quick ratio.",
    definition: "Growth accounting decomposes the change in active users between two periods into new users, resurrected users who were dormant and came back, retained users and churned users, so that actives now = actives before + new + resurrected − churned. The quick ratio, (new + resurrected) ÷ churned, summarizes growth efficiency: two products with identical net growth can be in very different health if one must replace a large churned base every period. The same identity extends to revenue by adding expansion and contraction.",
    voiceLineage: {
      primaryVoice: "Brian Balfour / Reforge · Growth Metrics",
      voiceId: "brian-balfour-reforge",
      traditionNote: "Growth accounting borrows the stock-and-flow identity from finance, splitting a net change in actives into gross inflows and outflows so leaders can see whether growth is efficient or a leaky bucket refilled by acquisition."
    },
    typicalValues: [
      "Quick ratio above 1 means the active base is growing and near 1 signals stagnation; the often-quoted bar of 4 comes from SaaS revenue (MRR) quick ratios, so set user-count bars from your own history",
      "Use one activity definition and window for every bucket, for example 28-day activity on a core action",
      "Resurrected = inactive last period but active at some earlier period; new = first-ever active period is this one"
    ],
    implementationNotes: [
      "Build a `user_period` activity table and add `LAG(period) OVER (PARTITION BY user_id ORDER BY period)` plus `MIN(period) OVER (PARTITION BY user_id)` as first_period.",
      "Classify each user-period as new (period = first_period), retained (active last period) or resurrected (otherwise); churned users are last period's actives missing from this period, found with an anti-join.",
      "Add a dbt test asserting actives_t = actives_t−1 + new + resurrected − churned for every period.",
      "Report quick ratio = (new + resurrected) / churned beside net growth, cut by acquisition channel and signup cohort."
    ],
    antiPatterns: [
      "Counting returning dormant users as new because the logic only checks the previous period, inflating acquisition.",
      "Reporting net active-user growth alone, hiding that churn doubled and paid acquisition covered it.",
      "Defining churn on a different activity rule from new and retained, so the identity never reconciles.",
      "Including the current partial period, which produces a spurious churn spike."
    ],
    triggerPhrases: [
      "is our growth healthy",
      "how many users did we lose this month",
      "break down the change in monthly actives",
      "new vs returning vs churned users",
      "are we a leaky bucket",
      "quick ratio for our product"
    ],
    companionTerms: ["cohort-retention", "logo-vs-net-dollar-retention", "table-grain"],
    relatedTerms: ["survivorship-bias", "simpsons-paradox", "sql-unit-testing", "idempotent-snapshot-capture"],
    promptRule: "Decompose active-user change into new, retained, resurrected and churned with a reconciling identity test, and report the quick ratio beside net growth.",
    promptAvoid: "net active-user growth reported without gross inflows and churn.",
    demoConfig: {
      archetype: "funnel-flow-sankey",
      caption: "Three months with the same +10,000 net growth (100,000 to 110,000 actives). The quick ratio separates efficient growth at 3.0 from a leaky bucket at 1.25 that had to replace 40,000 churned users to stand still.",
      modes: [
        {
          id: "efficient",
          label: "Efficient growth",
          steps: [
            { label: "Gross adds: 11,000 new + 4,000 resurrected", count: 15000, pctOfStart: 100 },
            { label: "Net growth after 5,000 churned", count: 10000, pctOfStart: 66.7, dropoffNote: "5,000 adds only replaced churned users" }
          ],
          headlineMetric: { label: "Quick ratio (15,000 ÷ 5,000)", value: "3.0" }
        },
        {
          id: "typical",
          label: "Moderate churn",
          steps: [
            { label: "Gross adds: 24,000 new + 6,000 resurrected", count: 30000, pctOfStart: 100 },
            { label: "Net growth after 20,000 churned", count: 10000, pctOfStart: 33.3, dropoffNote: "20,000 adds only replaced churned users" }
          ],
          headlineMetric: { label: "Quick ratio (30,000 ÷ 20,000)", value: "1.5" }
        },
        {
          id: "leaky",
          label: "Leaky bucket",
          steps: [
            { label: "Gross adds: 44,000 new + 6,000 resurrected", count: 50000, pctOfStart: 100 },
            { label: "Net growth after 40,000 churned", count: 10000, pctOfStart: 20, dropoffNote: "40,000 adds only replaced churned users" }
          ],
          headlineMetric: { label: "Quick ratio (50,000 ÷ 40,000)", value: "1.25" }
        }
      ]
    }
  },
  {
    slug: "feature-adoption-breadth-depth",
    term: "Feature Adoption (Breadth, Depth & Frequency)",
    aka: ["feature adoption rate", "feature penetration", "breadth depth frequency", "feature usage analysis"],
    domain: "product-behavior-analytics",
    short: "Measure a feature by how many eligible users try it (breadth), how deeply (depth) and how habitually (frequency).",
    definition: "Feature adoption measures who uses a feature (breadth, the share of eligible active accounts that used it in a period), how intensively (depth, the share of adopters using its advanced capability) and how habitually (frequency, the share of adopters using it in most periods). A launch can show high breadth from banners and curiosity while frequency stays low, and a niche feature can have small breadth but deep, habitual use. Reporting the three together against an eligible denominator separates novelty from durable adoption.",
    voiceLineage: {
      primaryVoice: "Brian Balfour / Reforge · Product Analytics",
      voiceId: "brian-balfour-reforge",
      traditionNote: "Product analytics split adoption into breadth, depth and frequency because a single tried-it percentage conflates curiosity with habit, while the three-way view connects feature usage to retention and expansion."
    },
    typicalValues: [
      "Denominator = eligible active accounts (plan includes the feature, platform supports it), not all signups",
      "Judge a launch after novelty fades, usually 4–8 weeks out, not in launch week",
      "Frequency bar matched to cadence, for example used in 3+ of 4 weeks for a weekly workflow"
    ],
    implementationNotes: [
      "Join `fct_feature_events` to an eligibility snapshot (plan, platform, permissions) so the denominator is accounts that could use the feature.",
      "Compute breadth = adopters ÷ eligible actives, frequency = adopters using it in 3+ of 4 weeks ÷ adopters, depth = adopters using advanced options ÷ adopters.",
      "Track next-month repeat use for each month's adopters to separate trial from habit.",
      "When one headline is required, report habitual reach = breadth × frequency."
    ],
    antiPatterns: [
      "Declaring a launch a success from week-one breadth driven by an in-app announcement.",
      "Dividing by all registered users, including accounts whose plan cannot access the feature.",
      "Counting a feature page view or modal open as adoption.",
      "Concluding the feature drives retention because adopters retain better, when engaged accounts adopt everything."
    ],
    triggerPhrases: [
      "how many people use the new feature",
      "is the feature being adopted",
      "did the launch work",
      "which features drive engagement",
      "feature usage report by plan",
      "nobody uses this feature"
    ],
    companionTerms: ["cohort-retention", "novelty-primacy-effects", "table-grain"],
    relatedTerms: ["survivorship-bias", "confounding-backdoor-criterion", "overall-evaluation-criterion", "selection-bias-truncation"],
    promptRule: "Report feature breadth, depth and frequency against an eligible-account denominator, and judge launches on repeat use after novelty fades.",
    promptAvoid: "launch-week tried-it percentages over all signups.",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "Alerts launched with an in-app banner. In launch month its breadth is 34% but only 22% of adopters use it most weeks; three months on breadth halves to 18% yet habitual reach grows from 7.5% to 11.0% of accounts.",
      rowLabels: ["Dashboards", "Alerts (new)", "Scheduled exports", "Comments"],
      colLabels: ["Breadth: % of eligible accounts", "Frequency: % of adopters in 3+ of 4 weeks", "Depth: % of adopters using advanced options", "Adopters still using next month"],
      colorScale: "sequential",
      modes: [
        {
          id: "launch-month",
          label: "Launch month",
          cells: [
            [
              { value: 60, display: "60%", detail: "Dashboards breadth: 60% of eligible active accounts" },
              { value: 70, display: "70%", detail: "70% of dashboard adopters active on it in 3+ of 4 weeks" },
              { value: 35, display: "35%", detail: "35% of adopters use filters or calculated fields" },
              { value: 82, display: "82%", detail: "82% of this month's adopters used it again next month" }
            ],
            [
              { value: 34, display: "34%", detail: "Alerts breadth inflated by the launch banner and curiosity", state: "warn" },
              { value: 22, display: "22%", detail: "Only 22% of adopters used alerts in 3+ of 4 weeks", state: "warn" },
              { value: 10, display: "10%", detail: "10% configured thresholds beyond the default" },
              { value: 40, display: "40%", detail: "60% of launch-month adopters never returned to alerts", state: "warn" }
            ],
            [
              { value: 12, display: "12%", detail: "Exports breadth: a niche workflow, 12% of eligible accounts" },
              { value: 80, display: "80%", detail: "80% of adopters run exports in 3+ of 4 weeks" },
              { value: 55, display: "55%", detail: "55% schedule multiple destinations" },
              { value: 90, display: "90%", detail: "90% of adopters keep using exports next month" }
            ],
            [
              { value: 25, display: "25%", detail: "Comments breadth: 25% of eligible accounts" },
              { value: 30, display: "30%", detail: "30% of adopters comment in 3+ of 4 weeks" },
              { value: 15, display: "15%", detail: "15% use mentions or threads" },
              { value: 50, display: "50%", detail: "Half of adopters comment again next month" }
            ]
          ],
          summaryReadout: { label: "Alerts habitual reach (breadth × frequency)", value: "34% × 22% = 7.5% of accounts" }
        },
        {
          id: "three-months-later",
          label: "Three months later",
          cells: [
            [
              { value: 62, display: "62%", detail: "Dashboards breadth steady at 62%" },
              { value: 71, display: "71%", detail: "71% of adopters active on dashboards in 3+ of 4 weeks" },
              { value: 37, display: "37%", detail: "37% use filters or calculated fields" },
              { value: 83, display: "83%", detail: "83% of adopters used it again next month" }
            ],
            [
              { value: 18, display: "18%", detail: "Alerts breadth fell to 18% once the banner was removed" },
              { value: 61, display: "61%", detail: "61% of remaining adopters use alerts in 3+ of 4 weeks", state: "active" },
              { value: 28, display: "28%", detail: "28% configure custom thresholds" },
              { value: 74, display: "74%", detail: "74% of adopters keep using alerts next month", state: "active" }
            ],
            [
              { value: 13, display: "13%", detail: "Exports breadth stable at 13%" },
              { value: 81, display: "81%", detail: "81% of adopters run exports in 3+ of 4 weeks" },
              { value: 56, display: "56%", detail: "56% schedule multiple destinations" },
              { value: 90, display: "90%", detail: "90% of adopters keep using exports next month" }
            ],
            [
              { value: 22, display: "22%", detail: "Comments breadth drifted to 22%" },
              { value: 33, display: "33%", detail: "33% of adopters comment in 3+ of 4 weeks" },
              { value: 16, display: "16%", detail: "16% use mentions or threads" },
              { value: 52, display: "52%", detail: "52% of adopters comment again next month" }
            ]
          ],
          summaryReadout: { label: "Alerts habitual reach (breadth × frequency)", value: "18% × 61% = 11.0% of accounts" }
        }
      ]
    }
  },
  {
    slug: "time-to-value-ttv",
    term: "Time to Value (TTV) Distribution",
    aka: ["time to value", "TTV", "time to first value", "signup to value lag"],
    domain: "product-behavior-analytics",
    short: "Elapsed time from signup to a user's first real outcome, analyzed as a skewed, censored distribution rather than one average.",
    definition: "Time to value is the elapsed time from signup or purchase to the moment a user first gets the product's core outcome, such as a first report delivered or a first payment processed. It is a distribution, usually right-skewed with a long tail of slow adopters, so it is summarized with medians and percentiles and analyzed with survival methods that handle users who have not reached value yet. Shortening TTV tends to lift activation and early retention, but only when the value event is a real outcome and not a shallow interface step.",
    voiceLineage: {
      primaryVoice: "Brian Balfour / Reforge · Activation",
      voiceId: "brian-balfour-reforge",
      traditionNote: "Activation practice treats onboarding as a race against fading intent, so the elapsed time to first value, not just whether value happens, became a core lever measured as a full censored distribution."
    },
    typicalValues: [
      "Report median and 90th percentile TTV per weekly signup cohort, never the mean alone",
      "Treat users without a value event yet as censored (Kaplan–Meier style) rather than dropping them",
      "Define value as the outcome users came for (first invoice paid), not an interface step (profile completed)"
    ],
    implementationNotes: [
      "Compute `ttv_hours = DATEDIFF('hour', signup_at, first_value_at)` in a user-level model, leaving NULL for users without a value event.",
      "Fit a survival curve (for example lifelines `KaplanMeierFitter`) on duration `COALESCE(first_value_at, as_of_ts) - signup_at` with an event flag for reached value.",
      "Report the share reaching value by fixed horizons (1, 7 and 30 days) per cohort, which stays comparable as cohorts age.",
      "Split by acquisition channel and plan, since sales-assisted accounts often have structurally longer TTV."
    ],
    antiPatterns: [
      "Averaging TTV only over users who already reached value, which makes recent cohorts look fast because slow adopters have not arrived yet.",
      "Quoting the mean of a right-skewed distribution so a few multi-week setups dominate the number.",
      "Moving the value event to an earlier, easier step and reporting a TTV improvement.",
      "Comparing cohorts that have been observed for different lengths of time."
    ],
    triggerPhrases: [
      "how long until users get value",
      "onboarding takes too long",
      "speed up activation",
      "how fast do customers see results",
      "time from signup to first use",
      "measure time to value"
    ],
    companionTerms: ["funnel-conversion-window", "mean-vs-median-skewed", "survivorship-bias"],
    relatedTerms: ["cohort-retention", "selection-bias-truncation", "overall-evaluation-criterion"],
    promptRule: "Measure TTV as a censored distribution from signup to a real value event, reporting median, P90 and share reaching value by fixed horizons per cohort.",
    promptAvoid: "mean TTV computed over only the users who already reached value.",
    demoConfig: {
      archetype: "distribution-drift-lab",
      caption: "TTV for users who reached first value, median in the 4–24 h bucket. Shift left to model faster onboarding; truncating the slowest buckets mimics a short observation window that hides slow adopters and fakes a faster TTV.",
      metricLabel: "Share of users by time from signup to first value",
      baselineBins: [14, 18, 20, 16, 12, 9, 7, 4],
      binLabels: ["< 1 h", "1–4 h", "4–24 h", "1–2 days", "2–4 days", "4–7 days", "7–14 days", "14–30 days"],
      sliders: [
        { id: "meanShift", label: "Onboarding speed change (negative = faster)", min: -2, max: 2, step: 0.25, defaultValue: 0, unit: "buckets" },
        { id: "spread", label: "Spread of setup times", min: 0.5, max: 1.5, step: 0.05, defaultValue: 1 },
        { id: "truncateAbove", label: "Slowest buckets cut by a short window", min: 0, max: 3, step: 1, defaultValue: 0, unit: "buckets" }
      ],
      toggles: [{ id: "showReference", label: "Show last quarter's TTV", defaultChecked: true }],
      statLabel: "KS",
      alertThreshold: 0.1
    }
  },
  {
    slug: "event-taxonomy-object-action",
    term: "Event Taxonomy (Object–Action Naming & Properties)",
    aka: ["object action naming", "event naming convention", "analytics event schema", "event dictionary"],
    domain: "product-behavior-analytics",
    short: "Name product events as past-tense object_action and carry context in typed properties, enforced as a contract.",
    definition: "An event taxonomy is the naming and property convention for product analytics events, most commonly object-action names in past tense (report_shared, invoice_paid) with context carried in typed properties rather than in the name. A consistent grammar keeps the event catalog small and searchable, lets funnels and metrics be built by pattern, and stops the same behavior from being logged under several names. The taxonomy is enforced as a contract: names, required properties, types and enums are validated in CI and at ingestion.",
    voiceLineage: {
      primaryVoice: "Brian Balfour / Reforge · Instrumentation",
      voiceId: "brian-balfour-reforge",
      traditionNote: "Event taxonomy practice applies a controlled vocabulary to behavioral data, fixing a noun-verb grammar and a typed property schema so instrumentation written by many teams stays queryable as one coherent catalog."
    },
    typicalValues: [
      "Name format `object_action` in snake_case and past tense, for example `checkout_completed`, with one casing across web, iOS and Android",
      "Variants carried as properties (`share_channel = 'email'`) instead of new event names per variant",
      "Every event carries user_id or anonymous_id, event timestamp, platform and app version"
    ],
    implementationNotes: [
      "Keep the tracking plan as versioned YAML or JSON Schema listing each event, its owner, required properties, types and enums.",
      "Generate typed tracking clients from the plan so a misspelled event or property fails the build in CI.",
      "Validate at ingestion in the CDP or collector, routing violations to a quarantine table instead of dropping them.",
      "Add a dbt test that every `event_name` in `stg_events` matches `^[a-z]+(_[a-z]+)+$` and exists in the plan."
    ],
    antiPatterns: [
      "Encoding property values in names (report_shared_email, report_shared_slack), multiplying events and breaking funnels.",
      "Logging `Signed Up`, `signup` and `user_signed_up` for the same behavior on different platforms.",
      "Tracking UI mechanics such as button_clicked with a free-text label instead of the business action.",
      "Adding enum values without updating downstream CASE logic, so new values silently land in Other or NULL."
    ],
    triggerPhrases: [
      "how should we name our events",
      "our tracking is a mess",
      "set up analytics events for the app",
      "same event has different names",
      "tracking plan for a new feature",
      "what properties should events have"
    ],
    companionTerms: ["event-tracking-plan-governance", "data-contract", "schema-registry-enforcement"],
    relatedTerms: ["schema-evolution-compatibility", "activity-schema", "append-only-event-log", "model-contracts-enforced"],
    promptRule: "Name events as past-tense object_action in one casing, carry variants as typed properties, and validate names, properties and enums against a versioned tracking plan.",
    promptAvoid: "variant-specific event names and free-text click events.",
    demoConfig: {
      archetype: "schema-contract-validator",
      caption: "Propose changes to the report_shared event. An optional property passes, a renamed or variant-encoded event fails the naming contract, a type change breaks consumers and a new enum value needs downstream updates.",
      baselineSchema: [
        { field: "event_name", type: "STRING", required: true, constraint: "object_action, snake_case, past tense: report_shared" },
        { field: "user_id", type: "STRING", required: true, constraint: "or anonymous_id when logged out" },
        { field: "event_ts", type: "TIMESTAMP", required: true, constraint: "UTC, client time plus server received_at" },
        { field: "report_id", type: "STRING", required: true },
        { field: "share_channel", type: "STRING", required: true, constraint: "enum: link | email | slack" },
        { field: "recipient_count", type: "INTEGER", required: true, constraint: ">= 1" },
        { field: "app_version", type: "STRING", required: true }
      ],
      mutations: [
        {
          id: "add-optional-property",
          label: "Add optional workspace_plan property",
          diffSummary: "+ workspace_plan: STRING (optional, enum: free | team | enterprise)",
          severity: "compatible",
          failingChecks: [],
          downstreamImpact: "Existing funnels and metrics are unaffected; new segmentation becomes possible."
        },
        {
          id: "rename-title-case",
          label: "iOS team ships Shared Report",
          diffSummary: "~ event_name: report_shared becomes Shared Report on iOS 5.2",
          severity: "breaking",
          failingChecks: ["event_name must match ^[a-z]+(_[a-z]+)+$", "event_name not in tracking plan"],
          downstreamImpact: "The sharing funnel splits in two: iOS shares vanish from report_shared and the weekly sharing metric drops for iOS users with no behavior change."
        },
        {
          id: "variant-in-name",
          label: "New event per channel",
          diffSummary: "+ report_shared_via_teams instead of share_channel = teams",
          severity: "breaking",
          failingChecks: ["event_name encodes a property value", "event_name not in tracking plan"],
          downstreamImpact: "Every metric filtering on report_shared misses Teams shares, and each future channel adds another event to union."
        },
        {
          id: "type-change",
          label: "recipient_count sent as text",
          diffSummary: "~ recipient_count: INTEGER becomes STRING ('3')",
          severity: "breaking",
          failingChecks: ["recipient_count type INTEGER expected, got STRING"],
          downstreamImpact: "SUM(recipient_count) fails or silently casts, breaking the average recipients-per-share metric."
        },
        {
          id: "new-enum-value",
          label: "Add teams to share_channel",
          diffSummary: "~ share_channel enum: link | email | slack | teams",
          severity: "warning",
          failingChecks: ["share_channel value teams not in accepted_values"],
          downstreamImpact: "Valid under the plan once versioned, but downstream CASE logic maps teams to Other until updated; bump the plan and notify owners."
        }
      ]
    }
  },
  {
    slug: "identity-stitching-anon-auth",
    term: "Cross-Device Identity Stitching (Anonymous → Authenticated)",
    aka: ["identity stitching", "anonymous to known merge", "user stitching", "identify call", "anonymous_id mapping"],
    domain: "product-behavior-analytics",
    short: "Map anonymous device ids to the authenticated user so pre-signup and cross-device events roll up to one person.",
    definition: "Identity stitching links events captured under an anonymous device or cookie id to the authenticated user id once the person signs up or logs in, so pre-signup behavior and activity across devices roll up to one person. It is usually implemented as an identity map from every anonymous_id to a canonical user id, applied retroactively at model time. Without stitching, unique-user counts are inflated, pre-signup funnel steps are orphaned and cross-device journeys look like separate people.",
    voiceLineage: {
      primaryVoice: "Brian Balfour / Reforge · Behavior Analytics",
      voiceId: "brian-balfour-reforge",
      traditionNote: "Behavior analytics adapted identity resolution from marketing databases to event streams, where a merge table maps device-level identifiers onto a person so funnels and retention describe people rather than browsers."
    },
    typicalValues: [
      "One identity-map row per anonymous_id with its resolved user_id and first-identified timestamp",
      "Re-attribute pre-login events retroactively within a bounded lookback (for example 30 days) to limit mis-merges",
      "Never let one anonymous_id resolve to two user_ids without an explicit rule (shared and kiosk devices)"
    ],
    implementationNotes: [
      "Emit an identify call at signup and login that pairs the current anonymous_id with user_id.",
      "Build `int_identity_map` with one row per anonymous_id, for example `MIN_BY(user_id, identified_at)` or a QUALIFY on the first identify.",
      "Join events to the map and use `COALESCE(resolved_user_id, anonymous_id)` as `person_id` in every downstream model.",
      "Rebuild the map incrementally with a lookback so late identify calls re-attribute recent anonymous events."
    ],
    antiPatterns: [
      "Counting distinct anonymous_id as users, inflating reach whenever someone switches device or clears cookies.",
      "Filtering to `user_id IS NOT NULL`, which drops every pre-signup step from acquisition funnels.",
      "Merging every anonymous_id seen on a shared device into the last user who logged in.",
      "Stitching inside one dashboard while other models still count raw device ids."
    ],
    triggerPhrases: [
      "users counted twice across devices",
      "connect anonymous visits to signups",
      "pre-signup events missing from the funnel",
      "unique users look too high",
      "merge logged-out and logged-in activity",
      "cross-device tracking"
    ],
    companionTerms: ["entity-resolution-mdm", "sessionization", "funnel-conversion-window"],
    relatedTerms: ["qualify-deduplication", "late-arriving-data", "incremental-lookback-window", "table-grain"],
    promptRule: "Resolve every anonymous_id to a canonical person through an identity map applied retroactively, and count people by COALESCE(resolved user_id, anonymous_id).",
    promptAvoid: "distinct device ids counted as users or user_id-only filters that drop pre-signup events.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "Eight events from two real people. Counting anonymous_id finds 3 users, filtering to user_id drops 4 pre-login events, and an identity map rolls the laptop and phone sessions into one person with all 7 events.",
      leftTable: {
        name: "events",
        columns: ["anonymous_id", "user_id", "event_name", "event_ts"],
        rows: [
          ["a-71", "NULL", "page_viewed", "2026-03-02 09:00"],
          ["a-71", "NULL", "plan_compared", "2026-03-02 09:04"],
          ["a-71", "u-42", "signed_up", "2026-03-02 09:07"],
          ["a-71", "u-42", "project_created", "2026-03-02 09:12"],
          ["a-90", "NULL", "page_viewed", "2026-03-02 20:15"],
          ["a-90", "u-42", "logged_in", "2026-03-02 20:16"],
          ["a-90", "u-42", "report_shared", "2026-03-02 20:20"],
          ["a-55", "NULL", "page_viewed", "2026-03-02 11:00"]
        ]
      },
      modes: [
        {
          id: "by-anonymous-id",
          label: "Count anonymous_id",
          sqlSnippet: "SELECT anonymous_id, COUNT(*) AS events\nFROM events\nGROUP BY anonymous_id\nORDER BY anonymous_id;",
          outputColumns: ["anonymous_id", "events"],
          outputRows: [
            ["a-55", 1],
            ["a-71", 4],
            ["a-90", 3]
          ],
          status: "warn",
          metricReadout: { label: "People counted", value: "3", delta: "+1 vs 2 real people" },
          highlightRows: [1, 2]
        },
        {
          id: "user-id-only",
          label: "Filter to user_id",
          sqlSnippet: "SELECT user_id, COUNT(*) AS events\nFROM events\nWHERE user_id IS NOT NULL\nGROUP BY user_id;",
          outputColumns: ["user_id", "events"],
          outputRows: [["u-42", 4]],
          status: "warn",
          metricReadout: { label: "Events kept", value: "4 of 8", delta: "pre-login steps lost" },
          highlightRows: [0]
        },
        {
          id: "identity-map",
          label: "Stitch via identity map",
          sqlSnippet: "WITH id_map AS (\n  SELECT anonymous_id, MAX(user_id) AS user_id\n  FROM events GROUP BY anonymous_id\n)\nSELECT COALESCE(m.user_id, e.anonymous_id) AS person_id,\n       COUNT(*) AS events, MIN(e.event_ts) AS first_seen\nFROM events e JOIN id_map m USING (anonymous_id)\nGROUP BY 1\nORDER BY 1;",
          outputColumns: ["person_id", "events", "first_seen"],
          outputRows: [
            ["a-55", 1, "2026-03-02 11:00"],
            ["u-42", 7, "2026-03-02 09:00"]
          ],
          status: "ok",
          metricReadout: { label: "People counted", value: "2", delta: "plan_compared now credited to u-42" },
          highlightRows: [1]
        }
      ]
    }
  },
  {
    slug: "client-vs-server-side-tracking",
    term: "Client-Side vs. Server-Side Event Instrumentation",
    aka: ["server-side tracking", "client-side tracking", "backend event logging", "hybrid instrumentation"],
    domain: "product-behavior-analytics",
    short: "Log business-critical events at the server where they commit; use client SDK events for interface behavior.",
    definition: "Client-side instrumentation sends events from the browser or app SDK, capturing rich interface context such as clicks, scrolls and screen views, but loses events to ad blockers, consent tools, closed tabs and flaky networks, and can be spoofed. Server-side instrumentation emits events from backend services where the business action is committed, giving complete and trustworthy counts for signups, purchases and experiment assignments while seeing little of the interface. Mature stacks log decision-critical events server-side and keep client events for UI behavior, joined on a shared user and request id.",
    voiceLineage: {
      primaryVoice: "Ron Kohavi / Reforge · Instrumentation",
      voiceId: "kohavi-pearl",
      traditionNote: "Experimentation practice learned that metric trust depends on where an event is recorded, so outcomes that drive decisions are logged at the system of record while client telemetry is treated as lossy context."
    },
    typicalValues: [
      "Purchases, subscriptions, signups and experiment exposures logged server-side at commit time",
      "Expect a gap between client and server counts of the same action from blockers, consent and dropped beacons; monitor it rather than assume zero",
      "One event_id carried end to end so client and server copies of an action deduplicate"
    ],
    implementationNotes: [
      "Fire `order_completed` from the order service after the database commit, not from the confirmation page.",
      "Keep client SDK events for UI interactions and send them with `navigator.sendBeacon` or batched transport to cut loss on page unload.",
      "Join client and server streams on user_id plus a shared request or session id, and deduplicate on event_id.",
      "Alert on the client-to-server ratio for an action logged in both places; a sudden drop signals SDK breakage or a blocker update."
    ],
    antiPatterns: [
      "Counting revenue from client-side purchase events, undercounting buyers whose blocker or closed tab dropped the beacon.",
      "Logging experiment exposure on the client after render, so users who leave before the SDK loads vanish unevenly across arms.",
      "Moving everything server-side and losing the interface detail needed to diagnose funnel friction.",
      "Double counting actions logged on both sides without a shared event_id."
    ],
    triggerPhrases: [
      "should we track on the client or the server",
      "ad blockers are hiding our events",
      "analytics numbers do not match the database",
      "missing purchase events",
      "where should we fire events",
      "move tracking server side"
    ],
    companionTerms: ["event-tracking-plan-governance", "sample-ratio-mismatch-srm", "exactly-once-semantics"],
    relatedTerms: ["idempotency", "data-contract", "twymans-law", "late-arriving-data"],
    promptRule: "Log business-critical events and experiment exposures server-side at commit time, keep client events for UI context, and deduplicate shared actions on one event_id.",
    promptAvoid: "client-only purchase or exposure logging used for decision metrics.",
    demoConfig: {
      archetype: "architecture-tradeoff-dial",
      caption: "Weight what the data must do. Revenue and completeness favor server-side logging, interface detail favors the client SDK, and experiment exposure accuracy favors a hybrid with server-side assignment plus client context.",
      axes: ["Completeness under blockers and network loss", "Interface interaction detail", "Ease of implementation", "Trust for revenue metrics", "Experiment exposure accuracy"],
      options: [
        {
          id: "client-sdk",
          label: "Client-side SDK only",
          scores: [55, 95, 85, 40, 65],
          bestFor: "Early-stage UX analytics, click paths and onboarding friction where some loss is tolerable.",
          avoidWhen: "Counting revenue, signups or experiment exposures that feed decisions."
        },
        {
          id: "server-events",
          label: "Server-side events only",
          scores: [95, 30, 55, 96, 85],
          bestFor: "Billing, subscriptions and any metric reconciled to the system of record.",
          avoidWhen: "Diagnosing where users hesitate in the interface; the server never sees scrolls or abandoned forms."
        },
        {
          id: "hybrid",
          label: "Hybrid: server for business events, client for UI",
          scores: [90, 85, 40, 92, 92],
          bestFor: "Experimentation platforms and mature stacks that need trustworthy outcomes plus interface context.",
          avoidWhen: "A small team cannot yet maintain two pipelines and a shared event_id."
        }
      ],
      presets: [
        { id: "revenue", label: "Revenue and billing metrics", recommendedOptionId: "server-events", rationale: "Only commit-time server events reconcile to the ledger regardless of blockers or closed tabs." },
        { id: "ux-funnel", label: "UX funnel and onboarding friction", recommendedOptionId: "client-sdk", rationale: "Interface detail matters most and the server cannot see it; tolerate and monitor the loss." },
        { id: "experiments", label: "Experiment platform", recommendedOptionId: "hybrid", rationale: "Assignment and exposure must be logged server-side to avoid uneven loss across arms, with client context for diagnosis." }
      ]
    }
  },
  {
    slug: "path-analysis-sankey",
    term: "Behavioral Path Analysis & Dead-End Detection",
    aka: ["path analysis", "user flow analysis", "dead-end detection", "next-step analysis", "clickstream paths"],
    domain: "product-behavior-analytics",
    short: "Trace the event sequences users actually take around an anchor step to find exits, loops and dead ends.",
    definition: "Path analysis reconstructs the ordered sequences of events users take before or after an anchor event, usually shown as a Sankey of the most common next and previous steps within a session. Dead-end detection looks for steps where a large share of paths end the session, loop back or hit an error, which pinpoints friction a predefined funnel misses because nobody thought to add that step. Paths are exploratory: they generate hypotheses that are then confirmed with a defined funnel or an experiment.",
    voiceLineage: {
      primaryVoice: "Brian Balfour / Reforge · Behavior Analytics",
      voiceId: "brian-balfour-reforge",
      traditionNote: "Behavior analytics added path exploration beside predefined funnels because the most costly friction often sits on routes nobody modeled, so analysts let the clickstream reveal which steps are worth measuring."
    },
    typicalValues: [
      "Anchor on one event and show 3–5 steps forward or backward within a session",
      "Collapse noise events (heartbeats, scrolls) and consecutive repeats before building paths",
      "Flag a dead end when session exit or an error is the top next step for a material share of users"
    ],
    implementationNotes: [
      "Within sessionized events, take `LEAD(event_name, 1)`, `LEAD(event_name, 2)` and `LEAD(event_name, 3)` over `PARTITION BY session_id ORDER BY event_ts` from each anchor row.",
      "Replace NULL next steps with an explicit `session_end` token so exits appear as a path.",
      "Aggregate path prefixes with user counts, keeping the top N plus an Other bucket so the Sankey stays readable.",
      "Segment by platform, browser and plan to localize a dead end, then codify the confirmed route as a monitored funnel."
    ],
    antiPatterns: [
      "Treating the most common path as the intended one and optimizing for it without checking outcomes.",
      "Leaving heartbeat and scroll events in, so the top next step is noise.",
      "Dropping sessions that end right after the anchor, which hides the dead ends entirely.",
      "Reading a path diagram as causal evidence that one step leads to conversion."
    ],
    triggerPhrases: [
      "where do users go after this screen",
      "what do people do before they churn",
      "find where users get stuck",
      "show me the common user paths",
      "why do people leave at this step",
      "user journey analysis"
    ],
    companionTerms: ["sessionization", "funnel-conversion-window", "event-tracking-plan-governance"],
    relatedTerms: ["survivorship-bias", "simpsons-paradox", "activity-schema"],
    promptRule: "Build paths from sessionized events around one anchor with explicit session_end tokens, collapse noise events, and segment dead ends before confirming them with a funnel or test.",
    promptAvoid: "paths built without exit tokens or read as causal evidence.",
    demoConfig: {
      archetype: "funnel-flow-sankey",
      caption: "Follow users from Connect data source. Overall 30.5% of OAuth openers never come back; the Safari slice shows the dead end is a blocked popup, and a redirect flow lifts first sync from 46% to 69%.",
      modes: [
        {
          id: "all-users",
          label: "All browsers",
          steps: [
            { label: "Clicked Connect data source", count: 10000, pctOfStart: 100 },
            { label: "OAuth popup opened", count: 8200, pctOfStart: 82 },
            { label: "Returned from OAuth", count: 5700, pctOfStart: 57, dropoffNote: "dead end: top next step for 2,500 users is session_end" },
            { label: "First sync completed", count: 4600, pctOfStart: 46 }
          ],
          headlineMetric: { label: "OAuth openers who never return", value: "2,500 (30.5%)" }
        },
        {
          id: "safari",
          label: "Safari only",
          steps: [
            { label: "Clicked Connect data source", count: 2400, pctOfStart: 100 },
            { label: "OAuth popup opened", count: 1300, pctOfStart: 54.2, dropoffNote: "popup blocked; next step is a repeat click loop, then exit" },
            { label: "Returned from OAuth", count: 600, pctOfStart: 25 },
            { label: "First sync completed", count: 480, pctOfStart: 20 }
          ],
          headlineMetric: { label: "Safari click-to-sync", value: "20%" }
        },
        {
          id: "redirect-fix",
          label: "After redirect-based OAuth",
          steps: [
            { label: "Clicked Connect data source", count: 10000, pctOfStart: 100 },
            { label: "OAuth page opened (redirect)", count: 9500, pctOfStart: 95 },
            { label: "Returned from OAuth", count: 8300, pctOfStart: 83 },
            { label: "First sync completed", count: 6900, pctOfStart: 69 }
          ],
          headlineMetric: { label: "Click-to-first-sync", value: "69%" }
        }
      ]
    }
  },
  {
    slug: "strict-vs-loose-funnel-order",
    term: "Strict-Order vs. Any-Order Funnel Evaluation",
    aka: ["funnel step ordering", "any-order funnel", "strict-order funnel", "sequential funnel matching", "directly-followed funnel"],
    domain: "product-behavior-analytics",
    short: "The step-ordering rule (any order, strict order, directly followed) is part of a funnel's definition and moves conversion.",
    definition: "Funnel tools evaluate steps under different ordering rules: any order counts users who did every step in the window regardless of sequence, strict order requires each step after the previous one with other events allowed between, and directly-followed order forbids events between steps. The same events produce different conversion rates under each rule, and the right one depends on whether the product enforces a sequence. The rule must be stated, together with the window and counting unit, whenever a funnel number is shared.",
    voiceLineage: {
      primaryVoice: "Brian Balfour / Reforge · Product Analytics",
      voiceId: "brian-balfour-reforge",
      traditionNote: "Analytics tools expose step-ordering semantics as a funnel setting, and practitioners learned to treat that setting as part of the metric definition because it can move conversion as much as a product change does."
    },
    typicalValues: [
      "Strict order with other events allowed between steps is the usual default for enforced flows such as checkout",
      "Any order fits discovery funnels where users legitimately take steps in different sequences",
      "Directly-followed order only for single-screen flows; it is very sensitive to logging noise"
    ],
    implementationNotes: [
      "In SQL, take each user's first step-1 time, then the first step-2 time after it (`MIN(CASE WHEN event_name = 'cart_added' AND event_ts > s1_ts THEN event_ts END)`), and so on within the window.",
      "For any order, take each step's first timestamp independently within the window and require all of them to be non-null.",
      "Record the ordering rule, window and unit (user, session or account) in the metric registry entry.",
      "When migrating analytics tools, recompute history under the new tool's default rule before comparing."
    ],
    antiPatterns: [
      "Comparing a strict-order funnel from one tool with an any-order funnel from another and calling the gap a regression.",
      "Using any order for checkout, crediting reorder-button purchases to users who never viewed the product in the window.",
      "Using directly-followed order on noisy client events, so one background event breaks a conversion.",
      "Joining step tables on user_id without timestamp conditions, which is any order by accident."
    ],
    triggerPhrases: [
      "funnel numbers differ between tools",
      "does step order matter in a funnel",
      "conversion changed after switching analytics tools",
      "build a checkout funnel in sql",
      "users skip steps in the funnel",
      "strict or any order funnel"
    ],
    companionTerms: ["funnel-conversion-window", "sessionization", "metric-registry"],
    relatedTerms: ["metric-drift-bi-sprawl", "fanout-join", "simpsons-paradox"],
    promptRule: "State and implement the funnel step-ordering rule (any order, strict order or directly followed) together with the window and counting unit.",
    promptAvoid: "unordered step joins and cross-tool funnel comparisons with different ordering rules.",
    demoConfig: {
      archetype: "funnel-flow-sankey",
      caption: "Same 10,000 product viewers, three matching rules: any order reports 15.0% purchase conversion, strict order 13.8%, and directly followed only 6.1% because reading reviews between steps disqualifies users.",
      modes: [
        {
          id: "any-order",
          label: "Any order",
          steps: [
            { label: "Viewed product", count: 10000, pctOfStart: 100 },
            { label: "Added to cart", count: 3100, pctOfStart: 31 },
            { label: "Started checkout", count: 2000, pctOfStart: 20 },
            { label: "Purchased", count: 1500, pctOfStart: 15, dropoffNote: "includes 120 reorder-button purchases made before any product view" }
          ],
          headlineMetric: { label: "View-to-purchase", value: "15.0%" }
        },
        {
          id: "strict-order",
          label: "Strict order (events allowed between)",
          steps: [
            { label: "Viewed product", count: 10000, pctOfStart: 100 },
            { label: "Added to cart", count: 2900, pctOfStart: 29 },
            { label: "Started checkout", count: 1850, pctOfStart: 18.5 },
            { label: "Purchased", count: 1380, pctOfStart: 13.8 }
          ],
          headlineMetric: { label: "View-to-purchase", value: "13.8%" }
        },
        {
          id: "directly-followed",
          label: "Directly followed (no events between)",
          steps: [
            { label: "Viewed product", count: 10000, pctOfStart: 100 },
            { label: "Added to cart", count: 1600, pctOfStart: 16, dropoffNote: "review reads and size-guide opens between steps break the match" },
            { label: "Started checkout", count: 900, pctOfStart: 9 },
            { label: "Purchased", count: 610, pctOfStart: 6.1 }
          ],
          headlineMetric: { label: "View-to-purchase", value: "6.1%" }
        }
      ]
    }
  },
  {
    slug: "viral-coefficient-k-factor",
    term: "Viral Coefficient (K-Factor) & Cycle Time",
    aka: ["K-factor", "viral coefficient", "viral cycle time", "referral amplification", "invites per user times conversion"],
    domain: "product-behavior-analytics",
    short: "New users each user brings in (invites × invite conversion), plus how long one referral generation takes.",
    definition: "The viral coefficient K is the number of new users each user brings in through invites, shares or embedded content: invites sent per user times the conversion rate of those invites. Below 1, a seed of N users eventually yields about N ÷ (1 − K) users in total, which amplifies other acquisition but cannot grow on its own; above 1, each generation is larger than the last until the market saturates. Viral cycle time, the delay between a user joining and their invitees joining, sets how fast generations arrive, so a lower K with a short cycle can beat a higher K with a slow one over a fixed horizon.",
    voiceLineage: {
      primaryVoice: "Brian Balfour / Reforge · Growth Loops",
      voiceId: "brian-balfour-reforge",
      traditionNote: "Viral growth analysis adapted reproduction-number thinking from epidemiology to products, treating each referral cohort as a generation whose size is the previous one times K and whose arrival speed is set by cycle time."
    },
    typicalValues: [
      "K = invites per user × invite conversion, for example 4 invites × 15% = 0.6",
      "Total users from a seed of N when K < 1: N ÷ (1 − K), so K = 0.6 is a 2.5× amplifier",
      "Cycle time reported as the median days from inviter signup to invitee signup"
    ],
    implementationNotes: [
      "Log `invite_sent` with inviter_id and invite_id, and attach invite_id to the invitee's `signed_up` event.",
      "Compute K per weekly signup cohort as attributed invitee signups divided by cohort size within a fixed window such as 30 days.",
      "Measure cycle time from inviter signup_at to invitee signup_at and track its median and 75th percentile.",
      "Separate invite-attributed K from unattributable word of mouth, and validate invite incentives with a holdout."
    ],
    antiPatterns: [
      "Calling a product viral at K = 0.3 and forecasting exponential growth from it.",
      "Measuring K over an open-ended window, so older cohorts look more viral than recent ones.",
      "Counting invites sent instead of invitees who signed up, inflating K with spammy prompts.",
      "Ignoring cycle time when comparing two referral designs over a fixed quarter."
    ],
    triggerPhrases: [
      "is our product viral",
      "how many users does each user bring",
      "referral program impact",
      "word of mouth growth rate",
      "invite flow performance",
      "can we grow through referrals alone"
    ],
    companionTerms: ["network-effects-sutva", "cohort-retention", "funnel-conversion-window"],
    relatedTerms: ["survivorship-bias", "overall-evaluation-criterion", "difference-in-differences"],
    promptRule: "Compute K as attributed invitee signups per cohort member within a fixed window, and report the 1 ÷ (1 − K) amplification and viral cycle time together.",
    promptAvoid: "exponential growth forecasts from K below 1 and invite counts used as K.",
    demoConfig: {
      archetype: "curve-slider-sim",
      caption: "Cumulative users from a seed cohort; K = 1 + slider ÷ 100. After 12 cycles K = 0.5 adds 100% of the seed and K = 0.8 adds 373%; above K = 1 it compounds off the chart. At a 3-day cycle, 12 cycles take 36 days.",
      xLabel: "Referral cycles since seed cohort",
      yLabel: "Users as % of seed (seed = 100)",
      xRange: [0, 12],
      yRange: [0, 600],
      formulaId: "power-law-retention",
      sliders: [
        { id: "acquisitionGrowth", label: "Generation size vs previous (K − 1)", min: -90, max: 20, step: 5, defaultValue: -50, unit: "%" },
        { id: "floor", label: "Referred users who stay active", min: 0, max: 100, step: 5, defaultValue: 100, unit: "%" }
      ],
      presets: [
        { label: "K = 0.5", values: { acquisitionGrowth: -50, floor: 100 } },
        { label: "K = 0.8", values: { acquisitionGrowth: -20, floor: 100 } },
        { label: "K = 0.8, 40% stay active", values: { acquisitionGrowth: -20, floor: 40 } }
      ],
      readouts: [
        { id: "blendedGrowth", label: "Users added beyond the seed after 12 cycles", unit: "%" },
        { id: "atEnd", label: "Share of a generation still active after 12 cycles", unit: "%" }
      ]
    }
  },
  {
    slug: "product-qualified-lead-pql",
    term: "Product-Qualified Lead (PQL) Scoring",
    aka: ["PQL", "product qualified lead", "usage-based lead scoring", "product-led sales signal"],
    domain: "product-behavior-analytics",
    short: "Rank free and trial accounts by in-product value signals plus fit, so sales and upgrade prompts reach buyers.",
    definition: "A product-qualified lead is a free or trial account whose in-product behavior, such as inviting teammates, hitting plan limits or connecting integrations, signals readiness to buy, usually combined with firmographic fit. PQL scoring ranks accounts on those usage signals so sales outreach and upgrade prompts go to accounts already getting value instead of to form-fill leads. The score is validated by how much better PQLs convert than other accounts and by whether sales touches add conversions beyond what self-serve would have produced.",
    voiceLineage: {
      primaryVoice: "Brian Balfour / Reforge · PLG",
      voiceId: "brian-balfour-reforge",
      traditionNote: "Product-led growth replaced marketing-qualified leads based on content downloads with usage evidence from the product itself, so routing to sales follows demonstrated value rather than stated interest."
    },
    typicalValues: [
      "3–6 usage signals tied to value (teammates invited, limit reached, integration connected) combined with a fit filter",
      "On a past cohort, PQL conversion should be several times the non-PQL rate within the same window",
      "Re-score daily or weekly; usage signals go stale within weeks"
    ],
    implementationNotes: [
      "Build `fct_account_usage_daily` and compute each signal over a trailing 14-day window per account.",
      "Fit a points score or logistic model on a historical cohort labeled `converted_within_60d`, using only signals observed before conversion.",
      "Join firmographic fit from the CRM and define PQL as usage score ≥ 70 and fit ≥ medium.",
      "Sync PQL flags to the CRM with reverse ETL and hold a random slice out of sales outreach to measure incremental lift."
    ],
    antiPatterns: [
      "Training the score on signals logged after upgrade, such as settings only paid plans can open, which leaks the label.",
      "Routing every high-usage account to sales, including low-fit freelancers who would self-serve to a small plan.",
      "Judging PQLs by sales-closed revenue without a holdout, crediting sales for conversions that would have happened anyway.",
      "Setting the threshold once and never recalibrating as plans and the product change."
    ],
    triggerPhrases: [
      "which free users should sales call",
      "lead scoring from product usage",
      "who is ready to upgrade",
      "define a product qualified lead",
      "trial accounts likely to convert",
      "plg sales handoff"
    ],
    companionTerms: ["data-leakage", "reverse-etl", "feature-store-point-in-time"],
    relatedTerms: ["precision-recall-threshold", "calibration-curve", "confounding-backdoor-criterion"],
    promptRule: "Score PQLs from pre-conversion usage signals plus a fit filter, validate against a historical cohort and measure sales lift with a holdout.",
    promptAvoid: "post-conversion signals in the score and sales credit without a holdout.",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "10,000 free accounts by fit and usage score. Fit-plus-usage PQLs are 7% of accounts but convert at 18.9% and hold 43.6% of conversions; usage-only routing adds 300 low-fit accounts and drops PQL conversion to 15.0%.",
      rowLabels: ["High fit (target size and industry)", "Medium fit", "Low fit"],
      colLabels: ["Usage score 0–39", "Usage score 40–69", "Usage score 70–100"],
      colorScale: "sequential",
      modes: [
        {
          id: "conversion-fit-usage",
          label: "60-day paid conversion, fit + usage PQL",
          cells: [
            [
              { value: 2, display: "2%", detail: "1,200 accounts, 24 converted" },
              { value: 8, display: "8%", detail: "500 accounts, 40 converted" },
              { value: 24, display: "24%", detail: "PQL: 300 accounts, 72 converted", state: "active" }
            ],
            [
              { value: 1, display: "1%", detail: "2,400 accounts, 24 converted" },
              { value: 5, display: "5%", detail: "700 accounts, 35 converted" },
              { value: 15, display: "15%", detail: "PQL: 400 accounts, 60 converted", state: "active" }
            ],
            [
              { value: 0.5, display: "0.5%", detail: "3,600 accounts, 18 converted" },
              { value: 2, display: "2%", detail: "600 accounts, 12 converted" },
              { value: 6, display: "6%", detail: "300 accounts, 18 converted, mostly self-serve to the smallest plan" }
            ]
          ],
          summaryReadout: { label: "PQL conversion (fit ≥ medium, usage ≥ 70)", value: "18.9% vs 1.8% for the other 9,300 accounts" }
        },
        {
          id: "account-counts",
          label: "Accounts per cell",
          cells: [
            [
              { value: 1200, display: "1,200", detail: "High fit, low usage: nurture with onboarding help" },
              { value: 500, display: "500", detail: "High fit, medium usage" },
              { value: 300, display: "300", detail: "PQL cell", state: "active" }
            ],
            [
              { value: 2400, display: "2,400", detail: "Medium fit, low usage" },
              { value: 700, display: "700", detail: "Medium fit, medium usage" },
              { value: 400, display: "400", detail: "PQL cell", state: "active" }
            ],
            [
              { value: 3600, display: "3,600", detail: "Low fit, low usage" },
              { value: 600, display: "600", detail: "Low fit, medium usage" },
              { value: 300, display: "300", detail: "High usage but low fit: leave to self-serve upgrade prompts" }
            ]
          ],
          summaryReadout: { label: "Routed to sales as PQLs", value: "700 of 10,000 accounts, 132 of 303 conversions (43.6%)" }
        },
        {
          id: "usage-only",
          label: "Usage-only PQL (no fit filter)",
          cells: [
            [
              { value: 2, display: "2%", detail: "1,200 accounts, 24 converted" },
              { value: 8, display: "8%", detail: "500 accounts, 40 converted" },
              { value: 24, display: "24%", detail: "PQL: 300 accounts, 72 converted", state: "active" }
            ],
            [
              { value: 1, display: "1%", detail: "2,400 accounts, 24 converted" },
              { value: 5, display: "5%", detail: "700 accounts, 35 converted" },
              { value: 15, display: "15%", detail: "PQL: 400 accounts, 60 converted", state: "active" }
            ],
            [
              { value: 0.5, display: "0.5%", detail: "3,600 accounts, 18 converted" },
              { value: 2, display: "2%", detail: "600 accounts, 12 converted" },
              { value: 6, display: "6%", detail: "PQL under usage-only routing: 300 low-fit accounts take sales time", state: "warn" }
            ]
          ],
          summaryReadout: { label: "Usage-only PQL conversion", value: "150 of 1,000 accounts = 15.0%" }
        }
      ]
    }
  },
  {
    slug: "freemium-paywall-conversion",
    term: "Freemium & Free-Trial Paywall Conversion",
    aka: ["free-to-paid conversion", "trial-to-paid conversion", "paywall placement", "opt-in vs opt-out trial"],
    domain: "product-behavior-analytics",
    short: "Compare freemium and trial paywall models on a shared top-of-funnel denominator and a fixed conversion window.",
    definition: "Freemium and free-trial models gate payment differently: freemium offers a permanently free tier and converts users who outgrow it, an opt-in trial gives full access for a fixed period without a card, and an opt-out trial requires a card and bills automatically unless cancelled. Each model changes who enters the funnel, so trial-to-paid or free-to-paid rates are not comparable across models without a shared top-of-funnel denominator and a fixed conversion window. Paywall placement, which features or limits sit behind payment, decides whether users hit the wall after experiencing value or before.",
    voiceLineage: {
      primaryVoice: "Brian Balfour / Reforge · Monetization",
      voiceId: "brian-balfour-reforge",
      traditionNote: "Monetization practice treats the paywall as a product design choice whose placement relative to the aha moment shapes both conversion and the size and quality of the free base."
    },
    typicalValues: [
      "Compare models on signup-start-to-paid within a fixed window (for example 90 days), never on trial-to-paid alone",
      "Place limits after activation, so users hit the wall once they have experienced the core value",
      "Track refunds and early cancellations for card-required trials, since auto-billing can inflate first-cycle conversion"
    ],
    implementationNotes: [
      "Model `fct_trials` with start, activation, conversion and cancellation timestamps plus the paywall model in force at signup.",
      "Compute conversion per signup cohort within a fixed window, excluding cohorts whose window is still open.",
      "Log `paywall_viewed` with the limit or feature that triggered it, and compare conversion by trigger and by activation status.",
      "Test paywall changes with signup-level randomization, measuring paid conversion and 90-day revenue retention, not just upgrades."
    ],
    antiPatterns: [
      "Celebrating a card-required trial's trial-to-paid rate while it turned away most of the top of funnel.",
      "Placing the paywall before activation, so users must pay or leave before experiencing value.",
      "Counting auto-billed card trials as conversions before the refund window closes.",
      "Comparing freemium 30-day conversion with trial conversion, when free users upgrade over months."
    ],
    triggerPhrases: [
      "freemium or free trial",
      "should we require a credit card for the trial",
      "trial to paid conversion",
      "where should the paywall go",
      "free users never upgrade",
      "upgrade rate on the free plan"
    ],
    companionTerms: ["funnel-conversion-window", "cohort-retention", "overall-evaluation-criterion"],
    relatedTerms: ["survivorship-bias", "guardrail-metrics-experiment", "logo-vs-net-dollar-retention"],
    promptRule: "Compare paywall models on signup-start-to-paid conversion within a fixed window and place limits after activation.",
    promptAvoid: "trial-to-paid rates compared across models with different denominators.",
    demoConfig: {
      archetype: "funnel-flow-sankey",
      caption: "Same 10,000 signup starts under three paywall models. The card-required trial boasts 30% trial-to-paid but admits only 20% of starts; on start-to-paid within 90 days the models land at 1.6%, 4.2% and 6.0%.",
      modes: [
        {
          id: "freemium",
          label: "Freemium",
          steps: [
            { label: "Signup started", count: 10000, pctOfStart: 100 },
            { label: "Free account created", count: 8000, pctOfStart: 80 },
            { label: "Activated within 14 days", count: 3600, pctOfStart: 36 },
            { label: "Paid within 90 days", count: 160, pctOfStart: 1.6, dropoffNote: "2% of free accounts; many upgrade after 90 days" }
          ],
          headlineMetric: { label: "Start-to-paid (90 days)", value: "1.6%" }
        },
        {
          id: "trial-no-card",
          label: "14-day trial, no card",
          steps: [
            { label: "Signup started", count: 10000, pctOfStart: 100 },
            { label: "Trial started", count: 7000, pctOfStart: 70 },
            { label: "Activated within 14 days", count: 2800, pctOfStart: 28 },
            { label: "Paid within 90 days", count: 420, pctOfStart: 4.2, dropoffNote: "6% trial-to-paid" }
          ],
          headlineMetric: { label: "Start-to-paid (90 days)", value: "4.2%" }
        },
        {
          id: "trial-card",
          label: "14-day trial, card required",
          steps: [
            { label: "Signup started", count: 10000, pctOfStart: 100 },
            { label: "Trial started", count: 2000, pctOfStart: 20, dropoffNote: "card request turns away 80% of starts" },
            { label: "Activated within 14 days", count: 1100, pctOfStart: 11 },
            { label: "Paid within 90 days", count: 600, pctOfStart: 6, dropoffNote: "30% trial-to-paid, before refunds" }
          ],
          headlineMetric: { label: "Start-to-paid (90 days)", value: "6.0%" }
        }
      ]
    }
  },
  {
    slug: "onboarding-friction-drop-off",
    term: "Onboarding Step Friction & Drop-Off Elasticity",
    aka: ["onboarding drop-off", "signup friction", "form field friction", "drop-off elasticity", "step friction cost"],
    domain: "product-behavior-analytics",
    short: "The conversion each onboarding step, field or prompt costs, and how much completion changes when it is removed.",
    definition: "Onboarding friction is the conversion cost of each step, field, permission prompt or wait a new user must pass before reaching value, and drop-off elasticity is how much step completion changes when that requirement is added or removed. Because step conversion multiplies through the funnel, a loss early in onboarding removes users from every later stage. Each requirement's cost is weighed against what it buys, such as data quality, security or personalization, ideally by testing removal or deferral rather than guessing from a drop-off chart.",
    voiceLineage: {
      primaryVoice: "Brian Balfour / Reforge · Activation",
      voiceId: "brian-balfour-reforge",
      traditionNote: "Activation practice treats every onboarding requirement as a price paid in users, so teams justify, defer or remove steps by measuring the marginal drop-off each one causes."
    },
    typicalValues: [
      "Step conversion = users completing the step ÷ users who reached it, within the same session or a short window",
      "Defer non-essential asks (profile details, team invites) until after the first value moment",
      "Test removals with randomized assignment; drop-off charts show where users leave, not why"
    ],
    implementationNotes: [
      "Instrument `onboarding_step_viewed` and `onboarding_step_completed` with step_id and flow_version so every step's conversion is measurable.",
      "Compute per-step conversion and time-on-step, flagging steps with both high drop-off and long dwell as friction candidates.",
      "A/B test removing or deferring the candidate step, with downstream activation as the success metric and lead quality as a guardrail.",
      "Version onboarding flows in the event schema so funnels across versions are never silently mixed."
    ],
    antiPatterns: [
      "Removing qualification fields to lift signups, then flooding sales with unqualified leads and calling it growth.",
      "Assuming the step with the biggest drop is the most fixable without checking who reaches it.",
      "Comparing step conversion across flow versions without recording which version each user saw.",
      "Measuring only form completion and ignoring whether the extra signups activate."
    ],
    triggerPhrases: [
      "where do users drop off in onboarding",
      "should we remove signup fields",
      "our signup form is too long",
      "reduce onboarding friction",
      "onboarding completion rate",
      "why do users abandon setup"
    ],
    companionTerms: ["funnel-conversion-window", "guardrail-metrics-experiment", "overall-evaluation-criterion"],
    relatedTerms: ["survivorship-bias", "sessionization", "statistical-power-mde"],
    promptRule: "Measure per-step onboarding conversion with versioned events and test removing or deferring steps against downstream activation and lead-quality guardrails.",
    promptAvoid: "cutting steps based on drop-off charts alone.",
    demoConfig: {
      archetype: "funnel-flow-sankey",
      caption: "Slide required signup fields from 3 to 9. Form completion falls from 62% to 40% and onboarded users from 3,470 to 2,240, while later step rates stay at 80% and 70%: friction at the top compounds downstream.",
      slider: { id: "requiredFields", label: "Required signup fields", min: 3, max: 9, step: 3, defaultValue: 6, unit: "fields" },
      modes: [
        {
          id: "fields-3",
          label: "3 required fields",
          steps: [
            { label: "Landed on signup", count: 10000, pctOfStart: 100 },
            { label: "Submitted signup form", count: 6200, pctOfStart: 62, dropoffNote: "fewer qualification fields; enrich company data later" },
            { label: "Verified email", count: 4960, pctOfStart: 49.6 },
            { label: "Completed onboarding checklist", count: 3470, pctOfStart: 34.7 }
          ],
          headlineMetric: { label: "Landed-to-onboarded", value: "34.7%" }
        },
        {
          id: "fields-6",
          label: "6 required fields",
          steps: [
            { label: "Landed on signup", count: 10000, pctOfStart: 100 },
            { label: "Submitted signup form", count: 5100, pctOfStart: 51 },
            { label: "Verified email", count: 4080, pctOfStart: 40.8 },
            { label: "Completed onboarding checklist", count: 2860, pctOfStart: 28.6 }
          ],
          headlineMetric: { label: "Landed-to-onboarded", value: "28.6%" }
        },
        {
          id: "fields-9",
          label: "9 required fields",
          steps: [
            { label: "Landed on signup", count: 10000, pctOfStart: 100 },
            { label: "Submitted signup form", count: 4000, pctOfStart: 40, dropoffNote: "job title, phone and team size asked before any value" },
            { label: "Verified email", count: 3200, pctOfStart: 32 },
            { label: "Completed onboarding checklist", count: 2240, pctOfStart: 22.4 }
          ],
          headlineMetric: { label: "Landed-to-onboarded", value: "22.4%" }
        }
      ]
    }
  },
  {
    slug: "retention-flattening-asymptote",
    term: "Retention Curve Flattening (Product–Market Fit Signal)",
    aka: ["retention asymptote", "retention plateau", "flattening retention curve", "terminal retention", "PMF retention test"],
    domain: "product-behavior-analytics",
    short: "A cohort retention curve that levels off at a non-zero floor signals product–market fit; one decaying to zero does not.",
    definition: "A cohort retention curve that flattens to a stable, non-zero asymptote shows that some users have found lasting value, and is one of the clearest quantitative signals of product–market fit. A curve that keeps declining toward zero means every cohort eventually leaves, so acquisition only delays the decline. Practitioners read the shape across successive cohorts: a rising asymptote in newer cohorts indicates product improvement, while a curve that flattens only for old cohorts may reflect survivorship of early adopters.",
    voiceLineage: {
      primaryVoice: "Brian Balfour / Reforge · Retention",
      voiceId: "brian-balfour-reforge",
      traditionNote: "Retention practice reads product–market fit from the shape of cohort curves rather than from growth, because only a flattening curve implies a durable base that acquisition can compound on."
    },
    typicalValues: [
      "Call a curve flat when period-over-period change stays within about 1 point for several consecutive periods",
      "Plot at the product's natural frequency (weekly or monthly) on a core value action, by signup cohort",
      "Compare asymptotes across successive cohorts; newer cohorts flattening higher is the improvement signal"
    ],
    implementationNotes: [
      "Build a cohort × period matrix of the share of each signup cohort active on a core action, excluding incomplete periods.",
      "Fit a curve with a floor, for example `a + b·(1 + t)^(−c)`, per cohort and report the fitted asymptote with an interval.",
      "Weight cohorts by size when averaging and show the newest cohorts separately from the blended curve.",
      "Check the asymptote by segment and channel, since a flat blended curve can hide one segment decaying to zero."
    ],
    antiPatterns: [
      "Declaring product–market fit from a curve that only looks flat because the y-axis is truncated or there are too few periods.",
      "Averaging cohorts of very different ages so the tail is just the oldest cohort's survivors.",
      "Counting any login as active, so a notification-driven floor masks real churn.",
      "Reading a blended active-user trend as retention."
    ],
    triggerPhrases: [
      "do we have product market fit",
      "does our retention curve flatten",
      "retention keeps declining every month",
      "what does good retention look like",
      "will these users stick long term",
      "is retention leveling off"
    ],
    companionTerms: ["cohort-retention", "survivorship-bias", "logo-vs-net-dollar-retention"],
    relatedTerms: ["simpsons-paradox", "funnel-conversion-window", "selection-bias-truncation"],
    promptRule: "Judge retention by whether cohort curves on a core action flatten to a stable non-zero asymptote, compared across successive cohorts and segments.",
    promptAvoid: "blended active-user trends and truncated axes offered as retention evidence.",
    demoConfig: {
      archetype: "curve-slider-sim",
      caption: "Two years of a cohort's retention. With a 30% floor the curve reads 45.0% at month 12 and 40.1% at month 24, nearly flat; set the floor to 0 and it keeps sliding to 14.5%, the no-fit pattern.",
      xLabel: "Months since signup",
      yLabel: "% of cohort active on the core action",
      xRange: [0, 24],
      yRange: [0, 100],
      formulaId: "power-law-retention",
      sliders: [
        { id: "decay", label: "Early decay rate", min: 0.1, max: 1.5, step: 0.05, defaultValue: 0.6 },
        { id: "floor", label: "Long-run floor (asymptote)", min: 0, max: 50, step: 1, defaultValue: 30, unit: "%" }
      ],
      presets: [
        { label: "Product–market fit: flattens at 30%", values: { decay: 0.6, floor: 30 } },
        { label: "No fit: decays toward zero", values: { decay: 0.6, floor: 0 } },
        { label: "Fast early drop, small core", values: { decay: 1.2, floor: 12 } }
      ],
      readouts: [
        { id: "m3", label: "Active at month 3", unit: "%" },
        { id: "m12", label: "Active at month 12", unit: "%" },
        { id: "atEnd", label: "Active at month 24", unit: "%" }
      ]
    }
  },
  {
    slug: "resurrection-reactivation-rate",
    term: "Dormant User Resurrection & Win-Back Rate",
    aka: ["win-back rate", "resurrection rate", "dormant user reactivation", "lapsed user return rate"],
    domain: "product-behavior-analytics",
    short: "Share of dormant users who return to a core action, with campaign impact measured against a randomized holdout.",
    definition: "The resurrection rate is the share of dormant users, those inactive beyond the product's lapse threshold, who return to a core action in a period, and the win-back rate is the same measure for users targeted by a reactivation campaign. Because some dormant users come back on their own, campaign impact is the difference between targeted users and a randomized holdout, not the raw return rate. Durable resurrection is judged by whether returners stay active afterwards, since many come back once and lapse again.",
    voiceLineage: {
      primaryVoice: "Brian Balfour / Reforge · Retention",
      voiceId: "brian-balfour-reforge",
      traditionNote: "Retention practice treats dormant users as a distinct pool with its own inflows and outflows, measuring win-back against a holdout because organic returns are otherwise credited to the campaign."
    },
    typicalValues: [
      "Dormant = no core action for longer than the lapse threshold, often 2–3× the typical return gap",
      "Hold out a random 5–10% of eligible dormant users from every win-back program",
      "Report 30-day post-return retention of resurrected users beside the return rate"
    ],
    implementationNotes: [
      "Snapshot the dormant pool at campaign start (`last_core_action_at < as_of - INTERVAL '60 days'`) and randomize treatment vs holdout before sending.",
      "Count returns as a core action within 14 days for every assigned user, including undelivered sends (intention to treat).",
      "Compute incremental win-back = treatment return rate − holdout return rate, with a confidence interval.",
      "Track resurrected users' activity 30 and 60 days after return and feed resurrections into growth accounting."
    ],
    antiPatterns: [
      "Crediting every returning dormant user to the campaign, including those who would have come back anyway.",
      "Measuring only users who opened the email, which selects the most engaged and inflates win-back.",
      "Counting a single notification-triggered app open as resurrection.",
      "Mixing users dormant 61 days with users dormant two years in one rate."
    ],
    triggerPhrases: [
      "how many lapsed users can we win back",
      "did the reactivation campaign work",
      "bring back inactive users",
      "dormant users returning",
      "win-back email results",
      "reactivation rate for old accounts"
    ],
    companionTerms: ["cohort-retention", "overall-evaluation-criterion"],
    relatedTerms: ["survivorship-bias", "regression-to-the-mean", "statistical-power-mde", "selection-bias-truncation"],
    promptRule: "Measure win-back as the return rate of targeted dormant users minus a randomized holdout, using intention to treat, and report post-return retention.",
    promptAvoid: "raw or opener-only return rates credited to the campaign.",
    demoConfig: {
      archetype: "funnel-flow-sankey",
      caption: "A win-back campaign brings back 4.0% of 50,000 dormant users, but the randomized holdout returns 3.0% with no contact: true lift is 1.0 pp, and 30 days later 1.4% vs 1.05% are still active.",
      modes: [
        {
          id: "campaign",
          label: "Win-back campaign (treatment)",
          steps: [
            { label: "Dormant users assigned (60+ days inactive)", count: 50000, pctOfStart: 100 },
            { label: "Win-back message delivered", count: 40000, pctOfStart: 80 },
            { label: "Clicked through", count: 6000, pctOfStart: 12 },
            { label: "Returned to a core action within 14 days", count: 2000, pctOfStart: 4, dropoffNote: "includes users who would have returned anyway" },
            { label: "Still active 30 days later", count: 700, pctOfStart: 1.4 }
          ],
          headlineMetric: { label: "Incremental win-back vs holdout", value: "+1.0 pp (4.0% vs 3.0%)" }
        },
        {
          id: "holdout",
          label: "Randomized holdout (no contact)",
          steps: [
            { label: "Dormant users held out (60+ days inactive)", count: 10000, pctOfStart: 100 },
            { label: "Returned to a core action within 14 days", count: 300, pctOfStart: 3, dropoffNote: "organic resurrection baseline" },
            { label: "Still active 30 days later", count: 105, pctOfStart: 1.05 }
          ],
          headlineMetric: { label: "Organic resurrection rate", value: "3.0%" }
        }
      ]
    }
  },
  {
    slug: "bot-traffic-telemetry-filtering",
    term: "Bot & Internal Traffic Filtering in Product Telemetry",
    aka: ["bot filtering", "non-human traffic", "internal traffic exclusion", "QA account filtering", "spider and bot list"],
    domain: "product-behavior-analytics",
    short: "Remove crawlers, scrapers, monitors and employee or QA traffic with versioned, layered filters before computing metrics.",
    definition: "Product telemetry contains non-human and internal traffic, such as crawlers, uptime monitors, headless-browser scrapers, load tests and employees or QA accounts using the product, which inflates sessions and distorts conversion and engagement metrics. Filtering combines declared signals (bot user agents, published bot lists, employee and test-account flags, office networks) with behavioral rules such as implausible event rates, because sophisticated bots present normal browser user agents. Filters must be versioned and applied identically to every metric and experiment, since bots can also split unevenly across experiment arms.",
    voiceLineage: {
      primaryVoice: "Ron Kohavi · Data Quality",
      voiceId: "kohavi-pearl",
      traditionNote: "Experimentation practice found that bots and internal users can dominate raw event counts and even flip experiment results, so trustworthy metrics start by defining and versioning who counts as a real user."
    },
    typicalValues: [
      "Layered filters: declared bot user agents and bot lists, then internal account and network flags, then behavioral rules (implausible events per minute, zero dwell)",
      "Monitor the excluded share over time; a sudden jump signals a new crawler or a broken filter",
      "Apply the same versioned filter to experiment analysis and SRM checks"
    ],
    implementationNotes: [
      "Add `is_bot`, `is_internal` and `filter_version` columns in `stg_sessions`, joining user agents to a maintained bot list and accounts to an employee and test-account table.",
      "Flag behavioral outliers such as more than 100 events per minute, and review samples before excluding them.",
      "Apply exclusions once in the shared semantic layer filter rather than in individual dashboards.",
      "Re-run SRM and key metrics with and without bot filtering for each experiment; a large difference means bots split unevenly."
    ],
    antiPatterns: [
      "Filtering on user agent strings alone, letting scrapers that spoof a desktop browser through.",
      "Excluding every datacenter IP, which also drops real users behind corporate cloud proxies.",
      "Leaving employee and QA accounts in product metrics, so launch-day dogfooding looks like adoption.",
      "Changing the filter without versioning it, creating unexplained steps in historical metrics."
    ],
    triggerPhrases: [
      "traffic spike but no conversions",
      "exclude bots from analytics",
      "remove internal users from metrics",
      "conversion rate dropped suddenly",
      "sessions with hundreds of events in seconds",
      "filter out qa and test accounts"
    ],
    companionTerms: ["sample-ratio-mismatch-srm", "twymans-law", "semantic-layer"],
    relatedTerms: ["volume-anomaly-detection", "sessionization", "aa-test-calibration", "metric-drift-bi-sprawl"],
    promptRule: "Exclude bots and internal traffic with a versioned, layered filter of declared lists, account flags and behavioral rules applied once in the shared metric layer.",
    promptAvoid: "user-agent-only bot filters and per-dashboard exclusions.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "Ten sessions, two purchases. Raw conversion reads 20.0%; a user-agent filter reaches 28.6% but keeps a disguised scraper and a QA session; layered rules isolate 5 human sessions converting at 40.0%.",
      leftTable: {
        name: "sessions",
        columns: ["session_id", "user_agent", "network", "events", "duration_s", "converted"],
        rows: [
          ["s01", "Chrome 131", "residential", 14, 320, 1],
          ["s02", "Safari 18", "mobile", 6, 95, 0],
          ["s03", "HeadlessChrome 131", "datacenter", 220, 40, 0],
          ["s04", "Googlebot 2.1", "datacenter", 35, 12, 0],
          ["s05", "Chrome 131", "office_vpn", 48, 900, 0],
          ["s06", "Firefox 133", "residential", 9, 210, 1],
          ["s07", "Chrome 131", "datacenter", 410, 30, 0],
          ["s08", "Edge 131", "residential", 4, 60, 0],
          ["s09", "Safari 18", "mobile", 11, 180, 0],
          ["s10", "python-requests 2.32", "datacenter", 90, 5, 0]
        ]
      },
      modes: [
        {
          id: "raw",
          label: "Raw sessions",
          sqlSnippet: "SELECT COUNT(*) AS sessions,\n       SUM(converted) AS conversions,\n       ROUND(100.0 * SUM(converted) / COUNT(*), 1) AS conv_pct\nFROM sessions;",
          outputColumns: ["sessions", "conversions", "conv_pct"],
          outputRows: [[10, 2, 20]],
          status: "error",
          metricReadout: { label: "Conversion rate", value: "20.0%", delta: "bots and QA in the denominator" },
          highlightRows: [0]
        },
        {
          id: "user-agent-only",
          label: "User-agent filter only",
          sqlSnippet: "SELECT COUNT(*) AS sessions,\n       SUM(converted) AS conversions,\n       ROUND(100.0 * SUM(converted) / COUNT(*), 1) AS conv_pct\nFROM sessions\nWHERE user_agent NOT LIKE '%bot%'\n  AND user_agent NOT LIKE 'Headless%'\n  AND user_agent NOT LIKE 'python%';",
          outputColumns: ["sessions", "conversions", "conv_pct"],
          outputRows: [[7, 2, 28.6]],
          status: "warn",
          metricReadout: { label: "Conversion rate", value: "28.6%", delta: "s07 scraper and s05 QA still counted" },
          highlightRows: [0]
        },
        {
          id: "layered",
          label: "Layered classification",
          sqlSnippet: "SELECT CASE\n         WHEN user_agent LIKE '%bot%' OR user_agent LIKE 'Headless%'\n              OR user_agent LIKE 'python%' THEN 'bot_ua'\n         WHEN network = 'office_vpn' THEN 'internal'\n         WHEN events * 60.0 / duration_s > 100 THEN 'high_rate'\n         ELSE 'human'\n       END AS traffic_class,\n       COUNT(*) AS sessions,\n       SUM(converted) AS conversions\nFROM sessions\nGROUP BY 1\nORDER BY 1;",
          outputColumns: ["traffic_class", "sessions", "conversions"],
          outputRows: [
            ["bot_ua", 3, 0],
            ["high_rate", 1, 0],
            ["human", 5, 2],
            ["internal", 1, 0]
          ],
          status: "ok",
          metricReadout: { label: "Human conversion", value: "40.0%", delta: "2 of 5 human sessions" },
          highlightRows: [2]
        }
      ]
    }
  },
  {
    slug: "correlation-vs-causation-aha",
    term: "Correlational Aha-Moment Trap vs. Causal Lift",
    aka: ["aha correlation trap", "magic number fallacy", "milestone causality check", "correlational activation target"],
    domain: "product-behavior-analytics",
    short: "Users who hit an aha milestone retain better partly because they were high-intent; only a test reveals the causal lift.",
    definition: "Activation analyses often find that users who hit a milestone, such as adding a few friends or creating a first project in week one, retain far better, and teams then set that milestone as a target. The gap mixes the milestone's causal effect with selection: high-intent users are both more likely to reach the milestone and more likely to retain anyway, so pushing everyone over the line delivers only the causal part. The milestone should be treated as a hypothesis and its causal lift estimated with a randomized nudge, or at least with adjustment for pre-milestone intent signals.",
    voiceLineage: {
      primaryVoice: "Ron Kohavi / Judea Pearl · Product Analytics",
      voiceId: "kohavi-pearl",
      traditionNote: "Causal inference separates observing that milestone reachers retain from intervening to make users reach it, and experimentation practice turns that distinction into testing nudges toward the milestone before adopting it as a goal."
    },
    typicalValues: [
      "Expect a milestone nudge's experimental lift to be a fraction of the observational retention gap",
      "Without an experiment, adjust for pre-milestone intent signals (channel, signup survey, first-day activity)",
      "Encouragement design: randomize the nudge, then estimate the effect of reaching the milestone among compliers"
    ],
    implementationNotes: [
      "Compare retention of reachers vs non-reachers within strata of pre-signup and first-session intent signals, and note how much the gap shrinks.",
      "Run an A/B test that nudges users toward the milestone (prompts, templates, defaults) and measure retention for everyone assigned, not just reachers.",
      "Use random assignment to the nudge as an instrument for reaching the milestone to estimate the complier effect.",
      "Report the observational gap and the experimental lift side by side, and set targets on the causal number."
    ],
    antiPatterns: [
      "Setting a company goal to push every user past the magic-number threshold because reachers retain far better.",
      "Analyzing the nudge experiment only among users who reached the milestone, which reintroduces selection.",
      "Conditioning on later behavior, such as week-two sessions, when comparing reachers with non-reachers.",
      "Still citing the correlation as proof after a nudge test shows no retention change."
    ],
    triggerPhrases: [
      "users who do this retain better",
      "what is our magic number",
      "if everyone does this step retention will go up",
      "is this activation metric causal",
      "aha moment analysis",
      "feature usage correlates with retention"
    ],
    companionTerms: ["confounding-backdoor-criterion", "do-calculus-intervention", "instrumental-variables"],
    relatedTerms: ["collider-bias", "mediator-vs-confounder", "propensity-score-matching", "overall-evaluation-criterion"],
    promptRule: "Treat a correlational aha milestone as a hypothesis and estimate its causal retention lift with a randomized nudge or intent-adjusted comparison before making it a target.",
    promptAvoid: "milestone targets set from raw reacher vs non-reacher retention gaps.",
    demoConfig: {
      archetype: "ab-stat-calculator",
      caption: "Reaching the milestone truly adds 2 pp of retention, yet reachers retain 10 pp better because 63% of them are high-intent vs 10% of non-reachers. Toggle adjustment to recover the causal lift; widen the reach gap to grow the bias.",
      calculatorId: "do-intervention",
      sliders: [
        { id: "heavyShare", label: "High-intent (heavy) users as share of signups", min: 5, max: 80, step: 5, defaultValue: 30, unit: "%" },
        { id: "exposureGap", label: "Milestone reach (exposure) gap, high vs low intent", min: 0, max: 90, step: 5, defaultValue: 60, unit: "pp" },
        { id: "effect", label: "True causal lift of reaching the milestone", min: -2, max: 8, step: 0.5, defaultValue: 2, unit: "pp" },
        { id: "heavyLift", label: "Retention edge of high-intent users", min: 0, max: 30, step: 1, defaultValue: 15, unit: "pp" }
      ],
      toggles: [{ id: "adjust", label: "Adjust for user intent (stratify)", defaultChecked: false }],
      verdictLabels: { pass: "Estimate matches the causal lift", fail: "Correlation overstates the milestone's effect" }
    }
  },
  {
    slug: "micro-vs-macro-conversions",
    term: "Micro-Conversions vs. Macro-Conversions",
    aka: ["micro-conversions", "macro-conversions", "proxy conversions", "secondary conversion goals", "leading conversion signals"],
    domain: "product-behavior-analytics",
    short: "Small, frequent actions (saves, guide use) are useful proxies only when validated against and reconciled to the outcome.",
    definition: "A macro-conversion is the outcome the business ultimately needs, such as a purchase, paid upgrade or qualified lead, while micro-conversions are smaller actions on the way, such as saving an item, using a size guide or starting a trial, that occur far more often. Micro-conversions give faster, higher-volume signals for optimization and experiments, but only when validated as leading indicators of the macro outcome and never optimized at its expense. Because one user often completes several micro-conversions, credit summed across them double counts the macro outcome unless paths are made mutually exclusive.",
    voiceLineage: {
      primaryVoice: "Brian Balfour / Reforge · Product Analytics",
      voiceId: "brian-balfour-reforge",
      traditionNote: "Product analytics adopted micro-conversions to get more statistical power and faster feedback than rare macro outcomes allow, with the discipline that each proxy is validated against, and reconciled to, the outcome it stands in for."
    },
    typicalValues: [
      "Validate a micro-conversion by showing it moved with the macro outcome in past experiments or cohorts, not merely that buyers do it",
      "Use micro-conversions as secondary or diagnostic metrics and keep the macro outcome as the decision metric or guardrail",
      "Report overlap explicitly: users completing each micro-conversion, both and neither"
    ],
    implementationNotes: [
      "Build a user-period table with a boolean flag per micro-conversion plus the macro outcome.",
      "Assign each converter to one exclusive path (only A, only B, both, neither) when decomposing macro conversions.",
      "Check each micro-conversion's predictive value with historical experiments where it moved, not just conversion rates by flag.",
      "In experiments, pre-register the macro outcome as the decision metric and micro-conversions as diagnostics."
    ],
    antiPatterns: [
      "Optimizing add-to-wishlist clicks with prompts that never turn into more orders.",
      "Summing orders credited to each micro-conversion and reporting more influenced orders than total orders.",
      "Declaring an experiment a win on a micro-conversion while the macro outcome is flat or down.",
      "Choosing micro-conversions because they are easy to log rather than because they predict the outcome."
    ],
    triggerPhrases: [
      "we do not have enough conversions to test",
      "leading indicators of purchase",
      "is add to cart a good proxy",
      "what should we optimize before revenue",
      "secondary goals for the experiment",
      "proxy metric for sales"
    ],
    companionTerms: ["overall-evaluation-criterion", "guardrail-metrics-experiment", "funnel-conversion-window"],
    relatedTerms: ["statistical-power-mde", "metric-registry", "simpsons-paradox", "fanout-join"],
    promptRule: "Use micro-conversions only as validated leading indicators of a named macro outcome, decompose credit into mutually exclusive paths and keep the macro outcome as the decision metric.",
    promptAvoid: "summed micro-conversion credit and proxy wins with a flat macro outcome.",
    demoConfig: {
      archetype: "tree-hierarchy-split",
      caption: "Exclusive paths reconcile to 2,000 weekly orders. Crediting each micro-conversion separately sums to 2,300 because 300 buyers used both the wishlist and the size guide, and the roll-up check flags the double count.",
      modes: [
        {
          id: "exclusive-paths",
          label: "Mutually exclusive paths",
          root: {
            label: "Weekly paid orders (macro-conversion)",
            value: "2,000",
            children: [
              { label: "Saved to wishlist only", value: "500", badge: "micro path" },
              { label: "Used size guide only", value: "400", badge: "micro path" },
              { label: "Wishlist and size guide", value: "300", badge: "overlap" },
              { label: "Neither micro-conversion", value: "800", badge: "direct" }
            ]
          },
          reconciliationNote: "500 + 400 + 300 + 800 = 2,000 orders: each buyer sits on exactly one path, so the micro-conversion view reconciles to the macro outcome."
        },
        {
          id: "summed-credit",
          label: "Credit per micro-conversion",
          root: {
            label: "Weekly paid orders (macro-conversion)",
            value: "2,000",
            children: [
              { label: "Orders credited to wishlist", value: "800", badge: "includes overlap" },
              { label: "Orders credited to size guide", value: "700", badge: "includes overlap" },
              { label: "Orders with no micro-conversion", value: "800", badge: "direct" }
            ]
          },
          reconciliationNote: "800 + 700 + 800 = 2,300, which is 300 more than the 2,000 real orders: buyers who used both features are credited twice. Report overlap or use exclusive paths before comparing influence."
        }
      ]
    }
  },
  {
    slug: "session-replay-quant-qual",
    term: "Combining Quantitative Funnels with Session Replays",
    aka: ["session replay", "session recordings", "funnel-guided replay", "quant plus qual analysis"],
    domain: "product-behavior-analytics",
    short: "Use funnels to find where users struggle, targeted session replays to see why, then size and test the fix.",
    definition: "Quantitative funnels show where and how many users drop off, while session replays and usability sessions show why, by letting analysts watch the clicks, hesitations, errors and rage clicks behind a drop. Combining them means using funnel and path data to choose which sessions to watch, such as a sample of users who abandoned one step, then turning what the replays reveal into a hypothesis that is sized quantitatively and tested. Replays require strict privacy controls because they can capture personal data typed or displayed on screen.",
    voiceLineage: {
      primaryVoice: "Brian Balfour / Reforge · Behavior Analytics",
      voiceId: "brian-balfour-reforge",
      traditionNote: "Behavior analytics pairs measurement with observation, using numbers to decide where to look and recordings to explain what the numbers cannot, then returning to numbers to size and test the fix."
    },
    typicalValues: [
      "Watch a targeted sample, for example 20–30 sessions of users who abandoned one step, not random sessions",
      "Mask all input fields and sensitive elements by default and allow-list what may be recorded",
      "Turn every replay insight into a quantified hypothesis: how many users hit the pattern, and an experiment to fix it"
    ],
    implementationNotes: [
      "Pass the analytics user or session id into the replay tool so funnel cohorts can be exported as replay playlists.",
      "Filter replays to abandonment at the target step plus signals such as error events, rage clicks or dead clicks.",
      "Log observed issues with tags, then count each pattern's frequency with an event or query before prioritizing.",
      "Configure masking, retention limits and consent gating before enabling recording in production."
    ],
    antiPatterns: [
      "Watching a few memorable replays and shipping a redesign without sizing how many users share the problem.",
      "Recording unmasked form fields, capturing passwords, card numbers or health data.",
      "Sampling replays at random, so most watched sessions are healthy and uninformative.",
      "Relying on funnels alone and guessing the cause of a drop-off instead of observing it."
    ],
    triggerPhrases: [
      "why are users dropping off here",
      "should we use session recordings",
      "watch what users actually do",
      "combine analytics with user research",
      "rage clicks on the checkout",
      "qualitative insight for a funnel drop"
    ],
    companionTerms: ["funnel-conversion-window", "sessionization", "pii-classification-tagging"],
    relatedTerms: ["dynamic-data-masking", "survivorship-bias", "error-analysis-failure-taxonomy", "statistical-power-mde"],
    promptRule: "Use funnel and path data to choose which sessions to replay, mask sensitive inputs by default, and turn each replay insight into a sized, testable hypothesis.",
    promptAvoid: "redesigns based on a few unsized replays, or unmasked recordings.",
    demoConfig: {
      archetype: "architecture-tradeoff-dial",
      caption: "Weight what the investigation needs. Funnels alone win on scale and privacy, moderated tests on explaining why, and funnel-guided replay sampling on speed to a diagnosis, which also leads at equal weights.",
      axes: ["Explains why users struggle", "Scale and statistical confidence", "Speed to first insight", "Privacy safety", "Cost efficiency"],
      options: [
        {
          id: "funnels-only",
          label: "Quantitative funnels and dashboards only",
          scores: [20, 95, 70, 90, 90],
          bestFor: "Sizing a problem, tracking a fix and monitoring at scale with minimal personal data.",
          avoidWhen: "The team needs to know why users hesitate at a step."
        },
        {
          id: "replay-ad-hoc",
          label: "Ad hoc replay watching",
          scores: [85, 15, 60, 35, 40],
          bestFor: "Quickly reproducing a reported bug from one customer's session.",
          avoidWhen: "Prioritizing roadmap work, since anecdotes are unsized and random sessions are mostly healthy."
        },
        {
          id: "funnel-guided-replay",
          label: "Funnel-guided replay sampling",
          scores: [80, 75, 80, 65, 70],
          bestFor: "Diagnosing a known drop-off: watch abandoners of that step, then count the pattern you find.",
          avoidWhen: "Regulated flows where recording screens is not permitted even with masking."
        },
        {
          id: "usability-tests",
          label: "Moderated usability tests",
          scores: [95, 10, 30, 85, 30],
          bestFor: "New workflows with no traffic yet, where you need to hear users reason aloud.",
          avoidWhen: "You need prevalence estimates or results this week."
        }
      ],
      presets: [
        { id: "diagnose-drop", label: "Diagnose a known step leak", recommendedOptionId: "funnel-guided-replay", rationale: "The funnel already says where; targeted replays of abandoners reveal why fastest." },
        { id: "size-impact", label: "Size an issue for the roadmap", recommendedOptionId: "funnels-only", rationale: "Prioritization needs counts and confidence intervals, not anecdotes." },
        { id: "new-workflow", label: "Design a brand-new workflow", recommendedOptionId: "usability-tests", rationale: "No production traffic exists yet, and hearing users reason explains intent best." },
        { id: "regulated", label: "Health or payment data on screen", recommendedOptionId: "funnels-only", rationale: "Event-level funnels avoid capturing screens full of sensitive data." }
      ]
    }
  },
  {
    slug: "metric-gaming-goodharts-law",
    term: "Goodhart's Law & Counter-Metrics",
    aka: ["Goodhart's law", "counter-metrics", "metric gaming", "paired metrics", "proxy metric corruption"],
    domain: "product-behavior-analytics",
    short: "A measure that becomes a target stops measuring well; pair every target with counter-metrics that expose gaming.",
    definition: "Goodhart's law observes that a measure which becomes a target tends to stop being a good measure, because people and systems find ways to move the number without moving the outcome it stood for. In product teams it shows up as notification spam to raise daily actives, shorter support replies to cut handle time, or friction against cancellation to lift retention. The standard defenses are pairing every target with counter-metrics that would expose gaming, preferring metrics closer to long-term customer value, and reviewing how a metric moved, not only that it moved.",
    voiceLineage: {
      primaryVoice: "Ron Kohavi · Experimentation",
      voiceId: "kohavi-pearl",
      traditionNote: "Experimentation practice operationalizes the Goodhart warning by surrounding any optimized metric with guardrails and counter-metrics, and by preferring evaluation criteria that predict long-term value over easily moved proxies."
    },
    typicalValues: [
      "Every target metric gets 1–3 named counter-metrics (quality, retention, complaints, unsubscribes) reviewed alongside it",
      "Prefer metrics validated against long-term retention or revenue in past experiments over raw activity counts",
      "Revisit a target whenever it improves with no change in the downstream outcome it was meant to predict"
    ],
    implementationNotes: [
      "For each goal metric, write down how it could be gamed and choose a counter-metric that would move if it were.",
      "Encode the target and its counter-metrics together in the metric registry and experiment scorecards, with guardrail thresholds that can block a launch.",
      "Decompose every metric win by user segment, surface and behavior before celebrating it.",
      "Periodically re-check that the proxy still tracks the long-term outcome across recent experiments."
    ],
    antiPatterns: [
      "Rewarding a team on daily actives alone and getting push-notification spam that raises unsubscribes and uninstalls.",
      "Lifting retention by hiding the cancel flow, which surfaces later as chargebacks and complaints.",
      "Adding counter-metrics to a dashboard but never giving them veto power in decisions.",
      "Treating any metric improvement as success without asking how it was achieved."
    ],
    triggerPhrases: [
      "the metric went up but nothing improved",
      "teams are gaming the kpi",
      "how do we prevent metric gaming",
      "what counter metrics should we track",
      "engagement is up but so are complaints",
      "pick a target metric for the team"
    ],
    companionTerms: ["guardrail-metrics-experiment", "overall-evaluation-criterion", "metric-registry"],
    relatedTerms: ["twymans-law", "novelty-primacy-effects", "feedback-loop-selection-bias", "metric-drift-bi-sprawl"],
    promptRule: "Pair every target metric with named counter-metrics that would expose gaming, give them decision weight, and prefer metrics validated against long-term value.",
    promptAvoid: "single-proxy targets without counter-metrics.",
    demoConfig: {
      archetype: "architecture-tradeoff-dial",
      caption: "Weight what the metric must do. A lone proxy is sensitive and simple but easy to game; a proxy with counter-metrics leads at equal weights; an OEC resists gaming best; long-term outcomes align best but barely move in a test.",
      axes: ["Resistance to gaming", "Sensitivity within a two-week test", "Alignment with long-term value", "Simplicity to explain", "Actionability for one team"],
      options: [
        {
          id: "single-proxy",
          label: "Single proxy target (for example sessions)",
          scores: [15, 90, 30, 95, 85],
          bestFor: "Low-stakes diagnostics on a narrow UI change where gaming has no payoff.",
          avoidWhen: "The metric drives goals, bonuses or launch decisions."
        },
        {
          id: "proxy-plus-counter",
          label: "Proxy paired with counter-metrics",
          scores: [75, 80, 70, 65, 90],
          bestFor: "Team goals: a movable input metric plus counter-metrics that expose spam, quality loss or churn.",
          avoidWhen: "Counter-metrics are tracked but carry no veto in reviews."
        },
        {
          id: "oec-guardrails",
          label: "Overall evaluation criterion with guardrails",
          scores: [90, 60, 88, 40, 50],
          bestFor: "Experiment ship decisions across teams, where one agreed criterion and hard guardrails limit local gaming.",
          avoidWhen: "The organization has not validated which short-term signals predict long-term value."
        },
        {
          id: "long-term-only",
          label: "Long-term outcome only (12-month retention)",
          scores: [70, 10, 95, 80, 20],
          bestFor: "Board-level health reporting and validating which proxies to trust.",
          avoidWhen: "Teams need feedback within a sprint or a two-week experiment."
        }
      ],
      presets: [
        { id: "team-goal", label: "Quarterly goal for one product team", recommendedOptionId: "proxy-plus-counter", rationale: "Teams need a lever they can move, and counter-metrics keep that lever honest." },
        { id: "ship-decisions", label: "Experiment ship decisions", recommendedOptionId: "oec-guardrails", rationale: "A shared criterion with guardrails is hardest to game locally and comparable across tests." },
        { id: "board-view", label: "Board-level health view", recommendedOptionId: "long-term-only", rationale: "Long-term retention aligns with value; sensitivity matters less at a quarterly cadence." },
        { id: "ui-debug", label: "Debugging one UI interaction", recommendedOptionId: "single-proxy", rationale: "A sensitive click metric is fine when nobody is rewarded for moving it." }
      ]
    }
  },
  {
    slug: "cohort-vs-calendar-aggregation",
    term: "Cohort-Aligned vs. Calendar-Aligned Product Metrics",
    aka: ["cohort-aligned metrics", "calendar-aligned metrics", "tenure-aligned analysis", "cohort mix shift", "period vs tenure view"],
    domain: "product-behavior-analytics",
    short: "Calendar views blend cohorts of different ages; cohort views compare users at equal tenure and isolate behavior change.",
    definition: "Calendar-aligned metrics aggregate everyone active in a calendar period, blending cohorts of different ages and sizes, while cohort-aligned metrics index each signup cohort by time since signup so cohorts are compared at the same tenure. Calendar views answer what happened to the business this month; cohort views answer whether newer users behave better or worse than older ones at the same age. Blended calendar metrics move with acquisition mix, such as a large low-quality paid cohort, even when no cohort's behavior changed.",
    voiceLineage: {
      primaryVoice: "Brian Balfour / Reforge · Product Analytics",
      voiceId: "brian-balfour-reforge",
      traditionNote: "Product analytics borrowed cohort tables from actuarial and epidemiological practice to separate tenure effects from period effects, because calendar aggregates confound product changes with shifts in the age and source mix of the user base."
    },
    typicalValues: [
      "Calendar views for business reporting (revenue, total actives); cohort views for product and retention questions",
      "Compare cohorts at equal tenure (M1, M3, M6) and mark cells not yet observable instead of showing zeros",
      "Annotate large acquisition pushes on calendar charts, since they shift blended metrics for months"
    ],
    implementationNotes: [
      "Compute `months_since_signup = DATEDIFF('month', signup_month, activity_month)` and aggregate by signup_month × months_since_signup for the cohort view.",
      "Aggregate by activity_month alone for the calendar view, building both from the same activity table.",
      "Set cohort cells whose period has not finished as of the run date to NULL rather than zero.",
      "When a calendar metric moves, decompose it by cohort into mix and rate effects before attributing it to a product change."
    ],
    antiPatterns: [
      "Reading a calendar-month retention drop as a product regression when a large low-quality cohort just entered the base.",
      "Comparing a young cohort's month-3 retention with an old cohort's month-12 value.",
      "Filling unobserved future cohort cells with zeros, so recent cohorts look like they churned.",
      "Averaging cohort percentages without weighting by cohort size."
    ],
    triggerPhrases: [
      "retention dropped this month",
      "cohorts or monthly numbers",
      "why did active users fall in march",
      "are new users better than old ones",
      "cohort table vs monthly trend",
      "blended retention is noisy"
    ],
    companionTerms: ["cohort-retention", "simpsons-paradox", "date-spine-gap-filling"],
    relatedTerms: ["survivorship-bias", "table-grain", "funnel-conversion-window", "semi-additive-facts"],
    promptRule: "Report calendar-aligned totals for business tracking and cohort-aligned metrics at equal tenure for product questions, leaving unobserved cohort cells empty.",
    promptAvoid: "blended calendar retention read as a product effect and zero-filled future cohort cells.",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "Same users, two alignments. The calendar view shows actives falling from 2,500 to 2,200 in March and blended retention swinging 50% to 40% to 62.9%; the cohort view shows only the paid February cohort is weak.",
      rowLabels: ["Jan cohort (1,000)", "Feb cohort (2,000, paid push)", "Mar cohort (1,200)", "Apr cohort (1,000)"],
      colLabels: ["Jan | M0", "Feb | M1", "Mar | M2", "Apr | M3"],
      colorScale: "sequential",
      modes: [
        {
          id: "calendar",
          label: "Calendar-aligned: active users by month",
          cells: [
            [
              { value: 1000, display: "1,000", detail: "January: all 1,000 January signups active" },
              { value: 500, display: "500", detail: "February: 500 of the January cohort active" },
              { value: 400, display: "400", detail: "March: 400 of the January cohort active" },
              { value: 360, display: "360", detail: "April: 360 of the January cohort active" }
            ],
            [
              { value: 0, display: "—", detail: "February cohort had not signed up in January", state: "pruned" },
              { value: 2000, display: "2,000", detail: "February: paid campaign brings 2,000 signups" },
              { value: 600, display: "600", detail: "March: only 600 of the paid cohort return", state: "warn" },
              { value: 400, display: "400", detail: "April: 400 of the February cohort active" }
            ],
            [
              { value: 0, display: "—", detail: "March cohort not yet signed up", state: "pruned" },
              { value: 0, display: "—", detail: "March cohort not yet signed up", state: "pruned" },
              { value: 1200, display: "1,200", detail: "March: 1,200 signups" },
              { value: 624, display: "624", detail: "April: 624 of the March cohort active" }
            ],
            [
              { value: 0, display: "—", detail: "April cohort not yet signed up", state: "pruned" },
              { value: 0, display: "—", detail: "April cohort not yet signed up", state: "pruned" },
              { value: 0, display: "—", detail: "April cohort not yet signed up", state: "pruned" },
              { value: 1000, display: "1,000", detail: "April: 1,000 signups" }
            ]
          ],
          summaryReadout: { label: "Total actives Jan to Apr; blended month-over-month retention", value: "1,000 → 2,500 → 2,200 → 2,384; 50% → 40% → 62.9%" }
        },
        {
          id: "cohort",
          label: "Cohort-aligned: % active by months since signup",
          cells: [
            [
              { value: 100, display: "100%", detail: "January cohort at M0" },
              { value: 50, display: "50%", detail: "January cohort at M1: 500 of 1,000" },
              { value: 40, display: "40%", detail: "January cohort at M2: 400 of 1,000" },
              { value: 36, display: "36%", detail: "January cohort at M3: 360 of 1,000" }
            ],
            [
              { value: 100, display: "100%", detail: "February cohort at M0" },
              { value: 30, display: "30%", detail: "February cohort at M1: 600 of 2,000, the weak paid cohort", state: "warn" },
              { value: 20, display: "20%", detail: "February cohort at M2: 400 of 2,000", state: "warn" },
              { value: 0, display: "—", detail: "M3 for February is May: not yet observable", state: "pruned" }
            ],
            [
              { value: 100, display: "100%", detail: "March cohort at M0" },
              { value: 52, display: "52%", detail: "March cohort at M1: 624 of 1,200, better than January" },
              { value: 0, display: "—", detail: "M2 for March is May: not yet observable", state: "pruned" },
              { value: 0, display: "—", detail: "M3 for March is June: not yet observable", state: "pruned" }
            ],
            [
              { value: 100, display: "100%", detail: "April cohort at M0" },
              { value: 0, display: "—", detail: "M1 for April is May: not yet observable", state: "pruned" },
              { value: 0, display: "—", detail: "Not yet observable", state: "pruned" },
              { value: 0, display: "—", detail: "Not yet observable", state: "pruned" }
            ]
          ],
          summaryReadout: { label: "M1 retention by cohort", value: "Jan 50%, Feb 30%, Mar 52%: only the paid cohort is weak" }
        }
      ]
    }
  },
  {
    slug: "feature-flag-exposure-logging",
    term: "Feature Flag Exposure Logging (Assignment vs. Trigger)",
    aka: ["exposure logging", "trigger analysis", "triggered experiment analysis", "counterfactual logging", "flag evaluation event"],
    domain: "product-behavior-analytics",
    short: "Log an exposure when a user reaches the point where variants differ, in every arm, and analyze that triggered population.",
    definition: "In feature-flag experiments, assignment is the moment a user is bucketed into a variant, while exposure, or trigger, is the moment the user reaches the point where variants actually differ and the flag is evaluated. Analyzing all assigned users dilutes the effect with people who never saw the change, so trustworthy platforms log an exposure event at the divergence point for every arm, including control, and analyze the triggered population. Exposure logging must be symmetric and free of side effects, otherwise it creates sample ratio mismatch or selection bias.",
    voiceLineage: {
      primaryVoice: "Ron Kohavi · Experimentation",
      voiceId: "kohavi-pearl",
      traditionNote: "Experimentation practice distinguishes being assigned from being affected, and triggered analysis with symmetric counterfactual logging in control became the standard way to gain sensitivity without biasing the comparison."
    },
    typicalValues: [
      "Log exposure where the flag is evaluated at the divergence point, in treatment and control alike",
      "Triggered effect ≈ all-assigned effect ÷ trigger rate; report both together with the trigger rate",
      "Run the SRM check on exposed users per arm, not only on assigned users"
    ],
    implementationNotes: [
      "Evaluate the flag lazily where behavior diverges, for example when checkout renders, and emit `experiment_exposed` with experiment_id, variant and timestamp.",
      "In control, log the same exposure at the same point even though nothing changes for the user.",
      "Analyze outcomes after each user's first exposure by joining assignments to exposures on user_id.",
      "Alert on SRM among exposed users and on exposure rates that differ by arm, which signal asymmetric logging or a treatment that changes who reaches the trigger."
    ],
    antiPatterns: [
      "Evaluating every flag at app start, logging everyone as exposed and diluting the effect.",
      "Logging exposure only when the treatment renders, leaving control without a comparable triggered population.",
      "Counting outcomes that happened before a user's first exposure.",
      "Triggering on a condition the treatment itself changes, such as reaching a page the new design makes easier to reach."
    ],
    triggerPhrases: [
      "experiment effect is too small to detect",
      "most users never see the change",
      "how to log experiment exposure",
      "feature flag experiment analysis",
      "triggered vs all users analysis",
      "exposure events missing in control"
    ],
    companionTerms: ["sample-ratio-mismatch-srm", "statistical-power-mde", "guardrail-metrics-experiment"],
    relatedTerms: ["cuped-variance-reduction", "selection-bias-truncation", "twymans-law", "overall-evaluation-criterion"],
    promptRule: "Log a symmetric exposure event at the divergence point in every arm, analyze triggered users from first exposure onward and check SRM on exposures.",
    promptAvoid: "all-assigned dilution or treatment-only exposure logging.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "Twelve assigned users, six reach the changed checkout. All-assigned analysis shows 16.7% vs 33.3%, diluted by users who never saw it; joining the exposure log isolates triggered users (33.3% vs 66.7%), and exposures balance 3 to 3.",
      leftTable: {
        name: "assignments",
        columns: ["user_id", "variant", "purchased"],
        rows: [
          ["u01", "control", 1],
          ["u02", "control", 0],
          ["u03", "control", 0],
          ["u04", "control", 0],
          ["u05", "control", 0],
          ["u06", "control", 0],
          ["u07", "treatment", 1],
          ["u08", "treatment", 1],
          ["u09", "treatment", 0],
          ["u10", "treatment", 0],
          ["u11", "treatment", 0],
          ["u12", "treatment", 0]
        ]
      },
      rightTable: {
        name: "exposures",
        columns: ["user_id", "variant", "first_exposed_at"],
        rows: [
          ["u01", "control", "2026-05-04 10:02"],
          ["u02", "control", "2026-05-04 11:40"],
          ["u05", "control", "2026-05-05 09:15"],
          ["u07", "treatment", "2026-05-04 10:30"],
          ["u08", "treatment", "2026-05-04 14:05"],
          ["u10", "treatment", "2026-05-05 16:20"]
        ]
      },
      modes: [
        {
          id: "all-assigned",
          label: "All assigned users",
          sqlSnippet: "SELECT variant, COUNT(*) AS users,\n       SUM(purchased) AS purchases,\n       ROUND(100.0 * SUM(purchased) / COUNT(*), 1) AS conv_pct\nFROM assignments\nGROUP BY variant\nORDER BY variant;",
          outputColumns: ["variant", "users", "purchases", "conv_pct"],
          outputRows: [
            ["control", 6, 1, 16.7],
            ["treatment", 6, 2, 33.3]
          ],
          status: "warn",
          metricReadout: { label: "Effect (all assigned)", value: "+16.7 pp", delta: "half the users never reached checkout" }
        },
        {
          id: "triggered",
          label: "Triggered via exposure log",
          sqlSnippet: "SELECT a.variant, COUNT(*) AS users,\n       SUM(a.purchased) AS purchases,\n       ROUND(100.0 * SUM(a.purchased) / COUNT(*), 1) AS conv_pct\nFROM assignments a\nJOIN exposures e ON e.user_id = a.user_id\nGROUP BY a.variant\nORDER BY a.variant;",
          outputColumns: ["variant", "users", "purchases", "conv_pct"],
          outputRows: [
            ["control", 3, 1, 33.3],
            ["treatment", 3, 2, 66.7]
          ],
          status: "ok",
          metricReadout: { label: "Effect (triggered)", value: "+33.3 pp", delta: "= +16.7 pp ÷ 50% trigger rate" },
          highlightRows: [0, 1]
        },
        {
          id: "exposure-srm",
          label: "SRM check on exposures",
          sqlSnippet: "SELECT variant, COUNT(*) AS exposed_users\nFROM exposures\nGROUP BY variant\nORDER BY variant;",
          outputColumns: ["variant", "exposed_users"],
          outputRows: [
            ["control", 3],
            ["treatment", 3]
          ],
          status: "ok",
          metricReadout: { label: "Exposed control : treatment", value: "3 : 3", delta: "logged symmetrically in both arms" }
        }
      ]
    }
  },
  {
    slug: "latency-conversion-elasticity",
    term: "Page/App Latency Impact on Conversion",
    aka: ["latency elasticity", "slowdown experiment", "page speed impact", "performance as a feature", "speed vs conversion"],
    domain: "product-behavior-analytics",
    short: "How much conversion changes per extra 100 ms of delay, estimated causally with randomized slowdown tests.",
    definition: "Latency-conversion elasticity is the relative change in conversion, revenue or engagement per unit of added delay, such as each extra 100 ms of page or app response time. Observational comparisons of fast and slow sessions are confounded, because slow experiences correlate with older devices, weaker networks and different markets, so the reliable estimate comes from slowdown experiments that inject a small, controlled delay for a random group. Because effects are close to linear for small delays, the measured slope lets teams value performance work in the same units as feature work.",
    voiceLineage: {
      primaryVoice: "Ron Kohavi · Product Performance",
      voiceId: "kohavi-pearl",
      traditionNote: "Experimentation practice treats performance as a feature whose value is measured causally, injecting deliberate delays in randomized tests to estimate how much each increment of latency costs."
    },
    typicalValues: [
      "Inject small delays (for example 100–250 ms) in a randomized slowdown test and extrapolate only modestly, assuming local linearity",
      "Track latency at percentiles (P50, P75, P95) measured on real user devices, not only averages",
      "Express elasticity as relative change in the key metric per 100 ms so pages and apps are comparable"
    ],
    implementationNotes: [
      "Add a server-side delay flag that holds responses for a fixed number of milliseconds for a random treatment group.",
      "Analyze conversion, revenue and engagement per user with the standard experiment scorecard, including SRM and guardrails.",
      "Divide the relative effect by the injected delay to get elasticity per 100 ms, and test two delay sizes to check linearity.",
      "Value latency projects as expected metric change = elasticity × milliseconds saved."
    ],
    antiPatterns: [
      "Regressing conversion on observed load time across users and reading the slope as causal.",
      "Improving average latency while the P95 tail that drives abandonment gets worse.",
      "Extrapolating a 100 ms slowdown result to a 3-second change without testing intermediate points.",
      "Relying on synthetic lab load times that do not reflect real devices and networks."
    ],
    triggerPhrases: [
      "how much does page speed matter",
      "does latency hurt conversion",
      "is it worth making the site faster",
      "slow pages losing customers",
      "value of performance work",
      "app load time impact on sales"
    ],
    companionTerms: ["overall-evaluation-criterion", "guardrail-metrics-experiment", "confounding-backdoor-criterion"],
    relatedTerms: ["ttft-vs-tpot-latency", "statistical-power-mde", "sample-ratio-mismatch-srm", "novelty-primacy-effects"],
    promptRule: "Estimate latency impact with a randomized slowdown test and express it as relative metric change per 100 ms, measured on percentile latencies.",
    promptAvoid: "cross-user correlations between load time and conversion read as causal.",
    demoConfig: {
      archetype: "curve-slider-sim",
      caption: "Each extra 100 ms multiplies latency-sensitive conversion by (1 − loss). At 1% per 100 ms, +1.2 s keeps 88.6% of conversions and +3 s keeps 74.0%. Get the slope from a slowdown test, not cross-user correlation.",
      xLabel: "Added delay (× 100 ms)",
      yLabel: "Conversion relative to current speed (%)",
      xRange: [0, 30],
      yRange: [0, 100],
      formulaId: "exponential-decay",
      sliders: [
        { id: "churn", label: "Relative conversion lost per +100 ms", min: 0.2, max: 5, step: 0.1, defaultValue: 1, unit: "%" },
        { id: "floor", label: "Latency-insensitive share of conversions", min: 0, max: 60, step: 5, defaultValue: 0, unit: "%" }
      ],
      presets: [
        { label: "Illustrative slope: 1% per 100 ms", values: { churn: 1, floor: 0 } },
        { label: "Impulse purchase flow (2%)", values: { churn: 2, floor: 0 } },
        { label: "Committed task, 40% insensitive (0.5%)", values: { churn: 0.5, floor: 40 } }
      ],
      readouts: [
        { id: "logoAt12", label: "Conversion kept at +1.2 s", unit: "%" },
        { id: "logoAtEnd", label: "Conversion kept at +3 s", unit: "%" },
        { id: "halfLife", label: "Delay that halves sensitive conversions", unit: "× 100 ms" }
      ]
    }
  },
  {
    slug: "mobile-background-batch-events",
    term: "Mobile Event Batching & Clock Skew",
    aka: ["mobile event batching", "offline event queue", "clock skew correction", "device timestamp drift", "late mobile events"],
    domain: "product-behavior-analytics",
    short: "Mobile SDKs send events in delayed batches with unreliable device clocks; correct skew, dedupe and reprocess late data.",
    definition: "Mobile SDKs queue events on the device and send them in batches, when the app is foregrounded, on Wi-Fi or once a size threshold is reached, so events can arrive minutes to days after they happened and occasionally twice after retries. Device clocks are also unreliable, set wrong or drifting, so the timestamp recorded on the phone may not match real time. Pipelines therefore carry several timestamps, correct skew with the offset between the device send time and the server receive time, deduplicate on a client-generated event id and reprocess a lookback window for late arrivals.",
    voiceLineage: {
      primaryVoice: "Brian Balfour / Reforge · Instrumentation",
      voiceId: "brian-balfour-reforge",
      traditionNote: "Mobile instrumentation practice inherited event-time reasoning from stream processing and added device-specific fixes, correcting client clocks against the server and treating offline batches as routinely late data."
    },
    typicalValues: [
      "Capture three timestamps: client event time, client sent time and server received time",
      "Corrected event time = client event time + (server received time − client sent time), applied per batch",
      "Size the reprocessing lookback from the observed arrival-delay distribution, for example its P99"
    ],
    implementationNotes: [
      "Generate a UUID `event_id` on the device at creation and deduplicate with `QUALIFY ROW_NUMBER() OVER (PARTITION BY event_id ORDER BY received_at) = 1`.",
      "Store `client_ts`, `client_sent_ts` and `received_at`, and compute `corrected_ts` per batch from the sent-to-received offset.",
      "Flag events whose corrected time is in the future or before install and route them to a review table.",
      "Build metrics incrementally with a lookback on `received_at` while partitioning by `corrected_ts`, so late batches restate recent days."
    ],
    antiPatterns: [
      "Partitioning daily metrics by server receive time, so offline usage lands on the day the phone reconnected.",
      "Trusting raw device timestamps, producing events dated years in the future or the past.",
      "Retrying failed uploads without a client event id, double counting purchases.",
      "Closing daily metrics at midnight with no lookback, permanently missing events from phones that were offline."
    ],
    triggerPhrases: [
      "mobile events arrive late",
      "events with timestamps in the future",
      "duplicate events from the app",
      "yesterday's active users changed after the fact",
      "tracking offline app usage",
      "app analytics numbers keep changing"
    ],
    companionTerms: ["event-time-vs-processing-time", "late-arriving-data", "qualify-deduplication"],
    relatedTerms: ["incremental-lookback-window", "watermarking", "idempotency", "exactly-once-semantics"],
    promptRule: "Carry client event, client sent and server received timestamps, correct clock skew per batch, deduplicate on a client event_id and reprocess a lookback window keyed on corrected event time.",
    promptAvoid: "raw device timestamps or receive-time partitioning for mobile metrics.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "Follow events from the phone to daily metrics. Take a device offline, ship a skewed clock or retry a batch without event ids and watch which stage degrades and what it does to the numbers downstream.",
      nodes: [
        { id: "event_created", label: "Event created (device clock)", layer: "Device" },
        { id: "device_queue", label: "On-device queue", layer: "Device" },
        { id: "batch_flush", label: "Batch flush (foreground, Wi-Fi or 30 events)", layer: "Device" },
        { id: "collector", label: "Collector API stamps received_at", layer: "Ingestion" },
        { id: "skew_correction", label: "Clock-skew correction", layer: "Processing" },
        { id: "dedup", label: "Deduplicate on event_id", layer: "Processing" },
        { id: "daily_metrics", label: "Sessionized events and daily metrics", layer: "Warehouse" }
      ],
      edges: [
        { from: "event_created", to: "device_queue" },
        { from: "device_queue", to: "batch_flush" },
        { from: "batch_flush", to: "collector" },
        { from: "collector", to: "skew_correction" },
        { from: "skew_correction", to: "dedup" },
        { from: "dedup", to: "daily_metrics" }
      ],
      scenarios: [
        {
          id: "healthy",
          label: "Online device, correct clock",
          nodeStates: { event_created: "healthy", device_queue: "healthy", batch_flush: "healthy", collector: "healthy", skew_correction: "healthy", dedup: "healthy", daily_metrics: "healthy" },
          summaryMetric: { label: "Arrival delay", value: "seconds to minutes" },
          explanation: "Batches flush on foreground, received_at is close to client_sent_ts, and corrected event time equals device time."
        },
        {
          id: "offline",
          label: "Device offline for 3 days",
          nodeStates: { event_created: "healthy", device_queue: "degraded", batch_flush: "replaying", collector: "healthy", skew_correction: "healthy", dedup: "healthy", daily_metrics: "degraded" },
          summaryMetric: { label: "Days restated", value: "3 prior days" },
          explanation: "Three days of events arrive in one flush. Partitioned by corrected event time with a lookback, the three past days are restated; partitioned by received_at, all that usage would wrongly land on the reconnect day."
        },
        {
          id: "clock-skew",
          label: "Device clock 2 days ahead, no correction",
          nodeStates: { event_created: "degraded", device_queue: "healthy", batch_flush: "healthy", collector: "healthy", skew_correction: "failed", dedup: "healthy", daily_metrics: "degraded" },
          summaryMetric: { label: "Events dated in the future", value: "every event from this device" },
          explanation: "Without the received_at − client_sent_ts offset, events land on future dates and drop out of today's metrics; applying the per-batch offset moves them back to real time."
        },
        {
          id: "retry-duplicates",
          label: "Upload retried after a timeout, dedup disabled",
          nodeStates: { event_created: "healthy", device_queue: "healthy", batch_flush: "replaying", collector: "healthy", skew_correction: "healthy", dedup: "failed", daily_metrics: "degraded" },
          summaryMetric: { label: "Purchases in the retried batch", value: "counted twice" },
          explanation: "The server stored the first upload but the acknowledgment timed out, so the SDK resent the batch; only dedup on the client event_id keeps each purchase once."
        }
      ]
    }
  },
  {
    slug: "self-selection-feature-usage",
    term: "Self-Selection Bias in Feature-Usage Retention",
    aka: ["feature adopter bias", "usage-retention self-selection", "power users adopt everything", "adopter vs non-adopter fallacy"],
    domain: "product-behavior-analytics",
    short: "Feature adopters retain better partly because engaged users choose features; compare within prior engagement or randomize.",
    definition: "Users choose which features to use, and adopters are typically already more engaged, more experienced or better fits for the product, so they would retain better even without the feature. Comparing retention of adopters with non-adopters therefore mixes the feature's causal effect with self-selection, often by a wide margin. Credible estimates come from randomized exposure such as a test or staged rollout, from encouragement designs, or at minimum from comparisons that adjust for pre-adoption engagement and tenure.",
    voiceLineage: {
      primaryVoice: "Judea Pearl / Ron Kohavi · Product Analytics",
      voiceId: "kohavi-pearl",
      traditionNote: "Causal inference frames feature adoption as a treatment users assign to themselves, so experimentation practice requires randomization or pre-treatment adjustment before crediting a feature with the retention of the users who chose it."
    },
    typicalValues: [
      "Adjust only for pre-adoption covariates (prior activity, tenure, plan, channel), never for post-adoption behavior",
      "Prefer a randomized rollout or encouragement test, since observational adjustment cannot remove unmeasured intent",
      "Report the naive gap and the adjusted or experimental estimate side by side"
    ],
    implementationNotes: [
      "Fix a pre-period, for example the 28 days before first eligible exposure, and compute engagement covariates there.",
      "Match or stratify adopters and non-adopters on those covariates (propensity scores or coarsened exact matching) and compare retention within strata.",
      "Where possible, randomize feature availability or a promotional nudge and estimate the effect from assignment.",
      "Run a negative-control check: adopters should not show better outcomes in the pre-period, which the feature cannot affect."
    ],
    antiPatterns: [
      "Claiming a feature increases retention because its users retain several times better than non-users.",
      "Adjusting for sessions after adoption, which are partly caused by the feature.",
      "Comparing adopters with all non-adopters, including users who never reached the screen where the feature lives.",
      "Using the observational lift to forecast the impact of forcing the feature on everyone."
    ],
    triggerPhrases: [
      "users of this feature retain better",
      "does this feature drive retention",
      "should we push everyone to use this feature",
      "feature users are more valuable",
      "adoption correlates with lower churn",
      "prove the feature's impact on retention"
    ],
    companionTerms: ["confounding-backdoor-criterion", "propensity-score-matching", "selection-bias-truncation"],
    relatedTerms: ["collider-bias", "survivorship-bias", "instrumental-variables", "counterfactual-potential-outcomes", "do-calculus-intervention"],
    promptRule: "Estimate a feature's retention effect with randomized exposure or adjustment for pre-adoption engagement, and never present the adopter vs non-adopter gap as causal.",
    promptAvoid: "raw adopter vs non-adopter retention gaps credited to the feature.",
    demoConfig: {
      archetype: "ab-stat-calculator",
      caption: "Feature adopters retain 9.0 pp better, but 8.0 pp of that is prior engagement: adopters were already more active. Toggle stratification to recover the true 1.0 pp effect, or shrink the engagement gap to watch the bias vanish.",
      calculatorId: "confounder-adjustment",
      sliders: [
        { id: "trueEffect", label: "True retention effect of the feature", min: -3, max: 5, step: 0.5, defaultValue: 1, unit: "pp" },
        { id: "confounding", label: "Retention gain per point of prior engagement", min: 0, max: 1.5, step: 0.1, defaultValue: 0.8, unit: "pp" },
        { id: "confounderGap", label: "Prior-engagement gap, adopters vs non-adopters", min: 0, max: 20, step: 1, defaultValue: 10, unit: "points" }
      ],
      toggles: [{ id: "adjust", label: "Compare within prior-engagement strata", defaultChecked: false }],
      verdictLabels: { pass: "Estimate isolates the feature's effect", fail: "Self-selection inflates the feature's effect" }
    }
  }
];
