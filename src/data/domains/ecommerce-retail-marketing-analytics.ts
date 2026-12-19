import type { LexiconTerm } from '../types';

/** E-Commerce, Retail & Marketing Analytics (32 of 32). */
export const ECOMMERCE_RETAIL_MARKETING_ANALYTICS_TERMS: LexiconTerm[] = [
  {
    slug: "adstock-diminishing-returns",
    term: "Adstock & Diminishing Returns (MMM)",
    aka: [
      "MMM",
      "marketing mix modeling",
      "adstock",
      "carryover",
      "Hill saturation",
      "saturation curve",
      "marginal ROAS"
    ],
    domain: "ecommerce-retail-marketing-analytics",
    short: "Ad effects carry over into later weeks and each extra dollar buys less lift.",
    definition: "In Marketing Mix Modeling (MMM), Adstock captures how ad impact carries over into future weeks after spend stops, while Diminishing Returns (Hill saturation) models how each extra dollar in a channel yields less incremental lift. Together they define marginal ROAS, which is what budget allocation should compare across channels.",
    voiceLineage: {
      primaryVoice: "Les Binet / Byron Sharp · Marketing Mix Modeling",
      voiceId: "sharp-binet",
      traditionNote: "From the marketing effectiveness tradition, which models advertising as carrying over in time and saturating with spend."
    },
    typicalValues: [
      "Geometric adstock `A_t = X_t + λ · A_{t-1}`",
      "λ: search 0.0–0.2, social 0.2–0.5, TV/brand 0.5–0.8",
      "Hill saturation `A^α / (A^α + K^α)`"
    ],
    implementationNotes: [
      "Transform spend with adstock, then saturation, before regression.",
      "Optimize budget on marginal ROAS, not average ROAS.",
      "Validate channel effects against lift tests where possible."
    ],
    antiPatterns: [
      "Fitting a linear `sales ~ spend` regression assuming constant return per dollar and zero carryover.",
      "Recommending dumping 100% of budget into one already-saturated channel.",
      "Comparing channels on average ROAS instead of the return on the next dollar."
    ],
    triggerPhrases: [
      "marketing mix",
      "mmm",
      "marketing spend",
      "ad spend",
      "budget",
      "roas",
      "roi",
      "channel",
      "channels",
      "attribution",
      "tv",
      "paid social",
      "paid search",
      "media mix",
      "incrementality"
    ],
    companionTerms: [
      "prediction-interval",
      "walk-forward-validation"
    ],
    relatedTerms: [
      "prediction-interval",
      "calibration-curve",
      "simpsons-paradox",
      "walk-forward-validation"
    ],
    promptRule: "Model media with geometric adstock + Hill saturation and allocate on marginal ROAS.",
    promptAvoid: "linear sales ~ spend models with no carryover or saturation.",
    demoConfig: {
      archetype: "curve-slider-sim",
      caption: "Higher carryover stretches spend impact across weeks while lower Hill half-saturation causes marginal ROAS to flatten earlier.",
      xLabel: "Weekly Spend ($k)",
      yLabel: "Incremental Revenue ($k)",
      xRange: [
        0,
        200
      ],
      yRange: [
        0,
        400
      ],
      formulaId: "adstock-hill",
      sliders: [
        {
          id: "decay",
          label: "Adstock Decay (theta)",
          min: 0,
          max: 0.9,
          step: 0.05,
          defaultValue: 0.5
        },
        {
          id: "halfSat",
          label: "Half-Saturation ($k)",
          min: 20,
          max: 160,
          step: 10,
          defaultValue: 80,
          unit: "k"
        },
        {
          id: "slope",
          label: "Hill Slope (beta)",
          min: 0.5,
          max: 3,
          step: 0.1,
          defaultValue: 1.6
        }
      ],
      readouts: [
        {
          id: "mroas",
          label: "Marginal ROAS at $100k",
          unit: "x"
        },
        {
          id: "carryoverWeeks",
          label: "90% Carryover Horizon",
          unit: "wks"
        }
      ]
    }
  },
  {
    slug: "marketing-mix-modeling-mmm",
    term: "Marketing Mix Modeling (MMM)",
    aka: ["media mix model", "econometric marketing model", "top-down marketing measurement", "Bayesian MMM"],
    domain: "ecommerce-retail-marketing-analytics",
    short: "A regression of sales on transformed media, price, promos and seasonality that yields each channel's contribution and curve.",
    definition: "Marketing mix modeling regresses aggregate sales (weekly, by region where possible) on transformed media spend plus price, promotions, distribution, seasonality and macro controls, so each channel gets a contribution and a response curve without user-level tracking. Media enters through an adstock transform for carryover and a saturation transform for diminishing returns, which is why the curve, not a single coefficient, is the deliverable. Modern Bayesian implementations put priors on decay and saturation and calibrate them against lift tests, because two to three years of weekly data rarely pin down a dozen correlated channels on their own.",
    voiceLineage: {
      primaryVoice: "Les Binet · Marketing Effectiveness",
      voiceId: "sharp-binet",
      traditionNote: "Comes from the econometric marketing-effectiveness tradition that judges advertising by its modeled contribution to sales over time, including carryover and diminishing returns, rather than by tracked clicks."
    },
    typicalValues: [
      "History: 2–3 years of weekly data (104–156 rows per geo); with fewer than about 10 rows per parameter, lean on informative priors or pool geos.",
      "Geometric adstock decay λ (weekly): search 0–0.2, social 0.2–0.5, TV and CTV 0.5–0.8.",
      "Fit checks: out-of-time error on the last 8–13 weeks, plus channel contribution shares that stay stable across adjacent refits.",
      "Calibrate at least the largest channels against a geo-lift or holdout test before using the curves to move budget."
    ],
    implementationNotes: [
      "Build a geo × week modeling table: sales, spend or impressions per channel, price index, promo flags, distribution, holidays and a trend term.",
      "Transform each channel with adstock, then Hill saturation (Meridian, Robyn or PyMC-Marketing), with priors on λ and half-saturation set by channel type.",
      "Feed lift-test results in as priors or calibration constraints so tested channels' posterior contribution matches the experiment.",
      "Validate with a time-based holdout and refit stability; reject models whose channel ROIs swing wildly between adjacent refits.",
      "Report response curves and marginal ROAS with credible intervals, not only point contribution shares."
    ],
    antiPatterns: [
      "Regressing sales on raw spend with OLS and reading the coefficients as ROI, ignoring carryover, saturation and multicollinearity.",
      "Leaving out price, promotions, distribution or seasonality so media soaks up their effect.",
      "Treating the decomposition as truth without lift-test calibration when two channels always flight together.",
      "Fitting 15 channels on 52 weeks and presenting point estimates with no uncertainty."
    ],
    triggerPhrases: [
      "which channels actually drive sales",
      "how much is TV worth",
      "measure marketing without cookies",
      "what is each channel contributing",
      "build a media mix model",
      "privacy-safe marketing measurement"
    ],
    companionTerms: ["adstock-diminishing-returns", "synthetic-control", "prediction-interval"],
    relatedTerms: ["difference-in-differences", "exogenous-regressors-arimax", "walk-forward-validation", "confounding-backdoor-criterion", "bayesian-vs-frequentist-ab"],
    promptRule: "Model weekly sales with adstocked, saturated media plus price, promo and seasonality controls, and calibrate channel effects against lift tests.",
    promptAvoid: "OLS on raw spend read as channel ROI.",
    demoConfig: {
      archetype: "curve-slider-sim",
      caption: "Presets swap channel shapes at $100k of weekly spend: CTV's slow decay (λ 0.7) gives a 6.5-week carryover and 3.06x ROAS, paid search 1 week and 2.65x. Drag λ to see carryover change the inferred return.",
      xLabel: "Weekly media spend ($k)",
      yLabel: "Incremental revenue ($k)",
      xRange: [0, 200],
      yRange: [0, 400],
      formulaId: "adstock-hill",
      sliders: [
        { id: "decay", label: "Adstock decay λ (weekly)", min: 0, max: 0.9, step: 0.05, defaultValue: 0.5 },
        { id: "slope", label: "Hill shape (slope)", min: 0.5, max: 3, step: 0.1, defaultValue: 1.6 },
        { id: "halfSat", label: "Half-saturation spend", min: 20, max: 160, step: 10, defaultValue: 80, unit: "k" }
      ],
      presets: [
        { label: "Paid search", values: { decay: 0.1, slope: 1, halfSat: 40 } },
        { label: "Paid social", values: { decay: 0.35, slope: 1.4, halfSat: 70 } },
        { label: "CTV", values: { decay: 0.7, slope: 2, halfSat: 140 } }
      ],
      readouts: [
        { id: "responseAtEval", label: "Modeled revenue at $100k", unit: "k" },
        { id: "roas", label: "ROAS at $100k", unit: "x" },
        { id: "saturationPct", label: "Share of response ceiling", unit: "%" },
        { id: "carryoverWeeks", label: "90% carryover horizon", unit: "wks" }
      ]
    }
  },
  {
    slug: "incrementality-geo-lift",
    term: "Incrementality & Geo-Lift Testing",
    aka: ["matched-market test", "geo holdout", "regional lift test", "incrementality test", "GeoLift"],
    domain: "ecommerce-retail-marketing-analytics",
    short: "Measuring the sales a channel causes by changing spend in randomized regions and comparing them with matched control regions.",
    definition: "Incrementality is the outcome that would not have happened without the marketing, measured against a counterfactual rather than inferred from attributed conversions. Geo-lift tests build that counterfactual by assigning whole markets (DMAs, postcodes, store trade areas) to treatment or control, changing spend only in treatment, and comparing sales after adjusting for each market's pre-period trajectory. With only tens of markets, power comes mostly from how well pre-period sales predict test-period sales, so matched markets, regression on pre-period sales or synthetic control matter as much as test length.",
    voiceLineage: {
      primaryVoice: "Ron Kohavi / Les Binet · Marketing Measurement",
      voiceId: "kohavi-pearl",
      traditionNote: "Joins online controlled experimentation with marketing-effectiveness practice, replacing user randomization, which platforms and privacy rules increasingly block, with randomized geographic units judged against their own pre-period history."
    },
    typicalValues: [
      "Markets: 20–50+ geos split by stratified randomization or matched pairs; test 4–8 weeks plus a cooldown window for carryover.",
      "Pre-period: 8–12+ weeks (a full year when seasonality matters); a pre-period fit R² above 0.8–0.9 is a common readiness bar.",
      "Pre-period regression scales variance by 1 − ρ²: ρ = 0.85 keeps 28% of it, so the same lift needs about 3.6× fewer market-weeks.",
      "Report incremental ROAS and incremental CPA with confidence intervals, not a bare point lift."
    ],
    implementationNotes: [
      "Pull 52+ weeks of geo × week sales and assign test geos by stratified randomization or matched pairs on pre-period level, trend and seasonality.",
      "Run a power simulation (GeoLift, time-based regression or placebo tests on history) to choose geo count, test length and minimum detectable lift before spend changes.",
      "Change spend only in treatment geos, freeze other levers, and log market-level shocks such as store openings, weather and competitor launches.",
      "Estimate lift with time-based regression or synthetic control on pre-period sales and keep a cooldown window so carryover is counted.",
      "Convert lift to incremental ROAS (incremental revenue ÷ incremental spend) and feed it into MMM calibration."
    ],
    antiPatterns: [
      "Comparing treated and control geos on post-period levels without adjusting for pre-period differences.",
      "Running a 2-week test on 6 hand-picked markets and calling a 3% lift significant.",
      "Calling platform-attributed conversions incremental without any holdout.",
      "Ignoring spillover: national TV, cross-border shipping or commuters crossing DMA lines contaminate control geos.",
      "Ending the read the day spend stops and missing delayed conversions."
    ],
    triggerPhrases: [
      "is this channel incremental",
      "would these sales have happened anyway",
      "turn off ads in some markets",
      "prove the ads work",
      "run a regional holdout",
      "measure lift without user tracking"
    ],
    companionTerms: ["synthetic-control", "difference-in-differences", "statistical-power-mde"],
    relatedTerms: ["cuped-variance-reduction", "network-effects-sutva", "switchback-experiment", "adstock-diminishing-returns", "sample-ratio-mismatch-srm"],
    promptRule: "Estimate incrementality with randomized or matched geo holdouts adjusted for pre-period sales, sized by a power analysis before launch.",
    promptAvoid: "attributed conversions presented as incremental lift.",
    demoConfig: {
      archetype: "ab-stat-calculator",
      caption: "Read the sample as market-weeks per arm. With pre-period correlation ρ = 0.85 between test and control markets, adjustment removes 72% of the variance: 222 instead of 800. Lower ρ to mimic poorly matched markets.",
      calculatorId: "cuped-variance",
      sliders: [
        { id: "rho", label: "Pre-period correlation, test vs control sales (ρ)", min: 0, max: 0.95, step: 0.05, defaultValue: 0.85 },
        { id: "mde", label: "Target detectable lift", min: 1, max: 10, step: 0.5, defaultValue: 3, unit: "%" },
        { id: "baselineN", label: "Market-weeks per arm, unadjusted", min: 50, max: 2000, step: 50, defaultValue: 800 }
      ],
      toggles: [{ id: "enableCuped", label: "Adjust for pre-period sales (regression or synthetic control)", defaultChecked: true }],
      verdictLabels: { pass: "Pre-period adjustment cuts the required sample by 20% or more", fail: "No meaningful variance reduction: add markets or weeks" }
    }
  },
  {
    slug: "multi-touch-attribution-mta",
    term: "Multi-Touch Attribution (Last-Click, Linear, Data-Driven)",
    aka: ["MTA", "last-click attribution", "linear attribution", "data-driven attribution", "position-based attribution"],
    domain: "ecommerce-retail-marketing-analytics",
    short: "Rules or models that split credit for a conversion across the tracked ads a user touched; credit is not causal lift.",
    definition: "Multi-touch attribution assigns fractional credit for each conversion to the tracked touchpoints in a user's path: last-click gives it all to the final touch, linear splits it evenly, position-based weights first and last, and data-driven models (Shapley values, Markov removal effects) learn weights from converting and non-converting paths. Every variant only redistributes conversions that were observed, so a channel that reaches people who would have bought anyway still collects credit. Tracking loss from consent choices, mobile OS limits and cross-device journeys further tilts credit toward easily tracked, lower-funnel clicks.",
    voiceLineage: {
      primaryVoice: "Les Binet · Marketing Measurement",
      voiceId: "sharp-binet",
      traditionNote: "Grew out of ad-server logging, and the marketing-effectiveness tradition treats it as a bookkeeping allocation of observed conversions, useful inside a channel but not a measure of what advertising caused."
    },
    typicalValues: [
      "Last-click concentrates credit in branded search, email and retargeting; upper-funnel video and social look weak under it.",
      "Position-based convention: 40% first touch, 40% last touch, 20% spread across the middle.",
      "Common click lookbacks are 7, 28 or 30 days, and credited totals move materially with the window.",
      "Conversions summed across platform reports often exceed actual orders; reconcile against the order table first."
    ],
    implementationNotes: [
      "Build a touchpoint fact (stitched identity key, timestamp, channel, campaign, click or view) and a conversion fact at order grain.",
      "Attach touches to each conversion inside the lookback window with an as-of join, and keep non-converting paths if you fit a data-driven model.",
      "Compute last-click, linear and data-driven credit side by side so stakeholders see how much depends on the rule.",
      "Calibrate channel credit against holdout or geo-lift results and publish the ratio of credited to incremental conversions."
    ],
    antiPatterns: [
      "Reading last-click credit as each channel's causal contribution and cutting upper-funnel spend.",
      "Fitting a data-driven model on converting paths only, which cannot learn removal effects.",
      "Summing platform-reported conversions across channels and reporting more conversions than orders.",
      "Ignoring untracked touches (TV, podcasts, organic social) so tracked channels absorb their effect."
    ],
    triggerPhrases: [
      "which ad gets credit for the sale",
      "attribution model",
      "last click vs first click",
      "credit across touchpoints",
      "customer journey credit",
      "why do platforms claim more sales than we have"
    ],
    companionTerms: ["asof-join", "sessionization", "funnel-conversion-window"],
    relatedTerms: ["survivorship-bias", "confounding-backdoor-criterion", "shap-feature-attribution", "adstock-diminishing-returns", "fanout-join"],
    promptRule: "Report attribution under several rules side by side, label it as credit allocation, and calibrate it against incrementality tests.",
    promptAvoid: "last-click credit presented as causal channel ROI.",
    demoConfig: {
      archetype: "funnel-flow-sankey",
      caption: "Same 1,000 orders and the same $46,000 of paid social spend: last-click credits social with 40 conversions, linear 180, data-driven 230, so its CPA swings from $1,150 to $200. None of these is incremental lift.",
      modes: [
        {
          id: "last-click",
          label: "Last-click",
          steps: [
            { label: "Converting journeys", count: 1000, pctOfStart: 100 },
            { label: "Journeys with a paid social touch", count: 640, pctOfStart: 64 },
            { label: "Conversions credited to paid social", count: 40, pctOfStart: 4, dropoffNote: "social rarely closes; brand search takes the final click" }
          ],
          headlineMetric: { label: "Paid social CPA", value: "$1,150" }
        },
        {
          id: "linear",
          label: "Linear",
          steps: [
            { label: "Converting journeys", count: 1000, pctOfStart: 100 },
            { label: "Journeys with a paid social touch", count: 640, pctOfStart: 64 },
            { label: "Conversions credited to paid social", count: 180, pctOfStart: 18, dropoffNote: "even split across every tracked touch in each path" }
          ],
          headlineMetric: { label: "Paid social CPA", value: "$256" }
        },
        {
          id: "data-driven",
          label: "Data-driven",
          steps: [
            { label: "Converting journeys", count: 1000, pctOfStart: 100 },
            { label: "Journeys with a paid social touch", count: 640, pctOfStart: 64 },
            { label: "Conversions credited to paid social", count: 230, pctOfStart: 23, dropoffNote: "removal effect learned from converting and non-converting paths" }
          ],
          headlineMetric: { label: "Paid social CPA", value: "$200" }
        }
      ]
    }
  },
  {
    slug: "brand-vs-performance-split",
    term: "Long-Term Brand Building vs. Short-Term Activation",
    aka: ["60/40 rule", "brand vs activation", "long and short of it", "brand building vs sales activation"],
    domain: "ecommerce-retail-marketing-analytics",
    short: "Activation buys a short spike; brand building lifts baseline sales slowly but durably. Short windows over-credit activation.",
    definition: "Sales activation (offers, retargeting, search) produces immediate, short-lived responses among people already in market, while brand building (broad-reach, emotionally engaging creative) builds memory structures that lift baseline sales and pricing power over months and years. Because most measurement windows are days or weeks, activation looks more efficient in-quarter even when the long-run return favors brand. A widely cited benchmark from advertising effectiveness case analysis puts the long-term optimum near 60% brand and 40% activation, with the right split varying by category and brand stage.",
    voiceLineage: {
      primaryVoice: "Les Binet · Marketing Effectiveness",
      voiceId: "sharp-binet",
      traditionNote: "Rests on analyses of advertising effectiveness case histories showing that short-term response and long-term brand growth come from different kinds of advertising operating on different time scales."
    },
    typicalValues: [
      "Benchmark split: about 60% brand and 40% activation for consumer brands, shifting toward activation in B2B and direct-response categories.",
      "Activation effects decay within days to a few weeks; brand effects build over 6+ months and are invisible in 7- or 28-day attribution windows.",
      "Track brand health (prompted awareness, mental availability, price elasticity, baseline sales) next to in-flight response metrics."
    ],
    implementationNotes: [
      "Tag every campaign as brand or activation in the media plan so spend shares are measurable.",
      "Measure activation with short-window lift tests and brand with long-horizon MMM baselines, brand tracking and elasticity trends.",
      "Report a quarterly ROI view and a 12–24 month view side by side before shifting budget between the two.",
      "Protect a brand floor in the plan so in-quarter optimization cannot drain it to zero."
    ],
    antiPatterns: [
      "Moving all budget to whatever has the best 7-day ROAS and slowly eroding baseline demand.",
      "Judging a brand campaign on click-through rate or last-click conversions.",
      "Treating the 60/40 benchmark as a law instead of a starting point for category-specific tests.",
      "Measuring brand impact over a window shorter than its build-up time and concluding it does nothing."
    ],
    triggerPhrases: [
      "brand vs performance budget",
      "should we cut brand spend",
      "is brand advertising worth it",
      "performance marketing keeps getting more expensive",
      "long-term vs short-term marketing",
      "upper funnel vs lower funnel split"
    ],
    companionTerms: ["adstock-diminishing-returns", "novelty-primacy-effects"],
    relatedTerms: ["overall-evaluation-criterion", "guardrail-metrics-experiment", "time-series-decomposition", "structural-breaks-regime-shift"],
    promptRule: "Evaluate brand and activation spend on separate horizons, reporting short-window response and long-run baseline effects separately.",
    promptAvoid: "judging brand campaigns on 7-day ROAS.",
    demoConfig: {
      archetype: "curve-slider-sim",
      caption: "Read at day 7, an activation burst shows 6.4% lift vs 1.3% for brand building; read at day 90 the order flips to 1.6% vs 2.6%, and long-run lift is 1% vs 3%. The marker is the measurement window.",
      xLabel: "Days since campaign launch",
      yLabel: "Incremental sales lift (%)",
      xRange: [0, 90],
      yRange: [-5, 16],
      formulaId: "novelty-decay",
      sliders: [
        { id: "trueLift", label: "Long-run baseline lift", min: 0, max: 5, step: 0.5, defaultValue: 1, unit: "%" },
        { id: "novelty", label: "Short-term spike (negative = slow build)", min: -4, max: 12, step: 1, defaultValue: 10, unit: "%" },
        { id: "decayDays", label: "Spike decay time (days)", min: 2, max: 30, step: 1, defaultValue: 5 },
        { id: "stopDay", label: "Measurement window (days)", min: 3, max: 90, step: 1, defaultValue: 7 }
      ],
      presets: [
        { label: "Activation, 7-day read", values: { trueLift: 1, novelty: 10, decayDays: 5, stopDay: 7 } },
        { label: "Brand, 7-day read", values: { trueLift: 3, novelty: -2, decayDays: 20, stopDay: 7 } },
        { label: "Activation, 90-day read", values: { trueLift: 1, novelty: 10, decayDays: 5, stopDay: 90 } },
        { label: "Brand, 90-day read", values: { trueLift: 3, novelty: -2, decayDays: 20, stopDay: 90 } }
      ],
      readouts: [
        { id: "reportedAtStop", label: "Lift credited in the window", unit: "%" },
        { id: "steadyState", label: "Long-run lift", unit: "%" },
        { id: "daysToFade", label: "Days until the spike fades" }
      ]
    }
  },
  {
    slug: "share-of-voice-esov",
    term: "Excess Share of Voice (ESOV) & Market Share Growth",
    aka: ["ESOV", "share of voice", "SOV minus SOM", "share of voice rule"],
    domain: "ecommerce-retail-marketing-analytics",
    short: "Share of voice minus share of market; positive ESOV tends to precede share gains, roughly half a point a year per 10 points.",
    definition: "Share of voice is a brand's share of category advertising spend or impressions, and excess share of voice is that figure minus its share of market. Across large sets of brands, positive ESOV is associated with later market-share growth and negative ESOV with decline, with an often-quoted average of about 0.5 share points a year for each 10 points of ESOV. The relationship is a noisy cross-brand average, weaker for very large brands and dependent on creative quality, so it guides budget setting rather than predicting any single brand.",
    voiceLineage: {
      primaryVoice: "Les Binet / Byron Sharp · Marketing Science",
      voiceId: "sharp-binet",
      traditionNote: "Comes from cross-brand studies of advertising weight and share change that treat a brand's share of category media pressure, relative to its market share, as a predictor of share growth."
    },
    typicalValues: [
      "ESOV = SOV − SOM; 22% SOV with 12% SOM gives +10 ESOV.",
      "Rule of thumb: about +0.5 share points a year per +10 ESOV, with wide scatter by category and creative strength.",
      "Category leaders can often hold share with SOV slightly below SOM; challengers need SOV above SOM to grow.",
      "Measure SOV on spend or impressions consistently for every competitor, from one monitoring source."
    ],
    implementationNotes: [
      "Source competitor spend or impression estimates for the category (ad-monitoring panels, retail media share, search impression share) and compute SOV by quarter.",
      "Compute SOM on the same market definition (category, geography, channel) used for SOV.",
      "Plot ESOV against next-year share change for the brands in your category before trusting the generic rule.",
      "Back out the media budget needed for a target share gain, then pressure-test it in the mix model."
    ],
    antiPatterns: [
      "Computing SOV on a different market definition than SOM, such as national spend against a regional share.",
      "Treating the 0.5-per-10 average as a guaranteed return for one brand in one year.",
      "Counting only paid search impression share as SOV in a category where TV and social dominate.",
      "Ignoring creative quality and distribution, which change how much share each point of ESOV buys."
    ],
    triggerPhrases: [
      "how much should we spend vs competitors",
      "share of voice",
      "are we being outspent",
      "set the ad budget to grow share",
      "spend relative to market share",
      "competitive media pressure"
    ],
    companionTerms: ["adstock-diminishing-returns", "prediction-interval"],
    relatedTerms: ["regression-to-the-mean", "survivorship-bias", "conformed-dimension", "simpsons-paradox"],
    promptRule: "Set and judge media weight as share of voice relative to share of market, using the category's own ESOV history.",
    promptAvoid: "SOV and SOM computed on different market definitions.",
    demoConfig: {
      archetype: "curve-slider-sim",
      caption: "A 12% share brand at +10 ESOV (trend 0.5 pts a year) reaches 13.5% in 3 years, 80% band 11.8–15.2%; at −10 ESOV it slides to 10.5%. Set trend to ESOV ÷ 20, then widen the noise to see how weak one year's signal is.",
      xLabel: "Years ahead",
      yLabel: "Market share (%)",
      xRange: [0, 5],
      yRange: [0, 40],
      formulaId: "forecast-fan-interval",
      sliders: [
        { id: "base", label: "Current market share", min: 2, max: 30, step: 1, defaultValue: 12, unit: "%" },
        { id: "trend", label: "Share change a year (about ESOV ÷ 20)", min: -1.5, max: 1.5, step: 0.25, defaultValue: 0.5, unit: "pts" },
        { id: "sigma", label: "Year-to-year share noise", min: 0, max: 2, step: 0.25, defaultValue: 0.75, unit: "pts" },
        { id: "horizon", label: "Years ahead", min: 1, max: 5, step: 1, defaultValue: 3 }
      ],
      presets: [
        { label: "ESOV +20", values: { base: 12, trend: 1, sigma: 0.75, horizon: 3 } },
        { label: "ESOV +10", values: { base: 12, trend: 0.5, sigma: 0.75, horizon: 3 } },
        { label: "ESOV 0", values: { base: 12, trend: 0, sigma: 0.75, horizon: 3 } },
        { label: "ESOV −10", values: { base: 12, trend: -0.5, sigma: 0.75, horizon: 3 } }
      ],
      readouts: [
        { id: "pointAtH", label: "Expected share at horizon", unit: "%" },
        { id: "lowerAtH", label: "80% band, low", unit: "%" },
        { id: "upperAtH", label: "80% band, high", unit: "%" }
      ]
    }
  },
  {
    slug: "mental-physical-availability",
    term: "Mental & Physical Availability",
    aka: ["mental availability", "physical availability", "category entry points", "CEPs", "brand salience"],
    domain: "ecommerce-retail-marketing-analytics",
    short: "Brands grow by being easy to think of in buying situations (mental) and easy to find and buy (physical).",
    definition: "Mental availability is the likelihood a brand comes to mind across category entry points, the needs, occasions and cues that start a purchase, and it is built through broad reach and consistent distinctive brand assets. Physical availability is how easy the brand is to notice and buy: distribution breadth, shelf and search presence, in-stock rate, and pack and format coverage. Because most of a brand's buyers are light buyers, growth comes mainly from improving both availabilities across all category buyers rather than from deepening loyalty among existing customers.",
    voiceLineage: {
      primaryVoice: "Byron Sharp · How Brands Grow",
      voiceId: "sharp-binet",
      traditionNote: "Comes from empirical marketing science that models brand choice as near-habitual among many substitutable brands, so growth depends on being salient and easy to buy for as many category buyers as possible."
    },
    typicalValues: [
      "Mental availability metrics: share of category entry points linked to the brand, network size (CEPs per buyer) and mental market share.",
      "Physical availability metrics: weighted distribution (ACV %), share of shelf and search, on-shelf availability, and formats or pack sizes listed.",
      "Survey 10–15 category entry points drawn from buyer research, not brand attributes."
    ],
    implementationNotes: [
      "Run a CEP survey asking category buyers which brands they link to each entry point, then compute mental market share and association penetration.",
      "Join distribution data (ACV, store counts, marketplace listings, out-of-stock events) with sales to size physical availability gaps by region and retailer.",
      "Prioritize the availability that lags competitors of similar size, then set reach and distribution targets.",
      "Track both quarterly next to penetration so growth is credited to availability, not just to loyalty programs."
    ],
    antiPatterns: [
      "Measuring brand health only among existing customers, where availability already exists.",
      "Pouring budget into loyalty and retention offers while distribution gaps cap growth.",
      "Changing logos, colors and taglines often, eroding distinctive assets.",
      "Treating physical availability as a supply-chain metric that nobody in marketing owns."
    ],
    triggerPhrases: [
      "how do we grow the brand",
      "why aren't we growing",
      "awareness is low",
      "customers can't find us",
      "where should we invest for growth",
      "reach new buyers"
    ],
    companionTerms: ["stockout-censored-demand", "survivorship-bias"],
    relatedTerms: ["rfm-segmentation", "cohort-retention", "regression-to-the-mean", "simpsons-paradox"],
    promptRule: "Diagnose growth by measuring mental availability across category entry points and physical availability across distribution, shelf and search.",
    promptAvoid: "brand health measured only among existing customers.",
    demoConfig: {
      archetype: "architecture-tradeoff-dial",
      caption: "Pick a growth problem, then weight the axes: broad reach wins on mental availability and light-buyer reach, distribution expansion on physical availability, findability fixes on near-term response. Loyalty offers never win.",
      axes: ["Mental availability gain", "Physical availability gain", "Near-term sales response", "Reach among light and non-buyers"],
      options: [
        {
          id: "broad-reach",
          label: "Broad-reach brand campaign (distinctive assets, CEPs)",
          scores: [90, 15, 40, 90],
          bestFor: "Low prompted awareness or few category entry points linked to the brand.",
          avoidWhen: "Shoppers who already think of you still cannot find you in stock."
        },
        {
          id: "distribution",
          label: "Distribution expansion (retailers, marketplaces, formats)",
          scores: [25, 95, 65, 70],
          bestFor: "Weighted distribution or marketplace coverage below rivals of similar size.",
          avoidWhen: "Listings are already broad but buyers do not think of the brand."
        },
        {
          id: "findability",
          label: "Findability fixes (search and shelf share, in-stock, product pages)",
          scores: [35, 80, 85, 45],
          bestFor: "Demand exists but out-of-stocks, weak search rank or poor shelf placement leak sales.",
          avoidWhen: "The job is recruiting buyers who have never considered the brand."
        },
        {
          id: "loyalty",
          label: "Retargeting and loyalty offers to existing buyers",
          scores: [10, 5, 70, 5],
          bestFor: "Short revenue pushes among people already buying.",
          avoidWhen: "The goal is penetration growth; it mostly subsidizes purchases that would happen anyway."
        }
      ],
      presets: [
        { id: "awareness-gap", label: "Rivals of our size are recalled far more often", recommendedOptionId: "broad-reach", rationale: "Weight mental availability: broad reach with consistent distinctive assets builds the most CEP links among light buyers." },
        { id: "distribution-gap", label: "Two big retailers and the main marketplace do not list us", recommendedOptionId: "distribution", rationale: "Weight physical availability: no amount of salience converts where the product cannot be bought." },
        { id: "quarter-push", label: "Need sales this quarter without discounting", recommendedOptionId: "findability", rationale: "Weight near-term response: fixing out-of-stocks and search and shelf rank captures demand that already exists." }
      ]
    }
  },
  {
    slug: "double-jeopardy-law",
    term: "Double Jeopardy Law (Penetration vs. Loyalty)",
    aka: ["double jeopardy", "Ehrenberg's law", "penetration-driven growth", "DJ pattern"],
    domain: "ecommerce-retail-marketing-analytics",
    short: "Small brands have far fewer buyers, and those buyers are slightly less loyal; share gaps are mostly penetration gaps.",
    definition: "Double jeopardy is the regularity that brands with lower market share have many fewer buyers and those buyers also purchase them somewhat less often, so small brands are penalized twice. Purchase frequency varies far less between brands than penetration does, approximated by w(1 − b) ≈ constant, where b is penetration and w is purchase frequency among buyers. Share growth therefore comes mainly from recruiting more (mostly light) buyers, and loyalty metrics largely follow share rather than drive it.",
    voiceLineage: {
      primaryVoice: "Byron Sharp · How Brands Grow",
      voiceId: "sharp-binet",
      traditionNote: "Comes from repeat-buying research on consumer panel data, where the NBD and Dirichlet models predict that loyalty measures scale with brand size rather than varying freely by brand."
    },
    typicalValues: [
      "w(1 − b) ≈ w₀: a brand at 50% penetration has buyers purchasing about 2× as often as a tiny brand's buyers, not 10×.",
      "Implied curve: penetration b = s / (s + r), a logistic in log share, where r is small-brand buyer frequency relative to category frequency.",
      "Benchmark loyalty KPIs against the Dirichlet-expected value for your share before calling loyalty unusually high or low.",
      "Niche brands with excess loyalty sit above the line; change-of-pace brands sit below it."
    ],
    implementationNotes: [
      "From panel or loyalty-card data, compute penetration, purchase frequency and share of category requirements per brand over the same period.",
      "Plot frequency against penetration for every brand in the category and fit w(1 − b) = w₀ to get the expected line.",
      "Flag brands far from the line as niche (above) or change-of-pace (below) before setting loyalty targets.",
      "Translate share goals into a buyer-recruitment target first, then a modest frequency target."
    ],
    antiPatterns: [
      "Building a growth plan that relies on doubling purchase frequency among current customers.",
      "Celebrating a small brand's loyalty score without comparing it with the share-expected level.",
      "Comparing loyalty across brands of very different size as if the gaps were caused by marketing.",
      "Running retention programs as the main growth lever while penetration stays flat."
    ],
    triggerPhrases: [
      "grow through loyalty",
      "our customers aren't loyal enough",
      "penetration vs loyalty",
      "why do big brands have more loyal customers",
      "focus on heavy buyers or new buyers",
      "growth strategy for a small brand"
    ],
    companionTerms: ["rfm-segmentation", "cohort-retention"],
    relatedTerms: ["regression-to-the-mean", "simpsons-paradox", "survivorship-bias", "mean-vs-median-skewed"],
    promptRule: "Benchmark loyalty against the share-expected double jeopardy line and plan growth mainly through penetration.",
    promptAvoid: "growth plans that depend on large frequency gains among current buyers.",
    demoConfig: {
      archetype: "curve-slider-sim",
      caption: "Double jeopardy implies penetration = s / (s + r), an S-curve in log share. At the default, each doubling of share near the midpoint adds 17 points of penetration, and 90% penetration needs log2 share 5.68, about 51%.",
      xLabel: "Market share (log2 of %: 0 = 1%, 3 = 8%, 5 = 32%)",
      yLabel: "Annual penetration (% of category buyers)",
      xRange: [-2, 6],
      yRange: [0, 100],
      formulaId: "sigmoid-response",
      sliders: [
        { id: "midpoint", label: "Share at 50% penetration (log2 of %)", min: 1, max: 5, step: 0.25, defaultValue: 2.5 },
        { id: "steepness", label: "Steepness (0.69 = pure double jeopardy)", min: 0.4, max: 1.2, step: 0.01, defaultValue: 0.69 }
      ],
      presets: [
        { label: "Repertoire category", values: { midpoint: 2.5, steepness: 0.69 } },
        { label: "Concentrated category", values: { midpoint: 4.5, steepness: 0.69 } },
        { label: "Niche, excess loyalty", values: { midpoint: 2.5, steepness: 0.5 } }
      ],
      readouts: [
        { id: "slopeAtMid", label: "Penetration gain per doubling of share at the midpoint", unit: "pts" },
        { id: "x90", label: "Share for 90% penetration (log2 of %; above 6.64 is unreachable)" }
      ]
    }
  },
  {
    slug: "marginal-roas-vs-blended-roas",
    term: "Marginal ROAS (mROAS) vs. Blended ROAS & MER",
    aka: ["mROAS", "blended ROAS", "MER", "marketing efficiency ratio", "next-dollar return"],
    domain: "ecommerce-retail-marketing-analytics",
    short: "Blended ROAS and MER average over all spend; marginal ROAS is the return on the next dollar, which budget calls need.",
    definition: "Blended ROAS divides attributed revenue by spend, and MER (marketing efficiency ratio) divides total revenue by total marketing spend; both are averages over every dollar already spent. Marginal ROAS is the slope of the response curve at current spend, the incremental revenue from the next unit of spend. On a saturating curve the average stays comfortably above break-even long after the marginal return has fallen below it, so scaling decisions made on blended ROAS or MER overspend.",
    voiceLineage: {
      primaryVoice: "Les Binet · Media Optimization",
      voiceId: "sharp-binet",
      traditionNote: "Applies marginal reasoning from economics to media budgets in the marketing-effectiveness tradition, where diminishing returns make the average return a poor guide to the value of the next dollar."
    },
    typicalValues: [
      "Break-even marginal ROAS on revenue = 1 ÷ contribution margin %; at a 40% margin the next dollar needs mROAS of 2.5x or more.",
      "MER = total revenue ÷ total marketing spend; use it as a business-level health check, not a channel scaling rule.",
      "On a Hill curve average ROAS falls slowly while marginal ROAS falls fast, so expect mROAS far below average ROAS near saturation."
    ],
    implementationNotes: [
      "Estimate a response curve per channel from MMM or from geo tests run at two or more spend levels.",
      "Compute mROAS as Δrevenue ÷ Δspend for a small step (for example the next 10% of spend) at the current level.",
      "Set the scaling rule on margin: add spend while mROAS × contribution margin exceeds 1, then reallocate.",
      "Label blended ROAS, MER and mROAS separately on dashboards so they stop being conflated."
    ],
    antiPatterns: [
      "Scaling a channel because its blended ROAS is 3x without checking the return on the next increment.",
      "Comparing revenue ROAS with a break-even of 1.0 while ignoring product margin.",
      "Treating platform-attributed ROAS as if it were incremental.",
      "Reporting MER gains caused by organic growth as media efficiency."
    ],
    triggerPhrases: [
      "ROAS looks great, should we spend more",
      "can we scale this channel",
      "what does the next dollar return",
      "MER vs ROAS",
      "efficiency drops as we scale",
      "point of diminishing returns"
    ],
    companionTerms: ["adstock-diminishing-returns", "difference-in-differences"],
    relatedTerms: ["simpsons-paradox", "confounding-backdoor-criterion", "mean-vs-median-skewed", "survivorship-bias"],
    promptRule: "Scale or cut spend on marginal ROAS from a response curve, compared with the margin-implied break-even, not on blended ROAS or MER.",
    promptAvoid: "budget increases justified by average ROAS.",
    demoConfig: {
      archetype: "curve-slider-sim",
      caption: "At $100k of weekly spend the channel's average ROAS is 2.93x but the next dollar returns 0.88x, below break-even. At $40k both are healthy (4.5x and 3.6x); at $180k marginal return is 0.24x while the average still reads 1.83x.",
      xLabel: "Weekly channel spend ($k)",
      yLabel: "Incremental revenue ($k)",
      xRange: [0, 200],
      yRange: [0, 400],
      formulaId: "adstock-hill",
      sliders: [
        { id: "evalSpend", label: "Current weekly spend", min: 10, max: 200, step: 10, defaultValue: 100, unit: "k" },
        { id: "halfSat", label: "Half-saturation spend", min: 20, max: 160, step: 10, defaultValue: 80, unit: "k" }
      ],
      presets: [
        { label: "Lean ($40k)", values: { evalSpend: 40, halfSat: 80 } },
        { label: "Current ($100k)", values: { evalSpend: 100, halfSat: 80 } },
        { label: "Pushed ($180k)", values: { evalSpend: 180, halfSat: 80 } }
      ],
      readouts: [
        { id: "roas", label: "Average (blended) ROAS", unit: "x" },
        { id: "mroas", label: "Marginal ROAS", unit: "x" },
        { id: "saturationPct", label: "Share of response ceiling", unit: "%" }
      ]
    }
  },
  {
    slug: "halo-effect-cannibalization",
    term: "Promo Halo Effect & Product Cannibalization",
    aka: ["promo cannibalization", "halo lift", "net promo incrementality", "basket halo", "substitution effect"],
    domain: "ecommerce-retail-marketing-analytics",
    short: "A promo steals sales from substitutes and lifts complements; net incrementality nets both against the discount given away.",
    definition: "Cannibalization is the volume a promoted item takes from substitutes (sister sizes, flavors, the store brand) that would have sold anyway, and halo is the extra volume it drives in complements bought in the same basket or trip. A promotion's true effect is the change in total category margin against a no-promo baseline, which also has to charge the discount given on units that would have sold at full price. Reporting only the promoted SKU's lift over its baseline routinely turns margin-destroying promotions into apparent wins.",
    voiceLineage: {
      primaryVoice: "Byron Sharp · Retail Analytics",
      voiceId: "sharp-binet",
      traditionNote: "Draws on retail and repeat-buying research showing that promotions mostly shift purchases among existing buyers and substitute products, so their value has to be judged at category and basket level."
    },
    typicalValues: [
      "Promo P&L = Σ over affected SKUs of (actual units × promo-week margin) − Σ (baseline units × regular margin).",
      "Define substitutes from product attributes or measured cross-price effects, and complements from basket affinity (lift > 1).",
      "Read a post-promo window of 2–4 weeks for pantry loading, the dip after stockpiling."
    ],
    implementationNotes: [
      "Forecast a no-promo baseline per SKU × store × week from history that excludes promo weeks (or with promo regressors set to zero).",
      "Tag every SKU in the category as promoted, substitute, complement or unaffected before the promotion runs.",
      "Compute unit and margin deltas versus baseline by role, then the net margin including the discount on baseline units.",
      "Extend the window past the promotion to capture pantry loading and compare total category margin, not SKU units."
    ],
    antiPatterns: [
      "Reporting the promoted SKU's unit lift as the promotion's result.",
      "Ignoring the margin given away on units that would have sold at full price.",
      "Building the baseline from weeks that include past promotions, inflating it and hiding lift.",
      "Stopping the read on the last promo day and missing the post-promo dip."
    ],
    triggerPhrases: [
      "did the promotion work",
      "promo lift",
      "is the discount stealing from other products",
      "promotion ROI",
      "halo from the deal",
      "net impact of the sale"
    ],
    companionTerms: ["exogenous-regressors-arimax", "difference-in-differences"],
    relatedTerms: ["simpsons-paradox", "fanout-join", "table-grain", "stockout-censored-demand"],
    promptRule: "Evaluate a promotion on net category margin versus a no-promo baseline, netting cannibalization, halo and the discount on baseline units.",
    promptAvoid: "promoted-SKU unit lift reported as promotion ROI.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "A cola 12-pack promo shows +800 units. Netting the 300 units taken from substitutes and the 120-unit halo still looks good, but charging the discount on the 1,000 baseline units turns it into −$67 of margin.",
      leftTable: {
        name: "promo_week_sales",
        columns: ["sku", "role", "baseline_units", "actual_units", "week_margin", "regular_margin"],
        rows: [
          ["Cola 12-pack", "promoted", 1000, 1800, 1.5, 2.5],
          ["Cola 2-liter", "cannibalized", 600, 420, 1.2, 1.2],
          ["Store-brand cola 12-pack", "cannibalized", 500, 380, 1.6, 1.6],
          ["Tortilla chips", "halo", 700, 790, 1.1, 1.1],
          ["Salsa", "halo", 300, 330, 1.4, 1.4]
        ]
      },
      modes: [
        {
          id: "promoted-only",
          label: "Promoted SKU lift",
          sqlSnippet: "SELECT sku, actual_units - baseline_units AS lift_units\nFROM promo_week_sales\nWHERE role = 'promoted';",
          outputColumns: ["sku", "lift_units"],
          outputRows: [["Cola 12-pack", 800]],
          status: "error",
          metricReadout: { label: "Reported promo lift", value: "+800 units", delta: "ignores substitutes, complements and discount" },
          highlightRows: [0]
        },
        {
          id: "by-role",
          label: "Net units by role",
          sqlSnippet: "SELECT role,\n  SUM(actual_units - baseline_units) AS delta_units,\n  SUM((actual_units - baseline_units) * week_margin) AS delta_margin\nFROM promo_week_sales\nGROUP BY role\nORDER BY role;",
          outputColumns: ["role", "delta_units", "delta_margin"],
          outputRows: [
            ["cannibalized", -300, -408],
            ["halo", 120, 141],
            ["promoted", 800, 1200]
          ],
          status: "warn",
          metricReadout: { label: "Net incremental units", value: "+620", delta: "−300 cannibalized, +120 halo" },
          highlightRows: [0]
        },
        {
          id: "net-margin",
          label: "Net margin vs baseline",
          sqlSnippet: "SELECT SUM(actual_units * week_margin)\n     - SUM(baseline_units * regular_margin) AS incremental_margin\nFROM promo_week_sales;",
          outputColumns: ["incremental_margin"],
          outputRows: [[-67]],
          status: "ok",
          metricReadout: { label: "Incremental gross margin", value: "−$67", delta: "discount on 1,000 baseline units costs $1,000" },
          highlightRows: [0]
        }
      ]
    }
  },
  {
    slug: "price-elasticity-of-demand",
    term: "Price Elasticity of Demand",
    aka: ["own-price elasticity", "PED", "demand curve slope", "price responsiveness"],
    domain: "ecommerce-retail-marketing-analytics",
    short: "The % change in units sold for a 1% price change; below −1 a cut grows revenue, but not necessarily margin.",
    definition: "Own-price elasticity is the percentage change in quantity demanded divided by the percentage change in price, a local property of the demand curve that changes along it. Demand is elastic below −1 (a cut raises revenue) and inelastic between −1 and 0, while profit depends on margin too: the profit-maximizing markup satisfies (P − MC) ÷ P = −1 ÷ ε. Observational price-volume regressions are confounded by promotions, seasonality, competitor moves and stockouts, so credible estimates come from randomized or staggered price tests or carefully controlled panel models.",
    voiceLineage: {
      primaryVoice: "Byron Sharp · Pricing & Retail",
      voiceId: "sharp-binet",
      traditionNote: "Comes from microeconomic demand theory as applied in retail analytics, where elasticity is estimated from price variation and used to set regular prices, promotions and markdowns."
    },
    typicalValues: [
      "ε < −1 is elastic (a cut raises revenue); −1 < ε < 0 is inelastic (an increase raises revenue).",
      "Lerner rule: profit-maximizing margin (P − MC) ÷ P = −1 ÷ ε, so ε = −2.5 implies a 40% margin.",
      "Log-log model `ln(units) ~ ln(price) + controls` gives a constant elasticity; logit demand gives ε = b · p · (1 − share).",
      "Temporary promo elasticities usually exceed regular-price elasticities in magnitude because of stockpiling and brand switching."
    ],
    implementationNotes: [
      "Assemble SKU × store × week data: net price paid, units, promo and display flags, competitor price index, seasonality and in-stock flags.",
      "Fit `ln(units) ~ ln(price) + promo + seasonality + store effects` (hierarchical by category) or randomize price cells across stores.",
      "Separate regular-price from promo elasticity and drop or flag stockout weeks, which censor demand.",
      "Simulate revenue and margin over a price grid before recommending a change, then validate with a store-level price test."
    ],
    antiPatterns: [
      "Regressing units on price across weeks without promo and seasonality controls, so elasticity absorbs promo lift.",
      "Applying one elasticity across the whole curve and far outside the observed price range.",
      "Recommending a price cut because demand is elastic without checking the margin impact.",
      "Ignoring cross-price effects, so a cut that steals from sister SKUs looks incremental."
    ],
    triggerPhrases: [
      "what happens if we raise prices",
      "how price sensitive are customers",
      "should we cut the price",
      "optimal price",
      "price increase impact on volume",
      "elasticity of this product"
    ],
    companionTerms: ["stockout-censored-demand", "exogenous-regressors-arimax", "confounding-backdoor-criterion"],
    relatedTerms: ["instrumental-variables", "difference-in-differences", "regression-discontinuity", "simpsons-paradox"],
    promptRule: "Estimate price elasticity from controlled price variation or a log-log model with promo, seasonality and stockout controls, and evaluate margin as well as revenue.",
    promptAvoid: "elasticity read from raw price-volume correlation.",
    demoConfig: {
      archetype: "curve-slider-sim",
      caption: "A logit demand curve: at the $35 midpoint each $1 increase loses 3.75 points of demand and point elasticity is b·p/2 = −2.6, elastic. The commodity preset steepens it to −7.5 points; the differentiated brand flattens to −2.",
      xLabel: "Shelf price ($)",
      yLabel: "Weekly units (% of maximum demand)",
      xRange: [10, 60],
      yRange: [0, 100],
      formulaId: "sigmoid-response",
      sliders: [
        { id: "midpoint", label: "Midpoint price, half of demand left ($)", min: 20, max: 50, step: 1, defaultValue: 35 },
        { id: "steepness", label: "Price sensitivity b (negative)", min: -0.4, max: -0.05, step: 0.01, defaultValue: -0.15 }
      ],
      presets: [
        { label: "Differentiated brand", values: { midpoint: 35, steepness: -0.08 } },
        { label: "Typical", values: { midpoint: 35, steepness: -0.15 } },
        { label: "Commodity", values: { midpoint: 35, steepness: -0.3 } }
      ],
      readouts: [
        { id: "slopeAtMid", label: "Demand change for +$1 at the midpoint", unit: "pts" },
        { id: "atMid", label: "Demand at the midpoint", unit: "%" }
      ]
    }
  },
  {
    slug: "contribution-margin-unit-econ",
    term: "Contribution Margin (CM1 / CM2 / CM3)",
    aka: ["CM1", "CM2", "CM3", "contribution margin layers", "order-level unit economics"],
    domain: "ecommerce-retail-marketing-analytics",
    short: "Layered order profit: CM1 after product cost, CM2 after fulfillment and payment costs, CM3 after marketing.",
    definition: "Contribution margin layers peel variable costs off net revenue in the order they scale: CM1 subtracts landed product cost (COGS including inbound freight and duties), CM2 subtracts order-variable operating costs (pick and pack, outbound shipping, packaging, payment fees, returns handling), and CM3 subtracts marketing spent to win and retain the orders. CM3 is the profit an extra order contributes toward fixed costs, so it is the right basis for promotion, shipping-threshold and acquisition decisions. Gross margin alone hides that free shipping, discount-driven baskets and high return rates can push CM2 or CM3 to zero while CM1 still looks healthy.",
    voiceLineage: {
      primaryVoice: "Peter Fader · E-commerce Unit Economics",
      voiceId: "peter-fader",
      traditionNote: "Fits the customer-centric unit-economics tradition, which values orders and customers by the profit they contribute after all variable costs rather than by revenue or gross margin."
    },
    typicalValues: [
      "CM1 = net revenue − COGS; CM2 = CM1 − fulfillment, shipping, payment and returns costs; CM3 = CM2 − marketing.",
      "Compute on net revenue (after discounts and returns), never gross order value.",
      "Report CM3 per order and per new versus repeat customer; acquisition orders often run negative CM3 that repeat orders must recover."
    ],
    implementationNotes: [
      "Build an order-grain fact with net revenue, landed COGS, allocated fulfillment, shipping label cost, payment fees and expected returns cost.",
      "Allocate marketing to orders by a documented rule (incremental CAC for new customers, retention spend for repeat) and keep the rule in the metric definition.",
      "Publish CM1, CM2 and CM3 from one governed model so finance and growth dashboards agree.",
      "Re-run promotion and free-shipping threshold analyses on CM2 and CM3, not on revenue or CM1."
    ],
    antiPatterns: [
      "Judging a promotion on gross margin while free shipping and higher returns erase CM2.",
      "Computing margins on gross order value before discounts and returns.",
      "Allocating fulfillment cost as a flat percent of revenue, hiding expensive small or bulky orders.",
      "Leaving marketing out entirely and calling CM2 profit per order."
    ],
    triggerPhrases: [
      "are we profitable per order",
      "unit economics",
      "does free shipping pay off",
      "profit after marketing",
      "which orders lose money",
      "margin after fulfillment"
    ],
    companionTerms: ["table-grain", "metric-registry"],
    relatedTerms: ["semantic-layer", "fanout-join", "transaction-fact-table", "simpsons-paradox"],
    promptRule: "Report order profitability as CM1, CM2 and CM3 on net revenue with documented cost allocation rules.",
    promptAvoid: "gross margin presented as order profit.",
    demoConfig: {
      archetype: "funnel-flow-sankey",
      caption: "Same $1.0M of net revenue in a month. The full-price mix keeps 18% after marketing; a promo-heavy month with free shipping still shows 48% CM1 but only 3% CM3.",
      modes: [
        {
          id: "full-price",
          label: "Full-price mix",
          steps: [
            { label: "Net revenue ($k)", count: 1000, pctOfStart: 100 },
            { label: "CM1 after landed COGS ($k)", count: 560, pctOfStart: 56, dropoffNote: "COGS incl. inbound freight and duties: 44% of revenue" },
            { label: "CM2 after fulfillment and payments ($k)", count: 380, pctOfStart: 38, dropoffNote: "pick, pack, shipping, payment fees, returns handling: 18%" },
            { label: "CM3 after marketing ($k)", count: 180, pctOfStart: 18, dropoffNote: "acquisition and retention media: 20%" }
          ],
          headlineMetric: { label: "CM3 margin", value: "18.0%" }
        },
        {
          id: "promo-heavy",
          label: "Promo-heavy, free shipping",
          steps: [
            { label: "Net revenue ($k)", count: 1000, pctOfStart: 100 },
            { label: "CM1 after landed COGS ($k)", count: 480, pctOfStart: 48, dropoffNote: "discounts lower realized price, so COGS rises to 52%" },
            { label: "CM2 after fulfillment and payments ($k)", count: 270, pctOfStart: 27, dropoffNote: "free shipping and more returns lift fulfillment to 21%" },
            { label: "CM3 after marketing ($k)", count: 30, pctOfStart: 3, dropoffNote: "promo media push: 24%" }
          ],
          headlineMetric: { label: "CM3 margin", value: "3.0%" }
        }
      ]
    }
  },
  {
    slug: "average-order-value-vs-units",
    term: "AOV Decomposition (UPT × AUR)",
    aka: ["AOV", "UPT", "AUR", "basket size decomposition", "AOV bridge"],
    domain: "ecommerce-retail-marketing-analytics",
    short: "Average order value equals units per transaction times average unit retail; split a change into those two drivers.",
    definition: "Average order value is revenue ÷ orders, which factors exactly into units per transaction (units ÷ orders) times average unit retail (revenue ÷ units). Because the identity is multiplicative, a change in AOV splits additively only in dollars with a stated order of attribution, or in log points, where it splits exactly and symmetrically; adding percent changes leaves an interaction term. Separating the drivers tells merchants whether baskets got bigger (bundles, thresholds, cross-sell) or units got pricier or cheaper (mix, markdowns, price changes).",
    voiceLineage: {
      primaryVoice: "Peter Fader · E-commerce Analytics",
      voiceId: "peter-fader",
      traditionNote: "Belongs to the customer-centric analytics habit of decomposing headline revenue metrics into behavioral drivers, here basket size and unit price, before acting on them."
    },
    typicalValues: [
      "AOV = UPT × AUR, where UPT = units ÷ orders and AUR = revenue ÷ units, all on the same order filter and revenue definition.",
      "Dollar bridge: UPT effect = ΔUPT × AUR₀ and AUR effect = UPT₁ × ΔAUR; the attribution order must be stated.",
      "Log bridge: ln(AOV₁ ÷ AOV₀) = ln(UPT₁ ÷ UPT₀) + ln(AUR₁ ÷ AUR₀), exact and order-free."
    ],
    implementationNotes: [
      "Compute orders, units and net revenue from one order-line fact with a fixed definition of returns, cancellations and gift cards.",
      "Build the bridge in SQL or dbt per period and per segment, publishing the UPT effect, AUR effect and their sum next to ΔAOV.",
      "Split AUR further into price change versus product mix before blaming or crediting pricing.",
      "Check channel mix separately: a shift toward higher-AOV channels raises blended AOV even when every channel is flat."
    ],
    antiPatterns: [
      "Adding percent changes in UPT and AUR and presenting the sum as the AOV change.",
      "Computing UPT and AUR from different order filters, so the product does not equal AOV.",
      "Celebrating AOV growth that came from fewer small orders, not bigger baskets.",
      "Ignoring channel or customer mix shifts that move blended AOV with no change in any segment."
    ],
    triggerPhrases: [
      "why did AOV go up",
      "basket size",
      "are customers buying more items",
      "units per transaction",
      "average order value trend",
      "is AOV growth price or volume"
    ],
    companionTerms: ["simpsons-paradox", "metric-registry"],
    relatedTerms: ["semantic-layer", "table-grain", "fanout-join", "mean-vs-median-skewed"],
    promptRule: "Decompose AOV changes into UPT and AUR effects with a dollar bridge in a stated order or a log-point bridge, never by adding percent changes.",
    promptAvoid: "summed percent changes presented as an AOV bridge.",
    demoConfig: {
      archetype: "tree-hierarchy-split",
      caption: "AOV rose from $72.00 to $78.30 as UPT went 2.40 → 2.70 and AUR $30 → $29. The dollar bridge and log points reconcile; adding percent changes overstates growth by 0.42 points, which the roll-up check flags.",
      modes: [
        {
          id: "dollar-bridge",
          label: "Dollar bridge (UPT first)",
          root: {
            label: "AOV change, Q3 vs Q2",
            value: "+6.30 USD",
            children: [
              { label: "UPT effect: (2.70 − 2.40) × $30.00", value: "+9.00 USD", badge: "bigger baskets" },
              { label: "AUR effect: 2.70 × ($29.00 − $30.00)", value: "-2.70 USD", badge: "cheaper units" }
            ]
          },
          reconciliationNote: "+9.00 − 2.70 = +6.30 exactly. Attributing AUR first gives −2.40 and +8.70: same total, different split, so state the order."
        },
        {
          id: "percent-sum",
          label: "Percent changes added",
          root: {
            label: "AOV change, Q3 vs Q2",
            value: "+8.75%",
            children: [
              { label: "UPT change", value: "+12.50%", badge: "2.40 → 2.70" },
              { label: "AUR change", value: "-3.33%", badge: "$30.00 → $29.00" }
            ]
          },
          reconciliationNote: "12.50% − 3.33% = 9.17%, not 8.75%: percent changes compound (1.125 × 0.9667 = 1.0875), and the 0.42-point gap is the interaction term."
        },
        {
          id: "log-points",
          label: "Log-point bridge",
          root: {
            label: "AOV change, Q3 vs Q2",
            value: "+8.39 log pts",
            children: [
              { label: "UPT: ln(2.70 ÷ 2.40)", value: "+11.78 log pts", badge: "bigger baskets" },
              { label: "AUR: ln(29 ÷ 30)", value: "-3.39 log pts", badge: "cheaper units" }
            ]
          },
          reconciliationNote: "Log changes add exactly and in any order: 11.78 − 3.39 = 8.39 = ln(78.30 ÷ 72.00) × 100."
        }
      ]
    }
  },
  {
    slug: "gross-to-net-revenue-waterfall",
    term: "Gross-to-Net Revenue Waterfall (Discounts, Returns, Tax)",
    aka: ["gross-to-net bridge", "revenue waterfall", "net sales reconciliation", "GMV to net revenue"],
    domain: "ecommerce-retail-marketing-analytics",
    short: "The bridge from gross order value to net revenue: minus cancellations, discounts and returns, with sales tax excluded.",
    definition: "A gross-to-net waterfall starts from gross order value at list or selling price and subtracts cancellations, discounts and promo codes, returns and refunds, and chargebacks or price adjustments to reach net revenue. Sales tax and other pass-through amounts collected for authorities are never revenue and belong outside the bridge, and gift card sales are deferred until redemption. Because returns arrive weeks after the order, a waterfall on recent orders must either wait for the return window to close or carry an expected-returns reserve, or net revenue will be overstated and later revised down.",
    voiceLineage: {
      primaryVoice: "Tristan Handy / Peter Fader · Retail Finance",
      voiceId: "tristan-handy-dbt",
      traditionNote: "Combines the analytics-engineering habit of encoding one governed metric definition in version-controlled models with retail finance practice of reconciling demand to recognized net revenue."
    },
    typicalValues: [
      "Order of the bridge: gross order value → cancellations → discounts → returns and refunds → chargebacks and adjustments → net revenue.",
      "Exclude sales tax, VAT and duties collected on behalf of authorities from every step.",
      "For orders still inside the return window, book an expected-returns reserve from historical return curves by category and order age."
    ],
    implementationNotes: [
      "Model each deduction as its own column at order-line grain (gross, cancel, discount, return, chargeback, tax) in an accumulating snapshot that updates as events land.",
      "Define net revenue once in the metric layer and point finance, growth and merchandising dashboards at it.",
      "Add an expected-returns reserve for open orders, then true it up as actual returns arrive.",
      "Reconcile monthly to the general ledger and alert when the bridge and the GL differ by more than an agreed tolerance."
    ],
    antiPatterns: [
      "Reporting gross order value including sales tax as revenue.",
      "Showing yesterday's net revenue with no returns deducted and treating later drops as a business decline.",
      "Applying order-level discounts to only one line, so category net revenue is wrong.",
      "Each team computing its own net revenue with different deductions."
    ],
    triggerPhrases: [
      "why doesn't our revenue match finance",
      "gross vs net sales",
      "revenue after returns",
      "GMV vs net revenue",
      "discounts and returns impact",
      "revenue keeps getting revised down"
    ],
    companionTerms: ["metric-registry", "semantic-layer", "late-arriving-data"],
    relatedTerms: ["accumulating-snapshot-fact", "fanout-join", "incremental-lookback-window", "golden-queries"],
    promptRule: "Report revenue through an explicit gross-to-net bridge on one governed definition, excluding tax and reserving for returns on open orders.",
    promptAvoid: "gross order value or tax-inclusive totals presented as revenue.",
    demoConfig: {
      archetype: "funnel-flow-sankey",
      caption: "One week of orders, $1.0M gross ex tax. On day 0 net looks like 87.0% of gross because no returns have landed; by day 60 it settles at 74.1%. Book a returns reserve instead of waiting.",
      modes: [
        {
          id: "day-0",
          label: "Day 0, no reserve",
          steps: [
            { label: "Gross order value, ex sales tax ($)", count: 1000000, pctOfStart: 100, dropoffNote: "sales tax collected is a liability, never revenue" },
            { label: "After cancellations ($)", count: 965000, pctOfStart: 96.5 },
            { label: "After discounts and promo codes ($)", count: 870000, pctOfStart: 87 },
            { label: "After returns and refunds ($)", count: 870000, pctOfStart: 87, dropoffNote: "no returns have arrived yet" },
            { label: "Net revenue after chargebacks ($)", count: 870000, pctOfStart: 87 }
          ],
          headlineMetric: { label: "Net ÷ gross", value: "87.0%" }
        },
        {
          id: "day-30",
          label: "Day 30",
          steps: [
            { label: "Gross order value, ex sales tax ($)", count: 1000000, pctOfStart: 100, dropoffNote: "sales tax collected is a liability, never revenue" },
            { label: "After cancellations ($)", count: 965000, pctOfStart: 96.5 },
            { label: "After discounts and promo codes ($)", count: 870000, pctOfStart: 87 },
            { label: "After returns and refunds ($)", count: 800000, pctOfStart: 80, dropoffNote: "$70,000 of returns landed so far" },
            { label: "Net revenue after chargebacks ($)", count: 798000, pctOfStart: 79.8 }
          ],
          headlineMetric: { label: "Net ÷ gross", value: "79.8%" }
        },
        {
          id: "day-60",
          label: "Day 60, settled",
          steps: [
            { label: "Gross order value, ex sales tax ($)", count: 1000000, pctOfStart: 100, dropoffNote: "sales tax collected is a liability, never revenue" },
            { label: "After cancellations ($)", count: 965000, pctOfStart: 96.5 },
            { label: "After discounts and promo codes ($)", count: 870000, pctOfStart: 87 },
            { label: "After returns and refunds ($)", count: 745000, pctOfStart: 74.5, dropoffNote: "return window closed: $125,000 returned" },
            { label: "Net revenue after chargebacks ($)", count: 741000, pctOfStart: 74.1 }
          ],
          headlineMetric: { label: "Net ÷ gross", value: "74.1%" }
        }
      ]
    }
  },
  {
    slug: "return-rate-net-demand",
    term: "Return Rate Lag & Net vs. Gross Demand",
    aka: ["return lag", "returns reserve", "net demand", "cohort return rate"],
    domain: "ecommerce-retail-marketing-analytics",
    short: "Returns arrive weeks after orders, so recent net demand and return rates look better than they will end up.",
    definition: "Gross demand counts what customers ordered; net demand subtracts what they send back, and returns land with a lag of days to weeks after delivery. A return rate computed on calendar periods (returns this week ÷ orders this week) mixes cohorts, and one computed on recent order cohorts is incomplete, so both understate the final rate and overstate net demand for recent weeks. Measure return rate by order cohort once the cohort has aged past the return window, and use a historical lag curve to estimate the returns still to come for younger cohorts.",
    voiceLineage: {
      primaryVoice: "Peter Fader · E-commerce Analytics",
      voiceId: "peter-fader",
      traditionNote: "Applies the cohort thinking of customer-centric analytics to returns, tracking each order cohort over its own age instead of mixing cohorts in calendar-period ratios."
    },
    typicalValues: [
      "Cohort return rate = returned units from orders placed in period t ÷ units ordered in period t, read after the return window plus transit (for example 30-day policy + 14 days).",
      "Return rates differ sharply by category, size and channel; model the lag curve per category, not one global rate.",
      "Expected returns for an open cohort = ordered units × final return rate × (1 − share of returns already landed at that cohort age)."
    ],
    implementationNotes: [
      "Join returns to the original order line (order_id, line_id), not to the return date's sales, to build order-cohort return rates.",
      "Fit a return-lag curve per category: the share of eventual returns received by days since order.",
      "Report net demand for recent weeks as gross minus actual returns minus expected remaining returns.",
      "Feed net demand, not gross, into replenishment forecasts so returned units re-enter available inventory correctly."
    ],
    antiPatterns: [
      "Comparing this week's returns with this week's orders and calling it the return rate.",
      "Reporting last week's return rate as an improvement when the cohort is only days old.",
      "Forecasting replenishment from gross demand and over-buying high-return items.",
      "Ignoring that free-returns policy changes shift both rate and lag."
    ],
    triggerPhrases: [
      "return rate dropped",
      "net sales after returns",
      "why do numbers get worse later",
      "returns lag",
      "net vs gross demand",
      "how many returns are still coming"
    ],
    companionTerms: ["late-arriving-data", "cohort-retention", "incremental-lookback-window"],
    relatedTerms: ["accumulating-snapshot-fact", "survivorship-bias", "watermarking", "event-time-vs-processing-time"],
    promptRule: "Compute return rates by order cohort after the return window closes, and estimate remaining returns for younger cohorts from a lag curve.",
    promptAvoid: "calendar-week returns divided by same-week orders.",
    demoConfig: {
      archetype: "curve-slider-sim",
      caption: "Returns land with a median lag of 21 days. Fourteen days after the orders only 18.4% of eventual returns are in, so net demand is overstated; 95% have arrived by day 44. The watermark marker is the reporting cutoff.",
      xLabel: "Days since order",
      yLabel: "Eventual returns already received (%)",
      xRange: [0, 90],
      yRange: [0, 100],
      formulaId: "lateness-cdf",
      sliders: [
        { id: "watermark", label: "Order cohort age at reporting", min: 1, max: 90, step: 1, defaultValue: 14, unit: "days" },
        { id: "medianLag", label: "Median return lag", min: 7, max: 40, step: 1, defaultValue: 21, unit: "days" },
        { id: "spread", label: "Lag spread (log sd)", min: 0.2, max: 1.2, step: 0.05, defaultValue: 0.45 }
      ],
      presets: [
        { label: "Read at day 7", values: { watermark: 7, medianLag: 21, spread: 0.45 } },
        { label: "Read at day 30", values: { watermark: 30, medianLag: 21, spread: 0.45 } },
        { label: "Read at day 60", values: { watermark: 60, medianLag: 21, spread: 0.45 } }
      ],
      readouts: [
        { id: "completeness", label: "Returns already landed", unit: "%" },
        { id: "droppedPct", label: "Returns still to come", unit: "%" },
        { id: "delayFor95", label: "Days until 95% have landed", unit: "days" }
      ]
    }
  },
  {
    slug: "cart-abandonment-checkout-funnel",
    term: "Cart & Checkout Abandonment Funnel",
    aka: ["cart abandonment rate", "checkout drop-off", "abandoned cart", "checkout step conversion"],
    domain: "ecommerce-retail-marketing-analytics",
    short: "The share of carts or checkouts that never become orders, measured step by step and over a defined window.",
    definition: "Cart abandonment rate is 1 − orders ÷ carts created, and checkout abandonment applies the same ratio from checkout start; step conversion through shipping, payment and review shows where buyers leave. The rate depends heavily on scope: many carts are parked for comparison and complete in a later session or on another device, so a same-session funnel overstates abandonment relative to a user-level funnel with a multi-day window. Diagnose drop-off by step and device, and treat surprise costs at the shipping step, forced account creation and payment failures as distinct causes.",
    voiceLineage: {
      primaryVoice: "Brian Balfour · E-commerce Conversion",
      voiceId: "brian-balfour-reforge",
      traditionNote: "Comes from growth practice of instrumenting each step of a conversion flow and fixing the largest, most fixable drop-off first, with the funnel's scope and window stated explicitly."
    },
    typicalValues: [
      "Cart abandonment = 1 − orders ÷ carts created; checkout abandonment = 1 − orders ÷ checkouts started, on the same scope.",
      "State the scope: same-session vs user-level with a window (for example 7 days), with identity stitched across devices where possible.",
      "Track payment-step failures (declines, 3-D Secure drop, wallet errors) separately from voluntary exits."
    ],
    implementationNotes: [
      "Instrument cart_created, checkout_started, shipping_submitted, payment_submitted and order_placed with a stable cart_id and user_id.",
      "Build both a session-scoped and a user-scoped 7-day funnel keyed on cart_id, and report which one a number uses.",
      "Segment by device, new vs returning customer and traffic source before prioritizing fixes.",
      "A/B test the top fix (shipping cost shown on the product page, guest checkout, wallet pay) with orders per visitor as the primary metric."
    ],
    antiPatterns: [
      "Reporting a same-session abandonment rate as if those carts were lost sales.",
      "Comparing abandonment rates across tools that define the denominator differently.",
      "Counting cart recovery emails as incremental without a holdout, when many carts complete anyway.",
      "Optimizing checkout-step conversion while orders per visitor stays flat."
    ],
    triggerPhrases: [
      "why do people abandon carts",
      "checkout drop-off",
      "abandoned cart rate",
      "where do we lose buyers in checkout",
      "improve checkout conversion",
      "cart recovery"
    ],
    companionTerms: ["funnel-conversion-window", "sessionization"],
    relatedTerms: ["survivorship-bias", "simpsons-paradox", "statistical-power-mde", "guardrail-metrics-experiment"],
    promptRule: "Report cart and checkout abandonment step by step with an explicit scope and window, segmented by device and customer type.",
    promptAvoid: "same-session abandonment presented as lost sales.",
    demoConfig: {
      archetype: "funnel-flow-sankey",
      caption: "The same 6,000 carts: scoped to the session, 70.0% look abandoned; following each cart's user for 7 days across sessions and devices, abandonment is 55.0%. Within checkout, shipping is the biggest leak.",
      modes: [
        {
          id: "session",
          label: "Same session",
          steps: [
            { label: "Carts created", count: 6000, pctOfStart: 100 },
            { label: "Checkout started", count: 3000, pctOfStart: 50, dropoffNote: "many carts are parked for comparison" },
            { label: "Shipping submitted", count: 2400, pctOfStart: 40, dropoffNote: "first sight of shipping cost and delivery date" },
            { label: "Payment submitted", count: 2000, pctOfStart: 33.33 },
            { label: "Order placed", count: 1800, pctOfStart: 30, dropoffNote: "declines and authentication drop" }
          ],
          headlineMetric: { label: "Cart abandonment rate", value: "70.0%" }
        },
        {
          id: "user-7d",
          label: "User, 7-day window",
          steps: [
            { label: "Carts created", count: 6000, pctOfStart: 100 },
            { label: "Checkout started", count: 3900, pctOfStart: 65, dropoffNote: "returns in a later session or on another device" },
            { label: "Shipping submitted", count: 3200, pctOfStart: 53.33, dropoffNote: "first sight of shipping cost and delivery date" },
            { label: "Payment submitted", count: 2850, pctOfStart: 47.5 },
            { label: "Order placed", count: 2700, pctOfStart: 45, dropoffNote: "declines and authentication drop" }
          ],
          headlineMetric: { label: "Cart abandonment rate", value: "55.0%" }
        }
      ]
    }
  },
  {
    slug: "market-basket-affinity-lift",
    term: "Market Basket Analysis (Support, Confidence & Lift)",
    aka: ["association rules", "basket affinity", "apriori", "frequently bought together", "product affinity lift"],
    domain: "ecommerce-retail-marketing-analytics",
    short: "Finds items bought together: support is pair frequency, confidence is P(B | A), lift compares that with B's base rate.",
    definition: "Market basket analysis mines association rules A → B from transactions: support is the share of baskets containing both, confidence is the share of A baskets that also contain B, and lift is confidence divided by B's overall support. Confidence alone flatters popular items, since a rule pointing at milk is confident only because milk is in most baskets, while lift above 1 signals genuine co-purchase beyond chance. Rules are associations, not causal cross-sell effects, so placement and recommendation changes built on them still need a test.",
    voiceLineage: {
      primaryVoice: "Peter Fader · Merchandising",
      voiceId: "peter-fader",
      traditionNote: "Used in customer-centric merchandising to read co-purchase structure from transaction logs, judging affinity against each item's base popularity rather than raw co-occurrence."
    },
    typicalValues: [
      "Support(A, B) = n(A ∩ B) ÷ N; confidence(A → B) = n(A ∩ B) ÷ n(A); lift = confidence ÷ support(B) = n(A ∩ B) × N ÷ (n(A) × n(B)).",
      "Starting filters: minimum support 0.5–2% of baskets, lift ≥ 1.5, and a minimum pair count (for example 50) so lift is not noise.",
      "Lift is symmetric (A → B equals B → A); confidence is not."
    ],
    implementationNotes: [
      "Build a basket table at order (or trip) grain with distinct product or category keys, deduplicating quantities.",
      "Count item and pair frequencies with a self-join on order_id where item_a < item_b, or run FP-Growth for larger itemsets.",
      "Compute support, confidence and lift, filter on minimum support, pair count and lift, and review the top rules with merchants.",
      "Validate any placement or recommendation change with an A/B or store test before claiming cross-sell lift."
    ],
    antiPatterns: [
      "Ranking rules by confidence so every rule points at the most popular item.",
      "Reporting lift on pairs seen a handful of times.",
      "Mining at SKU level in a long-tail catalog, which leaves too few pairs per rule; roll up to category first.",
      "Treating an association as proof that promoting A will sell more B."
    ],
    triggerPhrases: [
      "what products are bought together",
      "frequently bought together",
      "cross-sell recommendations",
      "basket analysis",
      "product affinity",
      "bundle ideas"
    ],
    companionTerms: ["fanout-join", "table-grain"],
    relatedTerms: ["simpsons-paradox", "multiple-testing-fdr-bonferroni", "confounding-backdoor-criterion", "survivorship-bias"],
    promptRule: "Rank association rules by lift with minimum support and pair-count filters, and test any cross-sell action before claiming impact.",
    promptAvoid: "rules ranked by confidence alone.",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "10,000 baskets; rows are A, columns B in A → B. Pasta → Milk shows 42.7% confidence, not far below Pasta → Pasta sauce at 53.3%, but its lift is only 1.07 because milk is in 40% of all baskets. Switch modes to compare.",
      rowLabels: ["Pasta", "Pasta sauce", "Parmesan", "Milk"],
      colLabels: ["Pasta", "Pasta sauce", "Parmesan", "Milk"],
      colorScale: "sequential",
      modes: [
        { id: "support", label: "Support", cells: [[{"value":0,"display":"—","detail":"Same item on both sides; no rule."},{"value":8,"display":"8.0%","detail":"800 of 10,000 baskets contain both Pasta and Pasta sauce."},{"value":3.6,"display":"3.6%","detail":"360 of 10,000 baskets contain both Pasta and Parmesan."},{"value":6.4,"display":"6.4%","detail":"640 of 10,000 baskets contain both Pasta and Milk."}],[{"value":8,"display":"8.0%","detail":"800 of 10,000 baskets contain both Pasta sauce and Pasta."},{"value":0,"display":"—","detail":"Same item on both sides; no rule."},{"value":3,"display":"3.0%","detail":"300 of 10,000 baskets contain both Pasta sauce and Parmesan."},{"value":5,"display":"5.0%","detail":"500 of 10,000 baskets contain both Pasta sauce and Milk."}],[{"value":3.6,"display":"3.6%","detail":"360 of 10,000 baskets contain both Parmesan and Pasta."},{"value":3,"display":"3.0%","detail":"300 of 10,000 baskets contain both Parmesan and Pasta sauce."},{"value":0,"display":"—","detail":"Same item on both sides; no rule."},{"value":2.6,"display":"2.6%","detail":"260 of 10,000 baskets contain both Parmesan and Milk."}],[{"value":6.4,"display":"6.4%","detail":"640 of 10,000 baskets contain both Milk and Pasta."},{"value":5,"display":"5.0%","detail":"500 of 10,000 baskets contain both Milk and Pasta sauce."},{"value":2.6,"display":"2.6%","detail":"260 of 10,000 baskets contain both Milk and Parmesan."},{"value":0,"display":"—","detail":"Same item on both sides; no rule."}]], summaryReadout: { label: "Top pair support", value: "Pasta + sauce 8.0%" } },
        { id: "confidence", label: "Confidence A → B", cells: [[{"value":0,"display":"—","detail":"Same item on both sides; no rule."},{"value":53.3,"display":"53.3%","detail":"800 of the 1,500 Pasta baskets also contain Pasta sauce (Pasta sauce is in 12.0% of baskets)."},{"value":24,"display":"24.0%","detail":"360 of the 1,500 Pasta baskets also contain Parmesan (Parmesan is in 6.0% of baskets)."},{"value":42.7,"display":"42.7%","detail":"640 of the 1,500 Pasta baskets also contain Milk (Milk is in 40.0% of baskets)."}],[{"value":66.7,"display":"66.7%","detail":"800 of the 1,200 Pasta sauce baskets also contain Pasta (Pasta is in 15.0% of baskets)."},{"value":0,"display":"—","detail":"Same item on both sides; no rule."},{"value":25,"display":"25.0%","detail":"300 of the 1,200 Pasta sauce baskets also contain Parmesan (Parmesan is in 6.0% of baskets)."},{"value":41.7,"display":"41.7%","detail":"500 of the 1,200 Pasta sauce baskets also contain Milk (Milk is in 40.0% of baskets)."}],[{"value":60,"display":"60.0%","detail":"360 of the 600 Parmesan baskets also contain Pasta (Pasta is in 15.0% of baskets)."},{"value":50,"display":"50.0%","detail":"300 of the 600 Parmesan baskets also contain Pasta sauce (Pasta sauce is in 12.0% of baskets)."},{"value":0,"display":"—","detail":"Same item on both sides; no rule."},{"value":43.3,"display":"43.3%","detail":"260 of the 600 Parmesan baskets also contain Milk (Milk is in 40.0% of baskets)."}],[{"value":16,"display":"16.0%","detail":"640 of the 4,000 Milk baskets also contain Pasta (Pasta is in 15.0% of baskets)."},{"value":12.5,"display":"12.5%","detail":"500 of the 4,000 Milk baskets also contain Pasta sauce (Pasta sauce is in 12.0% of baskets)."},{"value":6.5,"display":"6.5%","detail":"260 of the 4,000 Milk baskets also contain Parmesan (Parmesan is in 6.0% of baskets)."},{"value":0,"display":"—","detail":"Same item on both sides; no rule."}]], summaryReadout: { label: "Pasta → Milk confidence", value: "42.7%" } },
        { id: "lift", label: "Lift", cells: [[{"value":0,"display":"—","detail":"Same item on both sides; no rule."},{"value":4.44,"display":"4.44","detail":"Confidence 53.3% ÷ Pasta sauce support 12.0% = 4.44: genuine affinity."},{"value":4,"display":"4.00","detail":"Confidence 24.0% ÷ Parmesan support 6.0% = 4.00: genuine affinity."},{"value":1.07,"display":"1.07","detail":"Confidence 42.7% ÷ Milk support 40.0% = 1.07: close to independence."}],[{"value":4.44,"display":"4.44","detail":"Confidence 66.7% ÷ Pasta support 15.0% = 4.44: genuine affinity."},{"value":0,"display":"—","detail":"Same item on both sides; no rule."},{"value":4.17,"display":"4.17","detail":"Confidence 25.0% ÷ Parmesan support 6.0% = 4.17: genuine affinity."},{"value":1.04,"display":"1.04","detail":"Confidence 41.7% ÷ Milk support 40.0% = 1.04: close to independence."}],[{"value":4,"display":"4.00","detail":"Confidence 60.0% ÷ Pasta support 15.0% = 4.00: genuine affinity."},{"value":4.17,"display":"4.17","detail":"Confidence 50.0% ÷ Pasta sauce support 12.0% = 4.17: genuine affinity."},{"value":0,"display":"—","detail":"Same item on both sides; no rule."},{"value":1.08,"display":"1.08","detail":"Confidence 43.3% ÷ Milk support 40.0% = 1.08: close to independence."}],[{"value":1.07,"display":"1.07","detail":"Confidence 16.0% ÷ Pasta support 15.0% = 1.07: close to independence."},{"value":1.04,"display":"1.04","detail":"Confidence 12.5% ÷ Pasta sauce support 12.0% = 1.04: close to independence."},{"value":1.08,"display":"1.08","detail":"Confidence 6.5% ÷ Parmesan support 6.0% = 1.08: close to independence."},{"value":0,"display":"—","detail":"Same item on both sides; no rule."}]], summaryReadout: { label: "Pasta → Milk lift", value: "1.07, near independence" } }
      ]
    }
  },
  {
    slug: "sell-through-rate-weeks-supply",
    term: "Sell-Through Rate & Weeks of Supply (WOS)",
    aka: ["sell-through", "STR", "weeks of supply", "WOS", "weeks of cover"],
    domain: "ecommerce-retail-marketing-analytics",
    short: "Sell-through is units sold ÷ units available; weeks of supply is on-hand ÷ expected weekly sales.",
    definition: "Sell-through rate is units sold during a period divided by units available (beginning on-hand plus receipts), the core health metric for seasonal and fashion buys. Weeks of supply divides current on-hand by expected weekly unit sales, telling planners how long stock will last and when to reorder, transfer or mark down. Both read recorded sales, which are capped by stock, so a high sell-through can mean the buy was too shallow and demand was lost, while a low one signals excess that will need markdowns.",
    voiceLineage: {
      primaryVoice: "Rob Hyndman · Retail Inventory",
      voiceId: "rob-hyndman",
      traditionNote: "Fits forecasting practice for inventory, where sales are a censored view of demand and stock metrics should be read against a demand forecast and its uncertainty."
    },
    typicalValues: [
      "Sell-through % = units sold ÷ (beginning on-hand + receipts) for the period.",
      "WOS = on-hand ÷ forecast weekly unit sales; trailing averages overstate cover on a ramping item and understate it on a declining one.",
      "Read sell-through next to stockout rate or lost-sales estimates, since 100% sell-through usually means demand was cut off."
    ],
    implementationNotes: [
      "Build a weekly inventory snapshot (SKU × location × week) with on-hand, receipts and units sold, treating on-hand as semi-additive across time.",
      "Compute season-to-date sell-through by style and size and WOS from a forward forecast, not trailing sales.",
      "Flag styles with sell-through above plan and low WOS for reorder or transfer, and styles below plan with high WOS for markdown review.",
      "Estimate lost sales on sold-out weeks (censored demand) before judging whether the buy depth was right."
    ],
    antiPatterns: [
      "Summing on-hand inventory across weeks as if it were additive.",
      "Celebrating 100% sell-through without checking for stockouts and lost sales.",
      "Computing WOS from last week's sales during a promotion spike.",
      "Measuring sell-through on receipts only, ignoring beginning inventory."
    ],
    triggerPhrases: [
      "how fast is this selling",
      "do we have too much stock",
      "weeks of cover",
      "sell-through by style",
      "when will we run out",
      "inventory health"
    ],
    companionTerms: ["stockout-censored-demand", "periodic-snapshot-fact"],
    relatedTerms: ["semi-additive-facts", "intermittent-demand-croston", "quantile-forecasting-pinball", "hierarchical-reconciliation"],
    promptRule: "Report sell-through on beginning stock plus receipts and weeks of supply on forecast demand, read alongside stockout and lost-sales estimates.",
    promptAvoid: "high sell-through read as success without checking for stockouts.",
    demoConfig: {
      archetype: "curve-slider-sim",
      caption: "Season demand averages 100 units. Buying 110 sells about 92 (84% sell-through) with a 37% chance of selling out; buying 150 sells 99 but sell-through drops to 66% and the rest needs markdown. Buying 80 sells through 94% but loses 25 units.",
      xLabel: "Units bought for the season",
      yLabel: "Units",
      xRange: [40, 200],
      yRange: [0, 140],
      formulaId: "censored-sales",
      sliders: [
        { id: "stock", label: "Units bought", min: 40, max: 200, step: 5, defaultValue: 110 },
        { id: "cv", label: "Demand uncertainty (CV)", min: 10, max: 60, step: 5, defaultValue: 30, unit: "%" }
      ],
      presets: [
        { label: "Buy shallow (80)", values: { stock: 80, cv: 30 } },
        { label: "Buy to mean (100)", values: { stock: 100, cv: 30 } },
        { label: "Buy deep (150)", values: { stock: 150, cv: 30 } }
      ],
      readouts: [
        { id: "expectedSales", label: "Expected units sold" },
        { id: "stockoutRate", label: "Chance of selling out", unit: "%" },
        { id: "lostSales", label: "Expected lost sales (units)" }
      ]
    }
  },
  {
    slug: "gmroi-inventory-productivity",
    term: "GMROI (Gross Margin Return on Inventory Investment)",
    aka: ["GMROI", "inventory productivity", "margin return on inventory", "GM dollars per inventory dollar"],
    domain: "ecommerce-retail-marketing-analytics",
    short: "Gross margin dollars earned per dollar of average inventory at cost; rich margins with slow turns can still return little.",
    definition: "GMROI divides annual gross margin dollars by average inventory at cost, measuring how hard each inventory dollar works. It equals GM% ÷ (1 − GM%) × inventory turns at cost, so a category with a rich margin but slow turns can return less than a thin-margin, fast-turning one. The denominator must be an average across the year (commonly 13 month-end points) because a single post-season snapshot catches inventory at its low and overstates turns and GMROI.",
    voiceLineage: {
      primaryVoice: "Peter Fader · Retail Merchandising",
      voiceId: "peter-fader",
      traditionNote: "Comes from retail merchandising finance, which judges assortment by profit earned on the capital tied up in stock, in the same value-over-volume spirit as customer-centric analytics."
    },
    typicalValues: [
      "GMROI = gross margin $ ÷ average inventory at cost = GM% ÷ (1 − GM%) × turns at cost.",
      "Average inventory: 13-point (opening plus 12 month-ends) or weekly average, never a single period-end snapshot.",
      "Compare categories against an internal hurdle (for example the company average) rather than a universal benchmark."
    ],
    implementationNotes: [
      "Compute gross margin dollars from net sales minus COGS for the trailing 12 months per category.",
      "Average inventory at cost across 13 month-end snapshots (or weekly snapshots) from the inventory periodic snapshot.",
      "Rank categories by GMROI and by turns, then review low-GMROI categories for depth cuts, faster markdowns or vendor terms.",
      "Recompute with the same basis each period so trend changes are real."
    ],
    antiPatterns: [
      "Using year-end inventory as the denominator when stock is at its seasonal low.",
      "Mixing retail-value inventory with cost-based margin.",
      "Ranking categories on gross margin % alone and expanding slow-turning ones.",
      "Comparing a seasonal category's partial-year GMROI with full-year figures."
    ],
    triggerPhrases: [
      "which categories earn the most on inventory",
      "inventory productivity",
      "is this category worth the stock",
      "margin vs turns",
      "GMROI by category",
      "where is cash tied up in inventory"
    ],
    companionTerms: ["periodic-snapshot-fact", "semi-additive-facts"],
    relatedTerms: ["simpsons-paradox", "metric-registry", "table-grain", "survivorship-bias"],
    promptRule: "Compute GMROI on trailing-year gross margin over 13-point average inventory at cost, and read it with margin and turns.",
    promptAvoid: "GMROI on a period-end inventory snapshot.",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "Fine jewelry has a 60% margin but turns once a year, so GMROI is 1.50, below the 2.0 hurdle. Switch to the year-end snapshot basis: post-season inventory is low, turns inflate and the problem disappears (2.40).",
      rowLabels: ["Fine jewelry", "Outerwear", "Denim", "Tees", "Accessories"],
      colLabels: ["Gross margin %", "Turns at cost", "GMROI"],
      colorScale: "status",
      modes: [
        { id: "average", label: "13-point average inventory", cells: [[{"value":60,"display":"60.0%","detail":"Gross margin 60% of net sales; identical under either inventory basis.","state":"active"},{"value":1,"display":"1.00x","detail":"COGS ÷ 13-point average inventory at cost (12 month-ends plus the opening balance).","state":"active"},{"value":1.5,"display":"1.50","detail":"GM% ÷ (1 − GM%) × turns = 60/40 × 1.00 = 1.50: gross margin dollars earned for each dollar of inventory at cost.","state":"warn"}],[{"value":55,"display":"55.0%","detail":"Gross margin 55% of net sales; identical under either inventory basis.","state":"active"},{"value":2,"display":"2.00x","detail":"COGS ÷ 13-point average inventory at cost (12 month-ends plus the opening balance).","state":"active"},{"value":2.44,"display":"2.44","detail":"GM% ÷ (1 − GM%) × turns = 55/45 × 2.00 = 2.44: gross margin dollars earned for each dollar of inventory at cost.","state":"active"}],[{"value":50,"display":"50.0%","detail":"Gross margin 50% of net sales; identical under either inventory basis.","state":"active"},{"value":3.5,"display":"3.50x","detail":"COGS ÷ 13-point average inventory at cost (12 month-ends plus the opening balance).","state":"active"},{"value":3.5,"display":"3.50","detail":"GM% ÷ (1 − GM%) × turns = 50/50 × 3.50 = 3.50: gross margin dollars earned for each dollar of inventory at cost.","state":"active"}],[{"value":45,"display":"45.0%","detail":"Gross margin 45% of net sales; identical under either inventory basis.","state":"active"},{"value":5,"display":"5.00x","detail":"COGS ÷ 13-point average inventory at cost (12 month-ends plus the opening balance).","state":"active"},{"value":4.09,"display":"4.09","detail":"GM% ÷ (1 − GM%) × turns = 45/55 × 5.00 = 4.09: gross margin dollars earned for each dollar of inventory at cost.","state":"active"}],[{"value":65,"display":"65.0%","detail":"Gross margin 65% of net sales; identical under either inventory basis.","state":"active"},{"value":1.5,"display":"1.50x","detail":"COGS ÷ 13-point average inventory at cost (12 month-ends plus the opening balance).","state":"active"},{"value":2.79,"display":"2.79","detail":"GM% ÷ (1 − GM%) × turns = 65/35 × 1.50 = 2.79: gross margin dollars earned for each dollar of inventory at cost.","state":"active"}]], summaryReadout: { label: "Categories below GMROI 2.0", value: "1 of 5 (Fine jewelry)" } },
        { id: "snapshot", label: "Year-end snapshot", cells: [[{"value":60,"display":"60.0%","detail":"Gross margin 60% of net sales; identical under either inventory basis.","state":"active"},{"value":1.6,"display":"1.60x","detail":"COGS ÷ year-end inventory, which sits at 62.5% of the 13-point average after the season.","state":"active"},{"value":2.4,"display":"2.40","detail":"GM% ÷ (1 − GM%) × turns = 60/40 × 1.60 = 2.40: gross margin dollars earned for each dollar of inventory at cost.","state":"active"}],[{"value":55,"display":"55.0%","detail":"Gross margin 55% of net sales; identical under either inventory basis.","state":"active"},{"value":4,"display":"4.00x","detail":"COGS ÷ year-end inventory, which sits at 50% of the 13-point average after the season.","state":"active"},{"value":4.89,"display":"4.89","detail":"GM% ÷ (1 − GM%) × turns = 55/45 × 4.00 = 4.89: gross margin dollars earned for each dollar of inventory at cost.","state":"active"}],[{"value":50,"display":"50.0%","detail":"Gross margin 50% of net sales; identical under either inventory basis.","state":"active"},{"value":3.89,"display":"3.89x","detail":"COGS ÷ year-end inventory, which sits at 90% of the 13-point average after the season.","state":"active"},{"value":3.89,"display":"3.89","detail":"GM% ÷ (1 − GM%) × turns = 50/50 × 3.89 = 3.89: gross margin dollars earned for each dollar of inventory at cost.","state":"active"}],[{"value":45,"display":"45.0%","detail":"Gross margin 45% of net sales; identical under either inventory basis.","state":"active"},{"value":5,"display":"5.00x","detail":"COGS ÷ year-end inventory, which sits at 100% of the 13-point average after the season.","state":"active"},{"value":4.09,"display":"4.09","detail":"GM% ÷ (1 − GM%) × turns = 45/55 × 5.00 = 4.09: gross margin dollars earned for each dollar of inventory at cost.","state":"active"}],[{"value":65,"display":"65.0%","detail":"Gross margin 65% of net sales; identical under either inventory basis.","state":"active"},{"value":2,"display":"2.00x","detail":"COGS ÷ year-end inventory, which sits at 75% of the 13-point average after the season.","state":"active"},{"value":3.71,"display":"3.71","detail":"GM% ÷ (1 − GM%) × turns = 65/35 × 2.00 = 3.71: gross margin dollars earned for each dollar of inventory at cost.","state":"active"}]], summaryReadout: { label: "Categories below GMROI 2.0", value: "0 of 5: the snapshot hides it" } }
      ]
    }
  },
  {
    slug: "safety-stock-reorder-point",
    term: "Safety Stock, Lead Time & Reorder Point",
    aka: ["safety stock", "reorder point", "ROP", "cycle service level", "lead-time demand"],
    domain: "ecommerce-retail-marketing-analytics",
    short: "Reorder when stock hits expected lead-time demand plus a buffer sized by demand uncertainty and the target service level.",
    definition: "The reorder point is the stock level that triggers a replenishment order: expected demand over the lead time plus safety stock. Safety stock covers uncertainty in lead-time demand, z × σ_LT for a target cycle service level, where σ_LT grows with the square root of lead time and also absorbs lead-time variability. Equivalently, the reorder point is a quantile forecast of lead-time demand, so it is only as good as the forecast's error distribution, and it should be set per SKU from that distribution, not as a flat number of weeks.",
    voiceLineage: {
      primaryVoice: "Rob Hyndman · Inventory Optimization",
      voiceId: "rob-hyndman",
      traditionNote: "Comes from inventory theory as seen through probabilistic forecasting, where a reorder point is a chosen quantile of the lead-time demand distribution and safety stock is its distance above the mean."
    },
    typicalValues: [
      "ROP = d̄ × L + SS; with demand uncertainty only, SS = z × σ_d × √L.",
      "With lead-time variability: SS = z × √(L × σ_d² + d̄² × σ_L²).",
      "z by cycle service level: 1.28 (90%), 1.645 (95%), 2.05 (98%), 2.33 (99%).",
      "Cycle service level (no stockout per cycle) is not fill rate (share of demand served); a 95% cycle level usually gives a higher fill rate."
    ],
    implementationNotes: [
      "Estimate σ from forecast errors over the lead time (or from a quantile forecast), not from raw demand variance around a flat mean.",
      "Measure actual supplier lead times and their variability from purchase-order receipts.",
      "Set the service target per ABC–XYZ class and compute ROP per SKU and location.",
      "Back-test the policy on history: simulated stockout rate and average on-hand at the chosen ROP."
    ],
    antiPatterns: [
      "Setting safety stock as a flat 2 weeks of sales for every SKU.",
      "Using the variance of demand around its mean instead of forecast error variance.",
      "Ignoring lead-time variability from unreliable suppliers.",
      "Applying the normal z formula to intermittent, zero-heavy demand."
    ],
    triggerPhrases: [
      "how much safety stock",
      "when should we reorder",
      "reorder point",
      "we keep running out",
      "service level target",
      "lead time buffer"
    ],
    companionTerms: ["quantile-forecasting-pinball", "prediction-interval", "stockout-censored-demand"],
    relatedTerms: ["intermittent-demand-croston", "conformal-prediction-intervals", "forecast-bias-tracking-signal", "crps-probabilistic-scoring"],
    promptRule: "Set reorder points per SKU as a service-level quantile of lead-time demand built from forecast error and lead-time variability.",
    promptAvoid: "flat weeks-of-cover safety stock for every SKU.",
    demoConfig: {
      archetype: "curve-slider-sim",
      caption: "Lead-time demand averages 800 units (σ 120). A reorder point at the mean gives 50% cycle service; 95% needs 997, so safety stock is 197 units. With an erratic supplier (σ 200) the same 1,000 units covers only 84%.",
      xLabel: "Reorder point (units)",
      yLabel: "Expected pinball cost (units)",
      xRange: [400, 1200],
      yRange: [0, 420],
      formulaId: "pinball-quantile",
      sliders: [
        { id: "forecast", label: "Your reorder point", min: 400, max: 1200, step: 10, defaultValue: 800 },
        { id: "tau", label: "Target cycle service level τ", min: 0.5, max: 0.99, step: 0.01, defaultValue: 0.95 },
        { id: "sigma", label: "Lead-time demand σ (weekly σ × √L)", min: 40, max: 240, step: 10, defaultValue: 120 },
        { id: "mu", label: "Mean lead-time demand", min: 400, max: 1000, step: 20, defaultValue: 800 }
      ],
      presets: [
        { label: "ROP at mean demand", values: { forecast: 800, tau: 0.95, sigma: 120, mu: 800 } },
        { label: "ROP 1,000", values: { forecast: 1000, tau: 0.95, sigma: 120, mu: 800 } },
        { label: "Erratic supplier", values: { forecast: 1000, tau: 0.95, sigma: 200, mu: 800 } }
      ],
      readouts: [
        { id: "optimalForecast", label: "Reorder point for τ (μ + zσ)" },
        { id: "serviceLevel", label: "Cycle service of your reorder point", unit: "%" },
        { id: "lossAtForecast", label: "Expected pinball cost at your point" }
      ]
    }
  },
  {
    slug: "abc-xyz-sku-classification",
    term: "ABC–XYZ SKU Inventory Classification",
    aka: ["ABC analysis", "XYZ analysis", "ABC-XYZ matrix", "SKU segmentation for inventory"],
    domain: "ecommerce-retail-marketing-analytics",
    short: "Classifies SKUs by value share (ABC) and demand variability (XYZ) to set service levels and planning methods per cell.",
    definition: "ABC classification ranks SKUs by cumulative share of revenue or margin, so A items are the few that drive most value, B the middle and C the long tail. XYZ classification ranks the same SKUs by demand variability, usually the coefficient of variation of period demand or of forecast error, from steady X through fluctuating Y to erratic Z. Crossing the two gives nine cells with different policies: automated forecasting and tight safety stock for AX, judgment and higher buffers for AZ, and lean stocking or make-to-order for CZ.",
    voiceLineage: {
      primaryVoice: "Rob Hyndman · Retail Inventory",
      voiceId: "rob-hyndman",
      traditionNote: "Pairs Pareto-style value ranking from inventory management with forecastability measures from time-series practice, so planning effort and buffers follow both value and predictability."
    },
    typicalValues: [
      "ABC cut-offs by cumulative revenue share: A to about 80%, B to about 95%, C the rest.",
      "XYZ by coefficient of variation of weekly or monthly demand: X < 0.5, Y 0.5–1.0, Z > 1.0 (calibrate to your data).",
      "Reclassify quarterly and use margin or contribution instead of revenue when promotions distort value."
    ],
    implementationNotes: [
      "Aggregate 52 weeks of net sales and units per SKU, rank by value and assign ABC by cumulative share.",
      "Compute CV of weekly demand (or of forecast residuals for trending or seasonal items) and assign XYZ.",
      "Attach a policy table per cell: service level, forecasting method (statistical vs judgmental vs intermittent), review frequency.",
      "Track class migration between quarters so new and declining SKUs are not stuck in the wrong policy."
    ],
    antiPatterns: [
      "Using raw demand CV for seasonal items, which labels predictable seasonality as erratic.",
      "Applying the same 98% service target to every class.",
      "Classifying new SKUs on a few weeks of history.",
      "Ranking ABC on units rather than value."
    ],
    triggerPhrases: [
      "which SKUs matter most",
      "segment our inventory",
      "service level by product",
      "ABC analysis",
      "how to manage the long tail of SKUs",
      "prioritize planning effort"
    ],
    companionTerms: ["intermittent-demand-croston", "rfm-segmentation"],
    relatedTerms: ["mean-vs-median-skewed", "cold-start-new-product-forecast", "quantile-forecasting-pinball", "hierarchical-reconciliation"],
    promptRule: "Segment SKUs by value share and demand variability and assign service levels and forecasting methods per ABC–XYZ cell.",
    promptAvoid: "one service level and forecasting method for every SKU.",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "2,000 SKUs: A items are 15% of the range but 80% of revenue, while the CZ corner holds 650 SKUs (32.5%) for 2.5% of revenue. Switch to the policy mode to see service targets follow value and variability.",
      rowLabels: ["A (top 80% of revenue)", "B (next 15%)", "C (last 5%)"],
      colLabels: ["X (CV < 0.5)", "Y (CV 0.5–1.0)", "Z (CV > 1.0)"],
      colorScale: "sequential",
      modes: [
        {
          id: "sku-count",
          label: "SKU count",
          cells: [
            [
              { value: 80, display: "80", detail: "Steady high-value SKUs: 4.0% of the range." },
              { value: 140, display: "140", detail: "High-value SKUs with seasonal or promo-driven swings: 7.0% of the range." },
              { value: 80, display: "80", detail: "High-value but erratic: launches, fashion bets, lumpy B2B orders. 4.0% of the range." }
            ],
            [
              { value: 120, display: "120", detail: "Mid-value steady sellers: 6.0% of the range." },
              { value: 220, display: "220", detail: "Mid-value, fluctuating: 11.0% of the range." },
              { value: 160, display: "160", detail: "Mid-value, erratic: 8.0% of the range." }
            ],
            [
              { value: 150, display: "150", detail: "Low-value steady basics: 7.5% of the range." },
              { value: 400, display: "400", detail: "Low-value, fluctuating: 20.0% of the range." },
              { value: 650, display: "650", detail: "Low-value, erratic long tail: 32.5% of the range." }
            ]
          ],
          summaryReadout: { label: "CZ long-tail SKUs", value: "650 of 2,000 (32.5%)" }
        },
        {
          id: "revenue-share",
          label: "Revenue share",
          cells: [
            [
              { value: 34, display: "34.0%", detail: "80 SKUs earn 34% of revenue: automate forecasting and replenishment." },
              { value: 32, display: "32.0%", detail: "140 SKUs earn 32%: model seasonality and promotions explicitly." },
              { value: 14, display: "14.0%", detail: "80 SKUs earn 14%: forecast with judgment and higher buffers." }
            ],
            [
              { value: 4, display: "4.0%", detail: "120 SKUs earn 4% of revenue." },
              { value: 6.5, display: "6.5%", detail: "220 SKUs earn 6.5% of revenue." },
              { value: 4.5, display: "4.5%", detail: "160 SKUs earn 4.5% of revenue." }
            ],
            [
              { value: 0.8, display: "0.8%", detail: "150 SKUs earn 0.8% of revenue." },
              { value: 1.7, display: "1.7%", detail: "400 SKUs earn 1.7% of revenue." },
              { value: 2.5, display: "2.5%", detail: "650 SKUs earn 2.5% of revenue: candidates for rationalization or make-to-order." }
            ]
          ],
          summaryReadout: { label: "A-class share of revenue", value: "80% from 300 SKUs" }
        },
        {
          id: "policy",
          label: "Service target",
          cells: [
            [
              { value: 98, display: "98%", detail: "Automated statistical forecast, frequent review, tight safety stock." },
              { value: 97, display: "97%", detail: "Seasonal and promo-aware forecast, higher buffer before peaks." },
              { value: 95, display: "95%", detail: "Planner judgment, scenario buffers, close supplier collaboration." }
            ],
            [
              { value: 96, display: "96%", detail: "Automated forecast, standard review cycle." },
              { value: 95, display: "95%", detail: "Statistical forecast with periodic planner checks." },
              { value: 92, display: "92%", detail: "Intermittent-demand method, moderate buffer." }
            ],
            [
              { value: 94, display: "94%", detail: "Min-max replenishment, infrequent review." },
              { value: 90, display: "90%", detail: "Simple rules, accept occasional stockouts." },
              { value: 85, display: "85%", detail: "Lean stock, central warehouse only, or make-to-order." }
            ]
          ],
          summaryReadout: { label: "Service target range", value: "85% (CZ) to 98% (AX)" }
        }
      ]
    }
  },
  {
    slug: "markdown-optimization-clearance",
    term: "Markdown Optimization & Salvage Margin",
    aka: ["markdown optimization", "clearance pricing", "salvage value", "markdown cadence", "end-of-season clearance"],
    domain: "ecommerce-retail-marketing-analytics",
    short: "Choosing when and how deeply to mark down aging stock to maximize total margin, including what leftovers fetch at salvage.",
    definition: "Markdown optimization chooses the timing and depth of permanent price reductions on seasonal or aging stock to maximize total margin over the remaining selling window, counting what leftover units fetch at salvage (outlet, liquidator, donation). Too shallow or too late leaves units that must be dumped at salvage; too deep or too early gives away margin on units that would have sold at a higher price. Decisions rest on remaining inventory, weeks left, a price-response estimate per style and the salvage margin, usually re-optimized weekly as sell-through arrives.",
    voiceLineage: {
      primaryVoice: "Peter Fader · Retail Pricing",
      voiceId: "peter-fader",
      traditionNote: "Comes from retail revenue-management practice, which treats seasonal stock as a perishable asset and sets a declining price path that balances sell-through against margin and salvage value."
    },
    typicalValues: [
      "Objective: maximize Σ over remaining weeks of (price − cost) × expected units + leftover units × (salvage value − cost).",
      "Staged cadence (for example 30% → 50% → 70% off) re-evaluated weekly against sell-through to plan.",
      "Salvage value is frequently below cost; include it rather than treating leftover stock as free to clear."
    ],
    implementationNotes: [
      "Track weekly sell-through against plan by style and size and flag styles behind plan with few weeks left.",
      "Estimate markdown response by category from past markdown events, controlling for season week and inventory depth.",
      "Simulate total margin over candidate markdown paths, including salvage, and pick the best path; re-run weekly.",
      "Keep permanent markdowns separate from temporary promotions in pricing data so their responses are not mixed."
    ],
    antiPatterns: [
      "Applying one blanket 40% markdown to every aged style regardless of sell-through.",
      "Waiting until the last two weeks and then needing 70% off.",
      "Measuring success by units cleared instead of total margin including salvage.",
      "Ignoring broken size runs, which sell poorly at any price."
    ],
    triggerPhrases: [
      "when should we mark down",
      "how deep should the discount be",
      "clear end of season stock",
      "too much inventory left",
      "markdown strategy",
      "liquidate or discount"
    ],
    companionTerms: ["stockout-censored-demand", "quantile-forecasting-pinball"],
    relatedTerms: ["cold-start-new-product-forecast", "exogenous-regressors-arimax", "survivorship-bias", "selection-bias-truncation"],
    promptRule: "Choose markdown timing and depth by simulating total margin over the remaining weeks, including salvage value for leftover units.",
    promptAvoid: "blanket markdowns judged by units cleared.",
    demoConfig: {
      archetype: "curve-slider-sim",
      caption: "Clearance responds to depth as an S-curve: the midpoint is 30% off and reaching 90% of the clearable ceiling takes 44.6% off. Deeper cuts give margin away on units that would clear anyway; salvage the remainder instead.",
      xLabel: "Markdown depth (% off)",
      yLabel: "Remaining units cleared by season end (%)",
      xRange: [0, 70],
      yRange: [0, 100],
      formulaId: "sigmoid-response",
      sliders: [
        { id: "midpoint", label: "Depth that clears half the ceiling", min: 10, max: 50, step: 5, defaultValue: 30, unit: "%" },
        { id: "steepness", label: "Response steepness", min: 0.05, max: 0.4, step: 0.01, defaultValue: 0.15 },
        { id: "ceiling", label: "Clearable before season end", min: 60, max: 100, step: 5, defaultValue: 95, unit: "%" }
      ],
      presets: [
        { label: "Typical style", values: { midpoint: 30, steepness: 0.15, ceiling: 95 } },
        { label: "Bargain-sensitive", values: { midpoint: 20, steepness: 0.15, ceiling: 95 } },
        { label: "Full-price loyal", values: { midpoint: 45, steepness: 0.1, ceiling: 95 } }
      ],
      readouts: [
        { id: "x90", label: "Depth to reach 90% of the ceiling", unit: "%" },
        { id: "slopeAtMid", label: "Extra clearance per point of markdown at the midpoint", unit: "pts" }
      ]
    }
  },
  {
    slug: "comparable-store-sales-comp",
    term: "Comparable Store Sales (Comp / Same-Store Growth)",
    aka: ["comps", "same-store sales", "like-for-like sales", "LFL growth", "comp store base"],
    domain: "ecommerce-retail-marketing-analytics",
    short: "Year-over-year sales growth for stores open and fully operating in both periods, excluding growth from new doors.",
    definition: "Comparable store sales growth measures year-over-year change only for stores (or channels) that were fully operating in both periods, stripping out growth bought by opening new doors. A store typically enters the comp base after 12–14 full months of operation, stores closed for remodels, relocations or disasters are excluded for the affected weeks, and fiscal calendars are aligned (52/53-week years, shifted holidays) so the same weeks are compared. Retailers that include e-commerce in comps must state how online sales map to stores, because ship-from-store and BOPIS move sales between channels without any change in demand.",
    voiceLineage: {
      primaryVoice: "Peter Fader · Retail Analytics",
      voiceId: "peter-fader",
      traditionNote: "Comes from retail financial reporting, which separates organic growth of the existing store base from growth bought through new openings and judges productivity on like-for-like comparisons."
    },
    typicalValues: [
      "Eligibility: open 12–14 full fiscal months before the comparison period starts; definitions vary by retailer, so state yours.",
      "Exclude stores closed or substantially remodeled for the affected weeks, and restate last year for 53-week years.",
      "Comp growth ≈ transaction count change combined with average ticket change; report both components."
    ],
    implementationNotes: [
      "Keep a store dimension with open date, close date, remodel windows and a comp-eligibility flag per fiscal week (SCD Type 2 if the rule changes).",
      "Compute this year and last year on a retail 4-5-4 calendar so weeks align, restating last year in 53-week years.",
      "Join sales to the eligibility flag at store-week grain and aggregate only store-weeks eligible in both years.",
      "Decompose comp into transactions and average ticket, and show the non-comp contribution separately."
    ],
    antiPatterns: [
      "Reporting total sales growth as comp growth while new stores ramp up.",
      "Comparing calendar months across years with different weekday mixes or holiday timing.",
      "Leaving remodel-closed stores in the base and reporting a comp decline.",
      "Changing the comp definition between quarters without restating history."
    ],
    triggerPhrases: [
      "same store sales",
      "comp sales growth",
      "like for like",
      "are existing stores growing",
      "growth excluding new stores",
      "comps this quarter"
    ],
    companionTerms: ["calendar-effects-trading-days", "scd-type-2", "conformed-dimension"],
    relatedTerms: ["simpsons-paradox", "survivorship-bias", "date-spine-gap-filling", "metric-registry"],
    promptRule: "Compute comp sales only on store-weeks eligible in both years, on an aligned fiscal calendar, and state the eligibility rule.",
    promptAvoid: "total sales growth labeled as comp growth.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "Q3 sales ($k), this year vs last. Total growth is 19.9%, mostly two new stores. The comp base (open 13+ months, no closures) grew 2.9%; keeping the remodel-closed store in the base would show −5.6%.",
      leftTable: {
        name: "store_sales",
        columns: ["store_id", "opened", "weeks_closed_ty", "sales_ly_k", "sales_ty_k"],
        rows: [
          ["S01", "2018-03-01", 0, 1200, 1260],
          ["S02", "2019-08-15", 0, 950, 912],
          ["S03", "2021-05-01", 0, 800, 864],
          ["S04", "2025-09-15", 0, 140, 620],
          ["S05", "2026-02-01", 0, 0, 480],
          ["S06", "2016-04-01", 6, 700, 410]
        ]
      },
      modes: [
        {
          id: "eligibility",
          label: "Comp eligibility",
          sqlSnippet: "SELECT store_id,\n  CASE WHEN opened > '2025-07-01' THEN 'new: non-comp'\n       WHEN weeks_closed_ty > 0 THEN 'closed: excluded'\n       ELSE 'comp' END AS comp_status\nFROM store_sales\nORDER BY store_id;",
          outputColumns: ["store_id", "comp_status"],
          outputRows: [
            ["S01", "comp"],
            ["S02", "comp"],
            ["S03", "comp"],
            ["S04", "new: non-comp"],
            ["S05", "new: non-comp"],
            ["S06", "closed: excluded"]
          ],
          status: "ok",
          metricReadout: { label: "Stores in the comp base", value: "3 of 6" },
          highlightRows: [3, 4, 5]
        },
        {
          id: "total",
          label: "Total growth",
          sqlSnippet: "SELECT SUM(sales_ly_k) AS ly_k, SUM(sales_ty_k) AS ty_k,\n  ROUND(100.0 * (SUM(sales_ty_k) - SUM(sales_ly_k)) / SUM(sales_ly_k), 1) AS growth_pct\nFROM store_sales;",
          outputColumns: ["ly_k", "ty_k", "growth_pct"],
          outputRows: [[3790, 4546, 19.9]],
          status: "error",
          metricReadout: { label: "Growth reported as comp", value: "+19.9%", delta: "new stores add $1,100k of non-comp sales" },
          highlightRows: [0]
        },
        {
          id: "comp",
          label: "Comp base",
          sqlSnippet: "SELECT SUM(sales_ly_k) AS ly_k, SUM(sales_ty_k) AS ty_k,\n  ROUND(100.0 * (SUM(sales_ty_k) - SUM(sales_ly_k)) / SUM(sales_ly_k), 1) AS growth_pct\nFROM store_sales\nWHERE opened <= '2025-07-01' AND weeks_closed_ty = 0;",
          outputColumns: ["ly_k", "ty_k", "growth_pct"],
          outputRows: [[2950, 3036, 2.9]],
          status: "ok",
          metricReadout: { label: "Comp sales growth", value: "+2.9%" },
          highlightRows: [0]
        },
        {
          id: "closures-kept",
          label: "Closures kept in base",
          sqlSnippet: "SELECT SUM(sales_ly_k) AS ly_k, SUM(sales_ty_k) AS ty_k,\n  ROUND(100.0 * (SUM(sales_ty_k) - SUM(sales_ly_k)) / SUM(sales_ly_k), 1) AS growth_pct\nFROM store_sales\nWHERE opened <= '2025-07-01';",
          outputColumns: ["ly_k", "ty_k", "growth_pct"],
          outputRows: [[3650, 3446, -5.6]],
          status: "warn",
          metricReadout: { label: "Comp with remodel closure", value: "−5.6%", delta: "S06 was closed 6 weeks this year" },
          highlightRows: [0]
        }
      ]
    }
  },
  {
    slug: "omnichannel-bopis-attribution",
    term: "Omnichannel Attribution (Online-to-Store & BOPIS)",
    aka: ["BOPIS attribution", "online-to-offline attribution", "ROPO", "store visit attribution", "omnichannel measurement"],
    domain: "ecommerce-retail-marketing-analytics",
    short: "Credits marketing with sales wherever they complete (shipped, pickup or in store), with one owning record per order.",
    definition: "Omnichannel attribution credits marketing with sales wherever they complete: shipped web orders, buy-online-pickup-in-store (BOPIS), ship-from-store and store purchases by customers who researched online. Store sales link to media only through an identity (loyalty ID, login, consented payment token) or through geo-level experiments, so web-only measurement undercounts digital media for retailers with stores. The opposite error is common too: a BOPIS order recorded as an online order and again as a store sale double counts demand unless each order carries one demand channel and a separate fulfillment channel.",
    voiceLineage: {
      primaryVoice: "Byron Sharp · Retail Analytics",
      voiceId: "sharp-binet",
      traditionNote: "Extends the marketing-science view that advertising works on total brand sales, not just the trackable channel, to retailers whose customers research in one channel and buy or collect in another."
    },
    typicalValues: [
      "Model each order with a demand channel (where it was placed) and a fulfillment channel (ship, BOPIS, ship-from-store), never one overloaded channel field.",
      "The identity match rate (share of store sales tied to a known customer) caps person-level store attribution; publish it with every result.",
      "Validate online-to-store effects with geo holdouts, since matched-customer analysis misses anonymous buyers."
    ],
    implementationNotes: [
      "Add demand_channel and fulfillment_channel to the order fact and dedupe BOPIS so each order appears once.",
      "Match store transactions to customers via loyalty ID or consented payment tokens and track the match rate by region.",
      "Attribute matched store purchases to media exposure within a stated window and estimate unmatched store impact with geo-lift tests.",
      "Report total sales impact across channels next to web-only results."
    ],
    antiPatterns: [
      "Judging digital media only on shipped web orders for a retailer that sells mostly in stores.",
      "Counting BOPIS orders in both e-commerce and store revenue.",
      "Extrapolating loyalty-matched store lift to all store sales without accounting for match-rate bias.",
      "Crediting store sales from customers who would have shopped anyway, with no holdout."
    ],
    triggerPhrases: [
      "does online advertising drive store sales",
      "BOPIS attribution",
      "online to offline",
      "web ads impact on stores",
      "omnichannel ROI",
      "research online buy in store"
    ],
    companionTerms: ["entity-resolution-mdm", "data-clean-room"],
    relatedTerms: ["fanout-join", "table-grain", "conformed-dimension", "survivorship-bias"],
    promptRule: "Attribute media to shipped, BOPIS and identity-matched store orders with one owning record per order, and confirm store effects with geo tests.",
    promptAvoid: "web-only attribution for store-heavy retailers, or BOPIS counted twice.",
    demoConfig: {
      archetype: "funnel-flow-sankey",
      caption: "Of 6,000 purchases by exposed households, web-only credit is 1,800; adding BOPIS and loyalty-matched store sales gives 3,900. Counting BOPIS as both web and store sales inflates it to 4,800, more than the 4,200 identifiable purchases.",
      modes: [
        {
          id: "web-only",
          label: "Shipped web orders only",
          steps: [
            { label: "Ad-exposed households", count: 100000, pctOfStart: 100 },
            { label: "Purchased in any channel within 14 days", count: 6000, pctOfStart: 6 },
            { label: "Purchase tied to an identity (login or loyalty)", count: 4200, pctOfStart: 4.2 },
            { label: "Orders credited to media", count: 1800, pctOfStart: 1.8, dropoffNote: "BOPIS and store purchases are invisible" }
          ],
          headlineMetric: { label: "Orders credited to media", value: "1,800" }
        },
        {
          id: "omnichannel",
          label: "Omnichannel, one record per order",
          steps: [
            { label: "Ad-exposed households", count: 100000, pctOfStart: 100 },
            { label: "Purchased in any channel within 14 days", count: 6000, pctOfStart: 6 },
            { label: "Purchase tied to an identity (login or loyalty)", count: 4200, pctOfStart: 4.2 },
            { label: "Orders credited to media", count: 3900, pctOfStart: 3.9, dropoffNote: "1,800 shipped + 900 BOPIS + 1,200 loyalty-matched store" }
          ],
          headlineMetric: { label: "Orders credited to media", value: "3,900" }
        },
        {
          id: "double-counted",
          label: "BOPIS counted twice",
          steps: [
            { label: "Ad-exposed households", count: 100000, pctOfStart: 100 },
            { label: "Purchased in any channel within 14 days", count: 6000, pctOfStart: 6 },
            { label: "Purchase tied to an identity (login or loyalty)", count: 4200, pctOfStart: 4.2 },
            { label: "Orders credited to media", count: 4800, pctOfStart: 4.8, dropoffNote: "bug: 900 BOPIS orders appear as web orders and again as store sales" }
          ],
          headlineMetric: { label: "Orders credited to media", value: "4,800 (inflated)" }
        }
      ]
    }
  },
  {
    slug: "paid-search-brand-cannibalization",
    term: "Branded Search Cannibalization",
    aka: ["brand keyword cannibalization", "branded keyword incrementality", "brand bidding test", "paid vs organic brand clicks"],
    domain: "ecommerce-retail-marketing-analytics",
    short: "Brand search ads mostly reach people already looking for you; many clicks would have gone to the organic listing anyway.",
    definition: "Branded search ads target people already searching for the brand, many of whom would have clicked the organic listing just below and bought anyway, so platform-reported conversions overstate what the ads cause. The incremental value is the difference in total (paid plus organic) brand conversions between periods or regions with brand ads on and off, and it depends on whether competitors bid on the brand, how much of the results page the organic listing holds, and offers only the ad can show. Measuring it needs an on/off experiment, commonly a geo split or alternating schedule, because exposure is selected on intent.",
    voiceLineage: {
      primaryVoice: "Ron Kohavi / Les Binet · Performance Marketing",
      voiceId: "kohavi-pearl",
      traditionNote: "Combines controlled-experiment thinking with marketing-effectiveness skepticism about trackable channels, treating brand search clicks as selected on purchase intent rather than caused by the ad."
    },
    typicalValues: [
      "Incremental share = (total brand conversions with ads − without ads) ÷ paid brand conversions with ads; measure it rather than assume it.",
      "Run on/off tests by geo or on an alternating weekly schedule for 4–8 weeks, measuring total paid plus organic brand clicks and orders.",
      "Competitor bidding on your brand changes the answer, so test markets with and without conquesting separately."
    ],
    implementationNotes: [
      "Pull paid and organic brand clicks and orders by geo and day so total brand traffic can be compared.",
      "Pause brand campaigns in randomized geos (or alternate weeks) while holding non-brand search and other media steady.",
      "Estimate the change in total brand conversions and compute incremental CPA as brand spend ÷ incremental conversions.",
      "Repeat the test periodically and whenever competitor bidding changes."
    ],
    antiPatterns: [
      "Reporting brand search ROAS from platform conversions as incremental.",
      "Comparing users who clicked brand ads with those who did not and calling the gap the ad effect.",
      "Pausing brand ads nationally for a week during a promotion and reading the change as causal.",
      "Ignoring that organic clicks absorb most of the lost paid clicks."
    ],
    triggerPhrases: [
      "should we bid on our brand name",
      "brand search ROAS is too good",
      "are brand keywords incremental",
      "turn off brand ads",
      "organic vs paid brand clicks",
      "brand search cannibalization"
    ],
    companionTerms: ["do-calculus-intervention", "switchback-experiment"],
    relatedTerms: ["confounding-backdoor-criterion", "difference-in-differences", "twymans-law", "survivorship-bias"],
    promptRule: "Measure brand search incrementality with geo or schedule on/off tests on total paid plus organic conversions, not platform-attributed ROAS.",
    promptAvoid: "platform brand-search conversions reported as incremental.",
    demoConfig: {
      archetype: "ab-stat-calculator",
      caption: "Heavy users here means high-intent brand searchers. They are 71% of exposed users but 7% of the rest, so exposed users convert 16.5 points more while the ad causes 0.5. Toggle the fixed intent mix to recover the causal lift.",
      calculatorId: "do-intervention",
      sliders: [
        { id: "heavyShare", label: "High-intent brand searchers (% of audience)", min: 10, max: 60, step: 5, defaultValue: 30, unit: "%" },
        { id: "exposureGap", label: "Ad exposure gap, high-intent vs others", min: 0, max: 90, step: 5, defaultValue: 70, unit: "pp" },
        { id: "effect", label: "True incremental lift from brand ads", min: 0, max: 5, step: 0.5, defaultValue: 0.5, unit: "pp" },
        { id: "heavyLift", label: "Conversion gap, high-intent vs others", min: 0, max: 40, step: 5, defaultValue: 25, unit: "pp" }
      ],
      toggles: [{ id: "adjust", label: "Hold the intent mix fixed (what an ads-off test estimates)", defaultChecked: false }],
      verdictLabels: { pass: "Estimate matches the causal lift", fail: "Observed gap is mostly intent, not ad effect" }
    }
  },
  {
    slug: "view-through-vs-click-through",
    term: "View-Through vs. Click-Through Attribution Windows",
    aka: ["view-through attribution", "VTA", "click-through window", "post-view conversions", "lookback window"],
    domain: "ecommerce-retail-marketing-analytics",
    short: "Click and view windows decide which later conversions an ad claims; longer windows and view credit sweep in organic buyers.",
    definition: "Click-through attribution credits conversions that follow an ad click within a lookback window, and view-through attribution also credits conversions by people who only saw (or were served) an impression within a shorter window. Longer windows and view-through credit sweep in conversions that would have happened anyway, especially for retargeting and broad-reach campaigns whose audiences already convert at high base rates. The window is a reporting choice, not a measure of effect, so compare credited conversions with a holdout's incremental conversions before trusting any setting.",
    voiceLineage: {
      primaryVoice: "Les Binet · Paid Media",
      voiceId: "sharp-binet",
      traditionNote: "Reflects the marketing-effectiveness position that impressions can influence buyers without clicks, held against the measurement caution that served impressions correlate with the propensity to buy anyway."
    },
    typicalValues: [
      "A common platform default pairs a 7-day click window with a 1-day view window; some platforms offer 28-day click and 7-day view settings.",
      "View credit should require a viewable impression (display: 50% of pixels in view for 1 second; video: 2 seconds) and exclude users who also clicked.",
      "Calibrate each window: holdout-measured incremental conversions ÷ credited conversions gives its correction factor."
    ],
    implementationNotes: [
      "Store impressions and clicks with timestamps, viewability and user keys so windows can be recomputed instead of trusting platform totals.",
      "Report credited conversions under several click and view windows side by side.",
      "Run a holdout or ghost-ads test to get incremental conversions and derive the credited-to-incremental ratio for each window.",
      "Standardize one window per channel family in reporting and document it in the metric definition."
    ],
    antiPatterns: [
      "Comparing channels whose platforms report under different windows.",
      "Counting view-through conversions from non-viewable or below-the-fold impressions.",
      "Extending windows until a campaign hits its ROAS target.",
      "Summing click and view conversions across platforms that each claim the same order."
    ],
    triggerPhrases: [
      "view through conversions",
      "should we count views",
      "attribution lookback",
      "post view credit",
      "why is display ROAS so high",
      "click vs view attribution"
    ],
    companionTerms: ["funnel-conversion-window", "asof-join"],
    relatedTerms: ["confounding-backdoor-criterion", "survivorship-bias", "twymans-law", "selection-bias-truncation"],
    promptRule: "Report conversions under explicit click and view windows and calibrate each window against holdout-measured incremental conversions.",
    promptAvoid: "long view-through windows treated as ad effect.",
    demoConfig: {
      archetype: "funnel-flow-sankey",
      caption: "500,000 reached users, 10,000 converters, and a holdout showing 1,100 incremental conversions. A 1-day click window credits 900; 28-day click plus 7-day view credits 5,600, over 5× the true effect.",
      modes: [
        {
          id: "click-1d",
          label: "1-day click",
          steps: [
            { label: "Users reached", count: 500000, pctOfStart: 100 },
            { label: "Converted within 28 days, any reason", count: 10000, pctOfStart: 2 },
            { label: "Conversions credited to the campaign", count: 900, pctOfStart: 0.18, dropoffNote: "holdout says 1,100 are incremental" }
          ],
          headlineMetric: { label: "Credited ÷ incremental", value: "0.82x" }
        },
        {
          id: "click-7d",
          label: "7-day click",
          steps: [
            { label: "Users reached", count: 500000, pctOfStart: 100 },
            { label: "Converted within 28 days, any reason", count: 10000, pctOfStart: 2 },
            { label: "Conversions credited to the campaign", count: 1600, pctOfStart: 0.32, dropoffNote: "holdout says 1,100 are incremental" }
          ],
          headlineMetric: { label: "Credited ÷ incremental", value: "1.45x" }
        },
        {
          id: "click-7d-view-1d",
          label: "7-day click + 1-day view",
          steps: [
            { label: "Users reached", count: 500000, pctOfStart: 100 },
            { label: "Converted within 28 days, any reason", count: 10000, pctOfStart: 2 },
            { label: "Conversions credited to the campaign", count: 3100, pctOfStart: 0.62, dropoffNote: "view credit adds buyers who never clicked" }
          ],
          headlineMetric: { label: "Credited ÷ incremental", value: "2.82x" }
        },
        {
          id: "click-28d-view-7d",
          label: "28-day click + 7-day view",
          steps: [
            { label: "Users reached", count: 500000, pctOfStart: 100 },
            { label: "Converted within 28 days, any reason", count: 10000, pctOfStart: 2 },
            { label: "Conversions credited to the campaign", count: 5600, pctOfStart: 1.12, dropoffNote: "more than half of all converters claimed" }
          ],
          headlineMetric: { label: "Credited ÷ incremental", value: "5.09x" }
        }
      ]
    }
  },
  {
    slug: "cac-blended-vs-paid-incremental",
    term: "Blended CAC vs. Paid vs. Incremental CAC",
    aka: ["blended CAC", "paid CAC", "incremental CAC", "iCAC", "customer acquisition cost"],
    domain: "ecommerce-retail-marketing-analytics",
    short: "Three acquisition-cost denominators: all new customers, platform-claimed ones, or only those the spend actually caused.",
    definition: "Blended CAC divides total acquisition spend by all new customers, including those who arrived organically; paid CAC divides paid media spend by the new customers platforms attribute to it; incremental CAC divides spend by the new customers the spend actually caused, measured against a holdout. Blended CAC flatters paid media when organic acquisition is strong, and paid CAC flatters it when platforms claim customers who would have come anyway, so incremental CAC is usually the highest of the three. Scaling and payback decisions should use incremental CAC with its uncertainty, while blended CAC serves as a business-level efficiency check.",
    voiceLineage: {
      primaryVoice: "Les Binet · Growth Marketing",
      voiceId: "sharp-binet",
      traditionNote: "Applies the marketing-effectiveness distinction between correlation and causation to acquisition cost, insisting that the denominator count only customers the spend actually caused."
    },
    typicalValues: [
      "Blended CAC = total acquisition spend ÷ all new customers; paid CAC = paid spend ÷ platform-attributed new customers.",
      "Incremental CAC = spend ÷ (new customers in exposed − new customers in holdout, scaled to equal populations).",
      "Payback and LTV ÷ CAC should use incremental CAC and contribution margin, and carry an interval, since a small incremental count makes the ratio unstable."
    ],
    implementationNotes: [
      "Hold out a randomized share of geos or audiences from paid acquisition and count new customers in each arm.",
      "Compute incremental new customers as exposed minus holdout (scaled to equal size) and iCAC = incremental spend ÷ incremental customers.",
      "Put an interval on iCAC by bootstrapping or from the posterior of the two acquisition rates.",
      "Publish blended, paid and incremental CAC together, with their definitions in the metric registry."
    ],
    antiPatterns: [
      "Quoting blended CAC to justify scaling paid media.",
      "Using platform-attributed new customers as the incremental count.",
      "Computing iCAC from a lift that is not distinguishable from zero.",
      "Counting lapsed customers won back by retargeting as new."
    ],
    triggerPhrases: [
      "what is our CAC",
      "cost to acquire a customer",
      "is paid acquisition efficient",
      "CAC is rising",
      "true cost per new customer",
      "blended vs paid CAC"
    ],
    companionTerms: ["statistical-power-mde", "bayesian-vs-frequentist-ab", "metric-registry"],
    relatedTerms: ["confounding-backdoor-criterion", "difference-in-differences", "survivorship-bias", "logo-vs-net-dollar-retention"],
    promptRule: "Report blended, paid and incremental CAC side by side and base scaling decisions on holdout-measured incremental CAC with its interval.",
    promptAvoid: "blended or platform-attributed CAC used to justify scaling.",
    demoConfig: {
      archetype: "ab-stat-calculator",
      caption: "A is the holdout, B the exposed arm: 300 vs 240 new customers per 20,000 households is 60 incremental, P(B > A) 99.5%. On $30,000 of spend, blended CAC is $100, paid CAC $136 (220 claimed), incremental CAC $500.",
      calculatorId: "bayesian-beta-update",
      sliders: [
        { id: "visitorsA", label: "Holdout households (no paid media)", min: 5000, max: 50000, step: 1000, defaultValue: 20000 },
        { id: "conversionsA", label: "New customers in holdout", min: 100, max: 1000, step: 10, defaultValue: 240 },
        { id: "visitorsB", label: "Exposed households", min: 5000, max: 50000, step: 1000, defaultValue: 20000 },
        { id: "conversionsB", label: "New customers in exposed arm", min: 100, max: 1000, step: 10, defaultValue: 300 }
      ],
      verdictLabels: { pass: "Lift is credible: compute incremental CAC on it", fail: "Lift not yet credible: incremental CAC unknown" }
    }
  },
  {
    slug: "media-saturation-budget-allocation",
    term: "Cross-Channel Budget Allocation Under Saturation",
    aka: ["equimarginal allocation", "media budget optimizer", "cross-channel budget split", "mROAS equalization"],
    domain: "ecommerce-retail-marketing-analytics",
    short: "With saturating channels, a budget earns most when the next dollar returns the same in every funded channel.",
    definition: "Under diminishing returns, incremental revenue from a fixed budget is maximized when the marginal return of the last dollar is equal across funded channels, not when budget follows average ROAS. Each channel's response curve comes from a mix model or spend-level tests, and the optimizer moves budget from channels whose marginal ROAS is below the others toward those above it, within limits on how far spend can move from history. The output is only as good as the curves, so keep moves inside the spend range the model has seen and validate the largest shift with a test.",
    voiceLineage: {
      primaryVoice: "Les Binet · Marketing Mix Modeling",
      voiceId: "sharp-binet",
      traditionNote: "Applies the equimarginal principle from economics to media planning in the marketing-effectiveness tradition, where each channel's saturating response curve sets the value of its next dollar."
    },
    typicalValues: [
      "Optimality: marginal ROAS equal across funded channels; with contribution margin m, stop adding spend where mROAS × m = 1.",
      "Bound reallocations to roughly ±30–50% of historical channel spend, the range the curves were estimated on.",
      "Re-run allocation quarterly and after any lift test that moves a channel's curve."
    ],
    implementationNotes: [
      "Export each channel's fitted response curve and its uncertainty from the mix model.",
      "Solve the constrained allocation (scipy, Robyn or Meridian optimizers) with spend bounds and minimum-presence constraints.",
      "Compare marginal ROAS at current and proposed spend per channel and report expected incremental revenue with intervals.",
      "Test the biggest proposed move with a geo-lift before rolling it out fully."
    ],
    antiPatterns: [
      "Allocating budget in proportion to each channel's average ROAS.",
      "Moving spend far outside the range the curves were fit on.",
      "Treating optimizer output as exact and ignoring curve uncertainty.",
      "Zeroing a channel on last-click credit while its incremental curve is still steep."
    ],
    triggerPhrases: [
      "how should we split the budget",
      "where should the next dollar go",
      "rebalance channel spend",
      "budget optimizer",
      "which channel is saturated",
      "optimal media mix"
    ],
    companionTerms: ["adstock-diminishing-returns", "synthetic-control"],
    relatedTerms: ["bayesian-vs-frequentist-ab", "prediction-interval", "difference-in-differences", "simpsons-paradox"],
    promptRule: "Allocate budget by equalizing marginal ROAS across channels from response curves, within the spend bounds the models support.",
    promptAvoid: "budget split by average ROAS.",
    demoConfig: {
      archetype: "curve-slider-sim",
      caption: "Three channels at the same $100k of weekly spend: the next dollar returns 0.23x in paid search, 0.88x in paid social and 2.07x in CTV. Shift budget from search toward CTV until marginal ROAS converges; search's 2.04x average hides this.",
      xLabel: "Weekly channel spend ($k)",
      yLabel: "Incremental revenue ($k)",
      xRange: [0, 200],
      yRange: [0, 600],
      formulaId: "adstock-hill",
      sliders: [
        { id: "maxResponse", label: "Channel response ceiling", min: 100, max: 600, step: 20, defaultValue: 360, unit: "k" },
        { id: "halfSat", label: "Half-saturation spend", min: 20, max: 160, step: 10, defaultValue: 80, unit: "k" },
        { id: "evalSpend", label: "Weekly spend", min: 10, max: 200, step: 10, defaultValue: 100, unit: "k" }
      ],
      presets: [
        { label: "Paid search", values: { maxResponse: 220, halfSat: 40, evalSpend: 100 } },
        { label: "Paid social", values: { maxResponse: 360, halfSat: 80, evalSpend: 100 } },
        { label: "CTV", values: { maxResponse: 560, halfSat: 140, evalSpend: 100 } }
      ],
      readouts: [
        { id: "mroas", label: "Marginal ROAS at this spend", unit: "x" },
        { id: "roas", label: "Average ROAS", unit: "x" },
        { id: "saturationPct", label: "Share of ceiling reached", unit: "%" }
      ]
    }
  },
  {
    slug: "creative-fatigue-frequency-cap",
    term: "Ad Creative Fatigue & Frequency Capping",
    aka: ["creative fatigue", "ad wear-out", "frequency cap", "creative refresh cadence"],
    domain: "ecommerce-retail-marketing-analytics",
    short: "An ad's response decays as the same people see it repeatedly; caps and fresh creative slow or reset the decline.",
    definition: "Creative fatigue is the decline in an ad's response rate as the same people see it repeatedly: click-through and conversion rates start high while the creative is fresh and decay toward a lower floor as frequency accumulates. Decay is faster when frequency per person is high, so frequency caps and larger audiences slow it, and rotating fresh creative restarts the cycle. Track response by exposure frequency and creative age rather than campaign averages, and refresh before a creative's lifetime average lift falls below what a new one would deliver.",
    voiceLineage: {
      primaryVoice: "Les Binet / Byron Sharp · Media Planning",
      voiceId: "sharp-binet",
      traditionNote: "Draws on media-planning research into effective frequency and wear-out, where reach across many category buyers is worth more than repeated exposures to the same few."
    },
    typicalValues: [
      "Track CTR and conversion rate by frequency bucket (1, 2, 3–5, 6–10, 10+) and by days since creative launch.",
      "Start prospecting caps in the low single digits of impressions a week and tune them with a randomized test.",
      "Refresh when the creative's current lift drops below the expected lifetime average of a fresh creative."
    ],
    implementationNotes: [
      "Log impressions with user, creative_id and timestamp so frequency per user and creative age can be computed.",
      "Plot response rate against frequency and creative age and fit a decay rate per format.",
      "Test frequency caps and refresh cadence with randomized audience splits.",
      "Size the creative production pipeline to the refresh cadence the measured decay implies."
    ],
    antiPatterns: [
      "Reading falling campaign CTR as audience saturation when one creative has simply worn out.",
      "Raising bids on a fatigued creative to recover volume.",
      "Judging a creative on its first three days, while the novelty bonus is still high.",
      "Uncapped retargeting that shows one ad dozens of times to a small audience."
    ],
    triggerPhrases: [
      "CTR keeps dropping",
      "ads stop working after a few weeks",
      "how often should we refresh creative",
      "frequency cap",
      "ad fatigue",
      "same people seeing the ad too often"
    ],
    companionTerms: ["novelty-primacy-effects", "adstock-diminishing-returns"],
    relatedTerms: ["regression-to-the-mean", "multi-armed-bandit", "survivorship-bias", "structural-breaks-regime-shift"],
    promptRule: "Track response by frequency and creative age and set caps and refresh cadence from the measured decay.",
    promptAvoid: "campaign-average CTR used to judge creative wear-out.",
    demoConfig: {
      archetype: "curve-slider-sim",
      caption: "A fresh creative starts 25% above baseline CTR, then wears out to −5%. Refreshing every 14 days averages 9.2% lift and weekly refreshes 15.0%; a frequency cap slows fatigue (14.0%), uncapped it averages 3.3%. The marker is the refresh day.",
      xLabel: "Days since the creative launched",
      yLabel: "CTR lift vs evergreen baseline (%)",
      xRange: [0, 42],
      yRange: [-15, 65],
      formulaId: "novelty-decay",
      sliders: [
        { id: "novelty", label: "Fresh-creative bonus at launch", min: 0, max: 60, step: 5, defaultValue: 30, unit: "%" },
        { id: "decayDays", label: "Fatigue time constant (days)", min: 2, max: 30, step: 1, defaultValue: 8 },
        { id: "stopDay", label: "Refresh after (days)", min: 3, max: 42, step: 1, defaultValue: 14 },
        { id: "trueLift", label: "Worn-out level vs baseline", min: -10, max: 10, step: 1, defaultValue: -5, unit: "%" }
      ],
      presets: [
        { label: "Refresh every 14 days", values: { novelty: 30, decayDays: 8, stopDay: 14, trueLift: -5 } },
        { label: "Refresh weekly", values: { novelty: 30, decayDays: 8, stopDay: 7, trueLift: -5 } },
        { label: "Frequency capped", values: { novelty: 30, decayDays: 14, stopDay: 14, trueLift: -5 } },
        { label: "Uncapped", values: { novelty: 30, decayDays: 4, stopDay: 14, trueLift: -5 } }
      ],
      readouts: [
        { id: "reportedAtStop", label: "Average lift over the creative's life", unit: "%" },
        { id: "dailyAtStop", label: "Lift on refresh day", unit: "%" },
        { id: "daysToFade", label: "Days until the bonus is gone" }
      ]
    }
  },
  {
    slug: "holdout-ghost-ads",
    term: "Ghost Ads & PSA Holdout Experiments",
    aka: ["ghost ads", "PSA holdout", "conversion lift study", "counterfactual ad exposure", "intent-to-treat ad test"],
    domain: "ecommerce-retail-marketing-analytics",
    short: "Randomized ad holdouts that compare exposed users with control users who would have been exposed, not with the unexposed.",
    definition: "An ad holdout randomizes users into treatment, who can see the campaign, and control, who cannot, then measures the conversion difference. PSA holdouts show control users a public-service ad to learn who would have been exposed, at the cost of paying for those impressions, while ghost ads log in the ad server when a control user would have been served the ad, so exposed treatment users can be compared with their would-be-exposed control counterparts at no media cost. Both avoid comparing exposed with unexposed users, who differ because targeting picks likely buyers, and both are more precise than intent-to-treat because they drop users who would never have seen the ad.",
    voiceLineage: {
      primaryVoice: "Ron Kohavi · Ad Measurement",
      voiceId: "kohavi-pearl",
      traditionNote: "Applies randomized controlled experiment design to advertising, using logged counterfactual exposures in the control group so the comparison stays randomized while focusing on users the campaign would actually reach."
    },
    typicalValues: [
      "With no exposure in control, effect on the exposed = intent-to-treat effect ÷ exposure rate; ghost ads estimate it directly with less noise.",
      "Holdout share: commonly 5–20% of the eligible audience, sized by a power calculation on the expected lift.",
      "Balance check: the predicted ghost-exposure rate in control should match the actual exposure rate in treatment."
    ],
    implementationNotes: [
      "Randomize users or households into treatment and control before the auction, keyed on a stable ID.",
      "Log ghost impressions in control whenever the ad would have won, using the same targeting and bidding logic.",
      "Compare conversions of exposed treatment users with ghost-exposed control users, and report intent-to-treat as a cross-check.",
      "Size the holdout from baseline conversion rate, expected lift and exposure rate before launch."
    ],
    antiPatterns: [
      "Comparing exposed with unexposed users and calling the gap ad lift.",
      "Running a PSA holdout without noting that PSA impressions win auctions differently from the real ad.",
      "Analyzing only users who clicked.",
      "Running a 1% holdout that is too small to detect a realistic lift."
    ],
    triggerPhrases: [
      "did the ads actually cause conversions",
      "conversion lift study",
      "ad holdout test",
      "exposed vs unexposed comparison",
      "PSA test",
      "measure ad incrementality at the user level"
    ],
    companionTerms: ["statistical-power-mde", "sample-ratio-mismatch-srm"],
    relatedTerms: ["confounding-backdoor-criterion", "counterfactual-potential-outcomes", "selection-bias-truncation", "cuped-variance-reduction", "propensity-score-matching"],
    promptRule: "Measure ad lift with randomized holdouts comparing exposed users with counterfactually exposed controls (ghost ads or PSA), never exposed vs unexposed.",
    promptAvoid: "exposed vs unexposed comparisons reported as lift.",
    demoConfig: {
      archetype: "ab-stat-calculator",
      caption: "Targeting serves the ad to people already 5 points likelier to buy, so exposed users convert 3.4 points more than unexposed ones while the ad causes 0.4. Toggle the would-be-exposed comparison to remove the 3.0-point bias.",
      calculatorId: "confounder-adjustment",
      sliders: [
        { id: "trueEffect", label: "True ad effect on the exposed", min: 0, max: 3, step: 0.1, defaultValue: 0.4, unit: "pp" },
        { id: "confounding", label: "Targeting selectivity", min: 0, max: 1, step: 0.05, defaultValue: 0.6 },
        { id: "confounderGap", label: "Baseline purchase-rate gap, targeted vs not", min: 0, max: 10, step: 0.5, defaultValue: 5, unit: "pp" }
      ],
      toggles: [{ id: "adjust", label: "Compare within the would-be-exposed group (ghost ads)", defaultChecked: false }],
      verdictLabels: { pass: "Unbiased estimate of the ad effect", fail: "Exposed vs unexposed comparison is biased" }
    }
  },
  {
    slug: "new-to-brand-vs-repeat-roas",
    term: "New-to-Brand (NTB) vs. Existing-Customer Ad Spend",
    aka: ["NTB", "new-to-brand ROAS", "NTB share", "new vs existing customer ROAS"],
    domain: "ecommerce-retail-marketing-analytics",
    short: "Splits ad-driven sales into new-to-brand and existing customers; the highest-ROAS campaigns often just reach existing buyers.",
    definition: "New-to-brand metrics split attributed sales into those from customers with no purchase from the brand in a lookback period (commonly 12 months) and those from existing customers. Campaigns that look most efficient on total ROAS, such as retargeting and branded search, mostly reach existing customers who would often buy anyway, while prospecting campaigns win new buyers at lower apparent ROAS. Because brand growth depends on recruiting light and new buyers, report NTB share and incremental ROAS by customer type instead of one blended ROAS.",
    voiceLineage: {
      primaryVoice: "Byron Sharp / Peter Fader · E-commerce",
      voiceId: "sharp-binet",
      traditionNote: "Joins the marketing-science finding that growth comes from penetration with customer-base analytics that separate acquisition value from retention value."
    },
    typicalValues: [
      "NTB definition: no purchase from the brand in the prior 12 months, the usual retail media lookback; state yours.",
      "Report NTB share of attributed sales and NTB revenue ÷ spend per campaign next to total ROAS.",
      "Value new customers at expected contribution over 12–24 months, not first-order revenue."
    ],
    implementationNotes: [
      "Flag each order as new-to-brand or existing from the customer's purchase history over the lookback, using your own order table where possible.",
      "Split attributed revenue by flag per campaign and compute NTB and existing-customer revenue ÷ spend.",
      "Run holdouts on high-ROAS existing-customer campaigns (retargeting, branded search) to measure their incrementality.",
      "Shift budget toward campaigns with the best incremental new-customer value, not the best attributed ROAS."
    ],
    antiPatterns: [
      "Ranking campaigns on total attributed ROAS and scaling retargeting.",
      "Counting a returning customer with a new email or device as new-to-brand.",
      "Valuing new customers at first-order revenue only.",
      "Using platform NTB flags without reconciling them against your own order history."
    ],
    triggerPhrases: [
      "are we acquiring new customers",
      "new vs returning customer ROAS",
      "retargeting ROAS looks great",
      "new to brand",
      "growth from new buyers",
      "ad budget going to existing customers"
    ],
    companionTerms: ["rfm-segmentation", "cohort-retention"],
    relatedTerms: ["confounding-backdoor-criterion", "survivorship-bias", "simpsons-paradox", "logo-vs-net-dollar-retention"],
    promptRule: "Split ad performance into new-to-brand and existing-customer revenue and judge campaigns on incremental new-customer value.",
    promptAvoid: "blended attributed ROAS used to rank campaigns.",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "Attributed, branded search (8.0x) and retargeting (6.0x) top the table on existing-customer revenue. Switch to incremental: they return 0.6x and 0.7x, while non-brand search (1.7x) and prospecting social (1.4x) lead on new buyers.",
      rowLabels: ["Prospecting social", "Retargeting", "Branded search", "Non-brand search", "Sponsored products"],
      colLabels: ["NTB revenue ÷ spend", "Existing revenue ÷ spend", "Total ROAS"],
      colorScale: "sequential",
      modes: [
        {
          id: "attributed",
          label: "Platform-attributed",
          cells: [
            [
              { value: 1.6, display: "1.6x", detail: "Two thirds of attributed revenue comes from new-to-brand buyers." },
              { value: 0.8, display: "0.8x", detail: "Existing customers who also saw prospecting ads." },
              { value: 2.4, display: "2.4x", detail: "1.6 + 0.8; lowest attributed total, highest NTB share (67%)." }
            ],
            [
              { value: 0.6, display: "0.6x", detail: "Few new buyers: the audience is past visitors and customers." },
              { value: 5.4, display: "5.4x", detail: "Existing customers already deep in the purchase path." },
              { value: 6.0, display: "6.0x", detail: "0.6 + 5.4; NTB share 10%." }
            ],
            [
              { value: 1.0, display: "1.0x", detail: "Some new buyers search the brand after word of mouth or other ads." },
              { value: 7.0, display: "7.0x", detail: "Existing customers navigating to the site through the ad." },
              { value: 8.0, display: "8.0x", detail: "1.0 + 7.0; the highest attributed ROAS, NTB share 12.5%." }
            ],
            [
              { value: 2.0, display: "2.0x", detail: "Category searchers discovering the brand." },
              { value: 1.2, display: "1.2x", detail: "Existing customers searching the category." },
              { value: 3.2, display: "3.2x", detail: "2.0 + 1.2; NTB share 62.5%." }
            ],
            [
              { value: 1.4, display: "1.4x", detail: "Marketplace shoppers new to the brand." },
              { value: 3.1, display: "3.1x", detail: "Repeat buyers clicking the sponsored listing above the organic one." },
              { value: 4.5, display: "4.5x", detail: "1.4 + 3.1; NTB share 31%." }
            ]
          ],
          summaryReadout: { label: "Highest total ROAS", value: "Branded search 8.0x" }
        },
        {
          id: "incremental",
          label: "Incremental (holdout)",
          cells: [
            [
              { value: 1.1, display: "1.1x", detail: "Most NTB revenue holds up in the holdout: these buyers were not coming anyway." },
              { value: 0.3, display: "0.3x", detail: "Existing customers mostly would have bought." },
              { value: 1.4, display: "1.4x", detail: "1.1 + 0.3; 58% of attributed ROAS survives the holdout." }
            ],
            [
              { value: 0.2, display: "0.2x", detail: "A few genuinely new buyers." },
              { value: 0.5, display: "0.5x", detail: "Most retargeted customers convert without the ad." },
              { value: 0.7, display: "0.7x", detail: "0.2 + 0.5; only 12% of attributed ROAS is incremental." }
            ],
            [
              { value: 0.2, display: "0.2x", detail: "New buyers who would otherwise have clicked the organic result." },
              { value: 0.4, display: "0.4x", detail: "Organic listing captures most paid clicks when ads are off." },
              { value: 0.6, display: "0.6x", detail: "0.2 + 0.4; 7.5% of attributed ROAS is incremental." }
            ],
            [
              { value: 1.2, display: "1.2x", detail: "New buyers the brand would not otherwise reach." },
              { value: 0.5, display: "0.5x", detail: "Some existing customers redirected from competitors." },
              { value: 1.7, display: "1.7x", detail: "1.2 + 0.5; the best incremental ROAS, 53% of attributed." }
            ],
            [
              { value: 0.6, display: "0.6x", detail: "Marketplace shoppers partly reachable through organic rank." },
              { value: 0.6, display: "0.6x", detail: "Repeat buyers partly cannibalized from organic listings." },
              { value: 1.2, display: "1.2x", detail: "0.6 + 0.6; 27% of attributed ROAS is incremental." }
            ]
          ],
          summaryReadout: { label: "Highest incremental ROAS", value: "Non-brand search 1.7x" }
        }
      ]
    }
  },
  {
    slug: "sku-rationalization-long-tail",
    term: "Assortment Long-Tail & SKU Rationalization",
    aka: ["SKU rationalization", "assortment pruning", "tail SKU delisting", "range review", "long-tail assortment"],
    domain: "ecommerce-retail-marketing-analytics",
    short: "Pruning slow sellers to cut complexity; the revenue at risk depends on how much of their demand transfers to remaining items.",
    definition: "SKU rationalization removes slow-selling items to cut inventory, complexity and handling cost, on the assumption that their small revenue is low-value or will transfer to remaining items. The revenue at risk equals the tail's share only if none of its demand transfers; in practice some buyers switch to a substitute and some leave, and tail items are often bought by heavy buyers alongside core items. Decisions should rest on measured or estimated demand transfer and basket effects, not on velocity rank alone.",
    voiceLineage: {
      primaryVoice: "Byron Sharp · Retail Merchandising",
      voiceId: "sharp-binet",
      traditionNote: "Follows marketing-science evidence that buyers spread purchases across a brand's range and that range breadth supports physical availability, so delisting must weigh transferable against lost demand."
    },
    typicalValues: [
      "Revenue at risk with no transfer = revenue share of delisted SKUs; expected loss = that share × (1 − transfer rate).",
      "Estimate transfer from past delistings or stockouts of the same SKUs, or from attribute-based substitution models.",
      "Screen tail SKUs for basket attachment: low sales with high attachment to core purchases is not a safe cut."
    ],
    implementationNotes: [
      "Rank SKUs by 52-week revenue and margin and bucket them into velocity bands with SKU count and revenue share per band.",
      "Estimate demand transfer per candidate from historical stockouts or prior delistings (substitute sales during the gap).",
      "Check each candidate's basket attachment and the share of its buyers who are heavy category buyers.",
      "Delist in test stores or regions first and measure category sales against matched controls."
    ],
    antiPatterns: [
      "Cutting every SKU below a velocity threshold without checking substitutes or baskets.",
      "Assuming 100% of delisted demand transfers to remaining items.",
      "Judging success on SKU count and inventory reduction only, not category sales.",
      "Ignoring that a range cut also removes facings and search results that support physical availability."
    ],
    triggerPhrases: [
      "too many SKUs",
      "cut the long tail",
      "which products should we discontinue",
      "simplify the assortment",
      "range review",
      "slow movers"
    ],
    companionTerms: ["intermittent-demand-croston", "stockout-censored-demand"],
    relatedTerms: ["mean-vs-median-skewed", "survivorship-bias", "difference-in-differences", "synthetic-control"],
    promptRule: "Size SKU cuts by revenue at risk adjusted for estimated demand transfer and basket effects, and validate in test stores.",
    promptAvoid: "delisting by velocity rank alone.",
    demoConfig: {
      archetype: "distribution-drift-lab",
      caption: "KS here equals the revenue share removed if no delisted demand transfers. Delisting the three slowest bands risks 4.0% of revenue, under the 5% alert; a fourth band jumps to 10%. Losing the top band costs 50%.",
      metricLabel: "Share of revenue by SKU velocity band (annual units per SKU)",
      baselineBins: [0.6, 1.4, 2, 6, 10, 30, 50],
      binLabels: ["<10 units", "10–49", "50–99", "100–499", "500–999", "1k–4.9k", "5k+"],
      sliders: [
        { id: "truncateBelow", label: "Delist the slowest bands", min: 0, max: 5, step: 1, defaultValue: 3 },
        { id: "truncateAbove", label: "Lose the fastest bands (hero stockout)", min: 0, max: 2, step: 1, defaultValue: 0 }
      ],
      toggles: [{ id: "showReference", label: "Show current assortment", defaultChecked: true }],
      statLabel: "KS",
      alertThreshold: 0.05
    }
  }
];
