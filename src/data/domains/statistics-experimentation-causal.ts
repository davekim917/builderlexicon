import type { LexiconTerm } from '../types';

/** Statistics, Experimentation & Causal Inference (70 of 70). */
export const STATISTICS_EXPERIMENTATION_CAUSAL_TERMS: LexiconTerm[] = [
  {
    slug: "survivorship-bias",
    term: "Survivorship bias",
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
      "LEFT JOIN to activity tables. Count missing rows as zero only when tracking is complete.",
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
    relatedTerms: ["logo-vs-net-dollar-retention", "data-leakage", "growth-accounting-quick-ratio"],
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
    term: "Simpson's paradox",
    aka: ["Yule-Simpson effect", "mix shift", "aggregation reversal", "composition effect", "rate vs mix effect", "mix-shift decomposition", "stratified confounder check", "segment reversal check"],
    domain: "statistics-experimentation-causal",
    short: "An aggregate trend reverses inside every segment because the segment mix shifted.",
    definition: "Simpson's Paradox occurs when a trend in aggregated data reverses inside every segment: overall conversion drops although both desktop and mobile conversion rose. It happens when the periods or variants being compared have different segment mixes, such as more traffic from low-converting mobile. Splitting the change into a rate effect (segments getting better or worse) and a mix effect (traffic moving between segments with different baselines) shows what moved the total. A stratified or fixed-mix comparison is usually the right one, but if the decision under review caused the mix shift, the aggregate may be the relevant figure.",
    voiceLineage: {
      primaryVoice: "Judea Pearl · Causal Inference",
      voiceId: "kohavi-pearl",
      traditionNote: "A classic causal inference lesson: whether to aggregate or stratify depends on the causal structure, not on the data alone."
    },
    typicalValues: ["Δtotal = Σ last share × Δrate (rate effect) + Σ Δshare × this rate (mix effect)", "Example: desktop rises from 6.0% to 6.3% and mobile from 2.0% to 2.2%, but mobile grows from 40% to 70% of traffic. Total −0.97 pp = +0.26 pp rate effect − 1.23 pp mix effect", "Check at least device, channel, geography and new vs. returning before reporting a KPI move", "Flag any period where a segment's traffic share moves by more than a few points"],
    implementationNotes: ["Compute rates and traffic shares per segment for both periods in one query (`GROUP BY period, segment`). Do the same by variant for an A/B test.", "Recompute this period's total at last period's mix to isolate the rate effect.", "Report the rate effect and mix effect side by side whenever they disagree in sign.", "Ask what caused the mix shift. If the decision or treatment under test caused it, keep the aggregate in view."],
    antiPatterns: ["Escalating a blended conversion drop when every segment improved and only mobile's traffic share grew.", "Declaring an A/B test loser from the blended rate when every segment improved, without asking why the mix differs.", "Always preferring the stratified number, even when the treatment itself shifted the mix.", "Choosing between the blended and the stratified answer by which one looks better.", "Checking one segmentation and declaring there is no mix effect."],
    triggerPhrases: ["overall rate down but every segment up", "conversion dropped but segments improved", "conversion dropped", "why did it drop", "metric dropped", "channel mix", "decompose the change", "rate effect vs mix effect"],
    companionTerms: [
      "funnel-conversion-window",
      "survivorship-bias"
    ],
    relatedTerms: ["concept-drift", "cohort-retention", "seasonality-confounded-churn", "comparable-store-sales-comp", "ramp-up-schedule-simpson-srm"],
    promptRule: "Decompose any KPI move into rate and mix effects across device, channel and geo, and recompute the total at a fixed mix. If the change under test caused the mix shift, weigh the aggregate too.",
    promptAvoid: "acting on blended changes without a segment-level mix check",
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
    term: "Overall evaluation criterion (OEC)",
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
    term: "Experiment guardrail metrics",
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
      "With positive delta meaning improvement, pass only if the 95% one-sided lower bound `delta − 1.645 × se` exceeds −margin",
      "Size the test so guardrails have power at their margins, not only the OEC at its MDE",
      "Trust guardrails such as SRM block the whole readout when they fire"
    ],
    implementationNotes: [
      "List each guardrail in the experiment spec with its direction (higher or lower is better) and its non-inferiority margin.",
      "Compute relative change and its standard error. Negate the change for lower-is-better metrics. Pass only if `delta - 1.645 * se > -margin`.",
      "During planning, check power to rule out the margin assuming zero true change; if it is too low, run longer or explicitly accept a wider margin.",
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
    promptRule: "Orient each effect so positive means improvement, test non-inferiority against a pre-registered margin with a one-sided lower bound, and never read a non-significant drop as safe.",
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
    term: "Sample ratio mismatch (SRM)",
    aka: ["SRM", "srm-chi-square", "traffic-split-bug", "traffic split mismatch", "unbalanced assignment"],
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
    relatedTerms: ["survivorship-bias", "network-effects-sutva", "data-observability-five-pillars", "semantic-drift-unchanged-schema", "ab-test-randomized-experiment"],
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
    term: "CUPED variance reduction",
    aka: ["CUPED", "pre-experiment-covariate", "variance-reduction", "pre-period covariate adjustment", "regression adjustment for A/B tests"],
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
    term: "Statistical power & minimum detectable effect",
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
    relatedTerms: ["twymans-law", "guardrail-metrics-experiment", "sequential-testing-always-valid", "ratio-metrics-delta-method", "ab-test-randomized-experiment"],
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
    term: "Optional stopping (peeking) & p-hacking",
    aka: ["peeking", "optional-stopping", "early-stopping-inflation", "p-hacking", "data dredging"],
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
    relatedTerms: ["twymans-law", "bayesian-vs-frequentist-ab", "aa-test-calibration", "type-i-vs-type-ii-error", "p-value"],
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
    term: "Sequential testing & always-valid p-values",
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
    term: "Multiple comparisons (Bonferroni & Benjamini-Hochberg)",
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
      "Bonferroni: each test at α/m (20 metrics: 0.0025); Holm's step-down keeps the same FWER guarantee with more power",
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
    relatedTerms: ["guardrail-metrics-experiment", "simpsons-paradox", "aa-test-calibration", "type-i-vs-type-ii-error", "p-value"],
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
    term: "Twyman's law (too-good-to-be-true results)",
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
    term: "Novelty & primacy effects",
    aka: ["novelty effect", "primacy effect", "change aversion", "learning effect", "newness bump"],
    domain: "statistics-experimentation-causal",
    short: "Users react to change itself: early lifts fade (novelty) or early dips recover (primacy), so short tests misjudge.",
    definition: "A novelty effect is an early treatment lift driven by curiosity about something new that decays as users get used to it; a primacy effect is the reverse, where experienced users resist a change at first and the treatment improves as they learn it. Either way the effect measured in the first days differs from the steady state, and a short test reports a cumulative average weighted toward those days. Plotting the treatment effect by days since first exposure, and comparing new with returning users, helps distinguish a transient reaction from a durable one.",
    voiceLineage: {
      primaryVoice: "Ron Kohavi · Experimentation",
      voiceId: "kohavi-pearl",
      traditionNote: "Reflects behavioral learning in online experiments, where the response to a change evolves with exposure, so the time profile of the treatment effect has to be measured rather than assumed constant."
    },
    typicalValues: [
      "At least two full weeks for changes users notice, longer while the effect by days since exposure is still trending",
      "Analyze by days since first exposure, not calendar date, so new entrants do not mask the decay",
      "New users can still experience novelty and learning. Their response need not predict returning users’ long-run response",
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
    term: "SUTVA violation & network interference",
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
    term: "Switchback experiment",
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
    term: "A/A test",
    aka: ["null experiment", "p-value uniformity check", "randomization audit", "experiment platform calibration"],
    domain: "statistics-experimentation-causal",
    short: "Test identical arms. Compare each metric's p-values and false positive rate with what its test predicts under the null.",
    definition: "An A/A test splits users into two arms that receive the same experience, so any significant difference is a false positive by construction. Run many of them, or replay random splits of historical data, and compare each metric's p-values with their expected null distribution. Exactly calibrated continuous tests give uniform p-values, while discrete or conservative tests can give fewer small p-values. More small p-values than expected can signal underestimated variance or systematic differences between arms (bad hashing, uneven bot filtering, a unit-of-analysis error), while too many large ones can signal overestimated variance.",
    voiceLineage: {
      primaryVoice: "Ron Kohavi · Experimentation",
      voiceId: "kohavi-pearl",
      traditionNote: "Comes from the experimentation-platform habit of testing the testing system itself, using the distribution of p-values under a known null as the calibration check for randomization, logging and variance formulas."
    },
    typicalValues: [
      "With uniform null p-values, about 5% of A/A tests flag at α = 0.05 and the ten-bin histogram is roughly flat",
      "For 1,000 independent p-values with a uniform null, the 5% Kolmogorov-Smirnov critical distance is about 1.36 / √1000 ≈ 0.043",
      "Replay offline A/A splits for every new metric, and run a live A/A whenever the assignment or logging path changes",
      "An A/A that shows SRM points at assignment or logging, not at the metric"
    ],
    implementationNotes: [
      "Replay many random user splits (for example 1,000 seeds of `abs(hash(user_id || '-' || seed)) % 2`) over a recent window and compute each metric's p-value with the production analysis code.",
      "Plot each histogram against its expected null distribution. Use `scipy.stats.kstest(pvals, 'uniform')` only for independent p-values expected to be uniform.",
      "For flagged metrics, compare the variance formula with the randomization unit; ratio metrics randomized by user need the delta method or user-level aggregation.",
      "Run a live A/A through the real assignment and logging path before trusting a new platform, SDK or app release."
    ],
    antiPatterns: [
      "Running one A/A test, seeing p > 0.05 and declaring the platform validated.",
      "Ignoring an A/A that comes back significant because the arms are identical anyway.",
      "Validating metrics with a simulation that bypasses the production assignment and logging code.",
      "Treating the test's expected false positive rate as a bug."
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
    promptRule: "Validate every experiment metric with many A/A splits through the production pipeline and check p-values against the test's null distribution.",
    promptAvoid: "single A/A runs as validation and simulations that bypass production code.",
    demoConfig: {
      archetype: "distribution-drift-lab",
      caption: "This example uses a uniform null reference (KS 0). Understate variance (slider at −1) and small p-values pile up, KS 0.122; overstate it and they pile near 1. For 1,000 independent runs, the usual 5% KS cutoff for uniformity is 0.043.",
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
    term: "Delta method for ratio metrics",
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
    term: "Bayesian vs. frequentist A/B testing",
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
    term: "Multi-armed bandit (exploration vs. exploitation)",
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
    term: "Causal DAG & structural causal model",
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
          explanation: "The backdoor path, where prior engagement leads to both email and purchase, is open, so engaged users' higher baseline is credited to the email."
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
    term: "Confounding & the backdoor criterion",
    aka: ["confounder", "backdoor adjustment", "omitted variable bias", "common-cause bias", "adjustment set"],
    domain: "statistics-experimentation-causal",
    short: "A common cause of treatment and outcome fakes or hides an effect until every backdoor path into the treatment is blocked.",
    definition: "A confounder is a common cause of the treatment and the outcome, so it opens a backdoor path that carries association with no causal content. The backdoor criterion says a set of variables identifies the effect if it blocks every path that enters the treatment through an incoming arrow and contains no descendant of the treatment. Adjusting for a measured set that meets the criterion by stratification, regression or weighting can recover the causal effect even when some common causes are unmeasured.",
    voiceLineage: {
      primaryVoice: "Judea Pearl · Causal Inference",
      voiceId: "kohavi-pearl",
      traditionNote: "Formalizes the long-standing epidemiological worry about confounding as a graph test, turning the question of what to control for into a check of which paths into the treatment are blocked."
    },
    typicalValues: [
      "A valid adjustment set blocks every backdoor path and includes no descendant of the treatment",
      "After weighting or matching, an absolute standardized mean difference below 0.1 per confounder is the usual balance bar",
      "If no measured set meets the backdoor criterion, switch to a design-based method; an E-value only shows sensitivity to unmeasured confounding"
    ],
    implementationNotes: [
      "List every path from treatment to outcome on the DAG and mark the ones that start with an arrow into the treatment.",
      "Pick the minimal set that blocks them (dagitty `adjustmentSets()` or DoWhy `identify_effect()`).",
      "Estimate with only that set, for example `smf.ols('converted ~ exposed + prior_sessions + tenure_band', df).fit()`.",
      "Check overlap: each stratum of the adjustment set needs both exposed and unexposed units.",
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
    relatedTerms: ["do-calculus-intervention", "mediator-vs-confounder", "collider-bias", "instrumental-variables", "self-selection-feature-usage"],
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
    term: "Collider bias (conditioning on a collider)",
    aka: ["Berkson's paradox", "Berkson bias", "conditioning on a common effect", "endogenous selection bias", "selection-induced correlation", "conditioning on success", "admission bias", "M-bias"],
    domain: "statistics-experimentation-causal",
    short: "Filtering on, or controlling for, a common effect of two variables manufactures a correlation between them.",
    definition: "A collider is a variable with two arrows pointing into it, and the path through it stays blocked until you condition on it. Filtering to it, stratifying on it or adding it as a control opens the path and manufactures an association between its causes, even when they are independent; conditioning on a descendant of the collider opens the path partially. Berkson's paradox is the common filtered-data case: closed-won deals need strong product fit or a strong champion, and hired candidates need great interviews or great experience, so inside the cohort one trait seems to substitute for the other. The false association is often negative, but not always.",
    voiceLineage: {
      primaryVoice: "Judea Pearl · Causal Inference",
      voiceId: "kohavi-pearl",
      traditionNote: "Follows from the d-separation rules of causal graphs, which show that conditioning can create dependence as well as remove it and so unify Berkson's hospital paradox with many selection biases as one structure."
    },
    typicalValues: ["Candidate colliders: any filter on an outcome or on something the treatment can affect, such as filed a ticket, answered a survey, won, retained, hired or approved", "Warning sign: a correlation that is near zero in the full population turns clearly non-zero after filtering, or an effect flips sign", "Illustration: product fit and champion strength correlate 0.00 across 900 opportunities but −0.36 across the 440 closed-won deals", "M-bias: a pre-treatment variable can still be a collider of two unobserved causes, so pre-treatment is necessary, not sufficient"],
    implementationNotes: ["Before adding a `WHERE` clause or control, ask which filter produced the data and whether the treatment, the outcome or the outcome's causes influence passing it.", "Draw the DAG: trait A and trait B both lead to selected, which makes the filter a collider.", "Estimate on the full assigned or eligible population, and recompute any cohort correlation on all opportunities, applicants or users before interpreting a trade-off.", "Define experiment triggers on events that happen before or independently of the variant, never on post-exposure behavior.", "When outcomes exist only for a selected subset (ratings, survey answers), model the selection, report bounds, or state the result as conditional on the filter."],
    antiPatterns: ["Analyzing only users who contacted support and concluding the new flow reduces churn.", "Concluding product fit matters less when a champion is strong, using closed-won deals only.", "Studying only funded startups or hired candidates and inferring trade-offs between traits, such as test scores against interview performance.", "Controlling for an engagement score that both the treatment and user intent drive.", "Restricting an experiment readout to users who reached a checkout step the variant itself changed."],
    triggerPhrases: ["among users who contacted support", "only looking at survey responders", "only closed won deals", "negative correlation among our best customers", "negative correlation that makes no sense", "effect flips when we filter", "trade-off between two traits", "berkson paradox in our data"],
    companionTerms: ["causal-dag-structural", "selection-bias-truncation", "survivorship-bias"],
    relatedTerms: ["mediator-vs-confounder", "confounding-backdoor-criterion", "simpsons-paradox", "do-calculus-intervention"],
    promptRule: "Never filter or control on a variable that the treatment, outcome or traits under study influence; estimate on the full assigned or eligible population, or model the selection.",
    promptAvoid: "effects or trade-offs read from outcome-filtered cohorts or from users who reached a post-treatment event.",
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
          explanation: "The only path, where new checkout and payment issues both lead to ticket and payment issues also lead to churn, is blocked at the collider, so randomization gives the right null."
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
    term: "Mediator vs. confounder (bad controls & post-treatment bias)",
    aka: ["bad control", "post-treatment bias", "post-treatment variable", "overcontrol bias", "controlling for a mediator", "included variable bias", "total vs direct effect", "mediation analysis"],
    domain: "statistics-experimentation-causal",
    short: "Adjust for confounders, never for variables the treatment changes: that blocks part of the effect or opens a collider path.",
    definition: "A confounder causes both treatment and outcome, so leaving it out biases the estimate; a mediator is caused by the treatment and carries part of its effect, so adjusting for it removes that part. Any variable the treatment can change, such as sessions, cart size or plan tier in a pricing test, is a bad control in a total-effect model. If an unmeasured cause drives both that variable and the outcome, conditioning on it also opens a collider path, and the coefficient is neither the total nor the direct effect. The same column can play either role depending on timing, so ask first whether it was determined before or after treatment.",
    voiceLineage: {
      primaryVoice: "Judea Pearl · Causal Inference",
      voiceId: "kohavi-pearl",
      traditionNote: "Draws on the graphical treatment of mediation, which separates total, controlled direct and natural indirect effects and shows that conditioning on an intermediate variable targets a different estimand rather than a more careful version of the same one."
    },
    typicalValues: ["Total effect: adjust for pre-treatment confounders; typical safe controls are pre-period spend, signup cohort and region", "Direct effect: adjust for the mediator plus every mediator–outcome confounder, a much stronger assumption; indirect share = (total − direct) / total", "Anything timestamped after exposure is suspect until a DAG shows it is not a descendant of the treatment", "In randomized tests, post-treatment controls can add bias and remove none; pre-period covariates (CUPED) are the safe way to cut variance"],
    implementationNotes: ["Decide the estimand first: launch decisions need the total effect; mechanism questions need mediation analysis.", "Draw the DAG and mark every candidate control as pre- or post-treatment before writing the model.", "Filter covariates by timestamp, for example `WHERE feature_ts < assignment_ts`, and report the estimate without post-treatment controls as primary.", "For mediation, use a dedicated estimator (the R `mediation` package or DoWhy natural direct and indirect effects), list the measured mediator–outcome confounders and state as an assumption that none are unmeasured.", "If you show the estimate with the mediator added, explain that a large drop points to mediation or collider bias and does not show the effect was spurious."],
    antiPatterns: ["Controlling for basket size or number of orders when measuring what a free-shipping offer does to repeat purchase or revenue.", "Reading the coefficient after adding the mediator as the effect and calling the difference confounding.", "Controlling for engagement during the test to make the arms more comparable.", "Matching users on post-launch plan tier in a pricing experiment.", "Treating every variable correlated with both treatment and outcome as a confounder."],
    triggerPhrases: ["should i control for engagement", "effect disappears when i add controls", "control for sessions in the regression", "should I add this covariate", "is basket size a confounder", "direct vs indirect effect", "how much of the lift goes through", "too many controls in the regression"],
    companionTerms: ["confounding-backdoor-criterion", "causal-dag-structural", "collider-bias"],
    relatedTerms: ["counterfactual-potential-outcomes", "do-calculus-intervention", "cuped-variance-reduction", "overall-evaluation-criterion", "front-door-criterion"],
    promptRule: "Adjust only for pre-treatment covariates when estimating a total effect; use formal mediation analysis if the direct effect is the question.",
    promptAvoid: "controlling for, or matching on, variables the treatment can change.",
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
          explanation: "Holding basket size fixed cuts the 2.0 pp indirect path and, because basket is a collider of offer and intent, opens the path where offer and intent both lead to basket and intent leads to repeat."
        }
      ]
    }
  },
  {
    slug: "do-calculus-intervention",
    term: "Do-calculus (observation vs. intervention)",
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
    term: "Counterfactuals & potential outcomes (ATE / CATE)",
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
    term: "Difference-in-differences (DiD) & parallel trends",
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
    term: "Propensity score matching & IPW",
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
    term: "Instrumental variables (IV)",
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
          explanation: "The path where motivation leads to both adopted and retained is open and motivation is unmeasured, so no regression on observed columns can close it."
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
    term: "Regression discontinuity design (RDD)",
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
    term: "Synthetic control method",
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
    term: "Regression to the mean",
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
    relatedTerms: ["regression-discontinuity", "selection-bias-truncation", "novelty-primacy-effects", "statistical-power-mde", "creative-fatigue-frequency-cap"],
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
    term: "Selection bias & sample truncation",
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
    relatedTerms: ["simpsons-paradox", "regression-to-the-mean", "cohort-retention", "mean-vs-median-skewed", "reverse-trial-vs-freemium-cohort"],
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
    term: "Mean vs. median",
    aka: ["trimmed mean", "winsorized mean", "skewed metric", "outlier-robust average", "heavy-tailed revenue"],
    domain: "statistics-experimentation-causal",
    short: "On skewed metrics a few large values drag the mean; medians and capped means describe the typical unit more stably.",
    definition: "Revenue, order value, session length and latency are right-skewed, so the mean is pulled by a small tail of very large values while the median barely moves. In experiments that tail also inflates variance, so a handful of big spenders can create or erase a significant mean difference. Capping (winsorizing) or trimming at a pre-chosen percentile can reduce variance but changes the target and can substantially bias the raw mean effect estimate, while quantile treatment effects answer a different question than the mean and need their own inference.",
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
      "Compute the cap on pooled data, for example `APPROX_QUANTILES(COALESCE(revenue, 0), 1000)[OFFSET(999)]` in BigQuery for the 99.9th percentile.",
      "Winsorize with `LEAST(COALESCE(revenue, 0), cap)` rather than deleting rows, so every user stays in the denominator.",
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
    relatedTerms: ["ratio-metrics-delta-method", "box-cox-variance-stabilization", "selection-bias-truncation", "overall-evaluation-criterion", "standard-deviation"],
    promptRule: "Report the median and a pre-registered capped mean beside the raw mean for skewed metrics, with the cap fixed before the readout.",
    promptAvoid: "raw means reported alone on heavy-tailed metrics and caps chosen after seeing results.",
    demoConfig: {
      archetype: "distribution-drift-lab",
      caption: "Inflate the top-spend tail to 1.0 and the mean shifts 72.0% (136.3% at 2.0), yet the $0 and $1–10 bars that hold the median barely move. Push right skew to 2 and the bulk moves too: a real shift, not a few big spenders.",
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
  },
  {
    slug: "cluster-randomized-experiment",
    term: "Cluster-randomized experiment & intracluster correlation",
    aka: ["cluster randomization", "intracluster correlation", "ICC", "design effect", "unit of randomization mismatch"],
    domain: "statistics-experimentation-causal",
    short: "Randomize stores or accounts and you must analyze at that level; correlation inflates variance.",
    definition: "When the unit of randomization is a store, market, classroom or B2B account, outcomes of people inside the same cluster are correlated, so the effective sample size is closer to the number of clusters than to the number of users. The variance inflation is the design effect, 1 + (m − 1) × ICC for clusters of size m, and even an ICC of 0.01 roughly doubles the variance once clusters hold 100 users. Analysis must happen at the cluster level or with cluster-robust standard errors, otherwise confidence intervals are far too narrow and false positives pile up.",
    voiceLineage: {
      primaryVoice: "Ron Kohavi · Experiment Design",
      voiceId: "kohavi-pearl",
      traditionNote: "Rooted in the experimentation rule that the analysis unit must match the randomization unit, which cluster-randomized trials in medicine and education formalized long before online A/B testing rediscovered it."
    },
    typicalValues: [
      "Design effect = 1 + (m − 1) × ICC: 100 users per cluster at ICC 0.05 inflates the variance 5.95×",
      "Power comes from the number of clusters, not users; with fewer than about 20 clusters per arm, prefer permutation inference",
      "Even small ICCs (0.01–0.05) matter once clusters hold hundreds of users"
    ],
    implementationNotes: [
      "Aggregate to one row per cluster (`GROUP BY store_id`) and test cluster means, or fit a mixed model with a random intercept per cluster.",
      "Otherwise use cluster-robust (sandwich) standard errors clustered on the randomization unit, never on `user_id`.",
      "Estimate the ICC from pre-period data and size the test on the effective sample size, n ÷ design effect.",
      "With few clusters, pair or stratify them on pre-period metrics and use a permutation test over cluster assignments."
    ],
    antiPatterns: [
      "Running a user-level t-test on a test randomized by store and reporting p = 0.001.",
      "Counting 2 million shoppers as the sample size when only 40 stores were randomized.",
      "Clustering standard errors on user_id when assignment happened at the account level."
    ],
    triggerPhrases: [
      "randomized by store",
      "randomized by account",
      "market-level test",
      "cluster randomized trial",
      "intracluster correlation",
      "design effect"
    ],
    companionTerms: ["ratio-metrics-delta-method", "statistical-power-mde", "network-effects-sutva"],
    relatedTerms: ["switchback-experiment", "permutation-randomization-test", "stratified-randomization", "aa-test-calibration", "central-limit-theorem"],
    promptRule: "Analyze at the randomization unit: aggregate to clusters or use cluster-robust SEs, and size the test on the number of clusters.",
    promptAvoid: "user-level tests on store-, market- or account-randomized experiments.",
    demoConfig: {
      archetype: "ab-stat-calculator",
      caption: "Read user as the randomized store and items as its shoppers. 50 shoppers per store at ICC 0.05 is a 3.45× design effect, so a shopper-level test calls A/A noise significant about 29% of the time.",
      calculatorId: "delta-method-ratio",
      sliders: [
        { id: "itemsPerUser", label: "Shoppers per randomized store (cluster size)", min: 1, max: 200, step: 1, defaultValue: 50 },
        { id: "icc", label: "Intracluster correlation (ICC)", min: 0, max: 0.2, step: 0.01, defaultValue: 0.05 }
      ],
      toggles: [{ id: "deltaMethod", label: "Cluster-robust variance (analyze by store)", defaultChecked: false }],
      verdictLabels: { pass: "False-positive rate at its nominal level", fail: "Shopper-level analysis: false positives inflated" }
    }
  },
  {
    slug: "triggered-analysis-dilution",
    term: "Triggered analysis",
    aka: ["trigger condition", "effect dilution", "diluted lift", "over-tracking"],
    domain: "statistics-experimentation-causal",
    short: "Analyze only users who reached the changed surface, then dilute the lift back to everyone.",
    definition: "Most experiments randomize every visitor, but a change to checkout or a settings page can only affect the minority who reach it, so including everyone else can add noise and dilute the measured lift toward zero. Triggered analysis restricts both arms to users who would have seen the difference, using counterfactual logging in control so the trigger condition is identical in each arm. For additive per-user outcomes with no effect outside the trigger, scale absolute changes by the triggered user share and relative lifts by the triggered share of baseline outcomes.",
    voiceLineage: {
      primaryVoice: "Ron Kohavi · Experiment Design",
      voiceId: "kohavi-pearl",
      traditionNote: "Comes from large-scale online experimentation practice, where trigger conditions and counterfactual logging became standard ways to recover power without losing the comparability randomization provides."
    },
    typicalValues: [
      "If 10% of randomized users trigger (p = 0.10), an all-user readout needs roughly 10× (1/p) the runtime when non-triggered users carry comparable background variance — and closer to 1× when non-triggered users are identically zero with low baseline mean",
      "Site-wide relative lift ≈ triggered relative lift × the triggered share of baseline outcome totals",
      "Run a separate SRM check on the triggered population; trigger bugs often show up only there"
    ],
    implementationNotes: [
      "Log the trigger in both arms: control records the moment it would have shown the new experience (counterfactual logging).",
      "Define the trigger on a pre-exposure condition, such as reaching checkout with an eligible cart, never on behavior the variant changes.",
      "Analyze triggered users from their first trigger onward and keep all of their later activity in the metric.",
      "Report the triggered effect and the diluted overall effect; launch decisions use the diluted number."
    ],
    antiPatterns: [
      "Analyzing all randomized users for a checkout change only 8% of them reached, then declaring no effect.",
      "Triggering only in treatment because control never renders the new component, which compares different populations.",
      "Presenting a +10% triggered lift as a +10% site-wide lift.",
      "Defining the trigger as clicked the new button, a post-treatment event."
    ],
    triggerPhrases: [
      "most users never saw the change",
      "only users who reached checkout",
      "lift is diluted",
      "triggered analysis",
      "counterfactual logging",
      "experiment underpowered for a small surface"
    ],
    companionTerms: ["statistical-power-mde", "sample-ratio-mismatch-srm", "overall-evaluation-criterion"],
    relatedTerms: ["intention-to-treat-vs-per-protocol", "collider-bias", "feature-flag-exposure-logging", "cuped-variance-reduction"],
    promptRule: "Restrict the analysis to users who triggered in either arm via counterfactual logging, then dilute the effect to the full population.",
    promptAvoid: "all-visitor readouts for small-surface changes and triggers defined on post-exposure behavior.",
    demoConfig: {
      archetype: "ab-stat-calculator",
      caption: "With 5% baseline conversion in both groups, the 10% who trigger account for 10% of conversions. A +10% lift there gives +1% overall, about 150 days at 20,000 users per arm daily. Set lift to 10% and traffic to 2,000 for about 16 days.",
      calculatorId: "sample-size-power",
      sliders: [
        { id: "mde", label: "Relative lift in the analyzed population", min: 0.5, max: 15, step: 0.5, defaultValue: 1, unit: "%" },
        { id: "dailyTraffic", label: "Users entering each arm per day", min: 1000, max: 40000, step: 1000, defaultValue: 20000 },
        { id: "baselineRate", label: "Baseline conversion", min: 1, max: 10, step: 0.5, defaultValue: 5, unit: "%" }
      ],
      verdictLabels: { pass: "Readable within the 28-day budget", fail: "Diluted: runtime blows the 28-day budget" }
    }
  },
  {
    slug: "intention-to-treat-vs-per-protocol",
    term: "Intention-to-treat vs. per-protocol",
    aka: ["intention to treat", "ITT", "per-protocol analysis", "as-treated analysis", "non-compliance"],
    domain: "statistics-experimentation-causal",
    short: "Analyze users as randomized; dropping non-compliers from treatment reintroduces selection bias.",
    definition: "Intention-to-treat compares everyone as they were assigned, whether or not they opened the email, installed the update or used the feature, so the comparison stays protected by randomization. Per-protocol and as-treated analyses drop or reclassify non-compliers, but compliance is itself a behavior that differs between engaged and disengaged users, so the remaining groups are no longer comparable. ITT answers the policy question of what happens when you ship the treatment, and when the effect of actually receiving it is needed, instrumental variables recover it for compliers without breaking randomization.",
    voiceLineage: {
      primaryVoice: "Ron Kohavi · Experiment Design",
      voiceId: "kohavi-pearl",
      traditionNote: "Inherited from clinical-trial methodology, where analyzing patients as randomized is the default safeguard against compliance-driven selection, and adopted by online experimentation for emails, nudges and opt-in features."
    },
    typicalValues: [
      "ITT effect ≈ complier effect × compliance rate when non-compliers are unaffected: a 30% open rate turns +5 pp into +1.5 pp",
      "Dropping non-compliers from one arm only shows up as a sample-ratio mismatch in the analyzed population",
      "Complier effect = ITT ÷ (take-up in treatment − take-up in control)"
    ],
    implementationNotes: [
      "Join outcomes to the assignment table, not to the exposure or email-open table.",
      "Keep every user in their assigned arm. Count confirmed inactivity as zero. Prespecify how to analyze unobserved outcomes.",
      "Run an SRM check on the analyzed population to catch filters that dropped users unevenly.",
      "If the complier effect matters, estimate it with assignment as the instrument (Wald or 2SLS) and label it LATE."
    ],
    antiPatterns: [
      "Comparing email openers in treatment against all of control and calling the gap the email's effect.",
      "Excluding treated users who never installed the update from an app-version experiment.",
      "Reclassifying users by what they actually received (as-treated) while keeping the randomized p-value."
    ],
    triggerPhrases: [
      "only users who opened the email",
      "exclude users who didn't use the feature",
      "per protocol",
      "intention to treat",
      "non-compliance in the experiment",
      "compare people who actually got it"
    ],
    companionTerms: ["local-average-treatment-effect", "instrumental-variables", "sample-ratio-mismatch-srm"],
    relatedTerms: ["triggered-analysis-dilution", "collider-bias", "selection-bias-truncation", "counterfactual-potential-outcomes"],
    promptRule: "Analyze every user by assigned arm (ITT); estimate complier effects only with assignment as an instrument.",
    promptAvoid: "filtering treatment to compliers or analyzing users by what they actually received.",
    demoConfig: {
      archetype: "ab-stat-calculator",
      caption: "As randomized (ITT), 20,000 users split 50/50 and the check passes. Per-protocol drops the 60% of treated users who never opened the email: set 14,000 users at a 28.6% treatment share and the split breaks.",
      calculatorId: "srm-chi-square",
      sliders: [
        { id: "treatmentShare", label: "Treatment share of analyzed users", min: 20, max: 60, step: 0.1, defaultValue: 50, unit: "%" },
        { id: "totalUsers", label: "Users in the analysis", min: 2000, max: 40000, step: 1000, defaultValue: 20000 }
      ],
      verdictLabels: { pass: "Analyzed split matches the 50/50 assignment", fail: "Analyzed population no longer matches randomization" }
    }
  },
  {
    slug: "carryover-effect-re-randomization",
    term: "Carryover effect & washout period",
    aka: ["carryover effect", "residual treatment effect", "washout period", "re-randomization", "learned behavior carryover"],
    domain: "statistics-experimentation-causal",
    short: "A previous arm's effect lingers into the next period; washouts and fresh randomization stop it.",
    definition: "In switchbacks, crossover designs and back-to-back experiments on the same users, the effect of an earlier condition does not stop when the assignment changes: drivers have repositioned, caches are warm and users have learned a new flow. That residual effect contaminates the next interval and biases its comparison toward or against the new arm. A washout period discarded after each switch, intervals several times longer than the carryover decay time, and fresh re-randomization of users between experiments keep one condition's effects out of the next.",
    voiceLineage: {
      primaryVoice: "Ron Kohavi · Experiment Design",
      voiceId: "kohavi-pearl",
      traditionNote: "Draws on crossover-trial design, where washout periods are standard, and on the online practice of re-randomizing users so a prior test's lingering effects cannot bias the next one."
    },
    typicalValues: [
      "A washout of 3–5 decay-time constants leaves 5% to under 1% of the residual effect",
      "Switchback intervals should be long relative to the system's reaction time (marketplace rebalancing, cache TTLs)",
      "Reusing the same hash salt across consecutive tests keeps the same users in treatment and stacks carryover"
    ],
    implementationNotes: [
      "Estimate carryover by comparing early and late portions of each interval after a switch; a decaying gap is the signature.",
      "Drop a pre-registered burn-in after every switch (`WHERE minutes_since_switch >= 30`).",
      "Change the hashing salt for every new experiment so assignments are independent of the previous test.",
      "In crossover designs, model period and sequence terms and test the period × treatment interaction."
    ],
    antiPatterns: [
      "Analyzing a switchback with 15-minute intervals when dispatch takes an hour to rebalance.",
      "Running test B on exactly the same treatment users as test A because the experiment reused the salt.",
      "Counting the first hours after every switch as clean treatment time."
    ],
    triggerPhrases: [
      "effect lingers after switching",
      "washout period",
      "carryover between intervals",
      "residual effect from the last test",
      "re-randomize users between experiments",
      "switchback burn-in"
    ],
    companionTerms: ["switchback-experiment", "novelty-primacy-effects", "aa-test-calibration"],
    relatedTerms: ["network-effects-sutva", "interaction-effect-overlapping-tests", "holdback-long-term-validation", "sequential-testing-always-valid"],
    promptRule: "Discard a pre-registered washout after every switch and re-randomize users with a fresh salt for each experiment.",
    promptAvoid: "counting post-switch residual time as clean and reusing assignments across consecutive tests.",
    demoConfig: {
      archetype: "curve-slider-sim",
      caption: "A −3% residual from the previous arm decays with a 2-day time constant, so a 7-day window reads +1.17% against a true +2%. The residual needs about 6.8 days to fade below 0.1%: that is the washout to discard.",
      xLabel: "Days since the arm switched",
      yLabel: "Measured lift (%)",
      xRange: [0, 14],
      yRange: [-6, 8],
      formulaId: "novelty-decay",
      sliders: [
        { id: "trueLift", label: "True effect of the new arm", min: -2, max: 4, step: 0.1, defaultValue: 2, unit: "%" },
        { id: "novelty", label: "Residual effect carried over from the previous arm", min: -4, max: 4, step: 0.1, defaultValue: -3, unit: "%" },
        { id: "decayDays", label: "Carryover decay time", min: 0.5, max: 5, step: 0.5, defaultValue: 2, unit: "days" },
        { id: "stopDay", label: "Measurement window", min: 1, max: 14, step: 1, defaultValue: 7, unit: "days" }
      ],
      readouts: [
        { id: "reportedAtStop", label: "Lift measured over the window", unit: "%" },
        { id: "biasAtStop", label: "Carryover bias", unit: "%" },
        { id: "daysToFade", label: "Washout needed", unit: "days" }
      ]
    }
  },
  {
    slug: "interaction-effect-overlapping-tests",
    term: "Experiment interactions",
    aka: ["experiment interaction", "overlapping experiments", "mutual exclusion layer", "orthogonal layers", "test collision"],
    domain: "statistics-experimentation-causal",
    short: "Concurrent tests are safe when orthogonal; tests colliding on one surface need exclusion layers.",
    definition: "Large experimentation platforms run many tests on the same users at once, which is safe when the tests touch different surfaces or their effects simply add, because orthogonal randomization spreads each test evenly across the other's arms. An interaction exists when the combined effect differs from the sum of the individual effects, typically because two tests change the same page element, ranking slot or price. Tests that can collide belong in a mutual-exclusion layer, and a 2×2 readout of suspicious pairs checks whether the interaction term is distinguishable from zero.",
    voiceLineage: {
      primaryVoice: "Ron Kohavi · Experiment Design",
      voiceId: "kohavi-pearl",
      traditionNote: "Reflects the layered, overlapping experiment infrastructure of online experimentation, where concurrency is the default and exclusion is reserved for tests that genuinely share a surface."
    },
    typicalValues: [
      "Interaction term = (AB − A − B + control), reported with its own confidence interval",
      "Interactions are rare between tests on different surfaces and concentrate on shared elements",
      "Exclusion costs traffic: two mutually exclusive tests each get only half of the users"
    ],
    implementationNotes: [
      "Tag every experiment with the surfaces and components it modifies, and block launches that overlap an active test on the same component.",
      "Put tests that edit the same element (hero, price, ranking slot) in one mutual-exclusion layer.",
      "Scan concurrent pairs that share users by regressing the metric on A, B and A × B.",
      "Use an independent hash salt per layer so assignments stay orthogonal across layers."
    ],
    antiPatterns: [
      "Running two pricing-page tests at once and crediting each with the joint lift.",
      "Putting every test in one exclusive layer and starving all of them of traffic.",
      "Assuming independence because the two tests have different owners."
    ],
    triggerPhrases: [
      "two experiments on the same page",
      "tests interacting",
      "overlapping a/b tests",
      "mutually exclusive experiments",
      "experiment collision",
      "concurrent tests on the same users"
    ],
    companionTerms: ["overall-evaluation-criterion", "multiple-testing-fdr-bonferroni", "sample-ratio-mismatch-srm"],
    relatedTerms: ["carryover-effect-re-randomization", "network-effects-sutva", "heterogeneous-treatment-effect-cate", "guardrail-metrics-experiment"],
    promptRule: "Check concurrent tests for shared surfaces; exclude colliding pairs and estimate the A × B interaction for overlapping ones.",
    promptAvoid: "crediting each overlapping test with a joint effect, or serializing every test by default.",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "Each cell is conversion for one combination of Test A (headline) and Test B (button). On different pages the effects add (interaction 0.00 pp); on the same hero the combined cell drops to 4.60%; an exclusion layer never serves it.",
      rowLabels: ["A: control headline", "A: new headline"],
      colLabels: ["B: control button", "B: new button"],
      colorScale: "sequential",
      modes: [
        {
          id: "orthogonal",
          label: "Orthogonal: different pages",
          cells: [
            [
              { value: 5.0, display: "5.00%", detail: "Neither change: the shared baseline" },
              { value: 5.2, display: "5.20%", detail: "Only the new checkout button: +0.20 pp" }
            ],
            [
              { value: 5.3, display: "5.30%", detail: "Only the new landing headline: +0.30 pp" },
              { value: 5.5, display: "5.50%", detail: "Both changes: +0.50 pp, exactly the sum of the two effects" }
            ]
          ],
          summaryReadout: { label: "Interaction term (AB − A − B + control)", value: "0.00 pp" }
        },
        {
          id: "collide",
          label: "Colliding: both edit the hero",
          cells: [
            [
              { value: 5.0, display: "5.00%", detail: "Neither change: the shared baseline" },
              { value: 5.2, display: "5.20%", detail: "New hero button alone: +0.20 pp" }
            ],
            [
              { value: 5.3, display: "5.30%", detail: "New hero headline alone: +0.30 pp" },
              { value: 4.6, display: "4.60%", detail: "Longer headline pushes the new button below the fold: −0.40 pp despite two winners", state: "warn" }
            ]
          ],
          summaryReadout: { label: "Interaction term (AB − A − B + control)", value: "−0.90 pp" }
        },
        {
          id: "exclusive",
          label: "Mutual-exclusion layer",
          cells: [
            [
              { value: 5.0, display: "5.00%", detail: "Control for both tests" },
              { value: 5.2, display: "5.20%", detail: "Users in the button test only" }
            ],
            [
              { value: 5.3, display: "5.30%", detail: "Users in the headline test only" },
              { value: 0, display: "—", detail: "Never served: no user is in both tests, so the collision cannot happen", state: "pruned" }
            ]
          ],
          summaryReadout: { label: "Interaction term (AB − A − B + control)", value: "not estimable: no user sees both" }
        }
      ]
    }
  },
  {
    slug: "stratified-randomization",
    term: "Stratified randomization & blocking",
    aka: ["stratified randomization", "blocking", "block randomization", "pre-stratification", "matched-pair randomization"],
    domain: "statistics-experimentation-causal",
    short: "Randomize within strata such as whale accounts to balance counts and reduce variance when strata predict outcomes.",
    definition: "Simple randomization balances covariates only on average, so with a few hundred B2B accounts or a handful of whales one arm can start with far more revenue than the other purely by chance. Stratified randomization sorts units into blocks on pre-period variables such as tier, region or prior spend and randomizes within each block, which helps balance stratum counts but can leave prior spend uneven within tiers. Weight within-stratum differences by stratum size and account for the strata in the standard error.",
    voiceLineage: {
      primaryVoice: "Ron Kohavi · Experiment Design",
      voiceId: "kohavi-pearl",
      traditionNote: "A classic design-of-experiments principle, blocking on known sources of variation and randomizing the rest, applied to online and B2B tests where a few large units dominate the metric."
    },
    typicalValues: [
      "Stratify on 2–4 strong pre-period predictors; leave room for both arms in each stratum",
      "Give the largest accounts their own stratum, or pair-match them, so each arm gets about half",
      "Variance reduction is roughly the share of outcome variance the strata explain"
    ],
    implementationNotes: [
      "Build strata from pre-period data only, for example `NTILE(4) OVER (ORDER BY prior_90d_revenue)` crossed with region, before launch.",
      "Randomize within each stratum with a seeded shuffle to split each block as evenly as possible.",
      "With equal treatment fractions across strata, the plain difference in means equals the stratified estimate. Use stratified standard errors.",
      "Check balance on pre-period metrics after assignment and report it with the results."
    ],
    antiPatterns: [
      "Randomizing 60 enterprise accounts with a coin flip and letting three whales land in treatment.",
      "Stratifying on a post-launch metric, which leaks the treatment into the design.",
      "Re-drawing the split until it looks balanced without accounting for the re-draws in the analysis."
    ],
    triggerPhrases: [
      "balance the arms",
      "whale accounts in one group",
      "stratify the randomization",
      "blocking on segment",
      "unlucky split",
      "b2b experiment with few accounts"
    ],
    companionTerms: ["cuped-variance-reduction", "cluster-randomized-experiment", "aa-test-calibration"],
    relatedTerms: ["power-law-heavy-tail-clt", "metric-sensitivity-variance", "statistical-power-mde", "customer-heterogeneity-whale"],
    promptRule: "Stratify randomization on strong pre-period predictors and include the strata in the analysis.",
    promptAvoid: "coin-flip assignment of a few heavy-tailed units and strata built from post-launch data.",
    demoConfig: {
      archetype: "distribution-drift-lab",
      caption: "Treatment's pre-period ARR mix against control's. An unlucky coin flip that drops extra whale accounts into treatment shifts its baseline before launch; balancing counts within ARR tiers limits this shift.",
      metricLabel: "Pre-period ARR per account",
      baselineBins: [40, 25, 15, 10, 7, 3],
      binLabels: ["<$10k", "$10–50k", "$50–100k", "$100–250k", "$250k–1M", "$1M+"],
      sliders: [
        { id: "tailInflate", label: "Extra whale accounts in treatment from an unlucky draw", min: 0, max: 1, step: 0.1, defaultValue: 0.5 }
      ],
      toggles: [{ id: "showReference", label: "Show control arm", defaultChecked: true }],
      statLabel: "Mean Shift %",
      alertThreshold: 5
    }
  },
  {
    slug: "non-inferiority-equivalence-test",
    term: "Non-inferiority & equivalence testing (TOST)",
    aka: ["non-inferiority test", "equivalence test", "TOST", "two one-sided tests", "non-inferiority margin"],
    domain: "statistics-experimentation-causal",
    short: "Prove no harm against a pre-set margin; a non-significant p-value is not evidence of safety.",
    definition: "Migrations, refactors and cost cuts are judged by whether they do no meaningful harm, but a non-significant difference only means the test could not detect harm, which an underpowered test guarantees. A non-inferiority test fixes a margin in advance, for example a 1% relative drop in conversion, and passes only when the lower confidence bound of the change sits above that margin. Equivalence testing with two one-sided tests (TOST) requires the whole interval to sit inside ±margin, and both need power calculated against the margin rather than against an expected lift.",
    voiceLineage: {
      primaryVoice: "Ron Kohavi · Experiment Design",
      voiceId: "kohavi-pearl",
      traditionNote: "Borrowed from pharmaceutical trial methodology for generics and new therapies, and used in online experimentation to make do-no-harm launches and guardrail checks explicit."
    },
    typicalValues: [
      "Set the margin from business tolerance, such as the largest conversion drop the cost saving still pays for",
      "A one-sided 95% lower bound (α = 5%) equals the lower end of a two-sided 90% interval",
      "Powering against a tight margin can need more traffic than detecting a typical win"
    ],
    implementationNotes: [
      "Pre-register the margin, metric and α before launch; never pick the margin after seeing the interval.",
      "Compute the one-sided lower bound, `delta - 1.645 * se` for α = 5%, and compare it to −margin.",
      "Size the test so a true zero effect yields a lower bound above −margin with 80% probability.",
      "For two-sided equivalence, run TOST and require both one-sided tests to reject."
    ],
    antiPatterns: [
      "Declaring a database migration safe because p = 0.34 on a two-day test.",
      "Choosing the margin after the readout so the interval fits inside it.",
      "Using a two-sided 95% interval for a one-sided claim without stating which α applies."
    ],
    triggerPhrases: [
      "prove it doesn't hurt",
      "no significant difference so it's safe",
      "non-inferiority",
      "equivalence test",
      "migration should be neutral",
      "do no harm launch"
    ],
    companionTerms: ["guardrail-metrics-experiment", "statistical-power-mde", "p-value-vs-effect-size"],
    relatedTerms: ["overall-evaluation-criterion", "bayesian-vs-frequentist-ab", "aa-test-calibration", "sequential-testing-always-valid", "null-hypothesis"],
    promptRule: "Judge neutral launches by a pre-registered non-inferiority margin against the one-sided lower bound, not by p > 0.05.",
    promptAvoid: "treating a non-significant result as proof of no harm.",
    demoConfig: {
      archetype: "ab-stat-calculator",
      caption: "Default is the naive rule: −0.5% with a 0.4% standard error gives p ≈ 0.21, so it ships. Switch to the margin and the one-sided 95% lower bound, −1.16%, breaches the −1% margin.",
      calculatorId: "non-inferiority",
      sliders: [
        { id: "observedDelta", label: "Observed relative change in conversion", min: -2, max: 1, step: 0.05, defaultValue: -0.5, unit: "%" },
        { id: "se", label: "Standard error of the change", min: 0.1, max: 1, step: 0.05, defaultValue: 0.4, unit: "%" },
        { id: "margin", label: "Non-inferiority margin", min: 0.25, max: 2, step: 0.25, defaultValue: 1, unit: "%" }
      ],
      toggles: [{ id: "nonInferiority", label: "Judge by the non-inferiority margin", defaultChecked: false }],
      verdictLabels: { pass: "Ships under the current rule", fail: "Blocked under the current rule" }
    }
  },
  {
    slug: "ramp-up-schedule-simpson-srm",
    term: "Ramp-up bias",
    aka: ["pooling ramp phases", "traffic ramp srm", "gradual rollout bias", "allocation change mid-test"],
    domain: "statistics-experimentation-causal",
    short: "Pooling 10/90 ramp days with 50/50 days lets calendar mix fake a lift and an SRM alarm.",
    definition: "Experiments are often ramped, running at 10% treatment for a few days before moving to 50/50, and the ramp days rarely look like the rest of the test because they fall on different weekdays, promotions or traffic sources. Pooling all days weights control toward the ramp period and treatment toward the full-split period, so any difference in baseline conversion between periods appears as a treatment effect, and the pooled split shows a sample-ratio mismatch. Analyze each allocation phase separately and combine with phase weights, or start the readout at the final allocation.",
    voiceLineage: {
      primaryVoice: "Ron Kohavi · Experiment Design",
      voiceId: "kohavi-pearl",
      traditionNote: "A Simpson's paradox specific to online experimentation, highlighted in controlled-experiment practice because ramp schedules make the treatment share vary over calendar time."
    },
    typicalValues: [
      "Every day whose split differs from the final allocation needs its own stratum in the analysis",
      "A pooled 38.6% / 61.4% split on a 50/50 plan is the SRM signature of mixed phases, not necessarily of a broken randomizer",
      "Run at least one full weekly cycle at the final allocation before the readout"
    ],
    implementationNotes: [
      "Record the allocation percentage per day and carry it as `ramp_phase` on the exposure table.",
      "Compute the effect within each phase and combine phases with traffic or inverse-variance weights.",
      "Run SRM checks per phase against that phase's planned split, not the pooled data against 50/50.",
      "Simplest valid option: start the analysis window when the final allocation begins."
    ],
    antiPatterns: [
      "Summing users and conversions across a 10% ramp and a 50/50 phase, then dividing.",
      "Filing an SRM alarm as a randomizer bug when it comes from planned ramp phases.",
      "Ramping on a promo weekend, running 50/50 on weekdays and pooling the two."
    ],
    triggerPhrases: [
      "ramped the experiment",
      "10 percent then 50 percent",
      "srm after ramp up",
      "pooled across ramp",
      "gradual rollout analysis",
      "treatment share changed mid test"
    ],
    companionTerms: ["simpsons-paradox", "sample-ratio-mismatch-srm"],
    relatedTerms: ["novelty-primacy-effects", "peeking-problem-p-hacking", "aa-test-calibration", "triggered-analysis-dilution"],
    promptRule: "Analyze ramp phases separately and combine them with phase weights, or start the readout at the final allocation.",
    promptAvoid: "pooling users and conversions across different allocation phases.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "Treatment has zero effect inside each phase. Pooling puts 90% of the high-converting promo traffic in control, so treatment reads −24.3% and the pooled 38.6% treated share trips an SRM alarm.",
      leftTable: {
        name: "exposures_by_phase",
        columns: ["phase", "days", "arm", "users", "conversions", "conv_rate"],
        rows: [
          ["ramp_10", "Fri–Sat promo", "control", 18000, 1440, "8.00%"],
          ["ramp_10", "Fri–Sat promo", "treatment", 2000, 160, "8.00%"],
          ["full_50", "Mon–Fri", "control", 25000, 1000, "4.00%"],
          ["full_50", "Mon–Fri", "treatment", 25000, 1000, "4.00%"]
        ]
      },
      modes: [
        {
          id: "pooled",
          label: "Pooled across phases",
          sqlSnippet: "SELECT arm,\n       SUM(users) AS users,\n       SUM(conversions) AS conversions,\n       SUM(conversions) * 1.0 / SUM(users) AS conv_rate\nFROM exposures_by_phase\nGROUP BY arm;",
          outputColumns: ["arm", "users", "conversions", "conv_rate"],
          outputRows: [
            ["control", 43000, 2440, "5.67%"],
            ["treatment", 27000, 1160, "4.30%"]
          ],
          status: "error",
          metricReadout: { label: "Relative lift (pooled)", value: "−24.3%", delta: "SRM: 38.6% treated vs 50% planned" },
          highlightRows: [1]
        },
        {
          id: "stratified",
          label: "Within phase, then weighted",
          sqlSnippet: "SELECT phase,\n       SUM(users) AS users,\n       SUM(CASE WHEN arm = 'treatment' THEN conversions END) * 1.0\n         / SUM(CASE WHEN arm = 'treatment' THEN users END)\n       - SUM(CASE WHEN arm = 'control' THEN conversions END) * 1.0\n         / SUM(CASE WHEN arm = 'control' THEN users END) AS diff,\n       SUM(users) * 1.0 / SUM(SUM(users)) OVER () AS weight\nFROM exposures_by_phase\nGROUP BY phase;",
          outputColumns: ["phase", "users", "treatment − control", "weight"],
          outputRows: [
            ["ramp_10", 20000, "0.00 pp", "0.29"],
            ["full_50", 50000, "0.00 pp", "0.71"]
          ],
          status: "ok",
          metricReadout: { label: "Phase-weighted lift", value: "0.0%" }
        },
        {
          id: "final",
          label: "Final allocation only",
          sqlSnippet: "SELECT arm,\n       SUM(users) AS users,\n       SUM(conversions) AS conversions,\n       SUM(conversions) * 1.0 / SUM(users) AS conv_rate\nFROM exposures_by_phase\nWHERE phase = 'full_50'\nGROUP BY arm;",
          outputColumns: ["arm", "users", "conversions", "conv_rate"],
          outputRows: [
            ["control", 25000, 1000, "4.00%"],
            ["treatment", 25000, 1000, "4.00%"]
          ],
          status: "ok",
          metricReadout: { label: "Relative lift (50/50 phase)", value: "0.0%", delta: "SRM check passes: 50.0% treated" }
        }
      ]
    }
  },
  {
    slug: "metric-sensitivity-variance",
    term: "Winsorization",
    aka: ["metric sensitivity", "outlier capping", "capped revenue metric", "metric variance"],
    domain: "statistics-experimentation-causal",
    short: "Cap heavy-tailed metrics at a pre-set percentile to gain power without changing who is counted.",
    definition: "Metric sensitivity is a metric's ability to detect real changes at a given sample size, and heavy-tailed metrics such as revenue per user carry so much variance that realistic effects stay invisible. Winsorizing caps every value above a pre-registered percentile at that percentile, keeping each user in the denominator while removing most of the variance that a few extreme users contribute. Capping changes the estimand slightly, from mean revenue to mean capped revenue, so the cap must be fixed before the readout, applied identically to both arms and reported next to the uncapped estimate.",
    voiceLineage: {
      primaryVoice: "Ron Kohavi · Experiment Design",
      voiceId: "kohavi-pearl",
      traditionNote: "Part of the online experimentation toolkit for building sensitive metrics, where capping, transformations and proxy metrics are weighed against how faithfully each tracks the business outcome."
    },
    typicalValues: [
      "Cap at the 99th or 99.9th percentile of pooled pre-period or both-arm data",
      "Measure the variance and MDE gain from capping on historical A/A replays before adopting it",
      "Deleting outliers instead of capping changes the population and biases the mean downward"
    ],
    implementationNotes: [
      "Compute the cap once on pooled data, for example `PERCENTILE_CONT(0.999) WITHIN GROUP (ORDER BY revenue)`.",
      "Apply `LEAST(revenue, cap)` to every user in both arms and never drop rows.",
      "Compare variance and minimum detectable effect for capped and raw metrics on historical A/A data.",
      "Report capped and uncapped estimates together so tail-driven effects stay visible."
    ],
    antiPatterns: [
      "Removing the top 1% of users from the analysis instead of capping their values.",
      "Computing the cap separately per arm, which lets the treatment move the cap.",
      "Tuning the percentile after seeing which one makes the result significant."
    ],
    triggerPhrases: [
      "revenue metric too noisy",
      "whales dominate the test",
      "winsorize revenue",
      "cap outliers",
      "metric not sensitive enough",
      "trim the top 1 percent"
    ],
    companionTerms: ["mean-vs-median-skewed", "cuped-variance-reduction", "statistical-power-mde"],
    relatedTerms: ["power-law-heavy-tail-clt", "overall-evaluation-criterion", "twymans-law", "bootstrap-confidence-interval"],
    promptRule: "Winsorize heavy-tailed metrics at a pre-registered pooled percentile for every user in both arms, and report the uncapped estimate too.",
    promptAvoid: "deleting outliers or choosing caps after the readout.",
    demoConfig: {
      archetype: "distribution-drift-lab",
      caption: "A few whale orders in one arm move its mean revenue while the bulk of users is unchanged: that tail is the variance capping removes. Deleting the top bins instead drags the mean the other way, a bias capping avoids.",
      metricLabel: "Revenue per user",
      baselineBins: [42, 20, 14, 10, 7, 4, 2, 1],
      binLabels: ["$0", "$1–10", "$10–25", "$25–50", "$50–100", "$100–250", "$250–1k", "$1k+"],
      sliders: [
        { id: "tailInflate", label: "Whale orders landing in one arm", min: 0, max: 2, step: 0.1, defaultValue: 0.8 },
        { id: "truncateAbove", label: "Top bins deleted (trimming, not capping)", min: 0, max: 3, step: 1, defaultValue: 0 }
      ],
      toggles: [{ id: "showReference", label: "Show the other arm", defaultChecked: true }],
      statLabel: "Mean Shift %",
      alertThreshold: 5
    }
  },
  {
    slug: "holdback-long-term-validation",
    term: "Long-term holdback (cumulative lift)",
    aka: ["long-term holdback", "universal holdout", "cumulative lift validation", "launch holdback", "holdback group"],
    domain: "statistics-experimentation-causal",
    short: "Keep a small group on the old experience for months to check whether shipped wins add up.",
    definition: "Each launched experiment reports its lift over a few weeks, but summing those lifts usually overstates the combined impact because of winner's curse, novelty that fades and wins that cannibalize each other. A long-term holdback keeps a small random slice of users, often 1–5%, on the pre-launch experience for a quarter or more, so the cumulative effect of everything shipped is measured directly. The gap between the summed experiment lifts and the holdback readout calibrates how much to discount future readouts.",
    voiceLineage: {
      primaryVoice: "Ron Kohavi · Experiment Design",
      voiceId: "kohavi-pearl",
      traditionNote: "Grounded in the online experimentation practice of validating a launch program's long-run value, because short tests measure the first weeks while the business cares about durable impact."
    },
    typicalValues: [
      "Holdback of 1–5% of traffic, kept for one to two quarters",
      "Expect the holdback lift to land below the sum of individual readouts; the ratio is your discount factor",
      "Document the scope: which launches the holdback excludes and which it receives"
    ],
    implementationNotes: [
      "Assign the holdback with a dedicated salt before any of the quarter's experiments launch.",
      "Gate every in-scope launch behind a flag that keeps holdback users on the old path.",
      "Read the holdback on the OEC and guardrails with CUPED, because the expected effect is small relative to noise.",
      "Publish summed lift against holdback lift each quarter and use the ratio to discount new readouts."
    ],
    antiPatterns: [
      "Reporting the sum of ten +1% experiment wins as +10% annual impact.",
      "Letting the holdback silently receive launches because a flag was forgotten.",
      "Ending the holdback after two weeks, which reproduces the novelty it is meant to outlast."
    ],
    triggerPhrases: [
      "do our wins add up",
      "sum of experiment lifts",
      "long term holdout",
      "universal holdback",
      "cumulative impact of launches",
      "did the gains decay"
    ],
    companionTerms: ["novelty-primacy-effects", "winner-curse-magnitude-error", "overall-evaluation-criterion"],
    relatedTerms: ["goodhart-surrogate-metric-drift", "carryover-effect-re-randomization", "cuped-variance-reduction", "holdout-ghost-ads"],
    promptRule: "Validate cumulative launch impact against a pre-assigned long-term holdback instead of summing experiment readouts.",
    promptAvoid: "adding up short-term experiment lifts as annual impact.",
    demoConfig: {
      archetype: "curve-slider-sim",
      caption: "Shipped wins carry a launch-time excess (novelty plus winner's curse) that decays. Read at day 14 the program reports about 9.6% against a durable 4% the holdback converges to; move the readout day out and watch the gap close.",
      xLabel: "Days since launch",
      yLabel: "Lift vs holdback (%)",
      xRange: [0, 180],
      yRange: [0, 16],
      formulaId: "novelty-decay",
      sliders: [
        { id: "trueLift", label: "Durable cumulative lift", min: 0, max: 10, step: 0.5, defaultValue: 4, unit: "%" },
        { id: "novelty", label: "Launch-time excess (novelty plus winner's curse)", min: 0, max: 10, step: 0.5, defaultValue: 7, unit: "%" },
        { id: "decayDays", label: "Decay time of the excess", min: 5, max: 60, step: 5, defaultValue: 30, unit: "days" },
        { id: "stopDay", label: "Readout day", min: 7, max: 175, step: 7, defaultValue: 14, unit: "days" }
      ],
      readouts: [
        { id: "reportedAtStop", label: "Lift reported at the readout", unit: "%" },
        { id: "steadyState", label: "Lift the holdback converges to", unit: "%" },
        { id: "biasAtStop", label: "Overstatement at the readout", unit: "%" }
      ]
    }
  },
  {
    slug: "bootstrap-confidence-interval",
    term: "Non-parametric bootstrap CI",
    aka: ["bootstrap", "bootstrap confidence interval", "percentile bootstrap", "BCa interval", "resampling"],
    domain: "statistics-experimentation-causal",
    short: "Resample your data with replacement to get intervals for medians, quantiles and messy ratios.",
    definition: "The non-parametric bootstrap estimates the sampling distribution of a statistic by resampling the observed data with replacement thousands of times and recomputing the statistic each time. It gives usable confidence intervals for medians, percentiles, trimmed means and complex ratios where no clean standard-error formula exists, or where normal-theory intervals assume a symmetry the data does not have. Resampling must respect the dependence structure, resampling users or clusters rather than events, and percentile or BCa intervals should replace the plain ±1.96 × SE interval when the bootstrap distribution is skewed.",
    voiceLineage: {
      primaryVoice: "Ron Kohavi · Inference & Uncertainty",
      voiceId: "kohavi-pearl",
      traditionNote: "Introduced by Bradley Efron as a computational replacement for analytic variance formulas, and widely used in online experimentation for quantile and ratio metrics randomized by user."
    },
    typicalValues: [
      "1,000–2,000 resamples for a standard error; 10,000 for tail percentiles or BCa intervals",
      "Resample the randomization unit (user, store), never individual events or sessions",
      "The bootstrap fails for extremes such as the maximum and for very small samples; use permutation or exact methods there"
    ],
    implementationNotes: [
      "Collapse to one row per randomization unit, then resample those rows with replacement within each arm.",
      "Recompute the full statistic per resample, including ratio numerators and denominators, instead of resampling precomputed per-user ratios.",
      "Use percentile or BCa intervals when the bootstrap distribution is skewed, and fix the random seed for reproducibility.",
      "In SQL, a Poisson bootstrap (weight each row by a Poisson(1) draw per replicate) parallelizes across the warehouse."
    ],
    antiPatterns: [
      "Resampling page views when users were randomized, which understates the interval.",
      "Reporting median ± 1.96 × bootstrap SE when the bootstrap distribution is visibly skewed.",
      "Running 50 resamples and quoting a 99% interval."
    ],
    triggerPhrases: [
      "confidence interval for the median",
      "bootstrap the metric",
      "no formula for the standard error",
      "ci for a percentile",
      "resample with replacement",
      "uncertainty on a ratio metric"
    ],
    companionTerms: ["ratio-metrics-delta-method", "mean-vs-median-skewed", "permutation-randomization-test"],
    relatedTerms: ["power-law-heavy-tail-clt", "metric-sensitivity-variance", "cluster-randomized-experiment", "bayesian-vs-frequentist-ab", "confidence-interval"],
    promptRule: "Bootstrap by resampling randomization units with replacement, and use percentile or BCa intervals when the distribution is skewed.",
    promptAvoid: "resampling events instead of units, and symmetric normal intervals on skewed bootstrap distributions.",
    demoConfig: {
      archetype: "distribution-drift-lab",
      caption: "Grey bars are the symmetric normal shape behind median ± 1.96 SE; colored bars are the bootstrap distribution. At the default skew of 1.5, KS against the normal is about 0.10: use percentile or BCa intervals.",
      metricLabel: "Bootstrap distribution of the median order value (SE units)",
      baselineBins: [1, 5, 15, 29, 29, 15, 5, 1],
      binLabels: ["≤ −3", "−3 to −2", "−2 to −1", "−1 to 0", "0 to 1", "1 to 2", "2 to 3", "≥ 3"],
      sliders: [
        { id: "skew", label: "Skew of the bootstrap distribution", min: -2, max: 3, step: 0.5, defaultValue: 1.5 },
        { id: "tailInflate", label: "Extra right-tail mass from large orders", min: 0, max: 1, step: 0.1, defaultValue: 0 }
      ],
      toggles: [{ id: "showReference", label: "Show the normal approximation", defaultChecked: true }],
      statLabel: "KS",
      alertThreshold: 0.05
    }
  },
  {
    slug: "permutation-randomization-test",
    term: "Exact permutation / randomization test",
    aka: ["permutation test", "randomization test", "randomization inference", "Fisher randomization test", "exact p-value"],
    domain: "statistics-experimentation-causal",
    short: "Get valid p-values with few units by reshuffling labels over the possible assignments.",
    definition: "A randomization test computes the p-value by re-running the treatment assignment many times, or exhaustively, under the null of no effect for any unit, and asking how often a reshuffled difference is as extreme as the observed one. Because the reference distribution comes from the actual assignment mechanism rather than from asymptotic normality, full enumeration gives an exact p-value even with 12 geo markets or 20 stores. It also respects the design: permute within strata or pairs, or move whole clusters when clusters were randomized.",
    voiceLineage: {
      primaryVoice: "Ron Kohavi · Inference & Uncertainty",
      voiceId: "kohavi-pearl",
      traditionNote: "Goes back to Fisher's framing of randomization as the basis of inference, and is the standard tool in geo experiments and cluster designs where independent units are few."
    },
    typicalValues: [
      "6 treated of 12 markets gives C(12, 6) = 924 assignments, so the smallest two-sided p is 2 ÷ 924 ≈ 0.002",
      "With fewer than about 20–30 units, prefer exact or Monte-Carlo permutation p-values over z- or t-tests",
      "10,000 random reshuffles pin a p-value near 0.05 to within about ±0.004"
    ],
    implementationNotes: [
      "Compute the observed statistic, then recompute it for every assignment (or 10,000 random ones) that the original design could have produced.",
      "Permute within strata or pairs when assignment was stratified, and permute whole clusters when it was clustered.",
      "For all equally likely assignments including the observed one, use p = count at least as extreme ÷ total. For random reshuffles, add 1 to both counts.",
      "Invert the test over a grid of constant effects to get a confidence interval."
    ],
    antiPatterns: [
      "Running a z-test on 6 versus 6 geo markets and quoting p = 0.03.",
      "Shuffling individual users when markets were the randomized unit.",
      "Permuting freely across strata in a stratified design."
    ],
    triggerPhrases: [
      "only 12 markets",
      "small number of geos",
      "exact p-value",
      "permutation test",
      "randomization inference",
      "too few units for a t-test"
    ],
    companionTerms: ["cluster-randomized-experiment", "stratified-randomization", "synthetic-control"],
    relatedTerms: ["bootstrap-confidence-interval", "aa-test-calibration", "incrementality-geo-lift", "switchback-experiment", "null-hypothesis"],
    promptRule: "With few randomized units, compute p-values by permuting assignments exactly as the design randomized them.",
    promptAvoid: "asymptotic z-tests on a handful of markets or stores.",
    demoConfig: {
      archetype: "distribution-drift-lab",
      caption: "Grey is the z-approximation; colored is that curve widened by the slider to illustrate a small-sample null. For 6 of 12 markets, compute the exact null from all 924 assignments. Spread 1.15 already fails the KS check.",
      metricLabel: "Null distribution of treated − control (SE units)",
      baselineBins: [0.2, 6, 61, 242, 383, 242, 61, 6, 0.2],
      binLabels: ["≤ −3.5", "−3.5 to −2.5", "−2.5 to −1.5", "−1.5 to −0.5", "−0.5 to 0.5", "0.5 to 1.5", "1.5 to 2.5", "2.5 to 3.5", "≥ 3.5"],
      sliders: [
        { id: "spread", label: "Illustrative null spread relative to the z-approximation", min: 1, max: 1.6, step: 0.05, defaultValue: 1.15 }
      ],
      toggles: [{ id: "showReference", label: "Show the z-approximation", defaultChecked: true }],
      statLabel: "KS",
      alertThreshold: 0.03
    }
  },
  {
    slug: "p-value-vs-effect-size",
    term: "Statistical vs. practical significance",
    aka: ["practical significance", "effect size", "minimum worthwhile effect", "significant but negligible", "clinical significance"],
    domain: "statistics-experimentation-causal",
    short: "A tiny p-value says the data are hard to reconcile with no effect, not that the effect is big enough to matter.",
    definition: "A p-value measures how surprising the data would be if there were no effect, and with tens of millions of users even a commercially negligible +0.02 pp lift can reach statistical significance. Practical significance asks whether the estimated effect, and especially its plausible range, clears a threshold that justifies the cost of shipping and maintaining the change. Decisions should compare the confidence interval to a pre-declared minimum worthwhile effect, so a significant but negligible result is not shipped and a non-significant but promising one is not declared dead.",
    voiceLineage: {
      primaryVoice: "Ron Kohavi · Inference & Uncertainty",
      voiceId: "kohavi-pearl",
      traditionNote: "Echoes a long statistical critique of null-hypothesis significance testing, made operational in online experimentation by pairing every readout with a practical-significance boundary."
    },
    typicalValues: [
      "Declare a minimum worthwhile effect per metric before launch, from the cost of building and maintaining the change",
      "Ship when the whole interval clears the practical threshold; investigate when it straddles it",
      "A +0.05% relative lift on a 5% conversion rate is only 0.0025 pp absolute"
    ],
    implementationNotes: [
      "Report the effect with its confidence interval, in absolute and relative units, next to every p-value.",
      "Pre-register a practical-significance threshold per metric and plot the interval against it.",
      "Translate the effect into business units, such as incremental orders or margin per quarter, before deciding.",
      "Treat significant-but-negligible results as neutral unless the change is free to keep."
    ],
    antiPatterns: [
      "Celebrating p = 0.0001 on a +0.02% lift that costs more to maintain than it earns.",
      "Ranking experiments by p-value instead of by effect size and business value.",
      "Calling a test a failure at p = 0.08 when most of the interval sits above the worthwhile effect."
    ],
    triggerPhrases: [
      "highly significant but tiny",
      "p value is really small",
      "is this lift meaningful",
      "statistically significant result",
      "effect size",
      "practical significance"
    ],
    companionTerms: ["statistical-power-mde", "overall-evaluation-criterion", "non-inferiority-equivalence-test"],
    relatedTerms: ["winner-curse-magnitude-error", "bayesian-vs-frequentist-ab", "multiple-testing-fdr-bonferroni", "twymans-law", "confidence-interval"],
    promptRule: "Report effect sizes with intervals against a pre-declared minimum worthwhile effect; never decide on the p-value alone.",
    promptAvoid: "shipping significant-but-negligible effects or ranking tests by p-value.",
    demoConfig: {
      archetype: "ab-stat-calculator",
      caption: "20 million visitors per arm: 5.00% against 5.02%. With a flat prior P(B > A) ≈ 99.8%, the Bayesian twin of a one-sided p ≈ 0.002, yet the lift is +0.02 pp. Certainty about the sign says nothing about worth.",
      calculatorId: "bayesian-beta-update",
      sliders: [
        { id: "visitorsA", label: "Visitors in control", min: 10000000, max: 30000000, step: 1000000, defaultValue: 20000000 },
        { id: "conversionsA", label: "Control conversions", min: 500000, max: 1500000, step: 1000, defaultValue: 1000000 },
        { id: "visitorsB", label: "Visitors in treatment", min: 10000000, max: 30000000, step: 1000000, defaultValue: 20000000 },
        { id: "conversionsB", label: "Treatment conversions", min: 500000, max: 1500000, step: 1000, defaultValue: 1004000 }
      ],
      verdictLabels: { pass: "Statistically clear, but ask whether the lift is worth shipping", fail: "Not yet distinguishable from zero" }
    }
  },
  {
    slug: "winner-curse-magnitude-error",
    term: "Winner's curse (Type M / Type S error)",
    aka: ["winner's curse", "type m error", "type s error", "exaggeration ratio", "significance filter"],
    domain: "statistics-experimentation-causal",
    short: "Significant wins from underpowered tests overstate the true lift, often by 2× or more.",
    definition: "When a test has low power, only estimates that happen to land far from zero cross the significance threshold, so the wins that get reported are systematically inflated, a Type M (magnitude) error. At very low power some significant results even have the wrong sign, a Type S error. The fix is to power tests properly, shrink or discount readouts from low-powered tests, and confirm shipped effects with replications or holdbacks instead of treating the significant estimate as the true lift.",
    voiceLineage: {
      primaryVoice: "Ron Kohavi · Inference & Uncertainty",
      voiceId: "kohavi-pearl",
      traditionNote: "Formalized by Andrew Gelman and John Carlin as Type M and Type S errors, and central to online experimentation discussions of why summed experiment wins rarely materialize."
    },
    typicalValues: [
      "Expected exaggeration of significant estimates at α = 5%: about 1.1× at 80% power, 1.4× at 50%, 2.3× at 20%",
      "Discount or replicate readouts from tests powered below 50% before planning around the number",
      "Type S risk becomes material only at very low power, around 10% or less"
    ],
    implementationNotes: [
      "Run a design analysis: given a plausible true effect from past tests, compute power, expected exaggeration and the Type S rate.",
      "Shrink low-powered readouts toward the historical distribution of effects (empirical Bayes) before forecasting impact.",
      "Replicate surprising wins, or confirm them in a long-term holdback, before adding them to roadmaps.",
      "Size tests on realistic effect sizes from your own experiment history, not on hoped-for lifts."
    ],
    antiPatterns: [
      "Forecasting annual revenue from the point estimate of a barely significant, underpowered test.",
      "Concluding a test was well powered because it came out significant.",
      "Summing significant lifts across a program without any shrinkage."
    ],
    triggerPhrases: [
      "lift was smaller after launch",
      "result didn't replicate",
      "winner's curse",
      "overestimated lift",
      "underpowered test but significant",
      "why did the win shrink"
    ],
    companionTerms: ["statistical-power-mde", "hierarchical-bayesian-shrinkage", "holdback-long-term-validation"],
    relatedTerms: ["p-value-vs-effect-size", "regression-to-the-mean", "twymans-law", "bayesian-vs-frequentist-ab"],
    promptRule: "Treat significant estimates from underpowered tests as inflated: shrink, replicate or validate them before forecasting.",
    promptAvoid: "taking the point estimate of a low-powered significant test as the true lift.",
    demoConfig: {
      archetype: "distribution-drift-lab",
      caption: "Estimates from many tests of a true +1% lift with a 1.5% standard error. Drop the 6 non-significant bins and the survivors average about +3.3%, a 3.3× exaggeration (Mean Shift here is measured on bin positions).",
      metricLabel: "Estimated lift across underpowered tests (true lift +1%)",
      baselineBins: [3, 13.5, 41, 80, 100, 80, 41, 13.5, 3],
      binLabels: ["−3%", "−2%", "−1%", "0%", "+1%", "+2%", "+3%", "+4%", "+5%"],
      sliders: [
        { id: "truncateBelow", label: "Bins dropped as not significant", min: 0, max: 6, step: 1, defaultValue: 0 },
        { id: "spread", label: "Noise of each estimate (lower power to the right)", min: 0.6, max: 1.6, step: 0.1, defaultValue: 1 }
      ],
      toggles: [{ id: "showReference", label: "Show all estimates", defaultChecked: true }],
      statLabel: "Mean Shift %",
      alertThreshold: 10
    }
  },
  {
    slug: "hierarchical-bayesian-shrinkage",
    term: "Hierarchical empirical Bayes shrinkage",
    aka: ["empirical bayes", "shrinkage estimator", "partial pooling", "james-stein estimator", "beta-binomial prior"],
    domain: "statistics-experimentation-causal",
    short: "Pull noisy small-segment estimates toward the overall mean so 3-of-5 doesn't rank first.",
    definition: "Rankings of segments, stores, creatives or SKUs by raw rate are dominated by the smallest groups, because a segment with 3 conversions in 5 visits shows a 60% rate that is mostly noise. Hierarchical or empirical Bayes models treat each group's true rate as a draw from a shared distribution estimated from all groups, and report a posterior that blends the group's own data with the global mean in proportion to how much data it has. Large groups barely move, small groups shrink heavily, and the shrunk estimates predict future performance better than raw rates.",
    voiceLineage: {
      primaryVoice: "Ron Kohavi · Inference & Uncertainty",
      voiceId: "kohavi-pearl",
      traditionNote: "Rooted in the James-Stein result and empirical Bayes methods, and used across experimentation and analytics to stabilize per-segment effects, rates and rankings."
    },
    typicalValues: [
      "Beta-binomial posterior rate = (conversions + α) ÷ (visits + α + β), with α and β fit across all groups",
      "Weight on a group's own data = n ÷ (n + k), where k = within-group variance ÷ between-group variance",
      "Rank on the posterior mean or a lower credible bound, never on the raw rate"
    ],
    implementationNotes: [
      "Fit the prior from all groups (method of moments or beta-binomial maximum likelihood) and store α and β.",
      "Compute posterior means in SQL as `(conversions + a) / (visits + a + b)` joined to the fitted prior.",
      "For per-segment treatment effects, fit a multilevel model with segment random effects instead of separate regressions.",
      "Validate by checking that shrunk estimates predict a later period better than raw rates."
    ],
    antiPatterns: [
      "Ranking creatives by click-through rate and promoting one with 2 clicks in 4 impressions.",
      "Running a separate significance test per segment and headlining the biggest raw effect.",
      "Using a flat Beta(1, 1) prior for every group when hundreds of groups are available to learn the prior."
    ],
    triggerPhrases: [
      "small segments rank highest",
      "top performers have tiny samples",
      "rank stores by conversion rate",
      "empirical bayes",
      "shrink the estimates",
      "noisy segment-level results"
    ],
    companionTerms: ["regression-to-the-mean", "heterogeneous-treatment-effect-cate", "bayesian-vs-frequentist-ab"],
    relatedTerms: ["winner-curse-magnitude-error", "multiple-testing-fdr-bonferroni", "simpsons-paradox", "customer-heterogeneity-whale"],
    promptRule: "Rank and report group-level rates or effects on empirical Bayes posteriors that shrink small groups toward the global mean.",
    promptAvoid: "ranking groups on raw rates from tiny samples.",
    demoConfig: {
      archetype: "curve-slider-sim",
      caption: "Segments whose raw rate sits above z = 2 average a raw z of 2.37. With only 30% of their spread being real signal, the shrunk estimate is 0.71: most of the apparent outperformance was noise, and a retest would show it.",
      xLabel: "Raw segment estimate (z vs the global mean)",
      yLabel: "Shrunk estimate (z)",
      xRange: [-3, 3],
      yRange: [-3, 3],
      formulaId: "regression-to-mean",
      sliders: [
        { id: "reliability", label: "Weight on the segment's own data, n ÷ (n + k)", min: 0.05, max: 1, step: 0.05, defaultValue: 0.3 },
        { id: "selectZ", label: "Ranking cutoff: segments above this raw z", min: 0, max: 3, step: 0.1, defaultValue: 2 }
      ],
      readouts: [
        { id: "groupMeanAtSelection", label: "Raw mean of top-ranked segments", unit: "z" },
        { id: "groupMeanAtRetest", label: "Shrunk estimate of the same segments", unit: "z" },
        { id: "phantomChange", label: "Noise removed by shrinkage", unit: "z" }
      ]
    }
  },
  {
    slug: "cupac-ml-variance-reduction",
    term: "CUPAC (ML-predicted pre-experiment covariate)",
    aka: ["CUPAC", "ML-based variance reduction", "control using predictions as covariates", "prediction-adjusted CUPED", "machine-learning covariate adjustment"],
    domain: "statistics-experimentation-causal",
    short: "CUPED with an ML prediction as the covariate. A stronger correlation with the outcome cuts more variance.",
    definition: "CUPAC replaces CUPED's single pre-period covariate with the prediction of a machine-learning model trained on many pre-experiment features, such as past visits, tenure, device and prior spend. Because variance reduction scales with the squared correlation between covariate and outcome, a prediction correlating 0.8 with the outcome removes 64% of the variance, against 36% for a raw pre-period metric correlating 0.6. With the model and features fixed before assignment, a fixed θ gives an unbiased estimate. Estimating θ from the experiment can introduce small-sample bias.",
    voiceLineage: {
      primaryVoice: "Ron Kohavi · Inference & Uncertainty",
      voiceId: "kohavi-pearl",
      traditionNote: "Grew out of marketplace experimentation teams extending CUPED, and keeps the controlled-experiment guarantee that adjustment uses only pre-treatment information."
    },
    typicalValues: [
      "Variance kept = 1 − ρ², so moving from ρ = 0.6 to ρ = 0.8 cuts the variance kept from 64% to 36%",
      "Train on a pre-period window that ends before the experiment starts",
      "Features must be pre-assignment only; features affected by treatment can bias the effect estimate"
    ],
    implementationNotes: [
      "Train a model, for example gradient-boosted trees, to predict the outcome metric from pre-period features on historical users.",
      "Score every experiment user with features frozen at assignment time and store the prediction as the covariate.",
      "Apply the standard CUPED adjustment with θ = cov(Y, Ŷ) ÷ var(Ŷ) pooled across arms.",
      "Compare adjusted and raw metric variance on A/A data to confirm the gain."
    ],
    antiPatterns: [
      "Including features logged after assignment, such as sessions during the test, in the prediction model.",
      "Training the model on the experiment period itself.",
      "Centering predictions at each arm's own mean, which cancels the adjustment."
    ],
    triggerPhrases: [
      "cupac",
      "ml covariate for variance reduction",
      "better than cuped",
      "use a model to reduce variance",
      "predicted outcome as covariate",
      "speed up experiments with machine learning"
    ],
    companionTerms: ["cuped-variance-reduction", "statistical-power-mde", "data-leakage"],
    relatedTerms: ["double-machine-learning-dml", "stratified-randomization", "feature-store-point-in-time", "metric-sensitivity-variance"],
    promptRule: "Use an ML prediction built only from pre-assignment features as the CUPED covariate, with θ pooled across arms.",
    promptAvoid: "post-exposure features or experiment-period training data in the covariate model.",
    demoConfig: {
      archetype: "ab-stat-calculator",
      caption: "CUPAC runs the CUPED estimator with an ML prediction as the covariate. At ρ = 0.8 it keeps 36% of the variance, 14,400 users per variant instead of 40,000; slide ρ to 0.6, a weaker single-metric covariate, to compare.",
      calculatorId: "cuped-variance",
      sliders: [
        { id: "rho", label: "Correlation of the ML prediction with the outcome", min: 0, max: 0.95, step: 0.05, defaultValue: 0.8 },
        { id: "baselineN", label: "Unadjusted users per variant", min: 5000, max: 100000, step: 5000, defaultValue: 40000 }
      ],
      toggles: [{ id: "enableCuped", label: "Apply the CUPAC adjustment", defaultChecked: true }],
      verdictLabels: { pass: "Meaningful variance reduction", fail: "Little or no variance reduction" }
    }
  },
  {
    slug: "contextual-bandit-exploration",
    term: "Contextual bandit & Thompson sampling",
    aka: ["contextual bandit", "personalized allocation", "explore-exploit", "LinUCB", "propensity logging"],
    domain: "statistics-experimentation-causal",
    short: "Allocate traffic per context to the likely-best arm, logging propensities for offline evaluation.",
    definition: "A contextual bandit chooses an action for each user, such as which offer or ranking to show, based on their features, and updates its policy as rewards arrive, trading exploration of uncertain actions against exploitation of the best-known one. Thompson sampling draws from each action's posterior reward and plays the highest draw, so allocation shifts toward winners at the rate the evidence supports. Unlike an A/B test it optimizes cumulative reward rather than estimating one clean effect, so every decision's propensity must be logged to evaluate new policies offline with inverse propensity scoring.",
    voiceLineage: {
      primaryVoice: "Ron Kohavi · Inference & Uncertainty",
      voiceId: "kohavi-pearl",
      traditionNote: "Sits where online experimentation meets reinforcement learning, borrowing causal-inference reweighting to evaluate policies from logged, non-uniform decisions."
    },
    typicalValues: [
      "Keep an exploration floor, such as a 5% minimum propensity per eligible arm, so offline evaluation stays possible",
      "Log the propensity of the chosen action with every decision; without it IPS evaluation is impossible",
      "Prefer an A/B test when you need a durable effect estimate or the outcome arrives weeks later"
    ],
    implementationNotes: [
      "Log context, action, propensity and reward for every decision in an append-only table.",
      "Start with Thompson sampling on a Bayesian linear or logistic reward model per action.",
      "Evaluate a candidate policy offline with IPS or doubly robust estimators on the logs before deploying it.",
      "Reserve a small uniformly random slice of traffic as a clean benchmark."
    ],
    antiPatterns: [
      "Reading the bandit's per-arm conversion rates as unbiased treatment effects.",
      "Discarding propensities, then trying to evaluate a new policy from the logs.",
      "Running a bandit on an outcome measured weeks later, so the policy learns from stale rewards."
    ],
    triggerPhrases: [
      "personalize which offer to show",
      "explore exploit",
      "thompson sampling",
      "contextual bandit",
      "auto-allocate traffic to the winner",
      "offline policy evaluation"
    ],
    companionTerms: ["multi-armed-bandit", "inverse-probability-weighting-ipw", "bayesian-vs-frequentist-ab"],
    relatedTerms: ["heterogeneous-treatment-effect-cate", "feedback-loop-selection-bias", "overall-evaluation-criterion", "positivity-common-support"],
    promptRule: "Use a bandit to maximize cumulative reward, log every decision's propensity, and evaluate new policies offline with IPS.",
    promptAvoid: "reading adaptive-allocation logs as clean A/B effects or dropping propensities.",
    demoConfig: {
      archetype: "curve-slider-sim",
      caption: "When the best arm per context beats the rest by 25% (1.25 pp), an 80k-user A/B then ship loses 500 conversions by 200k users, ε-greedy 125 and the Thompson rate about 107. Shrink the lift and the A/B catches up.",
      xLabel: "Users seen (thousands)",
      yLabel: "Cumulative conversions lost",
      xRange: [1, 200],
      yRange: [0, 800],
      formulaId: "bandit-regret",
      sliders: [
        { id: "lift", label: "Best arm's relative lift within a context", min: 5, max: 30, step: 1, defaultValue: 25, unit: "%" },
        { id: "testN", label: "A/B test length", min: 10, max: 150, step: 10, defaultValue: 80, unit: "k" },
        { id: "epsilon", label: "ε-greedy exploration share", min: 0, max: 30, step: 1, defaultValue: 10, unit: "%" }
      ],
      readouts: [
        { id: "abRegret", label: "Fixed A/B, then ship" },
        { id: "epsRegret", label: "ε-greedy" },
        { id: "tsRegret", label: "Thompson sampling rate" }
      ]
    }
  },
  {
    slug: "power-law-heavy-tail-clt",
    term: "Heavy-tailed distributions",
    aka: ["heavy tails", "power law distribution", "central limit theorem failure", "fat-tailed metric", "whale-driven variance"],
    domain: "statistics-experimentation-causal",
    short: "When a few whales dominate, sample means converge slowly and normal intervals mislead.",
    definition: "The central limit theorem promises approximately normal sample means only when the variance is finite and the sample is large relative to the tail, and power-law revenue, contract values or order sizes violate that in practice. With a tail exponent near 2, a single enterprise contract can swing the mean of 10,000 accounts, the sampling distribution stays skewed, and nominal 95% intervals cover far less often than advertised. Detect it by checking what share of the total the top 0.1% of units holds and by measuring skewness, then cap, transform, stratify or switch to quantile or rank-based metrics.",
    voiceLineage: {
      primaryVoice: "Ron Kohavi · Inference & Uncertainty",
      voiceId: "kohavi-pearl",
      traditionNote: "Draws on heavy-tail statistics and on the controlled-experiment habit of checking which users drive a metric before trusting a normal-theory interval."
    },
    typicalValues: [
      "Controlled-experiment rule of thumb: the normal approximation needs about 355 × skewness² units",
      "A Pareto tail exponent α ≤ 2 means the variance does not exist, so no sample size rescues the t-test",
      "If the top 0.1% of units hold a double-digit share of the total, a handful of units decides the readout"
    ],
    implementationNotes: [
      "Inspect the tail: share of the total held by the top 0.1% and 1% of units, plus a log-log survival plot.",
      "Compute skewness per metric and flag metrics whose sample size falls short of 355 × skewness².",
      "Cap at a pre-registered percentile, model log values, or use quantile and rank metrics for the decision.",
      "Stratify or pair the largest units before randomization so they cannot all land in one arm."
    ],
    antiPatterns: [
      "Trusting a t-test on enterprise contract value because N = 10,000 sounds large.",
      "Reporting a significant revenue lift that disappears when one customer is removed.",
      "Log-transforming revenue and still describing the result as a change in mean revenue."
    ],
    triggerPhrases: [
      "one customer drives the result",
      "enterprise deals skew the test",
      "heavy tailed revenue",
      "is the sample big enough for clt",
      "whale customers",
      "power law metric"
    ],
    companionTerms: ["metric-sensitivity-variance", "mean-vs-median-skewed", "bootstrap-confidence-interval"],
    relatedTerms: ["stratified-randomization", "customer-heterogeneity-whale", "twymans-law", "box-cox-variance-stabilization", "central-limit-theorem"],
    promptRule: "Check skewness and top-unit share before trusting normal-theory intervals; cap, transform or stratify heavy-tailed metrics.",
    promptAvoid: "t-tests on whale-dominated metrics justified only by a large N.",
    demoConfig: {
      archetype: "distribution-drift-lab",
      caption: "Account contract values against a thinner-tailed sample. Thickening the whale tail to 1.0 moves the mean 13.2% while the bars holding most accounts barely change: the mean is a bet on a few contracts.",
      metricLabel: "Annual contract value per account",
      baselineBins: [55, 22, 11, 6, 3, 2, 1],
      binLabels: ["<$1k", "$1–5k", "$5–20k", "$20–50k", "$50–200k", "$200k–1M", "$1M+"],
      sliders: [
        { id: "tailInflate", label: "Weight of the whale tail", min: 0, max: 2, step: 0.1, defaultValue: 1 }
      ],
      toggles: [{ id: "showReference", label: "Show a thinner-tailed sample", defaultChecked: true }],
      statLabel: "Mean Shift %",
      alertThreshold: 10
    }
  },
  {
    slug: "parallel-trends-assumption",
    term: "Parallel trends assumption & pre-trend check",
    aka: ["parallel trends", "pre-trend test", "event study plot", "placebo test", "common trends assumption"],
    domain: "statistics-experimentation-causal",
    short: "DiD is only as good as the claim that groups would have moved together; test the pre-period.",
    definition: "Difference-in-differences identifies a causal effect only if the treated and comparison groups would have followed parallel paths without the treatment, an assumption about an unobservable counterfactual. It cannot be proven, but it can be stress-tested: an event-study plot of leads and lags should show pre-period coefficients near zero, and placebo tests that fake an earlier launch date or use an outcome the treatment cannot touch should find nothing. When pre-trends diverge the estimate absorbs the divergence, so the remedy is a better comparison group, synthetic control, or an explicit sensitivity analysis of how much violation the conclusion tolerates.",
    voiceLineage: {
      primaryVoice: "Judea Pearl · Causal Inference",
      voiceId: "kohavi-pearl",
      traditionNote: "Grounded in causal-identification reasoning, where the counterfactual path of the treated group is an assumption that must be justified and stress-tested rather than taken for granted."
    },
    typicalValues: [
      "Show at least 4–8 pre-periods in the event study before trusting the post-period effect",
      "A linear pre-trend gap of g per period biases DiD by g × the distance between the pre and post window centers",
      "Pre-trend tests have low power: no significant pre-trend is not proof of parallel trends"
    ],
    implementationNotes: [
      "Estimate an event study with leads and lags, `y ~ Σ 1[t − launch = k] × treated + unit FE + period FE`, omitting k = −1.",
      "Plot the lead coefficients with confidence intervals and inspect them before reading any post-period effect.",
      "Run placebo tests: a fake launch date inside the pre-period and an outcome the treatment cannot affect.",
      "If pre-trends diverge, re-match the comparison group on pre-period trajectories or switch to synthetic control."
    ],
    antiPatterns: [
      "Reporting a DiD estimate with no pre-period plot.",
      "Treating p > 0.05 on the pre-trend coefficients as proof that the assumption holds.",
      "Choosing the comparison group after seeing which one gives the biggest effect."
    ],
    triggerPhrases: [
      "parallel trends",
      "pre-trend check",
      "event study plot",
      "placebo test for did",
      "were the groups trending the same",
      "did assumption violated"
    ],
    companionTerms: ["difference-in-differences", "synthetic-control", "sensitivity-analysis-unobserved"],
    relatedTerms: ["staggered-did-twfe-bias", "counterfactual-potential-outcomes", "incrementality-geo-lift", "regression-to-the-mean"],
    promptRule: "Show an event-study plot with flat pre-period leads and placebo checks before trusting any difference-in-differences estimate.",
    promptAvoid: "DiD estimates reported without pre-trend evidence.",
    demoConfig: {
      archetype: "curve-slider-sim",
      caption: "The treated market already grows 0.2 orders a week faster than control before launch, so DiD reports +7.5 against a true +5.0. Set the pre-trend gap to 0 and the dashed counterfactual tracks the treated line until launch.",
      xLabel: "Week",
      yLabel: "Weekly orders (index)",
      xRange: [0, 24],
      yRange: [90, 160],
      formulaId: "did-parallel-trends",
      sliders: [
        { id: "trendGap", label: "Pre-period trend gap (treated − control, per week)", min: -0.5, max: 0.5, step: 0.05, defaultValue: 0.2 },
        { id: "effect", label: "True launch effect", min: 0, max: 10, step: 0.5, defaultValue: 5 }
      ],
      readouts: [
        { id: "didEstimate", label: "DiD estimate" },
        { id: "trueEffect", label: "True effect" },
        { id: "bias", label: "Bias from diverging trends" }
      ]
    }
  },
  {
    slug: "staggered-did-twfe-bias",
    term: "Staggered difference-in-differences",
    aka: ["TWFE bias", "negative weights", "Callaway-Sant'Anna", "forbidden comparison"],
    domain: "statistics-experimentation-causal",
    short: "Naive TWFE on staggered rollouts uses already-treated units as controls and biases the effect.",
    definition: "When units adopt a treatment at different times, the standard two-way fixed effects regression averages every possible 2×2 comparison, including ones where already-treated units serve as controls for later adopters. If effects grow over time, those forbidden comparisons subtract part of the early adopters' growing effect, putting negative weight on some cohorts and dragging the estimate down or even flipping its sign. Heterogeneity-robust estimators such as Callaway and Sant'Anna or Sun and Abraham compute cohort-by-period effects against never-treated or not-yet-treated units only, then aggregate them with explicit weights.",
    voiceLineage: {
      primaryVoice: "Judea Pearl · Causal Inference",
      voiceId: "kohavi-pearl",
      traditionNote: "Part of the recent difference-in-differences literature (Goodman-Bacon, Callaway and Sant'Anna, Sun and Abraham) that brought identification discipline to the most common observational design in analytics."
    },
    typicalValues: [
      "TWFE is safe only when adoption timing is common or effects are constant over time and across cohorts",
      "A Goodman-Bacon decomposition shows how much weight sits on later-versus-already-treated comparisons",
      "Keep a never-treated or not-yet-treated group; without one, late-period effects are not identified"
    ],
    implementationNotes: [
      "Tabulate adoption cohorts by first treated period before choosing an estimator.",
      "Estimate ATT(g, t) per cohort and period against never-treated or not-yet-treated units (R `did`, Python `csdid` or `differences`).",
      "Aggregate to an overall ATT or an event-time profile with explicit, non-negative weights.",
      "Run a Goodman-Bacon decomposition on the naive TWFE to show where its bias comes from."
    ],
    antiPatterns: [
      "Running `y ~ treated + unit FE + period FE` on a feature rolled out market by market over a year.",
      "Reading a negative TWFE coefficient as harm when every cohort's own effect is positive.",
      "Dropping the never-treated group, leaving only already-treated units as late controls."
    ],
    triggerPhrases: [
      "staggered rollout",
      "rolled out at different times",
      "two way fixed effects",
      "twfe did",
      "callaway sant'anna",
      "markets launched in waves"
    ],
    companionTerms: ["difference-in-differences", "parallel-trends-assumption", "counterfactual-potential-outcomes"],
    relatedTerms: ["synthetic-control", "heterogeneous-treatment-effect-cate", "incrementality-geo-lift", "simpsons-paradox"],
    promptRule: "For staggered adoption, estimate cohort-by-period effects against never- or not-yet-treated units and aggregate with explicit weights.",
    promptAvoid: "naive two-way fixed effects regressions on staggered rollouts with time-varying effects.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "Effects grow each week after adoption. Naive TWFE reports 2.20 against a true average of 3.50, because one hidden comparison uses already-treated early adopters as controls and gets −1.0 for the late cohort's +2.0.",
      leftTable: {
        name: "orders_by_cohort",
        columns: ["cohort", "first_treated", "week_1", "week_2", "week_3", "week_4"],
        rows: [
          ["early", "week 2", 10, 12, 14, 16],
          ["late", "week 4", 10, 10, 10, 12],
          ["never", "—", 10, 10, 10, 10]
        ]
      },
      modes: [
        {
          id: "twfe",
          label: "Naive TWFE",
          sqlSnippet: "-- two-way fixed effects on the cohort × week panel\n-- orders ~ treated + C(cohort) + C(week)\nSELECT coef AS twfe_effect\nFROM regression_output\nWHERE term = 'treated';",
          outputColumns: ["estimator", "estimate", "true average effect"],
          outputRows: [["TWFE β", "2.20", "3.50"]],
          status: "error",
          metricReadout: { label: "TWFE estimate", value: "2.20", delta: "−1.30 vs the true 3.50" },
          highlightRows: [0]
        },
        {
          id: "bacon",
          label: "The 2×2s inside TWFE",
          sqlSnippet: "-- Goodman-Bacon decomposition: every 2×2 DiD TWFE averages\n-- late vs early uses early adopters, already treated, as the control\nSELECT comparison, window_weeks, treated_change, control_change,\n       treated_change - control_change AS did_2x2\nFROM bacon_components;",
          outputColumns: ["comparison", "window", "treated change", "control change", "2×2 DiD"],
          outputRows: [
            ["early vs never", "weeks 1–4", "+4.0", "0.0", "+4.0"],
            ["late vs never", "weeks 1–4", "+2.0", "0.0", "+2.0"],
            ["early vs late (not yet treated)", "weeks 1–3", "+3.0", "0.0", "+3.0"],
            ["late vs early (already treated)", "weeks 2–4", "+2.0", "+3.0", "−1.0"]
          ],
          status: "warn",
          metricReadout: { label: "Forbidden comparison", value: "−1.0", delta: "late cohort's true effect is +2.0" },
          highlightRows: [3]
        },
        {
          id: "cs",
          label: "Callaway–Sant'Anna ATT(g, t)",
          sqlSnippet: "SELECT cohort, week,\n       (y_t - y_base) - (ctrl_t - ctrl_base) AS att_gt\nFROM cohort_week_panel\nWHERE control_group IN ('never', 'not_yet_treated');",
          outputColumns: ["cohort", "week", "ATT(g, t)", "control group"],
          outputRows: [
            ["early", "week 2", "2.0", "late + never"],
            ["early", "week 3", "4.0", "late + never"],
            ["early", "week 4", "6.0", "never"],
            ["late", "week 4", "2.0", "never"]
          ],
          status: "ok",
          metricReadout: { label: "Average ATT across cohort-weeks", value: "3.50" }
        }
      ]
    }
  },
  {
    slug: "heterogeneous-treatment-effect-cate",
    term: "Heterogeneous treatment effect (CATE / uplift)",
    aka: ["heterogeneous effects", "causal targeting", "conditional average treatment effect", "segment-level effects", "treatment effect heterogeneity"],
    domain: "statistics-experimentation-causal",
    short: "The average effect can hide gains and losses across groups. Target by predicted uplift.",
    definition: "The average treatment effect blends users who respond strongly, users who would convert anyway, users who never will, and users the treatment actively pushes away. The conditional average treatment effect (CATE) is the average effect among users with the same features, and uplift models rank users by predicted incremental response rather than by predicted outcome. Targeting positive CATE can still reach users who would convert anyway or be harmed. Validate segment effects on held-out data because searching many segments can produce spurious differences.",
    voiceLineage: {
      primaryVoice: "Judea Pearl · Causal Inference",
      voiceId: "kohavi-pearl",
      traditionNote: "Joins causal inference's counterfactual framing with machine learning such as causal forests and meta-learners, so targeting rests on estimated counterfactual differences rather than on correlations with the outcome."
    },
    typicalValues: [
      "Four uplift quadrants: persuadables, sure things, lost causes and sleeping dogs (negative effect)",
      "Evaluate uplift models with Qini or uplift curves on a randomized holdout, never on observational data",
      "Pre-register a few hypothesized segments; treat discovered segments as hypotheses for a confirmation test"
    ],
    implementationNotes: [
      "Train on randomized experiment data so treatment is independent of the features.",
      "Fit a meta-learner (T-, X- or DR-learner) or a causal forest to estimate CATE per user.",
      "Rank users by predicted uplift and validate with a Qini curve on a held-out randomized sample.",
      "Deploy targeting with a random control slice so the true incremental effect stays measurable."
    ],
    antiPatterns: [
      "Targeting users with the highest predicted conversion without checking their predicted uplift.",
      "Slicing an experiment into 40 segments and announcing the best one as a discovery.",
      "Shipping to everyone because the ATE is positive while one segment is harmed."
    ],
    triggerPhrases: [
      "who responds to the treatment",
      "uplift model",
      "target only users who benefit",
      "effect differs by segment",
      "conditional average treatment effect",
      "persuadables"
    ],
    companionTerms: ["counterfactual-potential-outcomes", "multiple-testing-fdr-bonferroni", "hierarchical-bayesian-shrinkage"],
    relatedTerms: ["churn-propensity-vs-uplift", "double-machine-learning-dml", "contextual-bandit-exploration", "simpsons-paradox"],
    promptRule: "Estimate CATE on randomized data and target by predicted uplift, validated with a Qini curve on a holdout.",
    promptAvoid: "targeting by predicted outcome or mining many segments for post-hoc heterogeneity.",
    demoConfig: {
      archetype: "tree-hierarchy-split",
      caption: "Retention offer for 100,000 users. Labels and badges describe segment averages. Individual responses can differ. The +1.2 pp average hides segment effects of +12 pp and −6 pp. Targeting the top 15% by uplift beats full rollout.",
      modes: [
        {
          id: "full",
          label: "Full rollout (ATE)",
          root: {
            label: "Incremental conversions, all 100,000 treated",
            value: "1,200",
            children: [
              { label: "Persuadables (15,000 · +12 pp)", value: "1,800", badge: "✓ helped" },
              { label: "Sure things (30,000 · 0 pp)", value: "0", badge: "wasted offer" },
              { label: "Lost causes (45,000 · 0 pp)", value: "0", badge: "wasted offer" },
              { label: "Sleeping dogs (10,000 · −6 pp)", value: "-600", badge: "harmed" }
            ]
          },
          reconciliationNote: "ATE = +1.2 pp: 1,800 net conversions gained in one segment and 600 lost in another. Segments with zero or negative lift cover 85% of users."
        },
        {
          id: "uplift",
          label: "Target positive lift (uplift model)",
          root: {
            label: "Incremental conversions, 15,000 treated",
            value: "1,800",
            children: [
              { label: "Persuadables (15,000 · +12 pp)", value: "1,800", badge: "✓ treated" },
              { label: "Sure things", value: "0", badge: "not treated" },
              { label: "Lost causes", value: "0", badge: "not treated" },
              { label: "Sleeping dogs", value: "0", badge: "not treated" }
            ]
          },
          reconciliationNote: "+1,800 from treating 15% of users: 50% more incremental conversions than the full rollout at 15% of the offer cost."
        },
        {
          id: "response",
          label: "Target likeliest buyers (response model)",
          root: {
            label: "Incremental conversions, 30,000 likeliest buyers treated",
            value: "0",
            children: [
              { label: "Sure things (30,000 · 0 pp)", value: "0", badge: "treated, no lift" },
              { label: "Persuadables", value: "0", badge: "not treated" },
              { label: "Lost causes", value: "0", badge: "not treated" },
              { label: "Sleeping dogs", value: "0", badge: "not treated" }
            ]
          },
          reconciliationNote: "The response model picks a segment with high observed conversion and zero net incremental conversions."
        }
      ]
    }
  },
  {
    slug: "double-machine-learning-dml",
    term: "Double / debiased machine learning (DML)",
    aka: ["double machine learning", "DML", "debiased machine learning", "cross-fitting", "orthogonalized estimation"],
    domain: "statistics-experimentation-causal",
    short: "Residualize treatment and outcome with cross-fitted ML models, then regress residual on residual.",
    definition: "Double machine learning estimates a treatment effect in the presence of many confounders by fitting two flexible models, one predicting the outcome and one predicting the treatment from the confounders, then regressing the outcome residuals on the treatment residuals. The residualization makes the final estimate insensitive to small errors in either nuisance model (Neyman orthogonality), which removes the regularization bias of plugging a Lasso or boosted model straight into a regression. Cross-fitting, training nuisance models on some folds and predicting on the others, keeps overfitting out of the residuals and preserves valid confidence intervals.",
    voiceLineage: {
      primaryVoice: "Judea Pearl · Causal Inference",
      voiceId: "kohavi-pearl",
      traditionNote: "Developed by Chernozhukov and coauthors, it pairs identification by adjustment for observed confounders with modern machine learning while preserving valid inference."
    },
    typicalValues: [
      "5-fold cross-fitting is a common default; repeat over several random splits and take the median",
      "DML still assumes no unobserved confounding: it adjusts better, it does not identify more",
      "Check overlap first: treatment residuals with near-zero variance mean no comparable units"
    ],
    implementationNotes: [
      "Choose confounders from a causal DAG: pre-treatment variables only, no mediators or colliders.",
      "Fit the outcome model g(X) and treatment model m(X) with cross-fitting, for example `DoubleMLPLR` in DoubleML or `LinearDML` in EconML.",
      "Regress Y − ĝ(X) on T − m̂(X) to get the effect and its standard error.",
      "Report sensitivity to unobserved confounding alongside the estimate."
    ],
    antiPatterns: [
      "Putting 300 features, post-treatment ones included, into the nuisance models because ML can handle it.",
      "Fitting nuisance models and computing residuals on the same rows without cross-fitting.",
      "Reading the treatment coefficient from a single Lasso regression as causal."
    ],
    triggerPhrases: [
      "double machine learning",
      "debiased machine learning",
      "many confounders",
      "causal effect with ml",
      "cross-fitting",
      "econml"
    ],
    companionTerms: ["confounding-backdoor-criterion", "positivity-common-support", "sensitivity-analysis-unobserved"],
    relatedTerms: ["propensity-score-matching", "inverse-probability-weighting-ipw", "cupac-ml-variance-reduction", "causal-dag-structural"],
    promptRule: "Estimate effects with cross-fitted outcome and treatment models on DAG-chosen pre-treatment confounders, then regress residual on residual.",
    promptAvoid: "treatment coefficients read from one regularized regression, or DML without cross-fitting.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "Illustrative setup with a true effect of +$8 in 90-day spend. Step through the scenarios to see where regularization and overfitting bias enter, and how cross-fitted, orthogonalized residuals remove them.",
      nodes: [
        { id: "x", label: "Confounders X (300 pre-period features)", layer: "Pre-treatment" },
        { id: "t", label: "Discount offered (T)", layer: "Treatment" },
        { id: "y", label: "90-day spend (Y)", layer: "Outcome" },
        { id: "gy", label: "Outcome model ĝ(X)", layer: "Nuisance model" },
        { id: "mt", label: "Treatment model m̂(X)", layer: "Nuisance model" },
        { id: "ry", label: "Residual Y − ĝ(X)", layer: "Orthogonalized" },
        { id: "rt", label: "Residual T − m̂(X)", layer: "Orthogonalized" },
        { id: "est", label: "Final regression θ", layer: "Estimate" }
      ],
      edges: [
        { from: "x", to: "t" },
        { from: "x", to: "y" },
        { from: "t", to: "y" },
        { from: "x", to: "gy" },
        { from: "x", to: "mt" },
        { from: "y", to: "ry" },
        { from: "gy", to: "ry" },
        { from: "t", to: "rt" },
        { from: "mt", to: "rt" },
        { from: "ry", to: "est" },
        { from: "rt", to: "est" }
      ],
      scenarios: [
        {
          id: "lasso",
          label: "Single Lasso: Y on T + X",
          nodeStates: { x: "healthy", t: "healthy", y: "healthy", gy: "skipped", mt: "skipped", ry: "skipped", rt: "skipped", est: "failed" },
          summaryMetric: { label: "Estimated effect (true +$8)", value: "+$13 (regularization bias)" },
          explanation: "The penalty shrinks confounder coefficients, so confounding that the Lasso failed to absorb leaks into the treatment coefficient."
        },
        {
          id: "nocross",
          label: "DML without cross-fitting",
          nodeStates: { x: "healthy", t: "healthy", y: "healthy", gy: "degraded", mt: "degraded", ry: "degraded", rt: "degraded", est: "degraded" },
          summaryMetric: { label: "Estimated effect (true +$8)", value: "+$10 (overfit residuals)" },
          explanation: "Nuisance models predict the rows they were trained on, so residuals are too small and partly fitted noise; bias shrinks but intervals are too narrow."
        },
        {
          id: "dml",
          label: "DML with 5-fold cross-fitting",
          nodeStates: { x: "healthy", t: "healthy", y: "healthy", gy: "healthy", mt: "healthy", ry: "healthy", rt: "healthy", est: "healthy" },
          summaryMetric: { label: "Estimated effect (true +$8)", value: "+$8 (orthogonal, valid interval)" },
          explanation: "Each fold's residuals come from models trained on the other folds; regressing residual on residual recovers the effect with honest uncertainty."
        }
      ]
    }
  },
  {
    slug: "positivity-common-support",
    term: "Positivity assumption",
    aka: ["positivity", "lack of overlap", "overlap assumption", "propensity overlap", "extrapolation risk"],
    domain: "statistics-experimentation-causal",
    short: "Causal estimates need comparable untreated units at every covariate value; check the overlap.",
    definition: "Positivity requires every type of unit to have a non-zero chance of both treatment and control; where propensity scores sit at 0 or 1 there are no comparable units, and any estimate there is pure model extrapolation. Violations are common in analytics because treatments are targeted, such as offers sent only to high-value customers or features available only on new plans. Check overlap by plotting propensity distributions for both groups, then trim to the common-support region and state that the estimate applies only to that population.",
    voiceLineage: {
      primaryVoice: "Judea Pearl · Causal Inference",
      voiceId: "kohavi-pearl",
      traditionNote: "One of the core identification assumptions of causal inference, alongside exchangeability and consistency, and the one observational analytics most often violates by design."
    },
    typicalValues: [
      "Trim units with propensity outside about [0.05, 0.95] or [0.1, 0.9], and report how many were dropped",
      "An effective sample size after weighting far below the raw N signals poor overlap",
      "Deterministic targeting rules leave no overlap at all; use a discontinuity design at the threshold instead"
    ],
    implementationNotes: [
      "Fit a propensity model and plot treated and control score distributions on the same axis.",
      "Trim or restrict to the overlap region and describe the resulting population explicitly.",
      "Report covariate balance and effective sample size after trimming or weighting.",
      "When treatment is assigned by a threshold rule, switch to a discontinuity design around the threshold."
    ],
    antiPatterns: [
      "Estimating the effect of a VIP offer on all customers when only top-decile spenders ever received it.",
      "Matching a treated unit with propensity 0.98 to a control with 0.20 and calling them comparable.",
      "Silently dropping unmatched treated units and still reporting the result as the ATE."
    ],
    triggerPhrases: [
      "no comparable control group",
      "propensity scores near 0 or 1",
      "common support",
      "overlap check",
      "only high-value customers got the offer",
      "extrapolating the effect"
    ],
    companionTerms: ["propensity-score-matching", "inverse-probability-weighting-ipw", "confounding-backdoor-criterion"],
    relatedTerms: ["regression-discontinuity", "double-machine-learning-dml", "selection-bias-truncation", "counterfactual-potential-outcomes"],
    promptRule: "Plot propensity overlap, trim to common support, and state that the estimate applies only to that population.",
    promptAvoid: "causal estimates for units that have no comparable counterparts.",
    demoConfig: {
      archetype: "distribution-drift-lab",
      caption: "Grey is the control group's propensity distribution, color the treated group's. The stronger the targeting, the more treated units pile up where no controls exist; PSI here measures that loss of overlap, not drift.",
      metricLabel: "Propensity score, treated vs control",
      baselineBins: [22, 20, 16, 13, 10, 8, 5, 3, 2, 1],
      binLabels: ["0–.1", ".1–.2", ".2–.3", ".3–.4", ".4–.5", ".5–.6", ".6–.7", ".7–.8", ".8–.9", ".9–1"],
      sliders: [
        { id: "meanShift", label: "Targeting strength (treated shifted toward high propensity)", min: 0, max: 6, step: 0.5, defaultValue: 3 }
      ],
      toggles: [{ id: "showReference", label: "Show the control group", defaultChecked: true }],
      statLabel: "PSI",
      alertThreshold: 0.25
    }
  },
  {
    slug: "inverse-probability-weighting-ipw",
    term: "Inverse probability of treatment weighting (IPW / AIPW)",
    aka: ["stabilized weights", "inverse probability weights", "AIPW", "doubly robust estimation", "weight trimming"],
    domain: "statistics-experimentation-causal",
    short: "Reweight units by 1 ÷ propensity to mimic randomization; trim or stabilize extreme weights.",
    definition: "Inverse probability weighting builds a pseudo-population in which treatment is independent of measured confounders by weighting each treated unit by 1 ÷ e(X) and each control by 1 ÷ (1 − e(X)), where e(X) is the propensity score. Units with propensities near 0 or 1 receive enormous weights, so a handful of observations can dominate the estimate and its variance, which is why weights are stabilized, trimmed or capped. Augmented IPW (AIPW) adds an outcome model and is doubly robust: consistent if either the propensity model or the outcome model is correct.",
    voiceLineage: {
      primaryVoice: "Judea Pearl · Causal Inference",
      voiceId: "kohavi-pearl",
      traditionNote: "Comes from the marginal structural model tradition, complementing graphical identification with an estimator that reweights on confounders instead of stratifying on them."
    },
    typicalValues: [
      "Stabilized weights should average about 1; a maximum weight above 20–50 deserves investigation",
      "Effective sample size = (Σw)² ÷ Σw²; a big drop from N signals unstable weights",
      "Common trims: cap weights at the 1st/99th percentile or drop propensities outside [0.05, 0.95]"
    ],
    implementationNotes: [
      "Fit the propensity model on pre-treatment confounders and check overlap before weighting.",
      "Use stabilized weights: P(T) ÷ e(X) for treated units and (1 − P(T)) ÷ (1 − e(X)) for controls.",
      "Inspect the weight distribution, maximum weight and effective sample size; pre-specify the trim and report sensitivity to it.",
      "Prefer AIPW (doubly robust) with cross-fitted nuisance models for the final estimate."
    ],
    antiPatterns: [
      "Reporting an IPW estimate in which three users carry 40% of the total weight.",
      "Trimming weights after seeing which cap gives the preferred answer.",
      "Using a propensity model that includes post-treatment variables."
    ],
    triggerPhrases: [
      "inverse propensity weighting",
      "ipw",
      "doubly robust",
      "extreme weights",
      "weight trimming",
      "reweight to remove confounding"
    ],
    companionTerms: ["positivity-common-support", "propensity-score-matching", "confounding-backdoor-criterion"],
    relatedTerms: ["double-machine-learning-dml", "contextual-bandit-exploration", "counterfactual-potential-outcomes", "sensitivity-analysis-unobserved"],
    promptRule: "Use stabilized weights with a pre-specified trim, inspect the weight distribution, and prefer a doubly robust AIPW estimator.",
    promptAvoid: "untrimmed weights where a few units dominate, and caps chosen after seeing results.",
    demoConfig: {
      archetype: "curve-slider-sim",
      caption: "Capping weights trades bias (confounding left unbalanced) against variance (a few huge weights). In this illustration error bottoms out near a cap of 2⁵ = 32; leaving weights almost uncapped nearly triples it.",
      xLabel: "Weight cap (log2 of the largest weight allowed)",
      yLabel: "Estimation error (illustrative MSE)",
      xRange: [0, 10],
      yRange: [0, 1.5],
      formulaId: "bias-variance-u",
      sliders: [
        { id: "varianceScale", label: "Weight extremity: propensities near 0 or 1", min: 0.2, max: 3, step: 0.1, defaultValue: 1 },
        { id: "samples", label: "Sample size", min: 200, max: 10000, step: 200, defaultValue: 1000 },
        { id: "biasScale", label: "Confounding left unbalanced by heavy trimming", min: 0.2, max: 2, step: 0.1, defaultValue: 1 }
      ],
      readouts: [
        { id: "optimalComplexity", label: "Best cap (log2 of max weight)" },
        { id: "minError", label: "Error at the best cap" },
        { id: "errorAtMax", label: "Error with weights almost uncapped" }
      ]
    }
  },
  {
    slug: "sensitivity-analysis-unobserved",
    term: "Sensitivity analysis for unmeasured confounding",
    aka: ["e-value", "rosenbaum bounds", "sensitivity analysis", "unmeasured confounding", "breakdown point"],
    domain: "statistics-experimentation-causal",
    short: "Ask how strong a hidden confounder must be to erase the effect, and report that breakdown point.",
    definition: "Many observational analyses assume no unmeasured confounding. Sensitivity analysis asks a concrete question: how strong would a hidden confounder have to be to explain the result away? The E-value gives the minimum risk-ratio association a confounder would need with both treatment and outcome, Rosenbaum bounds give the hidden-bias factor Γ at which a matched study loses significance, and DiD versions bound how large a parallel-trends violation the estimate survives. A finding whose breakdown point is smaller than the confounding plausibly left in the data should not drive a decision.",
    voiceLineage: {
      primaryVoice: "Judea Pearl · Causal Inference",
      voiceId: "kohavi-pearl",
      traditionNote: "Extends Cornfield's smoking-and-cancer argument through Rosenbaum's sensitivity bounds and VanderWeele and Ding's E-value, giving causal claims an explicit robustness number."
    },
    typicalValues: [
      "E-value for a risk ratio RR > 1 is RR + √(RR × (RR − 1)); an RR of 1.5 needs a confounder of about 2.37 with both",
      "Benchmark against measured covariates: if none is nearly that strong, the finding is more credible",
      "Report the E-value for the confidence bound closest to 1, not only for the point estimate"
    ],
    implementationNotes: [
      "Compute E-values for the point estimate and the interval bound nearest the null (R `EValue`); if the interval includes the null, its E-value is 1. For linear regressions, `sensemakr` computes robustness values.",
      "Benchmark against the strongest measured confounder by comparing its strength to the E-value.",
      "For matched designs, report the Rosenbaum Γ at which significance is lost.",
      "For DiD, report how large a per-period trend violation the conclusion tolerates (honest DiD)."
    ],
    antiPatterns: [
      "Presenting an observational lift with no statement of how fragile it is to hidden confounding.",
      "Claiming robustness from a large sample size, which does nothing against confounding.",
      "Computing the E-value only for the point estimate when the interval nearly touches 1."
    ],
    triggerPhrases: [
      "could a hidden confounder explain this",
      "e-value",
      "how robust is this causal estimate",
      "unmeasured confounding",
      "rosenbaum bounds",
      "sensitivity analysis"
    ],
    companionTerms: ["confounding-backdoor-criterion", "parallel-trends-assumption", "propensity-score-matching"],
    relatedTerms: ["double-machine-learning-dml", "difference-in-differences", "inverse-probability-weighting-ipw", "instrumental-variables"],
    promptRule: "Report a breakdown point (E-value, Rosenbaum Γ or tolerated trend violation) with every observational causal estimate.",
    promptAvoid: "observational effects presented with no robustness to unmeasured confounding.",
    demoConfig: {
      archetype: "curve-slider-sim",
      caption: "Breakdown analysis for a DiD finding of +5. With the true effect at 0, a hidden differential trend of 0.4 a week alone produces a +5.0 estimate: if a confounder that strong is plausible, the finding is fragile.",
      xLabel: "Week",
      yLabel: "Weekly orders (index)",
      xRange: [0, 24],
      yRange: [90, 160],
      formulaId: "did-parallel-trends",
      sliders: [
        { id: "trendGap", label: "Hidden differential trend (confounder strength per week)", min: -0.6, max: 0.6, step: 0.05, defaultValue: 0.4 },
        { id: "effect", label: "True effect", min: 0, max: 10, step: 0.5, defaultValue: 0 }
      ],
      readouts: [
        { id: "didEstimate", label: "Estimate you would report" },
        { id: "trueEffect", label: "True effect" },
        { id: "bias", label: "Bias from the hidden confounder" }
      ]
    }
  },
  {
    slug: "immortal-time-bias",
    term: "Immortal time bias",
    aka: ["immortal time", "guarantee-time bias", "survivor treatment selection bias", "landmark analysis", "time-varying exposure"],
    domain: "statistics-experimentation-causal",
    short: "Labeling users by whether they ever adopted credits them with time they had to survive to adopt.",
    definition: "Immortal time is follow-up during which the outcome cannot have happened for the exposed group, because a user had to stay active long enough to adopt the feature, reach a loyalty tier or make a second purchase. Classifying users by ever-adopted over the whole window assigns that pre-adoption survival time to the adopter group, which makes almost any feature look protective against churn. Treat exposure as time-varying, so person-time before adoption counts as unexposed, or use a landmark analysis that fixes exposure status at a common start date and follows everyone forward from there.",
    voiceLineage: {
      primaryVoice: "Judea Pearl · Causal Inference",
      voiceId: "kohavi-pearl",
      traditionNote: "Identified in pharmacoepidemiology and survival analysis, and understood in causal inference as a misalignment of time zero, eligibility and treatment assignment."
    },
    typicalValues: [
      "Time zero, eligibility and exposure assignment must coincide for every user",
      "Landmarks at 30 or 60 days are common; users who churn before the landmark leave both groups",
      "Any adopter-versus-non-adopter churn gap over the full window is suspect until re-run with time-varying exposure"
    ],
    implementationNotes: [
      "Split each user's follow-up at the adoption date into unexposed and exposed person-time rows.",
      "Compute churn per person-time, or fit a Cox model with a time-varying exposure covariate.",
      "For a landmark analysis, keep users active at day L, fix exposure as adopted by day L, and follow churn from L onward.",
      "Report how many outcomes occurred before adoption was even possible."
    ],
    antiPatterns: [
      "Comparing 90-day churn of users who ever used feature X with those who never did.",
      "Crediting a loyalty tier with lower churn when customers must stay a year to reach it.",
      "Starting adopters' follow-up at signup but non-adopters' at a later date."
    ],
    triggerPhrases: [
      "users who adopted the feature churn less",
      "ever used the feature",
      "loyalty members retain better",
      "feature adoption and retention",
      "landmark analysis",
      "time varying exposure"
    ],
    companionTerms: ["survivorship-bias", "kaplan-meier-survival-curve", "right-censoring-bias"],
    relatedTerms: ["selection-bias-truncation", "correlation-vs-causation-aha", "cox-proportional-hazards", "self-selection-feature-usage"],
    promptRule: "Align time zero with exposure: model adoption as time-varying or use a landmark date, never ever-adopted labels over the full window.",
    promptAvoid: "adopter versus non-adopter churn comparisons over the whole follow-up window.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "The feature has no effect on churn. Labeling ever-adopters makes it look like a 25 pp churn cut, because adopters had to stay active until they adopted; a day-30 landmark gives 0 pp and person-time rates a ratio of 1.02.",
      leftTable: {
        name: "user_followup (90-day window)",
        columns: ["user_id", "adopted_day", "churn_day"],
        rows: [
          ["u1", 5, "—"],
          ["u2", 40, "—"],
          ["u3", 70, 85],
          ["u4", 20, 80],
          ["u5", "—", 10],
          ["u6", "—", 25],
          ["u7", "—", "—"],
          ["u8", "—", 60]
        ]
      },
      modes: [
        {
          id: "ever",
          label: "Ever adopted vs never",
          sqlSnippet: "SELECT adopted_day IS NOT NULL AS ever_adopted,\n       COUNT(*) AS users,\n       COUNT(churn_day) AS churned,\n       AVG(CASE WHEN churn_day IS NOT NULL THEN 1.0 ELSE 0 END) AS churn_90d\nFROM user_followup\nGROUP BY 1;",
          outputColumns: ["ever_adopted", "users", "churned", "churn_90d"],
          outputRows: [
            ["true", 4, 2, "50%"],
            ["false", 4, 3, "75%"]
          ],
          status: "error",
          metricReadout: { label: "Churn gap (adopters − others)", value: "−25 pp", delta: "spurious: immortal time" },
          highlightRows: [0]
        },
        {
          id: "landmark",
          label: "Day-30 landmark",
          sqlSnippet: "SELECT COALESCE(adopted_day <= 30, FALSE) AS adopted_by_day_30,\n       COUNT(*) AS users,\n       COUNT(churn_day) AS churned,\n       AVG(CASE WHEN churn_day IS NOT NULL THEN 1.0 ELSE 0 END) AS churn_after_30\nFROM user_followup\nWHERE churn_day IS NULL OR churn_day > 30\nGROUP BY 1;",
          outputColumns: ["adopted_by_day_30", "users", "churned", "churn_after_30"],
          outputRows: [
            ["true", 2, 1, "50%"],
            ["false", 4, 2, "50%"]
          ],
          status: "ok",
          metricReadout: { label: "Churn gap from day 30", value: "0 pp" }
        },
        {
          id: "persontime",
          label: "Time-varying exposure",
          sqlSnippet: "-- one row per user per exposure period, split at adopted_day\nSELECT period,\n       SUM(days) AS person_days,\n       SUM(churned) AS churns,\n       1000.0 * SUM(churned) / SUM(days) AS churn_rate_per_1000_days\nFROM person_time_split\nGROUP BY period;",
          outputColumns: ["period", "person_days", "churns", "churns per 1,000 days"],
          outputRows: [
            ["exposed (after adoption)", 210, 2, "9.5"],
            ["unexposed (before adoption or never)", 320, 3, "9.4"]
          ],
          status: "ok",
          metricReadout: { label: "Rate ratio (exposed ÷ unexposed)", value: "1.02" }
        }
      ]
    }
  },
  {
    slug: "goodhart-surrogate-metric-drift",
    term: "Surrogate metrics",
    aka: ["surrogate metric", "proxy metric validation", "surrogate index", "leading indicator validation", "proxy drift"],
    domain: "statistics-experimentation-causal",
    short: "Prove a short-term proxy moves causally with the long-term outcome before optimizing it.",
    definition: "Experiments read short-term metrics such as 7-day clicks or sessions because the outcomes that matter, retention and lifetime revenue, take months to observe. A surrogate is valid only if treatments that move it also move the long-term outcome by a predictable amount, which correlation across users does not establish: a proxy can correlate with retention yet be movable by changes that never touch retention. Validate surrogates on past experiments that have both short- and long-term readouts, or build a surrogate index from several early metrics, and re-validate as optimization pressure on the proxy grows.",
    voiceLineage: {
      primaryVoice: "Judea Pearl · Causal Inference",
      voiceId: "kohavi-pearl",
      traditionNote: "Combines the surrogate-endpoint criteria of clinical statistics with the causal view that a proxy is useful only when the paths from treatment to outcome actually run through it."
    },
    typicalValues: [
      "Validate at the treatment-effect level: regress long-term effects on short-term effects across 20+ past experiments",
      "Re-check surrogates after major product changes, because the proxy-outcome relationship drifts",
      "Keep a long-term holdback to audit whether proxy wins became outcome wins"
    ],
    implementationNotes: [
      "Collect past experiments with both a short-term proxy readout and a long-term outcome readout.",
      "Fit long-term effect against short-term effect across those experiments and report the slope and R².",
      "Build a surrogate index by predicting the long-term outcome from several early metrics on historical data.",
      "Pair proxy-optimized launches with long-term guardrails and a holdback."
    ],
    antiPatterns: [
      "Optimizing click-through because clickers retain better in a cross-sectional query.",
      "Assuming a 2% session lift implies a 2% retention lift.",
      "Never re-validating a north-star proxy after the product, and the ways teams move the proxy, change."
    ],
    triggerPhrases: [
      "does this metric predict retention",
      "proxy metric",
      "north star metric validation",
      "short term metric long term impact",
      "surrogate index",
      "leading indicator"
    ],
    companionTerms: ["overall-evaluation-criterion", "holdback-long-term-validation", "metric-gaming-goodharts-law"],
    relatedTerms: ["north-star-metric-input-tree", "guardrail-metrics-experiment", "novelty-primacy-effects", "regression-to-the-mean"],
    promptRule: "Validate proxies at the treatment-effect level on past experiments before optimizing them, and audit with long-term holdbacks.",
    promptAvoid: "optimizing proxies justified only by user-level correlation with the outcome.",
    demoConfig: {
      archetype: "curve-slider-sim",
      caption: "Launches that clear z = 2 on the proxy average 2.37. If only 40% of proxy movement carries to the long-term outcome, those launches deliver 0.95 there; the rest is proxy lift that never reaches the business.",
      xLabel: "Proxy lift of an experiment (z)",
      yLabel: "Expected long-term lift (z)",
      xRange: [-3, 3],
      yRange: [-3, 3],
      formulaId: "regression-to-mean",
      sliders: [
        { id: "reliability", label: "Share of proxy movement that reaches the long-term outcome", min: 0, max: 1, step: 0.05, defaultValue: 0.4 },
        { id: "selectZ", label: "Launch bar: proxy z required to ship", min: 0, max: 3, step: 0.1, defaultValue: 2 }
      ],
      readouts: [
        { id: "groupMeanAtSelection", label: "Proxy lift of shipped experiments", unit: "z" },
        { id: "groupMeanAtRetest", label: "Expected long-term lift of the same launches", unit: "z" },
        { id: "phantomChange", label: "Proxy lift that never reaches the outcome", unit: "z" }
      ]
    }
  },
  {
    slug: "front-door-criterion",
    term: "Front-door criterion",
    aka: ["front-door adjustment", "front-door formula", "mediator-based identification", "identification through a mechanism", "front door"],
    domain: "statistics-experimentation-causal",
    short: "Identify an effect through a fully mediating, unconfounded mechanism despite hidden confounding.",
    definition: "The front-door criterion identifies the effect of X on Y when an unobserved confounder affects both, provided a mediator M carries all of X's effect on Y, no unblocked back-door path links X to M, and every back-door path from M to Y is blocked by X. The effect is then assembled from two steps that are each unconfounded: the effect of X on M, and the effect of M on Y adjusting for X. It is rarer in practice than back-door adjustment because complete mediation and an unconfounded mediator are strong claims, but when a clean mechanism variable exists it rescues analyses that back-door adjustment cannot.",
    voiceLineage: {
      primaryVoice: "Judea Pearl · Causal Inference",
      voiceId: "kohavi-pearl",
      traditionNote: "Introduced by Judea Pearl as a showcase of do-calculus, demonstrating that a causal effect can be identified even when the confounder between cause and effect is never measured."
    },
    typicalValues: [
      "Front-door formula: P(y | do(x)) = Σm P(m | x) Σx′ P(y | m, x′) P(x′)",
      "Requires full mediation: any direct path from X to Y breaks identification",
      "The mediator must be unconfounded with X, which rests on timing and mechanism knowledge, not data alone"
    ],
    implementationNotes: [
      "Draw the DAG and justify complete mediation and the absence of X–M confounding with domain knowledge.",
      "Estimate P(M | X) and E[Y | M, X], then combine them with the front-door formula or a two-stage regression.",
      "Bootstrap the whole two-step procedure for confidence intervals.",
      "Report the estimate together with how strong the full-mediation assumption is and a sensitivity check."
    ],
    antiPatterns: [
      "Using a mediator that only partly carries the effect and calling the result the total effect.",
      "Applying the formula when the mediator shares an unobserved cause with the treatment.",
      "Skipping the DAG and treating any intermediate metric as a valid front-door mediator."
    ],
    triggerPhrases: [
      "front door criterion",
      "confounder is unobserved",
      "identify through the mechanism",
      "mediator fully explains the effect",
      "can't measure the confounder",
      "front door adjustment"
    ],
    companionTerms: ["do-calculus-intervention", "causal-dag-structural", "mediator-vs-confounder"],
    relatedTerms: ["confounding-backdoor-criterion", "instrumental-variables", "sensitivity-analysis-unobserved"],
    promptRule: "Use front-door adjustment only with a DAG-justified, fully mediating and unconfounded mediator; estimate both steps and bootstrap.",
    promptAvoid: "front-door estimates through partial or confounded mediators.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "Illustrative retargeting case: purchase intent is unmeasured and drives both ad exposure and purchase. If the ad works only through click-throughs, the two front-door steps recover the +2.0 pp effect the naive +9.0 pp gap hides.",
      nodes: [
        { id: "intent", label: "Purchase intent", layer: "Unobserved confounder" },
        { id: "ad", label: "Saw retargeting ad (X)", layer: "Treatment" },
        { id: "click", label: "Clicked through to site (M)", layer: "Mediator" },
        { id: "buy", label: "Purchase (Y)", layer: "Outcome" }
      ],
      edges: [
        { from: "intent", to: "ad" },
        { from: "intent", to: "buy" },
        { from: "ad", to: "click" },
        { from: "click", to: "buy" }
      ],
      scenarios: [
        {
          id: "naive",
          label: "Naive exposed vs unexposed",
          nodeStates: { intent: "degraded", ad: "healthy", click: "healthy", buy: "failed" },
          summaryMetric: { label: "Estimated lift (true +2.0 pp)", value: "+9.0 pp (confounded)" },
          explanation: "High-intent users are retargeted more and buy more anyway, so the raw gap mixes intent with the ad's effect."
        },
        {
          id: "backdoor",
          label: "Back-door adjustment",
          nodeStates: { intent: "failed", ad: "healthy", click: "skipped", buy: "degraded" },
          summaryMetric: { label: "Estimated lift (true +2.0 pp)", value: "not identifiable" },
          explanation: "The confounder is unmeasured, so there is nothing to adjust for on the back-door path."
        },
        {
          id: "frontdoor",
          label: "Front door: X to M, then M to Y given X",
          nodeStates: { intent: "skipped", ad: "healthy", click: "healthy", buy: "healthy" },
          summaryMetric: { label: "Estimated lift (true +2.0 pp)", value: "+2.0 pp (identified)" },
          explanation: "The ad's effect on clicks is unconfounded, and the click's effect on purchase is estimated holding exposure fixed, which blocks intent; chaining the two recovers the effect."
        }
      ]
    }
  },
  {
    slug: "local-average-treatment-effect",
    term: "Local average treatment effect (LATE / compliers)",
    aka: ["LATE", "complier average causal effect", "CACE", "compliers", "IV estimand"],
    domain: "statistics-experimentation-causal",
    short: "An instrument estimates the effect only for compliers, not for always-takers or never-takers.",
    definition: "Instrumental variables identify the effect of a treatment only for compliers, the units whose treatment status the instrument actually changes, such as users who adopt a feature because they were nudged. Always-takers adopt regardless and never-takers never adopt, so the instrument carries no information about their effects, and the IV estimate (ITT effect on the outcome ÷ first-stage take-up difference) is a local average treatment effect rather than the population ATE. LATE answers what adoption does for compliers, while a decision about the nudge itself needs the ITT effect on the outcome. Extrapolating LATE to everyone assumes compliers are representative, which rarely holds.",
    voiceLineage: {
      primaryVoice: "Judea Pearl · Causal Inference",
      voiceId: "kohavi-pearl",
      traditionNote: "Formalized by Imbens and Angrist within the potential-outcomes framework, clarifying exactly which subpopulation an instrumental-variables estimate speaks for."
    },
    typicalValues: [
      "LATE = ITT effect on the outcome ÷ ITT effect on take-up (the Wald estimator)",
      "A weak first stage, such as a take-up gap of a few pp or F < 10, makes LATE noisy and biased toward OLS",
      "Requires monotonicity: no defiers who adopt only when not nudged"
    ],
    implementationNotes: [
      "Estimate the first stage (take-up by assignment) and the reduced form (outcome by assignment) separately.",
      "Divide the reduced form by the first stage, or run 2SLS, with robust standard errors.",
      "Describe the compliers by comparing covariate means of takers and non-takers across instrument arms.",
      "Label the estimate as LATE for compliers rather than presenting it as the population effect."
    ],
    antiPatterns: [
      "Reporting an IV estimate from an email nudge as the effect of the feature for all users.",
      "Ignoring a 3 pp first stage and trusting a huge, noisy LATE.",
      "Using an instrument that can affect the outcome through paths other than take-up."
    ],
    triggerPhrases: [
      "late vs ate",
      "effect for compliers",
      "instrumental variable estimate",
      "encouragement design",
      "wald estimator",
      "who does the iv estimate apply to"
    ],
    companionTerms: ["instrumental-variables", "intention-to-treat-vs-per-protocol", "counterfactual-potential-outcomes"],
    relatedTerms: ["heterogeneous-treatment-effect-cate", "regression-discontinuity", "selection-bias-truncation", "do-calculus-intervention"],
    promptRule: "Report IV results as the effect for compliers (LATE) alongside the first stage, never as the population ATE.",
    promptAvoid: "extrapolating complier effects to always-takers and never-takers.",
    demoConfig: {
      archetype: "tree-hierarchy-split",
      caption: "An email nudge randomized across 10,000 users. The IV estimate of +3.0 pp is the effect for the 3,000 compliers only; the third view shows how extrapolating it to everyone invents 210 extra conversions.",
      modes: [
        {
          id: "types",
          label: "Compliance types",
          root: {
            label: "Users randomized to the email nudge",
            value: "10,000",
            children: [
              { label: "Compliers: adopt only if nudged", value: "3,000", badge: "✓ the IV speaks for them" },
              { label: "Always-takers: adopt anyway", value: "2,000", badge: "no information" },
              { label: "Never-takers: never adopt", value: "5,000", badge: "no information" }
            ]
          },
          reconciliationNote: "Take-up rises 30 pp under the nudge, which identifies the 30% compliers; the other 70% behave the same in both arms, so their effects are invisible to the instrument."
        },
        {
          id: "wald",
          label: "What the Wald estimate uses",
          root: {
            label: "Extra conversions caused by the nudge (ITT)",
            value: "90",
            children: [
              { label: "Compliers: 3,000 × +3.0 pp", value: "90", badge: "✓ LATE" },
              { label: "Always-takers: same adoption in both arms", value: "0" },
              { label: "Never-takers: never adopt", value: "0" }
            ]
          },
          reconciliationNote: "LATE = 90 ÷ 3,000 compliers = +3.0 pp, the same as the ITT of +0.9 pp divided by the 30 pp first stage."
        },
        {
          id: "extrapolate",
          label: "Assuming LATE = ATE",
          root: {
            label: "Projected conversions from everyone adopting vs no one adopting",
            value: "300",
            children: [
              { label: "Compliers (estimated)", value: "90", badge: "✓ identified" },
              { label: "Always-takers (assumed +3.0 pp)", value: "60", badge: "unverifiable" },
              { label: "Never-takers (assumed +3.0 pp)", value: "150", badge: "unverifiable" }
            ]
          },
          reconciliationNote: "Projecting +3.0 pp onto everyone raises the claimed impact from 90 to 300 conversions, but 210 of the 300 conversions rest on an assumption the data cannot check."
        }
      ]
    }
  },
  {
    slug: "ecological-fallacy",
    term: "Ecological fallacy (group-to-individual inference)",
    aka: ["aggregation bias", "ecological inference", "group-level correlation", "cross-level inference", "store-level fallacy"],
    domain: "statistics-experimentation-causal",
    short: "Store- or zip-level correlations can't tell you how individual customers behave.",
    definition: "The ecological fallacy is inferring individual-level relationships from group-level data, for example concluding that loyalty members spend less because stores with more members have smaller baskets. Group averages mix the individual effect with differences between groups, such as neighborhood income or store format, and the group-level correlation can be stronger, weaker or opposite in sign to the relationship inside every group. Individual questions need individual-level data, or at least multilevel models that separate within-group from between-group variation.",
    voiceLineage: {
      primaryVoice: "Judea Pearl · Everyday Statistical Traps",
      voiceId: "kohavi-pearl",
      traditionNote: "Named in sociology after Robinson's analysis of literacy and nativity by state, and read causally as group-level confounding that aggregation hides."
    },
    typicalValues: [
      "Correlations of group averages are often far larger in magnitude than the individual-level correlation",
      "Decompose any relationship into within-group and between-group components before interpreting it",
      "Zip, store and region aggregates answer questions about places, not people"
    ],
    implementationNotes: [
      "State whether the question is about individuals or groups before choosing the data grain.",
      "Fit a multilevel model with group fixed or random effects to separate within- from between-group slopes.",
      "Compute the relationship inside each group and compare it with the across-group correlation.",
      "If only aggregates exist, report findings as group-level and avoid individual targeting claims."
    ],
    antiPatterns: [
      "Concluding loyalty members spend less because high-loyalty stores have smaller baskets.",
      "Targeting individuals from zip-code-level income correlations.",
      "Reporting a country-level correlation as evidence about each user."
    ],
    triggerPhrases: [
      "stores with more members spend less",
      "zip code level correlation",
      "aggregate data about individuals",
      "region level analysis",
      "ecological fallacy",
      "average by store vs by customer"
    ],
    companionTerms: ["simpsons-paradox", "table-grain"],
    relatedTerms: ["avg-of-averages-simpson-sql", "collider-bias", "confounding-backdoor-criterion", "cohort-vs-calendar-aggregation"],
    promptRule: "Answer individual-level questions with individual-level data or multilevel models that separate within- and between-group effects.",
    promptAvoid: "inferring individual behavior from group-level correlations.",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "Across stores, more loyalty members means smaller baskets (correlation −0.98). Inside every store members spend $10 more: affluent stores have fewer members and bigger baskets, which store averages fold into one misleading slope.",
      rowLabels: ["Store A", "Store B", "Store C", "Store D"],
      colLabels: ["Loyalty-member share", "Average basket", "Member basket", "Non-member basket"],
      colorScale: "sequential",
      modes: [
        {
          id: "store",
          label: "Store-level aggregates",
          cells: [
            [
              { value: 20, display: "20%", detail: "Store A: 20% of shoppers are loyalty members" },
              { value: 52, display: "$52", detail: "Store A average basket: 0.2 × $60 + 0.8 × $50" },
              { value: 0, display: "hidden", detail: "Not visible in store-level data", state: "pruned" },
              { value: 0, display: "hidden", detail: "Not visible in store-level data", state: "pruned" }
            ],
            [
              { value: 40, display: "40%", detail: "Store B: 40% members" },
              { value: 42, display: "$42", detail: "Store B average basket: 0.4 × $48 + 0.6 × $38" },
              { value: 0, display: "hidden", detail: "Not visible in store-level data", state: "pruned" },
              { value: 0, display: "hidden", detail: "Not visible in store-level data", state: "pruned" }
            ],
            [
              { value: 60, display: "60%", detail: "Store C: 60% members" },
              { value: 36, display: "$36", detail: "Store C average basket: 0.6 × $40 + 0.4 × $30" },
              { value: 0, display: "hidden", detail: "Not visible in store-level data", state: "pruned" },
              { value: 0, display: "hidden", detail: "Not visible in store-level data", state: "pruned" }
            ],
            [
              { value: 80, display: "80%", detail: "Store D: 80% members" },
              { value: 32, display: "$32", detail: "Store D average basket: 0.8 × $34 + 0.2 × $24" },
              { value: 0, display: "hidden", detail: "Not visible in store-level data", state: "pruned" },
              { value: 0, display: "hidden", detail: "Not visible in store-level data", state: "pruned" }
            ]
          ],
          summaryReadout: { label: "Store-level correlation of member share and basket", value: "−0.98" }
        },
        {
          id: "individual",
          label: "Individuals within each store",
          cells: [
            [
              { value: 20, display: "20%", detail: "Store A: 20% members" },
              { value: 52, display: "$52", detail: "Store A average basket" },
              { value: 60, display: "$60", detail: "Store A members spend $10 more than non-members" },
              { value: 50, display: "$50", detail: "Store A non-members" }
            ],
            [
              { value: 40, display: "40%", detail: "Store B: 40% members" },
              { value: 42, display: "$42", detail: "Store B average basket" },
              { value: 48, display: "$48", detail: "Store B members spend $10 more" },
              { value: 38, display: "$38", detail: "Store B non-members" }
            ],
            [
              { value: 60, display: "60%", detail: "Store C: 60% members" },
              { value: 36, display: "$36", detail: "Store C average basket" },
              { value: 40, display: "$40", detail: "Store C members spend $10 more" },
              { value: 30, display: "$30", detail: "Store C non-members" }
            ],
            [
              { value: 80, display: "80%", detail: "Store D: 80% members" },
              { value: 32, display: "$32", detail: "Store D average basket" },
              { value: 34, display: "$34", detail: "Store D members spend $10 more" },
              { value: 24, display: "$24", detail: "Store D non-members" }
            ]
          ],
          summaryReadout: { label: "Member minus non-member basket, every store", value: "+$10" }
        }
      ]
    }
  },
  {
    slug: "base-rate-neglect",
    term: "Base rate neglect (Bayesian posterior)",
    aka: ["base rate fallacy", "false positive paradox", "positive predictive value", "prior probability neglect", "precision at low prevalence"],
    domain: "statistics-experimentation-causal",
    short: "A 95%-accurate detector on a 0.5% base rate is wrong on most of its flags; start from the prior.",
    definition: "Base rate neglect is judging the probability that a flag is right from the test's accuracy alone, ignoring how rare the condition is. A fraud model with 95% sensitivity and 95% specificity, applied where 0.5% of transactions are fraudulent, flags about 5.5% of all transactions, and fewer than 9% of those flags are real fraud. The same arithmetic governs experimentation: when few ideas truly win, a large share of significant results are false positives, so precision must come from the base rate via Bayes' rule before anyone acts on a flag.",
    voiceLineage: {
      primaryVoice: "Ron Kohavi · Everyday Statistical Traps",
      voiceId: "kohavi-pearl",
      traditionNote: "Grounded in Bayes' rule and the Kahneman–Tversky research on intuitive probability, and in the controlled-experiment practice of reporting false-positive risk alongside p-values."
    },
    typicalValues: [
      "Precision = sensitivity × base rate ÷ (sensitivity × base rate + (1 − specificity) × (1 − base rate))",
      "At a 0.5% base rate, even 99% specificity leaves a 95%-sensitive detector near 32% precision",
      "In experimentation, false-positive risk depends on the share of ideas that truly win, not only on α"
    ],
    implementationNotes: [
      "Estimate the base rate from labeled history before quoting any detector's accuracy.",
      "Report precision and recall at the operating threshold instead of overall accuracy.",
      "For experiment programs, estimate the historical win rate and report false-positive risk for significant results.",
      "Require replication or a stricter threshold when the prior is low."
    ],
    antiPatterns: [
      "Saying a 95%-accurate churn model means 95% of flagged users will churn.",
      "Treating a single p < 0.05 result as 95% likely to be a true win.",
      "Quoting accuracy on a balanced test set for a production population with a 1% base rate."
    ],
    triggerPhrases: [
      "95 percent accurate model",
      "how many flags are real",
      "false positive paradox",
      "rare event detection",
      "probability the alert is real",
      "base rate"
    ],
    companionTerms: ["precision-recall-threshold", "class-imbalance-pr-auc", "bayesian-vs-frequentist-ab"],
    relatedTerms: ["p-value-vs-effect-size", "multiple-testing-fdr-bonferroni", "confusion-matrix-cost-sensitive", "twymans-law"],
    promptRule: "Compute precision or false-positive risk from the base rate with Bayes' rule before interpreting any flag or significant result.",
    promptAvoid: "reading accuracy or 1 − α as the probability that a flag is correct.",
    demoConfig: {
      archetype: "ab-stat-calculator",
      caption: "If 10% of ideas truly win, a significant win at α = 5% with 80% power is a false positive 22% of the time. Drop the base rate to 0.5%, the fraud-detector regime, and about 86% of significant wins are false.",
      calculatorId: "false-positive-risk",
      sliders: [
        { id: "priorSuccess", label: "Base rate: share of ideas that truly win", min: 0.5, max: 50, step: 0.5, defaultValue: 10, unit: "%" },
        { id: "power", label: "Power (sensitivity)", min: 50, max: 95, step: 5, defaultValue: 80, unit: "%" },
        { id: "alpha", label: "Significance level α", min: 1, max: 10, step: 1, defaultValue: 5, unit: "%" }
      ],
      toggles: [{ id: "replicate", label: "Require an independent replication", defaultChecked: false }],
      verdictLabels: { pass: "Most flagged wins are real", fail: "Too many flagged wins are false positives" }
    }
  },
  {
    slug: "right-censoring-bias",
    term: "Right-censoring bias",
    aka: ["right censoring", "censored observations", "incomplete follow-up", "still-active users", "censoring bias"],
    domain: "statistics-experimentation-causal",
    short: "Averaging only finished durations ignores users still waiting, so times-to-event look too short.",
    definition: "Right censoring occurs when the event of interest, such as conversion, churn or repayment, has not happened yet for some users by the end of observation, so their true duration is known only to exceed the follow-up time. Averaging durations over users who completed the event drops exactly the long durations and understates time-to-convert or tenure, while treating censored users as never converting overstates it. Survival methods such as Kaplan-Meier curves and hazard models use censored users correctly, counting them as at risk until they leave observation.",
    voiceLineage: {
      primaryVoice: "Ron Kohavi · Everyday Statistical Traps",
      voiceId: "kohavi-pearl",
      traditionNote: "Central to survival analysis and to experiment readouts on time-to-event metrics, where who is observed to finish depends on how long they took."
    },
    typicalValues: [
      "Report median time-to-event from a Kaplan-Meier curve, not the mean of completed durations",
      "Recent cohorts are the most censored; compare cohorts at equal follow-up ages",
      "If 40% of a cohort is still active, its mean tenure cannot be computed without a tail assumption"
    ],
    implementationNotes: [
      "Build one row per user with duration = event time or censoring time, plus an event flag.",
      "Estimate a Kaplan-Meier curve, for example with `lifelines` KaplanMeierFitter, and read medians and percentiles from it.",
      "Use Cox or parametric survival models for covariate effects instead of regressions on completed durations.",
      "Without survival tooling, compare cohorts at a common age, such as 30-day conversion."
    ],
    antiPatterns: [
      "Computing average days to first purchase from users who already purchased.",
      "Declaring a recent cohort faster to convert because only its fast converters have converted so far.",
      "Coding still-active subscribers as churned at the end of the window."
    ],
    triggerPhrases: [
      "average time to convert",
      "average tenure",
      "users who haven't converted yet",
      "still active customers",
      "time to first purchase",
      "censored data"
    ],
    companionTerms: ["kaplan-meier-survival-curve", "cox-proportional-hazards", "immortal-time-bias"],
    relatedTerms: ["selection-bias-truncation", "survivorship-bias", "cohort-retention", "stockout-censored-demand"],
    promptRule: "Treat unfinished durations as censored and estimate time-to-event with survival methods, not averages of completed events.",
    promptAvoid: "means of completed durations, or censored users coded as failures.",
    demoConfig: {
      archetype: "distribution-drift-lab",
      caption: "Grey is the true time to first purchase; color is what a query over completed purchases sees when slow buyers are still waiting. Censoring the two slowest bins shifts the mean 19.4% too early.",
      metricLabel: "Days from signup to first purchase",
      baselineBins: [26, 18, 16, 14, 10, 9, 7],
      binLabels: ["0–7", "8–14", "15–30", "31–60", "61–90", "91–180", "180+"],
      sliders: [
        { id: "truncateAbove", label: "Slow buyers still waiting (censored bins)", min: 0, max: 4, step: 1, defaultValue: 2 }
      ],
      toggles: [{ id: "showReference", label: "Show true durations", defaultChecked: true }],
      statLabel: "Mean Shift %",
      alertThreshold: 10
    }
  },
  {
    slug: "multicollinearity-vif",
    term: "Multicollinearity & variance inflation (VIF)",
    aka: ["multicollinearity", "variance inflation factor", "VIF", "collinear predictors", "coefficient instability"],
    domain: "statistics-experimentation-causal",
    short: "Correlated predictors make coefficients unstable, flip their signs and inflate standard errors.",
    definition: "Multicollinearity arises when predictors are strongly correlated, such as spend, impressions and clicks in a marketing model, so the data cannot separate their individual contributions. Predictions can stay accurate, but individual coefficients become unstable: standard errors grow by the square root of the variance inflation factor, signs flip between samples, and significant predictors lose significance once a correlated partner enters the model. Interpret coefficients only after checking VIFs, then combine, drop or regularize collinear predictors, or ask a causal question the data can actually answer.",
    voiceLineage: {
      primaryVoice: "Judea Pearl · Everyday Statistical Traps",
      voiceId: "kohavi-pearl",
      traditionNote: "A regression-diagnostics staple, read causally as the warning that coefficients in a multivariable model are not automatically effects, a point graphical models make explicit."
    },
    typicalValues: [
      "VIF = 1 ÷ (1 − R²) from regressing a predictor on the others; r = 0.97 between two predictors gives VIF ≈ 16.9",
      "VIF above 5–10 means that predictor's coefficient should not be interpreted on its own",
      "Standard errors scale with √VIF, so a VIF of 16.9 roughly quadruples them"
    ],
    implementationNotes: [
      "Compute VIFs (`variance_inflation_factor` in statsmodels) before reading any coefficient.",
      "Combine collinear predictors into one index, or keep the one closest to the causal question.",
      "Use ridge regression or Bayesian priors when prediction, not interpretation, is the goal.",
      "For causal questions, choose controls from a DAG instead of adding every correlated metric."
    ],
    antiPatterns: [
      "Reporting that spend hurts sales because its coefficient turned negative once impressions entered the model.",
      "Dropping a predictor because it lost significance after a collinear partner was added.",
      "Reading marketing-mix coefficients for channels that always run together as separate effects."
    ],
    triggerPhrases: [
      "coefficient flipped sign",
      "predictor lost significance",
      "correlated features in regression",
      "variance inflation factor",
      "spend and impressions together",
      "multicollinearity"
    ],
    companionTerms: ["marketing-mix-modeling-mmm", "causal-dag-structural", "regularization-l1-l2-dropout"],
    relatedTerms: ["shap-feature-attribution", "confounding-backdoor-criterion", "spurious-time-series-correlation", "mediator-vs-confounder", "linear-regression"],
    promptRule: "Check VIFs before interpreting coefficients, and combine, drop or regularize collinear predictors.",
    promptAvoid: "interpreting individual coefficients of highly collinear predictors.",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "Illustrative sales regression. With spend alone the coefficient is a stable +2.10; add impressions (r = 0.97 with spend) and VIF hits 16.9, spend flips to −0.40 and its standard error grows about 4×.",
      rowLabels: ["Paid spend", "Impressions", "Seasonality index"],
      colLabels: ["Coefficient", "Std. error", "VIF"],
      colorScale: "diverging",
      modes: [
        {
          id: "spend",
          label: "Spend + seasonality",
          cells: [
            [
              { value: 2.1, display: "+2.10", detail: "Sales per unit of spend, holding seasonality fixed" },
              { value: 0.2, display: "0.20", detail: "Tight standard error" },
              { value: 1.1, display: "1.1", detail: "Spend is nearly uncorrelated with seasonality" }
            ],
            [
              { value: 0, display: "—", detail: "Not in the model", state: "pruned" },
              { value: 0, display: "—", detail: "Not in the model", state: "pruned" },
              { value: 0, display: "—", detail: "Not in the model", state: "pruned" }
            ],
            [
              { value: 0.8, display: "+0.80", detail: "Seasonal lift per index point" },
              { value: 0.15, display: "0.15", detail: "Tight standard error" },
              { value: 1.1, display: "1.1", detail: "Low collinearity" }
            ]
          ],
          summaryReadout: { label: "Max VIF", value: "1.1: coefficients interpretable" }
        },
        {
          id: "both",
          label: "Add impressions (r = 0.97 with spend)",
          cells: [
            [
              { value: -0.4, display: "−0.40", detail: "Sign flips: the model cannot separate spend from impressions", state: "warn" },
              { value: 0.82, display: "0.82", detail: "Standard error 4.1× larger, √16.9", state: "warn" },
              { value: 16.9, display: "16.9", detail: "1 ÷ (1 − 0.97²) = 16.9", state: "warn" }
            ],
            [
              { value: 0.09, display: "+0.09", detail: "Absorbs most of spend's effect", state: "warn" },
              { value: 0.04, display: "0.04", detail: "Inflated by the same collinearity", state: "warn" },
              { value: 16.9, display: "16.9", detail: "Collinear with spend", state: "warn" }
            ],
            [
              { value: 0.8, display: "+0.80", detail: "Unaffected: seasonality is not collinear" },
              { value: 0.16, display: "0.16", detail: "Barely changes" },
              { value: 1.1, display: "1.1", detail: "Low collinearity" }
            ]
          ],
          summaryReadout: { label: "Max VIF", value: "16.9: spend's sign flips and its SE grows 4.1×" }
        },
        {
          id: "index",
          label: "Combine into one media index",
          cells: [
            [
              { value: 1.95, display: "+1.95", detail: "Spend and impressions combined into one standardized media index" },
              { value: 0.19, display: "0.19", detail: "Stable again" },
              { value: 1.1, display: "1.1", detail: "One media variable, low collinearity" }
            ],
            [
              { value: 0, display: "—", detail: "Folded into the media index", state: "pruned" },
              { value: 0, display: "—", detail: "Folded into the media index", state: "pruned" },
              { value: 0, display: "—", detail: "Folded into the media index", state: "pruned" }
            ],
            [
              { value: 0.8, display: "+0.80", detail: "Seasonal lift per index point" },
              { value: 0.15, display: "0.15", detail: "Tight standard error" },
              { value: 1.1, display: "1.1", detail: "Low collinearity" }
            ]
          ],
          summaryReadout: { label: "Max VIF", value: "1.1: one stable media effect" }
        }
      ]
    }
  },
  {
    slug: "spurious-time-series-correlation",
    term: "Spurious correlation of non-stationary trends",
    aka: ["spurious regression", "nonsense correlation", "trending series correlation", "non-stationary correlation", "cointegration check"],
    domain: "statistics-experimentation-causal",
    short: "Two trending KPIs correlate at R² 0.9 by accident; difference or detrend before regressing.",
    definition: "Two series that both trend or wander, such as monthly active users and cloud cost, or revenue and headcount, show high correlation and a large R² even when they are causally unrelated, simply because each is non-stationary. Standard regression inference assumes stationary errors, so t-statistics on trending levels are wildly overconfident, which Granger and Newbold demonstrated by regressing independent random walks on each other. Test for unit roots, then model differences or growth rates, detrend, or test for cointegration before treating a correlation between time series as evidence.",
    voiceLineage: {
      primaryVoice: "Judea Pearl · Everyday Statistical Traps",
      voiceId: "kohavi-pearl",
      traditionNote: "Rooted in Yule's nonsense correlations and Granger and Newbold's spurious regressions, and read causally as a shared time trend acting as a confounder."
    },
    typicalValues: [
      "R² above the Durbin-Watson statistic is a classic spurious-regression warning",
      "Lag-1 autocorrelation of levels near 1 signals a unit root; confirm with ADF or KPSS before regressing",
      "Correlate period-over-period changes, not levels, unless the series are cointegrated"
    ],
    implementationNotes: [
      "Run ADF and KPSS tests on each series (`adfuller`, `kpss` in statsmodels).",
      "Regress first differences or log growth rates instead of levels.",
      "If both series have unit roots, test for cointegration (Engle-Granger or Johansen) before modeling levels.",
      "Check residual autocorrelation; a Durbin-Watson statistic far below 2 invalidates the inference."
    ],
    antiPatterns: [
      "Reporting R² = 0.94 between monthly users and support tickets as proof one drives the other.",
      "Using a trending KPI as a regressor in a forecast without differencing or a trend term.",
      "Correlating cumulative totals, which are non-stationary by construction."
    ],
    triggerPhrases: [
      "two metrics move together over time",
      "high r squared between trends",
      "correlation of monthly kpis",
      "both grew so they're related",
      "spurious correlation",
      "regress one time series on another"
    ],
    companionTerms: ["stationarity-differencing", "autocorrelation-acf-pacf", "confounding-backdoor-criterion"],
    relatedTerms: ["multicollinearity-vif", "residual-diagnostics-ljung-box", "correlation-vs-causation-aha", "structural-breaks-regime-shift"],
    promptRule: "Test time series for unit roots and correlate differences or growth rates, or test cointegration, before interpreting a correlation.",
    promptAvoid: "regressions or correlations on trending levels.",
    demoConfig: {
      archetype: "curve-slider-sim",
      caption: "A trending KPI in levels (random walk with drift) has a lag-1 ACF of 0.98 and its second-half mean sits 1.46 SD above the first, so any other trending series will appear to track it. Difference once and the ACF falls to −0.06.",
      xLabel: "Month",
      yLabel: "KPI (levels or differences)",
      xRange: [0, 120],
      yRange: [-20, 60],
      formulaId: "ar-unit-root",
      sliders: [
        { id: "differences", label: "Times differenced", min: 0, max: 2, step: 1, defaultValue: 0 },
        { id: "phi", label: "Persistence φ (1 = random walk)", min: 0, max: 1, step: 0.01, defaultValue: 1 },
        { id: "drift", label: "Shared trend per month", min: 0, max: 0.5, step: 0.05, defaultValue: 0.2 }
      ],
      readouts: [
        { id: "lag1Acf", label: "Lag-1 autocorrelation" },
        { id: "meanDriftRatio", label: "Mean shift between halves (SD units)" },
        { id: "varianceRatio", label: "Variance, 2nd half ÷ 1st half", unit: "x" }
      ]
    }
  },
  {
    slug: "benfords-law-anomaly-check",
    term: "Benford's law",
    aka: ["first-digit test", "digit distribution audit", "newcomb-benford law", "fabricated data check"],
    domain: "statistics-experimentation-causal",
    short: "Leading digits of natural amounts follow Benford's curve; big deviations flag broken or faked data.",
    definition: "In many naturally occurring datasets spanning several orders of magnitude, such as transaction amounts, invoices and populations, the leading digit is 1 about 30% of the time and 9 under 5% of the time, following log10(1 + 1/d). Fabricated, rounded, capped or truncated data tends to break that pattern, because people inventing numbers spread leading digits too evenly and systems that clamp or default values pile mass on specific digits. A digit-distribution test is a cheap forensic screen that says where to look, not proof of fraud, and it is meaningless for bounded or assigned numbers such as price points, ages or IDs.",
    voiceLineage: {
      primaryVoice: "Ron Kohavi · Everyday Statistical Traps",
      voiceId: "kohavi-pearl",
      traditionNote: "Observed by Newcomb and later Benford, and used in forensic accounting and data-quality auditing as a quick check that numbers behave like measurements rather than inventions."
    },
    typicalValues: [
      "Expected first-digit shares: 1: 30.1%, 2: 17.6%, 3: 12.5% … 9: 4.6%",
      "Needs data spanning at least two orders of magnitude, ideally thousands of records",
      "Score deviations with mean absolute deviation or chi-square, then drill into the digits and sources that deviate"
    ],
    implementationNotes: [
      "Extract the first non-zero significant digit with `FLOOR(ABS(amount) / POWER(10, FLOOR(LOG10(ABS(amount)))))` after filtering `amount <> 0 AND amount IS NOT NULL`, so sub-1 decimals like `0.045` yield `4` instead of `'0'`.",
      "Compare observed digit shares with log10(1 + 1/d) and compute MAD or chi-square.",
      "Slice by source system, vendor or employee to localize deviations.",
      "Exclude bounded, assigned or price-point fields where Benford does not apply."
    ],
    antiPatterns: [
      "Accusing a vendor of fraud from a Benford deviation alone.",
      "Running the test on round price points, ages or order IDs.",
      "Testing a few dozen records and treating noise as a signal."
    ],
    triggerPhrases: [
      "benford's law",
      "check for fabricated numbers",
      "leading digit distribution",
      "forensic data check",
      "are these transaction amounts real",
      "data looks made up"
    ],
    companionTerms: ["semantic-drift-unchanged-schema", "distribution-anomaly-monitor", "twymans-law"],
    relatedTerms: ["data-quality-dimensions", "volume-anomaly-detection", "aa-test-calibration", "mean-vs-median-skewed"],
    promptRule: "Screen naturally ranging amounts with a first-digit Benford test, localize deviations by source, and treat hits as leads, not proof.",
    promptAvoid: "Benford tests on bounded or assigned numbers, and fraud claims from deviations alone.",
    demoConfig: {
      archetype: "distribution-drift-lab",
      caption: "Grey is Benford's expected first-digit curve; color is a vendor's invoice amounts. Overusing high leading digits, as invented numbers tend to, pushes KS to 0.12 against a 0.05 alert; drill into that vendor's records.",
      metricLabel: "Leading digit of invoice amounts",
      baselineBins: [30.1, 17.6, 12.5, 9.7, 7.9, 6.7, 5.8, 5.1, 4.6],
      binLabels: ["1", "2", "3", "4", "5", "6", "7", "8", "9"],
      sliders: [
        { id: "skew", label: "Fabrication: high leading digits overused", min: 0, max: 3, step: 0.25, defaultValue: 1 },
        { id: "spread", label: "Rounding or clamping pulls digits together", min: 0.5, max: 1, step: 0.05, defaultValue: 1 }
      ],
      toggles: [{ id: "showReference", label: "Show the Benford expectation", defaultChecked: true }],
      statLabel: "KS",
      alertThreshold: 0.05
    }
  },
  {
    slug: "confidence-interval",
    term: "Confidence interval",
    aka: ["95% CI", "margin of error", "interval estimate", "confidence level"],
    domain: "statistics-experimentation-causal",
    short: "A range from a method that captures the true value in a stated share of repeated samples, such as 95%.",
    definition: "A confidence interval is a range computed from a sample by a method with a known long-run success rate. If the method's assumptions hold, about 95% of the 95% intervals from repeated samples contain the true value. That does not mean the one interval you computed has a 95% probability of containing it. To decide, check whether every value in the interval leads to the same action, and treat the result as inconclusive if not.",
    voiceLineage: {
      primaryVoice: "Ron Kohavi · Statistical Inference",
      voiceId: "kohavi-pearl",
      traditionNote: "This idea belongs to the frequentist tradition, which judges a method by how often it is right over many repeated samples and not by the chance that one result is right."
    },
    typicalValues: [
      "Large-sample interval: estimate ± z × standard error, with z = 1.645 for 90%, 1.96 for 95% and 2.576 for 99%.",
      "For a simple random sample, width shrinks with the square root of sample size: 4 times the data gives about half the width.",
      "Overlap example: independent estimates 10 and 13, each with standard error 1, have 95% intervals 8.04 to 11.96 and 11.04 to 14.96. They overlap, yet the interval for the difference is 0.23 to 5.77, which excludes 0."
    ],
    implementationNotes: [
      "Choose the metric, the confidence level and the smallest effect that matters before looking at results.",
      "Compute the standard error at the unit that was sampled or randomized, such as the user and not the page view.",
      "To compare two groups, compute one interval for the difference between them.",
      "Compare the whole interval with the smallest effect that matters. If part of it says ship and part says stop, the data has not settled the question.",
      "Report the estimate, interval, confidence level, sample size and method together. For a proportion that is near 0% or 100% or comes from a small sample, use a Wilson interval."
    ],
    antiPatterns: [
      "Writing that there is a 95% probability the true value is inside this interval, which states a posterior probability the method does not provide.",
      "Declaring no difference because two group intervals overlap, which can hide a difference that the interval for the difference would show.",
      "Treating an interval that includes 0 as proof of no effect, when it may also include effects large enough to matter.",
      "Reading the interval for a mean as the range that holds 95% of individual values, which badly understates how much individuals vary.",
      "Raising the confidence level to look more certain, which makes the interval wider for the same data."
    ],
    triggerPhrases: [
      "what does a 95% confidence interval mean",
      "is there a 95% chance the true value is in the interval",
      "confidence intervals overlap is it significant",
      "why is my confidence interval so wide",
      "how do I make the margin of error smaller",
      "confidence interval includes zero",
      "how to report uncertainty in a metric"
    ],
    companionTerms: ["statistical-power-mde", "p-value-vs-effect-size", "bootstrap-confidence-interval"],
    relatedTerms: [
      "bayesian-vs-frequentist-ab",
      "prediction-interval",
      "uncertainty-error-visualization",
      "type-i-vs-type-ii-error",
      "non-inferiority-equivalence-test"
    ],
    promptRule: "Report estimate, interval, level and sample size. To compare two groups, compute the interval of the difference and check that all of it supports the same action.",
    promptAvoid: "saying the true value has a 95% chance of being inside a computed interval, or judging a difference by whether two intervals overlap.",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "Twenty illustrative samples of order value. The true mean is $50 and the known SD is $30. Each interval either holds $50 or misses it. Here 19 of 20 hold it, but another batch of 20 could differ.",
      rowLabels: ["Samples 1 to 5", "Samples 6 to 10", "Samples 11 to 15", "Samples 16 to 20"],
      colLabels: ["1st", "2nd", "3rd", "4th", "5th"],
      colorScale: "status",
      modes: [
        {
          id: "misread",
          label: "Misread: 95% chance for each interval",
          cells: [
            [
              {
                value: 95,
                display: "95%?",
                detail: "$48.44 to $52.36, misread as having a 95% chance of holding the true mean.",
                state: "warn"
              },
              {
                value: 95,
                display: "95%?",
                detail: "$47.24 to $51.16, misread as having a 95% chance of holding the true mean.",
                state: "warn"
              },
              {
                value: 95,
                display: "95%?",
                detail: "$49.24 to $53.16, misread as having a 95% chance of holding the true mean.",
                state: "warn"
              },
              {
                value: 95,
                display: "95%?",
                detail: "$47.84 to $51.76, misread as having a 95% chance of holding the true mean.",
                state: "warn"
              },
              {
                value: 95,
                display: "95%?",
                detail: "$48.64 to $52.56, misread as having a 95% chance of holding the true mean.",
                state: "warn"
              }
            ],
            [
              {
                value: 95,
                display: "95%?",
                detail: "$46.64 to $50.56, misread as having a 95% chance of holding the true mean.",
                state: "warn"
              },
              {
                value: 95,
                display: "95%?",
                detail: "$48.24 to $52.16, misread as having a 95% chance of holding the true mean.",
                state: "warn"
              },
              {
                value: 95,
                display: "95%?",
                detail: "$48.84 to $52.76, misread as having a 95% chance of holding the true mean.",
                state: "warn"
              },
              {
                value: 95,
                display: "95%?",
                detail: "$47.44 to $51.36, misread as having a 95% chance of holding the true mean.",
                state: "warn"
              },
              {
                value: 95,
                display: "95%?",
                detail: "$50.24 to $54.16, misread as having a 95% chance of holding the true mean. It does not hold $50 at all.",
                state: "warn"
              }
            ],
            [
              {
                value: 95,
                display: "95%?",
                detail: "$47.64 to $51.56, misread as having a 95% chance of holding the true mean.",
                state: "warn"
              },
              {
                value: 95,
                display: "95%?",
                detail: "$49.64 to $53.56, misread as having a 95% chance of holding the true mean.",
                state: "warn"
              },
              {
                value: 95,
                display: "95%?",
                detail: "$47.04 to $50.96, misread as having a 95% chance of holding the true mean.",
                state: "warn"
              },
              {
                value: 95,
                display: "95%?",
                detail: "$48.04 to $51.96, misread as having a 95% chance of holding the true mean.",
                state: "warn"
              },
              {
                value: 95,
                display: "95%?",
                detail: "$48.44 to $52.36, misread as having a 95% chance of holding the true mean.",
                state: "warn"
              }
            ],
            [
              {
                value: 95,
                display: "95%?",
                detail: "$46.44 to $50.36, misread as having a 95% chance of holding the true mean.",
                state: "warn"
              },
              {
                value: 95,
                display: "95%?",
                detail: "$48.64 to $52.56, misread as having a 95% chance of holding the true mean.",
                state: "warn"
              },
              {
                value: 95,
                display: "95%?",
                detail: "$47.84 to $51.76, misread as having a 95% chance of holding the true mean.",
                state: "warn"
              },
              {
                value: 95,
                display: "95%?",
                detail: "$49.04 to $52.96, misread as having a 95% chance of holding the true mean.",
                state: "warn"
              },
              {
                value: 95,
                display: "95%?",
                detail: "$47.24 to $51.16, misread as having a 95% chance of holding the true mean.",
                state: "warn"
              }
            ]
          ],
          summaryReadout: {
            label: "Claim about each interval",
            value: "95% chance (wrong)"
          }
        },
        {
          id: "coverage",
          label: "Correct: coverage across samples, n = 900",
          cells: [
            [
              {
                value: 1,
                display: "holds",
                detail: "Mean $50.40, interval $48.44 to $52.36. Holds $50.",
                state: "active"
              },
              {
                value: 1,
                display: "holds",
                detail: "Mean $49.20, interval $47.24 to $51.16. Holds $50.",
                state: "active"
              },
              {
                value: 1,
                display: "holds",
                detail: "Mean $51.20, interval $49.24 to $53.16. Holds $50.",
                state: "active"
              },
              {
                value: 1,
                display: "holds",
                detail: "Mean $49.80, interval $47.84 to $51.76. Holds $50.",
                state: "active"
              },
              {
                value: 1,
                display: "holds",
                detail: "Mean $50.60, interval $48.64 to $52.56. Holds $50.",
                state: "active"
              }
            ],
            [
              {
                value: 1,
                display: "holds",
                detail: "Mean $48.60, interval $46.64 to $50.56. Holds $50.",
                state: "active"
              },
              {
                value: 1,
                display: "holds",
                detail: "Mean $50.20, interval $48.24 to $52.16. Holds $50.",
                state: "active"
              },
              {
                value: 1,
                display: "holds",
                detail: "Mean $50.80, interval $48.84 to $52.76. Holds $50.",
                state: "active"
              },
              {
                value: 1,
                display: "holds",
                detail: "Mean $49.40, interval $47.44 to $51.36. Holds $50.",
                state: "active"
              },
              {
                value: 0,
                display: "misses",
                detail: "Mean $52.20, interval $50.24 to $54.16. Misses $50.",
                state: "warn"
              }
            ],
            [
              {
                value: 1,
                display: "holds",
                detail: "Mean $49.60, interval $47.64 to $51.56. Holds $50.",
                state: "active"
              },
              {
                value: 1,
                display: "holds",
                detail: "Mean $51.60, interval $49.64 to $53.56. Holds $50.",
                state: "active"
              },
              {
                value: 1,
                display: "holds",
                detail: "Mean $49.00, interval $47.04 to $50.96. Holds $50.",
                state: "active"
              },
              {
                value: 1,
                display: "holds",
                detail: "Mean $50.00, interval $48.04 to $51.96. Holds $50.",
                state: "active"
              },
              {
                value: 1,
                display: "holds",
                detail: "Mean $50.40, interval $48.44 to $52.36. Holds $50.",
                state: "active"
              }
            ],
            [
              {
                value: 1,
                display: "holds",
                detail: "Mean $48.40, interval $46.44 to $50.36. Holds $50.",
                state: "active"
              },
              {
                value: 1,
                display: "holds",
                detail: "Mean $50.60, interval $48.64 to $52.56. Holds $50.",
                state: "active"
              },
              {
                value: 1,
                display: "holds",
                detail: "Mean $49.80, interval $47.84 to $51.76. Holds $50.",
                state: "active"
              },
              {
                value: 1,
                display: "holds",
                detail: "Mean $51.00, interval $49.04 to $52.96. Holds $50.",
                state: "active"
              },
              {
                value: 1,
                display: "holds",
                detail: "Mean $49.20, interval $47.24 to $51.16. Holds $50.",
                state: "active"
              }
            ]
          ],
          summaryReadout: {
            label: "Intervals that hold $50",
            value: "19 of 20 (95%), each ± $1.96"
          }
        },
        {
          id: "larger-sample",
          label: "Same coverage, half the width, n = 3,600",
          cells: [
            [
              {
                value: 1,
                display: "holds",
                detail: "Mean $50.20, interval $49.22 to $51.18. Holds $50.",
                state: "active"
              },
              {
                value: 1,
                display: "holds",
                detail: "Mean $49.60, interval $48.62 to $50.58. Holds $50.",
                state: "active"
              },
              {
                value: 1,
                display: "holds",
                detail: "Mean $50.60, interval $49.62 to $51.58. Holds $50.",
                state: "active"
              },
              {
                value: 1,
                display: "holds",
                detail: "Mean $49.90, interval $48.92 to $50.88. Holds $50.",
                state: "active"
              },
              {
                value: 1,
                display: "holds",
                detail: "Mean $50.30, interval $49.32 to $51.28. Holds $50.",
                state: "active"
              }
            ],
            [
              {
                value: 1,
                display: "holds",
                detail: "Mean $49.30, interval $48.32 to $50.28. Holds $50.",
                state: "active"
              },
              {
                value: 1,
                display: "holds",
                detail: "Mean $50.10, interval $49.12 to $51.08. Holds $50.",
                state: "active"
              },
              {
                value: 1,
                display: "holds",
                detail: "Mean $50.40, interval $49.42 to $51.38. Holds $50.",
                state: "active"
              },
              {
                value: 1,
                display: "holds",
                detail: "Mean $49.70, interval $48.72 to $50.68. Holds $50.",
                state: "active"
              },
              {
                value: 0,
                display: "misses",
                detail: "Mean $51.10, interval $50.12 to $52.08. Misses $50.",
                state: "warn"
              }
            ],
            [
              {
                value: 1,
                display: "holds",
                detail: "Mean $49.80, interval $48.82 to $50.78. Holds $50.",
                state: "active"
              },
              {
                value: 1,
                display: "holds",
                detail: "Mean $50.80, interval $49.82 to $51.78. Holds $50.",
                state: "active"
              },
              {
                value: 1,
                display: "holds",
                detail: "Mean $49.50, interval $48.52 to $50.48. Holds $50.",
                state: "active"
              },
              {
                value: 1,
                display: "holds",
                detail: "Mean $50.00, interval $49.02 to $50.98. Holds $50.",
                state: "active"
              },
              {
                value: 1,
                display: "holds",
                detail: "Mean $50.20, interval $49.22 to $51.18. Holds $50.",
                state: "active"
              }
            ],
            [
              {
                value: 1,
                display: "holds",
                detail: "Mean $49.20, interval $48.22 to $50.18. Holds $50.",
                state: "active"
              },
              {
                value: 1,
                display: "holds",
                detail: "Mean $50.30, interval $49.32 to $51.28. Holds $50.",
                state: "active"
              },
              {
                value: 1,
                display: "holds",
                detail: "Mean $49.90, interval $48.92 to $50.88. Holds $50.",
                state: "active"
              },
              {
                value: 1,
                display: "holds",
                detail: "Mean $50.50, interval $49.52 to $51.48. Holds $50.",
                state: "active"
              },
              {
                value: 1,
                display: "holds",
                detail: "Mean $49.60, interval $48.62 to $50.58. Holds $50.",
                state: "active"
              }
            ]
          ],
          summaryReadout: {
            label: "Intervals that hold $50",
            value: "19 of 20 (95%), each ± $0.98"
          }
        }
      ]
    }
  },
  {
    slug: "ab-test-randomized-experiment",
    term: "A/B test (randomized controlled experiment)",
    aka: ["split test", "online controlled experiment", "randomized controlled trial", "RCT", "bucket test"],
    domain: "statistics-experimentation-causal",
    short: "Randomly split users between versions so a difference in results can be credited to the change.",
    definition: "An A/B test randomly assigns users to a control version or a changed version and compares their outcomes. Random assignment makes the groups alike on average, including in ways you did not measure, so a difference beyond chance can be credited to the change. Without it, people who chose a feature may differ from those who did not, and that gap looks like an effect. Run a test when the result could change your decision, you have enough traffic to detect an effect that matters, and one user's assignment does not affect another user's outcome.",
    voiceLineage: {
      primaryVoice: "Ron Kohavi · Trustworthy Experiments",
      voiceId: "kohavi-pearl",
      traditionNote: "Online experimentation adapts the randomized trial to software, treating a product change as a question that random assignment and a preset metric can answer."
    },
    typicalValues: [
      "Users per arm for about 80% power at a two-sided 5% level: 16 × variance ÷ (smallest effect that matters)².",
      "Example: a 5% conversion rate and a 0.5 percentage point effect need 16 × 0.0475 ÷ 0.005² = 30,400 users per arm.",
      "Split: 50/50 gives the most power for a fixed total when both arms have similar variance.",
      "Duration: run for whole weeks, with at least one full week, so every day of the week is covered."
    ],
    implementationNotes: [
      "Write the decision first: which result means ship, which means stop, and which primary metric decides it.",
      "Compute the sample size from the baseline and the smallest effect that matters. If your traffic cannot reach it in a useful time, do not run the test as planned.",
      "Assign each user with a stable hash of user ID and experiment ID, so the same user always sees the same version.",
      "Check that arm counts match the planned split, then compare users by the arm they were assigned to and report an interval for the difference.",
      "If you cannot randomize, consider a method such as difference-in-differences and state its assumptions. For a clear bug fix or a legal requirement, ship directly with a staged rollout and monitoring."
    ],
    antiPatterns: [
      "Comparing users who adopted a feature with users who did not and calling the gap lift, which credits the feature for who chose it.",
      "Comparing the week before launch with the week after, which mixes the change with seasonality, campaigns and other releases.",
      "Assigning by signup date, region or device and calling it random, which builds existing group differences into the result.",
      "Running a test with too little traffic and reading a flat result as no effect, which can discard a useful change.",
      "Picking a new random version on each page load, so one user sees both versions and the arms no longer represent separate experiences."
    ],
    triggerPhrases: [
      "should I A/B test this",
      "did this feature actually cause the increase",
      "how do I set up a split test",
      "users of the new feature convert better",
      "do we have enough traffic for an A/B test",
      "can I just ship it and compare before and after",
      "why do we need a control group"
    ],
    companionTerms: ["statistical-power-mde", "overall-evaluation-criterion", "sample-ratio-mismatch-srm"],
    relatedTerms: [
      "self-selection-feature-usage",
      "network-effects-sutva",
      "difference-in-differences",
      "confidence-interval",
      "progressive-rollout-release-rings"
    ],
    promptRule: "Randomly assign users before exposure, set one primary metric and sample size, and compare arms as assigned. If traffic is too low or users affect each other, pick another design.",
    promptAvoid: "claiming a causal lift from users who chose the feature, or from a before and after comparison.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "Toy data where the feature adds exactly 1 order per user. Heavy buyers chose it, so adopters look 5.0 orders better. Random assignment shows the real +1.0. Real tests need far more users for groups to balance.",
      leftTable: {
        name: "feature_log",
        columns: ["user_id", "prior_orders", "used_feature", "orders_after"],
        rows: [
          [1, 6, "yes", 7],
          [2, 6, "yes", 7],
          [3, 5, "yes", 6],
          [4, 5, "yes", 6],
          [5, 2, "no", 2],
          [6, 2, "no", 2],
          [7, 1, "no", 1],
          [8, 1, "no", 1]
        ]
      },
      rightTable: {
        name: "experiment",
        columns: ["user_id", "prior_orders", "arm", "orders_after"],
        rows: [
          [1, 6, "treatment", 7],
          [2, 6, "control", 6],
          [3, 5, "control", 5],
          [4, 5, "treatment", 6],
          [5, 2, "control", 2],
          [6, 2, "treatment", 3],
          [7, 1, "treatment", 2],
          [8, 1, "control", 1]
        ]
      },
      modes: [
        {
          id: "self-selected",
          label: "Compare adopters with non-adopters",
          sqlSnippet: "-- PostgreSQL\nSELECT used_feature,\n       COUNT(*) AS users,\n       ROUND(AVG(prior_orders), 1) AS avg_prior,\n       ROUND(AVG(orders_after), 1) AS avg_after\nFROM feature_log\nGROUP BY used_feature\nORDER BY used_feature;",
          outputColumns: ["used_feature", "users", "avg_prior", "avg_after"],
          outputRows: [
            ["no", 4, 1.5, 1.5],
            ["yes", 4, 5.5, 6.5]
          ],
          status: "error",
          metricReadout: {
            label: "Apparent lift",
            value: "+5.0 orders per user",
            delta: "4.0 of it existed before the feature"
          },
          highlightRows: [1]
        },
        {
          id: "randomized",
          label: "Compare randomly assigned arms",
          sqlSnippet: "-- PostgreSQL\nSELECT arm,\n       COUNT(*) AS users,\n       ROUND(AVG(prior_orders), 1) AS avg_prior,\n       ROUND(AVG(orders_after), 1) AS avg_after\nFROM experiment\nGROUP BY arm\nORDER BY arm;",
          outputColumns: ["arm", "users", "avg_prior", "avg_after"],
          outputRows: [
            ["control", 4, 3.5, 3.5],
            ["treatment", 4, 3.5, 4.5]
          ],
          status: "ok",
          metricReadout: {
            label: "Measured lift",
            value: "+1.0 orders per user",
            delta: "Prior orders match at 3.5"
          },
          highlightRows: [1]
        }
      ]
    }
  },
  {
    slug: "type-i-vs-type-ii-error",
    term: "Type I vs. Type II error",
    aka: [
      "false positive vs false negative",
      "alpha and beta error",
      "type 1 and type 2 error",
      "significance level vs power"
    ],
    domain: "statistics-experimentation-causal",
    short: "Set alpha and power by what a false launch and a missed win would each cost you, not by the 5% and 80% defaults.",
    definition: "A Type I error is a false positive: the test declares an effect that does not exist. A Type II error is a false negative: the test misses an effect that does exist. Alpha caps the first risk, and power (1 minus beta) controls the second for a chosen effect size, so using 5% and 80% everywhere accepts the same risks for a costly migration and a cheap copy change. Lower alpha when a false launch is expensive or hard to reverse, raise power when a missed win is expensive, and pay for both with sample size.",
    voiceLineage: {
      primaryVoice: "Ron Kohavi · Error Control",
      voiceId: "kohavi-pearl",
      traditionNote: "Online experimentation inherits the Neyman-Pearson approach to testing, which fixes long-run error rates before the data arrives and treats each test as a decision with consequences."
    },
    typicalValues: [
      "Common default: alpha 5% and power 80%, which makes beta 20%, four times alpha.",
      "Two-sided alpha of 5% with no true effect: about 2.5% of tests show a false win and 2.5% show a false loss.",
      "Raising power from 80% to 90% at two-sided alpha 5% needs about 34% more sample.",
      "Cutting one-sided alpha from 5% to 1% at 80% power needs about 62% more sample."
    ],
    implementationNotes: [
      "Write down the cost of launching a change that does nothing or harms users, including upkeep and rollback.",
      "Write down the value lost if a real effect of the minimum size you care about is missed.",
      "Estimate p, the share of similar past tests with a real lift of the size you care about and the rest having none, then compare options with (1 - p) × alpha (alpha/2 if two-sided) × false launch cost + p × beta × missed win cost. Judge harmful effects separately.",
      "Compute the sample size for the chosen alpha, power and minimum effect. If traffic is too low, decide which error you will accept more of.",
      "Record alpha, power, the minimum effect and whether the test is one-sided or two-sided before launch."
    ],
    antiPatterns: [
      "Hardcoding alpha 0.05 and power 0.80 in every test plan, which gives irreversible changes the same false launch risk as trivial ones.",
      "Lowering alpha without recomputing sample size, which cuts power and hides more real wins.",
      "Reporting a non-significant result as proof of no effect, which discards real wins and overlooks real harm in underpowered tests.",
      "Reading alpha as the share of declared wins that are false, which understates false launches when few ideas work.",
      "Loosening alpha after seeing the result, which makes the stated false positive rate untrue."
    ],
    triggerPhrases: [
      "what is the difference between type 1 and type 2 error",
      "should I use 0.05 or 0.01 for my ab test",
      "is 80% power enough",
      "false positive vs false negative in ab testing",
      "how do I choose a significance level",
      "we shipped a winning test and nothing improved",
      "test was not significant but I think the change works"
    ],
    companionTerms: ["statistical-power-mde", "ab-test-randomized-experiment", "confusion-matrix-cost-sensitive"],
    relatedTerms: [
      "p-value-vs-effect-size",
      "base-rate-neglect",
      "multiple-testing-fdr-bonferroni",
      "peeking-problem-p-hacking",
      "one-way-two-way-door-decisions"
    ],
    promptRule: "Before launch, write down the cost of a false win and of a missed win, then choose alpha and power from them and size the test to meet both.",
    promptAvoid: "defaulting to 5% alpha and 80% power without comparing the two error costs",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "Expected results for 1,000 tests: 800 have no effect and 200 have a real lift. A false launch costs 5 units, a missed win costs 1, and alpha is one-sided.",
      rowLabels: ["No real effect (800)", "Real lift (200)"],
      colLabels: ["Do not launch", "Launch"],
      colorScale: "status",
      modes: [
        {
          id: "default-5-80",
          label: "Default: alpha 5%, power 80%",
          cells: [
            [
              {
                value: 760,
                display: "760",
                detail: "Correct hold: 95% of the 800 tests with no effect are not launched.",
                state: "active"
              },
              {
                value: 40,
                display: "40 false launches",
                detail: "Type I error: 5% of 800 is 40. At 5 units each, that costs 200 units. These are 40 of 200 launches, or 20%.",
                state: "warn"
              }
            ],
            [
              {
                value: 40,
                display: "40 missed wins",
                detail: "Type II error: 20% of 200 is 40. At 1 unit each, that costs 40 units.",
                state: "warn"
              },
              {
                value: 160,
                display: "160",
                detail: "Correct launch: 80% power finds 160 of the 200 real lifts.",
                state: "active"
              }
            ]
          ],
          summaryReadout: {
            label: "Total error cost",
            value: "240 units (200 + 40)"
          }
        },
        {
          id: "strict-same-traffic",
          label: "Alpha 1%, same traffic",
          cells: [
            [
              {
                value: 792,
                display: "792",
                detail: "Correct hold: 99% of the 800 tests with no effect are not launched.",
                state: "active"
              },
              {
                value: 8,
                display: "8 false launches",
                detail: "Type I error: 1% of 800 is 8. At 5 units each, that costs 40 units.",
                state: "warn"
              }
            ],
            [
              {
                value: 87,
                display: "87 missed wins",
                detail: "Type II error: with the same sample, power falls to about 56.4%, so about 87 of 200 lifts are missed. That costs 87 units.",
                state: "warn"
              },
              {
                value: 113,
                display: "113",
                detail: "Correct launch: about 56.4% power finds about 113 of the 200 real lifts.",
                state: "active"
              }
            ]
          ],
          summaryReadout: {
            label: "Total error cost",
            value: "127 units (40 + 87)"
          }
        },
        {
          id: "strict-resized",
          label: "Alpha 1%, power 80%, 62% more traffic",
          cells: [
            [
              {
                value: 792,
                display: "792",
                detail: "Correct hold: 99% of the 800 tests with no effect are not launched.",
                state: "active"
              },
              {
                value: 8,
                display: "8 false launches",
                detail: "Type I error: 1% of 800 is 8. At 5 units each, that costs 40 units. These are 8 of 168 launches, or about 4.8%.",
                state: "warn"
              }
            ],
            [
              {
                value: 40,
                display: "40 missed wins",
                detail: "Type II error: about 62% more sample per test restores 80% power, so 40 lifts are missed. That costs 40 units.",
                state: "warn"
              },
              {
                value: 160,
                display: "160",
                detail: "Correct launch: 80% power finds 160 of the 200 real lifts.",
                state: "active"
              }
            ]
          ],
          summaryReadout: {
            label: "Total error cost",
            value: "80 units (40 + 40), before traffic cost"
          }
        }
      ]
    }
  },
  {
    slug: "central-limit-theorem",
    term: "Central limit theorem",
    aka: [
      "CLT",
      "sampling distribution of the mean",
      "normal approximation to the mean",
      "central limit theorem for sample means"
    ],
    domain: "statistics-experimentation-causal",
    short: "Averages from repeated large samples can follow a bell-shaped distribution even when individual values do not.",
    definition: "The central limit theorem explains why averages from repeated samples tend to form a bell-shaped distribution as each sample grows. The standard version assumes independent observations from the same distribution with finite, positive variance. The individual observations keep their original distribution. Check how well the normal approximation works for your data because no single sample size guarantees a good fit.",
    voiceLineage: {
      primaryVoice: "Ron Kohavi · Central limit theorem",
      voiceId: "kohavi-pearl",
      traditionNote: "Controlled experimentation studies how estimates vary across repeated samples before using them to judge an observed difference."
    },
    typicalValues: [
      "For n independent observations from the same population, the sample mean has standard error σ/√n, where σ is the population standard deviation.",
      "Quadrupling the sample size halves the standard error under those assumptions.",
      "Treat 30 observations as no guarantee of a good normal approximation, especially for strongly skewed data."
    ],
    implementationNotes: [
      "Identify the independent sampling unit, such as a customer whose total orders you want to average.",
      "Check whether repeated observations or shared groups make the units dependent.",
      "Simulate repeated samples from a plausible population at the planned sample size and record each sample mean.",
      "Compare the distribution of those means with a normal curve, especially in the tails used for your decision.",
      "If the approximation is poor, increase the sample size or use an inference method suited to the sampling design and outcome."
    ],
    antiPatterns: [
      "Applying a normal curve to individual purchase amounts can misstate the chance of an unusually large purchase.",
      "Treating 30 observations as a universal cutoff can produce inaccurate confidence intervals.",
      "Counting correlated events from the same user as independent observations can understate uncertainty.",
      "Increasing the number of simulation runs while keeping each sample small can reproduce the same skewed sampling distribution more precisely."
    ],
    triggerPhrases: [
      "why are sample means normally distributed",
      "does the central limit theorem make my data normal",
      "is 30 observations enough for a normal approximation",
      "can I use a normal confidence interval for skewed data",
      "why does standard error shrink with sample size",
      "simulate the sampling distribution of a mean"
    ],
    companionTerms: ["standard-deviation", "confidence-interval", "power-law-heavy-tail-clt"],
    relatedTerms: [
      "bootstrap-confidence-interval",
      "cluster-randomized-experiment",
      "mean-vs-median-skewed",
      "statistical-power-mde",
      "histogram"
    ],
    promptRule: "Identify independent sampling units and check the finite-variance assumption. Assess the normal approximation for repeated sample means at the planned sample size.",
    promptAvoid: "assuming raw observations become normal, using 30 as a universal cutoff, or counting correlated rows as independent",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "Each visitor independently converts with probability 50%. Compare individual outcomes with the exact distribution of conversion rates for groups of 4 visitors.",
      rowLabels: ["Probability"],
      colLabels: ["0%", "25%", "50%", "75%", "100%"],
      colorScale: "sequential",
      modes: [
        {
          id: "raw-outcomes",
          label: "Look for a bell curve in individual outcomes",
          cells: [
            [
              {
                value: 50,
                display: "50%",
                detail: "A visitor has a 50% chance of leaving without converting."
              },
              {
                value: 0,
                display: "0%",
                detail: "An individual binary outcome cannot equal 25%."
              },
              {
                value: 0,
                display: "0%",
                detail: "An individual binary outcome cannot equal 50%."
              },
              {
                value: 0,
                display: "0%",
                detail: "An individual binary outcome cannot equal 75%."
              },
              {
                value: 50,
                display: "50%",
                detail: "A visitor has a 50% chance of converting."
              }
            ]
          ],
          summaryReadout: {
            label: "Possible individual outcomes",
            value: "2"
          }
        },
        {
          id: "sample-means",
          label: "Compare averages of 4 visitors",
          cells: [
            [
              {
                value: 6.25,
                display: "6.25%",
                detail: "No conversions occur in 1 of the 16 equally likely sequences."
              },
              {
                value: 25,
                display: "25%",
                detail: "Exactly 1 visitor converts in 4 of the 16 sequences."
              },
              {
                value: 37.5,
                display: "37.5%",
                detail: "Exactly 2 visitors convert in 6 of the 16 sequences."
              },
              {
                value: 25,
                display: "25%",
                detail: "Exactly 3 visitors convert in 4 of the 16 sequences."
              },
              {
                value: 6.25,
                display: "6.25%",
                detail: "All 4 visitors convert in 1 of the 16 sequences."
              }
            ]
          ],
          summaryReadout: {
            label: "Most likely sample mean",
            value: "50% conversion (37.5% probability)"
          }
        }
      ]
    }
  },
  {
    slug: "linear-regression",
    term: "Linear regression",
    aka: [
      "simple linear regression",
      "multiple linear regression",
      "ordinary least squares",
      "OLS regression",
      "line of best fit"
    ],
    domain: "statistics-experimentation-causal",
    short: "Linear regression fits an equation that estimates an outcome from one or more predictors.",
    definition: "Linear regression estimates the average value of an outcome by adding up predictors multiplied by fitted weights, usually with a starting value called the intercept. A weight describes an association after accounting for the other predictors in the model. It cannot establish causation on its own. Choose predictors that fit the question and examine the prediction errors for patterns the model missed.",
    voiceLineage: {
      primaryVoice: "Ron Kohavi · Linear regression",
      voiceId: "kohavi-pearl",
      traditionNote: "Experiment analysis pairs statistical adjustment with checks on the study design and the assumptions behind each estimate."
    },
    typicalValues: [
      "A simple fitted line has the form predicted outcome = intercept + slope × predictor.",
      "Ordinary least squares chooses coefficients that minimize the sum of squared residuals.",
      "A residual equals the observed outcome minus the fitted outcome.",
      "For a predictor that enters only as a single additive linear term, its coefficient gives the fitted change for a one-unit increase with other predictors held fixed."
    ],
    implementationNotes: [
      "Name the outcome, its units and whether the goal is prediction or estimating an effect.",
      "Choose predictors using knowledge of how the data arose. For prediction, include only information available when the prediction is made.",
      "Fit the model and record the units and reference categories for its coefficients.",
      "Plot residuals against fitted values and relevant predictors. Look for curves, changing spread and groups with consistently positive or negative errors.",
      "Investigate missing predictors or unsuitable terms and compare revised predictions on held-out data."
    ],
    antiPatterns: [
      "Describing an observational coefficient as a causal effect can lead to an intervention that changes nothing.",
      "Omitting a relevant predictor can leave one group consistently overpredicted and another underpredicted.",
      "Selecting predictors solely by training fit can reward a model that performs poorly on new data.",
      "Ignoring curved residual patterns can hide systematic errors near the ends of the predictor range.",
      "Including nearly redundant predictors can make individual coefficient estimates unstable."
    ],
    triggerPhrases: [
      "fit a line of best fit to my data",
      "predict an outcome from several variables",
      "what does a regression coefficient mean",
      "does linear regression prove causation",
      "how to check a regression residual plot",
      "model underpredicts one customer group",
      "which predictors should I include in OLS"
    ],
    companionTerms: ["scatter-plot", "multicollinearity-vif", "confounding-backdoor-criterion"],
    relatedTerms: [
      "mediator-vs-confounder",
      "prediction-interval",
      "train-val-test-split-hygiene",
      "causal-dag-structural",
      "residual-diagnostics-ljung-box"
    ],
    promptRule: "Define the outcome and choose predictors for the stated goal. Fit the regression, inspect residuals by predictor and group, and describe coefficients as associations unless the study design supports a causal claim.",
    promptAvoid: "causal claims from fit alone, selecting predictors by training fit, or skipping residual checks",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "Compare fitted packing times for 6 orders. The first model uses item count alone. Adding gift wrapping removes the consistent error between groups.",
      rowLabels: [
        "1 item, plain",
        "2 items, plain",
        "3 items, plain",
        "1 item, wrapped",
        "2 items, wrapped",
        "3 items, wrapped"
      ],
      colLabels: ["Actual min", "Fitted min", "Residual min"],
      colorScale: "status",
      modes: [
        {
          id: "items-only",
          label: "Fit item count alone",
          cells: [
            [
              {
                value: 13,
                display: "13",
                detail: "Packing took 13 minutes."
              },
              {
                value: 15,
                display: "15",
                detail: "13 + 2 × 1 = 15 minutes."
              },
              {
                value: -2,
                display: "-2",
                detail: "The model overpredicts by 2 minutes.",
                state: "warn"
              }
            ],
            [
              {
                value: 13,
                display: "13",
                detail: "Packing took 13 minutes."
              },
              {
                value: 17,
                display: "17",
                detail: "13 + 2 × 2 = 17 minutes."
              },
              {
                value: -4,
                display: "-4",
                detail: "The model overpredicts by 4 minutes.",
                state: "warn"
              }
            ],
            [
              {
                value: 16,
                display: "16",
                detail: "Packing took 16 minutes."
              },
              {
                value: 19,
                display: "19",
                detail: "13 + 2 × 3 = 19 minutes."
              },
              {
                value: -3,
                display: "-3",
                detail: "The model overpredicts by 3 minutes.",
                state: "warn"
              }
            ],
            [
              {
                value: 17,
                display: "17",
                detail: "Packing took 17 minutes."
              },
              {
                value: 15,
                display: "15",
                detail: "13 + 2 × 1 = 15 minutes."
              },
              {
                value: 2,
                display: "+2",
                detail: "The model underpredicts by 2 minutes.",
                state: "warn"
              }
            ],
            [
              {
                value: 21,
                display: "21",
                detail: "Packing took 21 minutes."
              },
              {
                value: 17,
                display: "17",
                detail: "13 + 2 × 2 = 17 minutes."
              },
              {
                value: 4,
                display: "+4",
                detail: "The model underpredicts by 4 minutes.",
                state: "warn"
              }
            ],
            [
              {
                value: 22,
                display: "22",
                detail: "Packing took 22 minutes."
              },
              {
                value: 19,
                display: "19",
                detail: "13 + 2 × 3 = 19 minutes."
              },
              {
                value: 3,
                display: "+3",
                detail: "The model underpredicts by 3 minutes.",
                state: "warn"
              }
            ]
          ],
          summaryReadout: {
            label: "Mean residual by group",
            value: "Plain -3 min, wrapped +3 min"
          }
        },
        {
          id: "include-wrapping",
          label: "Fit item count and gift wrapping",
          cells: [
            [
              {
                value: 13,
                display: "13",
                detail: "Packing took 13 minutes."
              },
              {
                value: 12,
                display: "12",
                detail: "10 + 2 × 1 = 12 minutes."
              },
              {
                value: 1,
                display: "+1",
                detail: "The model underpredicts by 1 minute.",
                state: "active"
              }
            ],
            [
              {
                value: 13,
                display: "13",
                detail: "Packing took 13 minutes."
              },
              {
                value: 14,
                display: "14",
                detail: "10 + 2 × 2 = 14 minutes."
              },
              {
                value: -1,
                display: "-1",
                detail: "The model overpredicts by 1 minute.",
                state: "active"
              }
            ],
            [
              {
                value: 16,
                display: "16",
                detail: "Packing took 16 minutes."
              },
              {
                value: 16,
                display: "16",
                detail: "10 + 2 × 3 = 16 minutes."
              },
              {
                value: 0,
                display: "0",
                detail: "The fitted time matches the observed time.",
                state: "active"
              }
            ],
            [
              {
                value: 17,
                display: "17",
                detail: "Packing took 17 minutes."
              },
              {
                value: 18,
                display: "18",
                detail: "10 + 2 × 1 + 6 = 18 minutes."
              },
              {
                value: -1,
                display: "-1",
                detail: "The model overpredicts by 1 minute.",
                state: "active"
              }
            ],
            [
              {
                value: 21,
                display: "21",
                detail: "Packing took 21 minutes."
              },
              {
                value: 20,
                display: "20",
                detail: "10 + 2 × 2 + 6 = 20 minutes."
              },
              {
                value: 1,
                display: "+1",
                detail: "The model underpredicts by 1 minute.",
                state: "active"
              }
            ],
            [
              {
                value: 22,
                display: "22",
                detail: "Packing took 22 minutes."
              },
              {
                value: 22,
                display: "22",
                detail: "10 + 2 × 3 + 6 = 22 minutes."
              },
              {
                value: 0,
                display: "0",
                detail: "The fitted time matches the observed time.",
                state: "active"
              }
            ]
          ],
          summaryReadout: {
            label: "Mean residual by group",
            value: "Plain 0 min, wrapped 0 min"
          }
        }
      ]
    }
  },
  {
    slug: "null-hypothesis",
    term: "Null hypothesis",
    aka: ["H0", "H₀", "statistical null", "no-effect hypothesis", "null vs alternative hypothesis"],
    domain: "statistics-experimentation-causal",
    short: "A null hypothesis is a claim that a statistical test checks for evidence against, often a claim of no difference.",
    definition: "A null hypothesis is the starting claim about a population that a statistical test tries to rule out. In an A/B test, it might say that both versions have the same conversion rate. A result that fails to reject this claim can still be consistent with a meaningful gain or loss. Choose the claim before examining results and report which effects the data leave plausible.",
    voiceLineage: {
      primaryVoice: "Ron Kohavi · Null hypothesis",
      voiceId: "kohavi-pearl",
      traditionNote: "Controlled experimentation makes the baseline claim and decision rule explicit so an inconclusive result keeps its uncertainty."
    },
    typicalValues: [
      "For a two-sided comparison, the null can be a population difference of zero and the alternative any nonzero difference.",
      "For a test of improvement, the null can include zero and all changes in the unfavorable direction.",
      "A significance level of 0.05 is a common choice to specify before testing.",
      "For a matching two-sided test at the 0.05 level, a 95% confidence interval containing zero generally leaves a zero difference unrejected."
    ],
    implementationNotes: [
      "Specify the population, outcome and comparison, including which group is subtracted from which.",
      "Write the null and alternative hypotheses before looking at the results.",
      "Choose the significance level, sampling plan and a test whose assumptions fit the data.",
      "Report the effect estimate, confidence interval, p-value and whether the test rejects the null.",
      "If the goal is to establish practical equivalence, define acceptable differences in advance and use an equivalence test."
    ],
    antiPatterns: [
      "Reporting a non-significant result as proof of no effect can hide a meaningful difference that the study lacked power to detect.",
      "Reading the p-value as the probability that the null is true gives the wrong interpretation of the test.",
      "Choosing a one-sided alternative after seeing the direction of the result can inflate the false-positive rate.",
      "Testing for a difference when the decision requires equivalence can leave the actual question unanswered."
    ],
    triggerPhrases: [
      "what is H0 in an A/B test",
      "how to write a null and alternative hypothesis",
      "does failing to reject mean the null is true",
      "p value above 0.05 means no difference",
      "can I say the two versions are equivalent",
      "experiment was not significant what can I conclude"
    ],
    companionTerms: ["p-value", "confidence-interval", "type-i-vs-type-ii-error"],
    relatedTerms: [
      "permutation-randomization-test",
      "statistical-power-mde",
      "non-inferiority-equivalence-test",
      "p-value-vs-effect-size",
      "ab-test-randomized-experiment"
    ],
    promptRule: "Specify the null, alternative and significance level before testing. Report the estimate, uncertainty and decision, and use an equivalence test when the goal is to rule out meaningful differences.",
    promptAvoid: "calling a non-significant result proof of no effect or interpreting the p-value as the probability that the null is true",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "Of 5 independent users, 4 prefer design B. An exact two-sided binomial test of a 50% preference rate gives p = 0.375 at a chosen significance level of 0.05.",
      rowLabels: ["Preference for B"],
      colLabels: ["Observed share", "Exact p-value", "Conclusion"],
      colorScale: "status",
      modes: [
        {
          id: "accept-null",
          label: "Treat non-significance as proof",
          cells: [
            [
              {
                value: 80,
                display: "80%",
                detail: "4 of the 5 users chose B."
              },
              {
                value: 0.375,
                display: "0.375",
                detail: "Under the null, 0, 1, 4 or 5 votes for B account for 12 of 32 equally likely voting sequences."
              },
              {
                value: 0,
                display: "Equal preference proven",
                detail: "This conclusion goes beyond the evidence. A sample of 5 leaves considerable uncertainty.",
                state: "warn"
              }
            ]
          ],
          summaryReadout: {
            label: "Interpretation",
            value: "Unsupported claim of equality"
          }
        },
        {
          id: "fail-to-reject",
          label: "Keep the uncertainty in the conclusion",
          cells: [
            [
              {
                value: 80,
                display: "80%",
                detail: "The observed preference for B remains 4 out of 5."
              },
              {
                value: 0.375,
                display: "0.375",
                detail: "12 divided by 32 equals 0.375, which exceeds the chosen threshold of 0.05."
              },
              {
                value: 1,
                display: "Fail to reject",
                detail: "The test provides insufficient evidence that the population preference differs from 50%.",
                state: "active"
              }
            ]
          ],
          summaryReadout: {
            label: "Interpretation",
            value: "Population preference remains uncertain"
          }
        }
      ]
    }
  },
  {
    slug: "p-value",
    term: "P-value",
    aka: [
      "p value interpretation",
      "statistical significance probability",
      "one-tailed p-value",
      "two-tailed p-value"
    ],
    domain: "statistics-experimentation-causal",
    short: "A p-value tells you how unusual a result this extreme would be if the null hypothesis (often, no effect) were true.",
    definition: "A p-value is the probability of a test result at least as extreme as the one observed, assuming the null hypothesis (the claim being tested, often that there is no effect) and the test's other assumptions hold. It cannot tell you the probability that the null hypothesis is true or that luck caused the result. Decide before collecting data which outcomes count as extreme and what threshold you will use to reject the null.",
    voiceLineage: {
      primaryVoice: "Ron Kohavi · P-value",
      voiceId: "kohavi-pearl",
      traditionNote: "Controlled experimentation makes the reference hypothesis and the rules for interpreting evidence explicit before results arrive."
    },
    typicalValues: [
      "A p-value ranges from 0 to 1.",
      "A significance level of 0.05 is a common choice for a single planned test.",
      "Use a two-sided test when a change in either direction matters.",
      "Use a one-sided test only when the question specifies the direction in advance."
    ],
    implementationNotes: [
      "Write down the null hypothesis, such as equal conversion probabilities for both variants.",
      "Choose a test that fits the observations and check its assumptions.",
      "Specify the direction, significance level and stopping rule before examining results.",
      "Calculate the probability of outcomes at least as extreme as the observed result under the null model.",
      "Report the p-value alongside the hypothesis, test direction, estimated effect and confidence interval."
    ],
    antiPatterns: [
      "Displaying 1 minus the p-value as the probability that a variant wins gives users a probability the test never estimated.",
      "Counting only the exact observed outcome leaves out more extreme results and can understate the p-value.",
      "Choosing the favorable tail after seeing the result increases the risk of false positives.",
      "Declaring that a large p-value proves equality can hide a real difference that the experiment lacked power to detect."
    ],
    triggerPhrases: [
      "what does p less than 0.05 mean",
      "is the p value the chance this was luck",
      "does p 0.03 mean 97 percent confidence",
      "one tailed or two tailed test",
      "how to interpret an ab test p value",
      "does a high p value prove no difference"
    ],
    companionTerms: ["null-hypothesis", "type-i-vs-type-ii-error", "p-value-vs-effect-size"],
    relatedTerms: [
      "peeking-problem-p-hacking",
      "multiple-testing-fdr-bonferroni",
      "statistical-power-mde",
      "permutation-randomization-test",
      "confidence-interval"
    ],
    promptRule: "Specify the null hypothesis, test direction and stopping rule in advance. Report the probability of a result at least as extreme under the null model.",
    promptAvoid: "interpreting p as the probability of luck or choosing the favorable tail after seeing the data",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "Five independent coin flips all land heads. The planned test asks whether the coin favors either side, so all tails counts as equally extreme under a fair coin.",
      rowLabels: ["0 heads", "1 to 4 heads", "5 heads"],
      colLabels: ["Fair-coin sequences", "Counted toward p"],
      colorScale: "status",
      modes: [
        {
          id: "one-tail-afterward",
          label: "Count only the observed direction",
          cells: [
            [
              {
                value: 1,
                display: "1 of 32",
                detail: "All tails is as far from an even split as all heads."
              },
              {
                value: 0,
                display: "Excluded",
                detail: "Leaving out this equally extreme outcome answers a different question.",
                state: "warn"
              }
            ],
            [
              {
                value: 30,
                display: "30 of 32",
                detail: "These sequences each contain both heads and tails."
              },
              {
                value: 0,
                display: "Excluded",
                detail: "These outcomes are closer to an even split.",
                state: "pruned"
              }
            ],
            [
              {
                value: 1,
                display: "1 of 32",
                detail: "Only one sequence contains five heads."
              },
              {
                value: 1,
                display: "1 of 32",
                detail: "Counting this outcome alone gives the upper-tail probability.",
                state: "active"
              }
            ]
          ],
          summaryReadout: {
            label: "Incorrect p for the planned test",
            value: "1/32 = 0.03125"
          }
        },
        {
          id: "both-tails",
          label: "Count both extreme outcomes",
          cells: [
            [
              {
                value: 1,
                display: "1 of 32",
                detail: "Only one sequence contains five tails."
              },
              {
                value: 1,
                display: "1 of 32",
                detail: "The planned two-sided test includes the opposite extreme.",
                state: "active"
              }
            ],
            [
              {
                value: 30,
                display: "30 of 32",
                detail: "The remaining sequences contain both outcomes."
              },
              {
                value: 0,
                display: "Excluded",
                detail: "None is as far from an even split as five heads.",
                state: "pruned"
              }
            ],
            [
              {
                value: 1,
                display: "1 of 32",
                detail: "Five heads is the observed outcome."
              },
              {
                value: 1,
                display: "1 of 32",
                detail: "The observed extreme contributes its full probability.",
                state: "active"
              }
            ]
          ],
          summaryReadout: {
            label: "Two-sided p-value",
            value: "2/32 = 0.0625"
          }
        }
      ]
    }
  },
  {
    slug: "standard-deviation",
    term: "Standard deviation",
    aka: [
      "SD",
      "sample standard deviation",
      "population standard deviation",
      "sigma",
      "standard deviation vs standard error"
    ],
    domain: "statistics-experimentation-causal",
    short: "Standard deviation measures how widely values spread around their mean, in the original units.",
    definition: "Standard deviation measures how spread out individual values are around their mean by taking the square root of their variance. A few extreme observations can make it large because the calculation squares each distance from the mean. Use standard deviation to describe variation among observations and standard error to describe uncertainty in an estimated mean. Inspect the distribution before using standard deviations to describe where most observations fall.",
    voiceLineage: {
      primaryVoice: "Ron Kohavi · Standard deviation",
      voiceId: "kohavi-pearl",
      traditionNote: "Experimental statistics separates variation among individual observations from uncertainty in the averages used to compare groups."
    },
    typicalValues: [
      "For a complete population, divide the sum of squared deviations from its mean by N before taking the square root.",
      "For the usual sample standard deviation, divide the sum of squared deviations from the sample mean by n − 1 before taking the square root.",
      "For independent, identically distributed observations with finite variance, the estimated standard error of the mean is s / √n, where s is the sample standard deviation.",
      "In a normal distribution, about 68% of values fall within one standard deviation of the mean and about 95% within two."
    ],
    implementationNotes: [
      "Define what each observation represents and record its measurement unit.",
      "Decide whether the rows form the complete population of interest or a sample from a larger population.",
      "In PostgreSQL, use STDDEV_POP for the complete population or STDDEV_SAMP for the sample.",
      "Inspect a histogram for skew and extreme values. Consider reporting the median and interquartile range for a skewed distribution.",
      "Label charts with the statistic, units and observation count so readers can distinguish spread from uncertainty."
    ],
    antiPatterns: [
      "Dividing the sample standard deviation by the square root of the sample size before displaying individual variation makes the observations look too similar.",
      "Using the population divisor for a small random sample produces a smaller spread estimate than the usual sample calculation.",
      "Applying the 68% and 95% rule to skewed response times can misstate how many requests fall within each band.",
      "Reporting variance in the original measurement units gives readers a value whose units are actually squared."
    ],
    triggerPhrases: [
      "how spread out are my numbers",
      "standard deviation vs standard error",
      "when to divide by n minus 1",
      "stddev samp or stddev pop",
      "does two sigma always cover 95 percent",
      "why is my standard deviation so high"
    ],
    companionTerms: ["mean-vs-median-skewed", "histogram", "confidence-interval"],
    relatedTerms: [
      "central-limit-theorem",
      "power-law-heavy-tail-clt",
      "uncertainty-error-visualization",
      "metric-sensitivity-variance",
      "statistical-power-mde"
    ],
    promptRule: "Choose the sample or population standard deviation explicitly and report it in the original units. Check the distribution before interpreting coverage bands.",
    promptAvoid: "substituting standard error for individual spread or assuming normal coverage for skewed data",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "Four independently sampled delivery times average 10 minutes. In PostgreSQL, compare the estimated standard error of that mean with the sample standard deviation of individual deliveries.",
      leftTable: {
        name: "deliveries",
        columns: ["delivery_id", "minutes"],
        rows: [
          [101, 7],
          [102, 11],
          [103, 11],
          [104, 11]
        ]
      },
      modes: [
        {
          id: "standard-error",
          label: "Mislabel standard error as spread",
          sqlSnippet: "SELECT ROUND(AVG(minutes), 2) AS mean_min,\n       ROUND(STDDEV_SAMP(minutes) / SQRT(COUNT(minutes)::numeric), 2) AS spread_min\nFROM deliveries;",
          outputColumns: ["mean_min", "spread_min"],
          outputRows: [
            [10, 1]
          ],
          status: "error",
          metricReadout: {
            label: "Reported individual spread",
            value: "1 minute",
            delta: "This is the estimated standard error of the mean."
          },
          highlightRows: [0]
        },
        {
          id: "sample-sd",
          label: "Measure individual spread",
          sqlSnippet: "SELECT ROUND(AVG(minutes), 2) AS mean_min,\n       ROUND(STDDEV_SAMP(minutes), 2) AS spread_min\nFROM deliveries;",
          outputColumns: ["mean_min", "spread_min"],
          outputRows: [
            [10, 2]
          ],
          status: "ok",
          metricReadout: {
            label: "Sample standard deviation",
            value: "2 minutes",
            delta: "√((9 + 1 + 1 + 1) / 3) = 2"
          }
        }
      ]
    }
  }
];
