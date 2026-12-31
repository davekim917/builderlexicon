import type { LexiconTerm } from '../types';

/** E-Commerce, Retail & Marketing Analytics (60 of 60). */
export const ECOMMERCE_RETAIL_MARKETING_ANALYTICS_TERMS: LexiconTerm[] = [
  {
    slug: "adstock-diminishing-returns",
    term: "Adstock & diminishing returns (MMM)",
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
    relatedTerms: ["calibration-curve", "simpsons-paradox", "media-saturation-budget-allocation"],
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
    term: "Marketing mix modeling (MMM)",
    aka: ["media mix model", "econometric marketing model", "top-down marketing measurement", "Bayesian MMM", "meridian"],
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
    term: "Incrementality & geo-lift testing",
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
      "Pre-period regression scales variance by 1 − ρ². At ρ = 0.85, 28% remains. Simulate power to size the geo test.",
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
      caption: "For independent observations, a correlation of 0.85 between pre-period and test-period sales cuts variance by 72%. The implied sample falls from 800 to 222 per arm. Size a geo test separately.",
      calculatorId: "cuped-variance",
      sliders: [
        { id: "rho", label: "Correlation between pre-period and test-period sales (ρ)", min: 0, max: 0.95, step: 0.05, defaultValue: 0.85 },
        { id: "mde", label: "Target detectable lift", min: 1, max: 10, step: 0.5, defaultValue: 3, unit: "%" },
        { id: "baselineN", label: "Independent observations per arm, unadjusted", min: 50, max: 2000, step: 50, defaultValue: 800 }
      ],
      toggles: [{ id: "enableCuped", label: "Adjust for pre-period sales using linear regression", defaultChecked: true }],
      verdictLabels: { pass: "Pre-period adjustment cuts the required sample by 20% or more", fail: "Less than 20% variance reduction. Check power by market and duration." }
    }
  },
  {
    slug: "multi-touch-attribution-mta",
    term: "Multi-touch attribution (last-click, linear, data-driven)",
    aka: ["MTA", "last-click attribution", "linear attribution", "data-driven attribution", "position-based attribution"],
    domain: "ecommerce-retail-marketing-analytics",
    short: "Rules or models that split credit for a conversion across the tracked ads a user touched; credit is not causal lift.",
    definition: "Multi-touch attribution splits credit for each conversion across the tracked touchpoints in a user's path: linear splits it evenly, position-based weights first and last, and data-driven models (Shapley values, Markov removal effects) learn weights from converting and non-converting paths. Last-click, which gives all credit to the final click, is the single-touch benchmark they are compared with. Every variant only redistributes conversions that were observed, so a channel that reaches people who would have bought anyway still collects credit. Tracking loss from consent choices, mobile OS limits and cross-device journeys further tilts credit toward easily tracked, lower-funnel clicks.",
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
      "Use a range join on user identity and time to collect every touch in each conversion's lookback window. Keep non-converting paths for data-driven models.",
      "Compare the single-touch last-click benchmark with linear and data-driven credit so stakeholders see how much depends on the rule.",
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
      caption: "Same 1,000 orders and the same $46,000 of paid social spend: the single-touch last-click benchmark credits social with 40 conversions, linear 180, data-driven 230, so its CPA swings from $1,150 to $200. None of these is incremental lift.",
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
    term: "Long-term brand building vs. short-term activation",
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
    term: "Excess share of voice (ESOV) & market share growth",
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
    relatedTerms: ["regression-to-the-mean", "survivorship-bias", "conformed-dimension", "simpsons-paradox", "upper-funnel-lagged-adstock-carryover"],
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
    term: "Mental & physical availability",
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
    term: "Double jeopardy law (penetration vs. loyalty)",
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
    term: "Marginal ROAS (mROAS) vs. blended ROAS & MER",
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
    relatedTerms: ["simpsons-paradox", "confounding-backdoor-criterion", "mean-vs-median-skewed", "survivorship-bias", "return-on-ad-spend"],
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
    slug: "price-elasticity-of-demand",
    term: "Price elasticity of demand",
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
    term: "Contribution margin (CM1 / CM2 / CM3)",
    aka: ["CM1", "CM2", "CM3", "contribution margin tiers", "contribution margin layers", "order-level unit economics", "cost-to-tier mapping"],
    domain: "ecommerce-retail-marketing-analytics",
    short: "Layered order profit: CM1 after product cost, CM2 after fulfillment and payment costs, CM3 after marketing.",
    definition: "Contribution margin tiers peel variable costs off net revenue: CM1 subtracts landed product cost, CM2 subtracts order-variable operating costs, and CM3 subtracts the variable marketing spent to win and retain the orders. CM3 is what an extra order contributes toward fixed costs, so it is the right basis for promotion, shipping-threshold and acquisition decisions. Gross margin alone hides that free shipping, discounts and high return rates can push CM2 or CM3 to zero while CM1 still looks healthy. The tiers help only if every team draws the lines in the same place, so keep them in one governed cost-to-tier mapping.",
    voiceLineage: {
      primaryVoice: "Peter Fader · E-commerce Unit Economics",
      voiceId: "peter-fader",
      traditionNote: "Fits the customer-centric unit-economics tradition, which values orders and customers by the profit they contribute after all variable costs rather than by revenue or gross margin."
    },
    typicalValues: ["CM1 = net revenue − landed COGS (including inbound freight and duties); CM2 = CM1 − pick and pack, packaging, shipping, payment fees and returns costs; CM3 = CM2 − variable marketing (performance media, affiliate commissions)", "Fixed costs (salaries, rent, brand media treated as fixed) sit below CM3, not inside the tiers", "Compute on net revenue (after discounts and returns), never gross order value", "Report each tier per order, as % of net revenue, and for new versus repeat customers; acquisition orders often run negative CM3 that repeat orders must recover"],
    implementationNotes: ["Build an order-grain fact with net revenue, landed COGS, allocated fulfillment, shipping label cost, payment fees and expected returns cost.", "Assign every cost to a tier in one governed model and document edge cases such as gift wrap and shipping subsidies.", "Allocate shipping and payment fees to order lines on one stated basis, and marketing to orders by a documented rule (incremental CAC for new customers, retention spend for repeat).", "Expose CM1, CM2 and CM3 as separate metrics, retire any generic contribution margin field, and reconcile tier totals to the P&L monthly.", "Run promotion and free-shipping threshold analyses on CM2 and CM3, not on revenue or CM1."],
    antiPatterns: ["Calling gross margin contribution margin and using it to judge promotions or payback while free shipping and returns erase CM2.", "Computing margins on gross order value before discounts and returns.", "Allocating fulfillment as a flat percent of revenue, which hides expensive small or bulky orders, or shipping per unit for some SKUs and per order for others.", "Subtracting marketing in one dashboard's contribution margin and not in another's.", "Treating CM3 as final profit while fixed costs remain."],
    triggerPhrases: ["are we profitable per order", "unit economics", "does free shipping pay off", "profit per order after marketing", "which orders lose money", "margin after fulfillment", "CM2 vs CM3", "our margins don't match finance"],
    companionTerms: ["table-grain", "metric-registry"],
    relatedTerms: ["semantic-layer", "fanout-join", "transaction-fact-table", "simpsons-paradox", "return-on-ad-spend"],
    promptRule: "Report order profitability as named CM1, CM2 and CM3 on net revenue, from one governed cost-to-tier mapping with documented allocation rules.",
    promptAvoid: "gross margin presented as order profit, or an unlabeled contribution margin that mixes tiers",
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
    term: "AOV decomposition (UPT × AUR)",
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
      caption: "AOV rose from $72.00 to $78.30 as UPT went from 2.40 to 2.70 and AUR from $30 to $29. The dollar bridge and log points reconcile; adding percent changes overstates growth by 0.42 points, which the roll-up check flags.",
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
              { label: "UPT change", value: "+12.50%", badge: "2.40 to 2.70" },
              { label: "AUR change", value: "-3.33%", badge: "$30.00 to $29.00" }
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
    term: "Gross-to-net revenue waterfall (discounts, returns, tax)",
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
      "Order of the bridge: gross order value, cancellations, discounts, returns and refunds, chargebacks and adjustments, then net revenue.",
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
    term: "Return rate by order date",
    aka: ["return lag", "returns reserve", "net demand", "cohort return rate"],
    domain: "ecommerce-retail-marketing-analytics",
    short: "Returns arrive weeks after orders, so young cohorts undercount returns and overstate net demand.",
    definition: "Gross demand counts what customers ordered; net demand subtracts what they send back, and returns land with a lag of days to weeks after delivery. A calendar return rate (returns this week ÷ orders this week) mixes cohorts, so it reads high when sales fall and low when sales rise. Young order cohorts still have returns outstanding, so their observed return rates are low and net demand is overstated. Measure return rate by order cohort once the cohort has aged past the return window, and use a historical lag curve to estimate the returns still to come for younger cohorts.",
    voiceLineage: {
      primaryVoice: "Peter Fader · E-commerce Analytics",
      voiceId: "peter-fader",
      traditionNote: "Applies the cohort thinking of customer-centric analytics to returns, tracking each order cohort over its own age instead of mixing cohorts in calendar-period ratios."
    },
    typicalValues: [
      "Cohort return rate = returned units from orders placed in period t ÷ units ordered in period t, read after the return window plus transit (for example 30-day policy + 14 days).",
      "Return rates differ sharply by category, size and channel; model the lag curve per category, not one global rate.",
      "Expected remaining returns for an open cohort = ordered units × final return rate × (1 − share of eventual returns landed by that age, from the lag curve)."
    ],
    implementationNotes: [
      "Join returns to the original order line (order_id, line_id), not to the return date's sales, to build order-cohort return rates.",
      "Fit a return-lag curve per category: the share of eventual returns received by days since order.",
      "Report net demand for recent weeks as gross minus actual returns minus expected remaining returns.",
      "Forecast outbound demand separately from usable returns. Count returned units as supply when they become available for resale."
    ],
    antiPatterns: [
      "Comparing this week's returns with this week's orders and calling it the return rate.",
      "Reporting last week's return rate as an improvement when the cohort is only days old.",
      "Ignoring usable returns in replenishment or counting them twice when they re-enter stock.",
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
    term: "Cart and checkout abandonment",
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
    term: "Market basket analysis (support, confidence & lift)",
    aka: ["association rules", "basket affinity", "apriori", "frequently bought together", "product affinity lift"],
    domain: "ecommerce-retail-marketing-analytics",
    short: "Finds items bought together: support is pair frequency, confidence is P(B | A), lift compares that with B's base rate.",
    definition: "Market basket analysis mines association rules \"A leads to B\" from transactions: support is the share of baskets containing both, confidence is the share of A baskets that also contain B, and lift is confidence divided by B's overall support. Confidence alone flatters popular items, since a rule pointing at milk is confident only because milk is in most baskets, while lift above 1 signals genuine co-purchase beyond chance. Rules are associations, not causal cross-sell effects, so placement and recommendation changes built on them still need a test.",
    voiceLineage: {
      primaryVoice: "Peter Fader · Merchandising",
      voiceId: "peter-fader",
      traditionNote: "Used in customer-centric merchandising to read co-purchase structure from transaction logs, judging affinity against each item's base popularity rather than raw co-occurrence."
    },
    typicalValues: [
      "Support(A, B) = n(A ∩ B) ÷ N; confidence(A to B) = n(A ∩ B) ÷ n(A); lift = confidence ÷ support(B) = n(A ∩ B) × N ÷ (n(A) × n(B)).",
      "Starting filters: minimum support 0.5–2% of baskets, lift ≥ 1.5, and a minimum pair count (for example 50) so lift is not noise.",
      "Lift is symmetric (A to B equals B to A); confidence is not."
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
      caption: "10,000 baskets; rows are A, columns B in A to B. Pasta to Milk shows 42.7% confidence, not far below Pasta to Pasta sauce at 53.3%, but its lift is only 1.07 because milk is in 40% of all baskets. Switch modes to compare.",
      rowLabels: ["Pasta", "Pasta sauce", "Parmesan", "Milk"],
      colLabels: ["Pasta", "Pasta sauce", "Parmesan", "Milk"],
      colorScale: "sequential",
      modes: [
        { id: "support", label: "Support", cells: [[{"value":0,"display":"—","detail":"Same item on both sides; no rule."},{"value":8,"display":"8.0%","detail":"800 of 10,000 baskets contain both Pasta and Pasta sauce."},{"value":3.6,"display":"3.6%","detail":"360 of 10,000 baskets contain both Pasta and Parmesan."},{"value":6.4,"display":"6.4%","detail":"640 of 10,000 baskets contain both Pasta and Milk."}],[{"value":8,"display":"8.0%","detail":"800 of 10,000 baskets contain both Pasta sauce and Pasta."},{"value":0,"display":"—","detail":"Same item on both sides; no rule."},{"value":3,"display":"3.0%","detail":"300 of 10,000 baskets contain both Pasta sauce and Parmesan."},{"value":5,"display":"5.0%","detail":"500 of 10,000 baskets contain both Pasta sauce and Milk."}],[{"value":3.6,"display":"3.6%","detail":"360 of 10,000 baskets contain both Parmesan and Pasta."},{"value":3,"display":"3.0%","detail":"300 of 10,000 baskets contain both Parmesan and Pasta sauce."},{"value":0,"display":"—","detail":"Same item on both sides; no rule."},{"value":2.6,"display":"2.6%","detail":"260 of 10,000 baskets contain both Parmesan and Milk."}],[{"value":6.4,"display":"6.4%","detail":"640 of 10,000 baskets contain both Milk and Pasta."},{"value":5,"display":"5.0%","detail":"500 of 10,000 baskets contain both Milk and Pasta sauce."},{"value":2.6,"display":"2.6%","detail":"260 of 10,000 baskets contain both Milk and Parmesan."},{"value":0,"display":"—","detail":"Same item on both sides; no rule."}]], summaryReadout: { label: "Top pair support", value: "Pasta + sauce 8.0%" } },
        { id: "confidence", label: "Confidence A to B", cells: [[{"value":0,"display":"—","detail":"Same item on both sides; no rule."},{"value":53.3,"display":"53.3%","detail":"800 of the 1,500 Pasta baskets also contain Pasta sauce (Pasta sauce is in 12.0% of baskets)."},{"value":24,"display":"24.0%","detail":"360 of the 1,500 Pasta baskets also contain Parmesan (Parmesan is in 6.0% of baskets)."},{"value":42.7,"display":"42.7%","detail":"640 of the 1,500 Pasta baskets also contain Milk (Milk is in 40.0% of baskets)."}],[{"value":66.7,"display":"66.7%","detail":"800 of the 1,200 Pasta sauce baskets also contain Pasta (Pasta is in 15.0% of baskets)."},{"value":0,"display":"—","detail":"Same item on both sides; no rule."},{"value":25,"display":"25.0%","detail":"300 of the 1,200 Pasta sauce baskets also contain Parmesan (Parmesan is in 6.0% of baskets)."},{"value":41.7,"display":"41.7%","detail":"500 of the 1,200 Pasta sauce baskets also contain Milk (Milk is in 40.0% of baskets)."}],[{"value":60,"display":"60.0%","detail":"360 of the 600 Parmesan baskets also contain Pasta (Pasta is in 15.0% of baskets)."},{"value":50,"display":"50.0%","detail":"300 of the 600 Parmesan baskets also contain Pasta sauce (Pasta sauce is in 12.0% of baskets)."},{"value":0,"display":"—","detail":"Same item on both sides; no rule."},{"value":43.3,"display":"43.3%","detail":"260 of the 600 Parmesan baskets also contain Milk (Milk is in 40.0% of baskets)."}],[{"value":16,"display":"16.0%","detail":"640 of the 4,000 Milk baskets also contain Pasta (Pasta is in 15.0% of baskets)."},{"value":12.5,"display":"12.5%","detail":"500 of the 4,000 Milk baskets also contain Pasta sauce (Pasta sauce is in 12.0% of baskets)."},{"value":6.5,"display":"6.5%","detail":"260 of the 4,000 Milk baskets also contain Parmesan (Parmesan is in 6.0% of baskets)."},{"value":0,"display":"—","detail":"Same item on both sides; no rule."}]], summaryReadout: { label: "Pasta to Milk confidence", value: "42.7%" } },
        { id: "lift", label: "Lift", cells: [[{"value":0,"display":"—","detail":"Same item on both sides; no rule."},{"value":4.44,"display":"4.44","detail":"Confidence 53.3% ÷ Pasta sauce support 12.0% = 4.44: genuine affinity."},{"value":4,"display":"4.00","detail":"Confidence 24.0% ÷ Parmesan support 6.0% = 4.00: genuine affinity."},{"value":1.07,"display":"1.07","detail":"Confidence 42.7% ÷ Milk support 40.0% = 1.07: close to independence."}],[{"value":4.44,"display":"4.44","detail":"Confidence 66.7% ÷ Pasta support 15.0% = 4.44: genuine affinity."},{"value":0,"display":"—","detail":"Same item on both sides; no rule."},{"value":4.17,"display":"4.17","detail":"Confidence 25.0% ÷ Parmesan support 6.0% = 4.17: genuine affinity."},{"value":1.04,"display":"1.04","detail":"Confidence 41.7% ÷ Milk support 40.0% = 1.04: close to independence."}],[{"value":4,"display":"4.00","detail":"Confidence 60.0% ÷ Pasta support 15.0% = 4.00: genuine affinity."},{"value":4.17,"display":"4.17","detail":"Confidence 50.0% ÷ Pasta sauce support 12.0% = 4.17: genuine affinity."},{"value":0,"display":"—","detail":"Same item on both sides; no rule."},{"value":1.08,"display":"1.08","detail":"Confidence 43.3% ÷ Milk support 40.0% = 1.08: close to independence."}],[{"value":1.07,"display":"1.07","detail":"Confidence 16.0% ÷ Pasta support 15.0% = 1.07: close to independence."},{"value":1.04,"display":"1.04","detail":"Confidence 12.5% ÷ Pasta sauce support 12.0% = 1.04: close to independence."},{"value":1.08,"display":"1.08","detail":"Confidence 6.5% ÷ Parmesan support 6.0% = 1.08: close to independence."},{"value":0,"display":"—","detail":"Same item on both sides; no rule."}]], summaryReadout: { label: "Pasta to Milk lift", value: "1.07, near independence" } }
      ]
    }
  },
  {
    slug: "sell-through-rate-weeks-supply",
    term: "Sell-through rate & weeks of supply (WOS)",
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
    term: "GMROI (gross margin return on inventory investment)",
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
    term: "Safety stock, lead time & reorder point",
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
    relatedTerms: ["intermittent-demand-croston", "conformal-prediction-intervals", "forecast-bias-tracking-signal", "crps-probabilistic-scoring", "available-to-promise-atp"],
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
    term: "ABC–XYZ SKU inventory classification",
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
    term: "Markdown optimization",
    aka: ["clearance pricing", "salvage value", "markdown cadence", "end-of-season clearance"],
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
      "Staged cadence (for example 30%, 50%, then 70% off) re-evaluated weekly against sell-through to plan.",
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
    term: "Comparable store sales (comp / same-store growth)",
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
    term: "Omnichannel attribution (online-to-store & BOPIS)",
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
    term: "Branded search cannibalization",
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
    term: "View-through vs. click-through attribution windows",
    aka: ["view-through attribution", "VTA", "attribution lookback window", "lookback window sensitivity", "click-through window", "view-through window", "post-view conversions", "1-day vs 7-day click"],
    domain: "ecommerce-retail-marketing-analytics",
    short: "Click and view windows decide which later conversions an ad claims; longer windows and view credit sweep in organic buyers.",
    definition: "Click-through attribution credits conversions that follow an ad click within a lookback window; view-through attribution also credits people who only saw (or were served) an impression, within a shorter window. Widening a window or adding view credit sweeps in purchases that would have happened anyway, especially for retargeting and broad-reach campaigns, so ROAS rises while orders do not move. The window is a reporting choice, not a measure of effect. Choose it from the channel's realistic consideration lag, hold it constant across comparisons, and judge incrementality with a holdout.",
    voiceLineage: {
      primaryVoice: "Les Binet · Paid Media",
      voiceId: "sharp-binet",
      traditionNote: "Reflects the marketing-effectiveness position that impressions can influence buyers without clicks, held against the measurement caution that served impressions correlate with the propensity to buy anyway."
    },
    typicalValues: ["A common platform default is 7-day click plus 1-day view; settings run from 1-day click to 28-day click and 7-day view on some platforms", "View credit should require a viewable impression (display: 50% of pixels in view for 1 second; video: 2 seconds) and exclude users who also clicked", "Correction factor per window = holdout-measured incremental conversions ÷ credited conversions", "Size a window from how the conversion gap between a holdout's exposed and control arms builds up by days elapsed, not from all buyers' time to purchase"],
    implementationNotes: ["Store impressions and clicks with timestamps, viewability and user keys so windows can be recomputed instead of trusting platform totals.", "Report the same campaigns and dates under at least two windows, such as 1-day click and the platform default; treat conversions that appear only in the longer one as unproven.", "Plot cumulative attributed conversions by days since touch to see how much credit arrives late.", "Run a holdout or ghost-ads test and derive the correction factor for each window.", "Fix one window per channel type, document it in the metric definition and label it on every ROAS figure; compare channels on one shared setting."],
    antiPatterns: ["Comparing channels under different windows, such as 28-day view against 1-day click, or letting each platform's default stand in a cross-channel dashboard.", "Lengthening a window until a campaign hits its ROAS target, or reporting the jump as optimization.", "Counting view-through conversions from non-viewable or below-the-fold impressions.", "Assuming conversions credited late in the window are as incremental as next-day ones.", "Summing click and view conversions across platforms that each claim the same order."],
    triggerPhrases: ["which attribution window should we use", "view through conversions", "should we count views", "1-day click vs 7-day click", "ROAS jumped after changing attribution settings", "why is display ROAS so high", "retargeting ROAS too good to be true", "attribution lookback"],
    companionTerms: ["funnel-conversion-window", "asof-join"],
    relatedTerms: ["confounding-backdoor-criterion", "twymans-law", "selection-bias-truncation", "post-purchase-survey-triangulation", "retargeting-organic-capture-trap"],
    promptRule: "Fix and label one click and view window per channel type, report results under several windows, and calibrate each against holdout-measured incremental conversions.",
    promptAvoid: "ROAS gains created by longer windows, and view-through credit treated as ad effect.",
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
    term: "Customer acquisition cost (CAC)",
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
    term: "Media mix optimization",
    aka: ["equimarginal allocation", "media budget optimizer", "cross-channel budget split", "mROAS equalization"],
    domain: "ecommerce-retail-marketing-analytics",
    short: "With diminishing returns, a revenue-maximizing split equalizes marginal ROAS for channels between their spend limits.",
    definition: "Under diminishing returns, a fixed budget maximizes revenue when channels between their spend bounds have equal marginal ROAS. Channels at their minimum can have lower marginal ROAS and those at their maximum can have higher marginal ROAS. Each channel's response curve comes from a mix model or spend-level tests, and the optimizer moves budget from channels whose marginal ROAS is below the others toward those above it, within limits on how far spend can move from history. The output is only as good as the curves, so keep moves inside the spend range the model has seen and validate the largest shift with a test.",
    voiceLineage: {
      primaryVoice: "Les Binet · Marketing Mix Modeling",
      voiceId: "sharp-binet",
      traditionNote: "Applies the equimarginal principle from economics to media planning in the marketing-effectiveness tradition, where each channel's saturating response curve sets the value of its next dollar."
    },
    typicalValues: [
      "For profit, compare mROAS × each channel's contribution margin. With flexible spend, stop at 1 unless a spend bound binds.",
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
    promptRule: "For concave revenue curves, equalize marginal ROAS across channels strictly between their spend bounds. Respect each channel's limits.",
    promptAvoid: "budget split by average ROAS.",
    demoConfig: {
      archetype: "curve-slider-sim",
      caption: "At the same $100k of weekly spend, the next dollar returns 0.23x in paid search, 0.88x in paid social and 2.07x in CTV. Move budget toward CTV until all three marginal returns match or a limit binds. Search's 2.04x average hides this.",
      xLabel: "Weekly channel spend ($k)",
      yLabel: "Incremental revenue ($k)",
      xRange: [0, 200],
      yRange: [0, 600],
      formulaId: "adstock-hill",
      sliders: [
        { id: "maxResponse", label: "Channel response ceiling", min: 100, max: 600, step: 20, defaultValue: 360, unit: "k" },
        { id: "halfSat", label: "Half-saturation spend (after adstock)", min: 20, max: 160, step: 10, defaultValue: 80, unit: "k" },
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
    term: "Ad creative fatigue & frequency capping",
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
    relatedTerms: ["regression-to-the-mean", "multi-armed-bandit", "survivorship-bias", "structural-breaks-regime-shift", "click-through-rate"],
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
    term: "Ghost ads & PSA holdout experiments",
    aka: ["ghost ads", "PSA holdout", "conversion lift study", "counterfactual ad exposure", "intent-to-treat ad test"],
    domain: "ecommerce-retail-marketing-analytics",
    short: "Randomized ad holdouts that compare exposed users with control users who would have been exposed, not with the unexposed.",
    definition: "An ad holdout randomizes users into treatment, who can see the campaign, and control, who cannot, then measures the conversion difference. PSA holdouts show control users a public-service ad to learn who would have been exposed, at the cost of paying for those impressions, while ghost ads log in the ad server when a control user would have been served the ad, so exposed treatment users can be compared with their would-be-exposed control counterparts at no media cost. Exposed and unexposed users are not comparable because targeting picks likely buyers. When a design reliably identifies who would have seen the ad, it estimates the effect on exposed users and can be more precise than intent-to-treat, which measures the effect of assignment.",
    voiceLineage: {
      primaryVoice: "Ron Kohavi · Ad Measurement",
      voiceId: "kohavi-pearl",
      traditionNote: "Applies randomized controlled experiment design to advertising, using logged counterfactual exposures in the control group so the comparison stays randomized while focusing on users the campaign would actually reach."
    },
    typicalValues: [
      "If controls never see the ad and assignment acts only through exposure, effect on the exposed = intent-to-treat effect ÷ treatment exposure rate.",
      "Holdout share: commonly 5–20% of the eligible audience, sized by a power calculation on the expected lift.",
      "Balance check: compare the treatment exposure rate with the control ghost-exposure rate, each over its full arm, and user characteristics across exposed treatment and ghost-exposed control users."
    ],
    implementationNotes: [
      "Randomize users or households into treatment and control before the auction, keyed on a stable ID.",
      "Log ghost impressions in control whenever the ad would have won, using the same targeting and bidding logic.",
      "Compare conversions of exposed treatment users with ghost-exposed control users, and report intent-to-treat as a cross-check.",
      "Size the holdout from baseline conversion rate, expected lift and exposure rate before launch."
    ],
    antiPatterns: [
      "Comparing exposed with unexposed users and calling the gap ad lift.",
      "Treating PSA viewers as valid controls when the PSA wins different auctions from the campaign ad.",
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
      caption: "With a 5-point baseline gap and 60% targeting selectivity, exposed users convert 3.4 points more than unexposed ones while the ad causes 0.4. Toggle the would-be-exposed comparison to remove the 3.0-point bias.",
      calculatorId: "confounder-adjustment",
      sliders: [
        { id: "trueEffect", label: "True ad effect on the exposed", min: 0, max: 3, step: 0.1, defaultValue: 0.4, unit: "pp" },
        { id: "confounding", label: "Targeting selectivity", min: 0, max: 1, step: 0.05, defaultValue: 0.6 },
        { id: "confounderGap", label: "Baseline purchase-rate gap, targeted vs not", min: 0, max: 10, step: 0.5, defaultValue: 5, unit: "pp" }
      ],
      toggles: [{ id: "adjust", label: "Compare within the would-be-exposed group (ghost ads)", defaultChecked: false }],
      verdictLabels: { pass: "Targeting bias removed in this example", fail: "Exposed vs unexposed comparison is biased" }
    }
  },
  {
    slug: "new-to-brand-vs-repeat-roas",
    term: "New-to-brand (NTB) vs. existing-customer ad spend",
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
    term: "SKU rationalization",
    aka: ["assortment pruning", "tail SKU delisting", "range review", "long-tail assortment"],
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
  },
  {
    slug: "mmm-lift-test-prior-calibration",
    term: "MMM calibration with experiments",
    aka: ["lift-calibrated MMM", "experiment-calibrated priors", "MMM calibration", "ROI priors from lift tests"],
    domain: "ecommerce-retail-marketing-analytics",
    short: "Geo-lift and holdout results set as MMM priors to help separate the effects of collinear channels.",
    definition: "Observational MMM cannot separate channels whose spend always moves together, so the fit splits their joint effect almost arbitrarily and can hand brand search the credit earned by video. Calibration converts a geo-lift or holdout result into a prior on the tested channel's ROI or response curve (or a likelihood term on its contribution during the test window), so the experiment influences the posterior alongside the observational data. Estimates for untested channels can shift too, so a few well-chosen tests can change the whole decomposition.",
    voiceLineage: {
      primaryVoice: "Les Binet · Attribution & MMM",
      voiceId: "sharp-binet",
      traditionNote: "Extends the effectiveness tradition of judging media by modeled sales contribution with the newer practice of disciplining that model with experiments instead of trusting the regression alone."
    },
    typicalValues: [
      "Use a lognormal prior for strictly positive ROI. If negative effects are plausible, use a model and prior that allow them. Carry test uncertainty into the fit.",
      "Recalibrate when a new test's interval excludes the current posterior mean, or every 6–12 months for each major channel.",
      "A test informs the curve over the spend range it compared. ROI far above that range remains an extrapolation."
    ],
    implementationNotes: [
      "Run geo-lift or holdout tests on the largest and most collinear channels first; record lift, uncertainty, outcome window and both spend levels.",
      "Match the modeled spend change and outcome window to the test. Use incremental revenue ÷ incremental spend for the tested return. Encode it as a matching ROI prior or lift measurement.",
      "Refit and compare posterior contributions before and after. Investigate conflicts between the modeled lift and the test interval.",
      "Label every MMM readout with which channels are experiment-anchored and which remain purely observational."
    ],
    antiPatterns: [
      "Running lift tests and then reporting them beside the MMM instead of feeding them into it.",
      "Setting tight priors from platform-attributed ROAS, which bakes over-counting into the model.",
      "Calibrating on a test run at low spend and applying that ROI at triple the spend.",
      "Using flat priors on a dozen correlated channels and calling the resulting split data-driven."
    ],
    triggerPhrases: [
      "MMM and lift test disagree",
      "calibrate the media mix model",
      "use experiments as priors",
      "MMM gives search all the credit",
      "Bayesian priors for channel ROI"
    ],
    companionTerms: ["marketing-mix-modeling-mmm", "incrementality-geo-lift", "hierarchical-bayesian-shrinkage"],
    relatedTerms: ["adstock-diminishing-returns", "multicollinearity-vif", "synthetic-control", "geo-experiment-market-matching"],
    promptRule: "Encode geo-lift or holdout results as ROI priors or calibration terms in the MMM, and label which channels are experiment-anchored.",
    promptAvoid: "uncalibrated MMM credit splits between channels that always flight together.",
    demoConfig: {
      archetype: "curve-slider-sim",
      caption: "One channel at $100k of weekly spend. The MMM-only fit reads 3.14x ROAS; the illustrative lift-calibrated fit reads 1.62x, and the next dollar returns 0.49x instead of 0.64x.",
      xLabel: "Weekly channel spend ($k)",
      yLabel: "Incremental revenue ($k)",
      xRange: [0, 200],
      yRange: [0, 400],
      formulaId: "adstock-hill",
      sliders: [
        { id: "maxResponse", label: "Response ceiling", min: 120, max: 400, step: 20, defaultValue: 360, unit: "k" },
        { id: "halfSat", label: "Half-saturation spend", min: 20, max: 160, step: 10, defaultValue: 60, unit: "k" }
      ],
      presets: [
        { label: "MMM only", values: { maxResponse: 360, halfSat: 60 } },
        { label: "Lift-calibrated", values: { maxResponse: 200, halfSat: 80 } }
      ],
      readouts: [
        { id: "roas", label: "ROAS at $100k", unit: "x" },
        { id: "mroas", label: "Marginal ROAS at $100k", unit: "x" }
      ]
    }
  },
  {
    slug: "platform-roas-overcounting-sum",
    term: "Platform self-attribution over-counting (>100% sum)",
    aka: ["platform over-attribution", "summed platform conversions", "self-attributed conversions", "walled-garden attribution overlap"],
    domain: "ecommerce-retail-marketing-analytics",
    short: "Ad platforms can claim the same order, so summed platform claims can exceed real orders.",
    definition: "Meta, Google, TikTok and other ad platforms attribute conversions using their own windows, credit rules and views of touchpoints. A customer who saw a TikTok video, clicked a Meta ad and then searched on Google can be counted by all three, so platform totals can exceed 100% of actual orders. Reconcile against first-party order counts and allocate budget on de-duplicated or incremental measures, never on the summed claims.",
    voiceLineage: {
      primaryVoice: "Les Binet · Attribution & MMM",
      voiceId: "sharp-binet",
      traditionNote: "Reflects the effectiveness tradition's skepticism of tracked, self-reported credit and its insistence that total marketing claims reconcile to actual sales."
    },
    typicalValues: [
      "Over-claim ratio = Σ platform-reported purchases ÷ backend orders for the same dates. Above 1.0, check overlap, duplicate events, modeled conversions and reporting dates.",
      "Defaults differ (Meta 7-day click plus 1-day view, Google Ads 30-day click), so platform numbers are not on one basis.",
      "Show platform ROAS only next to an incrementality-adjusted or MMM figure, never summed across platforms."
    ],
    implementationNotes: [
      "Align purchase definitions and conversion dates before comparing daily totals with backend orders and net revenue. Match order IDs across platforms where available.",
      "Track the over-claim ratio weekly as a standing finance check, annotated with window or platform-mix changes.",
      "Use one de-duplicated view (first-party multi-touch, MMM or holdout-based incrementality factors) for allocation.",
      "Apply lift-test incrementality factors to each platform's claims before comparing channels."
    ],
    antiPatterns: [
      "Adding Meta, Google and TikTok reported revenue to get total marketing-driven revenue.",
      "Ranking channels on platform ROAS when each uses a different window and view-through rule.",
      "Treating rising platform conversion counts as growth while backend orders are flat.",
      "Dividing summed platform revenue by spend to report a blended ROAS above total revenue ÷ spend."
    ],
    triggerPhrases: [
      "platforms report more sales than we had",
      "attributed revenue exceeds total revenue",
      "add up ROAS from all channels",
      "Meta and Google both claim the sale",
      "platform numbers don't match Shopify"
    ],
    companionTerms: ["multi-touch-attribution-mta", "mer-marketing-efficiency-ratio", "incrementality-geo-lift"],
    relatedTerms: ["view-through-vs-click-through", "reconciliation-control-total", "marginal-roas-vs-blended-roas"],
    promptRule: "Reconcile summed platform-reported conversions to backend orders and allocate on de-duplicated or incremental measures.",
    promptAvoid: "treating summed platform conversions or revenue as real totals.",
    demoConfig: {
      archetype: "funnel-flow-sankey",
      caption: "The backend shows 1,000 orders; platforms claim 1,620. Order matching finds 940 unique claimed orders, and holdouts put 310 as incremental. Longer view windows lift claims to 2,150 with no new orders.",
      modes: [
        {
          id: "default-windows",
          label: "Default windows",
          steps: [
            { label: "Platform-claimed conversions, summed", count: 1620, pctOfStart: 100, dropoffNote: "backend recorded 1,000 orders in the same week" },
            { label: "Unique orders claimed by at least one platform", count: 940, pctOfStart: 58, dropoffNote: "order matching identifies 680 extra claims across platforms" },
            { label: "Incremental orders (holdout-based)", count: 310, pctOfStart: 19.1, dropoffNote: "the rest would have happened without the ads" }
          ],
          headlineMetric: { label: "Claims ÷ backend orders", value: "1.62x" }
        },
        {
          id: "long-view-windows",
          label: "28-day view windows",
          steps: [
            { label: "Platform-claimed conversions, summed", count: 2150, pctOfStart: 100, dropoffNote: "same 1,000 backend orders" },
            { label: "Unique orders claimed by at least one platform", count: 980, pctOfStart: 45.6, dropoffNote: "order matching identifies 1,170 duplicate claims" },
            { label: "Incremental orders (holdout-based)", count: 310, pctOfStart: 14.4, dropoffNote: "unchanged: the window adds credit, not orders" }
          ],
          headlineMetric: { label: "Claims ÷ backend orders", value: "2.15x" }
        }
      ]
    }
  },
  {
    slug: "mer-marketing-efficiency-ratio",
    term: "MER & aMER (acquisition marketing efficiency ratio)",
    aka: ["aMER", "acquisition MER", "new-customer MER", "media efficiency ratio"],
    domain: "ecommerce-retail-marketing-analytics",
    short: "Total revenue ÷ total paid spend (MER) and new-customer revenue ÷ acquisition spend (aMER).",
    definition: "MER divides total business revenue by total paid marketing spend for the same period, and aMER divides first-order revenue from new customers by acquisition-focused spend. Both use backend revenue rather than platform claims, so no attribution model or pixel can inflate them, which makes them a finance guardrail beside channel metrics. They are averages that also absorb organic growth, seasonality and repeat demand, so they show whether the whole system is efficient but cannot say which channel to scale.",
    voiceLineage: {
      primaryVoice: "Les Binet · Attribution & MMM",
      voiceId: "sharp-binet",
      traditionNote: "Echoes the effectiveness tradition's preference for top-down measures that reconcile to the profit and loss statement over channel-level tracked credit."
    },
    typicalValues: [
      "MER = total net revenue ÷ total paid media spend; aMER = new-customer first-order revenue ÷ prospecting or acquisition spend.",
      "Break-even aMER ≈ 1 ÷ first-order contribution margin before marketing; at a 40% margin, aMER below 2.5x loses money on the first order.",
      "Fix the revenue basis (net of returns, tax excluded) and the spend basis (media only or media plus fees) once and keep it."
    ],
    implementationNotes: [
      "Build a daily table of backend net revenue split by new vs returning customers, joined to total paid spend from every ad platform.",
      "Compute MER and aMER on trailing 7- and 28-day windows to smooth lumpy spend.",
      "Show them beside marginal ROAS from MMM or lift tests so the averages are never used to scale a channel.",
      "Split MER moves into new and returning revenue so organic or repeat growth is not read as media efficiency."
    ],
    antiPatterns: [
      "Using MER to decide which channel gets the next dollar.",
      "Mixing gross revenue in one month and net revenue in another, or including sales tax.",
      "Celebrating a rising MER in peak season when spend was flat and demand rose on its own.",
      "Computing aMER with retention and brand spend in the denominator."
    ],
    triggerPhrases: [
      "total revenue over ad spend",
      "blended efficiency across all channels",
      "new customer revenue vs acquisition spend",
      "finance-friendly marketing metric",
      "is our marketing getting less efficient"
    ],
    companionTerms: ["marginal-roas-vs-blended-roas", "platform-roas-overcounting-sum", "gross-to-net-revenue-waterfall"],
    relatedTerms: ["cac-blended-vs-paid-incremental", "new-to-brand-vs-repeat-roas", "contribution-margin-unit-econ", "ltv-to-cac-ratio-payback"],
    promptRule: "Compute MER and aMER from backend net revenue and total paid spend as guardrails, and allocate budget on marginal returns.",
    promptAvoid: "MER or aMER used as a channel scaling rule.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "Spend rises 40% over four weeks. Summed platform ROAS climbs to 5.43x, but MER falls from 4.10x to 3.25x and aMER from 2.00x to 1.20x, under the 2.5x break-even at a 40% first-order margin.",
      leftTable: {
        name: "weekly_marketing",
        columns: ["week", "net_revenue", "new_cust_revenue", "total_spend", "acq_spend", "platform_revenue"],
        rows: [
          ["W1", 410000, 120000, 100000, 60000, 520000],
          ["W2", 430000, 118000, 110000, 66000, 590000],
          ["W3", 440000, 112000, 125000, 78000, 680000],
          ["W4", 455000, 108000, 140000, 90000, 760000]
        ]
      },
      modes: [
        {
          id: "platform-roas",
          label: "Summed platform ROAS",
          sqlSnippet: "SELECT week, ROUND(platform_revenue / total_spend, 2) AS platform_roas\nFROM weekly_marketing ORDER BY week;",
          outputColumns: ["week", "platform_roas"],
          outputRows: [["W1", "5.20x"], ["W2", "5.36x"], ["W3", "5.44x"], ["W4", "5.43x"]],
          status: "warn",
          metricReadout: { label: "W4 platform ROAS", value: "5.43x", delta: "+0.23 vs W1" }
        },
        {
          id: "mer",
          label: "MER",
          sqlSnippet: "SELECT week, ROUND(net_revenue / total_spend, 2) AS mer\nFROM weekly_marketing ORDER BY week;",
          outputColumns: ["week", "mer"],
          outputRows: [["W1", "4.10x"], ["W2", "3.91x"], ["W3", "3.52x"], ["W4", "3.25x"]],
          status: "ok",
          metricReadout: { label: "W4 MER", value: "3.25x", delta: "−0.85 vs W1" }
        },
        {
          id: "amer",
          label: "aMER",
          sqlSnippet: "SELECT week, ROUND(new_cust_revenue / acq_spend, 2) AS amer\nFROM weekly_marketing ORDER BY week;",
          outputColumns: ["week", "amer"],
          outputRows: [["W1", "2.00x"], ["W2", "1.79x"], ["W3", "1.44x"], ["W4", "1.20x"]],
          status: "error",
          metricReadout: { label: "W4 aMER", value: "1.20x", delta: "break-even 2.50x" },
          highlightRows: [2, 3]
        }
      ]
    }
  },
  {
    slug: "mmm-endogeneity-spend-seasonality",
    term: "MMM spend-seasonality endogeneity bias",
    aka: ["spend endogeneity", "seasonal spend confounding", "Q4 spend bias", "demand-driven spend"],
    domain: "ecommerce-retail-marketing-analytics",
    short: "Spend rises with demand, so MMM without demand controls credits seasonality to the ads.",
    definition: "Media budgets are planned around expected demand: more spend in Q4, during launches and in growing regions. Regressing sales on spend then mixes the ad effect with the demand surge that caused the spend, inflating ROI for exactly the channels flighted into peaks. The model needs explicit seasonality, holiday and demand proxies (category search volume, market indices), or an experiment or instrument that moves spend independently of demand.",
    voiceLineage: {
      primaryVoice: "Judea Pearl · Attribution & MMM",
      voiceId: "kohavi-pearl",
      traditionNote: "Applies causal-graph reasoning, in which a common cause of treatment and outcome opens a backdoor path that must be blocked, to media budgets planned around anticipated demand."
    },
    typicalValues: [
      "Warning sign: channel ROI that collapses once holiday flags or a category-demand index enter the model.",
      "Controls to include: holiday and event flags, Fourier seasonality terms, trend, promotions and an organic demand proxy.",
      "Strongest fix: a geo or time holdout where spend varies on a schedule unrelated to demand."
    ],
    implementationNotes: [
      "Draw the DAG: expected demand drives both planned spend and sales, so any unmodeled demand driver is a confounder.",
      "Add seasonality, holidays, promotions and a demand proxy as regressors before reading channel coefficients.",
      "Compare channel ROI with and without the controls; a large drop means the uncontrolled fit was absorbing demand.",
      "Calibrate the most seasonal channels with experiments run inside peak periods, not only in quiet months."
    ],
    antiPatterns: [
      "Fitting sales on spend alone and reporting that Q4 media has the highest ROI.",
      "Treating budgets set from last year's sales as if they were randomly assigned.",
      "Controlling for brand search, which the ads themselves drive, and blocking part of the true effect.",
      "Validating the model on in-sample fit, which seasonal confounding makes look excellent."
    ],
    triggerPhrases: [
      "MMM says Q4 ads have huge ROI",
      "spend and sales both spike in holidays",
      "is the model crediting seasonality to media",
      "media ROI looks too high in peak",
      "reverse causality in marketing spend"
    ],
    companionTerms: ["marketing-mix-modeling-mmm", "confounding-backdoor-criterion", "holiday-moving-event-windows"],
    relatedTerms: ["fourier-terms-multi-seasonality", "mediator-vs-confounder", "instrumental-variables", "mmm-lift-test-prior-calibration", "spurious-time-series-correlation"],
    promptRule: "Control MMM for seasonality, holidays and a demand proxy, or use experiments, before reading channel ROI.",
    promptAvoid: "regressing sales on spend that was planned around expected demand.",
    demoConfig: {
      archetype: "curve-slider-sim",
      caption: "Treated line = heavy-spend markets, control = light-spend markets. The true ad effect is 3; an uncontrolled 0.5-unit weekly demand ramp in the heavy-spend markets makes the estimate 9.25. Set the ramp to 0 to recover 3.",
      xLabel: "Week",
      yLabel: "Weekly sales index",
      xRange: [0, 24],
      yRange: [90, 170],
      formulaId: "did-parallel-trends",
      sliders: [
        { id: "trendGap", label: "Uncontrolled demand ramp in heavy-spend markets", min: 0, max: 1, step: 0.05, defaultValue: 0.5, unit: "/wk" },
        { id: "effect", label: "True ad effect", min: 0, max: 10, step: 0.5, defaultValue: 3 }
      ],
      presets: [
        { label: "No seasonal control", values: { trendGap: 0.5 } },
        { label: "Demand controlled", values: { trendGap: 0 } }
      ],
      readouts: [
        { id: "didEstimate", label: "Estimated ad effect" },
        { id: "trueEffect", label: "True ad effect" },
        { id: "bias", label: "Bias from uncontrolled demand" }
      ]
    }
  },
  {
    slug: "post-purchase-survey-triangulation",
    term: "Self-reported attribution",
    aka: ["HDYHAU", "how did you hear about us", "post-purchase survey", "zero-party attribution"],
    domain: "ecommerce-retail-marketing-analytics",
    short: "Asking new buyers where they heard of you to catch podcast, creator and word-of-mouth demand.",
    definition: "A post-purchase survey asks each new customer how they first heard about the brand, capturing podcasts, creators, word of mouth, TV and private sharing that leave no click or UTM. Answers lean toward memorable and recent channels and suffer from non-response, so the survey is one signal to triangulate with MMM, lift tests and click attribution, not a replacement for them. The useful output is each channel's share among respondents, weighted to the full new-customer base and compared over time and against spend changes.",
    voiceLineage: {
      primaryVoice: "Les Binet · Attribution & MMM",
      voiceId: "sharp-binet",
      traditionNote: "Fits the effectiveness tradition's view that much advertising works through memory and word of mouth that tracking cannot see, so measurement has to combine several imperfect lenses."
    },
    typicalValues: [
      "Ask once, right after the first purchase: single choice, randomized option order, plus an Other free-text field.",
      "Track response rate and compare respondents with all new customers on order value, region and channel before extrapolating.",
      "A channel whose survey share far exceeds its click-attributed share (podcast, creator, TV) is one tracking misses."
    ],
    implementationNotes: [
      "Add a one-question survey to the order confirmation page or first email, logging order id, timestamp and answer.",
      "Map free-text answers to the channel taxonomy weekly and keep the option list in sync with active channels.",
      "Join answers to orders and weight channel shares to the full new-customer base.",
      "Compare survey, click-attribution and MMM shares, and use lift tests to settle large disagreements."
    ],
    antiPatterns: [
      "Allocating budget directly on survey shares without correcting for recall and non-response bias.",
      "Listing channels in a fixed order so the first option collects excess picks.",
      "Surveying returning customers, whose answers describe their latest touch rather than discovery.",
      "Dismissing the survey because it disagrees with pixel attribution, when that gap is the signal."
    ],
    triggerPhrases: [
      "how did you hear about us survey",
      "podcast ads don't show in attribution",
      "measure word of mouth",
      "dark social attribution",
      "influencer sales not tracked"
    ],
    companionTerms: ["multi-touch-attribution-mta", "marketing-mix-modeling-mmm", "platform-roas-overcounting-sum"],
    relatedTerms: ["selection-bias-truncation", "view-through-vs-click-through", "voice-of-customer-topic-coding", "incrementality-geo-lift"],
    promptRule: "Triangulate weighted post-purchase survey shares with click attribution, MMM and lift tests to size untracked channels.",
    promptAvoid: "treating click attribution or raw survey shares alone as channel truth.",
    demoConfig: {
      archetype: "funnel-flow-sankey",
      caption: "Of 2,000 new customers, 640 answered; 180 (28.1% of respondents) named a podcast or creator, and only 36 of them had a tracked click. Click attribution credits those channels with 40 orders, 2.0%.",
      modes: [
        {
          id: "survey",
          label: "Survey view",
          steps: [
            { label: "New customers", count: 2000, pctOfStart: 100 },
            { label: "Answered the survey", count: 640, pctOfStart: 32, dropoffNote: "68% non-response: weight before extrapolating" },
            { label: "Named a podcast or creator", count: 180, pctOfStart: 9, dropoffNote: "28.1% of respondents" },
            { label: "Of those, had any tracked click", count: 36, pctOfStart: 1.8, dropoffNote: "144 discoveries invisible to UTMs" }
          ],
          headlineMetric: { label: "Podcast and creator share", value: "28.1% of respondents" }
        },
        {
          id: "clicks",
          label: "Click-attribution view",
          steps: [
            { label: "New customers", count: 2000, pctOfStart: 100 },
            { label: "Had a tracked paid click", count: 1120, pctOfStart: 56 },
            { label: "Last click on podcast or creator links", count: 40, pctOfStart: 2, dropoffNote: "promo codes and vanity URLs catch only a fraction" }
          ],
          headlineMetric: { label: "Podcast and creator share", value: "2.0% of orders" }
        }
      ]
    }
  },
  {
    slug: "retargeting-organic-capture-trap",
    term: "Retargeting high-intent organic capture trap",
    aka: ["retargeting incrementality", "cart abandoner retargeting bias", "remarketing capture", "intent capture", "retargeting"],
    domain: "ecommerce-retail-marketing-analytics",
    short: "Retargeting reaches people about to buy anyway: platform ROAS soars, holdout lift is tiny.",
    definition: "Retargeting audiences are built from cart abandoners, product viewers and past buyers, the users with the highest chance of purchasing without any ad. Attribution credits the ad for those purchases, so retargeting often posts the best platform ROAS in the account while holdout tests show little incremental lift. The causal question is how many conversions disappear when the ads are switched off for a random slice of the same audience.",
    voiceLineage: {
      primaryVoice: "Ron Kohavi · Attribution & MMM",
      voiceId: "kohavi-pearl",
      traditionNote: "Comes from the controlled-experiment tradition, which treats a randomized holdout of the very audience being targeted as the only trustworthy measure of what an ad changes."
    },
    typicalValues: [
      "Holdout design: randomly withhold 10–20% of the retargeting audience (ghost ads or PSA ads) for 2–4 weeks.",
      "Incremental ROAS = (revenue per treated user − revenue per holdout user) × treated users ÷ spend.",
      "Compare incremental ROAS with the margin-implied break-even, not with platform ROAS."
    ],
    implementationNotes: [
      "Define the audience before randomizing and log both arms, including treated users never served an ad.",
      "Use ghost-ad or intent-to-treat comparisons so the holdout matches the treated arm on intent.",
      "Report incremental conversions, revenue per user and incremental ROAS beside platform ROAS.",
      "Shift budget toward prospecting if incremental ROAS stays below break-even."
    ],
    antiPatterns: [
      "Scaling retargeting because it has the best platform ROAS.",
      "Comparing retargeted buyers with non-retargeted visitors, who differ in intent.",
      "Comparing users who saw an ad with treated-arm users who did not.",
      "Running the holdout for only a few days so delayed purchases look like lost sales."
    ],
    triggerPhrases: [
      "retargeting has 10x ROAS",
      "cart abandonment ads",
      "are retargeting ads incremental",
      "remarketing performance",
      "should we cut retargeting"
    ],
    companionTerms: ["holdout-ghost-ads", "incrementality-geo-lift", "do-calculus-intervention"],
    relatedTerms: ["view-through-vs-click-through", "paid-search-brand-cannibalization", "selection-bias-truncation", "intention-to-treat-vs-per-protocol"],
    promptRule: "Measure retargeting with a randomized holdout of the same audience and allocate on incremental ROAS.",
    promptAvoid: "platform ROAS for audiences already likely to buy.",
    demoConfig: {
      archetype: "ab-stat-calculator",
      caption: "High intent here means cart abandoners: 10% of the audience but 50% of those retargeting reaches. Exposed users convert 14.9 points more, yet the ad causes 0.3. Toggle the fixed intent mix to see what a holdout measures.",
      calculatorId: "do-intervention",
      sliders: [
        { id: "heavyShare", label: "Cart abandoners (% of audience)", min: 5, max: 40, step: 5, defaultValue: 10, unit: "%" },
        { id: "exposureGap", label: "Retargeting reach gap, abandoners vs others", min: 0, max: 90, step: 5, defaultValue: 80, unit: "pp" },
        { id: "effect", label: "True incremental lift from retargeting", min: 0, max: 3, step: 0.1, defaultValue: 0.3, unit: "pp" },
        { id: "heavyLift", label: "Baseline conversion gap, abandoners vs others", min: 0, max: 40, step: 5, defaultValue: 30, unit: "pp" }
      ],
      toggles: [{ id: "adjust", label: "Hold the intent mix fixed (what a holdout estimates)", defaultChecked: false }],
      verdictLabels: { pass: "Estimate matches the causal lift", fail: "Observed gap is mostly purchase intent, not ad effect" }
    }
  },
  {
    slug: "geo-experiment-market-matching",
    term: "Geo experiment design",
    aka: ["market matching", "geo power analysis", "synthetic control market selection", "DMA pairing"],
    domain: "ecommerce-retail-marketing-analytics",
    short: "Picking test and control markets by pre-period fit, and sizing power, before a geo test runs.",
    definition: "A geo test has tens of units, not millions, so randomly splitting states or DMAs leaves treatment and control with different sizes and trends and buries the effect in noise. Market matching pairs or weights control markets so they track the treated markets in the pre-period (stratified pairs, synthetic control or regression on pre-period sales), and power analysis runs placebo tests on history to find the detectable lift for a given number of markets, test length and spend change. The design is frozen before launch, because matching chosen after seeing results invites forking paths.",
    voiceLineage: {
      primaryVoice: "Ron Kohavi · Attribution & MMM",
      voiceId: "kohavi-pearl",
      traditionNote: "Carries the controlled-experiment discipline of pre-registered design and power analysis into market-level tests, where randomization units are few and heterogeneous."
    },
    typicalValues: [
      "Pre-period fit: aim for a correlation of 0.9 or more between treated and control (or synthetic control) sales, with low pre-period RMSPE.",
      "Pre-period length: at least 3–4 times the test length, covering a full seasonal cycle where possible.",
      "Size each design with historical simulations that preserve dependence across markets and weeks, even when pre-period fit is strong.",
      "Drop markets with known shocks (store openings, regional promotions) from both arms."
    ],
    implementationNotes: [
      "Assemble at least a year of weekly sales by geo and drop geos with structural breaks.",
      "Run placebo tests on history: assign fake treatments, estimate effects and record the minimum detectable lift per design.",
      "Pick treated markets by randomizing within matched pairs, or fix synthetic control weights on the pre-period only.",
      "Freeze the design, test length and analysis method before launch, then report the effect with placebo-based intervals."
    ],
    antiPatterns: [
      "Splitting markets alphabetically or by region, so control follows a different trend.",
      "Choosing control markets after looking at post-period data.",
      "Running a 2-week test on 6 markets and calling a null result proof of no effect.",
      "Putting the largest metro in treatment with no comparable control market."
    ],
    triggerPhrases: [
      "which markets should be test and control",
      "how many DMAs do we need",
      "geo test power",
      "pick markets for a lift test",
      "design a matched market test"
    ],
    companionTerms: ["incrementality-geo-lift", "synthetic-control", "statistical-power-mde"],
    relatedTerms: ["stratified-randomization", "cluster-randomized-experiment", "cuped-variance-reduction", "mmm-lift-test-prior-calibration"],
    promptRule: "Match geo test markets on pre-period sales, size power with placebo tests on history, and freeze the design before launch.",
    promptAvoid: "naive random state splits or controls chosen after the test.",
    demoConfig: {
      archetype: "ab-stat-calculator",
      caption: "This CUPED example assumes independent observations: at ρ = 0.9 between pre-period sales and the test outcome, adjustment cuts variance by 81%, giving about 380 observations per arm instead of 2,000. Size geo tests by simulation.",
      calculatorId: "cuped-variance",
      sliders: [
        { id: "rho", label: "Pre-period sales vs test outcome (ρ)", min: 0, max: 0.95, step: 0.05, defaultValue: 0.9 },
        { id: "mde", label: "Target detectable lift", min: 1, max: 10, step: 0.5, defaultValue: 3, unit: "%" },
        { id: "baselineN", label: "Independent observations per arm, unadjusted", min: 100, max: 4000, step: 100, defaultValue: 2000 }
      ],
      toggles: [{ id: "enableCuped", label: "Adjust for pre-period sales with CUPED", defaultChecked: true }],
      verdictLabels: { pass: "CUPED cuts estimated sample size by 20% or more", fail: "Little variance reduction from this covariate" }
    }
  },
  {
    slug: "upper-funnel-lagged-adstock-carryover",
    term: "Long-term advertising effects",
    aka: ["brand carryover", "long-term advertising effect", "lagged brand effect", "upper-funnel payback"],
    domain: "ecommerce-retail-marketing-analytics",
    short: "Brand and video effects pay back over weeks or months; a 7-day click window sees the start.",
    definition: "Upper-funnel media such as video, CTV, audio and brand social builds memory that converts over weeks or months, so its effect decays slowly, while performance channels mostly capture demand that already exists. A 7-day click window or a short MMM adstock prior sees only the first slice of that effect, which makes brand spend look unprofitable and pushes budget toward short-term activation. Measuring it takes long adstock or explicit long-term terms in MMM, holdouts long enough to see carryover, and brand metrics that lead sales.",
    voiceLineage: {
      primaryVoice: "Les Binet · Attribution & MMM",
      voiceId: "sharp-binet",
      traditionNote: "Rests on the long-and-short-term line of effectiveness research, which separates fast-decaying sales activation from brand building whose effects accumulate and persist."
    },
    typicalValues: [
      "Weekly adstock priors: brand video, CTV and audio often 0.5–0.8; paid search 0–0.2.",
      "90% of a geometric adstock effect arrives within ln(0.1) ÷ ln(λ) weeks: about 3 weeks at λ 0.5 and 10 at λ 0.8.",
      "Run brand holdouts for at least 8–12 weeks and keep measuring after spend stops."
    ],
    implementationNotes: [
      "Give upper-funnel channels their own adstock priors in MMM and test whether longer decay improves out-of-time fit.",
      "Run brand holdouts long enough to cover the carryover horizon and measure the post-period.",
      "Track leading brand indicators (branded search, direct traffic, aided awareness) next to sales.",
      "Report short-window ROAS and carryover-inclusive ROAS side by side for brand campaigns."
    ],
    antiPatterns: [
      "Cutting video because its 7-day click ROAS trails search.",
      "Forcing one short adstock decay on every channel.",
      "Ending a brand test after 2 weeks and reading no lift as no effect.",
      "Crediting the branded searches that brand media generated to the search channel."
    ],
    triggerPhrases: [
      "brand ads don't convert",
      "video ROAS is terrible",
      "should we cut upper funnel",
      "long term effect of advertising",
      "brand campaign payback"
    ],
    companionTerms: ["adstock-diminishing-returns", "brand-vs-performance-split", "marketing-mix-modeling-mmm"],
    relatedTerms: ["share-of-voice-esov", "paid-search-brand-cannibalization", "view-through-vs-click-through", "holdback-long-term-validation"],
    promptRule: "Measure brand media with channel-specific long adstock and holdouts that cover the carryover horizon, and report carryover-inclusive ROAS.",
    promptAvoid: "judging upper-funnel spend on short click-window ROAS.",
    demoConfig: {
      archetype: "curve-slider-sim",
      caption: "At $40k of weekly spend, assuming no carryover (λ 0, roughly what a short click window credits) gives 2.23x ROAS. With brand-like λ 0.8 the steady-state return is 7.31x and the effect takes 10.3 weeks to decay 90%.",
      xLabel: "Weekly spend ($k)",
      yLabel: "Incremental revenue incl. carryover ($k)",
      xRange: [0, 200],
      yRange: [0, 400],
      formulaId: "adstock-hill",
      sliders: [
        { id: "decay", label: "Adstock decay λ (weekly)", min: 0, max: 0.9, step: 0.05, defaultValue: 0.8 },
        { id: "evalSpend", label: "Weekly spend", min: 10, max: 200, step: 10, defaultValue: 40, unit: "k" }
      ],
      presets: [
        { label: "No carryover (short window)", values: { decay: 0 } },
        { label: "Paid social λ 0.4", values: { decay: 0.4 } },
        { label: "Brand video λ 0.8", values: { decay: 0.8 } }
      ],
      readouts: [
        { id: "roas", label: "ROAS incl. carryover", unit: "x" },
        { id: "carryoverWeeks", label: "90% carryover horizon", unit: "wks" }
      ]
    }
  },
  {
    slug: "promo-baseline-vs-incremental-lift",
    term: "Promotional lift analysis",
    aka: ["promo lift decomposition", "net promo lift", "promo cannibalization", "promo halo effect", "promotional baseline", "post-promo dip", "pantry loading", "net promo incrementality"],
    domain: "ecommerce-retail-marketing-analytics",
    short: "Split promo sales into baseline, true lift, pull-forward, cannibalization and halo, then judge the promo on net margin.",
    definition: "Sales during a promotion mix baseline units that would have sold at full price, incremental units the discount created, and units pulled forward from later weeks. The promotion also takes volume from substitutes (cannibalization) and adds volume in complements bought in the same basket or trip (halo). Gross lift is sales above the modeled baseline; net lift subtracts the post-promo dip and cannibalized sales, then adds halo sales. Promo profit compares actual margin with expected no-promo margin across all affected products and weeks, which also charges the discount given on baseline units.",
    voiceLineage: {
      primaryVoice: "Peter Fader · Pricing & Promotions",
      voiceId: "peter-fader",
      traditionNote: "Reflects the customer-centric view that a promotion is worth only the genuinely new purchasing it creates, not the discounts handed to customers who would have bought anyway."
    },
    typicalValues: ["Promo profit = Σ (actual units × actual margin) − Σ (baseline units × regular margin), across affected SKUs and weeks including the post-promo window", "Baseline: a forecast from non-promo weeks with seasonality, trend and price, never just the prior week", "Post-promo dip window: 2–6 weeks after the event for stockpilable goods", "Example: +800 promoted units, −300 from substitutes and +120 halo still lost $67, because a $1 discount on 1,000 baseline units cost $1,000"],
    implementationNotes: ["Fit a weekly SKU-store baseline that excludes promo weeks (or sets promo regressors to zero) and includes seasonality, price and distribution.", "Before the promotion, tag every SKU in the category as promoted, substitute, complement or unaffected, using product attributes or cross-price effects for substitutes and basket affinity (lift > 1) for complements.", "Compute unit and margin deltas versus baseline by role over the same window, including adjacent categories where complements sit.", "Measure the post-promo dip against baseline in the following weeks and subtract it from lift.", "Report gross lift, net lift and promo profit side by side for every event."],
    antiPatterns: ["Calling every unit sold on promotion, or the promoted SKU's lift alone, the promotion's result.", "Using the week before the promo as baseline when sales already dipped in anticipation.", "Building the baseline from weeks that include past promotions, which inflates it and hides lift.", "Stopping the read on the last promo day, so stockpiling looks like growth.", "Reporting revenue lift without the margin given away on baseline units."],
    triggerPhrases: ["did the promotion work", "promo lift analysis", "how much of the sale was incremental", "sales dropped after the promotion", "is the discount stealing from other products", "halo from the deal", "promo ROI"],
    companionTerms: ["promotional-pantry-loading", "exogenous-regressors-arimax", "difference-in-differences"],
    relatedTerms: ["markdown-cadence-price-anchoring", "contribution-margin-unit-econ", "sku-cannibalization-cross-effect", "price-elasticity-of-demand"],
    promptRule: "Model a no-promo baseline, net out pull-forward and cannibalization, add halo, charge the discount on baseline units, and report net margin across all affected products and weeks.",
    promptAvoid: "promoted-SKU unit lift or total units on sale reported as the promotion's result",
    demoConfig: {
      archetype: "funnel-flow-sankey",
      caption: "10,000 units sold on promotion. A last-week comparison reports 7,000 units of lift; against a modeled baseline, minus an 1,800-unit post-promo dip and net cannibalization, true incremental units are 3,400.",
      modes: [
        {
          id: "decomposed",
          label: "Decomposed",
          steps: [
            { label: "Units sold during the promo", count: 10000, pctOfStart: 100 },
            { label: "Above modeled baseline (gross lift)", count: 6000, pctOfStart: 60, dropoffNote: "4,000 units would have sold at full price" },
            { label: "Net of post-promo dip", count: 4200, pctOfStart: 42, dropoffNote: "1,800 units pulled forward from the next 4 weeks" },
            { label: "Net of cannibalization and halo", count: 3400, pctOfStart: 34, dropoffNote: "1,200 units taken from siblings, 400 halo units added" }
          ],
          headlineMetric: { label: "Net incremental units", value: "3,400 (34% of promo sales)" }
        },
        {
          id: "naive",
          label: "Naive vs last week",
          steps: [
            { label: "Units sold during the promo", count: 10000, pctOfStart: 100 },
            { label: "Above the prior week", count: 7000, pctOfStart: 70, dropoffNote: "the prior week had already dipped as shoppers waited" },
            { label: "Reported promo lift", count: 7000, pctOfStart: 70, dropoffNote: "no dip, cannibalization or halo adjustment" }
          ],
          headlineMetric: { label: "Reported lift", value: "7,000 units" }
        }
      ]
    }
  },
  {
    slug: "cross-price-elasticity-substitution",
    term: "Cross-price elasticity of demand",
    aka: ["substitution matrix", "good-better-best", "price tier ladder", "diversion ratio", "trade-down"],
    domain: "ecommerce-retail-marketing-analytics",
    short: "How a price change on one SKU moves demand to sibling tiers versus out of the brand.",
    definition: "Cross-price elasticity is the percentage change in one product's units for a 1% change in another product's price: positive means substitutes, negative means complements. In a good-better-best ladder, raising the middle tier's price sends some buyers down, some up and some to competitors, and only the last group is lost to the brand. Pricing needs the full own- and cross-elasticity matrix (or a choice model) so revenue gained on one tier is netted against volume moved between tiers and volume lost outright.",
    voiceLineage: {
      primaryVoice: "Byron Sharp · Pricing & Promotions",
      voiceId: "sharp-binet",
      traditionNote: "Draws on marketing-science evidence that buyers switch among substitutes in predictable proportions, so price effects have to be read across the whole repertoire rather than item by item."
    },
    typicalValues: [
      "Own-price elasticities for branded consumer goods often fall between −1 and −3; cross-elasticities between close tiers are positive and smaller.",
      "Diversion ratio = units gained by a sibling ÷ units lost by the repriced SKU; whatever is not diverted left the brand.",
      "Estimate from price variation not driven by demand (tests, regional price differences), never from clearance periods."
    ],
    implementationNotes: [
      "Fit log-log demand per SKU on own and sibling prices, or a multinomial logit across the tier set, on weekly store data.",
      "Report the elasticity matrix and diversion ratios, not only own-price elasticity.",
      "Simulate a price change on one tier and net the margin change across all tiers plus volume lost to the category.",
      "Validate with a regional or store-level price test before a national change."
    ],
    antiPatterns: [
      "Pricing each SKU on its own elasticity as if siblings did not exist.",
      "Counting trade-down to the cheaper tier as lost sales.",
      "Estimating elasticities from markdown periods where price fell because demand was weak.",
      "Raising the best tier and reporting its margin gain without the volume that moved down."
    ],
    triggerPhrases: [
      "if we raise the price where do customers go",
      "good better best pricing",
      "price ladder",
      "customers trading down",
      "cross elasticity between products"
    ],
    companionTerms: ["price-elasticity-of-demand", "promo-baseline-vs-incremental-lift", "price-endogeneity-elasticity"],
    relatedTerms: ["sku-cannibalization-cross-effect", "double-jeopardy-law", "sku-rationalization-long-tail", "market-basket-affinity-lift"],
    promptRule: "Price tiers on the own- and cross-elasticity matrix and net volume diverted between tiers against volume lost to the brand.",
    promptAvoid: "single-SKU elasticity that treats all lost units as lost to the brand.",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "Rows: the tier whose price rises 10%. Diagonal cells show that tier's own unit change; the rest show where its lost units go. Raising Better loses 15% of its units, yet 55% of them stay in the brand. The naive view counts all as lost.",
      rowLabels: ["Good +10%", "Better +10%", "Best +10%"],
      colLabels: ["Good", "Better", "Best", "Left the brand"],
      colorScale: "status",
      modes: [
        {
          id: "diversion",
          label: "Where lost units go",
          cells: [
            [
              { value: -18, display: "−18% units", detail: "Own-price elasticity about −1.8." },
              { value: 25, display: "25%", detail: "A quarter of Good's lost buyers trade up to Better." },
              { value: 5, display: "5%", detail: "Few jump two tiers." },
              { value: 70, display: "70%", detail: "Entry-tier buyers are the most price-driven and leave.", state: "warn" }
            ],
            [
              { value: 40, display: "40%", detail: "Trade-down to Good keeps the customer at a lower margin." },
              { value: -15, display: "−15% units", detail: "Own-price elasticity about −1.5." },
              { value: 15, display: "15%", detail: "Some buyers trade up to Best." },
              { value: 45, display: "45%", detail: "Lost to competitors or to not buying.", state: "warn" }
            ],
            [
              { value: 10, display: "10%", detail: "A small share drops two tiers." },
              { value: 55, display: "55%", detail: "Most of Best's lost buyers trade down one tier." },
              { value: -12, display: "−12% units", detail: "Own-price elasticity about −1.2." },
              { value: 35, display: "35%", detail: "Premium buyers are the least likely to leave.", state: "warn" }
            ]
          ],
          summaryReadout: { label: "Better +10%: lost units kept in the brand", value: "55%" }
        },
        {
          id: "naive",
          label: "Naive own-price view",
          cells: [
            [
              { value: -18, display: "−18% units", detail: "Same own-price response." },
              { value: 0, display: "0%", detail: "Substitution ignored." },
              { value: 0, display: "0%", detail: "Substitution ignored." },
              { value: 100, display: "100%", detail: "Every lost unit counted as lost revenue.", state: "warn" }
            ],
            [
              { value: 0, display: "0%", detail: "Trade-down ignored." },
              { value: -15, display: "−15% units", detail: "Same own-price response." },
              { value: 0, display: "0%", detail: "Trade-up ignored." },
              { value: 100, display: "100%", detail: "Overstates the loss by more than double.", state: "warn" }
            ],
            [
              { value: 0, display: "0%", detail: "Trade-down ignored." },
              { value: 0, display: "0%", detail: "Trade-down ignored." },
              { value: -12, display: "−12% units", detail: "Same own-price response." },
              { value: 100, display: "100%", detail: "Makes a premium price rise look far riskier than it is.", state: "warn" }
            ]
          ],
          summaryReadout: { label: "Better +10%: lost units kept in the brand", value: "0% (assumed)" }
        }
      ]
    }
  },
  {
    slug: "free-shipping-threshold-aov-bimodal",
    term: "Free shipping threshold",
    aka: ["free shipping minimum", "threshold bunching", "basket-builder threshold"],
    domain: "ecommerce-retail-marketing-analytics",
    short: "Setting the free-shipping minimum just above typical baskets, judged on margin after shipping.",
    definition: "A free-shipping threshold nudges customers just below it to add items, so the order-value distribution bunches just above the threshold and thins just below it. Set too low, the business pays shipping on orders that would have cleared anyway; set too high, few customers stretch and some abandon. Judge the threshold on contribution per session after shipping cost and on conversion, not on AOV alone, since filler items are often low-margin or returned.",
    voiceLineage: {
      primaryVoice: "Peter Fader · Pricing & Promotions",
      voiceId: "peter-fader",
      traditionNote: "Reflects the customer-centric habit of judging a commercial lever by its effect on profit per customer and on purchase behavior rather than by a headline average."
    },
    typicalValues: [
      "Starting heuristic: test thresholds about 15–25% above the median order value of orders placed without a threshold.",
      "Watch the share of orders landing just above the threshold and their return rate; returned filler items erode the gain.",
      "Contribution per session = conversion × (AOV × margin % − shipping cost absorbed)."
    ],
    implementationNotes: [
      "Plot the order-value histogram in narrow bins around the current and candidate thresholds.",
      "A/B test two or three thresholds on conversion, AOV, margin after shipping and returns.",
      "Tag items added to cross the threshold and track their margin and return rate.",
      "Re-test after carrier rate changes, since shipping cost moves the break-even."
    ],
    antiPatterns: [
      "Choosing the threshold that maximizes AOV while conversion falls.",
      "Ignoring orders already above the threshold, on which shipping is now given away.",
      "Reading the AOV rise after the change as customer growth.",
      "Using one threshold for regions with very different shipping costs."
    ],
    triggerPhrases: [
      "what should our free shipping threshold be",
      "raise the free shipping minimum",
      "orders bunching around one amount",
      "increase AOV with free shipping",
      "shipping cost eating margin"
    ],
    companionTerms: ["average-order-value-vs-units", "contribution-margin-unit-econ", "cart-abandonment-checkout-funnel"],
    relatedTerms: ["mean-vs-median-skewed", "bundle-attach-rate-margin-check", "return-rate-net-demand"],
    promptRule: "Test free-shipping thresholds on conversion and contribution per session after shipping and returns, not on AOV.",
    promptAvoid: "picking the threshold that maximizes AOV.",
    demoConfig: {
      archetype: "distribution-drift-lab",
      caption: "Order mix in $15 bands. Baskets building toward a threshold one band up (slider 1) give PSI 0.40, past the 0.25 major-shift line; half a band gives 0.06. A shifted mix is the cue to recheck margin after shipping, not to celebrate AOV.",
      metricLabel: "Share of orders by order value",
      baselineBins: [6, 12, 16, 20, 14, 10, 8, 6, 5, 3],
      binLabels: ["$0–15", "$15–30", "$30–45", "$45–60", "$60–75", "$75–90", "$90–105", "$105–120", "$120–150", "$150+"],
      sliders: [
        { id: "meanShift", label: "Basket build toward the threshold (bands)", min: 0, max: 2, step: 0.25, defaultValue: 1 }
      ],
      toggles: [{ id: "showReference", label: "Show orders before the threshold", defaultChecked: true }],
      statLabel: "PSI",
      alertThreshold: 0.25
    }
  },
  {
    slug: "bundle-attach-rate-margin-check",
    term: "Bundle attach rate & margin-dilution audit",
    aka: ["bundle margin dilution", "bundle attach rate", "bundle cannibalization", "bundle profitability audit"],
    domain: "ecommerce-retail-marketing-analytics",
    short: "Checking whether bundles add contribution per eligible visitor after discounts.",
    definition: "A bundle discounts a set of items sold together, so extra orders or extra items sold must cover the discount and any other added cost. Customers who would have bought the same set at full price get the discount without adding sales. Compare contribution per eligible visitor in randomized bundle and control groups, including visitors who buy nothing. Baseline co-purchase rate, conversion, attach rate and contribution per order then explain the result.",
    voiceLineage: {
      primaryVoice: "Peter Fader · Pricing & Promotions",
      voiceId: "peter-fader",
      traditionNote: "Applies the customer-centric focus on incremental behavior and profit per customer to bundling, asking which buyers actually changed what they purchased."
    },
    typicalValues: [
      "Baseline co-purchase rate: the share of orders containing the bundle items together before the bundle existed.",
      "Break-even: contribution per eligible visitor after discounts and costs matches control.",
      "Compare contribution per randomized visitor between bundle and control."
    ],
    implementationNotes: [
      "Measure the pre-launch co-purchase rate for the bundle items from order lines.",
      "Launch the bundle to a random share of traffic or regions and log exposure.",
      "Compare contribution per visitor after discounts and shipping. Check conversion, attach rate and contribution per order.",
      "Retire bundles that reduce contribution per eligible visitor even when revenue per order rose."
    ],
    antiPatterns: [
      "Discounting frequent co-purchases without checking for extra orders.",
      "Reporting higher gross revenue per order without subtracting the discount on items customers would have bought.",
      "Counting every bundle sale as incremental.",
      "Pricing the bundle against list prices that rarely apply because the items are often on promotion."
    ],
    triggerPhrases: [
      "are bundles profitable",
      "bundle discount",
      "frequently bought together offer",
      "bundle raised AOV but margin fell",
      "should we bundle these products"
    ],
    companionTerms: ["market-basket-affinity-lift", "contribution-margin-unit-econ", "promo-baseline-vs-incremental-lift"],
    relatedTerms: ["average-order-value-vs-units", "free-shipping-threshold-aov-bimodal", "multi-product-cross-sell-lift"],
    promptRule: "Judge bundles on contribution per randomized visitor versus control, net of discounts and other variable costs.",
    promptAvoid: "gross AOV, contribution per order or bundle unit counts alone as proof a bundle works.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "Equal random groups, 10,000 orders each. Attach rate rises from 30% to 36% and gross AOV rises 5%. After $10 off all 3,600 bundles, contribution falls from $30.00 to $27.90 per order and 7% per visitor.",
      leftTable: {
        name: "bundle_test",
        columns: ["arm", "orders", "orders_with_both", "gross_revenue", "bundle_discount", "cogs"],
        rows: [
          ["control", 10000, 3000, 600000, 0, 300000],
          ["bundle", 10000, 3600, 630000, 36000, 315000]
        ]
      },
      modes: [
        {
          id: "gross-aov",
          label: "Gross AOV",
          sqlSnippet: "SELECT arm, gross_revenue / orders AS gross_aov\nFROM bundle_test;",
          outputColumns: ["arm", "gross_aov"],
          outputRows: [["control", "$60.00"], ["bundle", "$63.00"]],
          status: "warn",
          metricReadout: { label: "Bundle gross AOV", value: "$63.00", delta: "+5.0%" }
        },
        {
          id: "attach",
          label: "Attach rate",
          sqlSnippet: "SELECT arm, orders_with_both * 100.0 / orders AS attach_pct\nFROM bundle_test;",
          outputColumns: ["arm", "attach_pct"],
          outputRows: [["control", "30.0%"], ["bundle", "36.0%"]],
          status: "ok",
          metricReadout: { label: "Attach lift", value: "+6.0 pp", delta: "600 extra attaches" }
        },
        {
          id: "contribution",
          label: "Contribution per order",
          sqlSnippet: "SELECT arm,\n  (gross_revenue - bundle_discount - cogs) * 1.0 / orders AS contribution_per_order\nFROM bundle_test;",
          outputColumns: ["arm", "contribution_per_order"],
          outputRows: [["control", "$30.00"], ["bundle", "$27.90"]],
          status: "error",
          metricReadout: { label: "Bundle contribution per order", value: "$27.90", delta: "−$2.10 vs control" },
          highlightRows: [1]
        }
      ]
    }
  },
  {
    slug: "markdown-cadence-price-anchoring",
    term: "Discount dependency",
    aka: ["promotional conditioning", "reference price erosion", "full-price erosion"],
    domain: "ecommerce-retail-marketing-analytics",
    short: "Frequent discounting trains buyers to wait for deals and resets the price they see as normal.",
    definition: "Customers anchor on the prices they see most often, so a brand that runs sitewide promotions most weeks resets its reference price to the discounted level and teaches buyers to wait. The symptoms are a rising share of revenue sold on promotion, falling full-price sell-through and conversion that sags between events, even when each promotion looks profitable on its own. Watch the quarterly trend in promo share of units and in full-price conversion, not the lift of the latest event.",
    voiceLineage: {
      primaryVoice: "Byron Sharp · Pricing & Promotions",
      voiceId: "sharp-binet",
      traditionNote: "Draws on marketing-science findings that price promotions mostly reward existing buyers and rarely build lasting sales, so heavy discounting risks training the customer base instead of growing it."
    },
    typicalValues: [
      "Track the share of units and of revenue sold at a discount by month; a steady quarterly rise is the early warning.",
      "Compare full-price conversion in non-promo weeks year over year to see whether shoppers are waiting.",
      "The shorter the gap between events, the faster the reference price resets."
    ],
    implementationNotes: [
      "Tag every order line with list price, paid price and promo id so discount share is exact.",
      "Plot promo share of units and full-price sell-through by quarter and category.",
      "Measure the demand dip in the weeks before habitual or announced events.",
      "Test fewer, deeper or targeted promotions in some regions and compare full-price demand."
    ],
    antiPatterns: [
      "Judging each promotion by its own lift while total full-price demand erodes.",
      "Adding an event every time the revenue plan falls behind.",
      "Dismissing the dip before predictable sales as noise.",
      "Calling rising promo share healthy because revenue is up."
    ],
    triggerPhrases: [
      "customers only buy on sale",
      "too many promotions",
      "full price sales declining",
      "shoppers wait for the next sale",
      "are we over-discounting"
    ],
    companionTerms: ["promo-baseline-vs-incremental-lift", "markdown-optimization-clearance", "price-elasticity-of-demand"],
    relatedTerms: ["discount-hunter-adverse-selection", "promotional-pantry-loading", "mental-physical-availability", "double-jeopardy-law"],
    promptRule: "Track promo share of units and full-price conversion over quarters before adding promotional events.",
    promptAvoid: "approving promotions on single-event lift alone.",
    demoConfig: {
      archetype: "curve-slider-sim",
      caption: "Illustrative curve. Once 40% of weeks carry a sitewide promotion, half of units sell discounted; by 67% of weeks, 90% do. A conditioned base (midpoint 25%) reaches 90% at 52% of weeks.",
      xLabel: "Weeks with a sitewide promotion (%)",
      yLabel: "Units sold on discount (%)",
      xRange: [0, 100],
      yRange: [0, 100],
      formulaId: "sigmoid-response",
      sliders: [
        { id: "midpoint", label: "Conditioning point (promo weeks)", min: 10, max: 80, step: 5, defaultValue: 40, unit: "%" },
        { id: "steepness", label: "Conditioning speed", min: 0.02, max: 0.2, step: 0.01, defaultValue: 0.08 }
      ],
      presets: [
        { label: "Disciplined calendar", values: { midpoint: 55 } },
        { label: "Current", values: { midpoint: 40 } },
        { label: "Conditioned base", values: { midpoint: 25 } }
      ],
      readouts: [
        { id: "atMid", label: "Units on discount at the conditioning point", unit: "%" },
        { id: "x90", label: "Promo-week share where 90% of units sell discounted", unit: "%" }
      ]
    }
  },
  {
    slug: "price-endogeneity-elasticity",
    term: "Price endogeneity in elasticity estimates",
    aka: ["price-test interference", "historical price variance", "observational elasticity bias", "clearance price confounding", "price test leakage"],
    domain: "ecommerce-retail-marketing-analytics",
    short: "History-based elasticity fails when prices rarely moved or only fell in weak-demand weeks.",
    definition: "Elasticity estimated from historical sales needs price variation unrelated to demand, yet most retail price changes are clearance markdowns timed to weak demand or promotions timed to peaks. Price is then endogenous: regressing units on it mixes the price effect with the demand state that triggered the change, and SKUs whose price barely moved give estimates dominated by noise. Credible elasticity comes from randomized or staggered price tests by region, store or time block, from instruments such as cost shocks, or from models that control the demand state, and tests must stop customers from seeing or switching to the other arm's price.",
    voiceLineage: {
      primaryVoice: "Judea Pearl · Pricing & Promotions",
      voiceId: "kohavi-pearl",
      traditionNote: "Treats a price change as an intervention whose effect is identifiable only once the backdoor path through the demand conditions that triggered it is blocked."
    },
    typicalValues: [
      "Few price changes per SKU over the history, or changes only during clearance, mean the data cannot identify elasticity.",
      "Randomize at a unit customers cannot easily cross (region, store cluster or time block) and check online-to-store leakage.",
      "Plausibility check: own-price elasticity is negative for almost all goods; positive or near-zero estimates usually signal confounding."
    ],
    implementationNotes: [
      "Audit price history per SKU: how often price changed, by how much, and whether changes coincided with stock or season events.",
      "Model clearance periods separately and add demand-state controls (season, stock level, lifecycle stage).",
      "Run randomized price tests by region or time block, with guardrails for cross-arm leakage.",
      "Compare observational and test-based elasticities before letting either set prices."
    ],
    antiPatterns: [
      "Fitting log units on log price across all history, clearance included, and calling it elasticity.",
      "Reporting an elasticity for a SKU whose price changed twice in three years.",
      "Testing a price online while nearby stores show the control price, then ignoring cross-channel switching.",
      "Reading a positive elasticity as prestige pricing instead of confounding."
    ],
    triggerPhrases: [
      "price elasticity from historical data",
      "elasticity looks wrong",
      "lower prices didn't increase sales",
      "should we A/B test prices",
      "dynamic pricing model"
    ],
    companionTerms: ["price-elasticity-of-demand", "confounding-backdoor-criterion", "switchback-experiment"],
    relatedTerms: ["cross-price-elasticity-substitution", "instrumental-variables", "network-effects-sutva", "stockout-censored-demand", "markdown-optimization-clearance"],
    promptRule: "Estimate price elasticity from randomized or demand-independent price variation, with demand-state controls and leakage checks.",
    promptAvoid: "regressing units on historical prices that moved only with clearance or promotions.",
    demoConfig: {
      archetype: "ab-stat-calculator",
      caption: "Read pp as % change in units for a 10% price cut. The true response is 12; past cuts landed in weeks with 9 points weaker demand, so history shows 3, implying elasticity −0.3 instead of −1.2. Toggle the adjustment.",
      calculatorId: "confounder-adjustment",
      sliders: [
        { id: "trueEffect", label: "True unit lift from a 10% price cut", min: 0, max: 30, step: 1, defaultValue: 12, unit: "pp" },
        { id: "confounding", label: "Share of past cuts timed to weak demand", min: 0, max: 1, step: 0.1, defaultValue: 1 },
        { id: "confounderGap", label: "Demand gap in those weeks", min: -20, max: 0, step: 1, defaultValue: -9, unit: "pp" }
      ],
      toggles: [{ id: "adjust", label: "Control for demand state (or randomize price)", defaultChecked: false }],
      verdictLabels: { pass: "Estimate matches the true price response", fail: "Historical prices are confounded with demand" }
    }
  },
  {
    slug: "open-to-buy-otb-budget",
    term: "Open-to-buy (OTB) inventory planning",
    aka: ["open to buy", "OTB", "merchandise purchase budget", "receipt plan"],
    domain: "ecommerce-retail-marketing-analytics",
    short: "Buying budget = planned sales + markdowns + target end stock − start stock − stock on order.",
    definition: "Open-to-buy is the merchandise budget still available for a period: planned sales plus planned markdowns plus planned ending inventory, minus beginning inventory and stock already on order, usually all at retail value. It ties purchasing to the sales forecast and the inventory turn target, so buyers neither overbuy into markdowns nor starve top sellers. Every input is a forecast, so OTB is re-planned as actual sales and receipts land and is carried with a range, not one number.",
    voiceLineage: {
      primaryVoice: "Rob Hyndman · Inventory & Merchandising",
      voiceId: "rob-hyndman",
      traditionNote: "Connects merchandise planning to the forecasting tradition, where a purchase budget is only as good as the probabilistic sales forecast and regular re-forecasting behind it."
    },
    typicalValues: [
      "OTB at retail = planned sales + planned markdowns + planned end-of-month inventory − beginning inventory − on order.",
      "OTB at cost = OTB at retail × (1 − planned initial markup %).",
      "Re-plan monthly, or weekly in season, and hold part of the budget back for reorders of proven sellers."
    ],
    implementationNotes: [
      "Pull the sales forecast by category and month, with interval bounds, from the demand planning model.",
      "Set target ending inventory from the weeks-of-supply or turn goal.",
      "Subtract beginning inventory and open purchase orders at the same valuation, retail or cost.",
      "Recompute as actuals land and flag categories whose OTB went negative (overbought)."
    ],
    antiPatterns: [
      "Ignoring open purchase orders, so the same budget is spent twice.",
      "Mixing retail and cost valuations in one formula.",
      "Leaving planned markdowns out, so ending inventory is overstated.",
      "Treating a point forecast as certain and committing the whole budget pre-season."
    ],
    triggerPhrases: [
      "how much inventory should we buy",
      "open to buy",
      "merchandise budget",
      "buying plan for next season",
      "we overbought"
    ],
    companionTerms: ["sell-through-rate-weeks-supply", "inventory-turnover-vs-dio", "prediction-interval"],
    relatedTerms: ["markdown-optimization-clearance", "safety-stock-reorder-point", "gmroi-inventory-productivity", "hierarchical-reconciliation", "new-item-launch-analog-curve"],
    promptRule: "Compute open-to-buy from forecast sales, planned markdowns and target ending stock minus on-hand and on-order, at one valuation.",
    promptAvoid: "purchase budgets that ignore open orders or planned markdowns.",
    demoConfig: {
      archetype: "funnel-flow-sankey",
      caption: "$1.5M of planned sales, markdowns and ending stock, minus $800k on hand and $300k on order, leaves $400k OTB at retail ($180k at cost). Forgetting open POs inflates it to $315k at cost; a 15% softer forecast cuts it to $119k.",
      modes: [
        {
          id: "plan",
          label: "Plan",
          steps: [
            { label: "Planned sales + markdowns + ending stock ($ retail)", count: 1500000, pctOfStart: 100, dropoffNote: "$900k sales, $100k markdowns, $500k ending inventory" },
            { label: "Minus beginning inventory", count: 700000, pctOfStart: 46.7, dropoffNote: "$800k on hand" },
            { label: "Minus open purchase orders (OTB at retail)", count: 400000, pctOfStart: 26.7, dropoffNote: "$300k already on order" },
            { label: "OTB at cost (55% initial markup)", count: 180000, pctOfStart: 12, dropoffNote: "valued at cost, not retail" }
          ],
          headlineMetric: { label: "OTB at cost", value: "$180,000" }
        },
        {
          id: "ignore-on-order",
          label: "Open POs ignored",
          steps: [
            { label: "Planned sales + markdowns + ending stock ($ retail)", count: 1500000, pctOfStart: 100 },
            { label: "Minus beginning inventory", count: 700000, pctOfStart: 46.7 },
            { label: "Open purchase orders not subtracted", count: 700000, pctOfStart: 46.7, dropoffNote: "$300k of stock bought twice" },
            { label: "OTB at cost (55% initial markup)", count: 315000, pctOfStart: 21 }
          ],
          headlineMetric: { label: "OTB at cost", value: "$315,000 (overbuys $135,000)" }
        },
        {
          id: "soft-forecast",
          label: "Forecast −15%",
          steps: [
            { label: "Planned sales + markdowns + ending stock ($ retail)", count: 1365000, pctOfStart: 100, dropoffNote: "planned sales cut to $765k" },
            { label: "Minus beginning inventory", count: 565000, pctOfStart: 41.4 },
            { label: "Minus open purchase orders (OTB at retail)", count: 265000, pctOfStart: 19.4 },
            { label: "OTB at cost (55% initial markup)", count: 119250, pctOfStart: 8.74 }
          ],
          headlineMetric: { label: "OTB at cost", value: "$119,250" }
        }
      ]
    }
  },
  {
    slug: "inventory-turnover-vs-dio",
    term: "Inventory turnover & days inventory outstanding (DIO)",
    aka: ["inventory turns", "stock turn", "days inventory outstanding", "inventory days on hand"],
    domain: "ecommerce-retail-marketing-analytics",
    short: "COGS ÷ average inventory at cost, and its inverse in days, read by category, never blended.",
    definition: "Inventory turnover is cost of goods sold for a period divided by average inventory at cost, and DIO states the same thing in days (365 ÷ annual turns): how long cash sits on the shelf before it sells. A single company number blends fast basics with slow seasonal and long-tail stock, so categories at stockout risk (very high turns, thin cover) and dead-stock traps (very low turns) cancel out. Compute turns at cost on average rather than ending inventory, and read them with gross margin (GMROI) and in-stock rate.",
    voiceLineage: {
      primaryVoice: "Peter Fader · Inventory & Merchandising",
      voiceId: "peter-fader",
      traditionNote: "Applies the customer-base-audit habit of breaking a healthy-looking average into very different segments to inventory, where blended turns hide both stockouts and dead stock."
    },
    typicalValues: [
      "Turns = annual COGS ÷ average inventory at cost; DIO = 365 ÷ turns.",
      "Average inventory = mean of monthly or weekly snapshots, not (start + end) ÷ 2, for seasonal businesses.",
      "Flag categories whose DIO is shorter than replenishment lead time (stockout risk) and stock older than a full season (dead stock)."
    ],
    implementationNotes: [
      "Build monthly inventory snapshots at cost by category and SKU.",
      "Compute trailing-12-month COGS and average inventory per category.",
      "Plot turns against gross margin and in-stock rate to separate efficient categories from starved ones.",
      "Age inventory and isolate units past a set age as dead-stock candidates."
    ],
    antiPatterns: [
      "Computing turns from sales at retail over inventory at cost.",
      "Using year-end inventory for a business that stocks up before peak.",
      "Celebrating higher turns that come from stockouts.",
      "Reporting one company-wide DIO that hides a dead-stock category."
    ],
    triggerPhrases: [
      "inventory turnover",
      "how fast does our stock sell",
      "cash tied up in inventory",
      "dead stock",
      "days of inventory by category"
    ],
    companionTerms: ["gmroi-inventory-productivity", "sell-through-rate-weeks-supply", "stockout-lost-sales-rate"],
    relatedTerms: ["abc-xyz-sku-classification", "open-to-buy-otb-budget", "semi-additive-facts", "periodic-snapshot-fact"],
    promptRule: "Compute turns and DIO at cost on average inventory by category, read with margin and in-stock rate.",
    promptAvoid: "one blended turnover figure, or turns on ending inventory.",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "Blended turns of 5.3 hide basics at 12 turns with an 82% in-stock rate (stockouts) and long-tail SKUs at 304 days of inventory (dead stock). Year-end inventory flatters every category: blended turns read 7.5.",
      rowLabels: ["Basics", "Seasonal apparel", "Accessories", "Long-tail SKUs"],
      colLabels: ["Turns", "DIO (days)", "In-stock rate", "Gross margin"],
      colorScale: "status",
      modes: [
        {
          id: "average",
          label: "Average inventory",
          cells: [
            [
              { value: 12, display: "12.0", detail: "$6.0M COGS on $0.5M average inventory." },
              { value: 30, display: "30", detail: "About a month of cover." },
              { value: 82, display: "82%", detail: "High turns here come from running out.", state: "warn" },
              { value: 38, display: "38%", detail: "Lowest margin, highest velocity." }
            ],
            [
              { value: 4, display: "4.0", detail: "$4.0M COGS on $1.0M average inventory." },
              { value: 91, display: "91", detail: "One season of cover." },
              { value: 95, display: "95%", detail: "Healthy availability." },
              { value: 55, display: "55%", detail: "Full-price margin before markdowns." }
            ],
            [
              { value: 5.2, display: "5.2", detail: "$2.6M COGS on $0.5M average inventory." },
              { value: 70, display: "70", detail: "About ten weeks of cover." },
              { value: 96, display: "96%", detail: "Healthy availability." },
              { value: 62, display: "62%", detail: "Best margin in the range." }
            ],
            [
              { value: 1.2, display: "1.2", detail: "$0.6M COGS on $0.5M average inventory." },
              { value: 304, display: "304", detail: "Ten months of cover: dead-stock risk.", state: "warn" },
              { value: 99, display: "99%", detail: "Always in stock because it rarely sells." },
              { value: 45, display: "45%", detail: "Margin will fall once it is cleared." }
            ]
          ],
          summaryReadout: { label: "Blended turns (DIO)", value: "5.3 (69 days)" }
        },
        {
          id: "year-end",
          label: "Year-end inventory",
          cells: [
            [
              { value: 15, display: "15.0", detail: "Year-end stock $0.4M after the holiday sell-down." },
              { value: 24, display: "24", detail: "Looks leaner than it runs." },
              { value: 82, display: "82%", detail: "Same stockouts.", state: "warn" },
              { value: 38, display: "38%", detail: "Unchanged." }
            ],
            [
              { value: 8, display: "8.0", detail: "Year-end stock $0.5M, half the average." },
              { value: 46, display: "46", detail: "Halves the apparent cover." },
              { value: 95, display: "95%", detail: "Unchanged." },
              { value: 55, display: "55%", detail: "Unchanged." }
            ],
            [
              { value: 6.5, display: "6.5", detail: "Year-end stock $0.4M." },
              { value: 56, display: "56", detail: "Two weeks shorter than reality." },
              { value: 96, display: "96%", detail: "Unchanged." },
              { value: 62, display: "62%", detail: "Unchanged." }
            ],
            [
              { value: 1.3, display: "1.3", detail: "Year-end stock $0.46M." },
              { value: 280, display: "280", detail: "Still dead stock.", state: "warn" },
              { value: 99, display: "99%", detail: "Unchanged." },
              { value: 45, display: "45%", detail: "Unchanged." }
            ]
          ],
          summaryReadout: { label: "Blended turns (DIO)", value: "7.5 (49 days), overstated" }
        }
      ]
    }
  },
  {
    slug: "size-color-broken-assortment",
    term: "Broken size run",
    aka: ["broken assortment", "size run fragmentation", "core size stockout"],
    domain: "ecommerce-retail-marketing-analytics",
    short: "A style with units left can still lose most of its sales once the core sizes sell out.",
    definition: "Apparel and footwear demand is spread across a size curve with most of it in the core sizes, so a style with plenty of total units is effectively out of stock once the middle sizes sell through and only fringe sizes remain. Style-level in-stock and weeks-of-supply metrics hide this, and the lost sales are censored: the style simply stops selling and looks like fading demand. Plan with availability weighted by the size curve, consolidate broken runs across locations, and forecast and replenish by size.",
    voiceLineage: {
      primaryVoice: "Rob Hyndman · Inventory & Merchandising",
      voiceId: "rob-hyndman",
      traditionNote: "Draws on the forecasting view that recorded sales are demand censored by availability, so planning has to model what was missed at the level where stockouts actually happen."
    },
    typicalValues: [
      "Size-weighted availability = Σ over sizes of (size share of demand × in-stock flag).",
      "Treat a style as broken once size-weighted availability falls below an agreed bar, even with units on hand.",
      "Derive the size curve from periods of full size availability, by category and region."
    ],
    implementationNotes: [
      "Estimate each category's size curve from unconstrained sales periods.",
      "Compute size-weighted availability daily per style and location.",
      "Flag broken runs and consolidate fringe sizes to fewer locations or move them to markdown.",
      "Correct lost sales during broken periods before using the history to forecast."
    ],
    antiPatterns: [
      "Reporting a style as in stock because it has 40 units left.",
      "Reading the sales drop after core sizes sell out as declining demand.",
      "Buying next season with flat size ratios instead of the observed curve.",
      "Marking down the whole style when only fringe sizes remain."
    ],
    triggerPhrases: [
      "we have stock but sales dropped",
      "only small and XL left",
      "size curve",
      "broken sizes",
      "style looks in stock but isn't selling"
    ],
    companionTerms: ["stockout-censored-demand", "stockout-lost-sales-rate", "sell-through-rate-weeks-supply"],
    relatedTerms: ["markdown-optimization-clearance", "abc-xyz-sku-classification", "safety-stock-reorder-point", "hierarchical-reconciliation"],
    promptRule: "Measure availability weighted by the size curve and correct censored sales during broken-size periods.",
    promptAvoid: "style-level unit counts treated as availability.",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "M and L carry 70% of this style's demand. With them sold out, 40 units remain in XS, S, XL and XXL, yet size-weighted availability is 30%: the style loses 70% of its sales while showing stock.",
      rowLabels: ["XS", "S", "M", "L", "XL", "XXL"],
      colLabels: ["Demand share", "Units on hand", "Demand served"],
      colorScale: "status",
      modes: [
        {
          id: "full-run",
          label: "Full run",
          cells: [
            [{ value: 8, display: "8%", detail: "Fringe size." }, { value: 6, display: "6", detail: "Stocked to the curve." }, { value: 8, display: "8%", detail: "All demand served." }],
            [{ value: 12, display: "12%", detail: "Near-core size." }, { value: 10, display: "10", detail: "Stocked to the curve." }, { value: 12, display: "12%", detail: "All demand served." }],
            [{ value: 35, display: "35%", detail: "Core size." }, { value: 24, display: "24", detail: "Deepest buy." }, { value: 35, display: "35%", detail: "All demand served." }],
            [{ value: 35, display: "35%", detail: "Core size." }, { value: 24, display: "24", detail: "Deepest buy." }, { value: 35, display: "35%", detail: "All demand served." }],
            [{ value: 6, display: "6%", detail: "Fringe size." }, { value: 8, display: "8", detail: "Slightly over-bought." }, { value: 6, display: "6%", detail: "All demand served." }],
            [{ value: 4, display: "4%", detail: "Fringe size." }, { value: 4, display: "4", detail: "Stocked to the curve." }, { value: 4, display: "4%", detail: "All demand served." }]
          ],
          summaryReadout: { label: "Size-weighted availability", value: "100% (76 units)" }
        },
        {
          id: "broken-run",
          label: "Broken run",
          cells: [
            [{ value: 8, display: "8%", detail: "Fringe size." }, { value: 12, display: "12", detail: "Leftover depth." }, { value: 8, display: "8%", detail: "Served." }],
            [{ value: 12, display: "12%", detail: "Near-core size." }, { value: 10, display: "10", detail: "Leftover depth." }, { value: 12, display: "12%", detail: "Served." }],
            [{ value: 35, display: "35%", detail: "Core size." }, { value: 0, display: "0", detail: "Sold out.", state: "warn" }, { value: 0, display: "0%", detail: "35% of demand lost and unrecorded.", state: "warn" }],
            [{ value: 35, display: "35%", detail: "Core size." }, { value: 0, display: "0", detail: "Sold out.", state: "warn" }, { value: 0, display: "0%", detail: "35% of demand lost and unrecorded.", state: "warn" }],
            [{ value: 6, display: "6%", detail: "Fringe size." }, { value: 10, display: "10", detail: "Leftover depth." }, { value: 6, display: "6%", detail: "Served." }],
            [{ value: 4, display: "4%", detail: "Fringe size." }, { value: 8, display: "8", detail: "Leftover depth." }, { value: 4, display: "4%", detail: "Served." }]
          ],
          summaryReadout: { label: "Size-weighted availability", value: "30% (40 units on hand)" }
        }
      ]
    }
  },
  {
    slug: "stockout-lost-sales-rate",
    term: "In-stock rate (weighted by demand velocity)",
    aka: ["demand-weighted in-stock", "weighted availability", "on-shelf availability", "lost sales rate"],
    domain: "ecommerce-retail-marketing-analytics",
    short: "In-stock % weighted by each SKU's demand, so a hero stockout counts more than a dead SKU.",
    definition: "Unweighted in-stock rate counts the share of SKU-locations with stock, so a dead SKU that is always available counts as much as a hero SKU that is out for a week. Weighting each SKU-location by its expected demand (forecast or unconstrained sales rate) turns the metric into the share of demand that found stock, and its complement estimates the lost-sales rate. Expected demand during a stockout must come from a forecast or the pre-stockout rate, because recorded sales during the gap are zero.",
    voiceLineage: {
      primaryVoice: "Rob Hyndman · Inventory & Merchandising",
      voiceId: "rob-hyndman",
      traditionNote: "Reflects the forecasting practice of weighting accuracy and service metrics by volume so the items that matter most dominate the score."
    },
    typicalValues: [
      "Weighted in-stock = Σ (expected demand × in-stock flag) ÷ Σ expected demand, by day and SKU-location.",
      "Lost units ≈ expected demand on out-of-stock days; lost-sales rate = lost units ÷ total expected demand.",
      "Report both versions; a wide gap means stockouts are concentrated in fast movers."
    ],
    implementationNotes: [
      "Build a daily SKU × location table with on-hand, an in-stock flag and expected demand from the forecast.",
      "Exclude intentionally discontinued SKUs, which should not count as out of stock.",
      "Compute weighted in-stock and estimated lost units, then roll up to category and region.",
      "Alert on the hero SKUs contributing most to lost sales."
    ],
    antiPatterns: [
      "Reporting 97% in stock while the top 20 SKUs were out for days.",
      "Weighting by recorded sales during the stockout, which are zero.",
      "Counting discontinued or not-yet-launched SKUs in the denominator.",
      "Averaging store in-stock rates without weighting by store demand."
    ],
    triggerPhrases: [
      "in-stock rate looks great but we lost sales",
      "measure stockouts",
      "weighted in stock",
      "on shelf availability",
      "lost sales from stockouts"
    ],
    companionTerms: ["stockout-censored-demand", "safety-stock-reorder-point", "size-color-broken-assortment"],
    relatedTerms: ["avg-of-averages-simpson-sql", "abc-xyz-sku-classification", "inventory-turnover-vs-dio", "semi-additive-facts", "available-to-promise-atp"],
    promptRule: "Weight in-stock rate by expected demand per SKU-location and report estimated lost units.",
    promptAvoid: "unweighted SKU in-stock percentages.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "Eight SKUs over one week. Counting SKU-days, 89.3% are in stock. Weighted by expected demand, only 63.4% of demand found stock: the two hero SKUs lost 320 of 875 expected units.",
      leftTable: {
        name: "sku_week_availability",
        columns: ["sku", "expected_units", "in_stock_days", "days"],
        rows: [
          ["HERO-01", 420, 3, 7],
          ["HERO-02", 280, 5, 7],
          ["CORE-11", 140, 7, 7],
          ["TAIL-31", 7, 7, 7],
          ["TAIL-32", 7, 7, 7],
          ["TAIL-33", 7, 7, 7],
          ["TAIL-34", 7, 7, 7],
          ["TAIL-35", 7, 7, 7]
        ]
      },
      modes: [
        {
          id: "unweighted",
          label: "Unweighted SKU-days",
          sqlSnippet: "SELECT SUM(in_stock_days) * 100.0 / SUM(days) AS in_stock_pct\nFROM sku_week_availability;",
          outputColumns: ["in_stock_pct"],
          outputRows: [["89.3%"]],
          status: "warn",
          metricReadout: { label: "In-stock rate", value: "89.3%" }
        },
        {
          id: "weighted",
          label: "Demand-weighted",
          sqlSnippet: "SELECT SUM(expected_units * in_stock_days / days) * 100.0\n       / SUM(expected_units) AS weighted_in_stock_pct\nFROM sku_week_availability;",
          outputColumns: ["weighted_in_stock_pct"],
          outputRows: [["63.4%"]],
          status: "error",
          metricReadout: { label: "Weighted in-stock", value: "63.4%", delta: "−25.9 pp vs unweighted" }
        },
        {
          id: "lost-units",
          label: "Lost units by SKU",
          sqlSnippet: "SELECT sku, expected_units * (days - in_stock_days) / days AS lost_units\nFROM sku_week_availability\nORDER BY lost_units DESC LIMIT 3;",
          outputColumns: ["sku", "lost_units"],
          outputRows: [["HERO-01", 240], ["HERO-02", 80], ["CORE-11", 0]],
          status: "warn",
          metricReadout: { label: "Lost units", value: "320 of 875", delta: "36.6% of demand" },
          highlightRows: [0, 1]
        }
      ]
    }
  },
  {
    slug: "new-item-launch-analog-curve",
    term: "Like-item forecasting",
    aka: ["launch ramp curve", "new SKU forecast", "analog launch matching", "like-for-like launch curve"],
    domain: "ecommerce-retail-marketing-analytics",
    short: "Forecasting a new SKU from similar past launches, then rescaling fast on week 1–2 sales.",
    definition: "A new SKU has no history, so its forecast borrows the shape and scale of analog launches matched on attributes such as category, price tier, channel and season. The analogs give a ramp curve (cumulative share of season sales by week since launch) and a volume range, and the first one or two weeks of actual sales rescale it quickly, since early weeks say a lot about level and little about shape. Planning should carry the analog spread as an interval and agree in advance which early reads trigger a reorder or a markdown.",
    voiceLineage: {
      primaryVoice: "Rob Hyndman · Inventory & Merchandising",
      voiceId: "rob-hyndman",
      traditionNote: "Extends the forecasting tradition's use of related series and judgmental analogs for items with no history, paired with honest intervals and rapid updating."
    },
    typicalValues: [
      "Choose 3–10 analogs on category, price band, launch season and channel; use their median curve and the spread as the interval.",
      "Rescale after week 1–2: level = actual cumulative units ÷ the analog's cumulative share at the same week.",
      "Weight analogs by similarity and recency, and drop launches distorted by stockouts."
    ],
    implementationNotes: [
      "Store past launch curves as cumulative share of first-season units by week since launch, with item attributes.",
      "Select analogs by attribute match or a similarity model, excluding stockout-censored launches.",
      "Forecast with the analog median curve times a pre-launch volume estimate, carrying the analog spread.",
      "Re-forecast after each early week and apply the agreed reorder or markdown rule."
    ],
    antiPatterns: [
      "Forecasting a new item from the category average with no ramp shape.",
      "Using one hand-picked analog as if it were certain.",
      "Extrapolating week-1 sales flat across the season.",
      "Ignoring that the analog sold out early, which censors its curve."
    ],
    triggerPhrases: [
      "forecast a new product",
      "no sales history",
      "how much should we order for the launch",
      "launch curve",
      "similar products to forecast from"
    ],
    companionTerms: ["cold-start-new-product-forecast", "prediction-interval", "stockout-censored-demand"],
    relatedTerms: ["open-to-buy-otb-budget", "global-vs-local-forecast-models", "hierarchical-bayesian-shrinkage", "sell-through-rate-weeks-supply"],
    promptRule: "Forecast new SKUs from several attribute-matched analog launch curves with an interval, and rescale on early weeks.",
    promptAvoid: "category averages or a single analog treated as certain.",
    demoConfig: {
      archetype: "curve-slider-sim",
      caption: "Cumulative share of first-season units by week since launch. The matched analog reaches 90% at week 14.3; a trend-item analog gets there by week 8.7 and a core basic by week 19.8, so the analog choice sets reorder timing.",
      xLabel: "Weeks since launch",
      yLabel: "Cumulative share of season units (%)",
      xRange: [0, 26],
      yRange: [0, 100],
      formulaId: "sigmoid-response",
      sliders: [
        { id: "midpoint", label: "Week reaching half of season units", min: 2, max: 16, step: 1, defaultValue: 8, unit: "wks" },
        { id: "steepness", label: "Ramp speed", min: 0.1, max: 1, step: 0.05, defaultValue: 0.35 }
      ],
      presets: [
        { label: "Matched analog", values: { midpoint: 8, steepness: 0.35 } },
        { label: "Trend item", values: { midpoint: 5, steepness: 0.6 } },
        { label: "Core basic", values: { midpoint: 11, steepness: 0.25 } }
      ],
      readouts: [
        { id: "x90", label: "Week reaching 90% of season units", unit: "wks" },
        { id: "slopeAtMid", label: "Peak weekly share", unit: "%" }
      ]
    }
  },
  {
    slug: "return-bracketing-sizing-abuse",
    term: "Bracketing and wardrobing",
    aka: ["bracketing", "size bracketing", "wardrobing", "serial returners", "multi-size ordering"],
    domain: "ecommerce-retail-marketing-analytics",
    short: "Separating bracketing and wear-and-return from defect returns so fit isn't misread as quality.",
    definition: "Bracketing is ordering one style in several sizes or colors intending to return all but one, and wardrobing is wearing an item and then returning it; both raise return rates without saying anything about product quality. Mixing them with defect returns makes a style with an unclear size chart look defective and hides a small group of customers who drive a large share of returns. Classify returns by order pattern (several sizes of one style in one order), reason code and customer return history before diagnosing products or setting policy.",
    voiceLineage: {
      primaryVoice: "Peter Fader · Inventory & Merchandising",
      voiceId: "peter-fader",
      traditionNote: "Follows the customer-centric practice of examining how behavior is distributed across customers, where a minority often drives a disproportionate share of a cost."
    },
    typicalValues: [
      "Bracketed order = an order with 2+ sizes or colors of the same style where all but one come back.",
      "Profile the top decile of customers by return rate separately; their returns follow different rules.",
      "Product signal: defect and not-as-described reasons rising for a style, net of bracketing returns."
    ],
    implementationNotes: [
      "Flag order lines that share a style with another size or color in the same order.",
      "Classify each return as bracket, fit, defect, changed mind or wear-and-return from reason codes plus order pattern.",
      "Compute style return rates net of bracket returns and compare them with defect rates.",
      "Test fit tools, size advice or targeted return policies on the serial-returner tail, not on everyone."
    ],
    antiPatterns: [
      "Flagging a style as defective when most of its returns are bracketing.",
      "Tightening return policy for all customers because of a small serial-returner tail.",
      "Counting a bracketed order's returned sizes as lost sales of those sizes.",
      "Building size curves from gross orders that include bracketed sizes."
    ],
    triggerPhrases: [
      "customers order multiple sizes",
      "return rate too high on this item",
      "serial returners",
      "quality problem or fit problem",
      "people wear it and return it"
    ],
    companionTerms: ["return-rate-net-demand", "reverse-logistics-net-recovery", "customer-heterogeneity-whale"],
    relatedTerms: ["size-color-broken-assortment", "free-shipping-threshold-aov-bimodal", "power-law-heavy-tail-clt", "voice-of-customer-topic-coding"],
    promptRule: "Classify returns by order pattern, reason and customer history, and net bracketing out before judging product quality.",
    promptAvoid: "reading raw style return rates as defect rates.",
    demoConfig: {
      archetype: "distribution-drift-lab",
      caption: "Defect returns spread across all customers; bracketing piles into the top return-rate bands. Tripling the two highest bands (slider 1) gives PSI 0.125, past the 0.1 alert; doubling them (0.5) gives 0.042.",
      metricLabel: "Share of customers by personal return rate",
      baselineBins: [38, 22, 14, 9, 6, 4, 4, 3],
      binLabels: ["0–10%", "10–20%", "20–30%", "30–40%", "40–50%", "50–60%", "60–70%", "70%+"],
      sliders: [
        { id: "tailInflate", label: "Growth of serial bracketers (top two bands)", min: 0, max: 2, step: 0.25, defaultValue: 1 }
      ],
      toggles: [{ id: "showReference", label: "Show last season's customers", defaultChecked: true }],
      statLabel: "PSI",
      alertThreshold: 0.1
    }
  },
  {
    slug: "reverse-logistics-net-recovery",
    term: "Net recovery value",
    aka: ["reverse logistics", "return recovery rate", "restock rate", "returns net recovery", "cost per return"],
    domain: "ecommerce-retail-marketing-analytics",
    short: "The real cost of a return: shipping, handling and refurbishment, minus what can be resold.",
    definition: "A returned item costs return shipping, receiving and inspection labor, cleaning or refurbishment and repackaging, and only part of the units come back sellable at full price while the rest go to open-box, outlet, liquidation or write-off. Net recovery is the value regained after those costs, and it can sit far below the refunded amount, so SKU margins that subtract only the refund overstate profit on high-return items. Unit economics should carry a returns cost per order by category that includes the disposition mix.",
    voiceLineage: {
      primaryVoice: "Peter Fader · Inventory & Merchandising",
      voiceId: "peter-fader",
      traditionNote: "Applies customer-level profitability thinking to returns, counting every cost a returning customer generates rather than only the refund."
    },
    typicalValues: [
      "Net recovery % = (resale value of returned units − return processing costs) ÷ refunded value.",
      "Disposition mix: share restocked as new, sold open-box or outlet, liquidated, and written off.",
      "Cost per return = return label + receiving and inspection + refurbishment + repackaging, measured by category."
    ],
    implementationNotes: [
      "Join returns to warehouse disposition records and carrier return-label costs.",
      "Estimate processing cost per return from labor studies or the 3PL invoice, by category.",
      "Compute net recovery per SKU and fold returns cost into contribution margin.",
      "Prioritize fixes (size guidance, packaging, product content) on SKUs with the worst net recovery."
    ],
    antiPatterns: [
      "Treating every returned unit as restocked at full value.",
      "Ignoring return shipping when the policy offers free returns.",
      "Using one company-wide return cost for apparel and electronics.",
      "Leaving write-offs and liquidation losses out of SKU margin."
    ],
    triggerPhrases: [
      "true cost of returns",
      "returns processing cost",
      "how much do we recover from returns",
      "free returns profitability",
      "returned items written off"
    ],
    companionTerms: ["return-rate-net-demand", "contribution-margin-unit-econ", "return-bracketing-sizing-abuse"],
    relatedTerms: ["gross-to-net-revenue-waterfall", "landed-cost-cogs-allocation", "gmroi-inventory-productivity"],
    promptRule: "Cost returns with shipping, handling, refurbishment and the disposition mix, and fold net recovery into SKU margin.",
    promptAvoid: "assuming returned units are fully restocked at no cost.",
    demoConfig: {
      archetype: "funnel-flow-sankey",
      caption: "1,000 returned units refunded at $60,000. Resale recovers $45,000, return labels cost $7,000 and handling $5,000, so net recovery is 55.0%. Raising the restockable share to 80% lifts it to 66.0%.",
      modes: [
        {
          id: "current",
          label: "Current disposition",
          steps: [
            { label: "Refunded value of returned units ($)", count: 60000, pctOfStart: 100 },
            { label: "Value recovered at resale", count: 45000, pctOfStart: 75, dropoffNote: "65% restocked as new, 20% open-box at half value, 15% liquidated or written off" },
            { label: "After return shipping labels", count: 38000, pctOfStart: 63.3, dropoffNote: "$7 label on each of 1,000 units" },
            { label: "After receiving, inspection and refurbishment", count: 33000, pctOfStart: 55, dropoffNote: "$5 handling on each unit" }
          ],
          headlineMetric: { label: "Net recovery", value: "55.0% of refunded value" }
        },
        {
          id: "better-condition",
          label: "Packaging and inspection fixes",
          steps: [
            { label: "Refunded value of returned units ($)", count: 60000, pctOfStart: 100 },
            { label: "Value recovered at resale", count: 51600, pctOfStart: 86, dropoffNote: "80% restocked as new, 12% open-box, 8% liquidated" },
            { label: "After return shipping labels", count: 44600, pctOfStart: 74.3 },
            { label: "After receiving, inspection and refurbishment", count: 39600, pctOfStart: 66 }
          ],
          headlineMetric: { label: "Net recovery", value: "66.0% of refunded value" }
        }
      ]
    }
  },
  {
    slug: "landed-cost-cogs-allocation",
    term: "Fully-loaded landed cost (freight, duties & shrink)",
    aka: ["landed cost", "fully loaded COGS", "landed COGS", "freight and duty allocation"],
    domain: "ecommerce-retail-marketing-analytics",
    short: "Unit cost including inbound freight, duties, tariffs and shrink, not just the factory invoice.",
    definition: "Landed cost is what a unit really costs once it sits sellable in the warehouse: supplier price plus inbound freight, insurance, customs duties and tariffs, brokerage, inbound handling and an allowance for shrink and damage. Using invoice cost as COGS overstates gross margin, and the gap differs by product (bulky or high-duty items carry far more), so SKU rankings and pricing change once costs are fully loaded. Freight and duty arrive on separate invoices at shipment level and must be allocated to units on a defensible basis such as cube, weight or customs value.",
    voiceLineage: {
      primaryVoice: "Peter Fader · Unit Economics & Marketplaces",
      voiceId: "peter-fader",
      traditionNote: "Carries the customer-centric insistence on true unit profitability down to the product cost line, where partial costs and averages mislead decisions."
    },
    typicalValues: [
      "Landed cost per unit = (supplier cost + allocated freight + insurance + duty + brokerage + inbound handling) ÷ units received, plus a shrink allowance.",
      "Allocate freight by cube or weight for mixed containers, and duty by customs value and tariff code.",
      "Shrink allowance from cycle counts: (book units − counted units) ÷ units received, by category."
    ],
    implementationNotes: [
      "Ingest freight, duty and brokerage invoices with shipment or container ids and link them to purchase order lines.",
      "Allocate shipment-level costs to SKUs on the chosen basis and store landed cost per receipt.",
      "Value inventory and COGS at landed cost, using the same costing method as finance.",
      "Recompute margins by SKU and flag items whose rank changes materially."
    ],
    antiPatterns: [
      "Computing gross margin from the factory invoice price.",
      "Spreading freight evenly per unit across bulky and tiny items.",
      "Ignoring tariff changes until the next annual cost update.",
      "Leaving shrink out, so margins assume every received unit sells."
    ],
    triggerPhrases: [
      "true product cost",
      "margin after freight and duties",
      "tariff impact on margin",
      "landed cost per unit",
      "our gross margin is overstated"
    ],
    companionTerms: ["contribution-margin-unit-econ", "gmroi-inventory-productivity", "header-line-allocation-grain"],
    relatedTerms: ["bridge-table-many-to-many", "fx-currency-conversion-grain", "inventory-turnover-vs-dio"],
    promptRule: "Compute COGS at landed cost, allocating freight by cube or weight and duty by customs value, plus shrink.",
    promptAvoid: "gross margin from invoice cost or per-unit freight averages.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "A $3,000 container split by cube, plus duty and 2% shrink: the lamp's margin falls from 66.1% on invoice cost to 39.5% landed, the candle's from 78.6% to 73.4%. Spreading freight per unit hides much of the lamp's gap.",
      leftTable: {
        name: "po_receipt_lines",
        columns: ["sku", "units", "invoice_cost", "cube_ft3_per_unit", "duty_rate", "selling_price"],
        rows: [
          ["LAMP-BIG", 200, 20, 2, 0.25, 59],
          ["CANDLE-SM", 2000, 3, 0.1, 0.05, 14]
        ]
      },
      modes: [
        {
          id: "invoice",
          label: "Invoice cost",
          sqlSnippet: "SELECT sku, invoice_cost AS unit_cost,\n  1 - invoice_cost / selling_price AS gross_margin\nFROM po_receipt_lines;",
          outputColumns: ["sku", "unit_cost", "gross_margin"],
          outputRows: [["LAMP-BIG", "$20.00", "66.1%"], ["CANDLE-SM", "$3.00", "78.6%"]],
          status: "warn",
          metricReadout: { label: "Lamp margin", value: "66.1%" }
        },
        {
          id: "per-unit-freight",
          label: "Freight spread per unit",
          sqlSnippet: "-- $3,000 freight ÷ 2,200 units = $1.36 each\nSELECT sku,\n  (invoice_cost * (1 + duty_rate) + 3000.0 / 2200) * 1.02 AS unit_cost\nFROM po_receipt_lines;",
          outputColumns: ["sku", "unit_cost", "gross_margin"],
          outputRows: [["LAMP-BIG", "$26.89", "54.4%"], ["CANDLE-SM", "$4.60", "67.1%"]],
          status: "warn",
          metricReadout: { label: "Lamp margin", value: "54.4%", delta: "candle overcharged" }
        },
        {
          id: "landed-by-cube",
          label: "Landed, freight by cube",
          sqlSnippet: "-- $3,000 ÷ 600 ft3 = $5 per ft3 of cube\nSELECT sku,\n  (invoice_cost * (1 + duty_rate) + 5 * cube_ft3_per_unit) * 1.02 AS unit_cost\nFROM po_receipt_lines;",
          outputColumns: ["sku", "unit_cost", "gross_margin"],
          outputRows: [["LAMP-BIG", "$35.70", "39.5%"], ["CANDLE-SM", "$3.72", "73.4%"]],
          status: "ok",
          metricReadout: { label: "Lamp margin", value: "39.5%", delta: "−26.6 pp vs invoice" },
          highlightRows: [0]
        }
      ]
    }
  },
  {
    slug: "gmv-vs-net-revenue-take-rate",
    term: "Marketplace GMV vs. net revenue (take rate)",
    aka: ["take rate", "gross merchandise value", "marketplace net revenue", "rake"],
    domain: "ecommerce-retail-marketing-analytics",
    short: "GMV is sellers' sales passing through; marketplace revenue is GMV × take rate.",
    definition: "Gross merchandise value is the total value of goods sold through a marketplace, most of which belongs to third-party sellers and passes through to them. The marketplace's own revenue is its take (commissions, fees, payments and advertising), so net revenue equals GMV times the take rate, and where the platform acts as an agent under revenue-recognition rules only that portion is recognized as revenue. Valuation multiples, growth rates and margin ratios belong on net revenue, while GMV is a scale and liquidity indicator.",
    voiceLineage: {
      primaryVoice: "Peter Fader · Unit Economics & Marketplaces",
      voiceId: "peter-fader",
      traditionNote: "Applies the customer-centric discipline of valuing a business on the economics it actually captures rather than on headline volume."
    },
    typicalValues: [
      "Take rate = marketplace net revenue ÷ GMV, reported with its parts (commission, fees, ads, payments).",
      "Recognize gross revenue as principal and only the fee or commission as agent.",
      "Growth check: when GMV and net revenue growth diverge, the take rate or the category mix moved."
    ],
    implementationNotes: [
      "Flag each order line as principal if the platform controls the good or service before transfer to the customer, otherwise as agent.",
      "Compute GMV, net revenue and take rate by category and period in the metric layer.",
      "Apply revenue multiples and margin ratios to net revenue only.",
      "Separate take-rate changes from fee changes and from mix shifts between categories."
    ],
    antiPatterns: [
      "Applying a revenue multiple to GMV.",
      "Expressing marketing as % of GMV and comparing it with retailers' % of revenue.",
      "Mixing principal revenue and GMV from agency sales in one revenue line.",
      "Celebrating GMV growth while the take rate falls."
    ],
    triggerPhrases: [
      "GMV vs revenue",
      "marketplace take rate",
      "what is our real revenue",
      "valuation on GMV",
      "commission revenue"
    ],
    companionTerms: ["gross-to-net-revenue-waterfall", "metric-registry", "marketplace-supply-demand-liquidity"],
    relatedTerms: ["contribution-margin-unit-econ", "avg-of-averages-simpson-sql", "channel-mix-shift-aov-illusion"],
    promptRule: "Recognize fees on agency sales and gross revenue on principal sales, then compute revenue growth, margins and multiples on that revenue, never on GMV.",
    promptAvoid: "GMV presented or valued as company revenue.",
    demoConfig: {
      archetype: "funnel-flow-sankey",
      caption: "$10M of GMV yields $1.3M of net revenue at a 13% take rate and $0.9M after payments and support. Cutting fees lifts GMV 20% to $12M, yet net revenue falls to $1.26M and contribution to $0.78M.",
      modes: [
        {
          id: "current-fees",
          label: "Current fees",
          steps: [
            { label: "GMV ($)", count: 10000000, pctOfStart: 100, dropoffNote: "seller proceeds pass through" },
            { label: "Net revenue (take)", count: 1300000, pctOfStart: 13, dropoffNote: "commission 10%, fees 1.5%, ads 1.5% of GMV" },
            { label: "After payment processing and support", count: 900000, pctOfStart: 9, dropoffNote: "payments 2.9% of GMV, support $110,000" }
          ],
          headlineMetric: { label: "Take rate", value: "13.0%" }
        },
        {
          id: "fee-cut",
          label: "Fee cut, GMV +20%",
          steps: [
            { label: "GMV ($)", count: 12000000, pctOfStart: 100 },
            { label: "Net revenue (take)", count: 1260000, pctOfStart: 10.5, dropoffNote: "take rate cut to 10.5%" },
            { label: "After payment processing and support", count: 780000, pctOfStart: 6.5, dropoffNote: "payments 2.9% of GMV, support $132,000" }
          ],
          headlineMetric: { label: "Take rate", value: "10.5% (net revenue −3%)" }
        }
      ]
    }
  },
  {
    slug: "first-order-profitability-vs-payback",
    term: "First-order profitability",
    aka: ["cohort payback", "payback window", "first-order CM3"],
    domain: "ecommerce-retail-marketing-analytics",
    short: "Whether a new customer must pay back on the first order or within a 60–180 day repeat window.",
    definition: "A brand can require each new customer to be profitable on the first order after acquisition cost (first-order CM3 at or above zero), or accept a first-order loss that repeat purchases recover within a payback window. Longer windows allow more aggressive acquisition but tie up cash and rest on repeat behavior that varies by cohort and channel, so the window should follow cash runway, cost of capital and how reliable the observed repeat curves are. Measure payback on contribution net of returns, cumulatively per acquisition cohort, against fully loaded CAC.",
    voiceLineage: {
      primaryVoice: "Peter Fader · Unit Economics & Marketplaces",
      voiceId: "peter-fader",
      traditionNote: "Comes from the customer-centric practice of valuing acquisition on the forecast future behavior of each cohort rather than on the first transaction alone."
    },
    typicalValues: [
      "First-order CM3 = first-order CM2 − CAC; payback day = first day cumulative CM2 per acquired customer reaches CAC.",
      "Report payback at 30, 60, 90 and 180 days by acquisition channel and month.",
      "Use shorter windows when cash is tight or curves are young, longer only when several cohorts confirm the repeat rate."
    ],
    implementationNotes: [
      "Build an acquisition-cohort table with fully loaded CAC per channel and month.",
      "Accumulate contribution per customer by days since first order, net of returns.",
      "Find each cohort's payback day, compare it with the policy window, and forecast young cohorts with BG/NBD-style models.",
      "Set channel bid caps from the first-order loss the window allows."
    ],
    antiPatterns: [
      "Computing payback on revenue instead of contribution.",
      "Using blended CAC that includes organic customers.",
      "Assuming last year's repeat curve for a cohort bought through a new discount-heavy channel.",
      "Approving a 12-month payback with a 6-month cash runway."
    ],
    triggerPhrases: [
      "should first orders be profitable",
      "CAC payback period",
      "how long to recoup acquisition cost",
      "we lose money on the first order",
      "acceptable payback for new customers"
    ],
    companionTerms: ["ltv-to-cac-ratio-payback", "contribution-margin-unit-econ", "cac-blended-vs-paid-incremental"],
    relatedTerms: ["bg-nbd-buy-til-you-die", "cohort-quality-degradation", "repeat-purchase-rate-interpurchase", "discount-hunter-adverse-selection"],
    promptRule: "Set acquisition limits from first-order CM3 or a cohort payback window on cumulative contribution against fully loaded CAC.",
    promptAvoid: "payback measured on revenue or blended CAC.",
    demoConfig: {
      archetype: "curve-slider-sim",
      caption: "Cumulative contribution per customer as % of CAC. With a long-run 200% and half reached at day 90, the cohort pays back at day 90. A weak-repeat cohort (120%, midpoint day 120) has recovered only 60% of CAC at day 120.",
      xLabel: "Days since first order",
      yLabel: "Cumulative CM2 per customer (% of CAC)",
      xRange: [0, 365],
      yRange: [0, 250],
      formulaId: "sigmoid-response",
      sliders: [
        { id: "midpoint", label: "Day reaching half of long-run value", min: 30, max: 200, step: 5, defaultValue: 90, unit: "days" },
        { id: "ceiling", label: "Long-run contribution", min: 60, max: 250, step: 10, defaultValue: 200, unit: "% of CAC" },
        { id: "steepness", label: "Repeat ramp speed", min: 0.01, max: 0.1, step: 0.005, defaultValue: 0.03 }
      ],
      presets: [
        { label: "Base cohort", values: { midpoint: 90, ceiling: 200 } },
        { label: "Strong repeat", values: { midpoint: 75, ceiling: 240 } },
        { label: "Weak repeat", values: { midpoint: 120, ceiling: 120 } }
      ],
      readouts: [
        { id: "atMid", label: "Recovered by the midpoint day", unit: "% of CAC" },
        { id: "x90", label: "Day reaching 90% of long-run value", unit: "days" }
      ]
    }
  },
  {
    slug: "channel-mix-shift-aov-illusion",
    term: "Mix shift",
    aka: ["channel mix dilution", "rate vs mix decomposition", "AOV mix shift", "mix-adjusted AOV"],
    domain: "ecommerce-retail-marketing-analytics",
    short: "Blended AOV or margin falls because a cheap channel grew faster, not because a segment fell.",
    definition: "A blended metric such as AOV, margin or conversion is a weighted average of segment rates, so it moves when segment weights change even if every segment's rate is flat or rising. When a lower-AOV channel (marketplace, app promotions, a new low-price category) grows faster than the rest, overall AOV falls with no decline inside any segment. A rate-versus-mix decomposition splits the change into the part from segment rates and the part from segment shares before anyone diagnoses pricing or merchandising.",
    voiceLineage: {
      primaryVoice: "Byron Sharp · Unit Economics & Marketplaces",
      voiceId: "sharp-binet",
      traditionNote: "Uses the marketing-science habit of reading aggregate brand metrics as composites of buyer and channel segments whose shifting weights drive the totals."
    },
    typicalValues: [
      "Rate effect = Σ (new rate − old rate) × old share; mix effect = Σ (new share − old share) × new rate; they sum to the total change.",
      "Decompose any blended AOV, margin or conversion change larger than its normal week-to-week noise before reporting it.",
      "Mix-adjusted rate: hold segment shares at the prior period's values."
    ],
    implementationNotes: [
      "For both periods, compute the metric by segment (channel, category, device) and each segment's share of the metric's denominator: orders for AOV, eligible visits for session conversion, revenue for margin percentage.",
      "Split the total change into rate and mix effects with the formulas above.",
      "Show mix-adjusted AOV next to blended AOV on dashboards.",
      "Investigate pricing or merchandising only for the rate component."
    ],
    antiPatterns: [
      "Blaming a price change for an AOV drop driven by marketplace growth.",
      "Comparing blended conversion across periods with different device mixes.",
      "Averaging segment AOVs without weighting by orders.",
      "Targeting blended margin while the growth plan shifts mix toward low-margin channels."
    ],
    triggerPhrases: [
      "AOV dropped but nothing changed",
      "margin fell overall but not in any category",
      "why did average order value fall",
      "channel growth diluting AOV",
      "is it mix or rate"
    ],
    companionTerms: ["simpsons-paradox", "average-order-value-vs-units", "avg-of-averages-simpson-sql"],
    relatedTerms: ["ecological-fallacy", "gmv-vs-net-revenue-take-rate", "cohort-vs-calendar-aggregation"],
    promptRule: "Decompose blended AOV, margin or conversion changes into rate and mix effects by segment before diagnosing them.",
    promptAvoid: "explaining blended metric moves without a mix decomposition.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "Blended AOV falls 10.8%, from $81.00 to $72.29, while AOV rose 2.2% in both channels. Marketplace orders tripled, so the mix effect (−$10.51) swamps the rate effect (+$1.80).",
      leftTable: {
        name: "orders_by_channel",
        columns: ["quarter", "channel", "orders", "revenue"],
        rows: [
          ["Q1", "web", 8000, 720000],
          ["Q1", "marketplace", 2000, 90000],
          ["Q2", "web", 8000, 736000],
          ["Q2", "marketplace", 6000, 276000]
        ]
      },
      modes: [
        {
          id: "blended",
          label: "Blended AOV",
          sqlSnippet: "SELECT quarter, ROUND(SUM(revenue) * 1.0 / SUM(orders), 2) AS aov\nFROM orders_by_channel GROUP BY quarter;",
          outputColumns: ["quarter", "aov"],
          outputRows: [["Q1", "$81.00"], ["Q2", "$72.29"]],
          status: "error",
          metricReadout: { label: "Blended AOV", value: "$72.29", delta: "−10.8%" }
        },
        {
          id: "by-channel",
          label: "AOV by channel",
          sqlSnippet: "SELECT channel,\n  SUM(revenue) FILTER (WHERE quarter = 'Q1') / SUM(orders) FILTER (WHERE quarter = 'Q1') AS q1_aov,\n  SUM(revenue) FILTER (WHERE quarter = 'Q2') / SUM(orders) FILTER (WHERE quarter = 'Q2') AS q2_aov\nFROM orders_by_channel GROUP BY channel;",
          outputColumns: ["channel", "q1_aov", "q2_aov"],
          outputRows: [["web", "$90.00", "$92.00"], ["marketplace", "$45.00", "$46.00"]],
          status: "ok",
          metricReadout: { label: "Within-channel AOV", value: "+2.2% in each channel" }
        },
        {
          id: "rate-mix",
          label: "Rate vs mix",
          sqlSnippet: "-- rate = Σ (q2_aov − q1_aov) × q1_share\n-- mix  = Σ (q2_share − q1_share) × q2_aov\nSELECT component, effect FROM aov_bridge;",
          outputColumns: ["component", "effect"],
          outputRows: [["Rate effect", "+$1.80"], ["Mix effect", "−$10.51"], ["Total change", "−$8.71"]],
          status: "ok",
          metricReadout: { label: "Mix effect", value: "−$10.51", delta: "rate +$1.80" },
          highlightRows: [1]
        }
      ]
    }
  },
  {
    slug: "marketplace-supply-demand-liquidity",
    term: "Marketplace liquidity",
    aka: ["search-to-fill rate", "zero-result rate", "supply-constrained market"],
    domain: "ecommerce-retail-marketing-analytics",
    short: "Share of searches that end in a match, by geo and category, to tell supply from demand limits.",
    definition: "Liquidity is the probability that a buyer's search or request finds a suitable listing and converts (search-to-fill), with the zero-result rate as its sharpest failure signal. Measured by geography and category, it shows whether growth is supply-constrained (many searches, few results, listings that book quickly) or demand-constrained (plenty of listings, low utilization, idle supply). Aggregate GMV hides this, because one dense metro can mask dozens of thin markets where buyers churn after empty searches.",
    voiceLineage: {
      primaryVoice: "Brian Balfour / Reforge · Unit Economics & Marketplaces",
      voiceId: "brian-balfour-reforge",
      traditionNote: "Follows the growth-loop tradition of treating a marketplace as two linked loops, where the constrained side in each geo and category decides which investment compounds."
    },
    typicalValues: [
      "Search-to-fill = searches ending in a transaction within a window ÷ searches; zero-result rate = searches with no results ÷ searches.",
      "Pair with supply utilization (share of listings or providers that transacted) to find the constrained side.",
      "Read by geo × category cell weighted by search volume, not as one global rate."
    ],
    implementationNotes: [
      "Log every search with geo, category, result count and session outcome.",
      "Compute zero-result rate, search-to-fill and listing utilization per geo × category each week.",
      "Classify cells: high zero-result with high utilization is supply-constrained; low utilization with low fill is demand-constrained.",
      "Route supply acquisition or demand marketing by cell and re-measure."
    ],
    antiPatterns: [
      "Buying demand in markets where many searches return nothing.",
      "Reporting one global conversion rate that hides thin markets.",
      "Counting a search with irrelevant results as filled.",
      "Recruiting more sellers into markets where existing listings already sit idle."
    ],
    triggerPhrases: [
      "are we supply or demand constrained",
      "searches with no results",
      "buyers can't find listings",
      "which markets need more sellers",
      "marketplace growth stalled in some cities"
    ],
    companionTerms: ["gmv-vs-net-revenue-take-rate", "growth-loops-vs-funnels", "network-effects-sutva"],
    relatedTerms: ["funnel-conversion-window", "path-analysis-sankey", "cohort-vs-calendar-aggregation", "channel-mix-shift-aov-illusion"],
    promptRule: "Measure search-to-fill, zero-result rate and supply utilization per geo × category to pick the constrained side.",
    promptAvoid: "one global marketplace conversion rate.",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "Same marketplace, two lenses. Five geo × category cells return nothing on 15%+ of searches while 82–95% of their listings book: add supply there. Three tutoring cells book under 35% of listings: they need demand.",
      rowLabels: ["Metro A", "Metro B", "Suburb C", "Rural D"],
      colLabels: ["Home repair", "Cleaning", "Tutoring"],
      colorScale: "status",
      modes: [
        {
          id: "zero-result",
          label: "Zero-result rate",
          cells: [
            [
              { value: 3, display: "3%", detail: "Dense supply." },
              { value: 5, display: "5%", detail: "Dense supply." },
              { value: 8, display: "8%", detail: "Results exist but rarely book (see utilization)." }
            ],
            [
              { value: 6, display: "6%", detail: "Healthy." },
              { value: 18, display: "18%", detail: "Searches outrun listings.", state: "warn" },
              { value: 4, display: "4%", detail: "Plenty of listings." }
            ],
            [
              { value: 22, display: "22%", detail: "Too few providers for the searches.", state: "warn" },
              { value: 9, display: "9%", detail: "Borderline." },
              { value: 30, display: "30%", detail: "Severe supply gap.", state: "warn" }
            ],
            [
              { value: 41, display: "41%", detail: "Buyers churn after empty searches.", state: "warn" },
              { value: 35, display: "35%", detail: "Severe supply gap.", state: "warn" },
              { value: 12, display: "12%", detail: "Supply exists but demand is thin." }
            ]
          ],
          summaryReadout: { label: "Supply-constrained cells (zero-result 15%+)", value: "5 of 12" }
        },
        {
          id: "utilization",
          label: "Listing utilization",
          cells: [
            [
              { value: 48, display: "48%", detail: "Balanced." },
              { value: 38, display: "38%", detail: "Some idle supply." },
              { value: 22, display: "22%", detail: "Idle tutors: demand-constrained.", state: "pruned" }
            ],
            [
              { value: 55, display: "55%", detail: "Balanced." },
              { value: 82, display: "82%", detail: "Listings book fast: supply is tight.", state: "warn" },
              { value: 30, display: "30%", detail: "Idle tutors: demand-constrained.", state: "pruned" }
            ],
            [
              { value: 88, display: "88%", detail: "Nearly every provider booked.", state: "warn" },
              { value: 60, display: "60%", detail: "Balanced." },
              { value: 91, display: "91%", detail: "Nearly every tutor booked.", state: "warn" }
            ],
            [
              { value: 95, display: "95%", detail: "Fully booked supply.", state: "warn" },
              { value: 90, display: "90%", detail: "Fully booked supply.", state: "warn" },
              { value: 25, display: "25%", detail: "Idle tutors: demand-constrained.", state: "pruned" }
            ]
          ],
          summaryReadout: { label: "Demand-constrained cells (utilization under 35%)", value: "3 of 12" }
        }
      ]
    }
  },
  {
    slug: "available-to-promise-atp",
    term: "Available-to-promise (ATP) vs. on-hand inventory",
    aka: [
      "ATP inventory",
      "available vs on hand",
      "sellable stock",
      "uncommitted inventory",
      "inventory reservation"
    ],
    domain: "ecommerce-retail-marketing-analytics",
    short: "Promise new orders from sellable on-hand stock minus open reservations, not raw on-hand, and leave unreceived stock out.",
    definition: "On-hand inventory is every unit physically in a location, including units already reserved for other orders. Available-to-promise (ATP), as used here, is sellable on-hand minus open reservations: the units a new order can claim now. Selling against raw on-hand promises the same unit twice, and counting unreceived stock promises units that may arrive late. Planning systems also use a time-phased ATP that adds scheduled receipts by date, so use that version only when you quote a later ship date.",
    voiceLineage: {
      primaryVoice: "Rob Hyndman · Inventory Optimization",
      voiceId: "rob-hyndman",
      traditionNote: "Inventory planning separates stock that physically exists from stock that is still uncommitted, because only the second can answer a new order."
    },
    typicalValues: [
      "ATP now = sellable on-hand - open reservations, per SKU and location.",
      "With a safety buffer: ATP now = sellable on-hand - open reservations - buffer units.",
      "Damaged, quarantined and in-transit units count as 0 toward ATP now.",
      "Shopify: on hand includes available, committed and unavailable units, while incoming units are tracked separately."
    ],
    implementationNotes: [
      "Store on-hand, unavailable and reserved quantities per SKU and location, and record each reservation with an order id, quantity, status and expiry.",
      "In one transaction, run `UPDATE inventory SET reserved = reserved + :qty WHERE sku = :sku AND location_id = :loc AND on_hand - unavailable - reserved >= :qty`, then insert the reservation record if one row changed, or roll back and reject the order if none did.",
      "On shipment, mark the reservation shipped and reduce on-hand and reserved by the same quantity in one transaction.",
      "Release reservations when an order is cancelled or a checkout hold expires.",
      "Show incoming stock as a separate backorder or preorder promise with its own date."
    ],
    antiPatterns: [
      "Checking raw on-hand at checkout, which sells units that are already reserved for earlier orders.",
      "Reading ATP and then writing the reservation in a separate step, so two checkouts can both claim the last unit.",
      "Adding open purchase orders to today's stock, which promises units that have not arrived.",
      "Subtracting shipped orders again after on-hand was already reduced, which hides stock that could be sold.",
      "Never expiring checkout holds, so abandoned carts keep units unavailable."
    ],
    triggerPhrases: [
      "we oversold an item that showed in stock",
      "on hand says 10 but only 3 can be sold",
      "how to calculate available to promise",
      "two customers bought the last unit",
      "should incoming stock count as available",
      "available vs on hand vs committed inventory"
    ],
    companionTerms: ["safety-stock-reorder-point", "optimistic-vs-pessimistic-locking", "stockout-lost-sales-rate"],
    relatedTerms: [
      "semi-additive-facts",
      "stockout-censored-demand",
      "omnichannel-bopis-attribution",
      "sell-through-rate-weeks-supply"
    ],
    promptRule: "Compute promisable stock per SKU and location as sellable on-hand minus open reservations, excluding unreceived stock. Check and reserve in one atomic statement.",
    promptAvoid: "accepting orders against raw on-hand, counting purchase orders as stock, or checking and reserving in separate steps.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "Open orders reserve 14 of the 20 units on hand, and 70 more units are on order but not received. Only 6 units can be promised to a new order now.",
      leftTable: {
        name: "inventory",
        columns: ["sku", "on_hand", "incoming"],
        rows: [
          ["CAP-BLK", 6, 20],
          ["MUG-01", 10, 50],
          ["TEE-M", 4, 0]
        ]
      },
      rightTable: {
        name: "reservations",
        columns: ["order_id", "sku", "qty", "status"],
        rows: [
          [501, "MUG-01", 7, "open"],
          [502, "TEE-M", 1, "open"],
          [503, "CAP-BLK", 6, "open"],
          [504, "TEE-M", 2, "shipped"]
        ]
      },
      modes: [
        {
          id: "raw-on-hand",
          label: "Raw on-hand",
          sqlSnippet: "SELECT sku, on_hand AS promisable\nFROM inventory\nORDER BY sku;",
          outputColumns: ["sku", "promisable"],
          outputRows: [
            ["CAP-BLK", 6],
            ["MUG-01", 10],
            ["TEE-M", 4]
          ],
          status: "error",
          metricReadout: {
            label: "Units offered",
            value: "20",
            delta: "14 already reserved"
          },
          highlightRows: [0, 1, 2]
        },
        {
          id: "with-incoming",
          label: "Reservations out, incoming in",
          sqlSnippet: "SELECT i.sku,\n  i.on_hand + i.incoming - COALESCE(SUM(r.qty), 0) AS promisable\nFROM inventory i\nLEFT JOIN reservations r\n  ON r.sku = i.sku AND r.status = 'open'\nGROUP BY i.sku, i.on_hand, i.incoming\nORDER BY i.sku;",
          outputColumns: ["sku", "promisable"],
          outputRows: [
            ["CAP-BLK", 20],
            ["MUG-01", 53],
            ["TEE-M", 3]
          ],
          status: "warn",
          metricReadout: {
            label: "Units offered",
            value: "76",
            delta: "70 not received yet"
          },
          highlightRows: [0, 1]
        },
        {
          id: "atp-now",
          label: "ATP: on-hand minus open reservations",
          sqlSnippet: "-- shipped units have already left on_hand\nSELECT i.sku,\n  i.on_hand - COALESCE(SUM(r.qty), 0) AS promisable\nFROM inventory i\nLEFT JOIN reservations r\n  ON r.sku = i.sku AND r.status = 'open'\nGROUP BY i.sku, i.on_hand\nORDER BY i.sku;",
          outputColumns: ["sku", "promisable"],
          outputRows: [
            ["CAP-BLK", 0],
            ["MUG-01", 3],
            ["TEE-M", 3]
          ],
          status: "ok",
          metricReadout: {
            label: "Units offered",
            value: "6",
            delta: "All unreserved and on hand"
          }
        }
      ]
    }
  },
  {
    slug: "click-through-rate",
    term: "Click-through rate (CTR)",
    aka: ["CTR", "clickthrough rate", "ad click rate", "click to impression ratio"],
    domain: "ecommerce-retail-marketing-analytics",
    short: "Click-through rate is the number of clicks an ad receives divided by its impressions (times shown), as a percentage.",
    definition: "Click-through rate measures how many clicks an ad receives relative to how often it appears. Averaging campaign percentages gives a small campaign as much weight as a large one. Divide total clicks by total impressions across the campaigns you want to measure. Check purchases alongside CTR when the goal is sales.",
    voiceLineage: {
      primaryVoice: "Peter Fader · Click-through rate",
      voiceId: "peter-fader",
      traditionNote: "Customer analytics connects an initial response to later purchases before assigning business value to that response."
    },
    typicalValues: [
      "CTR (%) = 100 × total clicks / total impressions.",
      "5 clicks from 100 impressions give a CTR of 5%.",
      "With zero impressions, report CTR as unavailable.",
      "Compare ads using the same definition of a click."
    ],
    implementationNotes: [
      "Select the ad platform, reporting period and campaigns to include.",
      "Collect clicks and impressions for the same ads and dates.",
      "Sum each count separately, then divide using decimal arithmetic.",
      "Show the underlying counts and the purchase count alongside CTR.",
      "Test the combined rate with campaigns that have very different impression counts."
    ],
    antiPatterns: [
      "Averaging campaign CTRs gives low-volume campaigns too much influence.",
      "Counting distinct people who clicked drops repeat clicks and changes the metric.",
      "Dividing clicks by unique viewers replaces impressions with audience size and changes the rate.",
      "Choosing the highest CTR alone can favor an ad that generates fewer purchases.",
      "Displaying zero for missing impressions makes an unmeasured ad look unsuccessful."
    ],
    triggerPhrases: [
      "how to calculate ctr",
      "overall ctr across campaigns",
      "average ctr is wrong in dashboard",
      "clicks or unique clickers for ctr",
      "high click through rate but no sales",
      "clicks divided by impressions"
    ],
    companionTerms: ["avg-of-averages-simpson-sql", "conversion-rate", "creative-fatigue-frequency-cap"],
    relatedTerms: [
      "return-on-ad-spend",
      "view-through-vs-click-through",
      "divide-by-zero-nullif-guard",
      "goodhart-surrogate-metric-drift"
    ],
    promptRule: "Divide total clicks by total impressions for the same ads and dates. Format as a percentage, leave zero-impression results undefined and show purchases alongside CTR for sales campaigns.",
    promptAvoid: "averaging campaign CTRs, counting unique clickers as clicks, or treating clicks as purchases",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "Trail has a 10% CTR and City has a 2% CTR. Their combined 28 clicks from 1,000 impressions give 2.8%, and all 3 purchases came from City.",
      leftTable: {
        name: "ads",
        columns: ["ad", "clicks", "impressions", "purchases"],
        rows: [
          ["Trail", 10, 100, 0],
          ["City", 18, 900, 3]
        ]
      },
      modes: [
        {
          id: "mean-of-rates",
          label: "Average the ad percentages",
          sqlSnippet: "SELECT AVG(100.0 * clicks / impressions) AS ctr_pct\nFROM ads;",
          outputColumns: ["ctr_pct"],
          outputRows: [
            [6]
          ],
          status: "error",
          metricReadout: {
            label: "Reported overall CTR",
            value: "6%",
            delta: "3.2 percentage points too high"
          },
          highlightRows: [0]
        },
        {
          id: "pooled-counts",
          label: "Divide the combined counts",
          sqlSnippet: "SELECT 100.0 * SUM(clicks) / NULLIF(SUM(impressions), 0) AS ctr_pct\nFROM ads;",
          outputColumns: ["ctr_pct"],
          outputRows: [
            [2.8]
          ],
          status: "ok",
          metricReadout: {
            label: "Overall CTR",
            value: "2.8%",
            delta: "28 clicks from 1,000 impressions"
          }
        }
      ]
    }
  },
  {
    slug: "conversion-rate",
    term: "Conversion rate",
    aka: [
      "CVR",
      "purchase conversion rate",
      "session conversion rate",
      "visitor conversion rate",
      "signup conversion rate"
    ],
    domain: "ecommerce-retail-marketing-analytics",
    short: "Conversion rate is the percentage of eligible users or sessions that complete a chosen action within a set time.",
    definition: "Conversion rate measures the share of eligible users or sessions that reach a goal, such as completing a purchase. Counting every order can make repeat buyers look like several successful visitors. Define who qualifies, what counts as completion and how long each participant has to finish. Count each qualifying user or session once in the numerator if it converts.",
    voiceLineage: {
      primaryVoice: "Peter Fader · Conversion rate",
      voiceId: "peter-fader",
      traditionNote: "Customer analytics starts with a defined population and follows its members long enough to observe the behavior of interest."
    },
    typicalValues: [
      "User conversion rate (%) = 100 × distinct eligible users who converted / distinct eligible users.",
      "Session conversion rate (%) = 100 × eligible sessions with a conversion / eligible sessions.",
      "For a same-session purchase goal, a session with multiple orders counts as one converted session.",
      "Report an unavailable rate when the eligible population is empty."
    ],
    implementationNotes: [
      "Name the entry condition, such as starting a trial, and choose users or sessions as the counting unit.",
      "Specify the completion event, such as a confirmed purchase, and the deadline relative to entry.",
      "Build the eligible population first and retain participants who never complete the action.",
      "Mark each participant as converted if at least one qualifying event occurs within the window.",
      "Divide the converted count by the eligible count. Flag groups whose observation window is still open."
    ],
    antiPatterns: [
      "Dividing orders by sessions lets repeat purchases inflate the share of sessions that converted.",
      "Starting from the purchase table drops visitors who never bought and overstates conversion.",
      "Counting checkout starts as purchases gives credit for abandoned checkouts.",
      "Including completions after the deadline makes results inconsistent with the stated window.",
      "Comparing new entrants with fully observed groups can make recent performance look worse."
    ],
    triggerPhrases: [
      "how do I calculate conversion rate",
      "orders or customers for conversion rate",
      "conversion rate above 100 percent",
      "what goes in the conversion denominator",
      "count repeat purchases once",
      "how long after signup counts as a conversion"
    ],
    companionTerms: ["unique-user-vs-session-funnel-grain", "funnel-conversion-window", "micro-vs-macro-conversions"],
    relatedTerms: [
      "funnel-analysis",
      "day-0-eligibility-maturity-filter",
      "left-join-where-conversion",
      "cart-abandonment-checkout-funnel",
      "click-through-rate"
    ],
    promptRule: "Define eligibility, counting unit, completion event and time window. Keep nonconverters in the denominator and count each eligible user or session at most once as converted.",
    promptAvoid: "dividing event counts by people, dropping nonconverters, or comparing groups with unequal follow-up time",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "Five eligible sessions produced 3 completed orders. Session 1 placed 2 orders, so only 2 of the 5 sessions converted.",
      leftTable: {
        name: "visits",
        columns: ["visit", "orders"],
        rows: [
          [1, 2],
          [2, 0],
          [3, 1],
          [4, 0],
          [5, 0]
        ]
      },
      modes: [
        {
          id: "count-orders",
          label: "Count every order",
          sqlSnippet: "SELECT 100.0 * SUM(orders) / COUNT(*) AS conversion_pct\nFROM visits;",
          outputColumns: ["conversion_pct"],
          outputRows: [
            [60]
          ],
          status: "error",
          metricReadout: {
            label: "Reported session conversion",
            value: "60%",
            delta: "Session 1 contributes twice"
          },
          highlightRows: [0]
        },
        {
          id: "count-converted-sessions",
          label: "Count sessions with an order",
          sqlSnippet: "SELECT 100.0 * SUM(CASE WHEN orders > 0 THEN 1 ELSE 0 END)\n       / NULLIF(COUNT(*), 0) AS conversion_pct\nFROM visits;",
          outputColumns: ["conversion_pct"],
          outputRows: [
            [40]
          ],
          status: "ok",
          metricReadout: {
            label: "Session conversion rate",
            value: "40%",
            delta: "2 converted sessions out of 5"
          }
        }
      ]
    }
  },
  {
    slug: "return-on-ad-spend",
    term: "Return on ad spend (ROAS)",
    aka: ["ROAS", "return on advertising spend", "ad revenue to spend ratio", "break-even ROAS"],
    domain: "ecommerce-retail-marketing-analytics",
    short: "Return on ad spend is the revenue credited to advertising divided by the amount spent on those ads.",
    definition: "Return on ad spend measures how much sales revenue a reporting system credits to a campaign relative to its ad cost. A high ROAS can still leave a loss after product and fulfillment costs. Compare campaigns using the same rules for crediting sales and the same conversion window. Use a controlled lift test to estimate which sales the ads actually caused.",
    voiceLineage: {
      primaryVoice: "Peter Fader · Return on ad spend",
      voiceId: "peter-fader",
      traditionNote: "Customer economics evaluates acquisition spending against the contribution customers generate and the sales that would have happened anyway."
    },
    typicalValues: [
      "ROAS = attributed revenue / ad spend.",
      "A ROAS of 4× is equivalent to 400%.",
      "Break-even ROAS before fixed costs = 1 / pre-ad contribution margin expressed as a fraction.",
      "At a 40% pre-ad contribution margin, a ROAS of 2.5× covers variable costs and ad spend."
    ],
    implementationNotes: [
      "Select the campaigns and ad interaction dates whose spend belongs in the denominator.",
      "Apply the same attribution rule and conversion window to sales credited to those interactions.",
      "Sum attributed revenue and spend separately in the same currency, then divide if spend is positive.",
      "Subtract non-ad variable costs and ad spend from attributed revenue to show contribution after advertising.",
      "Report measured incremental sales separately when a controlled lift study is available."
    ],
    antiPatterns: [
      "Dividing all store revenue by one campaign's spend credits that campaign with unrelated sales.",
      "Comparing different conversion windows gives some campaigns more time to collect credit.",
      "Ranking campaigns by ROAS alone can favor products whose margins fail to cover ad spend.",
      "Adding platform-reported revenue without checking overlap can credit the same sale twice.",
      "Treating attributed sales as incremental sales overstates impact when customers would have bought anyway."
    ],
    triggerPhrases: [
      "how to calculate roas",
      "what does 4x roas mean",
      "high roas but losing money",
      "break even roas from margin",
      "why do ad platforms claim more sales than we made",
      "does roas prove ads caused sales"
    ],
    companionTerms: ["marginal-roas-vs-blended-roas", "contribution-margin-unit-econ", "incrementality-geo-lift"],
    relatedTerms: [
      "view-through-vs-click-through",
      "platform-roas-overcounting-sum",
      "multi-touch-attribution-mta",
      "mer-marketing-efficiency-ratio",
      "new-to-brand-vs-repeat-roas"
    ],
    promptRule: "Divide attributed revenue by matching ad spend using consistent campaigns, currency, attribution rules and conversion windows. Show contribution after ad spend and separate attributed sales from measured lift.",
    promptAvoid: "treating ROAS as profit or causal lift, mixing attribution windows, or double-counting sales across platforms",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "Both campaigns spent 100 in the same currency. Coats leads on ROAS but loses 20 after variable costs and advertising. Hats contributes 50 before fixed costs.",
      leftTable: {
        name: "campaigns",
        columns: ["campaign", "revenue", "variable_cost", "spend"],
        rows: [
          ["Coats", 400, 320, 100],
          ["Hats", 300, 150, 100]
        ]
      },
      modes: [
        {
          id: "roas-only",
          label: "Choose by ROAS alone",
          sqlSnippet: "SELECT campaign, 1.0 * revenue / NULLIF(spend, 0) AS roas\nFROM campaigns\nORDER BY roas DESC;",
          outputColumns: ["campaign", "roas"],
          outputRows: [
            ["Coats", 4],
            ["Hats", 3]
          ],
          status: "warn",
          metricReadout: {
            label: "Highest ROAS",
            value: "Coats at 4×",
            delta: "Variable costs excluded"
          },
          highlightRows: [0]
        },
        {
          id: "include-contribution",
          label: "Check contribution after ads",
          sqlSnippet: "SELECT campaign, 1.0 * revenue / NULLIF(spend, 0) AS roas,\n       revenue - variable_cost - spend AS contribution\nFROM campaigns\nORDER BY contribution DESC;",
          outputColumns: ["campaign", "roas", "contribution"],
          outputRows: [
            ["Hats", 3, 50],
            ["Coats", 4, -20]
          ],
          status: "ok",
          metricReadout: {
            label: "Highest contribution after ads",
            value: "Hats at 50",
            delta: "70 more than Coats"
          },
          highlightRows: [0]
        }
      ]
    }
  }
];
