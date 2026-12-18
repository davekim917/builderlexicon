import type { LexiconTerm } from '../types';

/** Statistics, Experimentation & Causal Inference (32 of 32). */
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
  },
  {
    slug: "overall-evaluation-criterion",
    term: "Overall Evaluation Criterion (OEC)",
    aka: ["OEC", "primary decision metric", "experiment success metric", "composite OEC"],
    domain: "statistics-experimentation-causal",
    short: "The one pre-agreed metric, or weighted blend, an experiment must move; sensitive now and predictive of long-term value.",
    definition: "The Overall Evaluation Criterion is the quantitative yardstick, agreed before launch, that decides whether a treatment ships. A good OEC moves within a normal test window yet is causally tied to long-term value such as retention or lifetime revenue, so gameable short-term proxies like clicks or revenue from heavier ad load are replaced or counterweighted. Teams often blend a few components into one weighted score and pair it with guardrail metrics that must not degrade.",
    voiceLineage: {
      primaryVoice: "Ron Kohavi · Experimentation",
      voiceId: "kohavi-pearl",
      traditionNote: "Comes from large-scale online experimentation, where the hardest problem is agreeing in advance what a win means, so a metric that is sensitive in two weeks and still predicts lifetime value becomes the organization's shared decision rule."
    },
    typicalValues: [
      "One OEC per experiment, written into the analysis plan before launch; every other metric is a guardrail or a diagnostic",
      "Per-user rates (sessions per user, retained users) rather than totals, so the traffic split cannot move the number",
      "Validate a proxy OEC against long-running holdouts or past experiments whose long-term outcome is known",
      "Composite OECs: scale each component by its standard deviation before weighting, and document the weights"
    ],
    implementationNotes: [
      "Write the OEC, its components and weights, and the guardrail list into the experiment spec before randomization starts.",
      "Compute the OEC per randomization unit, for example `sessions / users` aggregated per user over the test window, and compare arm means rather than ratios of totals.",
      "Score candidate OECs on a corpus of past experiments: a good one points the same way as the known long-term outcome and reaches significance in a standard run.",
      "Keep a long-term holdout (a small share of users left on the old experience for months) to confirm that the short-term OEC predicts the long-term effect."
    ],
    antiPatterns: [
      "Choosing the success metric after results arrive, picking whichever one moved.",
      "Using queries or clicks per user as the OEC, where a worse experience can raise the number.",
      "Shipping on short-term revenue from heavier ads or upsells with no user-engagement counterweight.",
      "A composite whose weights nobody can explain, tuned until the favored variant wins.",
      "Reporting a dozen co-equal success metrics so every test shows something green."
    ],
    triggerPhrases: [
      "what metric should decide this test",
      "which kpi is the success metric for the experiment",
      "the test won on clicks but revenue dropped",
      "we have ten metrics and they disagree",
      "how do we define a win for a/b tests",
      "short term lift vs long term value"
    ],
    companionTerms: ["guardrail-metrics-experiment", "statistical-power-mde", "novelty-primacy-effects"],
    relatedTerms: ["metric-registry", "multiple-testing-fdr-bonferroni", "twymans-law", "semantic-layer"],
    promptRule: "Name one pre-registered OEC per experiment, computed per randomization unit and validated against long-term outcomes, and treat every other metric as a guardrail or diagnostic.",
    promptAvoid: "post-hoc metric choice and gameable short-term proxies such as clicks or ad revenue.",
    demoConfig: {
      archetype: "architecture-tradeoff-dial",
      caption: "Five candidate OECs scored on four axes; raise a priority to see the winner change. Clicks are sensitive but easy to game, and 90-day retention predicts value but rarely moves in a two-week test.",
      axes: ["Sensitivity in a two-week test", "Predicts long-term value", "Resists gaming", "Simple to compute and explain"],
      options: [
        {
          id: "sessions-per-user",
          label: "Sessions per user",
          scores: [65, 75, 85, 75],
          bestFor: "Search and content products, where worse results raise queries per user but lower return visits",
          avoidWhen: "Sessions are cheap to inflate with notifications or forced reloads"
        },
        {
          id: "composite-oec",
          label: "Weighted composite (engagement, retention proxy, revenue)",
          scores: [85, 80, 75, 40],
          bestFor: "Mature products running many small tests, with weights validated on past experiments",
          avoidWhen: "Nobody owns the weights or can explain how a change moved the score"
        },
        {
          id: "ninety-day-retention",
          label: "90-day retention",
          scores: [10, 95, 80, 70],
          bestFor: "Long holdouts and big bets where the decision can wait for the outcome itself",
          avoidWhen: "The test runs two to four weeks and needs a readout before retention matures"
        },
        {
          id: "revenue-per-user",
          label: "Revenue per user (test window)",
          scores: [55, 30, 25, 95],
          bestFor: "Checkout and payment changes with no plausible effect on long-term engagement",
          avoidWhen: "The change trades user experience for short-term revenue, such as more ads"
        },
        {
          id: "click-through-rate",
          label: "Click-through rate",
          scores: [80, 15, 15, 90],
          bestFor: "A diagnostic for a single module, read next to the real OEC",
          avoidWhen: "It is the ship criterion, since clickbait and confusing layouts raise it"
        }
      ],
      presets: [
        {
          id: "search-ranking",
          label: "Search ranking change",
          recommendedOptionId: "sessions-per-user",
          rationale: "Worse ranking can increase queries per user as people retry, while sessions per user rises only when users choose to come back."
        },
        {
          id: "many-small-tests",
          label: "Dozens of small UI tests a quarter",
          recommendedOptionId: "composite-oec",
          rationale: "A validated composite is sensitive enough to detect small wins in two weeks without rewarding a single gameable proxy."
        },
        {
          id: "retention-bet",
          label: "Long-horizon bet with a holdout",
          recommendedOptionId: "ninety-day-retention",
          rationale: "When the decision can wait months, measure the long-term outcome directly instead of trusting a proxy."
        }
      ]
    }
  },
  {
    slug: "guardrail-metrics-experiment",
    term: "Experiment Guardrail Metrics",
    aka: ["guardrail metrics", "do-no-harm metrics", "non-inferiority guardrail", "experiment harm checks"],
    domain: "statistics-experimentation-causal",
    short: "Metrics a test must not harm, such as latency or checkout rate, tested for non-inferiority rather than non-significance.",
    definition: "Guardrail metrics protect what a change must not break: business guardrails such as checkout conversion, user-experience guardrails such as latency and crash rate, and trust guardrails such as sample ratio mismatch. A guardrail passes only when the data rule out harm larger than a pre-agreed margin, which is a one-sided non-inferiority question. A non-significant drop is not a pass, because an underpowered test fails to detect real damage.",
    voiceLineage: {
      primaryVoice: "Ron Kohavi · Experimentation",
      voiceId: "kohavi-pearl",
      traditionNote: "Grew out of experimentation platforms that separate the metric a team tries to move from the metrics it promises not to damage, and test the latter for bounded harm with a one-sided interval."
    },
    typicalValues: [
      "A margin per guardrail fixed before launch, for example no worse than −1% relative checkout conversion",
      "Pass only if the 95% one-sided lower bound, `delta − 1.645 × se`, stays above −margin",
      "Size the test so guardrails have power at their margins, not only the OEC at its MDE",
      "Trust guardrails such as SRM block the whole readout when they fire"
    ],
    implementationNotes: [
      "List each guardrail in the experiment spec with its direction (higher or lower is better) and its non-inferiority margin.",
      "Compute the relative change and its standard error per guardrail, then the one-sided lower bound `delta - 1.645 * se`, and compare it with `-margin`.",
      "Check guardrail power at the margin during planning; if the margin is undetectable at the planned sample, widen it explicitly or run longer.",
      "Block automatic launch when any guardrail bound crosses its margin and route the decision to a human review."
    ],
    antiPatterns: [
      "Treating p > 0.05 on a guardrail as proof that the change is safe.",
      "Adding guardrails after results arrive and dropping the ones that look bad.",
      "Testing guardrails two-sided at α = 0.05, spending power on the direction nobody worries about.",
      "Guarding totals such as total revenue instead of per-user rates, so allocation differences look like harm."
    ],
    triggerPhrases: [
      "make sure the test does not hurt revenue",
      "latency went up a bit is that ok",
      "the drop was not significant so we shipped",
      "what should we monitor so the experiment does no harm",
      "can we prove the change is safe",
      "checkout dipped slightly in the treatment"
    ],
    companionTerms: ["overall-evaluation-criterion", "statistical-power-mde", "sample-ratio-mismatch-srm"],
    relatedTerms: ["multiple-testing-fdr-bonferroni", "circuit-breaker-data-pipeline", "twymans-law", "bayesian-vs-frequentist-ab"],
    promptRule: "Test each guardrail for non-inferiority against a pre-registered margin with a one-sided bound, and never read a non-significant drop as safe.",
    promptAvoid: "absence of significance treated as evidence of no harm.",
    demoConfig: {
      archetype: "ab-stat-calculator",
      caption: "Checkout conversion dips −0.4% with SE 0.5: p = 0.42, yet the one-sided lower bound −1.22% breaches the −1% margin. Turn off non-inferiority to see the naive rule ship it; drop SE to 0.3 to clear.",
      calculatorId: "non-inferiority",
      sliders: [
        { id: "observedDelta", label: "Observed change in checkout conversion", min: -2, max: 1, step: 0.05, defaultValue: -0.4, unit: "%" },
        { id: "se", label: "Standard error of the change", min: 0.1, max: 1, step: 0.05, defaultValue: 0.5, unit: "%" },
        { id: "margin", label: "Acceptable harm (margin)", min: 0.25, max: 3, step: 0.25, defaultValue: 1, unit: "%" }
      ],
      toggles: [{ id: "nonInferiority", label: "Test against the non-inferiority margin", defaultChecked: true }],
      verdictLabels: { pass: "This rule says ship", fail: "Hold: harm not ruled out" }
    }
  },
  {
    slug: "sample-ratio-mismatch-srm",
    term: "Sample Ratio Mismatch (SRM)",
    aka: ["SRM", "traffic split mismatch", "unbalanced assignment", "sample ratio check"],
    domain: "statistics-experimentation-causal",
    short: "Arm sizes differ from the planned split by more than chance allows, a sign the experiment's data are broken.",
    definition: "A sample ratio mismatch occurs when the observed count of units per arm departs from the configured allocation by more than randomization noise explains, tested with a chi-square goodness-of-fit test. It almost always signals a defect, such as a redirect that loses treatment users, bot filtering that hits one arm, a crash that drops logs, or a trigger condition the treatment itself changes. Results from an experiment with SRM should not be trusted until the cause is found, because the missing units are rarely missing at random.",
    voiceLineage: {
      primaryVoice: "Ron Kohavi · Experimentation",
      voiceId: "kohavi-pearl",
      traditionNote: "Comes from experimentation platforms that use the assignment counts as a built-in integrity test, since a correct randomizer makes the split a known quantity that any data-loss path will disturb."
    },
    typicalValues: [
      "Chi-square goodness-of-fit against the configured split, with arms minus one degrees of freedom",
      "Alarm at a very small threshold such as p < 0.0005, so thousands of routine checks rarely raise false alarms",
      "Close-looking shares are not safe at scale: 50.6% vs 50% is noise at 20,000 users and decisive at 200,000",
      "Check SRM by day and by segment (browser, app version, country) to localize the cause"
    ],
    implementationNotes: [
      "Compute `chi2 = sum((observed - expected)^2 / expected)` over arms using the configured allocation, and take the p-value from the chi-square distribution with arms minus one degrees of freedom.",
      "Run the check automatically on every readout and block the scorecard when it fires, rather than printing a warning nobody reads.",
      "Slice the mismatch by day, platform, browser and entry point; a defect usually concentrates in one slice.",
      "Compare assignment logs with exposure or trigger logs to find where units disappear between randomization and analysis."
    ],
    antiPatterns: [
      "Eyeballing 50.6% vs 49.4% as close enough without running the test.",
      "Downsampling the larger arm to rebalance, which hides the bias instead of removing it.",
      "Using p < 0.05 as the SRM threshold, so large platforms drown in false alarms and people learn to ignore them.",
      "Triggering the analysis on an event the treatment changes, such as reaching a redesigned page, which creates SRM by construction."
    ],
    triggerPhrases: [
      "treatment has more users than control",
      "the split is not 50 50",
      "is 50.6 percent close enough",
      "users missing from one variant",
      "experiment user counts look off",
      "sample ratio check failed"
    ],
    companionTerms: ["aa-test-calibration", "guardrail-metrics-experiment", "twymans-law"],
    relatedTerms: ["survivorship-bias", "network-effects-sutva", "data-observability-five-pillars", "silent-data-corruption"],
    promptRule: "Run a chi-square sample ratio test against the configured split on every experiment readout and block the results when it fires.",
    promptAvoid: "eyeballed split checks, p < 0.05 SRM thresholds, and downsampling to rebalance.",
    demoConfig: {
      archetype: "ab-stat-calculator",
      caption: "A 50.6% treatment share on 200,000 users gives p = 8.0e-8, a clear SRM. Slide users down to 20,000 and the same share is noise (p = 0.0897). The alarm fires below p = 0.0005.",
      calculatorId: "srm-chi-square",
      sliders: [
        { id: "totalUsers", label: "Users in the experiment", min: 10000, max: 500000, step: 10000, defaultValue: 200000 },
        { id: "treatmentShare", label: "Observed treatment share", min: 49, max: 52, step: 0.1, defaultValue: 50.6, unit: "%" }
      ],
      verdictLabels: { pass: "Split consistent with the 50/50 plan", fail: "SRM: do not trust these results" }
    }
  },
  {
    slug: "cuped-variance-reduction",
    term: "CUPED Variance Reduction",
    aka: ["CUPED", "pre-period covariate adjustment", "regression adjustment for A/B tests", "controlled-experiment variance reduction"],
    domain: "statistics-experimentation-causal",
    short: "Subtracts each user's predictable pre-experiment behavior from the metric, cutting variance by ρ² for faster tests.",
    definition: "CUPED adjusts each unit's outcome with a covariate measured before assignment, usually the same metric in a pre-period: `y_adj = y - theta * (x - mean(x))` with `theta = cov(x, y) / var(x)`. Because the covariate is fixed before randomization the treatment cannot affect it, so the estimate stays unbiased while its variance is multiplied by 1 − ρ², where ρ is the correlation between pre-period and in-experiment values. The same power then needs proportionally fewer users or days.",
    voiceLineage: {
      primaryVoice: "Ron Kohavi · Experimentation",
      voiceId: "kohavi-pearl",
      traditionNote: "Carries the control-variates idea from Monte Carlo simulation and covariate adjustment from randomized trials into online experiments, using each user's own history as the covariate because it predicts the outcome and cannot be touched by the treatment."
    },
    typicalValues: [
      "Variance multiplier 1 − ρ²: ρ = 0.5 saves 25%, ρ = 0.65 about 42%, ρ = 0.8 about 64%",
      "A pre-period of one to two weeks before assignment, using the same metric definition as the test",
      "Users with no history: impute the covariate (for example the mean) and add a has-history indicator rather than dropping them",
      "Gains are largest for habitual metrics (sessions, revenue of returning users) and near zero for first-time conversion"
    ],
    implementationNotes: [
      "Compute the pre-period covariate per user over a fixed window that ends at assignment, for example the sum of revenue in the 14 days before `assigned_at`.",
      "Estimate `theta = cov(x, y) / var(x)` on all users pooled across arms, then form `y_cuped = y - theta * (x - avg(x))` per user.",
      "Run the usual difference-in-means test on `y_cuped`; the point estimate stays unbiased and only the standard error shrinks.",
      "Log ρ and the variance reduction achieved per metric so planners can use the adjusted variance in power calculations."
    ],
    antiPatterns: [
      "Using a covariate measured after assignment, such as in-test sessions, which can absorb the treatment effect and bias the result.",
      "Dropping users without pre-period data, which silently changes the population the test describes.",
      "Planning sample size with CUPED's variance and then analyzing without the adjustment.",
      "Expecting big gains on metrics with no history, such as new-visitor conversion, where ρ is near zero."
    ],
    triggerPhrases: [
      "tests take too long to reach significance",
      "how to reduce variance in ab tests",
      "use pre-experiment data to speed up the test",
      "our confidence intervals are too wide",
      "run experiments with fewer users",
      "is cuped worth it for this metric"
    ],
    companionTerms: ["statistical-power-mde", "ratio-metrics-delta-method", "overall-evaluation-criterion"],
    relatedTerms: ["sequential-testing-always-valid", "aa-test-calibration", "difference-in-differences", "regression-to-the-mean"],
    promptRule: "Adjust experiment metrics with a pre-assignment covariate (CUPED) using a pooled theta, and report the variance reduction achieved.",
    promptAvoid: "covariates measured after assignment and dropping users without history.",
    demoConfig: {
      archetype: "ab-stat-calculator",
      caption: "With ρ = 0.65 between pre-period and test-period revenue, CUPED removes 42% of the variance: 23,100 users per arm instead of 40,000. Drop ρ to 0.4 and the gain falls to 16%; switch it off to compare.",
      calculatorId: "cuped-variance",
      sliders: [
        { id: "rho", label: "Correlation ρ (pre-period vs test period)", min: 0, max: 0.95, step: 0.05, defaultValue: 0.65 },
        { id: "baselineN", label: "Users per arm without CUPED", min: 10000, max: 100000, step: 5000, defaultValue: 40000 }
      ],
      toggles: [{ id: "enableCuped", label: "Apply CUPED adjustment", defaultChecked: true }],
      verdictLabels: { pass: "Worthwhile speed-up (at least 20% less variance)", fail: "Little or no variance reduction" }
    }
  },
  {
    slug: "statistical-power-mde",
    term: "Statistical Power & Minimum Detectable Effect",
    aka: ["MDE", "power analysis", "sample size calculation", "underpowered test"],
    domain: "statistics-experimentation-causal",
    short: "The smallest true effect a test can reliably detect at its sample size; plan it before launch, not after.",
    definition: "Statistical power is the probability that a test detects a true effect of a given size, and the minimum detectable effect is the smallest effect it detects at the chosen power, conventionally 80% at α = 0.05. Users needed per arm grow with the metric's variance and with the inverse square of the effect, so halving the MDE roughly quadruples the sample. Fixing the MDE, sample size and duration in advance is what makes a non-significant result informative instead of ambiguous.",
    voiceLineage: {
      primaryVoice: "Ron Kohavi · Experimentation",
      voiceId: "kohavi-pearl",
      traditionNote: "Rests on the Neyman-Pearson view of tests as decisions with controlled error rates, which experimentation practice turns into a planning step that trades effect size, traffic and duration before any data arrive."
    },
    typicalValues: [
      "α = 0.05 two-sided and 80% power as defaults; n per arm ≈ (z₁₋α/₂ + z_power)² × (p₁(1 − p₁) + p₂(1 − p₂)) / (p₂ − p₁)²",
      "Halving the MDE needs about 4× the users: on a 5% baseline, a 10% relative lift needs 31,231 per arm and a 5% lift 122,121",
      "Run whole weeks, at least one and usually two, so day-of-week cycles are balanced across arms",
      "Low power exaggerates the lifts that do reach significance, so underpowered wins overstate the effect"
    ],
    implementationNotes: [
      "Pull the baseline rate and variance per randomization unit from recent data, using the exact metric definition the test will use.",
      "Set the MDE from the business question (the smallest lift worth shipping), solve for users per arm, then divide by eligible daily users per arm to get days.",
      "If the runtime is too long, change the design (CUPED, a more sensitive OEC, more traffic, a bolder change) rather than quietly lowering power.",
      "Record the planned sample size and stop date in the experiment spec, and analyze at that point."
    ],
    antiPatterns: [
      "Computing post-hoc power from the observed effect to explain away a null result.",
      "Choosing the MDE that makes the runtime look short instead of the effect worth shipping.",
      "Dividing the per-arm sample by total daily traffic instead of per-arm traffic, which halves the runtime estimate of a 50/50 test.",
      "Reading a non-significant result from an underpowered test as evidence of no effect."
    ],
    triggerPhrases: [
      "how long should we run this test",
      "how many users do we need",
      "the test was not significant so there is no effect",
      "what lift can we detect",
      "sample size for an ab test",
      "is our test underpowered"
    ],
    companionTerms: ["overall-evaluation-criterion", "cuped-variance-reduction", "peeking-problem-p-hacking"],
    relatedTerms: ["twymans-law", "guardrail-metrics-experiment", "sequential-testing-always-valid", "ratio-metrics-delta-method"],
    promptRule: "Fix the MDE, power, sample size per arm and stop date before launch from baseline variance and per-arm traffic.",
    promptAvoid: "post-hoc power and runtime estimates built on total rather than per-arm traffic.",
    demoConfig: {
      archetype: "ab-stat-calculator",
      caption: "A 10% relative lift on a 5% baseline needs 31,231 users per arm, 15.6 days at 2,000 a day. Halve the MDE to 5% and it jumps to 122,121 users and 61.1 days, far past the 28-day budget.",
      calculatorId: "sample-size-power",
      sliders: [
        { id: "baselineRate", label: "Baseline conversion rate", min: 1, max: 20, step: 0.5, defaultValue: 5, unit: "%" },
        { id: "mde", label: "Minimum detectable effect (relative)", min: 2, max: 30, step: 1, defaultValue: 10, unit: "%" },
        { id: "power", label: "Power", min: 50, max: 95, step: 5, defaultValue: 80, unit: "%" },
        { id: "dailyTraffic", label: "Eligible users per arm each day", min: 500, max: 10000, step: 500, defaultValue: 2000 }
      ],
      verdictLabels: { pass: "Fits the 28-day budget", fail: "Too slow: change the design or the MDE" }
    }
  },
  {
    slug: "peeking-problem-p-hacking",
    term: "Optional Stopping (Peeking) & p-Hacking",
    aka: ["peeking", "optional stopping", "p-hacking", "stopping at significance", "data dredging"],
    domain: "statistics-experimentation-causal",
    short: "Checking a fixed-horizon test repeatedly and stopping at the first p < 0.05 pushes false positives far above 5%.",
    definition: "A fixed-horizon test controls false positives only if it is analyzed once, at the planned sample size. Looking repeatedly and stopping when p dips below 0.05 gives noise many chances to cross the line, so the real false-positive rate climbs with the number of looks. Optional stopping is one form of p-hacking, alongside slicing segments, switching metrics or trimming outliers until something is significant, and the remedies are pre-registration plus a method built for monitoring, such as a sequential test.",
    voiceLineage: {
      primaryVoice: "Ron Kohavi · Experimentation",
      voiceId: "kohavi-pearl",
      traditionNote: "Reflects a long-standing result of sequential analysis, that repeated significance testing on accumulating data inflates type I error, which live experiment dashboards made acute by showing p-values to everyone."
    },
    typicalValues: [
      "At α = 0.05 on accumulating data, 5 looks give about 15% false positives and 14 daily looks about 23% (4,000 simulated A/A tests)",
      "Splitting α evenly across k planned looks (α/k each) holds the error at or below 5%, at a cost in power",
      "When early stopping is a real need, use a group-sequential design (O'Brien-Fleming spending) or always-valid inference"
    ],
    implementationNotes: [
      "Pre-register the metric, sample size, stop date and analysis method in the experiment spec before launch.",
      "Hide fixed-horizon p-values on live dashboards until the planned horizon, or show only sequential, always-valid intervals.",
      "Stop early for harm through a separate, conservative guardrail boundary rather than the main p-value.",
      "Log every analysis run against an experiment so reviewers can see how many looks and slices happened."
    ],
    antiPatterns: [
      "Checking the dashboard every morning and calling the test the first day it turns green.",
      "Extending a test that is almost significant until it crosses 0.05, then stopping.",
      "Trying segments, metrics and outlier rules until one comparison is significant, and reporting only that one.",
      "Choosing a correction method after the fact by picking whichever keeps the result significant."
    ],
    triggerPhrases: [
      "it hit significance on day 3 can we stop",
      "the test is almost significant lets run it longer",
      "we check results every day",
      "the p value keeps bouncing around",
      "can we call the test early",
      "it was significant yesterday but not today"
    ],
    companionTerms: ["sequential-testing-always-valid", "statistical-power-mde", "multiple-testing-fdr-bonferroni"],
    relatedTerms: ["twymans-law", "bayesian-vs-frequentist-ab", "aa-test-calibration"],
    promptRule: "Analyze a fixed-horizon test once at its pre-registered sample size, or use a sequential method designed for repeated looks.",
    promptAvoid: "stopping at the first significant look and slicing until something is significant.",
    demoConfig: {
      archetype: "ab-stat-calculator",
      caption: "Checking daily for 14 days and stopping at the first p < 0.05 ships pure noise 22.8% of the time in 4,000 simulated A/A tests. Split α across the looks to get 2.6%; a single look stays near 5%.",
      calculatorId: "peeking-false-positive",
      sliders: [
        { id: "peeks", label: "Looks at the data", min: 1, max: 20, step: 1, defaultValue: 14 },
        { id: "alpha", label: "Nominal α", min: 1, max: 10, step: 1, defaultValue: 5, unit: "%" }
      ],
      toggles: [{ id: "sequential", label: "Split α evenly across looks", defaultChecked: false }],
      verdictLabels: { pass: "False positives held near α", fail: "False positives inflated by peeking" }
    }
  },
  {
    slug: "sequential-testing-always-valid",
    term: "Sequential Testing & Always-Valid p-Values",
    aka: ["mSPRT", "always-valid inference", "anytime-valid p-values", "group sequential testing", "alpha spending"],
    domain: "statistics-experimentation-causal",
    short: "Tests built for continuous monitoring: stop whenever a boundary is crossed while keeping false positives at α.",
    definition: "Sequential tests let teams look at results as data arrive and stop early without inflating false positives. Group-sequential designs fix a few interim analyses and spend α across them, with O'Brien-Fleming boundaries strict early and near the fixed threshold at the end, while always-valid methods such as the mixture sequential probability ratio test give p-values and confidence sequences that hold at every sample size. The price is a higher bar at any single look, which means lower power than a fixed-horizon test at the same sample size, and the payoff is early stops when effects are larger than planned or harm appears.",
    voiceLineage: {
      primaryVoice: "Ron Kohavi · Experimentation",
      voiceId: "kohavi-pearl",
      traditionNote: "Extends Wald's sequential probability ratio test and group-sequential clinical-trial designs to online experiments, where mixture likelihood ratios give boundaries valid at every look instead of at one planned sample size."
    },
    typicalValues: [
      "Group-sequential: a few planned looks with O'Brien-Fleming spending; the final critical z stays close to 1.96",
      "Always-valid boundaries sit well above 1.96 at any look: about 3.10 at 20k users per arm for α = 0.05 and τ = 0.05",
      "mSPRT: set the mixture sd τ near the effect size you expect; a poorly tuned τ delays stopping",
      "Keep a maximum sample size so tests on null effects end"
    ],
    implementationNotes: [
      "Pick the method before launch: group-sequential for a few scheduled reviews, always-valid (mSPRT or confidence sequences) for continuously refreshed dashboards.",
      "Display the always-valid confidence sequence on dashboards instead of fixed-horizon p-values, so any look is safe to act on.",
      "Set τ or the spending function from past experiments on the same metric, and record it in the experiment spec.",
      "Add a separate harm boundary for guardrails so damaging launches stop quickly."
    ],
    antiPatterns: [
      "Labeling a dashboard sequential while still comparing a fixed-horizon p-value with 0.05 at every refresh.",
      "Choosing τ or the spending function after seeing interim data.",
      "Reporting the raw effect at an early stop without noting that early-stopped estimates tend to be overstated.",
      "Running with no maximum sample, so tests of null effects never conclude."
    ],
    triggerPhrases: [
      "we want to check results every day safely",
      "can we stop the test early if it is clearly winning",
      "always valid p values",
      "continuous monitoring of experiments",
      "how to peek without inflating false positives",
      "early stopping for a/b tests"
    ],
    companionTerms: ["peeking-problem-p-hacking", "statistical-power-mde", "guardrail-metrics-experiment"],
    relatedTerms: ["multi-armed-bandit", "bayesian-vs-frequentist-ab", "cuped-variance-reduction"],
    promptRule: "Use a group-sequential or always-valid (mSPRT) test with a pre-set boundary and maximum sample whenever results will be monitored before the end.",
    promptAvoid: "fixed-horizon p-values compared with 0.05 at every dashboard refresh.",
    demoConfig: {
      archetype: "curve-slider-sim",
      caption: "At 20k per arm the expected z (2.00) clears the fixed 1.96 line but not the always-valid boundary (3.10); it crosses at 51.7k per arm vs 39.2k for a one-look test. Try the presets.",
      xLabel: "Users per arm (thousands)",
      yLabel: "|z| statistic",
      xRange: [1, 100],
      yRange: [0, 9],
      formulaId: "msprt-boundary",
      sliders: [
        { id: "effect", label: "True standardized effect d", min: 0.01, max: 0.04, step: 0.005, defaultValue: 0.02 },
        { id: "tau", label: "Mixture sd τ", min: 0.02, max: 0.2, step: 0.01, defaultValue: 0.05 },
        { id: "lookN", label: "Current look", min: 1, max: 100, step: 1, defaultValue: 20, unit: "k" }
      ],
      presets: [
        { label: "Look again at 60k per arm", values: { lookN: 60 } },
        { label: "Larger effect (d = 0.03)", values: { effect: 0.03, lookN: 20 } },
        { label: "Tiny effect (d = 0.01)", values: { effect: 0.01, lookN: 100 } },
        { label: "τ tuned near the effect (0.02)", values: { tau: 0.02 } }
      ],
      readouts: [
        { id: "boundaryAtLook", label: "Always-valid boundary at look" },
        { id: "fixedZ", label: "Fixed-horizon critical z" },
        { id: "zAtLook", label: "Expected z at look" },
        { id: "stopN", label: "Expected crossing", unit: "k" },
        { id: "fixedN", label: "Fixed-horizon n for 80% power", unit: "k" }
      ]
    }
  },
  {
    slug: "multiple-testing-fdr-bonferroni",
    term: "Multiple Comparisons (Bonferroni & Benjamini-Hochberg)",
    aka: ["Bonferroni correction", "Benjamini-Hochberg", "false discovery rate", "family-wise error rate", "look-elsewhere effect"],
    domain: "statistics-experimentation-causal",
    short: "Testing many metrics or segments at α = 0.05 each all but guarantees false winners; correct with Bonferroni or BH.",
    definition: "Every additional metric, segment or variant tested at α = 0.05 adds another chance of a false positive, so with 20 independent null comparisons the chance of at least one false winner is about 64%. Bonferroni controls the family-wise error rate by testing each comparison at α/m, which is strict and loses power as m grows. Benjamini-Hochberg controls the false discovery rate, the expected share of false findings among those declared significant, by comparing the k-th smallest p-value with k × q / m, which suits scorecards with many metrics where a few false leads are tolerable.",
    voiceLineage: {
      primaryVoice: "Ron Kohavi · Experimentation",
      voiceId: "kohavi-pearl",
      traditionNote: "Draws on simultaneous-inference statistics, where the error rate of a family of tests differs from that of one test, and on the later shift toward controlling the share of false discoveries when screening many hypotheses."
    },
    typicalValues: [
      "P(at least one false positive) = 1 − (1 − α)^m for m independent null tests: 20 tests at 0.05 give 64%",
      "Bonferroni: each test at α/m (20 metrics → 0.0025); Holm's step-down keeps the same FWER guarantee with more power",
      "BH at q = 0.05 or 0.10 for exploratory metric scorecards and segment scans",
      "Tier thresholds: the pre-registered OEC at 0.05, secondary metrics stricter, exploratory slices strictest (for example 0.001)"
    ],
    implementationNotes: [
      "Count the family honestly: every metric, segment and variant compared in the readout, including the ones looked at and dropped.",
      "Apply BH in code: sort p-values ascending, find the largest k with `p_(k) <= k * q / m`, and declare the first k significant, for example `multipletests(p, method='fdr_bh')` in statsmodels.",
      "Use Bonferroni or Holm when any single false claim is costly, such as guardrails that block launches.",
      "Treat segment-level wins found by scanning as hypotheses to confirm in a new experiment."
    ],
    antiPatterns: [
      "Scanning 30 segments and reporting the one with p = 0.03 as a targeted win.",
      "Correcting only the metrics that came out significant, shrinking m after the fact.",
      "Applying Bonferroni to hundreds of correlated metrics and concluding nothing ever moves.",
      "Describing BH-adjusted results as family-wise safe, when BH bounds the expected share of false discoveries, not the chance of any."
    ],
    triggerPhrases: [
      "we tested 20 metrics and two moved",
      "the test only won in one segment",
      "which of these metrics are really significant",
      "do we need to correct for multiple comparisons",
      "lots of green in our experiment scorecard",
      "slice the results by country and device"
    ],
    companionTerms: ["overall-evaluation-criterion", "twymans-law", "peeking-problem-p-hacking"],
    relatedTerms: ["guardrail-metrics-experiment", "simpsons-paradox", "aa-test-calibration"],
    promptRule: "Define the family of comparisons up front and control it with Bonferroni or Holm for FWER, or Benjamini-Hochberg for FDR, stating which.",
    promptAvoid: "uncorrected scans of many metrics or segments reported as wins.",
    demoConfig: {
      archetype: "ab-stat-calculator",
      caption: "Twenty null metrics tested at α = 0.05 give a 64.2% chance of at least one false winner. Turn on Bonferroni to hold it at 4.9%. Benjamini-Hochberg, which controls FDR instead, is in the notes.",
      calculatorId: "multiple-testing-fwer",
      sliders: [
        { id: "tests", label: "Metrics or segments tested", min: 1, max: 50, step: 1, defaultValue: 20 },
        { id: "alpha", label: "Nominal α", min: 1, max: 10, step: 1, defaultValue: 5, unit: "%" }
      ],
      toggles: [{ id: "correction", label: "Bonferroni (α/m per test)", defaultChecked: false }],
      verdictLabels: { pass: "Family-wise error held near α", fail: "A false winner is likely" }
    }
  },
  {
    slug: "twymans-law",
    term: "Twyman's Law (Too-Good-to-Be-True Results)",
    aka: ["Twyman", "too-good-to-be-true lift", "false positive risk", "winner's curse", "surprising result audit"],
    domain: "statistics-experimentation-causal",
    short: "A surprising experiment win is more often a bug or noise than a breakthrough; audit and replicate before trusting it.",
    definition: "Twyman's law holds that a surprising number is more likely to come from an error than from a breakthrough, so in experimentation a large unexpected lift should trigger a debugging pass before a launch. Two forces drive it: data defects such as logging changes, bots, SRM or a metric computed differently in one arm, and statistics, because when few ideas truly win a sizable share of significant results are false positives and real wins are overstated. The response is to check integrity first, then replicate before trusting the size of the effect.",
    voiceLineage: {
      primaryVoice: "Ron Kohavi · Experimentation",
      voiceId: "kohavi-pearl",
      traditionNote: "Takes a media-research maxim that experimentation practitioners adopted as a working rule, and grounds it in the Bayesian arithmetic of false-positive risk, which shows that low prior success rates make many significant wins false."
    },
    typicalValues: [
      "False-positive risk = (α/2)(1 − π) / ((α/2)(1 − π) + power × π) for prior success rate π: about 22% at π = 10%, 80% power, α = 0.05",
      "An independent replication cuts that risk sharply, to about 0.9% at the same inputs",
      "Significant lifts are overstated on average: about 1.12× at 80% power and 1.41× at 50%",
      "Treat lifts far outside the distribution of past effects on the same metric as suspect until integrity checks pass"
    ],
    implementationNotes: [
      "Run the integrity checklist before reading the lift: SRM, A/A health of the metric, logging differences between arms, bot and outlier share.",
      "Compare the effect with the distribution of past effects on the same metric and flag anything far outside it for review.",
      "Recompute the metric from raw events, independently of the scorecard pipeline, to rule out a definition or join bug.",
      "Re-run the experiment, or keep a holdback, on fresh traffic before committing roadmap or revenue forecasts to the lift."
    ],
    antiPatterns: [
      "Announcing a record lift from a single run without an integrity review.",
      "Debugging only disappointing results, so errors that inflate wins survive.",
      "Forecasting revenue from the observed lift of a barely significant, low-powered test.",
      "Explaining away an SRM because the result looks great."
    ],
    triggerPhrases: [
      "this test shows a huge lift",
      "conversion doubled in the experiment",
      "is this win real",
      "best result we have ever seen",
      "should we trust this surprising result",
      "the lift seems too large"
    ],
    companionTerms: ["sample-ratio-mismatch-srm", "aa-test-calibration", "statistical-power-mde"],
    relatedTerms: ["multiple-testing-fdr-bonferroni", "peeking-problem-p-hacking", "bayesian-vs-frequentist-ab", "regression-to-the-mean"],
    promptRule: "Treat surprisingly large experiment wins as suspect: run integrity checks, compare with past effect sizes, and replicate before acting on the lift.",
    promptAvoid: "celebrating or forecasting from a single surprising, unaudited result.",
    demoConfig: {
      archetype: "ab-stat-calculator",
      caption: "If 10% of ideas truly win, a significant result at 80% power is false 22.0% of the time. Require a replication to cut it to 0.9%; lower power to 50% and the risk rises to 31.0%, with lifts overstated 1.41×.",
      calculatorId: "false-positive-risk",
      sliders: [
        { id: "priorSuccess", label: "Ideas that truly win", min: 1, max: 50, step: 1, defaultValue: 10, unit: "%" },
        { id: "power", label: "Power", min: 20, max: 95, step: 5, defaultValue: 80, unit: "%" },
        { id: "alpha", label: "α (two-sided)", min: 1, max: 10, step: 1, defaultValue: 5, unit: "%" }
      ],
      toggles: [{ id: "replicate", label: "Require an independent replication", defaultChecked: false }],
      verdictLabels: { pass: "Win is probably real", fail: "Too risky: audit and replicate" }
    }
  },
  {
    slug: "novelty-primacy-effects",
    term: "Novelty & Primacy Effects",
    aka: ["novelty effect", "primacy effect", "change aversion", "learning effect", "newness bump"],
    domain: "statistics-experimentation-causal",
    short: "Users react to change itself: early lifts fade (novelty) or early dips recover (primacy), so short tests misjudge.",
    definition: "A novelty effect is an early treatment lift driven by curiosity about something new that decays as users get used to it; a primacy effect is the reverse, where experienced users resist a change at first and the treatment improves as they learn it. Either way the effect measured in the first days differs from the steady state, and a short test reports a cumulative average weighted toward those days. Plotting the treatment effect by days since first exposure, and comparing new with returning users, separates a transient reaction from a durable one.",
    voiceLineage: {
      primaryVoice: "Ron Kohavi · Experimentation",
      voiceId: "kohavi-pearl",
      traditionNote: "Reflects behavioral learning in online experiments, where the response to a change evolves with exposure, so the time profile of the treatment effect has to be measured rather than assumed constant."
    },
    typicalValues: [
      "At least two full weeks for changes users notice, longer while the effect by days since exposure is still trending",
      "Analyze by days since first exposure, not calendar date, so new entrants do not mask the decay",
      "Newly acquired users have no old habit to break or novelty to feel, so their effect approximates the long-run one",
      "Long-term holdouts (a few percent of users kept on control for months) confirm durable effects of major launches"
    ],
    implementationNotes: [
      "Compute the treatment effect per `days_since_first_exposure` cohort and plot it with confidence bands.",
      "Fit a simple decay such as `lift_t = steady + bump * exp(-t / tau)` to the per-day effects and report the steady-state term, not the cumulative average.",
      "Split new and returning users; a lift present only among returning users that fades over time is likely novelty.",
      "Extend the test or keep a holdout when the per-day effect is still trending at the planned stop date."
    ],
    antiPatterns: [
      "Stopping a redesign test after five days because the lift is large and significant.",
      "Killing a navigation change in week one because existing users struggled before relearning it.",
      "Reading the cumulative effect's slow slide over calendar days as a seasonal dip.",
      "Projecting annual impact from a first-week lift."
    ],
    triggerPhrases: [
      "the lift is fading over time",
      "users hated it at first but it is improving",
      "the win disappeared after launch",
      "should we run the test longer",
      "first week results look amazing",
      "launch impact did not match the experiment"
    ],
    companionTerms: ["overall-evaluation-criterion", "statistical-power-mde", "twymans-law"],
    relatedTerms: ["cohort-retention", "peeking-problem-p-hacking", "regression-to-the-mean", "structural-breaks-regime-shift"],
    promptRule: "Report the treatment effect by days since first exposure and by new vs returning users, and base the decision on the steady-state effect.",
    promptAvoid: "first-week cumulative lifts projected as the long-run effect.",
    demoConfig: {
      archetype: "curve-slider-sim",
      caption: "A +4% novelty bump fading over 5 days makes a 7-day test report +3.15% for a true +1% lift. Run 4 weeks and it still reads +1.71%; the primacy preset shows the reverse, −0.40% for a true +1.5%.",
      xLabel: "Days since launch",
      yLabel: "Treatment lift (%)",
      xRange: [0, 42],
      yRange: [-6, 10],
      formulaId: "novelty-decay",
      sliders: [
        { id: "trueLift", label: "Long-run lift", min: -2, max: 4, step: 0.5, defaultValue: 1, unit: "%" },
        { id: "novelty", label: "Initial bump (negative = primacy)", min: -6, max: 8, step: 0.5, defaultValue: 4, unit: "%" },
        { id: "decayDays", label: "Decay time constant", min: 1, max: 14, step: 1, defaultValue: 5, unit: "days" },
        { id: "stopDay", label: "Test stopped on day", min: 3, max: 42, step: 1, defaultValue: 7 }
      ],
      presets: [
        { label: "Same test run 4 weeks", values: { stopDay: 28 } },
        { label: "Primacy: change aversion", values: { trueLift: 1.5, novelty: -3, decayDays: 7, stopDay: 7 } },
        { label: "Primacy, run 4 weeks", values: { trueLift: 1.5, novelty: -3, decayDays: 7, stopDay: 28 } }
      ],
      readouts: [
        { id: "reportedAtStop", label: "Reported lift at stop", unit: "%" },
        { id: "biasAtStop", label: "Bias vs long run", unit: "%" },
        { id: "dailyAtStop", label: "Lift on the stop day", unit: "%" },
        { id: "steadyState", label: "Long-run lift", unit: "%" },
        { id: "daysToFade", label: "Days until bump under 0.1", unit: "days" }
      ]
    }
  },
  {
    slug: "network-effects-sutva",
    term: "SUTVA Violation & Network Interference",
    aka: ["SUTVA", "interference between units", "spillover effects", "marketplace cannibalization", "network interference"],
    domain: "statistics-experimentation-causal",
    short: "When one user's treatment changes another's outcome, user-level A/B estimates are biased; randomize clusters or time.",
    definition: "The stable unit treatment value assumption says each unit's outcome depends only on its own assignment, which is what lets a difference in arm means estimate the effect of launching to everyone. Two-sided marketplaces, shared budgets, social features and shared inventory break it, because treated users take supply or attention from control users or pass the treatment on to them. The naive estimate is then biased, typically overstated when arms compete for one resource, and the fix is a design that keeps interacting units in the same arm, such as cluster, geo or switchback randomization.",
    voiceLineage: {
      primaryVoice: "Ron Kohavi · Experimentation",
      voiceId: "kohavi-pearl",
      traditionNote: "Comes from the potential-outcomes framework, whose no-interference assumption underlies every simple A/B comparison, and from marketplace and social-network experimentation that showed how often it fails in practice."
    },
    typicalValues: [
      "Suspect interference whenever arms share a constrained resource: drivers, inventory, ad budget, seller attention or a social graph",
      "Cluster and switchback designs trade bias for variance: far fewer independent units, so intervals widen",
      "Measure the bias once by running user-level and cluster-level randomization of the same change side by side"
    ],
    implementationNotes: [
      "Map the shared resources in the system (supply, budgets, rankings, social edges) and decide which ones the treatment changes.",
      "Randomize at the level that contains most interactions: city or region for local marketplaces, graph clusters for social features, time blocks for shared supply.",
      "Analyze at the randomization unit with cluster-robust standard errors, not at the user level.",
      "Re-check after launch by comparing the realized global change with the experiment's estimate."
    ],
    antiPatterns: [
      "Testing a rider discount with user-level randomization and reporting the treatment-vs-control trip gap as the launch effect.",
      "Randomizing a ranking change by user while sellers share one ad budget, so treatment wins impressions from control.",
      "Switching to cluster randomization but computing standard errors as if users were independent.",
      "Assuming no interference because the product has no explicit social feature."
    ],
    triggerPhrases: [
      "the experiment lift disappeared after full launch",
      "treatment users take supply from control",
      "how to run an a/b test in a marketplace",
      "control group affected by the treatment",
      "experiment on a social feature",
      "drivers or inventory shared across variants"
    ],
    companionTerms: ["switchback-experiment", "overall-evaluation-criterion", "ratio-metrics-delta-method"],
    relatedTerms: ["counterfactual-potential-outcomes", "causal-dag-structural", "sample-ratio-mismatch-srm", "difference-in-differences"],
    promptRule: "Check whether arms share a resource or network before randomizing by user, and switch to cluster, geo or switchback randomization when they do.",
    promptAvoid: "user-level treatment-vs-control gaps reported as launch effects in marketplaces or networks.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "A rider discount tested user by user: treated riders take drivers from control, so the arms differ by about 8% while a full launch adds about 2%. Compare slack supply and a city-time switchback.",
      nodes: [
        { id: "assign", label: "Randomizer", layer: "Assignment" },
        { id: "treated", label: "Treated riders (15% fare discount)", layer: "Arms" },
        { id: "control", label: "Control riders (standard fare)", layer: "Arms" },
        { id: "supply", label: "Shared driver pool", layer: "Shared resource" },
        { id: "readout", label: "Trips per rider: treatment vs control", layer: "Analysis" }
      ],
      edges: [
        { from: "assign", to: "treated" },
        { from: "assign", to: "control" },
        { from: "treated", to: "supply" },
        { from: "supply", to: "control" },
        { from: "treated", to: "readout" },
        { from: "control", to: "readout" }
      ],
      scenarios: [
        {
          id: "user-constrained",
          label: "User-level split, tight supply",
          nodeStates: { assign: "healthy", treated: "healthy", supply: "degraded", control: "degraded", readout: "failed" },
          summaryMetric: { label: "Measured vs launch effect", value: "+8% measured, about +2% at launch" },
          explanation: "Treated riders gain about 5% trips while control riders lose about 3% because the discount pulls drivers their way, so the arms differ by about 8%; with fixed supply, a full launch adds only about 2%."
        },
        {
          id: "user-slack",
          label: "User-level split, idle drivers",
          nodeStates: { assign: "healthy", treated: "healthy", supply: "healthy", control: "healthy", readout: "healthy" },
          summaryMetric: { label: "Measured vs launch effect", value: "+5% measured, about +5% at launch" },
          explanation: "With idle drivers available, extra treated trips do not take rides from control, so SUTVA roughly holds and the user-level comparison matches the launch effect."
        },
        {
          id: "switchback",
          label: "City-time switchback",
          nodeStates: { assign: "healthy", treated: "healthy", supply: "healthy", control: "healthy", readout: "degraded" },
          summaryMetric: { label: "Measured vs launch effect", value: "About +2% measured, wider interval" },
          explanation: "Each city-time block gets one fare, so treated and control riders never compete for the same drivers; the estimate matches the launch effect, but far fewer independent units widen the interval."
        }
      ]
    }
  },
  {
    slug: "switchback-experiment",
    term: "Switchback & Geo-Cluster Experiments",
    aka: ["switchback test", "time-split experiment", "geo experiment", "cluster-randomized experiment", "region-level randomization"],
    domain: "statistics-experimentation-causal",
    short: "Randomize whole regions or time blocks instead of users, so units that share supply or a network get the same arm.",
    definition: "Switchback experiments assign treatment to a whole market for a block of time and flip assignment between blocks on a randomized schedule; geo or cluster experiments assign whole regions or graph clusters for the entire test. Both keep interacting units in the same arm, removing the interference that biases user-level tests in marketplaces and networks. The costs are fewer independent units, hence wider intervals, and carryover between adjacent time blocks, handled with burn-in windows that drop the first minutes after each switch.",
    voiceLineage: {
      primaryVoice: "Ron Kohavi · Experimentation",
      voiceId: "kohavi-pearl",
      traditionNote: "Emerged from marketplace and delivery experimentation, which borrowed cluster-randomized and crossover trial designs to estimate launch effects when everyone in a city competes for the same supply."
    },
    typicalValues: [
      "Block length set by the system's memory, such as typical order-to-delivery time: too short leaks carryover, too long leaves few blocks",
      "A burn-in at the start of each switched block so orders placed under the previous arm are excluded",
      "Analyze at the block level (city × time block) with cluster-robust or randomization-inference standard errors",
      "Geo tests with few regions: pair or stratify regions on pre-period metrics before randomizing, and expect wide intervals"
    ],
    implementationNotes: [
      "Build an assignment table `(city, block_start, arm)` from a seeded random schedule balanced across times of day and days of the week.",
      "Tag every order or session with the block it started in, and exclude events in the burn-in window after each switch.",
      "Aggregate outcomes to city-block rows and compare arms with a regression that includes city and time-of-day fixed effects.",
      "Test for carryover by comparing blocks that follow a treated block with blocks that follow a control block."
    ],
    antiPatterns: [
      "Analyzing each order as an independent unit, so thousands of correlated orders count as separate evidence.",
      "Alternating arms on a fixed schedule, such as treatment every morning, which confounds the arm with time of day.",
      "Running a geo test on four regions and reporting a tight user-level interval.",
      "Skipping burn-in, so dispatch decisions made under one arm are credited to the next."
    ],
    triggerPhrases: [
      "we cannot randomize by user",
      "test the dispatch algorithm city by city",
      "alternate treatment by time block",
      "how to design a geo experiment",
      "marketplace experiment without spillover",
      "randomize by region instead of user"
    ],
    companionTerms: ["network-effects-sutva", "statistical-power-mde", "ratio-metrics-delta-method"],
    relatedTerms: ["difference-in-differences", "synthetic-control", "cuped-variance-reduction", "aa-test-calibration"],
    promptRule: "When arms share supply or a network, randomize whole time blocks or regions, use burn-in windows, and analyze at the block or cluster level.",
    promptAvoid: "order-level analysis of cluster-randomized tests and fixed, non-random switching schedules.",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "Each cell is a city during a 2-hour block. Switchback flips arms at random across 24 city-blocks a day; geo-cluster fixes whole cities (4 units); a user-level split mixes arms in every cell, so they share drivers.",
      rowLabels: ["Austin", "Denver", "Phoenix", "Seattle"],
      colLabels: ["06:00", "08:00", "10:00", "12:00", "14:00", "16:00"],
      colorScale: "diverging",
      modes: [
        {
          id: "switchback",
          label: "Switchback: city × 2-hour block",
          cells: [
            [
              { value: 1, display: "T", detail: "Austin 06:00–08:00 on the new dispatch; first block of the day, no burn-in needed" },
              { value: -1, display: "C", detail: "Austin switches to control; the first 15 minutes are dropped as burn-in" },
              { value: -1, display: "C", detail: "Austin stays on control; no switch, no burn-in" },
              { value: 1, display: "T", detail: "Austin switches to treatment; the first 15 minutes are dropped as burn-in" },
              { value: -1, display: "C", detail: "Austin switches to control; burn-in excluded" },
              { value: 1, display: "T", detail: "Austin switches to treatment; burn-in excluded" }
            ],
            [
              { value: -1, display: "C", detail: "Denver starts the day on control" },
              { value: 1, display: "T", detail: "Denver switches to treatment; burn-in excluded" },
              { value: 1, display: "T", detail: "Denver stays on treatment; no burn-in" },
              { value: -1, display: "C", detail: "Denver switches to control; burn-in excluded" },
              { value: 1, display: "T", detail: "Denver switches to treatment; burn-in excluded" },
              { value: -1, display: "C", detail: "Denver switches to control; burn-in excluded" }
            ],
            [
              { value: 1, display: "T", detail: "Phoenix starts the day on treatment" },
              { value: 1, display: "T", detail: "Phoenix stays on treatment; no burn-in" },
              { value: -1, display: "C", detail: "Phoenix switches to control; burn-in excluded" },
              { value: -1, display: "C", detail: "Phoenix stays on control; no burn-in" },
              { value: 1, display: "T", detail: "Phoenix switches to treatment; burn-in excluded" },
              { value: -1, display: "C", detail: "Phoenix switches to control; burn-in excluded" }
            ],
            [
              { value: -1, display: "C", detail: "Seattle starts the day on control" },
              { value: -1, display: "C", detail: "Seattle stays on control; no burn-in" },
              { value: 1, display: "T", detail: "Seattle switches to treatment; burn-in excluded" },
              { value: 1, display: "T", detail: "Seattle stays on treatment; no burn-in" },
              { value: -1, display: "C", detail: "Seattle switches to control; burn-in excluded" },
              { value: 1, display: "T", detail: "Seattle switches to treatment; burn-in excluded" }
            ]
          ],
          summaryReadout: { label: "Independent units", value: "24 city-blocks a day, 12 treated" }
        },
        {
          id: "geo",
          label: "Geo-cluster: whole city for the test",
          cells: [
            [
              { value: 1, display: "T", detail: "Austin is treated for the entire test" },
              { value: 1, display: "T", detail: "Austin is treated for the entire test" },
              { value: 1, display: "T", detail: "Austin is treated for the entire test" },
              { value: 1, display: "T", detail: "Austin is treated for the entire test" },
              { value: 1, display: "T", detail: "Austin is treated for the entire test" },
              { value: 1, display: "T", detail: "Austin is treated for the entire test" }
            ],
            [
              { value: -1, display: "C", detail: "Denver is control for the entire test" },
              { value: -1, display: "C", detail: "Denver is control for the entire test" },
              { value: -1, display: "C", detail: "Denver is control for the entire test" },
              { value: -1, display: "C", detail: "Denver is control for the entire test" },
              { value: -1, display: "C", detail: "Denver is control for the entire test" },
              { value: -1, display: "C", detail: "Denver is control for the entire test" }
            ],
            [
              { value: 1, display: "T", detail: "Phoenix is treated for the entire test" },
              { value: 1, display: "T", detail: "Phoenix is treated for the entire test" },
              { value: 1, display: "T", detail: "Phoenix is treated for the entire test" },
              { value: 1, display: "T", detail: "Phoenix is treated for the entire test" },
              { value: 1, display: "T", detail: "Phoenix is treated for the entire test" },
              { value: 1, display: "T", detail: "Phoenix is treated for the entire test" }
            ],
            [
              { value: -1, display: "C", detail: "Seattle is control for the entire test" },
              { value: -1, display: "C", detail: "Seattle is control for the entire test" },
              { value: -1, display: "C", detail: "Seattle is control for the entire test" },
              { value: -1, display: "C", detail: "Seattle is control for the entire test" },
              { value: -1, display: "C", detail: "Seattle is control for the entire test" },
              { value: -1, display: "C", detail: "Seattle is control for the entire test" }
            ]
          ],
          summaryReadout: { label: "Independent units", value: "4 cities, 2 treated: no spillover, very wide interval" }
        },
        {
          id: "user-level",
          label: "User-level split (interference)",
          cells: [
            [
              { value: 0, display: "T+C", detail: "Treated and control riders in Austin compete for the same drivers in this block" },
              { value: 0, display: "T+C", detail: "Treated and control riders in Austin compete for the same drivers in this block" },
              { value: 0, display: "T+C", detail: "Treated and control riders in Austin compete for the same drivers in this block" },
              { value: 0, display: "T+C", detail: "Treated and control riders in Austin compete for the same drivers in this block" },
              { value: 0, display: "T+C", detail: "Treated and control riders in Austin compete for the same drivers in this block" },
              { value: 0, display: "T+C", detail: "Treated and control riders in Austin compete for the same drivers in this block" }
            ],
            [
              { value: 0, display: "T+C", detail: "Treated and control riders in Denver compete for the same drivers in this block" },
              { value: 0, display: "T+C", detail: "Treated and control riders in Denver compete for the same drivers in this block" },
              { value: 0, display: "T+C", detail: "Treated and control riders in Denver compete for the same drivers in this block" },
              { value: 0, display: "T+C", detail: "Treated and control riders in Denver compete for the same drivers in this block" },
              { value: 0, display: "T+C", detail: "Treated and control riders in Denver compete for the same drivers in this block" },
              { value: 0, display: "T+C", detail: "Treated and control riders in Denver compete for the same drivers in this block" }
            ],
            [
              { value: 0, display: "T+C", detail: "Treated and control riders in Phoenix compete for the same drivers in this block" },
              { value: 0, display: "T+C", detail: "Treated and control riders in Phoenix compete for the same drivers in this block" },
              { value: 0, display: "T+C", detail: "Treated and control riders in Phoenix compete for the same drivers in this block" },
              { value: 0, display: "T+C", detail: "Treated and control riders in Phoenix compete for the same drivers in this block" },
              { value: 0, display: "T+C", detail: "Treated and control riders in Phoenix compete for the same drivers in this block" },
              { value: 0, display: "T+C", detail: "Treated and control riders in Phoenix compete for the same drivers in this block" }
            ],
            [
              { value: 0, display: "T+C", detail: "Treated and control riders in Seattle compete for the same drivers in this block" },
              { value: 0, display: "T+C", detail: "Treated and control riders in Seattle compete for the same drivers in this block" },
              { value: 0, display: "T+C", detail: "Treated and control riders in Seattle compete for the same drivers in this block" },
              { value: 0, display: "T+C", detail: "Treated and control riders in Seattle compete for the same drivers in this block" },
              { value: 0, display: "T+C", detail: "Treated and control riders in Seattle compete for the same drivers in this block" },
              { value: 0, display: "T+C", detail: "Treated and control riders in Seattle compete for the same drivers in this block" }
            ]
          ],
          summaryReadout: { label: "Independent units", value: "Many riders, but arms share drivers: biased" }
        }
      ]
    }
  },
  {
    slug: "aa-test-calibration",
    term: "A/A Testing & Randomization Audit",
    aka: ["A/A test", "null experiment", "p-value uniformity check", "randomization audit", "experiment platform calibration"],
    domain: "statistics-experimentation-causal",
    short: "Test identical arms: p-values should be uniform with about 5% below 0.05, or the randomizer, logs or variance are broken.",
    definition: "An A/A test splits users into two arms that receive the same experience, so any significant difference is a false positive by construction. Run many of them, or replay many random splits of historical data, and each metric's p-values should be uniformly distributed between 0 and 1, with about 5% below 0.05. A pile-up near zero means variance is underestimated or the arms differ systematically (bad hashing, bot filtering in one arm, a unit-of-analysis error), while a pile-up near one means variance is overestimated and real effects will be missed.",
    voiceLineage: {
      primaryVoice: "Ron Kohavi · Experimentation",
      voiceId: "kohavi-pearl",
      traditionNote: "Comes from the experimentation-platform habit of testing the testing system itself, using the distribution of p-values under a known null as the calibration check for randomization, logging and variance formulas."
    },
    typicalValues: [
      "A correct setup flags about 5% of A/A tests at α = 0.05, and the p-value histogram is flat across ten bins",
      "Test uniformity with Kolmogorov-Smirnov; for 1,000 p-values the 5% critical distance is about 1.36 / √1000 ≈ 0.043",
      "Replay offline A/A splits for every new metric, and run a live A/A whenever the assignment or logging path changes",
      "An A/A that shows SRM points at assignment or logging, not at the metric"
    ],
    implementationNotes: [
      "Replay many random user splits (for example 1,000 seeds of `hash(user_id || seed) % 2`) over a recent window and compute each metric's p-value with the production analysis code.",
      "Plot the p-value histogram per metric and run `scipy.stats.kstest(pvals, 'uniform')`; flag metrics whose distribution is not flat.",
      "For flagged metrics, compare the variance formula with the randomization unit; ratio metrics randomized by user need the delta method or user-level aggregation.",
      "Run a live A/A through the real assignment and logging path before trusting a new platform, SDK or app release."
    ],
    antiPatterns: [
      "Running one A/A test, seeing p > 0.05 and declaring the platform validated.",
      "Ignoring an A/A that comes back significant because the arms are identical anyway.",
      "Validating metrics with a simulation that bypasses the production assignment and logging code.",
      "Treating the expected 5% of significant A/A results as a bug."
    ],
    triggerPhrases: [
      "how do we know our experiment platform works",
      "we ran an aa test and it was significant",
      "too many experiments come out significant",
      "validate a new metric before using it in tests",
      "sanity check the randomization",
      "is our variance calculation right"
    ],
    companionTerms: ["sample-ratio-mismatch-srm", "ratio-metrics-delta-method", "twymans-law"],
    relatedTerms: ["peeking-problem-p-hacking", "multiple-testing-fdr-bonferroni", "data-observability-five-pillars", "golden-dataset-certification"],
    promptRule: "Validate every experiment metric with many A/A splits through the production pipeline and require a uniform p-value distribution.",
    promptAvoid: "single A/A runs as validation and simulations that bypass production code.",
    demoConfig: {
      archetype: "distribution-drift-lab",
      caption: "A healthy platform's A/A p-values are flat (KS 0). Understate variance (slider at −1) and small p-values pile up, KS 0.122; overstate it and they pile near 1. KS above 0.043 fails uniformity for 1,000 runs.",
      metricLabel: "p-values from 1,000 A/A splits",
      baselineBins: [100, 100, 100, 100, 100, 100, 100, 100, 100, 100],
      binLabels: ["0–0.1", "0.1–0.2", "0.2–0.3", "0.3–0.4", "0.4–0.5", "0.5–0.6", "0.6–0.7", "0.7–0.8", "0.8–0.9", "0.9–1.0"],
      sliders: [
        { id: "skew", label: "Variance mis-estimated (− understated, + overstated)", min: -2, max: 2, step: 0.25, defaultValue: 0 },
        { id: "meanShift", label: "Systematic difference between arms", min: -1.5, max: 0, step: 0.25, defaultValue: 0 }
      ],
      toggles: [{ id: "showReference", label: "Show uniform reference", defaultChecked: true }],
      statLabel: "KS",
      alertThreshold: 0.043
    }
  },
  {
    slug: "ratio-metrics-delta-method",
    term: "Ratio Metrics & Delta Method Variance",
    aka: ["delta method", "ratio metric variance", "unit-of-analysis mismatch", "clustered standard errors for ratios"],
    domain: "statistics-experimentation-causal",
    short: "Ratio metrics like CTR per page view need delta-method variance when users are randomized, or false positives soar.",
    definition: "Metrics such as click-through rate per page view or revenue per session are ratios of two per-user sums, while the experiment randomizes users, so the page views or sessions inside one user are correlated rather than independent. Treating each page view as an independent observation understates the standard error by the square root of the design effect, 1 + (m − 1) × ICC for m items per user with intra-user correlation ICC. The delta method linearizes the ratio of means and computes its variance from per-user sums and their covariance, restoring correct error rates without a bootstrap.",
    voiceLineage: {
      primaryVoice: "Ron Kohavi · Experimentation",
      voiceId: "kohavi-pearl",
      traditionNote: "Applies the classical delta method, a first-order Taylor approximation for the variance of a function of means, to the mismatch between the unit of randomization and the unit of analysis that runs through online metrics."
    },
    typicalValues: [
      "Design effect = 1 + (m − 1) × ICC: 8 page views per user at ICC 0.2 gives 2.4×, so naive standard errors are 1.55× too small",
      "Var(x̄/ȳ) ≈ Var(x̄)/μ_y² − 2μ_x Cov(x̄, ȳ)/μ_y³ + μ_x² Var(ȳ)/μ_y⁴, computed from per-user sums",
      "The quickest symptom is an A/A false-positive rate well above 5% on a ratio metric"
    ],
    implementationNotes: [
      "Aggregate to one row per user first: `SELECT user_id, arm, SUM(clicks) AS x, SUM(pageviews) AS y FROM events GROUP BY 1, 2`.",
      "Per arm, compute the user-level means and variances of x and y and their covariance, then the delta-method variance of `mean(x) / mean(y)`.",
      "Use that variance in the z-test for the difference between arms; for relative lift, apply the delta method again to the ratio of the two arm estimates.",
      "Confirm with an A/A replay that the ratio metric comes out significant about 5% of the time."
    ],
    antiPatterns: [
      "Running a t-test on page-view-level rows when users were randomized.",
      "Switching to an average of per-user CTRs to dodge the math, which silently changes the metric to weight light users equally.",
      "Bootstrapping by resampling page views instead of users.",
      "Lowering α to suppress the inflated false positives instead of fixing the variance."
    ],
    triggerPhrases: [
      "ctr test significant but the aa test was too",
      "variance for click through rate in an experiment",
      "is revenue per session significant",
      "page views are not independent",
      "standard error for a ratio metric",
      "unit of analysis differs from randomization unit"
    ],
    companionTerms: ["aa-test-calibration", "cuped-variance-reduction", "network-effects-sutva"],
    relatedTerms: ["switchback-experiment", "statistical-power-mde", "table-grain", "fanout-join"],
    promptRule: "Compute ratio-metric variance with the delta method (or a user-level bootstrap) from per-user sums whenever the randomization unit differs from the analysis unit.",
    promptAvoid: "t-tests on page-view or session rows when users were randomized.",
    demoConfig: {
      archetype: "ab-stat-calculator",
      caption: "CTR randomized by user but analyzed per page view: 8 views per user at ICC 0.2 gives a 2.40× design effect, so A/A tests come up significant 20.6% of the time. Turn on the delta method to restore 5.0%.",
      calculatorId: "delta-method-ratio",
      sliders: [
        { id: "itemsPerUser", label: "Page views per user", min: 1, max: 30, step: 1, defaultValue: 8 },
        { id: "icc", label: "Intra-user correlation (ICC)", min: 0, max: 0.6, step: 0.05, defaultValue: 0.2 }
      ],
      toggles: [{ id: "deltaMethod", label: "Use delta-method (user-level) variance", defaultChecked: false }],
      verdictLabels: { pass: "Error rate matches α", fail: "Variance understated: false wins" }
    }
  },
  {
    slug: "bayesian-vs-frequentist-ab",
    term: "Bayesian vs. Frequentist A/B Testing",
    aka: ["Bayesian A/B test", "probability to beat control", "credible interval", "Beta-Binomial test", "chance to win"],
    domain: "statistics-experimentation-causal",
    short: "Frequentist tests control long-run error rates; Bayesian tests report P(B > A) under a prior. Both can mislead.",
    definition: "A frequentist test asks how surprising the data would be if there were no effect and controls the false-positive rate across many experiments, while a Bayesian test combines a prior with the data into a posterior, reported as the probability that B beats A or a credible interval for the lift. With a flat prior and a reasonable sample the two largely agree, since P(B > A) is then close to one minus the one-sided p-value. The real differences are the prior, which can shrink noisy lifts toward realistic sizes, and the stopping rule, because a rule that ships whenever P(B > A) passes 95% still ships more false winners the more often it is checked.",
    voiceLineage: {
      primaryVoice: "Ron Kohavi · Experimentation",
      voiceId: "kohavi-pearl",
      traditionNote: "Sets the Neyman-Pearson tradition of long-run error control against the Bayesian tradition of updating beliefs, a debate experimentation platforms settle in practice with priors from past tests and explicit decision rules."
    },
    typicalValues: [
      "Conversions: a Beta(a, b) prior plus binomial data gives a Beta(a + conversions, b + non-conversions) posterior",
      "Flat prior: P(B > A) ≈ 1 − one-sided p; 285/5,000 vs 250/5,000 gives 94.0% against a one-sided p of about 0.06",
      "Informative priors from past experiments on the same metric shrink lifts toward typical effect sizes",
      "Common ship rules: P(B > A) ≥ 95%, or expected loss below a small pre-set tolerance"
    ],
    implementationNotes: [
      "Estimate the prior from the distribution of past experiment effects on the same metric rather than defaulting to flat or to a guess.",
      "Compute each arm's posterior (Beta updates for conversions) and sample from both to get P(B > A), a credible interval for the lift and the expected loss.",
      "Fix the decision rule and the analysis time before launch, exactly as for a frequentist test.",
      "Report the prior next to the result so reviewers can see how far it moved the estimate."
    ],
    antiPatterns: [
      "Switching to a Bayesian tool to peek freely, assuming the posterior makes optional stopping harmless.",
      "Reading P(B > A) = 94% as a 94% chance that the lift is as large as observed.",
      "Choosing a strong prior after seeing the data to push P(B > A) over the bar.",
      "Telling stakeholders that p = 0.03 means a 97% chance B is better."
    ],
    triggerPhrases: [
      "should we use bayesian or frequentist ab testing",
      "what is the probability b beats a",
      "chance to beat control",
      "can we stop a bayesian test anytime",
      "what prior should we use",
      "explain p value vs posterior probability"
    ],
    companionTerms: ["peeking-problem-p-hacking", "twymans-law", "statistical-power-mde"],
    relatedTerms: ["sequential-testing-always-valid", "multi-armed-bandit", "multiple-testing-fdr-bonferroni", "overall-evaluation-criterion"],
    promptRule: "State the prior and the pre-set decision rule for any Bayesian A/B result, and do not treat P(B > A) as protection against optional stopping.",
    promptAvoid: "flat-prior posteriors sold as peeking-proof and p-values read as the probability B is better.",
    demoConfig: {
      archetype: "ab-stat-calculator",
      caption: "Flat prior, 285 vs 250 conversions of 5,000 each: P(B > A) = 94.0%, just under a 95% bar, mirroring a one-sided p of about 0.06. A 10,000-visitor prior at 5% shrinks it to 82.0%; 290 conversions reach 96.1%.",
      calculatorId: "bayesian-beta-update",
      sliders: [
        { id: "conversionsB", label: "Variant B conversions (of 5,000)", min: 230, max: 330, step: 5, defaultValue: 285 },
        { id: "priorStrength", label: "Prior strength (pseudo-visitors at 5%)", min: 0, max: 20000, step: 1000, defaultValue: 0 },
        { id: "decisionThreshold", label: "Ship when P(B > A) at least", min: 80, max: 99, step: 1, defaultValue: 95, unit: "%" }
      ],
      verdictLabels: { pass: "Ship: P(B > A) clears the bar", fail: "Not yet: below the decision bar" }
    }
  },
  {
    slug: "multi-armed-bandit",
    term: "Multi-Armed Bandit (Exploration vs. Exploitation)",
    aka: ["MAB", "explore-exploit tradeoff", "Thompson sampling", "epsilon-greedy", "UCB bandit"],
    domain: "statistics-experimentation-causal",
    short: "Adaptive allocation that shifts traffic to the leading arm mid-test, trading clean inference for fewer lost conversions.",
    definition: "A multi-armed bandit allocates traffic adaptively, sending more users to arms that look better so far while still exploring the others. It minimizes regret, the conversions lost by serving worse arms, rather than producing an unbiased effect estimate with a known error rate. Bandits suit short-lived choices such as promo creatives or headline rotation, while launch decisions that need an effect size, guardrails and long-term metrics belong in a fixed-allocation A/B test.",
    voiceLineage: {
      primaryVoice: "Ron Kohavi · Experimentation",
      voiceId: "kohavi-pearl",
      traditionNote: "Grows out of sequential decision theory, where regret provably must grow at least logarithmically with traffic, and experimentation practice treats bandits as an optimization tool that sits beside controlled experiments rather than replacing them."
    },
    typicalValues: [
      "Thompson sampling on binary rewards: draw from Beta(1 + conversions, 1 + non-conversions) per arm and serve the highest draw",
      "Update allocations in batches (for example once a day) so weekday cycles and delayed conversions do not whipsaw the arms",
      "Use a fixed-horizon A/B when the decision needs an effect size and interval; use a bandit when the arms expire within days or weeks"
    ],
    implementationNotes: [
      "Log `arm`, `assignment_probability`, `reward` and `served_at` for every impression so effects can be re-estimated later with inverse-propensity weighting.",
      "Define the reward on a short, attributable window (click or same-session conversion); long-delayed rewards make the bandit chase stale information.",
      "Keep a small fixed exploration floor and cap each arm's share until it has a minimum sample, so a non-stationary arm can recover.",
      "Monitor guardrail metrics (refunds, unsubscribes, latency) outside the reward and pause any arm that breaches them.",
      "Evaluate the policy against a held-out uniform-random slice, not against the bandit's own allocation history."
    ],
    antiPatterns: [
      "Reporting naive per-arm conversion rates from bandit logs as unbiased effect estimates.",
      "Using a bandit for a launch decision that needs a confidence interval and long-term metrics.",
      "Running ε-greedy forever with a fixed ε, paying linear regret long after the winner is clear.",
      "Optimizing a reward that ignores guardrails, so the bandit converges on the arm that drives refunds.",
      "Assuming stationary arms when conversion swings by weekday or season."
    ],
    triggerPhrases: [
      "auto-shift traffic to the winning variant",
      "stop losing conversions during the test",
      "should we use a bandit instead of an a/b test",
      "thompson sampling for headlines",
      "dynamic traffic allocation",
      "optimize creatives automatically"
    ],
    companionTerms: ["statistical-power-mde", "sequential-testing-always-valid", "overall-evaluation-criterion"],
    relatedTerms: ["peeking-problem-p-hacking", "bayesian-vs-frequentist-ab", "guardrail-metrics-experiment", "novelty-primacy-effects"],
    promptRule: "Use a bandit only for short-lived optimization, log assignment probabilities, and keep launch decisions in a fixed-allocation A/B test.",
    promptAvoid: "naive effect estimates read from adaptively allocated bandit logs.",
    demoConfig: {
      archetype: "curve-slider-sim",
      caption: "At a 15% lift a 60k A/B then ship loses 225 conversions, the Thompson/UCB rate about 169, and ε-greedy 75 by 200k but rising linearly. The small-gap preset flips it: the A/B loses 100, the bandit 246.",
      xLabel: "Visitors (thousands)",
      yLabel: "Cumulative conversions lost",
      xRange: [1, 200],
      yRange: [0, 500],
      formulaId: "bandit-regret",
      sliders: [
        { id: "lift", label: "True lift of the better arm", min: 8, max: 20, step: 1, defaultValue: 15, unit: "%" },
        { id: "testN", label: "A/B test length", min: 10, max: 100, step: 10, defaultValue: 60, unit: "k" },
        { id: "epsilon", label: "ε-greedy exploration share", min: 0, max: 30, step: 1, defaultValue: 10, unit: "%" }
      ],
      presets: [
        { label: "Large lift, long A/B", values: { lift: 20, testN: 80 } },
        { label: "Small gap, short A/B", values: { lift: 10, testN: 40 } }
      ],
      readouts: [
        { id: "abRegret", label: "Fixed A/B, then ship" },
        { id: "epsRegret", label: "ε-greedy" },
        { id: "tsRegret", label: "Thompson / UCB rate" },
        { id: "absoluteGap", label: "Arm gap", unit: "pp" }
      ]
    }
  },
  {
    slug: "causal-dag-structural",
    term: "Causal DAG & Structural Causal Model",
    aka: ["causal graph", "causal diagram", "SCM", "d-separation", "graphical causal model"],
    domain: "statistics-experimentation-causal",
    short: "A graph of assumed cause-and-effect arrows that tells you which variables to adjust for and which to leave alone.",
    definition: "A causal DAG draws each variable as a node and each assumed direct cause as an arrow, and the structural causal model behind it writes every variable as a function of its parents plus independent noise. From the graph alone, d-separation tells you which paths carry association, so you can read off which adjustment sets identify an effect and which ones break it. The graph encodes assumptions that data cannot fully verify, which is exactly why it should be written down and reviewed before any model is fit.",
    voiceLineage: {
      primaryVoice: "Judea Pearl · Causal Inference",
      voiceId: "kohavi-pearl",
      traditionNote: "Comes from the graphical approach to causality, where conditional independence read off paths replaces intuition about what to control for and makes identification assumptions explicit and partly testable."
    },
    typicalValues: [
      "Classify every candidate covariate as confounder, mediator, collider or descendant of treatment before it enters a model",
      "Adjust only for pre-treatment variables; anything measured after assignment is suspect by default",
      "Test the graph's implied conditional independencies against the data (dagitty `impliedConditionalIndependencies`) as a partial falsification check",
      "Python: `dowhy.CausalModel(data=df, treatment=..., outcome=..., graph=gml)` then `identify_effect()` returns a valid estimand"
    ],
    implementationNotes: [
      "Draw the DAG with domain owners before querying: treatment, outcome, every common cause, and what happens between treatment and outcome.",
      "Write the graph as code (dagitty string or DoWhy GML) and commit it next to the analysis so the assumptions are reviewable.",
      "Derive the minimal adjustment set from the graph; never pick covariates by significance or by whatever columns the table has.",
      "Mark unmeasured variables explicitly; if one leaves a backdoor path open, switch designs (experiment, IV, DiD, RDD) instead of adjusting harder.",
      "Run a sensitivity analysis such as an E-value to show how strong an omitted confounder would have to be to erase the estimate."
    ],
    antiPatterns: [
      "Throwing every available column into a regression as a control (kitchen-sink adjustment).",
      "Controlling for post-treatment variables such as engagement after exposure.",
      "Treating a graph learned from correlations alone as the causal truth, with no domain review.",
      "Leaving unmeasured confounders off the diagram so the analysis looks identified."
    ],
    triggerPhrases: [
      "what should i control for",
      "which variables go in the regression",
      "draw the causal diagram",
      "is this correlation causal",
      "build a causal model of churn",
      "what are the confounders here"
    ],
    companionTerms: ["confounding-backdoor-criterion", "collider-bias", "mediator-vs-confounder"],
    relatedTerms: ["do-calculus-intervention", "counterfactual-potential-outcomes", "simpsons-paradox", "instrumental-variables"],
    promptRule: "Draw the causal DAG first and derive the adjustment set from it before fitting any model.",
    promptAvoid: "kitchen-sink controls chosen without a causal graph.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "One graph, four adjustment sets: none leaves the backdoor open (+5.0 pp), the confounder alone gives the true +2.0 pp, adding the mediator leaves +0.5 pp, and survey responders only (a collider) +0.7 pp.",
      nodes: [
        { id: "engagement", label: "Prior engagement", layer: "Confounder (pre-treatment)" },
        { id: "email", label: "Promo email sent", layer: "Treatment" },
        { id: "sessions", label: "Site sessions", layer: "Mediator (post-treatment)" },
        { id: "purchase", label: "30-day purchase", layer: "Outcome" },
        { id: "survey", label: "Survey response", layer: "Collider (caused by treatment and outcome)" }
      ],
      edges: [
        { from: "engagement", to: "email" },
        { from: "engagement", to: "purchase" },
        { from: "email", to: "sessions" },
        { from: "sessions", to: "purchase" },
        { from: "email", to: "purchase" },
        { from: "email", to: "survey" },
        { from: "purchase", to: "survey" }
      ],
      scenarios: [
        {
          id: "none",
          label: "Adjust for nothing",
          nodeStates: { engagement: "degraded", email: "healthy", sessions: "healthy", purchase: "failed", survey: "healthy" },
          summaryMetric: { label: "Estimated effect on purchase", value: "+5.0 pp (true +2.0)" },
          explanation: "The backdoor path email ← prior engagement → purchase is open, so engaged users' higher baseline is credited to the email."
        },
        {
          id: "confounder",
          label: "Adjust for prior engagement",
          nodeStates: { engagement: "skipped", email: "healthy", sessions: "healthy", purchase: "healthy", survey: "healthy" },
          summaryMetric: { label: "Estimated effect on purchase", value: "+2.0 pp (true total effect)" },
          explanation: "Conditioning on the confounder blocks the only backdoor path; both the direct and the via-sessions paths stay open, giving the total effect."
        },
        {
          id: "mediator",
          label: "Also adjust for site sessions",
          nodeStates: { engagement: "skipped", email: "healthy", sessions: "skipped", purchase: "degraded", survey: "healthy" },
          summaryMetric: { label: "Estimated effect on purchase", value: "+0.5 pp (direct path only)" },
          explanation: "Sessions sit on the causal path, so controlling for them removes the 1.5 pp that flows through extra visits and answers a different question."
        },
        {
          id: "collider",
          label: "Analyze survey responders only",
          nodeStates: { engagement: "skipped", email: "healthy", sessions: "healthy", purchase: "failed", survey: "skipped" },
          summaryMetric: { label: "Estimated effect on purchase", value: "+0.7 pp (collider bias)" },
          explanation: "Both the email and a purchase make a survey reply more likely, so among responders non-emailed users skew toward buyers and the effect is pulled toward zero."
        }
      ]
    }
  },
  {
    slug: "confounding-backdoor-criterion",
    term: "Confounding & the Backdoor Criterion",
    aka: ["confounder", "backdoor adjustment", "omitted variable bias", "common-cause bias", "adjustment set"],
    domain: "statistics-experimentation-causal",
    short: "A common cause of treatment and outcome fakes or hides an effect until every backdoor path into the treatment is blocked.",
    definition: "A confounder is a common cause of the treatment and the outcome, so it opens a backdoor path that carries association with no causal content. The backdoor criterion says a set of variables identifies the effect if it blocks every path that enters the treatment through an incoming arrow and contains no descendant of the treatment. Adjusting for that set by stratification, regression or weighting recovers the causal effect, but only if every confounder on those paths is actually measured.",
    voiceLineage: {
      primaryVoice: "Judea Pearl · Causal Inference",
      voiceId: "kohavi-pearl",
      traditionNote: "Formalizes the long-standing epidemiological worry about confounding as a graph test, turning the question of what to control for into a check of which paths into the treatment are blocked."
    },
    typicalValues: [
      "A valid adjustment set blocks every backdoor path and includes no descendant of the treatment",
      "After weighting or matching, an absolute standardized mean difference below 0.1 per confounder is the usual balance bar",
      "An unmeasured confounder cannot be adjusted away: report an E-value or switch to a design-based method"
    ],
    implementationNotes: [
      "List every path from treatment to outcome on the DAG and mark the ones that start with an arrow into the treatment.",
      "Pick the minimal set that blocks them (dagitty `adjustmentSets()` or DoWhy `identify_effect()`).",
      "Estimate with only that set, for example `smf.ols('converted ~ exposed + prior_sessions + tenure_band', df).fit()`.",
      "Check overlap: every confounder stratum needs both exposed and unexposed units.",
      "Report the naive and adjusted estimates side by side so readers see how far confounding moved the number."
    ],
    antiPatterns: [
      "Comparing feature adopters with non-adopters and calling the gap the feature's effect.",
      "Adding post-treatment variables to the adjustment set because they correlate with the outcome.",
      "Selecting controls by stepwise regression or p-values instead of by causal role.",
      "Declaring an estimate unconfounded after adjusting only for whichever columns happened to exist."
    ],
    triggerPhrases: [
      "users who use feature x retain better",
      "is the correlation real or something else",
      "control for other factors",
      "power users skew the comparison",
      "adjust for user differences",
      "observational comparison of adopters"
    ],
    companionTerms: ["causal-dag-structural", "simpsons-paradox", "propensity-score-matching"],
    relatedTerms: ["do-calculus-intervention", "mediator-vs-confounder", "collider-bias", "instrumental-variables"],
    promptRule: "Identify confounders from a causal graph and adjust only for a set that blocks every backdoor path without including post-treatment variables.",
    promptAvoid: "adopter-versus-non-adopter gaps reported as causal effects.",
    demoConfig: {
      archetype: "ab-stat-calculator",
      caption: "Exposed users start 5 points higher on a confounder worth 0.6 pp per point, so the naive gap reads 5.0 pp. Toggle the backdoor adjustment to recover the true 2.0 pp; set the gap to −5 and a real effect reads −1.0 pp.",
      calculatorId: "confounder-adjustment",
      sliders: [
        { id: "trueEffect", label: "True causal effect", min: -3, max: 6, step: 0.5, defaultValue: 2, unit: "pp" },
        { id: "confounding", label: "Confounder effect on outcome (pp per point)", min: 0, max: 1.5, step: 0.1, defaultValue: 0.6 },
        { id: "confounderGap", label: "Confounder gap, exposed minus unexposed", min: -10, max: 10, step: 1, defaultValue: 5, unit: "points" }
      ],
      toggles: [{ id: "adjust", label: "Adjust for the backdoor set", defaultChecked: false }],
      verdictLabels: { pass: "Estimate matches the causal effect", fail: "Confounded: estimate is biased" }
    }
  },
  {
    slug: "collider-bias",
    term: "Collider Bias (Conditioning on a Collider)",
    aka: ["Berkson's paradox", "conditioning on a common effect", "endogenous selection bias", "M-bias"],
    domain: "statistics-experimentation-causal",
    short: "Filtering on, or controlling for, a common effect of two variables manufactures a correlation between them.",
    definition: "A collider is a variable with two arrows pointing into it, and a path through a collider stays blocked until you condition on it. Filtering the data to that variable, stratifying on it or adding it as a control opens the path and manufactures an association between its causes, even when they are independent. Conditioning on a descendant of the collider opens the path partially, which is how analyses restricted to ticket filers, survey responders or approved applicants produce confident, wrong effects.",
    voiceLineage: {
      primaryVoice: "Judea Pearl · Causal Inference",
      voiceId: "kohavi-pearl",
      traditionNote: "Follows from the d-separation rules of causal graphs, which show that conditioning can create dependence as well as remove it and so unify Berkson's hospital paradox with many selection biases as one structure."
    },
    typicalValues: [
      "Any filter on a variable the treatment can affect (`WHERE filed_ticket`, `WHERE responded_to_survey`) is a candidate collider",
      "A sign flip between the full-population estimate and the filtered one is a classic collider signature",
      "M-bias: a pre-treatment variable can still be a collider of two unobserved causes, so pre-treatment is necessary, not sufficient"
    ],
    implementationNotes: [
      "Before adding any `WHERE` clause or control, ask whether the variable is caused by the treatment, the outcome, or the outcome's causes.",
      "Estimate on the full assigned or eligible population, not on those who reached a downstream event.",
      "Define experiment triggers on events that happen before or independently of the variant, never on post-exposure behavior.",
      "When outcomes exist only for a selected subset (ratings, survey answers), model the selection explicitly or report bounds."
    ],
    antiPatterns: [
      "Analyzing only users who contacted support and concluding the new flow reduces churn.",
      "Controlling for an engagement score that both the treatment and user intent drive.",
      "Studying only funded startups or hired candidates and inferring trade-offs between their traits.",
      "Restricting an experiment readout to users who reached a checkout step the variant itself changed."
    ],
    triggerPhrases: [
      "among users who contacted support",
      "only looking at survey responders",
      "negative correlation that makes no sense",
      "filtered to people who converted",
      "effect flips when we filter",
      "berkson paradox in our data"
    ],
    companionTerms: ["causal-dag-structural", "selection-bias-truncation", "survivorship-bias"],
    relatedTerms: ["mediator-vs-confounder", "confounding-backdoor-criterion", "simpsons-paradox", "do-calculus-intervention"],
    promptRule: "Never filter or control on a variable caused by the treatment or the outcome; estimate on the full assigned population.",
    promptAvoid: "readouts restricted to users who reached a post-treatment event.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "New checkout has no effect on churn. Analyze everyone and the estimate is 0.0 pp; filter to ticket filers and it looks like a 3.0 pp churn cut, because the filter links new checkout to unrelated payment issues.",
      nodes: [
        { id: "checkout", label: "New checkout", layer: "Treatment (randomized)" },
        { id: "payment", label: "Payment issues", layer: "Unobserved cause" },
        { id: "ticket", label: "Support ticket", layer: "Collider" },
        { id: "churn", label: "Churn in 60 days", layer: "Outcome" },
        { id: "escalated", label: "Ticket escalated", layer: "Descendant of collider" }
      ],
      edges: [
        { from: "checkout", to: "ticket" },
        { from: "payment", to: "ticket" },
        { from: "payment", to: "churn" },
        { from: "ticket", to: "escalated" }
      ],
      scenarios: [
        {
          id: "all",
          label: "All assigned users",
          nodeStates: { checkout: "healthy", payment: "healthy", ticket: "healthy", churn: "healthy", escalated: "healthy" },
          summaryMetric: { label: "Churn difference, new vs old checkout", value: "0.0 pp (true effect 0)" },
          explanation: "The only path, new checkout → ticket ← payment issues → churn, is blocked at the collider, so randomization gives the right null."
        },
        {
          id: "tickets",
          label: "Only users who filed a ticket",
          nodeStates: { checkout: "healthy", payment: "degraded", ticket: "skipped", churn: "failed", escalated: "healthy" },
          summaryMetric: { label: "Churn difference, new vs old checkout", value: "−3.0 pp (spurious)" },
          explanation: "Among ticket filers, new-checkout users often filed about the new flow, so fewer of them have payment issues and they churn less."
        },
        {
          id: "escalated",
          label: "Only escalated tickets",
          nodeStates: { checkout: "healthy", payment: "degraded", ticket: "degraded", churn: "failed", escalated: "skipped" },
          summaryMetric: { label: "Churn difference, new vs old checkout", value: "−2.1 pp (spurious)" },
          explanation: "Filtering on a descendant of the collider partly opens the same path, so a smaller but still fake effect appears."
        }
      ]
    }
  },
  {
    slug: "mediator-vs-confounder",
    term: "Mediator vs. Confounder Variable",
    aka: ["overcontrol bias", "bad controls", "total vs direct effect", "mediation analysis", "post-treatment bias"],
    domain: "statistics-experimentation-causal",
    short: "Adjust for a confounder; never for a mediator, which sits on the causal path and erases part of the effect.",
    definition: "A confounder causes both treatment and outcome, so leaving it out biases the estimate; a mediator is caused by the treatment and carries part of its effect to the outcome, so adjusting for it removes that part. Controlling for a mediator therefore answers a different question, the direct effect, and if the mediator shares an unmeasured cause with the outcome it also opens a collider path and biases even that. The same column can play either role depending on timing, so the deciding question is whether it was determined before or after treatment.",
    voiceLineage: {
      primaryVoice: "Judea Pearl · Causal Inference",
      voiceId: "kohavi-pearl",
      traditionNote: "Draws on the graphical treatment of mediation, which separates total, controlled direct and natural indirect effects and shows that conditioning on an intermediate variable targets a different estimand rather than a more careful version of the same one."
    },
    typicalValues: [
      "Total effect: adjust for pre-treatment confounders only",
      "Direct effect: adjust for the mediator plus every mediator–outcome confounder, a much stronger assumption",
      "Indirect share = (total − direct) / total, reported only with the assumptions that justify it"
    ],
    implementationNotes: [
      "Timestamp every covariate and drop anything measured after treatment assignment from a total-effect model.",
      "Decide the estimand first: launch decisions need the total effect; mechanism questions need mediation analysis.",
      "For mediation, use a dedicated estimator (the R `mediation` package or DoWhy natural direct and indirect effect estimands) and list mediator–outcome confounders explicitly.",
      "Show how the estimate moves when the mediator is added; a large drop means the mediator carries the effect, not that the effect was spurious."
    ],
    antiPatterns: [
      "Controlling for basket size when measuring a free-shipping offer's effect on repeat purchase.",
      "Reading the coefficient after adding the mediator as the effect and calling the difference confounding.",
      "Using engagement measured after exposure as a control in an experiment readout.",
      "Treating every variable correlated with both treatment and outcome as a confounder."
    ],
    triggerPhrases: [
      "should i control for engagement",
      "effect disappears when i add controls",
      "direct vs indirect effect",
      "how much of the lift goes through",
      "is basket size a confounder",
      "too many controls in the regression"
    ],
    companionTerms: ["confounding-backdoor-criterion", "causal-dag-structural", "collider-bias"],
    relatedTerms: ["counterfactual-potential-outcomes", "do-calculus-intervention", "cuped-variance-reduction", "overall-evaluation-criterion"],
    promptRule: "Adjust only for pre-treatment confounders when estimating a total effect and never add post-treatment mediators as controls.",
    promptAvoid: "post-treatment controls that absorb part of the effect.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "Free shipping lifts repeat purchase by 3.0 pp: 1.0 direct, 2.0 via bigger baskets. Adjust for tenure only to get it right; also adjust for basket size and the estimate drops to +0.6 pp, overcontrolled and collider-biased.",
      nodes: [
        { id: "tenure", label: "Customer tenure", layer: "Confounder (pre-treatment)" },
        { id: "intent", label: "Shopping intent", layer: "Unobserved cause of mediator and outcome" },
        { id: "offer", label: "Free-ship offer", layer: "Treatment" },
        { id: "basket", label: "Basket size", layer: "Mediator (post-treatment)" },
        { id: "repeat", label: "Repeat purchase", layer: "Outcome" }
      ],
      edges: [
        { from: "tenure", to: "offer" },
        { from: "tenure", to: "repeat" },
        { from: "offer", to: "basket" },
        { from: "offer", to: "repeat" },
        { from: "basket", to: "repeat" },
        { from: "intent", to: "basket" },
        { from: "intent", to: "repeat" }
      ],
      scenarios: [
        {
          id: "none",
          label: "Adjust for nothing",
          nodeStates: { tenure: "degraded", intent: "healthy", offer: "healthy", basket: "healthy", repeat: "failed" },
          summaryMetric: { label: "Estimated effect of the offer", value: "+4.5 pp (true total +3.0)" },
          explanation: "Long-tenure customers get the offer more often and repurchase more anyway, so the open backdoor through tenure inflates the estimate."
        },
        {
          id: "tenure",
          label: "Adjust for tenure only",
          nodeStates: { tenure: "skipped", intent: "healthy", offer: "healthy", basket: "healthy", repeat: "healthy" },
          summaryMetric: { label: "Estimated effect of the offer", value: "+3.0 pp (total effect)" },
          explanation: "Tenure is the only backdoor; intent affects basket and outcome but not who gets the offer, so it does not confound the total effect."
        },
        {
          id: "basket",
          label: "Adjust for tenure and basket size",
          nodeStates: { tenure: "skipped", intent: "degraded", offer: "healthy", basket: "skipped", repeat: "failed" },
          summaryMetric: { label: "Estimated effect of the offer", value: "+0.6 pp (neither total nor direct)" },
          explanation: "Holding basket size fixed cuts the 2.0 pp indirect path and, because basket is a collider of offer and intent, opens offer → basket ← intent → repeat."
        }
      ]
    }
  },
  {
    slug: "do-calculus-intervention",
    term: "Do-Calculus (Observation vs. Intervention)",
    aka: ["do-operator", "seeing vs doing", "interventional distribution", "adjustment formula", "P(y | do(x))"],
    domain: "statistics-experimentation-causal",
    short: "P(Y | X) describes who happens to have X; P(Y | do(X)) describes what happens if you set X for everyone.",
    definition: "The do-operator separates observing a variable from intervening on it: P(Y | X = x) is the outcome among units that happened to have x, while P(Y | do(X = x)) is the outcome if x were imposed on everyone. Do-calculus is a set of three graph-based rules that rewrite interventional expressions into observational ones whenever the DAG allows, with the backdoor and frontdoor adjustment formulas as its best-known results. If no sequence of rules removes the do-operator, the effect is not identified from that data and no estimator can rescue it.",
    voiceLineage: {
      primaryVoice: "Judea Pearl · Causal Inference",
      voiceId: "kohavi-pearl",
      traditionNote: "Comes from the interventional rung of the causal hierarchy, where an intervention is modeled as deleting the arrows into the treated variable and three rules decide when that surgery can be computed from observational data."
    },
    typicalValues: [
      "Backdoor adjustment: P(y | do(x)) = Σz P(y | x, z) · P(z), with z satisfying the backdoor criterion",
      "Frontdoor adjustment works despite an unmeasured confounder when an observed mediator carries the whole effect and is itself unconfounded",
      "A randomized experiment implements do(X) directly, which is why its readout needs no adjustment"
    ],
    implementationNotes: [
      "Write the question as P(outcome | do(treatment)) before choosing a query; if you cannot, the stakeholder question is still descriptive.",
      "Check identifiability from the drawn graph with DoWhy `identify_effect()` or dagitty before estimating anything.",
      "Compute the adjustment formula explicitly: stratum-level outcome rates by treatment, weighted by each stratum's population share, not its share among the treated.",
      "When the effect is not identifiable, propose an experiment or a quasi-experimental design rather than a fancier model."
    ],
    antiPatterns: [
      "Answering what happens if we email everyone with the conversion rate of people who chose to open it.",
      "Weighting strata by the treated group's mix and calling the result the population effect.",
      "Using a predictive model's feature importance as the effect of intervening on that feature.",
      "Assuming more observational data closes the gap between seeing and doing."
    ],
    triggerPhrases: [
      "what happens if we roll this out to everyone",
      "if we force users to enable it",
      "users who saw it converted more",
      "will changing x change y",
      "correlation vs intervention",
      "what if we push everyone to the app"
    ],
    companionTerms: ["confounding-backdoor-criterion", "causal-dag-structural", "counterfactual-potential-outcomes"],
    relatedTerms: ["simpsons-paradox", "instrumental-variables", "overall-evaluation-criterion", "propensity-score-matching"],
    promptRule: "Express causal questions as P(Y | do(X)) and show the graph-based identification step before reporting any effect.",
    promptAvoid: "observational conditional rates presented as intervention effects.",
    demoConfig: {
      archetype: "ab-stat-calculator",
      caption: "Heavy users are 63% of the exposed but 10% of the unexposed, so seeing gives +10.0 pp while doing gives +2.0 pp. Toggle the adjustment formula, then drag the exposure gap to 0 and watch the two agree.",
      calculatorId: "do-intervention",
      sliders: [
        { id: "heavyShare", label: "Heavy users in population", min: 5, max: 80, step: 5, defaultValue: 30, unit: "%" },
        { id: "exposureGap", label: "Exposure-rate gap, heavy vs light", min: 0, max: 90, step: 5, defaultValue: 60, unit: "pp" },
        { id: "effect", label: "Causal effect of exposure", min: -4, max: 6, step: 0.5, defaultValue: 2, unit: "pp" },
        { id: "heavyLift", label: "Heavy-user baseline advantage", min: 0, max: 30, step: 1, defaultValue: 15, unit: "pp" }
      ],
      toggles: [{ id: "adjust", label: "Use the adjustment formula for P(Y | do(X))", defaultChecked: false }],
      verdictLabels: { pass: "Estimate equals the interventional effect", fail: "Seeing ≠ doing: observational gap is biased" }
    }
  },
  {
    slug: "counterfactual-potential-outcomes",
    term: "Counterfactuals & Potential Outcomes (ATE / CATE)",
    aka: ["Rubin causal model", "ATE", "CATE", "heterogeneous treatment effects", "individual treatment effect"],
    domain: "statistics-experimentation-causal",
    short: "Each unit has an outcome with and without treatment but only one is seen, so effects are averages over groups or segments.",
    definition: "Every unit has two potential outcomes, one under treatment and one under control, and the individual effect is their difference, which is never observed because each unit receives only one condition. Randomization or valid adjustment identifies averages instead: the ATE over everyone, the ATT over the treated, and CATEs over segments defined by pre-treatment covariates. A positive ATE can hide segments that are harmed, so targeting decisions need CATEs estimated with honest validation rather than the headline average.",
    voiceLineage: {
      primaryVoice: "Judea Pearl · Causal Inference",
      voiceId: "kohavi-pearl",
      traditionNote: "Joins the potential-outcomes notation from statistics with the structural view of counterfactuals, where the unobserved outcome is computed from a causal model instead of being imputed by assumption alone."
    },
    typicalValues: [
      "ATE = E[Y(1) − Y(0)]; ATT averages over treated units only; CATE conditions on pre-treatment covariates",
      "Pre-register a handful of segments (new vs returning, platform, tenure band) and correct for multiple comparisons",
      "Validate CATE models with cross-fitting (causal forest, DR-learner) and a held-out uplift or Qini curve"
    ],
    implementationNotes: [
      "State the estimand (ATE, ATT or CATE for named segments) in the analysis plan before looking at results.",
      "Define segments only on covariates fixed before assignment, for example `is_new_user` at randomization time.",
      "Estimate segment effects with an interaction model, `smf.ols('converted ~ variant * is_new_user', df).fit()`, and report an interval per segment.",
      "For targeting, fit a cross-fitted CATE learner (EconML `CausalForestDML` or `DRLearner`) and test it on a holdout before it decides who is treated.",
      "Report harmed segments explicitly next to the ATE."
    ],
    antiPatterns: [
      "Shipping to everyone on a positive ATE without checking whether a large segment has a negative CATE.",
      "Mining dozens of segments after the fact and reporting the best one as a finding.",
      "Defining segments with post-treatment behavior such as engaged users in the variant.",
      "Claiming individual-level effects from a model that only identifies conditional averages."
    ],
    triggerPhrases: [
      "does it work for everyone",
      "which users benefit most",
      "segment the experiment results",
      "who should get the discount",
      "personalize the treatment",
      "average lift hides losers"
    ],
    companionTerms: ["do-calculus-intervention", "multiple-testing-fdr-bonferroni", "statistical-power-mde"],
    relatedTerms: ["simpsons-paradox", "confounding-backdoor-criterion", "overall-evaluation-criterion", "twymans-law"],
    promptRule: "State the estimand (ATE, ATT or a pre-registered CATE) and report segment effects with intervals before recommending a full or targeted rollout.",
    promptAvoid: "ATE-only rollout calls that hide harmed segments.",
    demoConfig: {
      archetype: "ab-stat-calculator",
      caption: "New users gain 6.0 pp and returning users lose 1.0 pp: the +1.8 pp ATE hides that a full rollout harms 60% of users. Toggle targeting to treat only positive-CATE segments and the population effect rises to +2.4 pp.",
      calculatorId: "cate-heterogeneity",
      sliders: [
        { id: "shareNew", label: "New users in population", min: 0, max: 100, step: 5, defaultValue: 40, unit: "%" },
        { id: "cateNew", label: "CATE for new users", min: -4, max: 10, step: 0.5, defaultValue: 6, unit: "pp" },
        { id: "cateReturning", label: "CATE for returning users", min: -4, max: 6, step: 0.5, defaultValue: -1, unit: "pp" }
      ],
      toggles: [{ id: "targetPositive", label: "Treat only segments with a positive CATE", defaultChecked: false }],
      verdictLabels: { pass: "Rollout helps and harms no segment", fail: "Rollout harms a segment or helps no one" }
    }
  },
  {
    slug: "difference-in-differences",
    term: "Difference-in-Differences (DiD) & Parallel Trends",
    aka: ["DiD", "diff-in-diff", "parallel trends assumption", "event study", "two-way fixed effects"],
    domain: "statistics-experimentation-causal",
    short: "Compare the treated group's before-after change with a control group's change; valid only if their trends were parallel.",
    definition: "Difference-in-differences estimates an effect as the treated group's change from before to after a launch minus the control group's change over the same period. It removes fixed differences between the groups and shocks common to both, but it relies on parallel trends: without treatment, both groups would have moved together. Any pre-existing divergence in trends is credited to the treatment, and staggered rollouts estimated with a plain two-way fixed effects regression can be biased further when effects change over time.",
    voiceLineage: {
      primaryVoice: "Judea Pearl · Quasi-Experiments",
      voiceId: "kohavi-pearl",
      traditionNote: "A quasi-experimental design from econometrics that borrows identification from a comparison group's trend instead of randomization, so its credibility rests on an assumption about the counterfactual path that pre-period data can only partly check."
    },
    typicalValues: [
      "Plot several pre-period weeks per group and run an event study; lead coefficients should sit near zero",
      "Cluster standard errors at the level treatment was assigned (region, store), not by user or day",
      "Staggered adoption: use Callaway–Sant'Anna or Sun–Abraham estimators instead of plain two-way fixed effects"
    ],
    implementationNotes: [
      "Build a panel of `unit_id, week, treated, post, metric` with one metric definition across the whole window.",
      "Estimate with unit and week fixed effects and clustered errors, for example `pyfixest.feols('metric ~ treated_post | unit_id + week', data=df, vcov={'CRV1': 'unit_id'})`.",
      "Run an event study with leads and lags around launch and inspect the leads for pre-trends.",
      "Check anticipation and spillover: control units must not be exposed to or react to the launch.",
      "Run placebo tests on fake launch dates inside the pre-period."
    ],
    antiPatterns: [
      "Picking a control region that was already growing more slowly and crediting the gap to the launch.",
      "Running DiD with a single pre-period point so parallel trends cannot be checked.",
      "Using plain two-way fixed effects on a staggered rollout whose effects grow over time.",
      "Clustering standard errors by user when treatment was assigned by region."
    ],
    triggerPhrases: [
      "we launched in one market only",
      "compare before and after with a control region",
      "geo rollout impact",
      "pre post analysis with control",
      "did the policy change work",
      "launched in some stores only"
    ],
    companionTerms: ["synthetic-control", "regression-discontinuity", "switchback-experiment"],
    relatedTerms: ["confounding-backdoor-criterion", "novelty-primacy-effects", "network-effects-sutva", "structural-breaks-regime-shift"],
    promptRule: "Show pre-period trends and an event-study check before reporting a difference-in-differences estimate, with errors clustered at the assignment level.",
    promptAvoid: "pre-post comparisons with no parallel-trends evidence.",
    demoConfig: {
      archetype: "curve-slider-sim",
      caption: "With parallel trends DiD recovers the true 5. Tilt the pre-trend gap to 0.3 per week and it reports 8.75; set the effect to 0 with a 0.4 gap and it still reports 5, all of it bias. The dashed line is the assumed counterfactual.",
      xLabel: "Week",
      yLabel: "Weekly orders index",
      xRange: [0, 24],
      yRange: [95, 160],
      formulaId: "did-parallel-trends",
      sliders: [
        { id: "effect", label: "True launch effect", min: -10, max: 10, step: 1, defaultValue: 5 },
        { id: "trendGap", label: "Pre-trend gap (treated minus control slope)", min: -0.5, max: 0.5, step: 0.1, defaultValue: 0 },
        { id: "launchWeek", label: "Launch week", min: 4, max: 20, step: 1, defaultValue: 12 }
      ],
      presets: [
        { label: "Parallel trends hold", values: { effect: 5, trendGap: 0 } },
        { label: "Treated region already growing faster", values: { effect: 5, trendGap: 0.3 } },
        { label: "No effect, trend fakes one", values: { effect: 0, trendGap: 0.4 } }
      ],
      readouts: [
        { id: "didEstimate", label: "DiD estimate" },
        { id: "trueEffect", label: "True effect" },
        { id: "bias", label: "Bias" },
        { id: "preTrendGap", label: "Pre-trend gap per week" }
      ]
    }
  },
  {
    slug: "propensity-score-matching",
    term: "Propensity Score Matching & IPW",
    aka: ["PSM", "IPW", "inverse propensity weighting", "common support", "covariate balance"],
    domain: "statistics-experimentation-causal",
    short: "Model each unit's probability of treatment, then match or reweight so treated and control groups look alike.",
    definition: "A propensity score is the probability of receiving treatment given observed pre-treatment covariates, and balancing on it balances those covariates between groups. Matching pairs treated units with controls of similar scores, while inverse propensity weighting reweights every unit by one over its probability of the condition it actually received. Both remove confounding only from measured covariates, and both break down where the groups do not overlap, which is why trimming and balance diagnostics matter more than the matching algorithm.",
    voiceLineage: {
      primaryVoice: "Judea Pearl · Causal Inference",
      voiceId: "kohavi-pearl",
      traditionNote: "Comes from the observational-study tradition of collapsing many confounders into a single balancing score, which in graph terms is a compact way to block the backdoor paths that run through observed covariates."
    },
    typicalValues: [
      "Balance target: absolute standardized mean difference below 0.1 for every covariate after matching or weighting",
      "A common trimming rule drops units with propensity outside 0.1–0.9; always report how many were dropped",
      "Nearest-neighbor matching caliper of 0.2 standard deviations of the logit propensity score",
      "Watch effective sample size, (Σw)² / Σw²; extreme weights collapse it and inflate variance"
    ],
    implementationNotes: [
      "Fit the propensity model on pre-treatment covariates only, for example `LogisticRegression().fit(X_pre, treated)`.",
      "Plot treated and control score distributions and restrict to the region of common support.",
      "Match with a caliper or weight (ATT weights p / (1 − p) for controls), then recheck balance covariate by covariate.",
      "Prefer a doubly robust estimator (AIPW) so the estimate stays consistent if either the propensity or the outcome model is right.",
      "Describe the estimand the trimming implies: the effect in the overlap population, not everyone."
    ],
    antiPatterns: [
      "Including post-treatment variables in the propensity model.",
      "Judging the propensity model by its AUC instead of by covariate balance.",
      "Matching without a caliper, pairing treated users with controls that look nothing alike.",
      "Claiming matching removes unmeasured confounding."
    ],
    triggerPhrases: [
      "match users who did and didn't use the feature",
      "make the groups comparable",
      "lookalike control group",
      "reweight the control group",
      "observational study without an experiment",
      "adjust for selection into treatment"
    ],
    companionTerms: ["confounding-backdoor-criterion", "causal-dag-structural", "counterfactual-potential-outcomes"],
    relatedTerms: ["instrumental-variables", "difference-in-differences", "regression-discontinuity", "aa-test-calibration"],
    promptRule: "Fit propensities on pre-treatment covariates only, enforce overlap, and show per-covariate balance before any matched or weighted effect.",
    promptAvoid: "matched estimates with no overlap check or balance table.",
    demoConfig: {
      archetype: "distribution-drift-lab",
      caption: "Faded bars = treated users' propensity scores, solid bars = control pool. Raw controls sit 3 bins lower (KS 0.50); trimming low scores alone barely helps (0.47), but matching that cuts the offset to −0.5 brings KS to 0.09.",
      metricLabel: "Propensity score, control pool vs treated",
      baselineBins: [1, 2, 4, 7, 10, 13, 16, 18, 16, 13],
      binLabels: ["0–0.1", "0.1–0.2", "0.2–0.3", "0.3–0.4", "0.4–0.5", "0.5–0.6", "0.6–0.7", "0.7–0.8", "0.8–0.9", "0.9–1.0"],
      sliders: [
        { id: "meanShift", label: "Control offset left after matching (bins)", min: -4, max: 0, step: 0.5, defaultValue: -3 },
        { id: "truncateBelow", label: "Low-score control bins trimmed", min: 0, max: 4, step: 1, defaultValue: 0 }
      ],
      toggles: [{ id: "showReference", label: "Show treated scores", defaultChecked: true }],
      statLabel: "KS",
      alertThreshold: 0.1
    }
  },
  {
    slug: "instrumental-variables",
    term: "Instrumental Variables (IV)",
    aka: ["IV", "2SLS", "encouragement design", "local average treatment effect", "Wald estimator"],
    domain: "statistics-experimentation-causal",
    short: "Use something that shifts treatment but reaches the outcome only through it to estimate effects despite hidden confounders.",
    definition: "An instrument is a variable that changes the treatment, is independent of unmeasured confounders, and affects the outcome only through the treatment. The effect is estimated as the instrument's effect on the outcome divided by its effect on treatment uptake, which two-stage least squares generalizes to covariates and multiple instruments. The result is a local average treatment effect for compliers, the units whose treatment the instrument actually moved, and it is badly biased when the instrument is weak or the exclusion restriction fails.",
    voiceLineage: {
      primaryVoice: "Judea Pearl · Causal Inference",
      voiceId: "kohavi-pearl",
      traditionNote: "An econometric design that causal graphs characterize cleanly: the instrument must reach the outcome only through the treatment and share no open path with unobserved confounders, conditions a DAG states but data cannot fully check."
    },
    typicalValues: [
      "Wald estimate = ITT on the outcome ÷ ITT on treatment uptake",
      "First-stage F above 10 is the classic weak-instrument floor; valid 5% t-tests with one instrument need about 104.7 under the tF analysis",
      "Randomized encouragement (a reminder, a default, an invite) is the most defensible instrument in product data"
    ],
    implementationNotes: [
      "When users must opt in, randomize an encouragement (email reminder, in-app prompt) rather than the feature itself.",
      "Report the first stage, uptake by arm and its F statistic, before any second-stage number.",
      "Estimate with 2SLS, for example `IV2SLS.from_formula('retained ~ 1 + [adopted ~ reminder]', df).fit(cov_type='robust')` from `linearmodels`.",
      "Argue the exclusion restriction explicitly by listing every way the instrument could reach the outcome directly.",
      "Describe the result as the effect for compliers, not for all users."
    ],
    antiPatterns: [
      "Using an instrument that also moves the outcome directly, such as marketing spend as an instrument for traffic.",
      "Reporting a 2SLS estimate from a weak first stage with no F statistic.",
      "Presenting the LATE as the average effect for every user.",
      "Choosing among candidate instruments by which one gives the most significant result."
    ],
    triggerPhrases: [
      "users opt in so we can't randomize the feature",
      "hidden confounders we can't measure",
      "randomized the invite not the usage",
      "effect of actually using the feature",
      "two stage least squares",
      "encouragement experiment readout"
    ],
    companionTerms: ["causal-dag-structural", "confounding-backdoor-criterion", "counterfactual-potential-outcomes"],
    relatedTerms: ["regression-discontinuity", "difference-in-differences", "propensity-score-matching", "do-calculus-intervention"],
    promptRule: "State the instrument's relevance, independence and exclusion arguments, report the first-stage F, and describe the estimate as a complier effect.",
    promptAvoid: "weak or non-excludable instruments and LATEs reported as population effects.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "Motivation drives both adoption and retention, so adopters vs non-adopters reads +12.0 pp. A randomized reminder gives +1.2 pp ÷ 30 pp uptake = +4.0 pp for compliers; switch to see a weak and a non-excludable instrument.",
      nodes: [
        { id: "reminder", label: "Random reminder", layer: "Instrument (randomized)" },
        { id: "motivation", label: "Motivation", layer: "Unobserved confounder" },
        { id: "adopted", label: "Adopted feature", layer: "Treatment (self-selected)" },
        { id: "retained", label: "90-day retention", layer: "Outcome" }
      ],
      edges: [
        { from: "reminder", to: "adopted" },
        { from: "motivation", to: "adopted" },
        { from: "motivation", to: "retained" },
        { from: "adopted", to: "retained" }
      ],
      scenarios: [
        {
          id: "naive",
          label: "Adopters vs non-adopters",
          nodeStates: { reminder: "healthy", motivation: "degraded", adopted: "healthy", retained: "failed" },
          summaryMetric: { label: "Estimated effect of adoption", value: "+12.0 pp (true +4.0)" },
          explanation: "The path adopted ← motivation → retained is open and motivation is unmeasured, so no regression on observed columns can close it."
        },
        {
          id: "iv",
          label: "2SLS with the random reminder",
          nodeStates: { reminder: "healthy", motivation: "skipped", adopted: "healthy", retained: "healthy" },
          summaryMetric: { label: "Wald estimate (compliers)", value: "+1.2 ÷ 0.30 = +4.0 pp" },
          explanation: "Only reminder-driven variation in adoption is used, which is independent of motivation, so the confounding path is bypassed for compliers."
        },
        {
          id: "weak",
          label: "Weak first stage",
          nodeStates: { reminder: "degraded", motivation: "degraded", adopted: "healthy", retained: "failed" },
          summaryMetric: { label: "First-stage F", value: "F = 3, interval spans zero" },
          explanation: "The reminder moves adoption by 3 pp, so the ratio divides noise by a tiny number and drifts back toward the confounded estimate."
        },
        {
          id: "exclusion",
          label: "Reminder also nudges retention",
          nodeStates: { reminder: "failed", motivation: "skipped", adopted: "healthy", retained: "failed" },
          summaryMetric: { label: "Wald estimate (compliers)", value: "+6.0 pp (true +4.0)" },
          explanation: "If the reminder itself adds 0.6 pp of retention, the ratio becomes (1.2 + 0.6) ÷ 0.30 = 6.0 and the exclusion restriction is broken."
        }
      ]
    }
  },
  {
    slug: "regression-discontinuity",
    term: "Regression Discontinuity Design (RDD)",
    aka: ["RDD", "RD design", "sharp regression discontinuity", "cutoff-based design", "local linear RD"],
    domain: "statistics-experimentation-causal",
    short: "When treatment flips at a score cutoff, units just either side are comparable, so the jump at the cutoff is the effect.",
    definition: "Regression discontinuity exploits a rule that assigns treatment when a running variable crosses a cutoff, such as a credit score threshold or a loyalty tier boundary. Units just below and just above the cutoff are comparable, so the jump in the outcome at the cutoff estimates the effect for units near it. The estimate comes from local linear fits within a bandwidth, trading curvature bias at wide windows against variance at narrow ones, and it fails if units can manipulate which side of the cutoff they land on.",
    voiceLineage: {
      primaryVoice: "Judea Pearl · Quasi-Experiments",
      voiceId: "kohavi-pearl",
      traditionNote: "A quasi-experimental design that approximates a randomized experiment at the threshold, valid when units cannot precisely control their running variable, so continuity of everything else at the cutoff does the work randomization would."
    },
    typicalValues: [
      "Use local linear fits with a data-driven MSE-optimal bandwidth (`rdrobust`), not a global high-order polynomial",
      "Run a density test at the cutoff (McCrary or `rddensity`) to detect manipulation of the running variable",
      "Report robust bias-corrected intervals and show the estimate at half and double the chosen bandwidth"
    ],
    implementationNotes: [
      "Center the running variable at the cutoff and confirm the rule was applied as written (sharp) or only shifts uptake (fuzzy, estimate as IV).",
      "Estimate with `rdrobust(y=df.spend_12m, x=df.credit_score, c=650)` and report the bandwidth it selects.",
      "Plot binned means on both sides with the fitted lines; the jump should be visible without the model.",
      "Check that pre-treatment covariates do not jump at the cutoff.",
      "Run placebo cutoffs where no rule applies and expect no jump."
    ],
    antiPatterns: [
      "Fitting a global high-order polynomial across the whole running-variable range.",
      "Comparing everyone above the cutoff with everyone below it.",
      "Ignoring bunching just above a threshold that customers or sales reps can game.",
      "Generalizing the cutoff effect to customers far from the threshold."
    ],
    triggerPhrases: [
      "customers just above the threshold",
      "loyalty tier cutoff effect",
      "credit score cutoff",
      "eligibility threshold analysis",
      "free shipping minimum effect",
      "did crossing the tier change behavior"
    ],
    companionTerms: ["difference-in-differences", "instrumental-variables", "regression-to-the-mean"],
    relatedTerms: ["synthetic-control", "propensity-score-matching", "confounding-backdoor-criterion", "statistical-power-mde"],
    promptRule: "Estimate the cutoff effect with local linear fits, a data-driven bandwidth and a manipulation test, and limit claims to units near the cutoff.",
    promptAvoid: "global polynomials and above-versus-below mean comparisons.",
    demoConfig: {
      archetype: "curve-slider-sim",
      caption: "True jump 5. At h = 20 the local-linear estimate is 4.73 (SE 1.41) while the naive gap within ±h reads 11.5. Narrow h to 5 for less bias but SE 2.83; widen to 50 and bias grows to −1.67.",
      xLabel: "Credit score minus 650 cutoff",
      yLabel: "12-month spend index",
      xRange: [-50, 50],
      yRange: [30, 100],
      formulaId: "rdd-bandwidth",
      sliders: [
        { id: "bandwidth", label: "Bandwidth h", min: 2, max: 50, step: 1, defaultValue: 20 },
        { id: "curvature", label: "Curvature right of the cutoff", min: 0, max: 0.01, step: 0.001, defaultValue: 0.004 },
        { id: "density", label: "Observations per score point", min: 5, max: 100, step: 5, defaultValue: 20 },
        { id: "noise", label: "Outcome noise (sd)", min: 2, max: 20, step: 1, defaultValue: 10 }
      ],
      presets: [
        { label: "Narrow window", values: { bandwidth: 5 } },
        { label: "Wide window", values: { bandwidth: 50 } },
        { label: "Linear outcome, wide window", values: { curvature: 0, bandwidth: 50 } }
      ],
      readouts: [
        { id: "estimate", label: "Local-linear estimate" },
        { id: "bias", label: "Bias" },
        { id: "se", label: "Standard error" },
        { id: "rmse", label: "RMSE" },
        { id: "diffInMeans", label: "Naive mean gap within ±h" }
      ]
    }
  },
  {
    slug: "synthetic-control",
    term: "Synthetic Control Method",
    aka: ["synthetic counterfactual", "donor pool weighting", "geo synthetic control", "placebo-in-space test"],
    domain: "statistics-experimentation-causal",
    short: "Blend untreated units into a twin that tracks the treated unit before launch, then read the post-launch gap as the effect.",
    definition: "Synthetic control estimates the effect on a single treated unit, such as one market or store, by building a weighted combination of untreated donor units that reproduces its pre-launch path. After launch, the gap between the treated unit and its synthetic twin is the estimated effect. A poor pre-period fit leaks seasonal and trend differences into that gap, so inference compares the treated unit's post/pre RMSPE ratio against placebo runs on every donor.",
    voiceLineage: {
      primaryVoice: "Judea Pearl · Quasi-Experiments",
      voiceId: "kohavi-pearl",
      traditionNote: "A comparative case-study design that replaces a hand-picked control region with transparent non-negative donor weights, so the counterfactual is fitted on pre-treatment data rather than asserted."
    },
    typicalValues: [
      "Donor weights are non-negative and sum to 1; inspect them, since a few dominant donors drive the answer",
      "Require a long pre-period spanning several cycles of the metric's seasonality, with low RMSPE, before trusting the post gap",
      "Placebo inference: with 19 donors, the treated unit ranking first on post/pre RMSPE ratio gives p = 1/20 = 0.05"
    ],
    implementationNotes: [
      "Assemble a `geo, week, metric` panel and exclude donors exposed to the launch or to spillover from it.",
      "Fit weights on pre-period outcomes and predictors (R `Synth`, Python `pysyncon`), holding out the last pre-period weeks to validate fit.",
      "Plot treated vs synthetic over the full window and report the pre-period RMSPE next to the effect.",
      "Run in-space placebos (treat each donor as if launched) and in-time placebos (fake launch dates)."
    ],
    antiPatterns: [
      "Trusting a post-launch gap when the pre-period fit is visibly poor.",
      "Including donors that received the treatment or were hit by spillover.",
      "Reporting a standard t-test p-value instead of placebo-based inference.",
      "Allowing negative or unbounded weights so the synthetic unit extrapolates beyond the donors."
    ],
    triggerPhrases: [
      "we only launched in one city",
      "single market test impact",
      "what would sales have been without the launch",
      "geo test with one treated region",
      "build a control from other markets",
      "counterfactual for one store"
    ],
    companionTerms: ["difference-in-differences", "regression-discontinuity", "structural-breaks-regime-shift"],
    relatedTerms: ["switchback-experiment", "network-effects-sutva", "prediction-interval", "confounding-backdoor-criterion"],
    promptRule: "Fit non-negative donor weights on a long pre-period, report pre-period RMSPE, and base inference on placebo runs across donors.",
    promptAvoid: "post-launch gaps read off a poorly fitted synthetic control.",
    demoConfig: {
      archetype: "curve-slider-sim",
      caption: "At 0.9 donor fit the pre-period RMSPE is 0.56 and the estimate −8.92 vs a true −8 (ratio 16x). Drop fit to 0.4: RMSPE rises to 3.36 and a true zero effect still reads −5.51. Check the pre-period fit first.",
      xLabel: "Week",
      yLabel: "Weekly sales index",
      xRange: [0, 40],
      yRange: [85, 145],
      formulaId: "synthetic-control-fit",
      sliders: [
        { id: "donorFit", label: "Donor-pool fit", min: 0, max: 1, step: 0.05, defaultValue: 0.9 },
        { id: "effect", label: "True effect", min: -15, max: 15, step: 1, defaultValue: -8 },
        { id: "drift", label: "Unmatched trend drift per week", min: 0, max: 1, step: 0.1, defaultValue: 0.4 }
      ],
      presets: [
        { label: "Near-perfect donor match", values: { donorFit: 1, effect: -8 } },
        { label: "Poor donor pool", values: { donorFit: 0.4, effect: -8 } },
        { label: "No effect, poor fit", values: { donorFit: 0.4, effect: 0 } }
      ],
      readouts: [
        { id: "preRmspe", label: "Pre-period RMSPE" },
        { id: "estimatedEffect", label: "Estimated effect" },
        { id: "trueEffect", label: "True effect" },
        { id: "rmspeRatio", label: "Post/pre RMSPE ratio", unit: "x" }
      ]
    }
  },
  {
    slug: "regression-to-the-mean",
    term: "Regression to the Mean",
    aka: ["RTM", "reversion to the mean", "regression fallacy", "worst-performers rebound"],
    domain: "statistics-experimentation-causal",
    short: "Units picked for extreme values drift back toward average when remeasured, with no intervention needed.",
    definition: "When units are selected because of an extreme measurement, part of that extremity is noise that will not repeat, so their next measurement moves toward the mean on its own. The expected rebound grows as the metric's test-retest correlation falls and as the selection gets more extreme. Interventions aimed at the worst stores, the most churn-prone users or the weakest weeks will appear to work unless they are compared with a control group selected the same way.",
    voiceLineage: {
      primaryVoice: "Ron Kohavi · Statistics",
      voiceId: "kohavi-pearl",
      traditionNote: "One of the oldest results in statistics, first seen in nineteenth-century heredity studies, and a staple of experimentation practice because before-after comparisons on extreme groups manufacture effects that a randomized control would cancel."
    },
    typicalValues: [
      "With no true change, expected retest = ρ × first score in z units, so the phantom change is (1 − ρ) × the selected group's mean",
      "Selecting the bottom 2.3% (z below −2) on a metric with ρ = 0.5 produces a rebound of about 1.19 sd by itself",
      "Estimate ρ from two baseline periods of the same units before planning any before-after study"
    ],
    implementationNotes: [
      "Randomize the selected extreme units into treated and control, then compare their follow-ups rather than before vs after.",
      "Measure test-retest correlation with `CORR(score_period_1, score_period_2)` across all units over two baseline periods.",
      "If randomization is impossible, select on an average of several baseline periods to shrink the noise share.",
      "Report the expected regression effect next to any before-after change on a selected group."
    ],
    antiPatterns: [
      "Crediting a coaching program with the improvement of the worst-performing reps.",
      "Reporting that the lowest-NPS stores improved after an intervention with no control stores.",
      "Choosing experiment cohorts from last week's extremes and comparing them with their own history.",
      "Treating a bounce back after a bad week as evidence that a fix worked."
    ],
    triggerPhrases: [
      "worst performers improved after the program",
      "low scorers bounced back",
      "intervention on the bottom stores worked",
      "metric recovered after the fix",
      "top performers got worse",
      "sophomore slump"
    ],
    companionTerms: ["aa-test-calibration", "twymans-law", "difference-in-differences"],
    relatedTerms: ["regression-discontinuity", "selection-bias-truncation", "novelty-primacy-effects", "statistical-power-mde"],
    promptRule: "Compare extreme-selected groups with a randomized control drawn from the same selection, not with their own earlier values.",
    promptAvoid: "before-after claims on groups chosen for extreme values.",
    demoConfig: {
      archetype: "curve-slider-sim",
      caption: "Select users below z = −2 on a metric with test-retest 0.5: the group averages −2.37, then −1.19 next period, a 1.19 sd gain with zero true effect. Drop the correlation to 0.2 and the phantom gain grows to 1.90.",
      xLabel: "First-period score (z)",
      yLabel: "Expected next-period score (z)",
      xRange: [-3, 3],
      yRange: [-3, 3],
      formulaId: "regression-to-mean",
      sliders: [
        { id: "reliability", label: "Test-retest correlation ρ", min: 0, max: 1, step: 0.05, defaultValue: 0.5 },
        { id: "selectZ", label: "Selection cutoff (z)", min: -2.5, max: 2.5, step: 0.5, defaultValue: -2 },
        { id: "effect", label: "True intervention effect (sd)", min: -0.5, max: 0.5, step: 0.1, defaultValue: 0 }
      ],
      presets: [
        { label: "Noisy metric", values: { reliability: 0.2 } },
        { label: "Stable metric", values: { reliability: 0.9 } },
        { label: "Top performers selected", values: { selectZ: 2 } }
      ],
      readouts: [
        { id: "groupMeanAtSelection", label: "Selected group, first period" },
        { id: "groupMeanAtRetest", label: "Selected group, next period" },
        { id: "apparentChange", label: "Apparent change" },
        { id: "phantomChange", label: "Change from regression alone" },
        { id: "trueEffect", label: "True effect" }
      ]
    }
  },
  {
    slug: "selection-bias-truncation",
    term: "Selection Bias & Sample Truncation",
    aka: ["sample truncation", "Heckman selection", "incidental truncation", "truncated observation window", "non-random sample"],
    domain: "statistics-experimentation-causal",
    short: "When data only holds units that passed a filter tied to the outcome, estimates describe the filter, not the population.",
    definition: "Selection bias arises when units enter the analysis through a process related to the outcome, so the sample's distribution differs systematically from the population's. Truncation is the sharpest form: values beyond a threshold never reach the data at all, such as purchase times longer than the observation window or orders below a logging minimum. Truncated means, rates and regressions are biased in a predictable direction, and the fix is to recover the missing units, model the selection explicitly or restrict the claim to the selected population.",
    voiceLineage: {
      primaryVoice: "Judea Pearl · Causal Inference",
      voiceId: "kohavi-pearl",
      traditionNote: "In graph terms selection is conditioning on a node influenced by the outcome or its causes, which ties truncation, Heckman-style sample selection and collider bias into one mechanism that covariate adjustment alone does not remove."
    },
    typicalValues: [
      "Time-to-event metrics: average only over cohorts whose full window has elapsed, or use survival methods that handle censoring and delayed entry",
      "Treat cohorts younger than the metric horizon as incomplete, never as zero and never as final",
      "Heckman two-step needs a variable that moves selection but not the outcome; without one, report bounds"
    ],
    implementationNotes: [
      "Start from the full population table (all signups, all applications) and LEFT JOIN the outcome so excluded units stay visible.",
      "Filter cohorts with `signup_date <= CURRENT_DATE - INTERVAL '90 days'` before computing any 90-day metric.",
      "Compare a pre-selection covariate between included and excluded units to size the selection.",
      "When outcomes exist only for selected units (approved loans, answered surveys), model selection (Heckman, inverse probability of selection weights) or report worst-case bounds."
    ],
    antiPatterns: [
      "Computing average days to first purchase only for users who bought inside a 30-day export window.",
      "Measuring default only on approved applicants and applying the model to every applicant.",
      "Treating survey respondents' satisfaction as the whole customer base's satisfaction.",
      "Dropping short sessions as bot traffic without checking which real users the filter removes."
    ],
    triggerPhrases: [
      "we only have data for people who",
      "our sample isn't representative",
      "average time to purchase looks too short",
      "only approved applications in the data",
      "missing the users who never",
      "data only covers responders"
    ],
    companionTerms: ["survivorship-bias", "collider-bias", "stockout-censored-demand"],
    relatedTerms: ["simpsons-paradox", "regression-to-the-mean", "cohort-retention", "mean-vs-median-skewed"],
    promptRule: "Start from the full population, state the inclusion filter, and correct for or bound any selection that depends on the outcome.",
    promptAvoid: "estimates from filtered samples presented as population values.",
    demoConfig: {
      archetype: "distribution-drift-lab",
      caption: "Cut the two slowest bins (a short window) and Mean Shift reads −20.9%; drop the 0–3 day bin instead and it reads +29.0%. Do both and the errors nearly cancel at +5.1%, under the alert yet still a biased sample.",
      metricLabel: "Days from signup to first purchase",
      baselineBins: [30, 18, 14, 12, 10, 8, 8],
      binLabels: ["0–3", "4–7", "8–14", "15–30", "31–60", "61–90", "90+"],
      sliders: [
        { id: "truncateAbove", label: "Slow-buyer bins cut by the window", min: 0, max: 4, step: 1, defaultValue: 0 },
        { id: "truncateBelow", label: "Fast-buyer bins dropped by a filter", min: 0, max: 3, step: 1, defaultValue: 0 }
      ],
      toggles: [{ id: "showReference", label: "Show full population", defaultChecked: true }],
      statLabel: "Mean Shift %",
      alertThreshold: 10
    }
  },
  {
    slug: "mean-vs-median-skewed",
    term: "Mean vs. Median & Trimmed Estimators under Skew",
    aka: ["trimmed mean", "winsorized mean", "skewed metric", "outlier-robust average", "heavy-tailed revenue"],
    domain: "statistics-experimentation-causal",
    short: "On skewed metrics a few large values drag the mean; medians and capped means describe the typical unit more stably.",
    definition: "Revenue, order value, session length and latency are right-skewed, so the mean is pulled by a small tail of very large values while the median barely moves. In experiments that tail also inflates variance, so a handful of big spenders can create or erase a significant mean difference. Capping (winsorizing) or trimming at a pre-chosen percentile trades a small, known bias for much lower variance, while quantile treatment effects answer a different question than the mean and need their own inference.",
    voiceLineage: {
      primaryVoice: "Ron Kohavi · Statistics",
      voiceId: "kohavi-pearl",
      traditionNote: "Rooted in robust statistics and in online-experimentation practice, where heavy-tailed revenue metrics are capped at a pre-registered percentile because variance from a few extreme users dominates power."
    },
    typicalValues: [
      "Cap revenue per user at the 99th or 99.9th percentile of pooled data from both arms, fixed before the readout",
      "Report median and p90 next to the mean for any skewed metric",
      "Quantile treatment effects need bootstrap or other quantile-specific inference, not a t-test on means"
    ],
    implementationNotes: [
      "Compute the cap on pooled data, for example `APPROX_QUANTILES(revenue, 1000)[OFFSET(999)]` in BigQuery for the 99.9th percentile.",
      "Winsorize with `LEAST(revenue, cap)` rather than deleting rows, so every user stays in the denominator.",
      "Pre-register which estimator (raw mean, capped mean or median) is the decision metric.",
      "Compare capped and uncapped estimates and report both, so a tail-driven effect is visible rather than hidden."
    ],
    antiPatterns: [
      "Calling a revenue test a win because of three enterprise orders in one arm.",
      "Choosing the cap after seeing which value makes the result significant.",
      "Deleting outliers instead of capping, which changes the denominator and the population.",
      "Reporting average order value alone when its median moved the other way."
    ],
    triggerPhrases: [
      "average is skewed by a few big customers",
      "one huge order changed the result",
      "should we use the median",
      "revenue per user is too noisy",
      "outliers in the experiment",
      "mean and median disagree"
    ],
    companionTerms: ["twymans-law", "cuped-variance-reduction", "statistical-power-mde"],
    relatedTerms: ["ratio-metrics-delta-method", "box-cox-variance-stabilization", "selection-bias-truncation", "overall-evaluation-criterion"],
    promptRule: "Report the median and a pre-registered capped mean beside the raw mean for skewed metrics, with the cap fixed before the readout.",
    promptAvoid: "raw means on heavy-tailed metrics and caps chosen after seeing results.",
    demoConfig: {
      archetype: "distribution-drift-lab",
      caption: "Inflate the top-spend tail to 1.0 and the mean shifts 11.1% (21.1% at 2.0), yet the $0 and $1–10 bars that hold the median barely move. Push right skew to 2 and the bulk moves too: a real shift, not a few big spenders.",
      metricLabel: "Revenue per user",
      baselineBins: [40, 22, 14, 10, 7, 4, 2, 1],
      binLabels: ["$0", "$1–10", "$10–25", "$25–50", "$50–100", "$100–250", "$250–500", "$500+"],
      sliders: [
        { id: "tailInflate", label: "Top-tail inflation (a few big spenders)", min: 0, max: 2, step: 0.1, defaultValue: 0 },
        { id: "skew", label: "Whole-distribution right skew", min: -2, max: 4, step: 0.5, defaultValue: 0 }
      ],
      toggles: [{ id: "showReference", label: "Show baseline", defaultChecked: true }],
      statLabel: "Mean Shift %",
      alertThreshold: 10
    }
  }
];
