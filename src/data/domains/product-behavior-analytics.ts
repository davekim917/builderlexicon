import type { LexiconTerm } from '../types';

/** Product & Behavior Analytics (60 of 60). */
export const PRODUCT_BEHAVIOR_ANALYTICS_TERMS: LexiconTerm[] = [
  {
    slug: "funnel-conversion-window",
    term: "Funnel conversion window",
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
    relatedTerms: ["simpsons-paradox", "survivorship-bias", "backwards-funnel-step-exclusion", "conversion-rate", "funnel-analysis"],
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
    term: "Sessionization & inactivity timeouts",
    aka: [
      "sessions",
      "session stitching",
      "inactivity timeout",
      "visit grouping",
      "inactivity-timeout-session",
      "30-min-session-window"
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
      "`SUM(is_new_session) OVER (...)` becomes deterministic session_id"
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
    relatedTerms: ["cohort-retention", "late-arriving-data", "power-user-curve-l7", "bounce-rate"],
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
              pctOfStart: 5.69
            }
          ],
          headlineMetric: {
            label: "Session conversion",
            value: "5.69%"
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
    term: "North star metric & input metric tree",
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
    relatedTerms: ["guardrail-metrics-experiment", "metric-drift-bi-sprawl", "cohort-retention", "metricflow-semantic-models", "okrs-objectives-key-results"],
    promptRule: "Define one value-based North Star, decompose it into owned input metrics with an explicit additive or multiplicative combining rule, and pair each input with a counter-metric.",
    promptAvoid: "revenue or signups as the North Star and summed multiplicative inputs.",
    demoConfig: {
      archetype: "tree-hierarchy-split",
      caption: "Switch structures: the additive tree (new + retained + resurrected) sums directly to 48,000 weekly active teams, while the multiplicative tree combines reach × conversion × depth (200,000 × 4% × 5 = 40,000) rather than summing.",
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
          rollup: "none",
          reconciliationNote: "These inputs multiply: 200,000 searchers × 4% × 5 nights = 40,000 nights. Additive sum checks do not apply to a count, a rate, and a ratio; attribute changes with a log or ratio decomposition instead."
        }
      ]
    }
  },
  {
    slug: "activation-aha-moment",
    term: "Activation rate",
    aka: ["aha moment", "setup moment", "habit moment", "activated user definition"],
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
    term: "Compounding growth loops vs. linear funnels",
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
      "Draw each loop as stages with measured conversion rates and output counts per participant, for example new user, publishes template, indexed page, search visit, then signup.",
      "Compute loop yield by multiplying stage conversion rates and average outputs per participant, such as invites per user, attributing signups to the loop through referrer, landing page or invite id.",
      "Measure cycle time as the median days from a cohort's signup to the signups its output generates.",
      "Alert on the loop's weakest link (for example the share of new templates indexed) as a leading indicator of next cycle's signups."
    ],
    antiPatterns: [
      "Booking loop-driven signups as organic and assuming they are free and unaffected by product changes.",
      "Raising one loop stage's conversion while lengthening cycle time, which can slow compounding overall.",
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
    promptRule: "Model growth as loops with measured conversion rates, output per participant, loop yield and cycle time, and name the stage that links one cohort to the next.",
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
          explanation: "60% of new users publish a first template, 75% of those templates get indexed and each indexed template brings 1.0 signup over the cycle: 0.6 × 0.75 × 1.0 = 0.45 next-cycle signups per signup, on top of paid volume."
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
    term: "Product stickiness",
    aka: ["DAU/MAU ratio", "stickiness ratio", "L7 and L28", "daily active users", "monthly active users"],
    domain: "product-behavior-analytics",
    short: "Active-user counts over 1-, 7- and 28/30-day windows, and their ratios, as a measure of how habitually a base returns.",
    definition: "DAU, WAU and MAU count distinct users who performed a qualifying action in trailing 1-, 7- and 28- or 30-day windows, and today's DAU/MAU is the share of monthly active users who showed up today. MAU is a reach count that grows whenever acquisition outpaces churn, so it can rise for months while every cohort's engagement decays. Stickiness is therefore read from the ratio, the distribution of active days (L7 or L28) and the cohort curve, with the qualifying action defined as core value rather than any app open.",
    voiceLineage: {
      primaryVoice: "Brian Balfour / Reforge · Engagement",
      voiceId: "brian-balfour-reforge",
      traditionNote: "Engagement analysis moved from raw active-user counts to ratios and active-day distributions because reach counts blend acquisition with retention, while the share of days users return measures habit directly."
    },
    typicalValues: [
      "Use 28-day MAU (4 full weeks) so every window contains the same mix of weekdays and weekend days",
      "Mean daily actives over 30 days divided by that window's MAU near 1/30 means about one active day per monthly user",
      "Qualifying action = a core value event (message sent, file edited), never app open or page view"
    ],
    implementationNotes: [
      "Build a `user_day` activity table with one row per user per active day, filtered to core value events.",
      "Compute trailing windows with a date spine: `COUNT(DISTINCT user_id)` over the last 1, 7 and 28 days for each calendar date.",
      "Count active days per monthly user as L28. Mean L28 divided by 28 equals mean DAU over those 28 days divided by that window's MAU.",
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
    term: "Natural usage frequency & retention interval",
    aka: ["inter-event time", "natural cadence", "natural frequency", "retention interval", "usage cadence", "time between repeat actions", "repeat gap distribution", "expected return gap"],
    domain: "product-behavior-analytics",
    short: "Set retention, active-user and churn windows from measured gaps between core actions, not a default daily cadence.",
    definition: "Natural usage frequency is how often a healthy user needs the product, set by the underlying job: messaging is daily, grocery reordering weekly, expense reporting monthly. It shows up in the inter-event time distribution, the histogram of gaps between consecutive core actions by the same user. The median and upper percentiles of those gaps should set the active-user window, cohort retention period and churn rule. Measuring a weekly product on daily retention labels most healthy users as lapsed and pushes teams toward notification spam to manufacture daily visits.",
    voiceLineage: {
      primaryVoice: "Brian Balfour / Reforge · Retention",
      voiceId: "brian-balfour-reforge",
      traditionNote: "Retention practice anchors every engagement definition to the frequency of the job the product solves, so the measurement window follows customer behavior instead of the analytics tool's default daily cadence."
    },
    typicalValues: ["Median gap of about 2 days or less: daily (DAU, day-N retention); 4–10 days: weekly (WAU, week-N); 20+ days: monthly (month-N or a 30–60 day lapse rule)", "Set the retention interval and inactivity threshold at the 80th–90th percentile gap among repeat users", "Measure users with at least two active days, the minimum that yields a gap, and report how many qualify"],
    implementationNotes: ["Compute each user's gaps with `DATEDIFF('day', LAG(active_date) OVER (PARTITION BY user_id ORDER BY active_date), active_date)` on a core-action daily table.", "If you work from raw timestamps, collapse repeats within one session or day so bursts do not dominate the short gaps.", "Plot the gap distribution, read the median, P80 and P90, and document the chosen interval in the metric registry.", "Re-run per segment: power users and casual users, or admins and contributors, often have different cadences.", "Handle right-censoring: each user's last gap is still open, not zero, so leave users whose last activity is more recent than the chosen interval out of churn counts."],
    antiPatterns: ["Reporting DAU or day-1 and day-7 retention for a monthly product and concluding nobody retains.", "Defining churn as 7 days inactive for a product people use every two weeks.", "Measuring gaps on all events, including background syncs and push opens, which makes cadence look daily.", "Measuring gaps only among the most active users, which biases cadence toward daily.", "Driving daily notifications to lift a daily metric the product's job does not need."],
    triggerPhrases: ["should we track daily or weekly retention", "should we track dau or wau", "how often should users come back", "what inactivity window means churned", "our day 1 retention looks terrible", "time between purchases or sessions", "users look inactive but still retained", "when should we call a user dormant"],
    companionTerms: ["cohort-retention", "sessionization", "metric-registry"],
    relatedTerms: ["funnel-conversion-window", "survivorship-bias", "late-arriving-data", "table-grain"],
    promptRule: "Derive the retention period, active-user window and churn rule from the median and P80–P90 gap between core actions among repeat users, checked per segment.",
    promptAvoid: "a daily cadence assumed without measuring return gaps",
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
    term: "Power user curve (L7 / L28 / L30 histogram)",
    aka: ["power user curve", "L7 histogram", "L28 histogram", "L30 histogram", "lness", "active days distribution", "engagement smile", "bimodal engagement"],
    domain: "product-behavior-analytics",
    short: "Histogram of users by days active in a week (L7) or month (L28/L30), showing the habitual core a DAU/MAU average hides.",
    definition: "The power user curve plots how many of a period's active users were active on 1, 2, up to 7 days of the week (L7) or up to 28 or 30 days of the month (L28, L30). A left-heavy curve that only declines means most users drop in occasionally, while a smile with a second hump at the right edge shows a habitual core. DAU/MAU is only the mean of the L28 distribution divided by 28, so a casual majority plus a power-user tail can score the same as a product everyone uses about half the time. The shape decides the strategy: a smile calls for separate casual and power-user plays, a single hump for moving the whole distribution.",
    voiceLineage: {
      primaryVoice: "Brian Balfour / Reforge · Engagement",
      voiceId: "brian-balfour-reforge",
      traditionNote: "The power user curve came from consumer social products as a richer substitute for DAU/MAU, replacing a single ratio with the full distribution of active days so the habitual segment can be seen and grown."
    },
    typicalValues: ["L7 for daily-habit products, L28 or L30 for weekly-cadence products", "DAU/MAU = mean(L28) ÷ 28, so the ratio cannot reveal the shape", "Denominator: users active at least once in the period; zero-day users are excluded by construction", "Power-user KPI: share in the top buckets, for example 20+ of 28 days or the top two L7 bins"],
    implementationNotes: ["From a `user_day` table of qualified core actions, count active days per user in the trailing 7 or 28 days and group by that count; for L28, plot 28 bars or 4-day groups.", "Normalize to the share of period actives so curves from different months are comparable.", "Compare month over month and by signup cohort, plan or segment to see where the power-user hump comes from.", "Show mean active days and the top-bucket share beside the full histogram.", "Alert on shape change (PSI or KS) as well as on the mean."],
    antiPatterns: ["Filtering out 1-day users as noise, which makes the curve look healthier without any behavior change.", "Counting any event as an active day, so background syncs create fake power users.", "Reading a growing right hump as success when it comes from churn of casual users shrinking the denominator.", "Reading a flat DAU/MAU as no change while the mix of casual and power users shifts underneath.", "Using L7 for a product whose natural cadence is weekly, which piles everyone into the 1-day bin, or comparing curves across products with different cadences."],
    triggerPhrases: ["how many power users do we have", "how many days a week do people use it", "are our users habitual", "dau mau is flat but something changed", "power users vs casual users", "stickiness ratio is misleading", "distribution of days active", "l7 l28 engagement"],
    companionTerms: ["cohort-retention", "mean-vs-median-skewed"],
    relatedTerms: ["survivorship-bias", "selection-bias-truncation", "sessionization", "rfm-segmentation"],
    promptRule: "Plot the full L7 or L28 active-day histogram on core actions, normalized to period actives and split by cohort, next to DAU/MAU, and act on its shape.",
    promptAvoid: "dropping 1-day users, counting background events as active days, or treating one DAU/MAU ratio as the full picture.",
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
    term: "Growth accounting (new, retained, resurrected, churned)",
    aka: ["mau-waterfall", "user quick ratio", "MAU decomposition", "new-retained-resurrected-churned", "active user bridge"],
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
    relatedTerms: ["survivorship-bias", "simpsons-paradox", "sql-unit-testing", "dbt-snapshot-check-vs-timestamp"],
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
    term: "Feature adoption (breadth, depth & frequency)",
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
    term: "Time to value (TTV) distribution",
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
    term: "Event taxonomy (object–action naming & properties)",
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
    term: "Cross-device identity stitching (anonymous to authenticated)",
    aka: ["alias-merge-graph", "anonymous to known merge", "retroactive-user-stitching", "identify call", "anonymous_id mapping"],
    domain: "product-behavior-analytics",
    short: "Link anonymous events to a user within a verified session, so pre-signup and cross-device activity counts as one person.",
    definition: "Identity stitching links events captured under an anonymous device or cookie id to the authenticated user id once the person signs up or logs in, so pre-signup behavior and activity across devices roll up to one person. An identity map can link anonymous events within a verified session to a user at model time. Keep each event's own authenticated id. Without stitching, unique-user counts are inflated, pre-signup funnel steps are orphaned and cross-device journeys look like separate people.",
    voiceLineage: {
      primaryVoice: "Brian Balfour / Reforge · Behavior Analytics",
      voiceId: "brian-balfour-reforge",
      traditionNote: "Behavior analytics adapted identity resolution from marketing databases to event streams, where a merge table maps device-level identifiers onto a person so funnels and retention describe people rather than browsers."
    },
    typicalValues: [
      "One identity-map row per verified session with anonymous_id, resolved user_id and time boundaries",
      "Re-attribute pre-login events only within a bounded session that identifies one account",
      "Never let one anonymous_id resolve to two user_ids without an explicit rule (shared and kiosk devices)"
    ],
    implementationNotes: [
      "Emit an identify call at signup and login that pairs the current anonymous_id with user_id.",
      "Build `int_identity_map` by session. Split at logout or account changes and leave ambiguous anonymous events unresolved.",
      "Left join within the mapped interval and use `COALESCE(e.user_id, m.resolved_user_id, e.anonymous_id)` as `person_id`.",
      "Rebuild affected sessions when late identify calls arrive. Keep attribution within session boundaries."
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
    promptRule: "Prefer the event's user_id, then a verified session mapping, then anonymous_id. Leave ambiguous anonymous events unmapped.",
    promptAvoid: "distinct device ids counted as users or user_id-only filters that drop pre-signup events.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "Eight events from two people, one session per anonymous_id. Counting anonymous_id finds 3 users, filtering to user_id drops 4 pre-login events, and an identity map rolls laptop and phone into one person with all 7 events.",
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
          sqlSnippet: "WITH id_map AS (\n  SELECT anonymous_id, MIN(user_id) AS user_id,\n         MIN(event_ts) FILTER (WHERE user_id IS NOT NULL) AS identified_at\n  FROM events GROUP BY anonymous_id\n  HAVING COUNT(DISTINCT user_id) = 1\n)\nSELECT COALESCE(e.user_id, m.user_id, e.anonymous_id) AS person_id,\n       COUNT(*) AS events, MIN(e.event_ts) AS first_seen\nFROM events e LEFT JOIN id_map m\n  ON e.anonymous_id = m.anonymous_id\n AND e.event_ts < m.identified_at\n AND e.event_ts >= m.identified_at - INTERVAL '30 minutes'\nGROUP BY 1\nORDER BY 1;",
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
    term: "Client-side vs. server-side event instrumentation",
    aka: ["server-side tracking", "client-side tracking", "backend event logging", "hybrid instrumentation"],
    domain: "product-behavior-analytics",
    short: "Log business-critical events at the server where they commit; use client SDK events for interface behavior.",
    definition: "Client-side instrumentation sends events from the browser or app SDK, capturing rich interface context such as clicks, scrolls and screen views, but loses events to ad blockers, consent tools, closed tabs and flaky networks, and can be spoofed. Server-side instrumentation emits events from backend services where the business action is committed, giving more reliable counts for signups, purchases and experiment assignments while seeing little of the interface. Mature stacks log decision-critical events server-side and keep client events for UI behavior, joined on a shared user and request id.",
    voiceLineage: {
      primaryVoice: "Ron Kohavi / Reforge · Instrumentation",
      voiceId: "kohavi-pearl",
      traditionNote: "Experimentation practice learned that metric trust depends on where an event is recorded, so outcomes that drive decisions are logged at the system of record while client telemetry is treated as lossy context."
    },
    typicalValues: [
      "Purchases, subscriptions, signups and experiment assignments logged server-side at commit time",
      "Expect a gap between client and server counts of the same action from blockers, consent and dropped beacons; monitor it rather than assume zero",
      "One event_id carried end to end so client and server copies of an action deduplicate"
    ],
    implementationNotes: [
      "Write `order_completed` to an outbox in the order transaction, then publish it after commit.",
      "Keep client SDK events for UI interactions and send them with `navigator.sendBeacon` or batched transport to cut loss on page unload.",
      "Join client and server streams on user_id plus a shared request or session id, and deduplicate on event_id.",
      "Alert on the client-to-server ratio for an action logged in both places; a sudden drop signals SDK breakage or a blocker update."
    ],
    antiPatterns: [
      "Counting revenue from client-side purchase events, undercounting buyers whose blocker or closed tab dropped the beacon.",
      "Counting a server-side assignment as UI exposure even when the user leaves before the variant renders.",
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
    relatedTerms: ["idempotency", "data-contract", "twymans-law", "late-arriving-data", "autocapture-vs-explicit-tracking"],
    promptRule: "Record critical events and assignments in the server transaction, track UI exposure on the client, and deduplicate shared actions on one event_id.",
    promptAvoid: "relying on client-only purchase counts or treating assignment as proof of UI exposure.",
    demoConfig: {
      archetype: "architecture-tradeoff-dial",
      caption: "Weight what the data must do. Revenue and completeness favor server-side logging, interface detail favors the client SDK, and experiment accuracy favors a hybrid with server-side assignment plus client-side exposure logging.",
      axes: ["Completeness under blockers and network loss", "Interface interaction detail", "Ease of implementation", "Trust for revenue metrics", "Experiment assignment and exposure coverage"],
      options: [
        {
          id: "client-sdk",
          label: "Client-side SDK only",
          scores: [55, 95, 85, 40, 65],
          bestFor: "Early-stage UX analytics, click paths and onboarding friction where some loss is tolerable.",
          avoidWhen: "Counting revenue, signups or experiment assignments that feed decisions."
        },
        {
          id: "server-events",
          label: "Server-side events only",
          scores: [95, 30, 55, 96, 85],
          bestFor: "Billing, subscriptions and any metric reconciled to the system of record.",
          avoidWhen: "Measuring actual UI exposure or diagnosing where users hesitate without client-side signals."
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
        { id: "revenue", label: "Revenue and billing metrics", recommendedOptionId: "server-events", rationale: "Record revenue events in the order transaction and reconcile them to the ledger to catch missing or duplicate events." },
        { id: "ux-funnel", label: "UX funnel and onboarding friction", recommendedOptionId: "client-sdk", rationale: "Interface detail matters most and the server cannot see it; tolerate and monitor the loss." },
        { id: "experiments", label: "Experiment platform", recommendedOptionId: "hybrid", rationale: "Log assignment server-side and actual UI exposure on the client. Compare the two by arm to detect uneven loss." }
      ]
    }
  },
  {
    slug: "path-analysis-sankey",
    term: "Path analysis",
    aka: ["user flow analysis", "dead-end detection", "next-step analysis", "clickstream paths"],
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
    term: "Strict-order vs. any-order funnel evaluation",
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
    relatedTerms: ["metric-drift-bi-sprawl", "fanout-join", "simpsons-paradox", "funnel-analysis"],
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
    term: "Viral coefficient (K-factor) & cycle time",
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
    term: "Product-qualified lead (PQL) scoring",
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
    term: "Free-to-paid conversion",
    aka: ["trial-to-paid conversion", "paywall placement", "opt-in vs opt-out trial"],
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
    term: "Onboarding friction",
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
    term: "Retention curve flattening (product–market fit signal)",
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
    relatedTerms: ["simpsons-paradox", "funnel-conversion-window", "selection-bias-truncation", "product-market-fit"],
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
    term: "Reactivation rate",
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
    term: "Bot and internal traffic filtering",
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
      "Re-run SRM and key metrics with and without filtering. Compare exclusion rates by arm and check whether treatment changes who gets flagged."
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
          sqlSnippet: "SELECT CASE\n         WHEN user_agent LIKE '%bot%' OR user_agent LIKE 'Headless%'\n              OR user_agent LIKE 'python%' THEN 'bot_ua'\n         WHEN network = 'office_vpn' THEN 'internal'\n         WHEN events * 60.0 > 100 * GREATEST(duration_s, 1) THEN 'high_rate'\n         ELSE 'human'\n       END AS traffic_class,\n       COUNT(*) AS sessions,\n       SUM(converted) AS conversions\nFROM sessions\nGROUP BY 1\nORDER BY 1;",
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
    term: "Correlational aha-moment trap vs. causal lift",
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
    relatedTerms: ["collider-bias", "mediator-vs-confounder", "propensity-score-matching", "overall-evaluation-criterion", "scatter-plot"],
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
    term: "Micro-conversions vs. macro-conversions",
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
    relatedTerms: ["statistical-power-mde", "metric-registry", "simpsons-paradox", "fanout-join", "bounce-rate"],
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
    term: "Combining quantitative funnels with session replays",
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
    term: "Goodhart's law & counter-metrics",
    aka: ["Goodhart's law", "counter-metrics", "metric gaming", "paired metrics", "counter-metric pairing", "Goodhart guard", "counter-metric OKRs", "anti-gaming metric"],
    domain: "product-behavior-analytics",
    short: "A measure that becomes a target stops measuring well; pair every target with counter-metrics that expose gaming.",
    definition: "Goodhart's law observes that a measure which becomes a target tends to stop being a good measure, because people and systems find the cheapest way to move the number without moving the outcome it stood for. It shows up as notification spam to raise daily actives, tickets closed unresolved to cut handle time, or a hidden cancel flow to lift retention. The defense is to pair each target with a counter-metric that the likeliest gaming tactic would damage, set a tolerance for it, and review how the number moved, not only that it moved. Fix all three before the goal is committed or a bonus depends on it, because a guard added after gaming starts reads as moving the goalposts.",
    voiceLineage: {
      primaryVoice: "Ron Kohavi · Experimentation",
      voiceId: "kohavi-pearl",
      traditionNote: "Experimentation practice operationalizes the Goodhart warning by surrounding any optimized metric with guardrails and counter-metrics, and by preferring evaluation criteria that predict long-term value over easily moved proxies."
    },
    typicalValues: ["1 counter-metric per target, aimed at the likeliest gaming tactic; up to 3 when there are several real risks", "Example pairs: ticket close time + reopen rate; signups + Day-7 activation; notification sends + opt-out rate", "Tolerance stated in the goal: no worse than baseline, or e.g. refund rate may rise ≤ 0.5 pp while the conversion target is chased", "Prefer targets validated against long-term retention or revenue in past experiments; revisit any target that improves while that outcome does not"],
    implementationNotes: ["Red-team each draft goal for five minutes: list the three easiest ways to hit it without creating value, then pick the counter-metric those tactics would move.", "Write the tolerance, an owner and a review date into the goal so a breach voids credit without a debate. If a bonus depends on the target, pay only when the counter-metric is inside tolerance.", "Show the target and counter-metric side by side in every scorecard and experiment readout, with guardrail thresholds that can block a launch.", "Mid-quarter, and before celebrating any win, split the gain by tactic, user segment and surface.", "Re-check periodically that the proxy still tracks the long-term outcome, and revisit the pair when the metric's definition or incentive changes."],
    antiPatterns: ["Rewarding daily actives or support speed alone, and getting notification spam or tickets closed unresolved.", "Picking a counter-metric the likely gaming tactic would not move, so the guard never fires.", "Tracking counter-metrics on a dashboard or in a separate quarterly review, with no veto in decisions.", "Adding the counter-metric only after the team has already gamed the target.", "Rolling a team's target and counter-metric into one weighted index, so nobody can see which one moved."],
    triggerPhrases: ["the metric went up but nothing improved", "team is gaming the metric", "how do we prevent metric gaming", "what counter metrics should we track", "kpi improved but quality dropped", "okr gaming", "bonus tied to one metric", "pick a target metric for the team"],
    companionTerms: ["guardrail-metrics-experiment", "overall-evaluation-criterion", "metric-registry"],
    relatedTerms: ["twymans-law", "novelty-primacy-effects", "feedback-loop-selection-bias", "metric-drift-bi-sprawl", "okrs-objectives-key-results"],
    promptRule: "Pair every target with a counter-metric the likeliest gaming tactic would damage, set its tolerance before committing the goal, and withhold credit if it is breached.",
    promptAvoid: "single-metric targets, and counter-metrics with no tolerance or veto",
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
    term: "Cohort vs. calendar views",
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
          summaryReadout: { label: "Total actives Jan to Apr; blended month-over-month retention", value: "1,000 to 2,500 to 2,200 to 2,384; 50% to 40% to 62.9%" }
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
    term: "Feature flag exposure logging (assignment vs. trigger)",
    aka: ["exposure logging", "assignment vs exposure logging", "exposure logging point", "trigger analysis", "triggered experiment analysis", "counterfactual logging", "experiment dilution", "flag evaluation event"],
    domain: "product-behavior-analytics",
    short: "Log an exposure when a user reaches the point where variants differ, in every arm, and analyze that triggered population.",
    definition: "Assignment is the moment a user is bucketed into a variant; exposure, or trigger, is the moment the user reaches the point where the variants actually differ. Analyzing all assigned users dilutes the effect with people who never reached the change, which sharply raises the sample needed for the same power. Log the exposure at the divergence point in every arm, including control, where it marks the counterfactual moment the change would have appeared. The trigger must be a condition the treatment cannot influence, or the arms are filtered differently and sample ratio mismatch (SRM) or selection bias follows.",
    voiceLineage: {
      primaryVoice: "Ron Kohavi · Experimentation",
      voiceId: "kohavi-pearl",
      traditionNote: "Experimentation practice distinguishes being assigned from being affected, and triggered analysis with symmetric counterfactual logging in control became the standard way to gain sensitivity without biasing the comparison."
    },
    typicalValues: ["Triggered effect ≈ all-assigned effect ÷ trigger rate; report both together with the trigger rate", "If a fraction p of assigned users reach the change, the all-assigned effect is about p times the triggered effect and the required sample grows by about 1 ÷ p² (p = 12% means roughly 70×), assuming no effect on unexposed users and similar outcome variance", "Run the SRM check on exposed users per arm, not only on assigned users"],
    implementationNotes: ["Evaluate the flag lazily where behavior diverges, for example when checkout renders, and emit `experiment_exposed` there with experiment_id, variant and timestamp.", "If the flag must be evaluated earlier, such as at app start, do not log from the SDK evaluation call; log when the user reaches the divergence point.", "In control, log the same event at the same point through the same code path, even though nothing changes for the user.", "Join assignments to exposures on user_id, count outcomes only after first exposure, and keep every triggered user in their assigned arm.", "Alert on SRM among exposed users and on exposed-to-assigned ratios that differ by arm; both signal asymmetric logging or a treatment that changes who reaches the trigger."],
    antiPatterns: ["Logging exposure at assignment or app start for a checkout test that 12% of users reach.", "Logging exposure only when the treatment renders, leaving control without a comparable triggered population.", "Comparing exposed treatment users with all control users.", "Counting outcomes that happened before a user's first exposure.", "Triggering on a condition the treatment itself changes, such as reaching a page the new design makes easier to reach."],
    triggerPhrases: ["experiment effect is too small to detect", "most users never see the change", "when should we log the exposure event", "how to log experiment exposure", "assignment vs exposure", "triggered vs all users analysis", "exposure events missing in control", "sample ratio mismatch after exposure filter"],
    companionTerms: ["sample-ratio-mismatch-srm", "statistical-power-mde", "guardrail-metrics-experiment"],
    relatedTerms: ["cuped-variance-reduction", "selection-bias-truncation", "twymans-law", "overall-evaluation-criterion", "flicker-variant-reassignment-bug"],
    promptRule: "Log the same exposure event in every arm at the point where variants diverge, on a trigger treatment cannot influence. Analyze triggered users from first exposure onward and check SRM on exposures.",
    promptAvoid: "exposure logged at assignment or app start, or in the treatment arm only",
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
    term: "Latency impact on conversion",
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
      "Divide the relative effect by (injected milliseconds ÷ 100) to get elasticity per 100 ms, and test two delay sizes to check linearity.",
      "Value latency projects as expected relative metric change ≈ elasticity × (−milliseconds saved ÷ 100)."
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
    term: "Mobile event batching & clock skew",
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
    term: "Self-selection bias",
    aka: ["feature retention lift", "activity-adjusted lift", "matched feature lift", "feature adopter bias", "power-user activity bias", "power users adopt everything", "adopter vs non-adopter fallacy"],
    domain: "product-behavior-analytics",
    short: "Feature adopters retain better partly because engaged users choose features; compare within prior engagement or randomize.",
    definition: "Users choose which features to use, and adopters are typically already more engaged, more experienced or better fits for the product, so they would retain better even without the feature. The raw adopter vs non-adopter gap therefore mixes the feature's causal effect with self-selection, often by a wide margin. Credible lift comes from randomized exposure such as a test or staged rollout, from encouragement designs, or at minimum from comparing users matched or stratified on activity and tenure before adoption.",
    voiceLineage: {
      primaryVoice: "Judea Pearl / Ron Kohavi · Product Analytics",
      voiceId: "kohavi-pearl",
      traditionNote: "Causal inference frames feature adoption as a treatment users assign to themselves, so experimentation practice requires randomization or pre-treatment adjustment before crediting a feature with the retention of the users who chose it."
    },
    typicalValues: ["Adjust only for covariates measured before first eligible exposure (activity such as days active in the prior 28, tenure, plan, channel)", "Report the raw gap, the adjusted or experimental lift, and the share of the gap explained by activity mix", "Prefer a randomized rollout or encouragement test, since observational adjustment cannot remove unmeasured intent", "If a lift vanishes within activity strata, do not claim it unless a test shows it"],
    implementationNotes: ["Fix an index date per user (first eligible exposure) and compute activity covariates in the 28 days before it.", "Match adopters and non-adopters on those covariates (propensity scores or coarsened exact matching), or compare retention within activity strata and weight by the population mix.", "Run a negative-control check: after adjustment, adopters should not show better outcomes in the pre-period, which the feature cannot affect.", "Where possible, randomize feature availability or a promotional nudge and estimate the effect from assignment.", "Validate an observational lift with a staged rollout or holdout before using it for roadmap sizing."],
    antiPatterns: ["Claiming Feature X drives retention because its users retain 3× better.", "Adjusting for or matching on activity after adoption, which is partly caused by the feature.", "Comparing adopters with all non-adopters, including users who never reached the screen where the feature lives.", "Ranking features by raw adopter lift, which ranks them by popularity with power users.", "Using the observational lift to forecast the impact of forcing the feature on everyone."],
    triggerPhrases: ["users of this feature retain better", "users of feature x retain 3x better", "does this feature drive retention", "which features drive retention", "should we push everyone to use this feature", "adoption correlates with lower churn", "rank features by retention lift", "prove the feature's impact on retention"],
    companionTerms: ["confounding-backdoor-criterion", "propensity-score-matching", "selection-bias-truncation"],
    relatedTerms: ["collider-bias", "survivorship-bias", "instrumental-variables", "counterfactual-potential-outcomes", "do-calculus-intervention"],
    promptRule: "Estimate a feature's retention effect with randomized exposure, or within strata of pre-adoption activity and tenure. Report the raw adopter gap beside it, never as causal or as an upper bound.",
    promptAvoid: "raw adopter vs non-adopter retention gaps credited to the feature",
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
  },
  {
    slug: "n-day-vs-unbounded-vs-bracket-retention",
    term: "N-day vs. unbounded (rolling) vs. bracket retention",
    aka: ["day-n retention", "unbounded retention", "on-or-after retention", "bracket retention", "classic vs rolling retention"],
    domain: "product-behavior-analytics",
    short: "Exact Day-N, Day-N-or-later and week-bracket retention are different metrics; name which one.",
    definition: "N-day retention counts users active on exactly day N after signup, unbounded (rolling) retention counts users active on day N or any later day, and bracket retention counts users active at least once inside a window such as days 7–13. For the same cohort the three give very different numbers: exact-day is the lowest and noisiest for products used less than daily, while unbounded is the highest and keeps rising until the cohort has fully aged. A retention figure without its definition, window and maturity rule cannot be compared across tools, teams or benchmarks.",
    voiceLineage: {
      primaryVoice: "Brian Balfour / Reforge · Retention & Engagement",
      voiceId: "brian-balfour-reforge",
      traditionNote: "Retention practice in the growth tradition treats the retention definition as part of the metric, choosing exact-day, bracket or unbounded counting to match how often the product is naturally used."
    },
    typicalValues: [
      "For one cohort and one N: exact Day-N ≤ bracket ≤ unbounded, always",
      "Daily-use products can report exact Day-N; weekly or monthly products should use brackets sized to their natural cadence",
      "Unbounded retention for a young cohort is provisional until the cohort ages past the reporting horizon"
    ],
    implementationNotes: [
      "Name the definition in the metric itself: d7_exact, d7_14_bracket or d7_plus_unbounded, never just d7_retention.",
      "Size brackets to the natural usage interval (weekly brackets for a weekly product) so one missed day does not count as churn.",
      "Freeze unbounded retention at a fixed horizon (for example day 90) so older cohorts are not favored by extra observation time.",
      "Mask cells whose window has not closed instead of showing them as 0%."
    ],
    antiPatterns: [
      "Comparing an Amplitude unbounded Day-30 figure with a warehouse exact Day-30 figure and reporting a retention drop.",
      "Using exact Day-7 for a weekly product, so a user active on days 6 and 8 counts as churned.",
      "Benchmarking against a public retention number without knowing whether it was exact, bracket or unbounded.",
      "Showing unbounded retention for last week's cohort next to last quarter's as if both were final."
    ],
    triggerPhrases: [
      "what is our day 7 retention",
      "d30 retention is different in amplitude and sql",
      "is our week 1 retention good",
      "retention numbers don't match between tools",
      "rolling retention vs classic retention",
      "how should we define retention"
    ],
    companionTerms: ["cohort-retention", "day-0-eligibility-maturity-filter", "natural-usage-frequency"],
    relatedTerms: ["retention-flattening-asymptote", "cohort-vs-calendar-aggregation", "cohort-triangle-retention-matrix", "right-censoring-bias"],
    promptRule: "State whether retention is exact Day-N, bracket or unbounded, with its window and cohort maturity rule, before comparing any two retention numbers.",
    promptAvoid: "unlabeled d7 or d30 retention compared across tools or benchmarks.",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "Same four weekly cohorts, three definitions. Week-1 Day-28 retention reads 7% exact, 19% bracket and 26% unbounded. Dashes mark windows that have not closed; unbounded cells for young cohorts are still rising.",
      rowLabels: ["Week-1 cohort", "Week-2 cohort", "Week-3 cohort", "Week-4 cohort"],
      colLabels: ["Day 1", "Day 7", "Day 14", "Day 28"],
      colorScale: "sequential",
      modes: [
        {
          id: "exact",
          label: "Exact Day-N",
          cells: [
            [
              { value: 32, display: "32%", detail: "Active on exactly day 1" },
              { value: 12, display: "12%", detail: "Active on exactly day 7; misses users active on days 6 or 8" },
              { value: 9, display: "9%", detail: "Active on exactly day 14" },
              { value: 7, display: "7%", detail: "Active on exactly day 28" }
            ],
            [
              { value: 30, display: "30%", detail: "Active on exactly day 1" },
              { value: 11, display: "11%", detail: "Active on exactly day 7" },
              { value: 8, display: "8%", detail: "Active on exactly day 14" },
              { value: 7, display: "7%", detail: "Active on exactly day 28" }
            ],
            [
              { value: 33, display: "33%", detail: "Active on exactly day 1" },
              { value: 12, display: "12%", detail: "Active on exactly day 7" },
              { value: 9, display: "9%", detail: "Active on exactly day 14" },
              { value: 0, display: "—", detail: "Cohort is younger than 28 days: excluded, not 0%", state: "pruned" }
            ],
            [
              { value: 31, display: "31%", detail: "Active on exactly day 1" },
              { value: 11, display: "11%", detail: "Active on exactly day 7" },
              { value: 0, display: "—", detail: "Cohort is younger than 14 days: excluded, not 0%", state: "pruned" },
              { value: 0, display: "—", detail: "Cohort is younger than 28 days: excluded, not 0%", state: "pruned" }
            ]
          ],
          summaryReadout: { label: "Week-1 cohort, Day 28", value: "7%" }
        },
        {
          id: "bracket",
          label: "Bracket (day N to N+6)",
          cells: [
            [
              { value: 32, display: "32%", detail: "Day-1 bracket is the single day 1" },
              { value: 27, display: "27%", detail: "Active at least once on days 7–13" },
              { value: 23, display: "23%", detail: "Active at least once on days 14–20" },
              { value: 19, display: "19%", detail: "Active at least once on days 28–34" }
            ],
            [
              { value: 30, display: "30%", detail: "Day-1 bracket is the single day 1" },
              { value: 25, display: "25%", detail: "Active at least once on days 7–13" },
              { value: 21, display: "21%", detail: "Active at least once on days 14–20" },
              { value: 18, display: "18%", detail: "Active at least once on days 28–34" }
            ],
            [
              { value: 33, display: "33%", detail: "Day-1 bracket is the single day 1" },
              { value: 27, display: "27%", detail: "Active at least once on days 7–13" },
              { value: 22, display: "22%", detail: "Active at least once on days 14–20" },
              { value: 0, display: "—", detail: "Days 28–34 have not all elapsed: excluded", state: "pruned" }
            ],
            [
              { value: 31, display: "31%", detail: "Day-1 bracket is the single day 1" },
              { value: 26, display: "26%", detail: "Active at least once on days 7–13" },
              { value: 0, display: "—", detail: "Days 14–20 have not all elapsed: excluded", state: "pruned" },
              { value: 0, display: "—", detail: "Days 28–34 have not all elapsed: excluded", state: "pruned" }
            ]
          ],
          summaryReadout: { label: "Week-1 cohort, Day 28", value: "19%" }
        },
        {
          id: "unbounded",
          label: "Unbounded (day N or later)",
          cells: [
            [
              { value: 48, display: "48%", detail: "Active on day 1 or any later day" },
              { value: 36, display: "36%", detail: "Active on day 7 or any later day" },
              { value: 31, display: "31%", detail: "Active on day 14 or any later day" },
              { value: 26, display: "26%", detail: "Active on day 28 or any later day (frozen at day 42)" }
            ],
            [
              { value: 46, display: "46%", detail: "Active on day 1 or any later day" },
              { value: 34, display: "34%", detail: "Active on day 7 or any later day" },
              { value: 29, display: "29%", detail: "Active on day 14 or any later day" },
              { value: 24, display: "24%", detail: "Active on day 28 or later; still rising as late returners arrive", state: "warn" }
            ],
            [
              { value: 44, display: "44%", detail: "Active on day 1 or later; still rising", state: "warn" },
              { value: 33, display: "33%", detail: "Active on day 7 or later; still rising", state: "warn" },
              { value: 26, display: "26%", detail: "Active on day 14 or later; still rising", state: "warn" },
              { value: 0, display: "—", detail: "Day 28 not reached yet: excluded", state: "pruned" }
            ],
            [
              { value: 40, display: "40%", detail: "Active on day 1 or later; still rising", state: "warn" },
              { value: 29, display: "29%", detail: "Active on day 7 or later; still rising", state: "warn" },
              { value: 0, display: "—", detail: "Day 14 not reached yet: excluded", state: "pruned" },
              { value: 0, display: "—", detail: "Day 28 not reached yet: excluded", state: "pruned" }
            ]
          ],
          summaryReadout: { label: "Week-1 cohort, Day 28", value: "26%" }
        }
      ]
    }
  },
  {
    slug: "account-level-vs-seat-level-retention",
    term: "B2B account-level vs. user/seat-level retention",
    aka: ["account retention", "seat retention", "user-level churn in b2b", "logo vs user retention", "seat rotation"],
    domain: "product-behavior-analytics",
    short: "In B2B, users rotate inside retained accounts; report account, seat and user retention apart.",
    definition: "B2B products are bought by accounts but used by people, and people leave jobs, change teams and hand seats to colleagues while the account keeps paying. User-level retention therefore reads as heavy churn even when every customer renews, whereas account-level retention can hide a shrinking active footprint inside each customer. Report account (logo) retention, net active seats per account and user retention as separate lines, and pick the unit that matches the decision.",
    voiceLineage: {
      primaryVoice: "Brian Balfour / Reforge · Retention & Engagement",
      voiceId: "brian-balfour-reforge",
      traditionNote: "Growth practice for B2B products separates the buyer unit from the user unit, since retention loops run through accounts that pay and through people who build the habit."
    },
    typicalValues: [
      "Account active in a period = at least one qualified active seat in that period",
      "Expect user-level retention well below account-level retention in B2B with normal staff turnover",
      "Track net active seats per retained account as the leading signal of contraction"
    ],
    implementationNotes: [
      "Model account_id on every event (via the user-to-account membership table) so both grains come from one source.",
      "Compute account retention as any qualified seat active in both periods, not as the same users active.",
      "Report net active seats per account (period 2 ÷ period 1) alongside logo retention to surface contraction.",
      "Handle users who belong to several accounts explicitly instead of letting a join fan them out."
    ],
    antiPatterns: [
      "Flagging a B2B product as failing on user churn while every account renewed with new seat holders.",
      "Reporting 100% account retention while active seats per account halved.",
      "Joining users to accounts without handling multi-account users, double-counting their activity.",
      "Applying consumer DAU/MAU benchmarks to a seat-based workplace tool."
    ],
    triggerPhrases: [
      "user churn is high but accounts renew",
      "b2b retention definition",
      "should we measure retention by account or user",
      "seats keep changing inside accounts",
      "enterprise customers look like they churn",
      "account level retention sql"
    ],
    companionTerms: ["logo-vs-net-dollar-retention", "qualified-active-user-definition", "usage-based-seat-utilization-curve"],
    relatedTerms: ["cohort-retention", "expansion-contraction-mrr", "table-grain", "customer-health-score"],
    promptRule: "Report B2B retention at account, net-seat and user grain separately and say which grain the decision needs.",
    promptAvoid: "judging a seat-based B2B product on individual user churn alone.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "Eight seats across three accounts. Same people retained: 16.7%. Net active seats: 50%. Accounts with any active seat: 66.7%. Acme swapped both seat holders and still renewed.",
      leftTable: {
        name: "seat_activity",
        columns: ["account_id", "user_id", "active_jan", "active_apr"],
        rows: [
          ["acme", "u1", 1, 0],
          ["acme", "u2", 1, 0],
          ["acme", "u3", 0, 1],
          ["acme", "u4", 0, 1],
          ["beta", "u5", 1, 1],
          ["beta", "u6", 1, 0],
          ["corvo", "u7", 1, 0],
          ["corvo", "u8", 1, 0]
        ]
      },
      modes: [
        {
          id: "user",
          label: "User-level retention",
          sqlSnippet: "SELECT COUNT(*) FILTER (WHERE active_jan = 1 AND active_apr = 1)::numeric\n     / COUNT(*) FILTER (WHERE active_jan = 1) AS user_retention\nFROM seat_activity;",
          outputColumns: ["jan_users", "retained_users", "user_retention"],
          outputRows: [[6, 1, "16.7%"]],
          status: "warn",
          metricReadout: { label: "User retention", value: "16.7%", delta: "Reads as heavy churn" }
        },
        {
          id: "seats",
          label: "Net active seats per account",
          sqlSnippet: "SELECT account_id,\n       SUM(active_jan) AS seats_jan,\n       SUM(active_apr) AS seats_apr\nFROM seat_activity\nGROUP BY account_id;",
          outputColumns: ["account_id", "seats_jan", "seats_apr"],
          outputRows: [["acme", 2, 2], ["beta", 2, 1], ["corvo", 2, 0]],
          status: "warn",
          metricReadout: { label: "Net seat retention", value: "50%", delta: "3 of 6 seats" },
          highlightRows: [1]
        },
        {
          id: "account",
          label: "Account-level retention",
          sqlSnippet: "WITH acct AS (\n  SELECT account_id, MAX(active_jan) AS jan, MAX(active_apr) AS apr\n  FROM seat_activity GROUP BY account_id\n)\nSELECT SUM(jan * apr)::numeric / SUM(jan) AS account_retention FROM acct;",
          outputColumns: ["jan_accounts", "retained_accounts", "account_retention"],
          outputRows: [[3, 2, "66.7%"]],
          status: "ok",
          metricReadout: { label: "Account retention", value: "66.7%", delta: "Only corvo churned" }
        }
      ]
    }
  },
  {
    slug: "rolling-28d-vs-calendar-mau",
    term: "Rolling 28-day active vs. calendar-month MAU",
    aka: ["rolling 28-day actives", "calendar month mau", "28-day mau", "february dip", "days-in-month bias"],
    domain: "product-behavior-analytics",
    short: "Calendar months run 28–31 days, so MAU and monthly sums can dip in February; use fixed windows.",
    definition: "Calendar-month MAU counts distinct users active in a month whose length varies from 28 to 31 days, so a 28-day February can show fewer actives and roughly 9.7% fewer events or sessions (28 ÷ 31) than a 31-day month with identical behavior. Distinct users usually dip less than sums because frequent users appear in both windows, but monthly-cadence products can still lose reach in short months. A rolling 28-day active count (28-day MAU) has a fixed length and always contains four of each weekday, which removes both the day-count and the weekday-mix artifacts from trend lines.",
    voiceLineage: {
      primaryVoice: "Brian Balfour / Reforge · Retention & Engagement",
      voiceId: "brian-balfour-reforge",
      traditionNote: "Engagement measurement in the growth tradition prefers fixed-length activity windows so that trend changes reflect user behavior rather than calendar arithmetic."
    },
    typicalValues: [
      "Summed monthly metrics: a 28-day February is about 9.7% below a 31-day month by day count alone (28 ÷ 31)",
      "28-day windows contain exactly four of every weekday; most calendar months do not",
      "Use rolling 28-day MAU (or rolling WAU for weekly products) for trends; keep calendar MAU only for finance-aligned reporting"
    ],
    implementationNotes: [
      "Compute rolling 28-day MAU from a date spine: distinct users with a qualified action in the 28 days ending on each date.",
      "When calendar MAU is required, show it alongside rolling 28-day MAU for the month's last day.",
      "Compare months year over year (February to February) when only calendar figures exist.",
      "Annotate leap years: February 2028 has 29 days and shifts the comparison base."
    ],
    antiPatterns: [
      "Escalating a February MAU decline that disappears in March with no product change.",
      "Comparing summed monthly sessions across months of different lengths without normalizing per day.",
      "Mixing a rolling 30-day definition in one tool with calendar months in another.",
      "Computing DAU/MAU with calendar MAU, so stickiness can rise in February."
    ],
    triggerPhrases: [
      "mau dropped in february",
      "monthly actives dip every february",
      "rolling 28 day vs calendar month",
      "why is mau lower this month",
      "should mau be calendar month",
      "monthly sessions down but daily flat"
    ],
    companionTerms: ["dau-wau-mau-stickiness", "cohort-vs-calendar-aggregation", "qualified-active-user-definition"],
    relatedTerms: ["period-over-period-calendar-parity", "date-spine-gap-filling", "power-user-curve-l7", "natural-usage-frequency"],
    promptRule: "Trend active users on fixed-length windows such as rolling 28-day MAU. Normalize monthly sums per day, not distinct users.",
    promptAvoid: "reporting a February calendar-MAU dip as a behavior change.",
    demoConfig: {
      archetype: "curve-slider-sim",
      caption: "Distinct actives accumulate as the window widens. In the monthly-use preset reach still climbs past day 31, so a 28-day February counts fewer actives with no behavior change; fixed 28-day windows remove it.",
      xLabel: "Counting window (days)",
      yLabel: "Distinct actives seen (% of long-run reach)",
      xRange: [1, 35],
      yRange: [0, 100],
      formulaId: "sigmoid-response",
      sliders: [
        { id: "midpoint", label: "Days to see half of reach", min: 2, max: 20, step: 1, defaultValue: 8, unit: "days" },
        { id: "steepness", label: "Accumulation speed", min: 0.06, max: 0.6, step: 0.02, defaultValue: 0.2 }
      ],
      presets: [
        { label: "Daily-habit product", values: { midpoint: 3, steepness: 0.5 } },
        { label: "Weekly-use product", values: { midpoint: 8, steepness: 0.2 } },
        { label: "Monthly-use product", values: { midpoint: 14, steepness: 0.1 } }
      ],
      readouts: [
        { id: "x90", label: "Window needed to see 90% of reach", unit: "days" },
        { id: "slopeAtMid", label: "Reach added per extra day at the midpoint", unit: "pp" }
      ]
    }
  },
  {
    slug: "qualified-active-user-definition",
    term: "Qualified active user (core action vs. passive open)",
    aka: ["qualified active", "core action active", "meaningful active user", "passive open", "login-only active"],
    domain: "product-behavior-analytics",
    short: "Count a user active only after a value-creating core action, not opens, pings or refreshes.",
    definition: "A qualified active user is someone who performed at least one core action that delivers the product's value in the period, such as creating a document or completing a task, rather than anyone who fired any event. Push-notification opens, background refreshes, token renewals and login-only sessions inflate DAU and retention while measuring no value received. The qualifying action list should be explicit, versioned and shared by every DAU, retention and stickiness metric.",
    voiceLineage: {
      primaryVoice: "Brian Balfour / Reforge · Retention & Engagement",
      voiceId: "brian-balfour-reforge",
      traditionNote: "Growth practice anchors engagement on the core value action, so active-user metrics track value received instead of app traffic."
    },
    typicalValues: [
      "Exclude system-initiated events (background refresh, token renewal, silent push) from every active definition",
      "Qualified DAU commonly lands well below any-event DAU; a large gap is the signal, not a bug",
      "Keep the core-action list short (one to five events) and versioned"
    ],
    implementationNotes: [
      "Tag each event in the tracking plan as core, supporting, passive or system.",
      "Define active as any core event in the window, and publish that definition in the semantic layer.",
      "Backfill history with the new definition and show both series for one overlap period when switching.",
      "Review the core-action list when the product's value proposition changes."
    ],
    antiPatterns: [
      "Counting COUNT(DISTINCT user_id) over every event as DAU.",
      "Treating a notification open that bounces in two seconds as an active day.",
      "Letting each team pick its own qualifying events, producing incomparable retention curves.",
      "Adding a new auto-fired event and watching DAU jump with no change in usage."
    ],
    triggerPhrases: [
      "dau looks inflated",
      "what counts as an active user",
      "push notifications boost dau",
      "users open the app but do nothing",
      "define active user",
      "dau went up but nothing changed"
    ],
    companionTerms: ["dau-wau-mau-stickiness", "event-taxonomy-object-action", "metric-gaming-goodharts-law"],
    relatedTerms: ["activation-aha-moment", "bot-traffic-telemetry-filtering", "micro-vs-macro-conversions", "metric-registry", "average-revenue-per-user"],
    promptRule: "Define active users by an explicit, versioned list of core value actions and exclude passive and system-initiated events.",
    promptAvoid: "counting any event, open or ping as active usage.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "Six users fired events today. Only two did something valuable. Dropping system events alone still counts u4's login-only visit; the core-action list is what makes DAU honest.",
      leftTable: {
        name: "events_today",
        columns: ["user_id", "event_name", "initiated_by"],
        rows: [
          ["u1", "app_opened", "push"],
          ["u1", "project_created", "user"],
          ["u2", "app_opened", "push"],
          ["u3", "feed_refreshed", "system"],
          ["u4", "logged_in", "user"],
          ["u5", "report_shared", "user"],
          ["u6", "app_opened", "push"]
        ]
      },
      modes: [
        {
          id: "any-event",
          label: "Any event",
          sqlSnippet: "SELECT COUNT(DISTINCT user_id) AS dau\nFROM events_today;",
          outputColumns: ["dau", "users"],
          outputRows: [[6, "u1, u2, u3, u4, u5, u6"]],
          status: "error",
          metricReadout: { label: "DAU", value: "6", delta: "Includes pushes and refreshes" }
        },
        {
          id: "user-initiated",
          label: "User-initiated only",
          sqlSnippet: "SELECT COUNT(DISTINCT user_id) AS dau\nFROM events_today\nWHERE initiated_by = 'user';",
          outputColumns: ["dau", "users"],
          outputRows: [[3, "u1, u4, u5"]],
          status: "warn",
          metricReadout: { label: "DAU", value: "3", delta: "u4 only logged in" }
        },
        {
          id: "qualified",
          label: "Qualified (core action)",
          sqlSnippet: "SELECT COUNT(DISTINCT user_id) AS qualified_dau\nFROM events_today\nWHERE event_name IN ('project_created', 'report_shared', 'task_completed');",
          outputColumns: ["qualified_dau", "users"],
          outputRows: [[2, "u1, u5"]],
          status: "ok",
          metricReadout: { label: "Qualified DAU", value: "2", delta: "−67% vs any-event" }
        }
      ]
    }
  },
  {
    slug: "day-0-eligibility-maturity-filter",
    term: "Cohort maturity & right-edge eligibility filter",
    aka: ["cohort maturity filter", "right-edge eligibility", "immature cohort exclusion", "eligible denominator", "day-0 eligibility"],
    domain: "product-behavior-analytics",
    short: "Only users who have had the full N days belong in a Day-N retention or conversion denominator.",
    definition: "A Day-N metric is only defined for users whose signup is at least N days before the as-of date; recent signups have not had the chance to return or convert yet and count as failures if left in the denominator. Including them drags the latest cohorts and blended averages down and makes every product improvement look like a decline at the right edge of the chart. The eligibility filter signup_date ≤ as_of_date − N belongs in every Day-N retention, activation and conversion query.",
    voiceLineage: {
      primaryVoice: "Brian Balfour / Reforge · Retention & Engagement",
      voiceId: "brian-balfour-reforge",
      traditionNote: "Cohort analysis in the growth tradition compares users only once they have had equal time to show the behavior being measured."
    },
    typicalValues: [
      "Eligibility rule: signup_date ≤ as_of_date − N days (plus any data-latency buffer)",
      "Add a one- to three-day buffer when late-arriving mobile events are common",
      "Blended Day-30 figures without the filter understate retention whenever signups are growing"
    ],
    implementationNotes: [
      "Parameterize the filter by N and the as-of date so every Day-N metric shares it.",
      "Show immature cells as blank in cohort tables rather than as 0%.",
      "Report the eligible denominator next to the rate so readers see how many users qualify.",
      "Apply the same rule to conversion-window funnels: exclude users whose window is still open."
    ],
    antiPatterns: [
      "AVG(returned_by_day_30) over all signups including last week's.",
      "Concluding that the newest cohort retains worse when it simply has not aged.",
      "Comparing a growing month's blended Day-30 rate with a flat month's.",
      "Filling immature cohort cells with 0 so the heatmap looks complete."
    ],
    triggerPhrases: [
      "recent cohorts look worse",
      "day 30 retention keeps dropping",
      "latest cohort retention is low",
      "should new signups be in the denominator",
      "right edge of the retention chart dips",
      "conversion rate dropped for this month's signups"
    ],
    companionTerms: ["cohort-retention", "n-day-vs-unbounded-vs-bracket-retention", "funnel-conversion-window"],
    relatedTerms: ["right-censoring-bias", "time-to-convert-survival-funnel", "survivorship-bias", "late-arriving-data"],
    promptRule: "Restrict every Day-N denominator to users whose signup is at least N days before the as-of date.",
    promptAvoid: "counting not-yet-eligible recent signups as non-retained.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "As of 2026-03-31, three March signups have not reached day 30 yet but count as failures in the naive query. Filtering to eligible users moves Day-30 retention from 42.9% to 75.0%.",
      leftTable: {
        name: "signups",
        columns: ["user_id", "signup_date", "returned_by_day_30"],
        rows: [
          ["u1", "2026-01-10", 1],
          ["u2", "2026-01-22", 0],
          ["u3", "2026-02-05", 1],
          ["u4", "2026-02-20", 1],
          ["u5", "2026-03-08", 0],
          ["u6", "2026-03-15", 0],
          ["u7", "2026-03-25", 0]
        ]
      },
      modes: [
        {
          id: "naive",
          label: "All signups",
          sqlSnippet: "SELECT COUNT(*) AS users,\n       AVG(returned_by_day_30) AS d30_retention\nFROM signups;",
          outputColumns: ["users", "d30_retention"],
          outputRows: [[7, "42.9%"]],
          status: "error",
          metricReadout: { label: "Day-30 retention", value: "42.9%", delta: "Includes 3 ineligible users" }
        },
        {
          id: "eligible",
          label: "Eligible (aged ≥ 30 days)",
          sqlSnippet: "SELECT COUNT(*) AS users,\n       AVG(returned_by_day_30) AS d30_retention\nFROM signups\nWHERE signup_date <= DATE '2026-03-31' - 30;",
          outputColumns: ["users", "d30_retention"],
          outputRows: [[4, "75.0%"]],
          status: "ok",
          metricReadout: { label: "Day-30 retention", value: "75.0%", delta: "+32.1 pp" }
        }
      ]
    }
  },
  {
    slug: "event-idempotency-uuid-dedup",
    term: "Event deduplication",
    aka: ["event uuid dedup", "client event id", "sdk retry duplicates", "insert_id dedup", "duplicate events from retries"],
    domain: "product-behavior-analytics",
    short: "Give each client event a UUID at creation and dedup on it; SDK retries otherwise double-count.",
    definition: "Mobile and web SDKs resend batches when an upload times out, even if the server already stored them, so the same checkout or signup can land two or three times. Generating a UUID per event on the device at creation, and deduplicating on that id downstream, removes retries without collapsing genuine repeats. Deduplicating on business fields such as user, event name and minute instead silently deletes real repeat purchases while still missing retries that straddle the boundary.",
    voiceLineage: {
      primaryVoice: "Brian Balfour / Reforge · Instrumentation & Identity",
      voiceId: "brian-balfour-reforge",
      traditionNote: "Behavioral instrumentation practice treats each tracked event as a uniquely identified fact so that counts survive the at-least-once delivery of client SDKs."
    },
    typicalValues: [
      "Event id: UUIDv4 (or v7 for time ordering) generated client-side when the event is created, not at send time",
      "Dedup window: keep the first received copy per event_id; most retries arrive within minutes, offline batches within days",
      "Track duplicate rate (raw rows ÷ distinct event_id) per platform and SDK version"
    ],
    implementationNotes: [
      "Generate event_id when the event is created and persist it with the queued event so retries reuse it.",
      "Deduplicate with QUALIFY ROW_NUMBER() OVER (PARTITION BY event_id ORDER BY received_at) = 1 in staging.",
      "Make the dedup lookback at least as long as the SDK's offline retention period.",
      "Alert when the duplicate rate for a platform or SDK version jumps."
    ],
    antiPatterns: [
      "SELECT DISTINCT user_id, event_name, which erases a user's second genuine purchase.",
      "Generating the event id at upload time, so every retry gets a fresh id.",
      "Deduplicating within one daily partition only, missing retries that cross midnight.",
      "Counting revenue from raw clickstream rows instead of deduplicated events or the billing system."
    ],
    triggerPhrases: [
      "duplicate events in clickstream",
      "checkout events counted twice",
      "signups higher than in the database",
      "sdk retries duplicate events",
      "how to dedupe analytics events",
      "event counts inflated on mobile"
    ],
    companionTerms: ["mobile-background-batch-events", "qualify-deduplication", "idempotency"],
    relatedTerms: ["webhook-deduplication-window", "client-vs-server-side-tracking", "exactly-once-semantics", "client-clock-skew-event-timestamp"],
    promptRule: "Deduplicate client events on a device-generated event UUID, keeping the first received copy, before counting anything.",
    promptAvoid: "deduplicating on user, event name or timestamp fields.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "Two retried uploads and one genuine repeat purchase. Raw rows say 4 checkouts; deduping on user and event says 2; deduping on the client event_id gives the true 3.",
      leftTable: {
        name: "raw_events",
        columns: ["event_id", "user_id", "event_name", "client_ts", "received_at"],
        rows: [
          ["e-91a", "u1", "checkout_completed", "10:02:11", "10:02:12"],
          ["e-91a", "u1", "checkout_completed", "10:02:11", "10:02:41"],
          ["e-77c", "u2", "signup", "10:05:00", "10:05:01"],
          ["e-77c", "u2", "signup", "10:05:00", "10:07:30"],
          ["e-12f", "u3", "checkout_completed", "10:09:40", "10:09:41"],
          ["e-55d", "u1", "checkout_completed", "10:15:02", "10:15:03"]
        ]
      },
      modes: [
        {
          id: "raw",
          label: "Raw rows",
          sqlSnippet: "SELECT COUNT(*) AS checkouts\nFROM raw_events\nWHERE event_name = 'checkout_completed';",
          outputColumns: ["checkouts"],
          outputRows: [[4]],
          status: "error",
          metricReadout: { label: "Checkouts", value: "4", delta: "+1 from a retry" }
        },
        {
          id: "business-key",
          label: "DISTINCT user + event",
          sqlSnippet: "SELECT COUNT(*) AS checkouts\nFROM (SELECT DISTINCT user_id, event_name FROM raw_events) d\nWHERE event_name = 'checkout_completed';",
          outputColumns: ["checkouts"],
          outputRows: [[2]],
          status: "error",
          metricReadout: { label: "Checkouts", value: "2", delta: "Drops u1's real second purchase" }
        },
        {
          id: "event-id",
          label: "Dedup on event_id",
          sqlSnippet: "SELECT COUNT(*) AS checkouts\nFROM raw_events\nWHERE event_name = 'checkout_completed'\nQUALIFY ROW_NUMBER() OVER (PARTITION BY event_id ORDER BY received_at) = 1;",
          outputColumns: ["checkouts"],
          outputRows: [[3]],
          status: "ok",
          metricReadout: { label: "Checkouts", value: "3", delta: "Correct" }
        }
      ]
    }
  },
  {
    slug: "retroactive-identity-stitching-drift",
    term: "Retroactive identity merge & historical metric shift",
    aka: ["identity merge restatement", "unique visitors changed overnight", "historical metric shift", "retroactive merge drift", "restated uniques"],
    domain: "product-behavior-analytics",
    short: "Merging anonymous ids into users rewrites history, so past unique counts can drop after the fact.",
    definition: "When an anonymous visitor later logs in or signs up, identity resolution maps that device id, and often other devices, to one user id and applies the mapping to past events. A unique-visitor count falls only when two or more merged ids were counted separately in that period; a new-user count can also fall when a merge gives a person an earlier first-seen date. Completed funnels can rise when a merge reconnects steps. Version and explain these shifts so readers can reconcile them with earlier reports and investigate unexplained changes.",
    voiceLineage: {
      primaryVoice: "Brian Balfour / Reforge · Instrumentation & Identity",
      voiceId: "brian-balfour-reforge",
      traditionNote: "Behavioral analytics practice models identity as an evolving graph, so person-level history is restated whenever new evidence links ids together."
    },
    typicalValues: [
      "Recent-day unique counts can fall for days or weeks as visitors authenticate",
      "Publish person-level metrics with an as-of timestamp, or freeze them after a settling window",
      "Track the restatement size (published vs current) per day as a data-quality metric"
    ],
    implementationNotes: [
      "Keep the identity map (anonymous_id to user_id, merged_at) as its own versioned table and join at model time.",
      "Snapshot published KPIs with their as-of date so later restatements are visible, not silent.",
      "Define a settling window (for example 14 days) before person-level numbers are treated as final.",
      "Label dashboards that recompute history so readers know the past can move."
    ],
    antiPatterns: [
      "Assuming yesterday's lower unique-visitor count is a pipeline failure without checking merges.",
      "Comparing a figure exported last month with today's recomputation of the same period.",
      "Writing resolved user ids into raw event rows, destroying the ability to re-resolve.",
      "Reporting new users from the anonymous grain, then from the merged grain, in one trend line."
    ],
    triggerPhrases: [
      "unique visitors changed for past days",
      "yesterday's numbers went down",
      "historical data changed in amplitude",
      "user counts restated",
      "why did last week's users decrease",
      "identity merge changed metrics"
    ],
    companionTerms: ["identity-stitching-anon-auth", "shared-device-identity-collision", "audit-reproducibility-snapshot"],
    relatedTerms: ["late-arriving-data", "dbt-snapshot-check-vs-timestamp", "time-travel-snapshots", "bi-temporal-modeling", "ad-blocker-itp-client-signal-loss"],
    promptRule: "Treat person-level history as restatable after identity merges: version the identity map and publish metrics with an as-of date.",
    promptAvoid: "assuming a drop in past unique counts is data loss before checking the merge.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "Four anonymous visitors on Mar 1. On Mar 2, a1 and a3 log in as the same person and a2 signs up. Recomputing Mar 1 now gives 3 unique people instead of the 4 published yesterday.",
      leftTable: {
        name: "events_mar_01",
        columns: ["anonymous_id", "user_id_at_capture", "event_date"],
        rows: [
          ["a1", "NULL", "2026-03-01"],
          ["a2", "NULL", "2026-03-01"],
          ["a3", "NULL", "2026-03-01"],
          ["a4", "NULL", "2026-03-01"]
        ]
      },
      rightTable: {
        name: "identity_map",
        columns: ["anonymous_id", "user_id", "merged_at"],
        rows: [
          ["a1", "u100", "2026-03-02"],
          ["a3", "u100", "2026-03-02"],
          ["a2", "u200", "2026-03-02"]
        ]
      },
      modes: [
        {
          id: "published",
          label: "Published Mar 1 (before merge)",
          sqlSnippet: "SELECT COUNT(DISTINCT COALESCE(user_id_at_capture, anonymous_id)) AS unique_visitors\nFROM events_mar_01;",
          outputColumns: ["unique_visitors"],
          outputRows: [[4]],
          status: "ok",
          metricReadout: { label: "Mar 1 unique visitors", value: "4" }
        },
        {
          id: "recomputed",
          label: "Recomputed Mar 2 (after merge)",
          sqlSnippet: "SELECT COUNT(DISTINCT COALESCE(m.user_id, e.user_id_at_capture, e.anonymous_id)) AS unique_visitors\nFROM events_mar_01 e\nLEFT JOIN identity_map m USING (anonymous_id);",
          outputColumns: ["unique_visitors"],
          outputRows: [[3]],
          status: "warn",
          metricReadout: { label: "Mar 1 unique visitors", value: "3", delta: "−25% restated" }
        },
        {
          id: "audit",
          label: "Restatement log",
          sqlSnippet: "SELECT metric_date, published_value, current_value,\n       current_value - published_value AS restatement\nFROM kpi_snapshots\nWHERE metric = 'unique_visitors';",
          outputColumns: ["metric_date", "published_value", "current_value", "restatement"],
          outputRows: [["2026-03-01", 4, 3, -1]],
          status: "ok",
          metricReadout: { label: "Restatement", value: "−1 visitor", delta: "Explained by merge" },
          highlightRows: [0]
        }
      ]
    }
  },
  {
    slug: "shared-device-identity-collision",
    term: "Shared-device identity collapse trap",
    aka: ["shared device collapse", "kiosk device merge", "super-profile", "household device identity", "device-based merge explosion"],
    domain: "product-behavior-analytics",
    short: "Device-based merging collapses everyone on a kiosk, family or QA device into one super-profile.",
    definition: "Identity resolution that merges every user id seen on one device into a single person works for personal phones but fails on shared devices such as household tablets, retail kiosks, call-center desktops and QA test phones. One device can then glue dozens of unrelated accounts into a super-profile whose events, purchases and attributes corrupt LTV, segmentation and personalization. Guard merges with a cap on distinct authenticated users per device, never merge two different authenticated ids, and flag shared devices so their events attach to the logged-in user only.",
    voiceLineage: {
      primaryVoice: "Brian Balfour / Reforge · Instrumentation & Identity",
      voiceId: "brian-balfour-reforge",
      traditionNote: "Behavioral instrumentation practice treats identity merges as irreversible operations that need explicit rules, because a single bad merge contaminates every downstream user metric."
    },
    typicalValues: [
      "Never merge two different authenticated user ids; only anonymous ids merge into a known user",
      "Flag a device as shared once it has seen more than a small number (for example 3) of distinct logins",
      "Audit the largest profiles weekly; real people rarely have dozens of devices or hundreds of sessions a day"
    ],
    implementationNotes: [
      "Count distinct authenticated user ids per device_id and mark devices above the cap as shared.",
      "On shared devices, attribute events to the user id at capture time and skip device-based merging.",
      "Maintain a denylist of internal QA, demo and kiosk device ids.",
      "Make merges reversible (keep the identity graph, not just the merged result) so a bad merge can be undone."
    ],
    antiPatterns: [
      "Merging on device_id alone, so one store kiosk becomes a customer with 50 orders a day.",
      "Letting QA phones accumulate test accounts into one profile that skews funnel metrics.",
      "Using the biggest profile's LTV as evidence of a whale segment.",
      "Overwriting raw events with merged ids so the collapse cannot be unwound."
    ],
    triggerPhrases: [
      "one user has hundreds of orders",
      "profile with many emails merged",
      "kiosk users merged together",
      "identity resolution created a giant profile",
      "shared family tablet tracking",
      "qa devices polluting analytics"
    ],
    companionTerms: ["identity-stitching-anon-auth", "retroactive-identity-stitching-drift", "bot-traffic-telemetry-filtering"],
    relatedTerms: ["customer-heterogeneity-whale", "data-quality-dimensions", "fanout-join"],
    promptRule: "Cap distinct authenticated users per device, never merge two known user ids, and attribute shared-device events to the logged-in user only.",
    promptAvoid: "merging every user seen on one device into one profile.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "Follow logins from a device into the profile store. A personal phone merges cleanly; a store kiosk without a merge guard fuses 50 shoppers into one super-profile and corrupts every downstream metric.",
      nodes: [
        { id: "device", label: "Device id seen", layer: "Capture" },
        { id: "logins", label: "Authenticated logins on device", layer: "Capture" },
        { id: "guard", label: "Merge guard (distinct users per device ≤ 3)", layer: "Identity" },
        { id: "graph", label: "Identity graph merge", layer: "Identity" },
        { id: "profiles", label: "Person profiles", layer: "Warehouse" },
        { id: "metrics", label: "LTV, segments, personalization", layer: "Consumers" }
      ],
      edges: [
        { from: "device", to: "logins" },
        { from: "logins", to: "guard" },
        { from: "guard", to: "graph" },
        { from: "graph", to: "profiles" },
        { from: "profiles", to: "metrics" }
      ],
      scenarios: [
        {
          id: "personal",
          label: "Personal phone, one user",
          nodeStates: { device: "healthy", logins: "healthy", guard: "healthy", graph: "healthy", profiles: "healthy", metrics: "healthy" },
          summaryMetric: { label: "People merged into the profile", value: "1" },
          explanation: "Anonymous pre-login events on the phone merge into the one user who logs in; history and attribution stay correct."
        },
        {
          id: "kiosk-unguarded",
          label: "Store kiosk, no merge guard",
          nodeStates: { device: "healthy", logins: "healthy", guard: "skipped", graph: "failed", profiles: "failed", metrics: "degraded" },
          summaryMetric: { label: "People merged into the profile", value: "50" },
          explanation: "Every shopper who logs in at the kiosk is merged through the shared device id, creating one profile with 50 people's orders that inflates LTV and pollutes segments."
        },
        {
          id: "kiosk-guarded",
          label: "Store kiosk, guard trips at 4th user",
          nodeStates: { device: "healthy", logins: "healthy", guard: "degraded", graph: "healthy", profiles: "healthy", metrics: "healthy" },
          summaryMetric: { label: "People merged into the profile", value: "1 each (device flagged shared)" },
          explanation: "After the fourth distinct login the device is flagged shared; events attach to the user logged in at capture time and no device-based merge happens."
        },
        {
          id: "qa-phone",
          label: "QA test phone with 30 test accounts",
          nodeStates: { device: "degraded", logins: "healthy", guard: "skipped", graph: "failed", profiles: "degraded", metrics: "degraded" },
          summaryMetric: { label: "Test accounts in one profile", value: "30" },
          explanation: "Internal QA devices not on the denylist fuse test accounts and inflate funnel completions; denylist internal device ids at capture."
        }
      ]
    }
  },
  {
    slug: "client-clock-skew-event-timestamp",
    term: "Client clock skew vs. server receipt timestamp",
    aka: ["client clock skew", "device clock wrong", "future-dated events", "negative session duration", "sent_at offset correction"],
    domain: "product-behavior-analytics",
    short: "Device clocks lie; correct client timestamps by the server receipt offset before using them.",
    definition: "Client timestamps come from the device clock, which users and devices can set hours or days wrong, so raw client_ts produces future-dated events and negative durations when mixed with server-side events. Server receipt time is trustworthy but loses ordering inside batched uploads and can lag event time by days. The standard correction estimates the clock offset per batch as received_at minus client_sent_at and applies it to every client timestamp in that batch.",
    voiceLineage: {
      primaryVoice: "Brian Balfour / Reforge · Instrumentation & Identity",
      voiceId: "brian-balfour-reforge",
      traditionNote: "Behavioral instrumentation practice records both device and server time on every event, since neither alone can place user actions correctly on a timeline."
    },
    typicalValues: [
      "Capture three times per event: client_ts (created), client_sent_at (batch upload), received_at (server)",
      "Corrected event time = client_ts + (received_at − client_sent_at)",
      "Flag events whose corrected time is still in the future or before install as invalid"
    ],
    implementationNotes: [
      "Have the SDK stamp client_sent_at on each batch at upload time, using the same device clock as client_ts.",
      "Compute the offset per batch and apply it to every client event in the batch during staging.",
      "Order mixed client and server events by corrected time, not by raw client_ts or received_at.",
      "Monitor the share of events with large offsets by platform and app version."
    ],
    antiPatterns: [
      "Computing session duration as MAX(client_ts) − MIN(client_ts) across client and server events.",
      "Partitioning daily metrics by raw client date, so skewed devices land in next week.",
      "Using received_at alone, so a three-day offline batch looks like one burst of activity.",
      "Filtering out negative durations instead of fixing the timestamps that cause them."
    ],
    triggerPhrases: [
      "negative session duration",
      "events with future timestamps",
      "time to purchase is negative",
      "mobile event timestamps are wrong",
      "events out of order",
      "device time vs server time"
    ],
    companionTerms: ["mobile-background-batch-events", "event-time-vs-processing-time", "event-idempotency-uuid-dedup"],
    relatedTerms: ["sessionization", "late-arriving-data", "watermarking", "utm-midnight-session-split-trap"],
    promptRule: "Correct client timestamps by the per-batch offset received_at − client_sent_at before ordering events or computing durations.",
    promptAvoid: "raw device timestamps mixed with server timestamps.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "u7's phone clock is 26 hours fast. Raw client time puts the purchase 25h 57m before the first view; receipt time scrambles the order; offset-corrected time gives a real 2m 9s path to purchase.",
      leftTable: {
        name: "u7_events",
        columns: ["event", "source", "client_ts", "client_sent_at", "received_at"],
        rows: [
          ["product_viewed", "client", "2026-03-11 15:00:00", "2026-03-11 15:04:30", "2026-03-10 13:04:31"],
          ["added_to_cart", "client", "2026-03-11 15:01:30", "2026-03-11 15:04:30", "2026-03-10 13:04:31"],
          ["purchase_confirmed", "server", "NULL", "NULL", "2026-03-10 13:02:10"]
        ]
      },
      modes: [
        {
          id: "raw-client",
          label: "Raw client time",
          sqlSnippet: "SELECT event, COALESCE(client_ts, received_at) AS event_time\nFROM u7_events ORDER BY event_time;",
          outputColumns: ["event", "event_time"],
          outputRows: [["purchase_confirmed", "2026-03-10 13:02:10"], ["product_viewed", "2026-03-11 15:00:00"], ["added_to_cart", "2026-03-11 15:01:30"]],
          status: "error",
          metricReadout: { label: "View to purchase", value: "−25h 57m 50s", delta: "Views dated tomorrow" },
          highlightRows: [1, 2]
        },
        {
          id: "receipt",
          label: "Server receipt time",
          sqlSnippet: "SELECT event, received_at AS event_time\nFROM u7_events ORDER BY event_time;",
          outputColumns: ["event", "event_time"],
          outputRows: [["purchase_confirmed", "2026-03-10 13:02:10"], ["product_viewed", "2026-03-10 13:04:31"], ["added_to_cart", "2026-03-10 13:04:31"]],
          status: "warn",
          metricReadout: { label: "View to purchase", value: "−2m 21s", delta: "Batch arrival scrambles order" }
        },
        {
          id: "corrected",
          label: "Offset-corrected",
          sqlSnippet: "SELECT event,\n       COALESCE(client_ts + (received_at - client_sent_at), received_at) AS event_time\nFROM u7_events ORDER BY event_time;",
          outputColumns: ["event", "event_time"],
          outputRows: [["product_viewed", "2026-03-10 13:00:01"], ["added_to_cart", "2026-03-10 13:01:31"], ["purchase_confirmed", "2026-03-10 13:02:10"]],
          status: "ok",
          metricReadout: { label: "View to purchase", value: "2m 9s", delta: "Correct ordering" }
        }
      ]
    }
  },
  {
    slug: "utm-midnight-session-split-trap",
    term: "Midnight & campaign-UTM session splitting",
    aka: ["midnight session split", "utm session restart", "campaign change new session", "session splitting", "inflated session count"],
    domain: "product-behavior-analytics",
    short: "Restarting sessions at midnight or on new UTMs inflates sessions and breaks in-session funnels.",
    definition: "Legacy analytics tools such as Universal Analytics end a session at midnight and start a new one whenever the campaign source changes, whereas GA4 preserves `ga_session_id` across both midnight and mid-visit UTM changes and splits only on inactivity timeout. Under legacy split rules, a late-evening shopper who crosses midnight, or a visitor who clicks a second ad or returns from a payment redirect with new parameters, becomes two sessions: session counts rise, session-scoped conversion falls and the purchase is credited to the wrong source. Know your tool's split rules, sessionize in the warehouse on inactivity only where possible, and keep payment and auth redirects from restarting sessions.",
    voiceLineage: {
      primaryVoice: "Brian Balfour / Reforge · Instrumentation & Identity",
      voiceId: "brian-balfour-reforge",
      traditionNote: "Behavioral instrumentation practice treats session boundaries as a modeling decision that should follow user intent, not calendar or campaign bookkeeping."
    },
    typicalValues: [
      "Boundary rules to audit by tool: legacy Universal Analytics splits at 30-min inactivity, midnight, and new UTMs; GA4 splits on inactivity only (no midnight or UTM split)",
      "Warehouse sessionization on inactivity alone avoids the midnight and campaign splits",
      "Watch for sessions with zero landing pageview, a common symptom of a forced split"
    ],
    implementationNotes: [
      "Document which split rules each tool applies and in which time zone.",
      "Rebuild sessions in the warehouse from events with an inactivity gap only, and carry the first touch of the session forward.",
      "Exclude payment and SSO domains from referral so returns from them do not count as new campaigns.",
      "Compare tool sessions with warehouse sessions per day and alert when the ratio moves."
    ],
    antiPatterns: [
      "Reading a session-conversion drop as a checkout problem when a redirect started new sessions.",
      "Comparing session counts between tools with different split rules.",
      "Using the tool's per-session source for a purchase that began in an earlier session.",
      "Tagging internal links with UTM parameters, which restarts the session mid-visit."
    ],
    triggerPhrases: [
      "session count jumped",
      "sessions split at midnight",
      "checkout conversion by session dropped",
      "utm on internal links",
      "new session after payment redirect",
      "tool sessions higher than warehouse sessions"
    ],
    companionTerms: ["sessionization", "payment-gateway-self-referral", "unique-user-vs-session-funnel-grain"],
    relatedTerms: ["funnel-conversion-window", "multi-touch-attribution-mta", "tumbling-hopping-session-windows", "client-clock-skew-event-timestamp", "utm-parameters-campaign-tagging"],
    promptRule: "Sessionize on inactivity only and keep midnight, campaign changes and payment redirects from splitting sessions.",
    promptAvoid: "session funnels built on tool sessions that split at midnight or on new UTMs.",
    demoConfig: {
      archetype: "funnel-flow-sankey",
      caption: "The same 10,000 visits. Forced splits at midnight and on campaign change inflate sessions to 12,400 and strand purchases in follow-on sessions, so session conversion falls from 8.2% to 4.9%.",
      modes: [
        {
          id: "forced-splits",
          label: "Split at midnight + new UTM",
          steps: [
            { label: "Sessions with product view", count: 12400, pctOfStart: 100 },
            { label: "Added to cart", count: 3100, pctOfStart: 25 },
            { label: "Started checkout", count: 1400, pctOfStart: 11.3 },
            { label: "Purchased in same session", count: 610, pctOfStart: 4.92, dropoffNote: "Purchases after a redirect land in a new session" }
          ],
          headlineMetric: { label: "Session conversion", value: "4.92%" }
        },
        {
          id: "inactivity-only",
          label: "30-min inactivity only",
          steps: [
            { label: "Sessions with product view", count: 10000, pctOfStart: 100 },
            { label: "Added to cart", count: 3000, pctOfStart: 30 },
            { label: "Started checkout", count: 1350, pctOfStart: 13.5 },
            { label: "Purchased in same session", count: 820, pctOfStart: 8.2 }
          ],
          headlineMetric: { label: "Session conversion", value: "8.2%" }
        }
      ]
    }
  },
  {
    slug: "payment-gateway-self-referral",
    term: "Referral exclusion",
    aka: ["referral exclusion list", "self-referral", "checkout.stripe.com referral", "sso redirect referral", "payment gateway referral"],
    domain: "product-behavior-analytics",
    short: "Exclude payment and SSO referrals so they don't take credit for the sale.",
    definition: "When a buyer leaves for a hosted payment page or an SSO provider and is redirected back, the return hit can carry that domain as its referrer. In Universal Analytics, a change of source started a new session. In GA4, a gateway referral can take purchase credit without starting a new session or changing the session's source. Exclude unwanted payment and auth referrals, and use cross-domain measurement to preserve user and session IDs across your own domains.",
    voiceLineage: {
      primaryVoice: "Brian Balfour / Reforge · Instrumentation & Identity",
      voiceId: "brian-balfour-reforge",
      traditionNote: "Acquisition analytics in the growth tradition depends on preserving the true entry source through every hop of the user journey, including third-party redirects."
    },
    typicalValues: [
      "Exclusion list: payment gateways, 3-D Secure and bank challenge pages, SSO and identity providers",
      "Healthy state: payment and auth domains carry zero conversions in the referral report",
      "Re-audit after adding any new payment method or login provider"
    ],
    implementationNotes: [
      "Add gateway, 3-D Secure and SSO hostnames to the tool's referral exclusion or unwanted-referral list.",
      "Use return URLs without new UTM parameters so the original campaign persists.",
      "Attribute purchases from server-side order data joined to the session that started checkout, not the post-redirect hit.",
      "Monitor referral conversions by hostname and alert on any payment or auth domain."
    ],
    antiPatterns: [
      "Reporting a payment provider as a top referral channel by revenue.",
      "Cutting paid search budget because its attributed purchases collapsed after a checkout redesign added a redirect.",
      "Excluding the gateway in one tool but not in the warehouse attribution model.",
      "Appending UTM parameters to the return URL from the gateway."
    ],
    triggerPhrases: [
      "stripe showing as a referral source",
      "paypal referral traffic",
      "conversions attributed to checkout domain",
      "paid search conversions dropped after new checkout",
      "sso login shows as referral",
      "referral exclusion list"
    ],
    companionTerms: ["utm-midnight-session-split-trap", "multi-touch-attribution-mta", "client-vs-server-side-tracking"],
    relatedTerms: ["sessionization", "cart-abandonment-checkout-funnel", "omnichannel-bopis-attribution", "plg-sales-assist-attribution", "utm-parameters-campaign-tagging"],
    promptRule: "Exclude payment, 3-D Secure and SSO referrals, confirm those domains get no new purchase credit, and verify user and session IDs persist across your own domains.",
    promptAvoid: "purchases credited to a payment gateway or login provider as referral.",
    demoConfig: {
      archetype: "funnel-flow-sankey",
      caption: "900 purchases start from paid search. In this example, without an exclusion list, the payment provider gets referral credit for 760 of them, so paid search shows 0.7% conversion instead of 4.5%.",
      modes: [
        {
          id: "no-exclusion",
          label: "No referral exclusion",
          steps: [
            { label: "Paid-search visits", count: 20000, pctOfStart: 100 },
            { label: "Started checkout", count: 1800, pctOfStart: 9 },
            { label: "Completed purchase", count: 900, pctOfStart: 4.5 },
            { label: "Purchase credited to paid search", count: 140, pctOfStart: 0.7, dropoffNote: "760 re-credited to referral / checkout.stripe.com" }
          ],
          headlineMetric: { label: "Paid-search conversion (credited)", value: "0.7%" }
        },
        {
          id: "exclusion",
          label: "Gateway + SSO excluded",
          steps: [
            { label: "Paid-search visits", count: 20000, pctOfStart: 100 },
            { label: "Started checkout", count: 1800, pctOfStart: 9 },
            { label: "Completed purchase", count: 900, pctOfStart: 4.5 },
            { label: "Purchase credited to paid search", count: 900, pctOfStart: 4.5 }
          ],
          headlineMetric: { label: "Paid-search conversion (credited)", value: "4.5%" }
        }
      ]
    }
  },
  {
    slug: "ad-blocker-itp-client-signal-loss",
    term: "Client-side signal loss",
    aka: ["itp cookie cap", "safari 7-day cookie", "ad blocker data loss", "returning users counted as new"],
    domain: "product-behavior-analytics",
    short: "Safari ITP and ad blockers can make returning visitors look new in client-only analytics.",
    definition: "Safari's Intelligent Tracking Prevention caps cookies written by JavaScript at seven days (24 hours after some tracker-decorated links), so a visitor identified only by that cookie can get a fresh anonymous id and be counted as new when it expires. Ad and tracker blockers go further and drop client-side analytics requests entirely for a share of visitors, often skewed toward technical audiences. Client-only analytics therefore inflates new users, deflates returning-visitor retention and undercounts conversions, unevenly by browser and audience.",
    voiceLineage: {
      primaryVoice: "Brian Balfour / Reforge · Instrumentation & Identity",
      voiceId: "brian-balfour-reforge",
      traditionNote: "Behavioral instrumentation practice assumes browser-side signals are lossy by design and anchors identity and key events on first-party server data."
    },
    typicalValues: [
      "Safari ITP caps document.cookie and CNAME-cloaked subdomain server cookies at 7 days; a first-party server can set persistent cookies directly with `Set-Cookie` and `Max-Age` or `Expires`",
      "Returns after a gap longer than 7 days on Safari can look like new users in client-only or CNAME-cloaked tools",
      "Quantify loss by comparing server-side orders or logins with client-tracked ones per browser"
    ],
    implementationNotes: [
      "Set the first-party visitor id directly from your server with `Set-Cookie` and tie it to the user id at login. Safari still caps cookies set from a CNAME-cloaked vendor subdomain at 7 days.",
      "Send revenue, signup and login events server-side so they do not depend on the browser.",
      "Report new vs returning and retention split by browser family to expose the Safari gap.",
      "Reconcile client-tracked conversions against the order database and publish the coverage ratio."
    ],
    antiPatterns: [
      "Celebrating rising new-user share that is really Safari returners losing their cookie.",
      "Computing returning-visitor retention for a monthly-use site from client cookies alone.",
      "Treating client-tracked revenue as complete when blockers drop a share of requests.",
      "Comparing conversion rates across browsers without correcting for tracking coverage."
    ],
    triggerPhrases: [
      "new users spiking on safari",
      "returning visitors look like new users",
      "analytics undercounts conversions",
      "ad blockers missing data",
      "itp cookie expiration",
      "client side tracking data loss"
    ],
    companionTerms: ["client-vs-server-side-tracking", "identity-stitching-anon-auth", "bot-traffic-telemetry-filtering"],
    relatedTerms: ["retroactive-identity-stitching-drift", "survivorship-bias", "view-through-vs-click-through", "data-quality-dimensions"],
    promptRule: "Treat client-only visitor ids as lossy: split new vs returning by browser and anchor identity and conversions on server-side data.",
    promptAvoid: "client-cookie new-user counts treated as true acquisition.",
    demoConfig: {
      archetype: "distribution-drift-lab",
      caption: "Return gaps for Safari visitors. The default model counts every return after day 7 as a new user, here 32% of returning visits. KS reads that misclassified share; slide to 0 for the uncapped truth.",
      metricLabel: "Share of returning visits",
      baselineBins: [30, 22, 16, 12, 10, 6, 4],
      binLabels: ["Same day", "1–3 d", "4–7 d", "8–14 d", "15–30 d", "31–60 d", "60+ d"],
      sliders: [
        { id: "truncateAbove", label: "Return-gap buckets lost to cookie expiry", min: 0, max: 4, step: 1, defaultValue: 4, unit: "buckets" }
      ],
      toggles: [{ id: "showReference", label: "Show uncapped distribution", defaultChecked: true }],
      statLabel: "KS",
      alertThreshold: 0.1
    }
  },
  {
    slug: "schema-less-property-type-drift",
    term: "Event property type & enum casing drift",
    aka: ["property type drift", "enum casing drift", "event property drift", "cross-platform property mismatch", "tracking plan violation"],
    domain: "product-behavior-analytics",
    short: "iOS sends 'Pro', web 'pro', Android plan_tier: 2; one property fragments into three segments.",
    definition: "Schema-less event pipelines accept whatever each client sends, so the same property drifts across platforms and releases in casing, type and name. One platform sends plan: 'Pro', another plan: 'pro', and a third renames it to plan_tier with an integer, and every funnel or segment grouped by plan silently splits into fragments with no error raised. A tracking plan enforced as a contract at ingestion, with types, required fields and accepted values, catches the drift before it reaches dashboards.",
    voiceLineage: {
      primaryVoice: "Chad Sanderson · Instrumentation & Identity",
      voiceId: "chad-sanderson",
      traditionNote: "Data contract practice moves event schema validation to the producer, so clients cannot ship property changes that silently break downstream consumers."
    },
    typicalValues: [
      "Enforce accepted values for every enum property used in grouping (plan, platform, country)",
      "Normalize casing at the SDK or contract layer, not ad hoc in each dashboard",
      "Track the violation rate per event, platform and app version"
    ],
    implementationNotes: [
      "Define each event in a tracking plan with property names, types, required flags and accepted values.",
      "Validate events at ingestion and quarantine or flag violations instead of loading them silently.",
      "Run contract checks in client CI so a renamed property fails the build, not the dashboard.",
      "Add a dbt accepted_values test on enum columns in staging as a second line of defense."
    ],
    antiPatterns: [
      "Fixing casing with LOWER() in one dashboard while every other query still splits.",
      "Letting a mobile release rename plan to plan_tier without a migration or alias.",
      "Grouping a funnel by a property with values Pro, pro and 2 and reading three plans.",
      "Accepting any JSON payload because the warehouse column is VARIANT."
    ],
    triggerPhrases: [
      "same plan shows up twice in the chart",
      "ios and android send different properties",
      "funnel broken after app release",
      "property values have different casing",
      "event property changed type",
      "tracking plan enforcement"
    ],
    companionTerms: ["event-tracking-plan-governance", "data-contract", "event-taxonomy-object-action"],
    relatedTerms: ["schema-registry-enforcement", "breaking-vs-non-breaking-change", "schema-inference-drift-trap", "unique-not-null-tests"],
    promptRule: "Validate event properties against a tracking-plan contract with types and accepted values at ingestion and in client CI.",
    promptAvoid: "ad hoc LOWER() or CASE fixes for cross-platform property drift.",
    demoConfig: {
      archetype: "schema-contract-validator",
      caption: "The contract for subscription_started. Ship each platform's change and see which checks fail: casing and renames fragment every plan-level funnel, while a new optional property is safe.",
      baselineSchema: [
        { field: "user_id", type: "string", required: true },
        { field: "platform", type: "string", required: true, constraint: "accepted: ios | android | web" },
        { field: "plan", type: "string", required: true, constraint: "accepted: free | pro | enterprise (lowercase)" },
        { field: "seats", type: "integer", required: false, constraint: ">= 1" }
      ],
      mutations: [
        {
          id: "ios-casing",
          label: "iOS sends plan: 'Pro'",
          diffSummary: "plan value 'Pro' is outside accepted values (case-sensitive)",
          severity: "breaking",
          failingChecks: ["accepted_values(plan)"],
          downstreamImpact: "Funnels grouped by plan show a separate 'Pro' segment; pro conversion is understated."
        },
        {
          id: "android-rename",
          label: "Android sends plan_tier: 2",
          diffSummary: "required field plan missing; unknown integer field plan_tier added",
          severity: "breaking",
          failingChecks: ["required(plan)", "no_unknown_fields"],
          downstreamImpact: "Android subscriptions drop out of every plan breakdown and appear as null plan."
        },
        {
          id: "web-new-enum",
          label: "Web adds plan: 'team'",
          diffSummary: "new plan value 'team' not yet in accepted values",
          severity: "warning",
          failingChecks: ["accepted_values(plan)"],
          downstreamImpact: "Legitimate new plan; update the contract and dashboards before release."
        },
        {
          id: "optional-field",
          label: "Add optional trial_days (integer)",
          diffSummary: "new optional field trial_days",
          severity: "compatible",
          failingChecks: [],
          downstreamImpact: "No existing consumer affected."
        }
      ]
    }
  },
  {
    slug: "unique-user-vs-session-funnel-grain",
    term: "User-based vs. session-based funnels",
    aka: ["funnel grain", "user-scoped funnel", "session-scoped funnel", "funnel counting unit", "per-user vs per-session conversion"],
    domain: "product-behavior-analytics",
    short: "A user-scoped funnel counts Monday view, Wednesday buy as converted; session-scoped does not.",
    definition: "A user-scoped funnel counts each person once and marks them converted if they complete the steps in order within the conversion window, across any number of sessions. A session-scoped funnel requires all steps inside one session, so a user who views on Monday and buys on Wednesday counts as a drop-off, and the denominator counts every session rather than every person. Both are legitimate, but they answer different questions (did the person convert vs did the visit convert) and their rates can differ several-fold.",
    voiceLineage: {
      primaryVoice: "Brian Balfour / Reforge · Funnels & PLG",
      voiceId: "brian-balfour-reforge",
      traditionNote: "Funnel analysis in the growth tradition fixes the counting unit and window first, since conversion only has meaning relative to who is counted and over what span."
    },
    typicalValues: [
      "Considered purchases and B2B: user-scoped with a multi-day window",
      "Landing-page and checkout UX tests: session-scoped isolates single-visit friction",
      "Label every funnel with its grain and window, for example user · 7-day"
    ],
    implementationNotes: [
      "Decide the question first: person-level conversion or visit-level conversion.",
      "For user scope, take each user's first step-1 event and look for later steps within the window across sessions.",
      "For session scope, require all steps to share a session_id and count sessions in the denominator.",
      "Never compare rates computed at different grains, even inside one tool."
    ],
    antiPatterns: [
      "Reporting a session-scoped 2.9% next to a user-scoped 9.0% benchmark as underperformance.",
      "Using session scope for a product with multi-day consideration and calling cross-session buyers drop-offs.",
      "Counting a user who enters step 1 many times as many funnel entries in a user-scoped funnel.",
      "Switching a dashboard's grain silently when migrating tools."
    ],
    triggerPhrases: [
      "conversion rate different in two tools",
      "user conversion vs session conversion",
      "people buy on a later visit",
      "should the funnel be per session",
      "funnel conversion seems too low",
      "multi-session conversion"
    ],
    companionTerms: ["funnel-conversion-window", "sessionization", "strict-vs-loose-funnel-order"],
    relatedTerms: ["table-grain", "utm-midnight-session-split-trap", "time-to-convert-survival-funnel", "micro-vs-macro-conversions", "conversion-rate"],
    promptRule: "State the funnel grain (user or session) and window, and compare only funnels built at the same grain.",
    promptAvoid: "mixing user-scoped and session-scoped conversion rates.",
    demoConfig: {
      archetype: "funnel-flow-sankey",
      caption: "One week of traffic. Counted per user with a 7-day window, 9.0% of viewers buy; counted per session, only 2.9% of sessions with a product view include a purchase, because most buyers return on a later visit.",
      modes: [
        {
          id: "user",
          label: "User-scoped, 7-day window",
          steps: [
            { label: "Viewed product", count: 8000, pctOfStart: 100 },
            { label: "Added to cart", count: 2000, pctOfStart: 25 },
            { label: "Purchased", count: 720, pctOfStart: 9, dropoffNote: "Includes buyers who returned days later" }
          ],
          headlineMetric: { label: "Users converted", value: "9.0%" }
        },
        {
          id: "session",
          label: "Session-scoped",
          steps: [
            { label: "Viewed product", count: 14000, pctOfStart: 100 },
            { label: "Added to cart", count: 2300, pctOfStart: 16.4 },
            { label: "Purchased", count: 410, pctOfStart: 2.93, dropoffNote: "Cross-session buyers count as drop-offs" }
          ],
          headlineMetric: { label: "Sessions converted", value: "2.93%" }
        }
      ]
    }
  },
  {
    slug: "backwards-funnel-step-exclusion",
    term: "Exclusion-step & branching funnel logic",
    aka: ["exclusion step", "funnel exclusion", "branching funnel", "converted without step", "negative funnel filter"],
    domain: "product-behavior-analytics",
    short: "Exclusion steps measure paths like converted without support or without a coupon, explicitly.",
    definition: "An exclusion step removes users who performed a specified event between two funnel steps, so the funnel describes a path such as purchased without contacting support or converted without applying a coupon. Branching logic does the same for alternatives (step 2 is A or B) instead of forcing one linear path. Because exclusion changes both numerator and denominator, the excluded-path rate is a description of a subpopulation, not the causal effect of the excluded event.",
    voiceLineage: {
      primaryVoice: "Brian Balfour / Reforge · Funnels & PLG",
      voiceId: "brian-balfour-reforge",
      traditionNote: "Funnel analysis in the growth tradition models real multi-path journeys explicitly, so each path's conversion is measured on the population that actually took it."
    },
    typicalValues: [
      "Report the excluded population's size next to its conversion rate",
      "Exclude only events between the bounding steps, within the funnel window",
      "Compare excluded-path and full-funnel rates descriptively; test causally with an experiment"
    ],
    implementationNotes: [
      "Define the exclusion event and the step pair it applies between (for example between checkout start and purchase).",
      "Implement with NOT EXISTS on the excluded event in the window between the two step timestamps for each user.",
      "Model alternatives as OR branches with each branch's share reported.",
      "Show all variants (all users, excluding X, only X) side by side."
    ],
    antiPatterns: [
      "Concluding support contacts hurt conversion because the funnel excluding them converts better.",
      "Filtering out coupon users anywhere in history instead of between the funnel steps.",
      "Hiding how many users the exclusion removed.",
      "Forcing a linear funnel on a product with two equally valid paths, so one path reads as drop-off."
    ],
    triggerPhrases: [
      "conversion without using a coupon",
      "funnel excluding support tickets",
      "users who converted without step x",
      "branching funnel analysis",
      "full price conversion rate",
      "funnel with optional steps"
    ],
    companionTerms: ["strict-vs-loose-funnel-order", "path-analysis-sankey", "unique-user-vs-session-funnel-grain"],
    relatedTerms: ["funnel-conversion-window", "selection-bias-truncation", "not-in-null-empty-set-trap", "cart-abandonment-checkout-funnel"],
    promptRule: "Implement exclusion steps between named step pairs, report the excluded population size, and treat excluded-path rates as descriptive.",
    promptAvoid: "reading an exclusion funnel's rate as the causal effect of the excluded event.",
    demoConfig: {
      archetype: "funnel-flow-sankey",
      caption: "Same checkout, three populations. Excluding the 700 users who contacted support barely moves conversion (42.0% to 44.2%); excluding coupon users drops it to 34.7%, revealing how much full-price conversion depends on discounts.",
      modes: [
        {
          id: "all",
          label: "All checkout starters",
          steps: [
            { label: "Started checkout", count: 5000, pctOfStart: 100 },
            { label: "Entered payment", count: 3200, pctOfStart: 64 },
            { label: "Purchased", count: 2100, pctOfStart: 42 }
          ],
          headlineMetric: { label: "Checkout conversion", value: "42.0%" }
        },
        {
          id: "no-support",
          label: "Excluding support contact",
          steps: [
            { label: "Started checkout", count: 4300, pctOfStart: 100, dropoffNote: "700 contacted support between steps" },
            { label: "Entered payment", count: 2700, pctOfStart: 62.8 },
            { label: "Purchased", count: 1900, pctOfStart: 44.2 }
          ],
          headlineMetric: { label: "Checkout conversion", value: "44.2%" }
        },
        {
          id: "no-coupon",
          label: "Excluding coupon applied",
          steps: [
            { label: "Started checkout", count: 3600, pctOfStart: 100, dropoffNote: "1,400 applied a coupon between steps" },
            { label: "Entered payment", count: 2200, pctOfStart: 61.1 },
            { label: "Purchased", count: 1250, pctOfStart: 34.7 }
          ],
          headlineMetric: { label: "Checkout conversion", value: "34.7%" }
        }
      ]
    }
  },
  {
    slug: "time-to-convert-survival-funnel",
    term: "Time to convert",
    aka: ["time to convert distribution", "conversion lag", "window sizing", "p95 conversion time", "conversion latency curve"],
    domain: "product-behavior-analytics",
    short: "Size the funnel window at the P90–P95 time-to-convert, not an arbitrary 1- or 30-day default.",
    definition: "The time-to-convert distribution shows how long eventual converters take from the first funnel step to the last, and it is usually long-tailed. A window shorter than its 90th–95th percentile throws away real converters and makes conversion look lower, while a much longer window delays every readout and leaves recent cohorts immature for longer. Measuring the distribution on fully matured cohorts, then setting the window near P90–P95, makes the window an evidence-based choice that can be revisited as the product changes.",
    voiceLineage: {
      primaryVoice: "Brian Balfour / Reforge · Funnels & PLG",
      voiceId: "brian-balfour-reforge",
      traditionNote: "Funnel practice in the growth tradition derives the conversion window from observed time-to-convert, so the window fits the product's real decision cycle."
    },
    typicalValues: [
      "Set the window near the P90–P95 of time-to-convert measured on matured cohorts",
      "Measure on cohorts old enough that late converters have arrived (several times the candidate window)",
      "Report the share of converters captured by the chosen window"
    ],
    implementationNotes: [
      "Take users who entered step 1 at least 60–90 days ago and compute time from step 1 to the final step for converters.",
      "Plot the CDF and read P50, P90 and P95.",
      "Set the funnel window at roughly P90–P95 and record the captured share in the metric definition.",
      "Re-measure after pricing, onboarding or sales-process changes that alter the decision cycle."
    ],
    antiPatterns: [
      "Keeping a tool's 1-day default for a product with a multi-week decision cycle.",
      "Measuring time-to-convert on recent cohorts, which truncates the slow tail.",
      "Comparing conversion rates across segments with very different time-to-convert under one short window.",
      "Choosing a 90-day window and reporting conversion for last month's cohort."
    ],
    triggerPhrases: [
      "what conversion window should we use",
      "how long do users take to convert",
      "time to purchase distribution",
      "funnel window 1 day or 30 days",
      "slow converters missing",
      "conversion lag analysis"
    ],
    companionTerms: ["funnel-conversion-window", "day-0-eligibility-maturity-filter", "time-to-value-ttv"],
    relatedTerms: ["kaplan-meier-survival-curve", "right-censoring-bias", "unique-user-vs-session-funnel-grain", "mean-vs-median-skewed"],
    promptRule: "Set the funnel conversion window near the P90–P95 of time-to-convert measured on matured cohorts and state the captured share.",
    promptAvoid: "arbitrary default conversion windows.",
    demoConfig: {
      archetype: "distribution-drift-lab",
      caption: "Time to convert for eventual converters. Each slider step shortens the window by one bucket: a 1-day window (default) drops 52% of converters, while 30 days keeps 95%, the P95. KS reads the share each window throws away.",
      metricLabel: "Share of eventual converters",
      baselineBins: [22, 14, 12, 16, 13, 10, 8, 5],
      binLabels: ["< 1 h", "1–6 h", "6–24 h", "1–3 d", "3–7 d", "7–14 d", "14–30 d", "30–60 d"],
      sliders: [
        { id: "truncateAbove", label: "Buckets cut by a shorter window (5 = 1 day)", min: 0, max: 6, step: 1, defaultValue: 5, unit: "buckets" }
      ],
      toggles: [{ id: "showReference", label: "Show full distribution", defaultChecked: true }],
      statLabel: "KS",
      alertThreshold: 0.1
    }
  },
  {
    slug: "workspace-viral-invite-loop",
    term: "Invite loop",
    aka: ["invite loop funnel", "team expansion funnel", "inviter to invitee conversion", "collaborator activation", "bottom-up expansion"],
    domain: "product-behavior-analytics",
    short: "Track invites sent to activated collaborators per inviter to measure bottom-up team expansion.",
    definition: "The invite-loop funnel follows invitations from an activated user through acceptance, signup and the invitee's first collaborative core action, and on to the invitee sending invites of their own. Its output, activated collaborators per inviter, measures how well a multiplayer product expands inside a team, which is the engine of bottom-up B2B adoption. Counting invites sent or invitee signups instead overstates the loop, because invitees who never collaborate create no value and no further loop turns.",
    voiceLineage: {
      primaryVoice: "Brian Balfour / Reforge · Funnels & PLG",
      voiceId: "brian-balfour-reforge",
      traditionNote: "Growth loop thinking measures how each cohort of users produces the next, so invite flows are judged by activated collaborators rather than invitations sent."
    },
    typicalValues: [
      "Headline: activated invitees per activated inviter over a fixed window (for example 30 days)",
      "Define invitee activation as a collaborative core action in the shared workspace, not signup",
      "Track the second turn: share of activated invitees who invite others"
    ],
    implementationNotes: [
      "Log invite_sent with inviter_id, invite_id and workspace_id, and carry invite_id through acceptance and signup.",
      "Attribute each invitee to the inviter and workspace via invite_id, not by email-domain guessing.",
      "Report the funnel by invite surface (email, share link, in-context mention).",
      "Compare loop output for invites into a populated workspace vs an empty one."
    ],
    antiPatterns: [
      "Celebrating invite volume driven by bulk-invite prompts that invitees ignore.",
      "Counting invitee signups as activated collaborators.",
      "Treating the B2B invite loop like consumer k-factor without workspace context.",
      "Losing invite attribution when the invitee signs up on a different device."
    ],
    triggerPhrases: [
      "how many people do users invite",
      "is our invite loop working",
      "team expansion metrics",
      "bottom-up adoption in accounts",
      "invitees don't activate",
      "multiplayer growth loop"
    ],
    companionTerms: ["viral-coefficient-k-factor", "growth-loops-vs-funnels", "activation-aha-moment"],
    relatedTerms: ["product-qualified-lead-pql", "usage-based-seat-utilization-curve", "account-level-vs-seat-level-retention", "network-effects-sutva"],
    promptRule: "Measure invite loops as activated collaborators per activated inviter, carrying invite ids from send to the invitee's first collaborative action.",
    promptAvoid: "invite volume or invitee signups reported as loop strength.",
    demoConfig: {
      archetype: "funnel-flow-sankey",
      caption: "3,000 invites from 1,000 inviters. Invites into a blank workspace yield 0.48 activated collaborators per inviter; inviting into a shared project nearly doubles it to 0.90 and lifts second-turn invites from 90 to 210.",
      modes: [
        {
          id: "blank",
          label: "Invite into blank workspace",
          steps: [
            { label: "Invites sent", count: 3000, pctOfStart: 100 },
            { label: "Invite accepted", count: 1350, pctOfStart: 45 },
            { label: "Invitee signed up", count: 1050, pctOfStart: 35 },
            { label: "Invitee collaborated (core action)", count: 480, pctOfStart: 16 },
            { label: "Invitee sent own invites", count: 90, pctOfStart: 3 }
          ],
          headlineMetric: { label: "Activated collaborators per inviter", value: "0.48" }
        },
        {
          id: "shared-project",
          label: "Invite into shared project",
          steps: [
            { label: "Invites sent", count: 3000, pctOfStart: 100 },
            { label: "Invite accepted", count: 1650, pctOfStart: 55 },
            { label: "Invitee signed up", count: 1380, pctOfStart: 46 },
            { label: "Invitee collaborated (core action)", count: 900, pctOfStart: 30 },
            { label: "Invitee sent own invites", count: 210, pctOfStart: 7 }
          ],
          headlineMetric: { label: "Activated collaborators per inviter", value: "0.90" }
        }
      ]
    }
  },
  {
    slug: "reverse-trial-vs-freemium-cohort",
    term: "Reverse trial vs. opt-in trial",
    aka: ["reverse trial", "opt-in trial conversion", "trial denominator", "freemium trial framing", "premium-first trial"],
    domain: "product-behavior-analytics",
    short: "Reverse trials enroll every signup; opt-in trials a self-selected few. Compare paid per signup.",
    definition: "In a reverse trial every new signup gets the premium tier for a limited time and is downgraded to free unless they pay, while an opt-in trial is started only by users who choose to. Trial-to-paid rates from the two designs have different denominators: all signups vs a self-selected, higher-intent slice, so opt-in rates look far higher even when they produce fewer paying customers per signup. Compare designs on paid conversion per signup and on retention of the downgraded free base, never on raw trial-to-paid rates.",
    voiceLineage: {
      primaryVoice: "Brian Balfour / Reforge · Funnels & PLG",
      voiceId: "brian-balfour-reforge",
      traditionNote: "Product-led growth practice judges monetization designs on outcomes per signup, since trial denominators change with who is allowed to enter the trial."
    },
    typicalValues: [
      "By a fixed day after signup, paid share = (trial-start rate × trial-to-paid rate) + non-trial buyers per signup",
      "Reverse-trial denominators are all signups; opt-in denominators are trial starters only",
      "Track the post-downgrade free cohort's retention as a second outcome of a reverse trial"
    ],
    implementationNotes: [
      "Define the cohort at signup for both designs and compute paid conversion per signup at fixed horizons.",
      "Report trial-start rate and trial-to-paid rate separately so the denominator is explicit.",
      "Measure retention of downgraded users against never-trialed free users.",
      "Test the designs against each other with randomized assignment at signup."
    ],
    antiPatterns: [
      "Declaring opt-in trials better because their trial-to-paid rate is several times the reverse trial's.",
      "Benchmarking a reverse trial against published opt-in trial conversion rates.",
      "Ignoring that downgraded reverse-trial users may retain differently from regular free users.",
      "Switching designs mid-quarter and comparing blended trial conversion."
    ],
    triggerPhrases: [
      "reverse trial vs free trial",
      "trial conversion rate dropped after reverse trial",
      "should we do an opt-in trial",
      "trial to paid benchmark",
      "freemium vs trial",
      "everyone starts on premium"
    ],
    companionTerms: ["freemium-paywall-conversion", "product-qualified-lead-pql", "activation-aha-moment"],
    relatedTerms: ["selection-bias-truncation", "cohort-retention", "retention-flattening-asymptote", "intention-to-treat-vs-per-protocol"],
    promptRule: "Compare reverse and opt-in trials on paid conversion per signup at fixed horizons, with trial-start and trial-to-paid rates shown separately.",
    promptAvoid: "comparing raw trial-to-paid rates across trial designs.",
    demoConfig: {
      archetype: "curve-slider-sim",
      caption: "Share still paying or on premium by week. The opt-in preset's starters settle far higher than the reverse-trial cohort, which includes every signup. Compare all buyers per signup, including direct buyers, at the same time since signup.",
      xLabel: "Weeks since trial start",
      yLabel: "Still on premium or paying (% of cohort)",
      xRange: [0, 26],
      yRange: [0, 100],
      formulaId: "power-law-retention",
      sliders: [
        { id: "decay", label: "Drop-off speed after trial", min: 0.2, max: 1.6, step: 0.1, defaultValue: 0.9 },
        { id: "floor", label: "Long-run paying share", min: 0, max: 40, step: 1, defaultValue: 22, unit: "%" }
      ],
      presets: [
        { label: "Opt-in trial (trial starters only)", values: { decay: 0.9, floor: 22 } },
        { label: "Reverse trial (all signups)", values: { decay: 1.2, floor: 7 } }
      ],
      readouts: [
        { id: "m3", label: "Week 3", unit: "%" },
        { id: "atEnd", label: "Week 26", unit: "%" }
      ]
    }
  },
  {
    slug: "usage-based-seat-utilization-curve",
    term: "Seat utilization",
    aka: ["active seats ratio", "expansion headroom", "shelfware risk", "license utilization"],
    domain: "product-behavior-analytics",
    short: "Active ÷ purchased seats per account flags expansion near capacity and churn risk when low.",
    definition: "Seat utilization is the share of purchased seats held by qualified active users in a period, computed per account. Accounts near full utilization are expansion candidates because new users have nowhere to go, while accounts with mostly idle seats (shelfware) are renewal risks because the buyer is paying for value nobody receives. Thresholds such as above 85% for expansion and below 35% for risk are useful starting points, but they should be calibrated against the account's own renewal and expansion history.",
    voiceLineage: {
      primaryVoice: "Brian Balfour / Reforge · Funnels & PLG",
      voiceId: "brian-balfour-reforge",
      traditionNote: "Product-led growth practice reads usage inside paying accounts as the leading signal for both expansion and churn, ahead of the commercial calendar."
    },
    typicalValues: [
      "Utilization = qualified active seats in the last 28 days ÷ purchased seats, per account",
      "Starting heuristics: above about 85% = expansion conversation; below about 35% = renewal risk",
      "Calibrate thresholds on your own renewal and expansion outcomes before automating plays"
    ],
    implementationNotes: [
      "Join purchased seats from billing to qualified active seats from product events at account grain.",
      "Use a trailing window that matches natural cadence (L28 for most workplace tools).",
      "Fit renewal and expansion rates against utilization bands on past renewals to set thresholds.",
      "Route low-utilization accounts to adoption plays well before the renewal date."
    ],
    antiPatterns: [
      "Counting provisioned or logged-in seats as active.",
      "Averaging utilization across accounts, which hides the shelfware tail.",
      "Treating the 85% and 35% heuristics as universal benchmarks.",
      "Measuring utilization only in the month before renewal, when it is too late to act."
    ],
    triggerPhrases: [
      "which accounts are ready to expand",
      "unused licenses",
      "seat utilization rate",
      "accounts paying for seats nobody uses",
      "renewal risk signals",
      "shelfware"
    ],
    companionTerms: ["account-level-vs-seat-level-retention", "qualified-active-user-definition", "expansion-contraction-mrr"],
    relatedTerms: ["customer-health-score", "product-qualified-lead-pql", "workspace-viral-invite-loop", "logo-vs-net-dollar-retention"],
    promptRule: "Compute qualified active seats ÷ purchased seats per account and calibrate expansion and risk thresholds on past renewals.",
    promptAvoid: "logged-in or provisioned seats counted as utilization.",
    demoConfig: {
      archetype: "curve-slider-sim",
      caption: "Illustrative renewal curve over seat utilization. With these defaults, renewal likelihood reaches 90% of its ceiling near 62% utilization and falls away fast below 40%. Fit midpoint and steepness on your own renewal history.",
      xLabel: "Seat utilization (active ÷ purchased, %)",
      yLabel: "Renewal likelihood (%)",
      xRange: [0, 100],
      yRange: [0, 100],
      formulaId: "sigmoid-response",
      sliders: [
        { id: "midpoint", label: "Utilization at half renewal likelihood", min: 20, max: 70, step: 5, defaultValue: 40, unit: "%" },
        { id: "steepness", label: "Curve steepness", min: 0.04, max: 0.3, step: 0.02, defaultValue: 0.1 }
      ],
      readouts: [
        { id: "x90", label: "Utilization for 90% of max renewal", unit: "%" },
        { id: "slopeAtMid", label: "Renewal gained per utilization point at midpoint", unit: "pp" }
      ]
    }
  },
  {
    slug: "plg-sales-assist-attribution",
    term: "Self-serve vs. sales-assisted attribution",
    aka: ["sales-assist attribution", "self-serve vs sales-led credit", "hybrid plg attribution", "sales touch rule", "plg revenue over-credit"],
    domain: "product-behavior-analytics",
    short: "Explicit touch rules split hybrid PLG revenue so self-serve and sales do not both claim it.",
    definition: "In hybrid product-led companies, many paying accounts both used the product self-serve and had some contact with sales, so each team's dashboard can claim the same revenue. Without an explicit rule, self-serve reports count every product conversion, sales reports count every account with any logged CRM activity, and the totals exceed actual revenue. A written touch rule, for example a human sales interaction within 30 days before purchase, assigns each conversion to exactly one motion and makes the split auditable.",
    voiceLineage: {
      primaryVoice: "Brian Balfour / Reforge · Funnels & PLG",
      voiceId: "brian-balfour-reforge",
      traditionNote: "Product-led growth practice requires one ledger for revenue credit, so product and sales motions are evaluated on mutually exclusive outcomes."
    },
    typicalValues: [
      "Qualifying touch: a human interaction (meeting, call, custom quote) within a fixed lookback before purchase",
      "Automated sequences and marketing emails do not qualify as sales touches",
      "Credited totals across motions must sum to 100% of actual conversions"
    ],
    implementationNotes: [
      "Write the touch rule down: touch types, lookback window and who owns edge cases.",
      "Join CRM activities to product conversion events at account grain with timestamps.",
      "Assign each conversion one motion label in a single attribution table that both teams use.",
      "Reconcile credited totals to billing every reporting period."
    ],
    antiPatterns: [
      "Letting self-serve and sales dashboards each count shared conversions, so credited revenue exceeds actual.",
      "Counting an automated nurture email as a sales touch.",
      "Crediting sales for accounts whose touch happened after the purchase.",
      "Changing the touch rule mid-year without restating prior periods."
    ],
    triggerPhrases: [
      "sales and product both claim the same revenue",
      "how to attribute plg revenue",
      "self serve vs sales assisted",
      "credited revenue exceeds actual",
      "pql handoff attribution",
      "hybrid sales motion metrics"
    ],
    companionTerms: ["product-qualified-lead-pql", "multi-touch-attribution-mta", "metric-registry"],
    relatedTerms: ["payment-gateway-self-referral", "cac-blended-vs-paid-incremental", "data-stewardship-ownership", "reconciliation-control-total"],
    promptRule: "Assign each hybrid PLG conversion to exactly one motion with a written touch rule, and reconcile credited totals to actual revenue.",
    promptAvoid: "overlapping self-serve and sales credit for the same conversions.",
    demoConfig: {
      archetype: "funnel-flow-sankey",
      caption: "1,200 paid conversions. With no rule, any CRM activity counts, so sales claims 600 while self-serve claims all 1,200: 150% credited. A 30-day human-touch rule assigns 440 to sales and 760 to self-serve, summing to 100%.",
      modes: [
        {
          id: "no-rule",
          label: "No touch rule",
          steps: [
            { label: "Paid conversions", count: 1200, pctOfStart: 100 },
            { label: "Any sales activity logged", count: 600, pctOfStart: 50 },
            { label: "Credited to sales", count: 600, pctOfStart: 50, dropoffNote: "Self-serve still claims all 1,200" }
          ],
          headlineMetric: { label: "Total credited", value: "1,800 (150% of actual)" }
        },
        {
          id: "touch-rule",
          label: "Human touch ≤ 30 days before purchase",
          steps: [
            { label: "Paid conversions", count: 1200, pctOfStart: 100 },
            { label: "Any sales activity logged", count: 600, pctOfStart: 50 },
            { label: "Credited to sales", count: 440, pctOfStart: 36.7, dropoffNote: "160 had only automated emails" }
          ],
          headlineMetric: { label: "Total credited", value: "1,200 (440 assisted + 760 self-serve)" }
        }
      ]
    }
  },
  {
    slug: "feature-adoption-cannibalization",
    term: "Feature cannibalization",
    aka: ["adoption substitution", "incremental feature adoption", "net-new usage", "workflow substitution"],
    domain: "product-behavior-analytics",
    short: "High adoption can be users switching from an old path; measure total workflow completions.",
    definition: "A new feature's adoption rate counts users who touched it, but many of them may simply have moved from an older way of doing the same job. The value question is whether total completions of the underlying workflow, or the outcomes it drives, increased compared with a counterfactual. Measure the workflow across all paths, and use a holdout or staged rollout to separate incremental lift from substitution and from the background trend.",
    voiceLineage: {
      primaryVoice: "Ron Kohavi · Funnels & PLG",
      voiceId: "kohavi-pearl",
      traditionNote: "Experimentation practice judges a launch by its incremental effect on the outcome metric against a controlled counterfactual, not by usage of the new surface."
    },
    typicalValues: [
      "Primary metric: completions of the job across all paths (old and new), not new-feature usage",
      "Report prior use of the old path among new-feature users as a proxy for substitution",
      "Use a holdout of a few percent of users to measure incremental workflow completions"
    ],
    implementationNotes: [
      "Define the job (for example exporting a report) and instrument every path that completes it.",
      "Compare job completions per assigned user between the randomized feature and holdout groups.",
      "Tag each new-feature user with their prior path to measure overlap with the old path.",
      "Compare retention and revenue across all users in the original randomized groups."
    ],
    antiPatterns: [
      "Announcing 30% adoption as product impact when the old tab lost the same users.",
      "Comparing workflow completions before and after launch without a holdout, crediting seasonality to the feature.",
      "Removing the old path and calling the forced migration adoption.",
      "Measuring only the new feature's events and never the old path's."
    ],
    triggerPhrases: [
      "new feature adoption is high",
      "did the feature increase usage",
      "is the new feature cannibalizing the old one",
      "feature launch impact",
      "users switched from old tab to new feature",
      "incremental feature usage"
    ],
    companionTerms: ["feature-adoption-breadth-depth", "holdback-long-term-validation", "feature-flag-exposure-logging"],
    relatedTerms: ["promo-baseline-vs-incremental-lift", "self-selection-feature-usage", "overall-evaluation-criterion", "metric-gaming-goodharts-law"],
    promptRule: "Evaluate a feature by incremental completions of the underlying job across all paths against a holdout, and report prior-path overlap as a proxy for substitution.",
    promptAvoid: "reporting new-feature adoption as incremental impact.",
    demoConfig: {
      archetype: "funnel-flow-sankey",
      caption: "Smart Export reaches 30% adoption in a month. The workflow view shows 2,900 of its 3,000 users already exported via the old tab; weekly exporters rose by only 100 (4,200 to 4,300).",
      modes: [
        {
          id: "adoption",
          label: "Feature adoption view",
          steps: [
            { label: "Weekly active users", count: 10000, pctOfStart: 100 },
            { label: "Used Smart Export", count: 3000, pctOfStart: 30 }
          ],
          headlineMetric: { label: "Feature adoption", value: "30%" }
        },
        {
          id: "workflow",
          label: "Total workflow view",
          steps: [
            { label: "Weekly active users", count: 10000, pctOfStart: 100 },
            { label: "Exported by any path", count: 4300, pctOfStart: 43, dropoffNote: "Was 4,200 before launch" },
            { label: "Exported via Smart Export", count: 3000, pctOfStart: 30, dropoffNote: "2,900 previously used the old tab" },
            { label: "New to exporting", count: 100, pctOfStart: 1 }
          ],
          headlineMetric: { label: "Net change in weekly exporters", value: "+100 (+2.4%)" }
        }
      ]
    }
  },
  {
    slug: "flicker-variant-reassignment-bug",
    term: "Variant jumping",
    aka: ["mid-test reassignment", "cross-device bucketing bug", "contaminated experiment users", "multiple variant exposure"],
    domain: "product-behavior-analytics",
    short: "Users who see both control and treatment across devices or login contaminate the test.",
    definition: "Variant jumping happens when one person is exposed to more than one arm of an experiment, typically because bucketing keys on a device or anonymous id that changes at login, on a second device or after cookie loss. Contamination can dilute the measured effect or bias it when rates differ by arm. Detect them by counting distinct variants per canonical user, report the contamination rate by arm, and fix the bucketing key rather than quietly dropping the affected users.",
    voiceLineage: {
      primaryVoice: "Ron Kohavi · Experiment Telemetry",
      voiceId: "kohavi-pearl",
      traditionNote: "Trustworthy experimentation practice treats each randomization unit as receiving exactly one treatment, and audits telemetry for violations before trusting any result."
    },
    typicalValues: [
      "Contamination rate (users with more than one variant) should be near zero",
      "Compare contamination rates across assigned arms. Unequal rates can bias the estimate.",
      "Bucket on a stable id (logged-in user id) for experiments spanning login or devices"
    ],
    implementationNotes: [
      "Resolve exposures to the canonical user id and count distinct variants per user.",
      "Report contamination rate per arm, platform and entry point as an experiment health check.",
      "Bucket logged-in experiences on user_id and keep anonymous-to-user assignment sticky at login.",
      "For intention-to-treat, analyze everyone as originally randomized, even if never exposed. Fix and restart if contamination is severe."
    ],
    antiPatterns: [
      "Assigning users to their last-seen variant, rewarding whichever arm appears after login.",
      "Dropping contaminated users without checking whether contamination differs by arm.",
      "Bucketing on device id for a test of a logged-in, multi-device workflow.",
      "Mistaking a brief flash of the original UI for a change in assignment."
    ],
    triggerPhrases: [
      "users saw both variants",
      "experiment users in both groups",
      "variant changed after login",
      "cross device experiment assignment",
      "control ui flashes before treatment",
      "experiment contamination"
    ],
    companionTerms: ["feature-flag-exposure-logging", "sample-ratio-mismatch-srm", "identity-stitching-anon-auth"],
    relatedTerms: ["network-effects-sutva", "intention-to-treat-vs-per-protocol", "carryover-effect-re-randomization", "feature-flag"],
    promptRule: "Count distinct variants per canonical user, report contamination by arm, and fix the bucketing key before analyzing.",
    promptAvoid: "silently dropping or last-variant-assigning users who saw multiple arms.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "u1 saw treatment on a phone and control on a laptop; u2 was re-bucketed at login. Last-variant counting hides them; the audit finds 2 of 6 users contaminated, one per first-seen group. Original assignments are unavailable.",
      leftTable: {
        name: "exposures",
        columns: ["user_id", "device_id", "variant", "exposed_at"],
        rows: [
          ["u1", "d1", "treatment", "09:00"],
          ["u1", "d2", "control", "12:10"],
          ["u2", "d3", "control", "08:00"],
          ["u2", "d3", "treatment", "08:05"],
          ["u3", "d4", "treatment", "10:30"],
          ["u4", "d5", "control", "11:15"],
          ["u5", "d6", "treatment", "13:40"],
          ["u6", "d7", "control", "14:05"]
        ]
      },
      modes: [
        {
          id: "last-variant",
          label: "Last variant per user",
          sqlSnippet: "SELECT variant, COUNT(*) AS users\nFROM (\n  SELECT variant FROM exposures\n  QUALIFY ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY exposed_at DESC) = 1\n) AS last_seen\nGROUP BY variant;",
          outputColumns: ["variant", "users"],
          outputRows: [["control", 3], ["treatment", 3]],
          status: "error",
          metricReadout: { label: "Contamination visible", value: "None", delta: "u1 and u2 hidden" }
        },
        {
          id: "audit",
          label: "Contamination audit",
          sqlSnippet: "SELECT user_id, COUNT(DISTINCT variant) AS variants_seen\nFROM exposures\nGROUP BY user_id\nHAVING COUNT(DISTINCT variant) > 1;",
          outputColumns: ["user_id", "variants_seen"],
          outputRows: [["u1", 2], ["u2", 2]],
          status: "warn",
          metricReadout: { label: "Contaminated users", value: "2 of 6", delta: "33.3%" }
        },
        {
          id: "by-arm",
          label: "Contamination by first exposure",
          sqlSnippet: "WITH per_user AS (\n  SELECT user_id,\n         MIN_BY(variant, exposed_at) AS first_arm,\n         COUNT(DISTINCT variant) > 1 AS contaminated\n  FROM exposures GROUP BY user_id\n)\nSELECT first_arm, COUNT(*) AS users, COUNT_IF(contaminated) AS contaminated\nFROM per_user GROUP BY first_arm;",
          outputColumns: ["first_arm", "users", "contaminated"],
          outputRows: [["control", 3, 1], ["treatment", 3, 1]],
          status: "warn",
          metricReadout: { label: "Contamination by first exposure", value: "33% vs 33%", delta: "Equal by first exposure. Fix bucketing." }
        }
      ]
    }
  },
  {
    slug: "autocapture-vs-explicit-tracking",
    term: "Autocapture vs. explicit event tracking",
    aka: [
      "automatic event tracking",
      "codeless event tracking",
      "retroactive event analytics",
      "manual event instrumentation"
    ],
    domain: "product-behavior-analytics",
    short: "Autocapture clicks and page views for exploration; hand-instrument the events that feed metrics and decisions.",
    definition: "Autocapture is an SDK setting that records page views, clicks and form submits without code for each one, so you can ask new questions about past behavior. Explicit tracking is a named event that a developer fires at a chosen moment with chosen properties. Metrics built on autocapture break when a button's text or selector changes, and they count clicks rather than completed actions. Autocapture what you may want to explore later, and hand-instrument anything that feeds a KPI, an experiment or a billing decision.",
    voiceLineage: {
      primaryVoice: "Brian Balfour / Reforge · Instrumentation",
      voiceId: "brian-balfour-reforge",
      traditionNote: "Growth practice starts instrumentation from the decisions a team needs to make, then treats broad behavioral capture as raw material for new questions."
    },
    typicalValues: [
      "Explicit: events behind activation, conversion, revenue, retention and experiment metrics.",
      "Autocapture: page views, clicks and form submits used to explore paths and find friction.",
      "Rule of thumb: once an autocaptured interaction feeds a recurring dashboard, promote it to an explicit event.",
      "PostHog: adding the `ph-no-capture` class to an element keeps it out of autocapture."
    ],
    implementationNotes: [
      "List the metrics that drive decisions, and write one named event for each action they count.",
      "Fire each explicit event when the action it names happens, such as account creation for a signup or a decline for a failed payment, not when the button is clicked.",
      "Before turning on autocapture for exploration, exclude screens and elements that show personal, health or payment data, and check that captured URLs and properties carry no secrets or personal data.",
      "Add stable data attributes to important elements so autocapture queries do not depend on button text or CSS classes.",
      "Review saved autocapture queries on a schedule, and replace the ones people rely on with explicit events."
    ],
    antiPatterns: [
      "Defining a KPI by button text or CSS selector, so a copy change or redesign makes the metric drop with no change in behavior.",
      "Counting clicks on a submit button as completed signups, which includes failed validation and repeat clicks.",
      "Turning on autocapture everywhere without exclusions, so personal data shown on screen can reach the analytics vendor.",
      "Hand-instrumenting every click, which leaves a long list of events that nobody uses or maintains.",
      "Expecting autocapture to supply business properties such as plan or order value, which are missing unless code sends them."
    ],
    triggerPhrases: [
      "should we use autocapture or track events manually",
      "signup metric dropped after we renamed the button",
      "too many autocaptured events to find anything",
      "we forgot to track this event, can we get past data",
      "autocapture is recording sensitive data",
      "which events should I instrument by hand"
    ],
    companionTerms: [
      "event-tracking-plan-governance",
      "event-taxonomy-object-action",
      "client-vs-server-side-tracking"
    ],
    relatedTerms: [
      "data-minimization",
      "path-analysis-sankey",
      "session-replay-quant-qual",
      "micro-vs-macro-conversions"
    ],
    promptRule: "Hand-instrument each action behind a decision metric, and fire its event when that action happens. Use autocapture only for exploration, after excluding sensitive data.",
    promptAvoid: "building KPIs on autocaptured clicks matched by button text or CSS selector.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "On Mar 3 a release renames the button from Sign up to Get started. The click filter loses that day, while the explicit event counts 2 signups on each day.",
      leftTable: {
        name: "autocapture_clicks",
        columns: ["click_id", "click_date", "element_text", "user_id"],
        rows: [
          [1, "2026-03-02", "Sign up", "u1"],
          [2, "2026-03-02", "Sign up", "u2"],
          [3, "2026-03-02", "Sign up", "u2"],
          [4, "2026-03-03", "Get started", "u3"],
          [5, "2026-03-03", "Get started", "u4"],
          [6, "2026-03-03", "Get started", "u5"]
        ]
      },
      rightTable: {
        name: "tracked_events",
        columns: ["event_date", "event_name", "user_id"],
        rows: [
          ["2026-03-02", "signup_completed", "u1"],
          ["2026-03-02", "signup_completed", "u2"],
          ["2026-03-03", "signup_completed", "u3"],
          ["2026-03-03", "signup_completed", "u4"]
        ]
      },
      modes: [
        {
          id: "text-match",
          label: "Autocapture, matched by text",
          sqlSnippet: "SELECT click_date, COUNT(*) AS signups\nFROM autocapture_clicks\nWHERE element_text = 'Sign up'\nGROUP BY click_date\nORDER BY click_date;",
          outputColumns: ["click_date", "signups"],
          outputRows: [
            ["2026-03-02", 3]
          ],
          status: "error",
          metricReadout: {
            label: "Signups on Mar 3",
            value: "No row",
            delta: "2 accounts were created"
          },
          highlightRows: [0]
        },
        {
          id: "patched-match",
          label: "Autocapture, filter patched",
          sqlSnippet: "SELECT click_date, COUNT(*) AS signups\nFROM autocapture_clicks\nWHERE element_text IN ('Sign up', 'Get started')\nGROUP BY click_date\nORDER BY click_date;",
          outputColumns: ["click_date", "signups"],
          outputRows: [
            ["2026-03-02", 3],
            ["2026-03-03", 3]
          ],
          status: "warn",
          metricReadout: {
            label: "Signups on Mar 3",
            value: "3",
            delta: "1 too many: u5 clicked but did not finish"
          }
        },
        {
          id: "explicit-event",
          label: "Explicit signup_completed",
          sqlSnippet: "SELECT event_date, COUNT(*) AS signups\nFROM tracked_events\nWHERE event_name = 'signup_completed'\nGROUP BY event_date\nORDER BY event_date;",
          outputColumns: ["event_date", "signups"],
          outputRows: [
            ["2026-03-02", 2],
            ["2026-03-03", 2]
          ],
          status: "ok",
          metricReadout: {
            label: "Signups on Mar 3",
            value: "2",
            delta: "Matches accounts created"
          }
        }
      ]
    }
  },
  {
    slug: "utm-parameters-campaign-tagging",
    term: "UTM parameters & campaign tagging",
    aka: ["utm tags", "utm codes", "utm naming convention", "campaign url builder", "link tagging"],
    domain: "product-behavior-analytics",
    short: "Pick source, medium and campaign values from one fixed list so the same traffic always lands in the same channel.",
    definition: "UTM parameters are tags added to a link's query string that tell an analytics tool where a visit came from. Source names the sender, medium names the type of channel, and campaign names the specific push. When people type these by hand, one newsletter becomes Email, email and e-newsletter, and its visits split across channels or match no channel rule at all. Keep one list of allowed source and medium values, one pattern for campaign names, and build every external link from them.",
    voiceLineage: {
      primaryVoice: "Brian Balfour / Reforge · Instrumentation & Identity",
      voiceId: "brian-balfour-reforge",
      traditionNote: "Growth teams treat tracking as a designed vocabulary with an owner, because channel comparisons are only as reliable as the names recorded at the moment of the click."
    },
    typicalValues: [
      "utm_source is who sent the visit (newsletter, facebook, google). utm_medium is the channel type (email, paid_social, cpc). utm_campaign is the push (2026_spring_sale).",
      "Format: lowercase, underscores instead of spaces, and one spelling per value. Google Analytics treats utm_source=Google and utm_source=google as different values.",
      "GA4 default channels: medium email maps to Email, google with cpc maps to Paid Search, and facebook with paid_social maps to Paid Social.",
      "Use utm_content to tell two links or creatives in one campaign apart, and utm_term for a paid keyword."
    ],
    implementationNotes: [
      "Write the list of allowed source and medium pairs, with the channel each pair belongs to. Check every pair against your analytics tool's channel rules.",
      "Set one campaign pattern, such as year_season_offer, and give the list one owner who approves additions.",
      "Generate links with a shared form or script that offers the values as dropdowns and rejects anything else.",
      "Click each new link before launch, and confirm that the tags survive redirects and that the visit lands in the expected channel.",
      "Review unassigned traffic and unknown tag values weekly. Fix the link at its origin, and map past values in the warehouse."
    ],
    antiPatterns: [
      "Letting each team type tags by hand, so Email, email and e-newsletter split one channel into several rows.",
      "Putting the platform in utm_medium, such as medium=facebook, so paid and organic visits from it cannot be told apart by medium.",
      "Inventing a new medium for each campaign, so channel rules do not match and visits fall into Unassigned.",
      "Fixing names only in a dashboard, so every other report and export still shows the split values.",
      "Putting an email address or customer name in a tag, which exposes personal data in URLs, server logs and analytics."
    ],
    triggerPhrases: [
      "what should I put in utm_source and utm_medium",
      "utm naming convention",
      "why is my traffic unassigned in ga4",
      "same campaign shows up as several rows",
      "facebook and fb show as different sources",
      "how to tag links in a newsletter",
      "utm source vs medium"
    ],
    companionTerms: [
      "utm-midnight-session-split-trap",
      "event-tracking-plan-governance",
      "multi-touch-attribution-mta"
    ],
    relatedTerms: [
      "payment-gateway-self-referral",
      "event-taxonomy-object-action",
      "schema-less-property-type-drift",
      "controlled-vocabularies-skos-disambiguation",
      "post-purchase-survey-triangulation"
    ],
    promptRule: "Build external campaign links from a shared list of lowercase source and medium values and one campaign name pattern. Reject any link that does not match.",
    promptAvoid: "free-typed UTM values, mixed case, a new medium for an existing channel, or personal data in tags.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "Five links from one spring sale brought 2,000 visits. With hand-typed tags and case-sensitive rules, 1,100 visits match no channel. With shared-list tags, all 2,000 match one.",
      leftTable: {
        name: "visits_hand_typed",
        columns: ["link_id", "utm_source", "utm_medium", "utm_campaign", "visits"],
        rows: [
          [1, "Newsletter", "Email", "Spring Sale", 500],
          [2, "newsletter", "email", "2026_spring_sale", 400],
          [3, "mailchimp", "e-newsletter", "spring-sale", 300],
          [4, "facebook", "paid_social", "2026_spring_sale", 500],
          [5, "fb", "social-ad", "SpringSale", 300]
        ]
      },
      rightTable: {
        name: "visits_shared_list",
        columns: ["link_id", "utm_source", "utm_medium", "utm_campaign", "visits"],
        rows: [
          [1, "newsletter", "email", "2026_spring_sale", 500],
          [2, "newsletter", "email", "2026_spring_sale", 400],
          [3, "newsletter", "email", "2026_spring_sale", 300],
          [4, "facebook", "paid_social", "2026_spring_sale", 500],
          [5, "facebook", "paid_social", "2026_spring_sale", 300]
        ]
      },
      modes: [
        {
          id: "hand-typed",
          label: "Hand-typed tags",
          sqlSnippet: "-- PostgreSQL: string comparison is case-sensitive\nSELECT CASE utm_medium\n         WHEN 'email' THEN 'Email'\n         WHEN 'paid_social' THEN 'Paid Social'\n         ELSE 'Unassigned'\n       END AS channel,\n       SUM(visits) AS visits\nFROM visits_hand_typed\nGROUP BY 1\nORDER BY 2 DESC;",
          outputColumns: ["channel", "visits"],
          outputRows: [
            ["Unassigned", 1100],
            ["Paid Social", 500],
            ["Email", 400]
          ],
          status: "error",
          metricReadout: {
            label: "Unassigned visits",
            value: "55%",
            delta: "1,100 of 2,000"
          },
          highlightRows: [0]
        },
        {
          id: "lowercase-only",
          label: "Lowercase in the report",
          sqlSnippet: "SELECT CASE LOWER(utm_medium)\n         WHEN 'email' THEN 'Email'\n         WHEN 'paid_social' THEN 'Paid Social'\n         ELSE 'Unassigned'\n       END AS channel,\n       SUM(visits) AS visits\nFROM visits_hand_typed\nGROUP BY 1\nORDER BY 2 DESC;",
          outputColumns: ["channel", "visits"],
          outputRows: [
            ["Email", 900],
            ["Unassigned", 600],
            ["Paid Social", 500]
          ],
          status: "warn",
          metricReadout: {
            label: "Unassigned visits",
            value: "30%",
            delta: "600 of 2,000, invented mediums remain"
          },
          highlightRows: [1]
        },
        {
          id: "shared-list",
          label: "Tags from the shared list",
          sqlSnippet: "SELECT CASE utm_medium\n         WHEN 'email' THEN 'Email'\n         WHEN 'paid_social' THEN 'Paid Social'\n         ELSE 'Unassigned'\n       END AS channel,\n       SUM(visits) AS visits\nFROM visits_shared_list\nGROUP BY 1\nORDER BY 2 DESC;",
          outputColumns: ["channel", "visits"],
          outputRows: [
            ["Email", 1200],
            ["Paid Social", 800]
          ],
          status: "ok",
          metricReadout: {
            label: "Unassigned visits",
            value: "0%",
            delta: "0 of 2,000"
          }
        }
      ]
    }
  },
  {
    slug: "bounce-rate",
    term: "Bounce rate",
    aka: ["website bounce rate", "session bounce rate", "GA4 bounce rate", "single-page visit rate"],
    domain: "product-behavior-analytics",
    short: "Bounce rate is the percentage of visits with little engagement, such as opening one page and quickly leaving.",
    definition: "Bounce rate measures the share of visits that an analytics tool classifies as unengaged. A visitor can read an answer on one page and leave satisfied, yet still count as a bounce. Different tools use different rules for time, page views and actions. Check the rule and the page's intended outcome before treating a high rate as a problem.",
    voiceLineage: {
      primaryVoice: "Brian Balfour / Reforge · Bounce rate",
      voiceId: "brian-balfour-reforge",
      traditionNote: "Behavioral analytics interprets a visit in the context of what the visitor came to accomplish and which actions the product can observe."
    },
    typicalValues: [
      "In Google Analytics 4, bounce rate equals 100% minus engagement rate.",
      "Under GA4's standard engagement rule, a session qualifies if it lasts longer than 10 seconds, has a key event or has at least 2 page or screen views.",
      "By default, Plausible counts a single-page visit without a custom event as a bounce regardless of its duration.",
      "Compare pages with similar purposes and the same measurement rules."
    ],
    implementationNotes: [
      "Record the analytics product, its engagement settings and the reporting period.",
      "Define the outcome each landing page is meant to support.",
      "Check that meaningful actions such as completed forms are recorded correctly.",
      "Calculate the percentage of sessions classified as bounces using the chosen tool's rules.",
      "Review bounce rate alongside the intended outcome for each landing page and traffic source."
    ],
    antiPatterns: [
      "Counting every single-page session as a GA4 bounce overstates bounces when visitors meet another engagement criterion.",
      "Comparing rates across tools without checking their definitions can make a measurement change look like a behavior change.",
      "Treating every high bounce rate as failure can prompt unnecessary changes to pages that answer questions quickly.",
      "Marking routine page activity as a key event can lower reported GA4 bounce rate without improving the visitor's experience.",
      "Dividing bounced sessions by unique users mixes counting units and produces the wrong rate."
    ],
    triggerPhrases: [
      "what counts as a bounce",
      "why is my bounce rate so high",
      "GA4 bounce rate vs engagement rate",
      "does reading one page count as a bounce",
      "bounce rate different between analytics tools",
      "is a high bounce rate always bad"
    ],
    companionTerms: ["sessionization", "event-tracking-plan-governance", "conversion-rate"],
    relatedTerms: [
      "micro-vs-macro-conversions",
      "unique-user-vs-session-funnel-grain",
      "path-analysis-sankey",
      "metric-gaming-goodharts-law",
      "client-vs-server-side-tracking"
    ],
    promptRule: "Name the analytics tool and its engagement rules. Calculate bounce rate over sessions and compare it with the intended outcome for each landing page.",
    promptAvoid: "treating all single-page visits as GA4 bounces, comparing incompatible definitions, or assuming every bounce is a failed visit",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "Four visits have no custom or key events. Applying Plausible's default rule to a GA4 report gives 75% instead of 25%. The longer single-page visits account for the difference.",
      rowLabels: [
        "A · 1 page · 5 s",
        "B · 1 page · 45 s",
        "C · 2 pages · 8 s",
        "D · 1 page · 25 s"
      ],
      colLabels: ["Counts as a bounce"],
      colorScale: "status",
      modes: [
        {
          id: "wrong-rule",
          label: "Apply Plausible's rule to GA4",
          cells: [
            [
              {
                value: 1,
                display: "Yes",
                detail: "A single page with no custom event counts as a bounce in Plausible.",
                state: "active"
              }
            ],
            [
              {
                value: 1,
                display: "Yes",
                detail: "Plausible counts this as a bounce, but the duration qualifies it as engaged under the standard GA4 rule.",
                state: "warn"
              }
            ],
            [
              {
                value: 0,
                display: "No",
                detail: "The visitor viewed more than one page.",
                state: "active"
              }
            ],
            [
              {
                value: 1,
                display: "Yes",
                detail: "The single-page rule misses the engagement that GA4 recognizes from the visit duration.",
                state: "warn"
              }
            ]
          ],
          summaryReadout: {
            label: "Reported bounce rate",
            value: "3 of 4 visits (75%)"
          }
        },
        {
          id: "ga4-rule",
          label: "Apply GA4's standard rule",
          cells: [
            [
              {
                value: 1,
                display: "Yes",
                detail: "The visit lasted 5 seconds, had one page view and had no key event.",
                state: "active"
              }
            ],
            [
              {
                value: 0,
                display: "No",
                detail: "The 45-second visit exceeds the 10-second engagement threshold.",
                state: "active"
              }
            ],
            [
              {
                value: 0,
                display: "No",
                detail: "Two page views qualify the visit as engaged despite its short duration.",
                state: "active"
              }
            ],
            [
              {
                value: 0,
                display: "No",
                detail: "The 25-second visit exceeds the 10-second engagement threshold.",
                state: "active"
              }
            ]
          ],
          summaryReadout: {
            label: "GA4 bounce rate",
            value: "1 of 4 visits (25%)"
          }
        }
      ]
    }
  },
  {
    slug: "funnel-analysis",
    term: "Funnel analysis",
    aka: ["conversion funnel", "funnel analytics", "drop-off analysis", "user conversion funnel"],
    domain: "product-behavior-analytics",
    short: "Funnel analysis tracks how many people complete each step toward a goal and where they stop.",
    definition: "Funnel analysis follows a starting group of users through a sequence of actions, such as viewing a product, adding it to a cart and buying it. Counting each action separately can include buyers who never entered the funnel. Follow the same users through the required steps and measure how many leave between each pair of steps. Investigate both the number lost and the share lost to decide where to look first.",
    voiceLineage: {
      primaryVoice: "Brian Balfour / Reforge · Funnel analysis",
      voiceId: "brian-balfour-reforge",
      traditionNote: "Growth analysis breaks a customer journey into measurable transitions so teams can locate the obstacles to reaching a goal."
    },
    typicalValues: [
      "Overall conversion rate = users who finish the sequence divided by users who enter it.",
      "Step conversion rate = users who reach the next step divided by users who reach the current step.",
      "Step drop-off rate = users lost between steps divided by users who reach the current step.",
      "Report a rate as undefined when its denominator is zero."
    ],
    implementationNotes: [
      "Name the goal and define who enters the funnel, such as new visitors who view a product during the study period.",
      "Choose a counting unit, specify the required events in order and set a time limit for completion.",
      "Count each eligible user once per step. Require that user to have completed all earlier steps in order within the time limit.",
      "Report the count at each step, the share of starters remaining and the loss from the preceding step.",
      "Check event tracking and inspect journeys around the largest losses before proposing a fix."
    ],
    antiPatterns: [
      "Counting each event independently includes people who skipped earlier steps and inflates apparent conversion.",
      "Counting clicks in one step and people in another lets repeated clicks distort the comparison.",
      "Dividing every loss by the starting population understates the share lost at later steps.",
      "Treating a large drop as proof of a design flaw can send the team after a tracking error."
    ],
    triggerPhrases: [
      "where do users drop off",
      "build a signup conversion funnel",
      "how many people finish checkout",
      "calculate drop off between steps",
      "why are there more purchases than checkouts",
      "find the biggest leak in onboarding"
    ],
    companionTerms: ["funnel-conversion-window", "strict-vs-loose-funnel-order", "unique-user-vs-session-funnel-grain"],
    relatedTerms: [
      "conversion-rate",
      "path-analysis-sankey",
      "session-replay-quant-qual",
      "event-taxonomy-object-action",
      "day-0-eligibility-maturity-filter"
    ],
    promptRule: "Define the starting population, counting unit, ordered events and time limit. Count only entrants who complete each required step, then report overall conversion and losses relative to the preceding step.",
    promptAvoid: "independent event totals, mixed counting units and step losses divided by all starters",
    demoConfig: {
      archetype: "funnel-flow-sankey",
      caption: "Of 30 buyers in this example, 15 followed the required path and 15 entered through a direct purchase link. Compare independent event counts with the ordered funnel.",
      modes: [
        {
          id: "independent",
          label: "Count each event separately",
          steps: [
            {
              label: "Viewed product",
              count: 100,
              pctOfStart: 100
            },
            {
              label: "Added to cart",
              count: 60,
              pctOfStart: 60,
              dropoffNote: "40 of the 100 viewers did not add to cart."
            },
            {
              label: "Purchased",
              count: 30,
              pctOfStart: 30,
              dropoffNote: "The apparent loss of 30 includes a counting error. Half the buyers skipped the funnel."
            }
          ],
          headlineMetric: {
            label: "Apparent overall conversion",
            value: "30%"
          }
        },
        {
          id: "ordered",
          label: "Follow the original viewers",
          steps: [
            {
              label: "Viewed product",
              count: 100,
              pctOfStart: 100
            },
            {
              label: "Added to cart",
              count: 60,
              pctOfStart: 60,
              dropoffNote: "40 of 100 viewers dropped off, or 40%."
            },
            {
              label: "Purchased",
              count: 15,
              pctOfStart: 15,
              dropoffNote: "45 of 60 cart users dropped off, or 75%."
            }
          ],
          headlineMetric: {
            label: "Overall funnel conversion",
            value: "15%"
          }
        }
      ]
    }
  }
];
