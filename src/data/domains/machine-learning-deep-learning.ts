import type { LexiconTerm } from '../types';

/** Machine Learning & Deep Learning (32 of 32). */
export const MACHINE_LEARNING_DEEP_LEARNING_TERMS: LexiconTerm[] = [
  {
    slug: "data-leakage",
    term: "Data Leakage / Lookahead Bias",
    aka: [
      "lookahead bias",
      "target leakage",
      "future leakage",
      "train-test contamination",
      "data-leakage-lookahead-bias"
    ],
    domain: "machine-learning-deep-learning",
    short: "Future or target information sneaks into features, inflating backtests that collapse in production.",
    definition: "Data leakage happens when information from the future — or from the target variable itself — sneaks into training features, producing unrealistically high backtest accuracy that collapses in production. It is prevented by splitting before any fitting and computing every feature as of the prediction timestamp.",
    voiceLineage: {
      primaryVoice: "Andrew Ng / Chip Huyen",
      voiceId: "andrew-ng",
      traditionNote: "A core ML diagnostics and systems lesson: every feature must be computable as of prediction time, or offline metrics mean nothing."
    },
    typicalValues: [
      "Point-in-time joins: `feature_ts <= prediction_ts`",
      "Fit scalers/imputers/encoders inside each training fold",
      "Audit any single feature with AUC > 0.90"
    ],
    implementationNotes: [
      "Enforce strict point-in-time feature joins.",
      "Fit preprocessing inside each fold (sklearn Pipeline), never on the full dataset.",
      "Audit suspiciously predictive single features; they are usually leaks."
    ],
    antiPatterns: [
      "Calling `StandardScaler().fit_transform(X)` before `train_test_split`.",
      "Building features with `GROUP BY customer_id` without filtering `event_date < label_date`.",
      "Including post-outcome fields (e.g. account_closed_reason) as features."
    ],
    triggerPhrases: [
      "predict",
      "prediction",
      "predict who will",
      "model",
      "machine learning",
      "ml",
      "train",
      "training",
      "features",
      "feature engineering",
      "backtest",
      "accuracy",
      "auc",
      "churn model",
      "forecast",
      "too good to be true",
      "lookahead"
    ],
    companionTerms: [
      "walk-forward-validation",
      "concept-drift"
    ],
    relatedTerms: [
      "walk-forward-validation",
      "scd-type-2",
      "calibration-curve",
      "concept-drift"
    ],
    promptRule: "Use point-in-time feature joins (feature_ts <= prediction_ts) and fit all preprocessing inside each training fold.",
    promptAvoid: "fitting scalers before the split or aggregating features past the label date.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "Fitting the scaler on all rows and building features without an as-of cutoff gives a backtest AUC of 0.98 that collapses to 0.54 live.",
      nodes: [
        {
          id: "raw",
          label: "customer events",
          layer: "Source"
        },
        {
          id: "feat",
          label: "feature build",
          layer: "Transform"
        },
        {
          id: "split",
          label: "train / test split",
          layer: "Split"
        },
        {
          id: "scale",
          label: "scaler fit",
          layer: "Preprocess"
        },
        {
          id: "model",
          label: "churn model",
          layer: "Model"
        }
      ],
      edges: [
        {
          from: "raw",
          to: "feat"
        },
        {
          from: "feat",
          to: "split"
        },
        {
          from: "split",
          to: "scale"
        },
        {
          from: "scale",
          to: "model"
        }
      ],
      scenarios: [
        {
          id: "leaky",
          label: "Scaler on all rows · no cutoff",
          nodeStates: {
            raw: "healthy",
            feat: "failed",
            split: "degraded",
            scale: "failed",
            model: "degraded"
          },
          summaryMetric: {
            label: "AUC backtest → live",
            value: "0.98 → 0.54"
          },
          explanation: "Features aggregate events after the label date and the scaler sees test rows, so the backtest is graded on information the model will never have."
        },
        {
          id: "clean",
          label: "Split first · as-of features",
          nodeStates: {
            raw: "healthy",
            feat: "healthy",
            split: "healthy",
            scale: "healthy",
            model: "healthy"
          },
          summaryMetric: {
            label: "AUC backtest → live",
            value: "0.76 → 0.74"
          },
          explanation: "Features use only events before label_date and the scaler is fit on training rows, so the backtest predicts live performance."
        }
      ]
    }
  },
  {
    slug: "precision-recall-threshold",
    term: "Precision–Recall Tradeoff & Threshold Tuning",
    aka: [
      "decision threshold",
      "classification threshold",
      "precision recall",
      "PR-AUC",
      "cost-sensitive threshold"
    ],
    domain: "machine-learning-deep-learning",
    short: "The best probability cutoff depends on business cost, not 0.50.",
    definition: "Moving a classifier's probability cutoff trades Precision (of the cases we flagged, how many were true?) against Recall (of all true cases, how many did we catch?) — and the optimal cutoff depends on business cost, not 0.50. The right threshold maximizes expected value, so it moves whenever offer cost, customer value or base rate changes.",
    voiceLineage: {
      primaryVoice: "Andrew Ng · ML Diagnostics",
      voiceId: "andrew-ng",
      traditionNote: "Part of the ML diagnostics practice of choosing an operating point from error costs rather than from a default."
    },
    typicalValues: [
      "Tune the threshold on a held-out validation set with an explicit cost matrix",
      "Use PR-AUC instead of accuracy when positives are < 10%"
    ],
    implementationNotes: [
      "Write down FP cost and FN cost (e.g. offer cost vs. saved customer value) before choosing a cutoff.",
      "Sweep thresholds on validation data and pick the one maximizing expected net value.",
      "Report precision, recall and PR-AUC — not accuracy — on imbalanced classes."
    ],
    antiPatterns: [
      "Hardcoding threshold = 0.5 and optimizing raw accuracy.",
      "Shipping a model that predicts \"no churn\" for everyone and boasts 95% accuracy while catching 0 churners.",
      "Comparing models at different thresholds and calling the one with higher precision better."
    ],
    triggerPhrases: [
      "classifier",
      "classification",
      "predict who will",
      "who will cancel",
      "who will churn",
      "churn model",
      "fraud",
      "lead scoring",
      "propensity",
      "threshold",
      "accuracy",
      "precision",
      "recall",
      "false positives",
      "imbalanced"
    ],
    companionTerms: [
      "calibration-curve",
      "eval-harness"
    ],
    relatedTerms: [
      "calibration-curve",
      "data-leakage",
      "eval-harness",
      "logo-vs-net-dollar-retention"
    ],
    promptRule: "Pick the decision threshold from an explicit FP/FN cost matrix on validation data; report precision, recall, PR-AUC.",
    promptAvoid: "threshold = 0.5 and accuracy on imbalanced classes.",
    demoConfig: {
      archetype: "curve-slider-sim",
      caption: "Slide the cutoff and the cost of an offer: the threshold that maximizes net dollars is almost never 0.50.",
      xLabel: "Decision threshold",
      yLabel: "% (precision, recall)",
      xRange: [
        0.05,
        0.95
      ],
      yRange: [
        0,
        100
      ],
      formulaId: "roc-pr-threshold",
      sliders: [
        {
          id: "threshold",
          label: "Decision threshold",
          min: 0.05,
          max: 0.95,
          step: 0.01,
          defaultValue: 0.5
        },
        {
          id: "costFp",
          label: "Cost per retention offer",
          min: 5,
          max: 100,
          step: 5,
          defaultValue: 20,
          unit: "$"
        }
      ],
      readouts: [
        {
          id: "precision",
          label: "Precision",
          unit: "%"
        },
        {
          id: "recall",
          label: "Recall",
          unit: "%"
        },
        {
          id: "netValue",
          label: "Net $ per 100 customers",
          unit: "$"
        },
        {
          id: "bestThreshold",
          label: "Best threshold at this cost"
        }
      ]
    }
  },
  {
    slug: "calibration-curve",
    term: "Probability Calibration (Platt / Isotonic)",
    aka: [
      "calibration",
      "reliability diagram",
      "Platt scaling",
      "isotonic regression",
      "Brier score",
      "ECE"
    ],
    domain: "machine-learning-deep-learning",
    short: "Predicted 30% should happen ~30% of the time — ranking well is not the same as being calibrated.",
    definition: "A model is calibrated when its predicted probabilities match real-world frequencies — meaning events predicted at 30% actually happen roughly 30% of the time, not just rank-ordered correctly. Calibration is checked with a reliability diagram and fixed post hoc with Platt scaling or isotonic regression on held-out data.",
    voiceLineage: {
      primaryVoice: "Chip Huyen · ML Systems",
      voiceId: "huyen-husain-yan-liu",
      traditionNote: "An ML systems concern: scores that feed expected-value math must be probabilities, not just rankings."
    },
    typicalValues: [
      "Platt scaling for small calibration sets; Isotonic for ≥1,000 validation rows",
      "Check Brier score and Expected Calibration Error (ECE)",
      "Calibrate on a separate split from training"
    ],
    implementationNotes: [
      "ROC-AUC does not guarantee calibration; check a reliability diagram.",
      "Calibrate whenever probabilities feed expected-value math or budget allocation.",
      "Re-calibrate after oversampling/SMOTE or class re-weighting."
    ],
    antiPatterns: [
      "Multiplying raw predict_proba() from an oversampled or SMOTE-trained classifier by dollar values.",
      "Treating a high-AUC model's scores as true probabilities.",
      "Calibrating on the training set, which leaves held-out probabilities just as overconfident."
    ],
    triggerPhrases: [
      "probability",
      "probabilities",
      "likelihood",
      "expected value",
      "expected revenue",
      "propensity score",
      "predict_proba",
      "risk score",
      "scoring",
      "calibrate",
      "calibration",
      "budget allocation"
    ],
    companionTerms: [
      "precision-recall-threshold",
      "prediction-interval"
    ],
    relatedTerms: [
      "precision-recall-threshold",
      "prediction-interval",
      "data-leakage",
      "adstock-diminishing-returns"
    ],
    promptRule: "Calibrate probabilities (Platt/Isotonic on a held-out split) before using them in expected-value math; report Brier/ECE.",
    promptAvoid: "raw predict_proba() from resampled models multiplied by dollars.",
    demoConfig: {
      archetype: "curve-slider-sim",
      caption: "An oversampled model says 90% when the true rate is far lower; post-hoc calibration pulls the curve back to the diagonal.",
      xLabel: "Predicted probability (%)",
      yLabel: "Observed frequency (%)",
      xRange: [
        0,
        100
      ],
      yRange: [
        0,
        100
      ],
      formulaId: "calibration-reliability",
      sliders: [
        {
          id: "sharpness",
          label: "Overconfidence (k)",
          min: 0.6,
          max: 3,
          step: 0.1,
          defaultValue: 2
        },
        {
          id: "calibration",
          label: "Calibration applied",
          min: 0,
          max: 1,
          step: 0.1,
          defaultValue: 0
        }
      ],
      presets: [
        {
          label: "Raw oversampled model",
          values: {
            sharpness: 2.4,
            calibration: 0
          }
        },
        {
          label: "After isotonic",
          values: {
            sharpness: 2.4,
            calibration: 1
          }
        }
      ],
      readouts: [
        {
          id: "ece",
          label: "Expected calibration error",
          unit: "pp"
        },
        {
          id: "observedAt90",
          label: "Observed rate when model says 90%",
          unit: "%"
        }
      ]
    }
  },
  {
    slug: "concept-drift",
    term: "Data Drift vs. Concept Drift",
    aka: [
      "data drift",
      "covariate shift",
      "concept drift",
      "model drift",
      "PSI",
      "population stability index"
    ],
    domain: "machine-learning-deep-learning",
    short: "Inputs shifting (data drift) is different from the input→outcome relationship changing (concept drift).",
    definition: "Data drift means the input distribution shifted (e.g., more mobile users), while Concept drift means the underlying relationship between inputs and outcomes changed (e.g., a competitor's price cut makes previously loyal buyers churn). Input monitors such as PSI catch data drift, but only delayed ground-truth labels or proxy outcomes reveal concept drift.",
    voiceLineage: {
      primaryVoice: "Chip Huyen · ML Systems",
      voiceId: "huyen-husain-yan-liu",
      traditionNote: "An ML systems distinction between monitoring inputs and monitoring the relationship a model learned, which only labels can reveal."
    },
    typicalValues: [
      "PSI < 0.1 stable · 0.1–0.25 monitor · > 0.25 significant",
      "Monitor delayed ground-truth performance and residuals",
      "Retrain on recent windows when concept drift hits"
    ],
    implementationNotes: [
      "Monitor both input distributions (PSI/KS) and realized performance once labels mature.",
      "Alert on residual drift, not only feature drift.",
      "Keep a retraining path on recent windows and compare against a champion model."
    ],
    antiPatterns: [
      "Alerting only on input feature drift (PSI/KS) and missing silent concept drift for months.",
      "Assuming a green PSI dashboard means the model is still accurate.",
      "Retraining on a fixed calendar instead of when monitored performance degrades."
    ],
    triggerPhrases: [
      "drift",
      "model monitoring",
      "monitor the model",
      "model degraded",
      "accuracy dropped",
      "retrain",
      "retraining",
      "production model",
      "mlops",
      "model decay",
      "distribution shift",
      "psi"
    ],
    companionTerms: [
      "walk-forward-validation",
      "prediction-interval"
    ],
    relatedTerms: [
      "walk-forward-validation",
      "data-leakage",
      "prediction-interval",
      "eval-harness"
    ],
    promptRule: "Monitor input drift (PSI) and realized performance/residual drift; retrain on recent windows on concept drift.",
    promptAvoid: "input-only drift alerts that miss concept drift.",
    demoConfig: {
      archetype: "distribution-drift-lab",
      caption: "Shift the current feature distribution relative to training baseline and watch Population Stability Index (PSI) cross alert thresholds.",
      metricLabel: "Order Value Decile Distribution",
      baselineBins: [
        12,
        18,
        22,
        19,
        13,
        8,
        5,
        3
      ],
      binLabels: [
        "$0-25",
        "$25-50",
        "$50-75",
        "$75-100",
        "$100-150",
        "$150-200",
        "$200-300",
        "$300+"
      ],
      sliders: [
        {
          id: "meanShift",
          label: "Mean Shift",
          min: -3,
          max: 3,
          step: 0.5,
          defaultValue: 1.5
        },
        {
          id: "tailInflate",
          label: "Tail Inflation",
          min: 0,
          max: 1,
          step: 0.1,
          defaultValue: 0.2
        }
      ],
      statLabel: "PSI",
      alertThreshold: 0.2,
      toggles: [
        {
          id: "showReference",
          label: "Show training baseline",
          defaultChecked: true
        },
        {
          id: "conceptShift",
          label: "Concept drift: P(churn | x) changes",
          defaultChecked: false
        }
      ]
    }
  },
  {
    slug: "data-centric-ai",
    term: "Data-Centric AI (Label Quality vs. Model Tweaks)",
    aka: ["data-centric ai", "label consistency first", "fix the data not the model", "data iteration loop"],
    domain: "machine-learning-deep-learning",
    short: "Hold the model roughly fixed and improve the data, because inconsistent labels set an error floor no tuning can beat.",
    definition: "Data-centric AI keeps the model architecture roughly fixed and iterates on the dataset instead: making labels consistent, tightening labeling instructions and adding examples for the slices that error analysis shows are failing. When two annotators label the same case differently, that disagreement becomes an error floor that a bigger model or a better learning rate cannot get under. The loop is error analysis, a targeted data fix, retraining the same configuration, and re-measuring on a frozen test set.",
    voiceLineage: {
      primaryVoice: "Andrew Ng · Data-Centric AI",
      voiceId: "andrew-ng",
      traditionNote: "Comes from applied deep learning practice where well-tuned off-the-shelf models had largely converged, so the remaining gains came from making labels consistent and data coverage deliberate rather than from new architectures."
    },
    typicalValues: [
      "Double-label 100–200 random items before training; Cohen's κ below about 0.6 on a class means its labeling definition is ambiguous",
      "Review the top 2–5% of training items ranked by model-label disagreement or per-example loss first",
      "Keep the test set frozen while relabeling training data, so gains cannot come from moving the yardstick"
    ],
    implementationNotes: [
      "Double-label a random sample and compute agreement per class to find the label definitions annotators read differently.",
      "Rank training items by out-of-fold loss or with cleanlab `find_label_issues(labels, pred_probs)` and send the top slice to expert review.",
      "Rewrite the labeling guide with concrete boundary examples for each confused class pair, then relabel only the affected items.",
      "Version every dataset change (DVC, lakeFS or a dated snapshot table) and retrain the identical model config so the gain is attributable to data.",
      "Report metrics per error-analysis slice alongside the aggregate after each data iteration."
    ],
    antiPatterns: [
      "Sweeping architectures and learning rates for weeks while two labelers apply different definitions of the same class.",
      "Relabeling the test set together with the training set and reporting the jump as model progress.",
      "Collecting ten times more data under the same ambiguous instructions, adding noise as fast as signal.",
      "Deleting hard or ambiguous examples to lift accuracy instead of clarifying how they should be labeled."
    ],
    triggerPhrases: [
      "model accuracy stuck no matter what we try",
      "should we try a bigger model",
      "annotators keep disagreeing",
      "how do we improve the training data",
      "hyperparameter tuning stopped helping",
      "are our labels good enough"
    ],
    companionTerms: ["data-quality-dimensions", "golden-dataset-certification", "data-leakage"],
    relatedTerms: ["concept-drift", "calibration-curve", "semantic-versioning-datasets", "precision-recall-threshold"],
    promptRule: "Measure label agreement and fix inconsistent labels on the failing slices before changing the model architecture or hyperparameters.",
    promptAvoid: "model sweeps on top of ambiguous, unaudited labels.",
    demoConfig: {
      archetype: "curve-slider-sim",
      caption: "Validation error vs labeled examples. Doubling capacity on noisy labels moves error at 50k only from 0.307 to 0.288; relabeling to a 0.03 noise floor with the same model drops it to 0.237. Compare the presets.",
      xLabel: "Labeled training examples (thousands)",
      yLabel: "Error rate",
      xRange: [1, 50],
      yRange: [0, 1],
      formulaId: "learning-curve",
      sliders: [
        { id: "noise", label: "Label-noise floor (inconsistent labels)", min: 0, max: 0.2, step: 0.01, defaultValue: 0.1 },
        { id: "capacity", label: "Model capacity (relative size)", min: 0.5, max: 3, step: 0.25, defaultValue: 1 }
      ],
      presets: [
        { label: "Baseline: noisy labels", values: { noise: 0.1, capacity: 1 } },
        { label: "Model-centric: 2× capacity", values: { noise: 0.1, capacity: 2 } },
        { label: "Data-centric: relabeled", values: { noise: 0.03, capacity: 1 } }
      ],
      readouts: [
        { id: "valAtEnd", label: "Validation error at 50k" },
        { id: "trainAtEnd", label: "Training error at 50k" },
        { id: "gapAtEnd", label: "Generalization gap" }
      ]
    }
  },
  {
    slug: "bias-variance-tradeoff",
    term: "Bias–Variance Tradeoff & Learning Curves",
    aka: ["underfitting vs overfitting", "high bias or high variance", "train-dev error gap", "bias-variance decomposition"],
    domain: "machine-learning-deep-learning",
    short: "Expected error splits into bias, variance and noise; train and dev error tell you which one to attack next.",
    definition: "Expected prediction error decomposes into squared bias (the model is too simple to fit the pattern), variance (the fit changes a lot with the particular training sample) and irreducible noise. Training error that is already high signals bias, so a bigger model or better features help; a large gap between training and dev error signals variance, so more data or regularization help. Plotting both errors against training-set size, a learning curve, shows which regime you are in before you spend on data or compute.",
    voiceLineage: {
      primaryVoice: "Andrew Ng · ML Fundamentals",
      voiceId: "andrew-ng",
      traditionNote: "Rooted in statistical learning theory's decomposition of expected error, turned by machine learning teaching into a practical diagnostic that reads training and dev error side by side to pick the next action."
    },
    typicalValues: [
      "Compare training error to a human-level or Bayes-error proxy: a large gap there is avoidable bias",
      "Dev error far above training error (for example 2% train, 12% dev) is variance: add data, regularize or simplify",
      "Plot learning curves at 10%, 25%, 50% and 100% of the training data before buying more labels"
    ],
    implementationNotes: [
      "Log training and dev metrics from the same evaluation code path so the gap is not an artifact of different preprocessing.",
      "Use `sklearn.model_selection.learning_curve(estimator, X, y, train_sizes=[0.1, 0.25, 0.5, 1.0], cv=5)` to plot both errors against data size.",
      "If both curves plateau high and close together, increase capacity or add features; more rows will not help.",
      "If the gap stays wide as data grows, add regularization, augmentation or more data and re-plot."
    ],
    antiPatterns: [
      "Buying more labeled data for a model whose training error is already as bad as its dev error.",
      "Reporting only dev accuracy, so nobody can tell whether the problem is bias or variance.",
      "Reading the gap on a dev set drawn from a different distribution than training and calling it variance.",
      "Adding layers to fix a model that already memorizes the training set."
    ],
    triggerPhrases: [
      "is my model overfitting or underfitting",
      "will more data help",
      "training accuracy is great but test is bad",
      "model is too simple",
      "how complex should the model be",
      "should we get more labels"
    ],
    companionTerms: ["walk-forward-validation", "data-leakage"],
    relatedTerms: ["calibration-curve", "precision-recall-threshold", "concept-drift", "statistical-power-mde"],
    promptRule: "Report training and dev error together and diagnose bias or variance from their levels and gap before proposing more data or a bigger model.",
    promptAvoid: "prescribing more data or more capacity without reading the train-dev gap.",
    demoConfig: {
      archetype: "curve-slider-sim",
      caption: "Total error is bias² plus variance plus noise. With 1,000 rows the sweet spot sits near complexity 5; drop to 200 rows and it moves left, raise to 10,000 and it moves right. Raise the noise floor to see what no model can remove.",
      xLabel: "Model complexity (for example tree depth or polynomial degree)",
      yLabel: "Expected error",
      xRange: [0, 10],
      yRange: [0, 1.2],
      formulaId: "bias-variance-u",
      sliders: [
        { id: "samples", label: "Training rows", min: 100, max: 10000, step: 100, defaultValue: 1000 },
        { id: "noise", label: "Irreducible noise", min: 0, max: 0.3, step: 0.01, defaultValue: 0.05 }
      ],
      presets: [
        { label: "Small data (200 rows)", values: { samples: 200 } },
        { label: "Default (1,000 rows)", values: { samples: 1000 } },
        { label: "Large data (10,000 rows)", values: { samples: 10000 } }
      ],
      readouts: [
        { id: "optimalComplexity", label: "Best complexity" },
        { id: "minError", label: "Error at sweet spot" },
        { id: "errorAtMax", label: "Error at max complexity" }
      ]
    }
  },
  {
    slug: "systematic-error-analysis",
    term: "Systematic Error Analysis & Slice Evaluation",
    aka: ["error analysis spreadsheet", "error bucketing", "misclassification review", "failure slice analysis"],
    domain: "machine-learning-deep-learning",
    short: "Hand-tag a sample of model mistakes by cause, count the buckets, and fix the biggest one instead of guessing.",
    definition: "Systematic error analysis pulls a sample of dev-set mistakes, tags each with one or more causes (label error, ambiguous input, out-of-distribution language, missing context), and counts the buckets to estimate how much each fix could recover at most. Slice evaluation then reports the metric per bucket or metadata slice so a fix is verified where it was aimed and regressions elsewhere stay visible. The ceiling for any fix is the share of errors in its bucket, which turns roadmap debates into arithmetic.",
    voiceLineage: {
      primaryVoice: "Andrew Ng · ML Diagnostics",
      voiceId: "andrew-ng",
      traditionNote: "Comes from machine learning diagnostics practice that treats a hand-tagged table of errors as the cheapest way to rank improvement ideas by their maximum possible payoff."
    },
    typicalValues: [
      "Tag 100–200 dev-set errors by hand; a bucket holding 5% of errors caps its fix at 5% of the error rate",
      "Allow multiple tags per error and keep an other column; add a bucket when other grows past about 10%",
      "Report metrics for every slice with at least a few hundred examples, with confidence intervals for small slices"
    ],
    implementationNotes: [
      "Sample errors at random from the dev set (not the test set) and tag them in a sheet with one boolean column per hypothesized cause.",
      "Estimate each bucket's ceiling as bucket share × current error rate and rank fixes by ceiling divided by effort.",
      "Encode recurring buckets as slice definitions (SQL predicates or metadata filters) and run them in every evaluation.",
      "When automating tags with a heuristic or LLM tagger, measure its agreement with a human tagger first."
    ],
    antiPatterns: [
      "Chasing a vivid failure that accounts for 1% of errors while a label-error bucket holds 20%.",
      "Tagging errors from the test set, then tuning on what you saw there.",
      "Reporting one aggregate accuracy after a fix, hiding that a smaller slice regressed.",
      "Trusting an automatic error tagger that was never checked against human tags."
    ],
    triggerPhrases: [
      "where is the model failing",
      "what should we fix next in the model",
      "why does the classifier miss these",
      "break accuracy down by segment",
      "the model is bad on some customers",
      "prioritize model improvements"
    ],
    companionTerms: ["golden-dataset-certification", "data-quality-dimensions"],
    relatedTerms: ["simpsons-paradox", "llm-as-a-judge", "eval-harness", "precision-recall-threshold"],
    promptRule: "Tag a random sample of dev-set errors by cause, rank fixes by each bucket's share of errors, and report metrics per slice.",
    promptAvoid: "anecdote-driven fixes and single aggregate metrics.",
    demoConfig: {
      archetype: "eval-rubric-grader",
      caption: "Four misrouted support tickets, each tagged by a reviewer (human) and an auto-tagger (judge) on the same error buckets: 14 of 16 tags agree. Flip a human tag, or switch off binary buckets to see a single score hide the cause.",
      cases: [
        {
          id: "T-1042",
          prompt: "Routed to billing; gold label is account_access. Which error buckets apply?",
          outputExcerpt: "Can't log in since I updated my card, it says my payment method is invalid and then logs me out again.",
          rubricChecks: [
            { criterion: "Gold label is correct", humanPass: true, judgePass: true },
            { criterion: "Ticket has a single intent", humanPass: false, judgePass: false, failureMode: "mixed intent (billing + login)" },
            { criterion: "Text is English (in training distribution)", humanPass: true, judgePass: true },
            { criterion: "Enough text to classify (5+ words)", humanPass: true, judgePass: true }
          ]
        },
        {
          id: "T-2287",
          prompt: "Routed to returns; gold label is shipping_delay. Which error buckets apply?",
          outputExcerpt: "Order 55102 still hasn't arrived after two weeks, tracking has not moved since it left the warehouse.",
          rubricChecks: [
            { criterion: "Gold label is correct", humanPass: true, judgePass: true },
            { criterion: "Ticket has a single intent", humanPass: true, judgePass: false },
            { criterion: "Text is English (in training distribution)", humanPass: true, judgePass: true },
            { criterion: "Enough text to classify (5+ words)", humanPass: true, judgePass: true }
          ]
        },
        {
          id: "T-3310",
          prompt: "Routed to other; gold label is account_access. Which error buckets apply?",
          outputExcerpt: "No puedo cambiar mi contraseña desde la aplicación, me sale un error.",
          rubricChecks: [
            { criterion: "Gold label is correct", humanPass: true, judgePass: true },
            { criterion: "Ticket has a single intent", humanPass: true, judgePass: true },
            { criterion: "Text is English (in training distribution)", humanPass: false, judgePass: false, failureMode: "non-English input" },
            { criterion: "Enough text to classify (5+ words)", humanPass: true, judgePass: true }
          ]
        },
        {
          id: "T-4471",
          prompt: "Routed to cancellation; gold label is billing. Which error buckets apply?",
          outputExcerpt: "cancel before renewal pls",
          rubricChecks: [
            { criterion: "Gold label is correct", humanPass: false, judgePass: true, failureMode: "label error (gold should be cancellation)" },
            { criterion: "Ticket has a single intent", humanPass: true, judgePass: true },
            { criterion: "Text is English (in training distribution)", humanPass: true, judgePass: true },
            { criterion: "Enough text to classify (5+ words)", humanPass: false, judgePass: false, failureMode: "four-word ticket" }
          ]
        }
      ],
      strictModeToggleLabel: "Binary error buckets per ticket (off = one 1–5 severity score)"
    }
  },
  {
    slug: "train-val-test-split-hygiene",
    term: "Train / Dev / Test Split & Distribution Alignment",
    aka: ["dev set", "holdout set design", "dev-test mismatch", "train-dev split"],
    domain: "machine-learning-deep-learning",
    short: "Dev and test sets must come from the same distribution as the data you will serve, or you tune toward the wrong target.",
    definition: "The training set fits parameters, the dev (validation) set picks models and hyperparameters, and the test set gives one final unbiased estimate. Dev and test must be drawn from the same distribution, and that distribution should match the traffic the model will face, otherwise a team can hit its dev target and still miss in production. When the training data comes from a different source than production, a train-dev slice drawn from the training distribution separates ordinary variance from data mismatch.",
    voiceLineage: {
      primaryVoice: "Andrew Ng · ML Fundamentals",
      voiceId: "andrew-ng",
      traditionNote: "Grows out of applied machine learning guidance that treats the dev set and metric as the team's target, so the split must mirror deployment data rather than whatever data was easiest to collect."
    },
    typicalValues: [
      "Dev and test sets of 1,000–10,000 examples each are often enough to resolve the differences you care about",
      "Population Stability Index between dev and test above about 0.1 deserves investigation; above 0.25 the splits are not interchangeable",
      "Add a train-dev slice when training data comes from a different source than production"
    ],
    implementationNotes: [
      "Split by the unit that will be predicted later (user, patient, store) and by time when the model will score the future.",
      "Draw dev and test from the same recent production-like pool, then compare key feature distributions with PSI or KS before freezing them.",
      "Fit every scaler, encoder and imputer on the training split only, inside a pipeline.",
      "Store split membership as a column or manifest so every retrain uses the identical test rows."
    ],
    antiPatterns: [
      "Building the dev set from one region or period and the test set from another, then tuning to the dev number.",
      "Re-splitting randomly on every run so the test set drifts and silently leaks into tuning.",
      "Using a random row split when the model will score new customers or future weeks.",
      "Peeking at the test set to choose between finalists."
    ],
    triggerPhrases: [
      "how should I split my data",
      "validation looks good but production is worse",
      "is my test set representative",
      "what is a dev set",
      "train test split for this model",
      "different data in validation and test"
    ],
    companionTerms: ["data-leakage", "walk-forward-validation"],
    relatedTerms: ["distribution-anomaly-monitor", "concept-drift", "expanding-vs-sliding-window", "survivorship-bias"],
    promptRule: "Draw dev and test sets from the same production-like distribution, split by entity or time as deployment requires, and check their alignment with PSI before tuning.",
    promptAvoid: "dev and test sets drawn from different sources or random row splits for future-facing models.",
    demoConfig: {
      archetype: "distribution-drift-lab",
      caption: "Account age at prediction in the dev set (reference) vs the test set. The default test set came from an older customer export and breaches PSI 0.1; slide the skew to 0 to align it, or exclude new accounts to break it again.",
      metricLabel: "Account age at prediction time (dev = reference, test = adjusted)",
      baselineBins: [180, 160, 150, 170, 180, 160],
      binLabels: ["< 1 mo", "1–3 mo", "3–6 mo", "6–12 mo", "1–2 yr", "2+ yr"],
      sliders: [
        { id: "meanShift", label: "Test set skew toward older accounts (bins)", min: 0, max: 1.5, step: 0.25, defaultValue: 0.75 },
        { id: "truncateBelow", label: "Accounts excluded from test (youngest bins)", min: 0, max: 2, step: 1, defaultValue: 0 }
      ],
      toggles: [{ id: "showReference", label: "Show dev set reference", defaultChecked: true }],
      statLabel: "PSI",
      alertThreshold: 0.1
    }
  },
  {
    slug: "regularization-l1-l2-dropout",
    term: "Regularization (L1 / L2 / Weight Decay / Dropout)",
    aka: ["weight decay", "dropout", "lasso and ridge penalty", "L2 penalty"],
    domain: "machine-learning-deep-learning",
    short: "Penalties and noise that shrink a model's effective capacity, trading a little bias for a lot less variance.",
    definition: "Regularization limits how closely a model can fit its training sample: L2 (ridge, weight decay) shrinks all weights toward zero, L1 (lasso) drives some weights exactly to zero and selects features, and dropout randomly zeroes activations during training so no unit can rely on a few co-adapted others. Each lowers effective capacity, which raises training error slightly and narrows the train-dev gap. The strength is a hyperparameter tuned on the dev set, and the best value falls as the training set grows.",
    voiceLineage: {
      primaryVoice: "Andrew Ng · Deep Learning",
      voiceId: "andrew-ng",
      traditionNote: "Descends from penalized regression in statistics and was carried into deep learning as weight decay and dropout, both framed as ways to buy lower variance with a small increase in bias."
    },
    typicalValues: [
      "Search L2 or weight-decay strength on a log grid (for example 1e-5 to 1e-1) rather than a linear one",
      "AdamW weight decay around 0.01–0.1 is a common starting range for transformers",
      "Dropout 0.1 in transformer blocks and 0.2–0.5 in large fully connected layers are common starting points"
    ],
    implementationNotes: [
      "Standardize features before L1 or L2 penalties so the penalty treats each coefficient on the same scale.",
      "Use decoupled weight decay (`torch.optim.AdamW(params, lr, weight_decay=0.05)`) instead of adding an L2 term to the Adam loss.",
      "Exclude biases and normalization parameters from weight decay through optimizer parameter groups.",
      "Tune the penalty with the training set size you will actually ship with, and re-tune when that size changes materially."
    ],
    antiPatterns: [
      "Applying one penalty to unscaled features, so coefficients on large-unit columns are barely regularized.",
      "Leaving dropout active at inference because the model was never switched to `model.eval()`.",
      "Turning up regularization to fix high training error, which is a bias problem it makes worse.",
      "Choosing the penalty strength on the test set."
    ],
    triggerPhrases: [
      "model memorizes the training data",
      "how much dropout should I use",
      "what weight decay value",
      "lasso or ridge",
      "reduce overfitting",
      "too many features for the rows we have"
    ],
    companionTerms: ["walk-forward-validation", "data-leakage"],
    relatedTerms: ["calibration-curve", "concept-drift", "precision-recall-threshold"],
    promptRule: "Tune regularization strength on a log grid against dev error, standardize features first, and exclude biases and norm parameters from weight decay.",
    promptAvoid: "untuned default penalties and regularizing a model that underfits.",
    demoConfig: {
      archetype: "curve-slider-sim",
      caption: "The penalty sets effective capacity. At 20k rows, no regularization leaves a 0.295 gap and 0.398 validation error; the tuned penalty cuts it to 0.312; over-regularizing lifts training error to 0.353 and validation to 0.425.",
      xLabel: "Training examples (thousands)",
      yLabel: "Error rate",
      xRange: [1, 20],
      yRange: [0, 1.4],
      formulaId: "learning-curve",
      sliders: [
        { id: "capacity", label: "Effective capacity (lower = stronger L2 / dropout)", min: 0.25, max: 3, step: 0.25, defaultValue: 2 },
        { id: "noise", label: "Irreducible noise", min: 0, max: 0.2, step: 0.01, defaultValue: 0.08 }
      ],
      presets: [
        { label: "No regularization", values: { capacity: 3 } },
        { label: "Tuned penalty", values: { capacity: 1.25 } },
        { label: "Over-regularized", values: { capacity: 0.5 } }
      ],
      readouts: [
        { id: "valAtEnd", label: "Validation error at 20k" },
        { id: "trainAtEnd", label: "Training error at 20k" },
        { id: "gapAtEnd", label: "Train-validation gap" }
      ]
    }
  },
  {
    slug: "gradient-descent-lr-schedule",
    term: "Gradient Descent, Learning Rate & Warmup Schedules",
    aka: ["learning rate schedule", "lr warmup", "cosine decay", "step size tuning", "linear scaling rule"],
    domain: "machine-learning-deep-learning",
    short: "The learning rate sets each gradient step's size: too small never converges in budget, too large is noisy or diverges.",
    definition: "Gradient descent updates parameters by a step proportional to the learning rate times the gradient, and stochastic minibatch gradients add noise to every step. For a fixed step budget the final loss is U-shaped in the learning rate: small rates leave optimization error (the bias term) while large rates leave a noise floor or diverge (the variance term). Schedules manage this over time, warming up from a small rate while early gradients and optimizer statistics are unreliable, then decaying so the noise floor shrinks as training ends.",
    voiceLineage: {
      primaryVoice: "Andrew Ng · Deep Learning",
      voiceId: "andrew-ng",
      traditionNote: "Comes from numerical optimization and stochastic approximation theory, where step-size choice trades convergence speed against gradient noise, carried into deep learning as warmup and decay schedules."
    },
    typicalValues: [
      "Run a learning-rate range test over several decades and pick a peak about 3–10× below where loss starts to blow up",
      "Linear warmup over roughly the first 1–5% of steps, then cosine or linear decay to about 10% of peak or lower",
      "When batch size grows k-fold, scale the learning rate up by about k for SGD (linear scaling rule) and re-check stability"
    ],
    implementationNotes: [
      "Sweep peak learning rate on a log grid with a short budget before any long run, and log loss per step to see divergence early.",
      "Use a scheduler such as `transformers.get_cosine_schedule_with_warmup(opt, num_warmup_steps, num_training_steps)` and log the current rate.",
      "Clip the global gradient norm (for example 1.0) so a single bad batch cannot blow up the run.",
      "Retune the peak rate whenever batch size, optimizer or model width changes."
    ],
    antiPatterns: [
      "Copying a learning rate from a paper that used a different batch size and optimizer.",
      "Training a transformer with Adam at full rate from step 0 and blaming the architecture for early divergence.",
      "Declaring a model worse after one run at one learning rate.",
      "Decaying the rate on a fixed epoch count unrelated to the actual training budget."
    ],
    triggerPhrases: [
      "loss is not going down",
      "training loss exploded",
      "what learning rate should I use",
      "do I need warmup",
      "loss is noisy and won't settle",
      "we doubled the batch size and training got worse"
    ],
    companionTerms: ["walk-forward-validation", "concept-drift"],
    relatedTerms: ["calibration-curve", "data-leakage", "statistical-power-mde"],
    promptRule: "Tune the peak learning rate on a log grid for the actual batch size, warm up then decay it, and clip gradient norms.",
    promptAvoid: "copied learning rates and single-run conclusions.",
    demoConfig: {
      archetype: "curve-slider-sim",
      caption: "Final loss vs learning rate at a fixed step budget: bias² is optimization left undone, variance is minibatch noise. Each 4× batch moves the best rate about 1.6 grid points (about 4.5×) right, close to the linear scaling rule.",
      xLabel: "Peak learning rate, log grid (0 = 1e-5, 10 = 1e-1)",
      yLabel: "Final training loss",
      xRange: [0, 10],
      yRange: [0, 1.2],
      formulaId: "bias-variance-u",
      sliders: [
        { id: "samples", label: "Batch size", min: 128, max: 4096, step: 128, defaultValue: 1024 }
      ],
      presets: [
        { label: "Batch 256", values: { samples: 256 } },
        { label: "Batch 1,024", values: { samples: 1024 } },
        { label: "Batch 4,096", values: { samples: 4096 } }
      ],
      readouts: [
        { id: "optimalComplexity", label: "Best learning-rate grid point" },
        { id: "minError", label: "Loss at best rate" },
        { id: "errorAtMax", label: "Loss at 1e-1" }
      ]
    }
  },
  {
    slug: "batch-norm-vs-layer-norm",
    term: "Batch Normalization vs. Layer Normalization",
    aka: ["batchnorm", "layernorm", "rmsnorm", "group normalization"],
    domain: "machine-learning-deep-learning",
    short: "BatchNorm normalizes each feature across the batch; LayerNorm normalizes each example across its features.",
    definition: "Batch normalization standardizes each channel using statistics computed across the examples in a minibatch and keeps running averages for inference, which works well for large-batch convolutional networks but degrades with tiny batches and behaves differently in training and serving. Layer normalization standardizes each example across its own features, so it is independent of batch size and sequence length, which is why transformers use it or its cheaper variant RMSNorm. Group normalization sits between them for vision models trained with only a few images per device.",
    voiceLineage: {
      primaryVoice: "Andrew Ng · Deep Learning",
      voiceId: "andrew-ng",
      traditionNote: "Comes from deep learning work on stabilizing activation scales during training, where the choice of which axis to normalize over decides batch dependence and train-inference consistency."
    },
    typicalValues: [
      "BatchNorm degrades noticeably below about 8–16 examples per device unless statistics are synchronized across devices",
      "Transformers: pre-norm LayerNorm or RMSNorm before attention and MLP blocks, with epsilon about 1e-5 to 1e-6",
      "GroupNorm with 32 groups is a common default for detection and segmentation at 1–2 images per GPU"
    ],
    implementationNotes: [
      "Call `model.eval()` before inference so BatchNorm uses running statistics instead of the current batch.",
      "Use `torch.nn.SyncBatchNorm.convert_sync_batchnorm(model)` when per-device batches are small in data-parallel training.",
      "Fold BatchNorm into the preceding convolution for inference to remove its runtime cost.",
      "For sequence models, prefer LayerNorm or RMSNorm so padding and variable lengths do not leak into statistics."
    ],
    antiPatterns: [
      "Serving a BatchNorm model in train mode, so predictions depend on which other requests share the batch.",
      "Fine-tuning a BatchNorm backbone with batch size 2 and letting running statistics drift.",
      "Putting BatchNorm in a transformer over padded sequences.",
      "Assuming RMSNorm and LayerNorm checkpoints are interchangeable when loading weights."
    ],
    triggerPhrases: [
      "batchnorm or layernorm",
      "model behaves differently at inference",
      "small batch size breaks training",
      "which normalization for transformers",
      "predictions change with batch size",
      "what is rmsnorm"
    ],
    companionTerms: ["concept-drift", "calibration-curve"],
    relatedTerms: ["data-leakage", "walk-forward-validation", "precision-recall-threshold"],
    promptRule: "Choose the normalization axis for the batch size and architecture, use LayerNorm or RMSNorm for sequence models, and run BatchNorm models in eval mode at inference.",
    promptAvoid: "BatchNorm with tiny or padded batches and train-mode inference.",
    demoConfig: {
      archetype: "architecture-tradeoff-dial",
      caption: "Pick a training setup: large-batch CNNs favor BatchNorm, LLM decoders favor RMSNorm, and detection at 1–2 images per GPU favors GroupNorm. Drag the weights to see which normalization wins.",
      axes: ["Works at batch size 1–4", "Variable-length sequence fit", "Same behavior in train and inference", "Large-batch CNN accuracy", "Compute and simplicity at scale"],
      options: [
        { id: "batchnorm", label: "BatchNorm", scores: [15, 10, 30, 92, 60], bestFor: "Convolutional networks trained with large per-device batches; folds into convolutions at inference.", avoidWhen: "Batches are tiny, sequences are padded, or serving batches differ from training." },
        { id: "layernorm", label: "LayerNorm", scores: [92, 90, 95, 72, 70], bestFor: "Transformer encoders and RNNs where each example is normalized on its own.", avoidWhen: "You need every bit of throughput in a very large decoder (RMSNorm is cheaper)." },
        { id: "rmsnorm", label: "RMSNorm", scores: [92, 91, 95, 68, 85], bestFor: "Large decoder-only language models; skips mean-centering for lower cost.", avoidWhen: "Loading checkpoints trained with LayerNorm, or in CNNs where it has little track record." },
        { id: "groupnorm", label: "GroupNorm", scores: [95, 35, 95, 84, 55], bestFor: "Detection and segmentation with 1–2 high-resolution images per GPU.", avoidWhen: "Large-batch classification where BatchNorm is simpler and slightly stronger." }
      ],
      presets: [
        { id: "llm-decoder", label: "LLM decoder pretraining", recommendedOptionId: "rmsnorm", rationale: "Per-token normalization is independent of batch and length, and RMSNorm drops the mean computation." },
        { id: "resnet-large-batch", label: "ResNet, batch 256", recommendedOptionId: "batchnorm", rationale: "Batch statistics are stable at this size, and BatchNorm folds into the convolutions for free inference." },
        { id: "detection-small-batch", label: "Detection, 2 images per GPU", recommendedOptionId: "groupnorm", rationale: "Batch statistics from two images are too noisy; GroupNorm normalizes within each image." },
      ]
    }
  },
  {
    slug: "vanishing-exploding-gradients",
    term: "Vanishing & Exploding Gradients (Residual Connections)",
    aka: ["vanishing gradient problem", "exploding gradients", "gradient flow", "saturating activations"],
    domain: "machine-learning-deep-learning",
    short: "Backpropagated gradients shrink or blow up across many layers; residual paths and careful init keep them usable.",
    definition: "Backpropagation multiplies local derivatives layer by layer, so if each factor is below 1 the gradient reaching early layers shrinks geometrically and they stop learning, and if each is above 1 it grows until updates blow up. Saturating activations such as the logistic sigmoid make this worse because their derivative is at most 0.25 and near zero once a unit saturates. Residual connections give the gradient an identity path around each block, and variance-preserving initialization, normalization and gradient clipping keep the per-layer factor near 1.",
    voiceLineage: {
      primaryVoice: "Andrew Ng · Deep Learning",
      voiceId: "andrew-ng",
      traditionNote: "Comes from the analysis of why deep and recurrent networks were hard to train, which led to non-saturating activations, variance-preserving initialization and identity shortcut connections."
    },
    typicalValues: [
      "The logistic sigmoid's derivative peaks at 0.25, so ten stacked sigmoid layers scale the gradient by at most 0.25^10, about 1e-6",
      "He (Kaiming) initialization with variance 2 / fan_in for ReLU layers; Xavier (Glorot) with 2 / (fan_in + fan_out) for tanh",
      "Clip the global gradient norm at about 1.0 for transformers and RNNs"
    ],
    implementationNotes: [
      "Log per-layer gradient norms (`p.grad.norm()` for each layer's parameters after `loss.backward()`) for the first few hundred steps.",
      "Use ReLU-family or GELU activations in hidden layers and keep sigmoid for output probabilities or gates.",
      "Add residual connections (`x + block(x)`) with pre-normalization in deep stacks.",
      "Initialize with the scheme that matches the activation, and scale residual branch outputs down in very deep models.",
      "Treat NaN loss as a gradient explosion: lower the learning rate, clip norms and check for log of zero."
    ],
    antiPatterns: [
      "Stacking sigmoid hidden layers and concluding that deeper networks do not help.",
      "Initializing every weight from N(0, 1) regardless of layer width.",
      "Removing skip connections to simplify a deep model and then fighting stalled early layers.",
      "Hiding exploding gradients by lowering the learning rate until nothing learns."
    ],
    triggerPhrases: [
      "loss becomes nan",
      "early layers are not learning",
      "deeper network trains worse",
      "gradients are tiny",
      "why do resnets use skip connections",
      "training blows up after a few steps"
    ],
    companionTerms: ["calibration-curve", "concept-drift"],
    relatedTerms: ["data-leakage", "walk-forward-validation", "precision-recall-threshold"],
    promptRule: "Use non-saturating hidden activations, matched initialization, residual connections and gradient-norm clipping, and log per-layer gradient norms early in training.",
    promptAvoid: "deep stacks of saturating activations with no skip paths or clipping.",
    demoConfig: {
      archetype: "curve-slider-sim",
      caption: "Sigmoid output vs pre-activation: the steepest slope is 0.25, so stacked layers shrink gradients, and past z ≈ 2.2 the unit is saturated. The tanh-shaped preset reaches slope 1; the bad-bias preset saturates units at z = 0.",
      xLabel: "Pre-activation z",
      yLabel: "Activation output",
      xRange: [-8, 8],
      yRange: [0, 2.2],
      formulaId: "sigmoid-response",
      sliders: [
        { id: "steepness", label: "Gain on the pre-activation", min: 0.5, max: 4, step: 0.5, defaultValue: 1 },
        { id: "ceiling", label: "Output range", min: 1, max: 2, step: 1, defaultValue: 1 },
        { id: "midpoint", label: "Midpoint shift (bias or poor init)", min: -4, max: 4, step: 0.5, defaultValue: 0 }
      ],
      presets: [
        { label: "Logistic sigmoid", values: { steepness: 1, ceiling: 1, midpoint: 0 } },
        { label: "tanh-shaped (2σ(2z), slope 1)", values: { steepness: 2, ceiling: 2, midpoint: 0 } },
        { label: "Saturated by a bad bias", values: { steepness: 1, ceiling: 1, midpoint: -4 } }
      ],
      readouts: [
        { id: "slopeAtMid", label: "Max local derivative" },
        { id: "x90", label: "Output reaches 90% of max at z =" },
        { id: "atMid", label: "Output at midpoint" }
      ]
    }
  },
  {
    slug: "class-imbalance-pr-auc",
    term: "Class Imbalance (ROC-AUC vs. PR-AUC & Focal Loss)",
    aka: ["imbalanced classification", "rare positive class", "average precision", "focal loss", "imbalanced-data metrics"],
    domain: "machine-learning-deep-learning",
    short: "With rare positives ROC-AUC stays flattering while precision collapses; PR-AUC and cost-aware thresholds tell the truth.",
    definition: "ROC-AUC measures how well a model ranks positives above negatives and does not change with class prevalence, so a model can score 0.92 while most of its alerts are false at a 0.1% positive rate. Precision-recall curves and average precision (PR-AUC) do move with prevalence, and their no-skill baseline equals the positive rate, which makes them the honest summary for rare-event problems. Training-side fixes such as class weights, resampling and focal loss change what the model focuses on, but the decision threshold still has to be chosen against precision, recall and cost at the real prevalence.",
    voiceLineage: {
      primaryVoice: "Chip Huyen · ML Systems",
      voiceId: "huyen-husain-yan-liu",
      traditionNote: "Comes from production machine learning on fraud, abuse and failure detection, where positives are rare and ranking metrics that ignore prevalence routinely oversell models that flood reviewers with false alarms."
    },
    typicalValues: [
      "Report PR-AUC next to its no-skill baseline, which equals the positive rate",
      "Focal loss commonly uses γ = 2 with a class-balancing α around 0.25 as a starting point",
      "Evaluate at the production prevalence; if you trained on rebalanced data, correct scores before thresholding"
    ],
    implementationNotes: [
      "Compute `sklearn.metrics.average_precision_score(y, scores)` and precision at the recall your operation needs, alongside ROC-AUC.",
      "Keep validation and test sets at the true prevalence even if the training set is resampled.",
      "Try class weights (`class_weight='balanced'` or `scale_pos_weight = negatives / positives` in XGBoost) before synthetic oversampling.",
      "Recalibrate probabilities after resampling or focal loss so downstream thresholds and expected values stay valid."
    ],
    antiPatterns: [
      "Celebrating 99.9% accuracy on a dataset with 0.1% positives.",
      "Comparing models by ROC-AUC alone for a fraud queue with a fixed review capacity.",
      "Oversampling before the train-test split so synthetic copies of test positives land in training.",
      "Evaluating on a 50/50 rebalanced test set and quoting its precision as production precision."
    ],
    triggerPhrases: [
      "very few positive examples",
      "auc is high but alerts are mostly false",
      "accuracy is 99% but the model is useless",
      "fraud is rare in our data",
      "should I oversample",
      "which metric for imbalanced data"
    ],
    companionTerms: ["precision-recall-threshold", "calibration-curve"],
    relatedTerms: ["data-leakage", "statistical-power-mde", "survivorship-bias", "concept-drift"],
    promptRule: "Report PR-AUC against its prevalence baseline and precision at the operating recall on a test set kept at true prevalence.",
    promptAvoid: "accuracy or ROC-AUC alone on rare-positive problems.",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "Same model, four prevalences: ROC-AUC stays 0.921 while PR-AUC falls from 0.922 to 0.062 and precision at 80% recall drops to 0.6%. Switch to the stronger model to see gaps that ROC-AUC barely shows. Click a cell for the arithmetic.",
      "rowLabels": ["Prevalence 50%", "Prevalence 10%", "Prevalence 1%", "Prevalence 0.1%"], "colLabels": ["ROC-AUC", "PR-AUC (avg precision)", "No-skill PR-AUC", "Precision @ 80% recall"], "colorScale": "sequential", "modes": [{"id": "model-a", "label": "Model A (d′ = 2.0)", "cells": [[{"value": 0.921, "display": "0.921", "detail": "50% positives: ROC-AUC is 0.921 because it only compares positive and negative score distributions, which do not change with prevalence."}, {"value": 0.922, "display": "0.922", "detail": "50% positives: average precision 0.922. Every extra negative adds false positives at each threshold, so precision and PR-AUC fall as positives get rarer."}, {"value": 0.5, "display": "0.5", "detail": "A random scorer's PR-AUC equals the prevalence (50%); judge PR-AUC against this floor, not against 0.5."}, {"value": 0.866, "display": "86.6%", "detail": "At the threshold that catches 80% of positives, 86.6% of flagged cases are real at 50% prevalence."}], [{"value": 0.921, "display": "0.921", "detail": "10% positives: ROC-AUC is 0.921 because it only compares positive and negative score distributions, which do not change with prevalence."}, {"value": 0.665, "display": "0.665", "detail": "10% positives: average precision 0.665. Every extra negative adds false positives at each threshold, so precision and PR-AUC fall as positives get rarer."}, {"value": 0.1, "display": "0.1", "detail": "A random scorer's PR-AUC equals the prevalence (10%); judge PR-AUC against this floor, not against 0.5."}, {"value": 0.419, "display": "41.9%", "detail": "At the threshold that catches 80% of positives, 41.9% of flagged cases are real at 10% prevalence."}], [{"value": 0.921, "display": "0.921", "detail": "1% positives: ROC-AUC is 0.921 because it only compares positive and negative score distributions, which do not change with prevalence."}, {"value": 0.269, "display": "0.269", "detail": "1% positives: average precision 0.269. Every extra negative adds false positives at each threshold, so precision and PR-AUC fall as positives get rarer.", "state": "warn"}, {"value": 0.01, "display": "0.01", "detail": "A random scorer's PR-AUC equals the prevalence (1%); judge PR-AUC against this floor, not against 0.5."}, {"value": 0.061, "display": "6.1%", "detail": "At the threshold that catches 80% of positives, 6.1% of flagged cases are real at 1% prevalence.", "state": "warn"}], [{"value": 0.921, "display": "0.921", "detail": "0.1% positives: ROC-AUC is 0.921 because it only compares positive and negative score distributions, which do not change with prevalence."}, {"value": 0.062, "display": "0.062", "detail": "0.1% positives: average precision 0.062. Every extra negative adds false positives at each threshold, so precision and PR-AUC fall as positives get rarer.", "state": "warn"}, {"value": 0.001, "display": "0.001", "detail": "A random scorer's PR-AUC equals the prevalence (0.1%); judge PR-AUC against this floor, not against 0.5."}, {"value": 0.006, "display": "0.6%", "detail": "At the threshold that catches 80% of positives, 0.6% of flagged cases are real at 0.1% prevalence.", "state": "warn"}]], "summaryReadout": {"label": "PR-AUC at 0.1% prevalence", "value": "0.062 (ROC-AUC 0.921)"}}, {"id": "model-b", "label": "Model B (d′ = 2.5)", "cells": [[{"value": 0.961, "display": "0.961", "detail": "50% positives: ROC-AUC is 0.961 because it only compares positive and negative score distributions, which do not change with prevalence."}, {"value": 0.962, "display": "0.962", "detail": "50% positives: average precision 0.962. Every extra negative adds false positives at each threshold, so precision and PR-AUC fall as positives get rarer."}, {"value": 0.5, "display": "0.5", "detail": "A random scorer's PR-AUC equals the prevalence (50%); judge PR-AUC against this floor, not against 0.5."}, {"value": 0.943, "display": "94.3%", "detail": "At the threshold that catches 80% of positives, 94.3% of flagged cases are real at 50% prevalence."}], [{"value": 0.961, "display": "0.961", "detail": "10% positives: ROC-AUC is 0.961 because it only compares positive and negative score distributions, which do not change with prevalence."}, {"value": 0.812, "display": "0.812", "detail": "10% positives: average precision 0.812. Every extra negative adds false positives at each threshold, so precision and PR-AUC fall as positives get rarer."}, {"value": 0.1, "display": "0.1", "detail": "A random scorer's PR-AUC equals the prevalence (10%); judge PR-AUC against this floor, not against 0.5."}, {"value": 0.646, "display": "64.6%", "detail": "At the threshold that catches 80% of positives, 64.6% of flagged cases are real at 10% prevalence."}], [{"value": 0.961, "display": "0.961", "detail": "1% positives: ROC-AUC is 0.961 because it only compares positive and negative score distributions, which do not change with prevalence."}, {"value": 0.477, "display": "0.477", "detail": "1% positives: average precision 0.477. Every extra negative adds false positives at each threshold, so precision and PR-AUC fall as positives get rarer."}, {"value": 0.01, "display": "0.01", "detail": "A random scorer's PR-AUC equals the prevalence (1%); judge PR-AUC against this floor, not against 0.5."}, {"value": 0.143, "display": "14.3%", "detail": "At the threshold that catches 80% of positives, 14.3% of flagged cases are real at 1% prevalence.", "state": "warn"}], [{"value": 0.961, "display": "0.961", "detail": "0.1% positives: ROC-AUC is 0.961 because it only compares positive and negative score distributions, which do not change with prevalence."}, {"value": 0.182, "display": "0.182", "detail": "0.1% positives: average precision 0.182. Every extra negative adds false positives at each threshold, so precision and PR-AUC fall as positives get rarer.", "state": "warn"}, {"value": 0.001, "display": "0.001", "detail": "A random scorer's PR-AUC equals the prevalence (0.1%); judge PR-AUC against this floor, not against 0.5."}, {"value": 0.016, "display": "1.6%", "detail": "At the threshold that catches 80% of positives, 1.6% of flagged cases are real at 0.1% prevalence.", "state": "warn"}]], "summaryReadout": {"label": "PR-AUC at 0.1% prevalence", "value": "0.182 (ROC-AUC 0.961)"}}]
    }
  },
  {
    slug: "confusion-matrix-cost-sensitive",
    term: "Cost-Sensitive Confusion Matrix & Expected Value",
    aka: ["expected value framework", "cost matrix", "misclassification costs", "expected cost of errors"],
    domain: "machine-learning-deep-learning",
    short: "Price each confusion-matrix cell and pick the threshold that minimizes expected cost, not the default 0.5.",
    definition: "A confusion matrix counts true positives, false negatives, false positives and true negatives at one decision threshold; attaching a business cost or value to each cell turns it into an expected-value calculation. With calibrated probabilities, the cost-minimizing rule flags a case when its probability exceeds the cost of acting divided by the cost of missing, which for cheap reviews and expensive misses is far below 0.5. Moving the threshold trades cells against each other, so the right operating point depends on prices and capacity, not on accuracy.",
    voiceLineage: {
      primaryVoice: "Andrew Ng · ML Diagnostics",
      voiceId: "andrew-ng",
      traditionNote: "Draws on decision theory as used in machine learning diagnostics, where a classifier's errors are priced so that model choice and threshold choice follow from expected cost rather than a symmetric accuracy score."
    },
    typicalValues: [
      "Cost-minimizing threshold with calibrated scores: flag when p > cost of acting / cost of a miss (here 5 / 150 ≈ 0.033)",
      "Check the threshold against operational capacity, for example the review team's daily case limit",
      "Recompute the threshold whenever costs, prevalence or calibration change"
    ],
    implementationNotes: [
      "Calibrate scores first (isotonic or Platt via `CalibratedClassifierCV`) so the cost formula's probability is meaningful.",
      "Sweep thresholds on a validation set at true prevalence and compute expected cost = FN × miss cost + flagged × action cost for each.",
      "Store the cost assumptions with the model version so the threshold can be audited and recomputed.",
      "Report the confusion matrix and expected cost at the chosen threshold, not only AUC."
    ],
    antiPatterns: [
      "Shipping the library default threshold of 0.5 for a problem with asymmetric costs.",
      "Optimizing F1 when the business has explicit, unequal costs for each error type.",
      "Computing expected cost from uncalibrated scores.",
      "Setting a threshold that flags more cases than the review team can process."
    ],
    triggerPhrases: [
      "what threshold should we use",
      "false positives cost us money",
      "missing fraud is expensive",
      "is 0.5 the right cutoff",
      "how many cases should we flag",
      "what is this model worth"
    ],
    companionTerms: ["precision-recall-threshold", "calibration-curve"],
    relatedTerms: ["overall-evaluation-criterion", "guardrail-metrics-experiment", "data-leakage"],
    promptRule: "Price each confusion-matrix cell, calibrate the scores, and choose the threshold that minimizes expected cost within operational capacity.",
    promptAvoid: "default 0.5 thresholds and symmetric accuracy for asymmetric costs.",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "10,000 transactions, 2% fraud, $150 per missed fraud and $5 per review. The 0.5 default costs $19,105; the cost-optimal 0.033 threshold costs $8,915 despite 713 false alarms. Step through the thresholds and click cells for the math.",
      "rowLabels": ["Actual fraud (200)", "Actual legit (9,800)"], "colLabels": ["Flagged for review", "Passed"], "colorScale": "status", "modes": [{"id": "t050", "label": "Threshold 0.50 (default)", "cells": [[{"value": 76, "display": "76", "detail": "Caught fraud: 76 × $5 review = $380, and each avoids a $150 chargeback.", "state": "active"}, {"value": 124, "display": "124", "detail": "Missed fraud: 124 × $150 chargeback = $18,600.", "state": "warn"}], [{"value": 25, "display": "25", "detail": "False alarms: 25 × $5 review = $125. Precision = 76/101 = 75.2%.", "state": "active"}, {"value": 9775, "display": "9,775", "detail": "Correctly passed: 9,775 legitimate transactions, no cost.", "state": "active"}]], "summaryReadout": {"label": "Expected cost per 10,000 transactions", "value": "$19,105 (recall 38%)"}}, {"id": "t020", "label": "Threshold 0.20", "cells": [[{"value": 120, "display": "120", "detail": "Caught fraud: 120 × $5 review = $600, and each avoids a $150 chargeback.", "state": "active"}, {"value": 80, "display": "80", "detail": "Missed fraud: 80 × $150 chargeback = $12,000.", "state": "warn"}], [{"value": 119, "display": "119", "detail": "False alarms: 119 × $5 review = $595. Precision = 120/239 = 50.2%.", "state": "active"}, {"value": 9681, "display": "9,681", "detail": "Correctly passed: 9,681 legitimate transactions, no cost.", "state": "active"}]], "summaryReadout": {"label": "Expected cost per 10,000 transactions", "value": "$13,195 (recall 60%)"}}, {"id": "t033", "label": "Threshold 0.033 (cost-optimal)", "cells": [[{"value": 170, "display": "170", "detail": "Caught fraud: 170 × $5 review = $850, and each avoids a $150 chargeback.", "state": "active"}, {"value": 30, "display": "30", "detail": "Missed fraud: 30 × $150 chargeback = $4,500.", "state": "warn"}], [{"value": 713, "display": "713", "detail": "False alarms: 713 × $5 review = $3,565. Precision = 170/883 = 19.3%.", "state": "warn"}, {"value": 9087, "display": "9,087", "detail": "Correctly passed: 9,087 legitimate transactions, no cost.", "state": "active"}]], "summaryReadout": {"label": "Expected cost per 10,000 transactions", "value": "$8,915 (recall 85%)"}}, {"id": "t010", "label": "Threshold 0.01", "cells": [[{"value": 187, "display": "187", "detail": "Caught fraud: 187 × $5 review = $935, and each avoids a $150 chargeback.", "state": "active"}, {"value": 13, "display": "13", "detail": "Missed fraud: 13 × $150 chargeback = $1,950.", "state": "warn"}], [{"value": 1630, "display": "1,630", "detail": "False alarms: 1,630 × $5 review = $8,150. Precision = 187/1817 = 10.3%.", "state": "warn"}, {"value": 8170, "display": "8,170", "detail": "Correctly passed: 8,170 legitimate transactions, no cost.", "state": "active"}]], "summaryReadout": {"label": "Expected cost per 10,000 transactions", "value": "$11,035 (recall 94%)"}}]
    }
  },
  {
    slug: "feature-store-point-in-time",
    term: "Feature Store & Point-in-Time Correctness",
    aka: ["point-in-time feature retrieval", "as-of feature join", "offline-online feature store", "time-travel features"],
    domain: "machine-learning-deep-learning",
    short: "Training rows must use feature values as they were at prediction time; a feature store's as-of join enforces it.",
    definition: "A feature store keeps feature values with the timestamp at which each became valid, serving the latest values online and historical values offline for training. Point-in-time correctness means every training example joins the most recent feature value at or before its own prediction timestamp, never a later snapshot, which would leak the outcome into the inputs. A time-to-live on features should match what the online store would have served, so stale values become missing in training exactly as they would in production.",
    voiceLineage: {
      primaryVoice: "Chip Huyen · ML Systems",
      voiceId: "huyen-husain-yan-liu",
      traditionNote: "Comes from ML platform engineering, where shared offline and online feature stores were built so that training sets are reconstructed with time-travel joins that match what serving could actually have seen."
    },
    typicalValues: [
      "Join condition: `feature_ts <= label_ts`, taking the latest such row per entity and label timestamp",
      "Set a feature TTL equal to the online store's expiry (for example 30 days) and null older values in training",
      "Snowflake `ASOF JOIN ... MATCH_CONDITION(l.label_ts >= f.feature_ts)` or Feast `get_historical_features` implement the as-of join"
    ],
    implementationNotes: [
      "Store every feature row with entity key, `feature_ts` and creation time, and never overwrite history in place.",
      "Build training sets from a label table of (entity, label_ts) with an as-of join, not a join on the current feature table.",
      "Apply the online TTL in the offline join so stale features are missing in training as they would be at serving time.",
      "Add a test asserting `max(feature_ts) <= label_ts` for every training row."
    ],
    antiPatterns: [
      "Joining labels to the current customer feature table, so every row sees values computed after the outcome.",
      "Using `feature_ts < label_ts + 1 day` to be safe and pulling in same-day post-outcome events.",
      "Backfilling features with today's code and today's dimension values for historical timestamps.",
      "Serving a value older than the TTL online while training assumed it would be missing."
    ],
    triggerPhrases: [
      "backtest is great but production is worse",
      "how to build a training set from feature tables",
      "join features as of the label date",
      "do we need a feature store",
      "features leak the label",
      "offline and online features disagree"
    ],
    companionTerms: ["asof-join", "data-leakage", "bi-temporal-modeling"],
    relatedTerms: ["time-travel-snapshots", "scd-type-2", "lag-and-rolling-features", "late-arriving-data"],
    promptRule: "Build training sets with an as-of join on feature_ts <= label_ts per entity and apply the online TTL so stale features are null.",
    promptAvoid: "joins to current feature tables or snapshots taken after the label timestamp.",
    demoConfig: {
      archetype: "sql-table-diff",
      caption: "Four churn labels joined to feature snapshots. The latest-snapshot join uses a post-outcome value on all 4 rows; the as-of join uses only past snapshots; adding the 30-day TTL nulls C3's 40-day-old feature as the online store would.",
      leftTable: {
        name: "label_events",
        columns: ["customer_id", "label_ts", "churned_next_30d"],
        rows: [
          ["C1", "2026-03-01", 0],
          ["C1", "2026-06-01", 1],
          ["C2", "2026-03-01", 0],
          ["C3", "2026-03-01", 1]
        ]
      },
      rightTable: {
        name: "customer_features",
        columns: ["customer_id", "feature_ts", "orders_90d"],
        rows: [
          ["C1", "2026-02-15", 4],
          ["C1", "2026-05-20", 9],
          ["C1", "2026-06-15", 0],
          ["C2", "2026-02-28", 7],
          ["C2", "2026-03-10", 8],
          ["C3", "2026-01-20", 2],
          ["C3", "2026-03-20", 0]
        ]
      },
      modes: [
        {
          id: "latest",
          label: "Latest snapshot (leaky)",
          sqlSnippet: "SELECT l.customer_id, l.label_ts, f.feature_ts, f.orders_90d, l.churned_next_30d\nFROM label_events l\nJOIN customer_features f ON f.customer_id = l.customer_id\nQUALIFY ROW_NUMBER() OVER (PARTITION BY l.customer_id, l.label_ts ORDER BY f.feature_ts DESC) = 1\nORDER BY l.customer_id, l.label_ts;",
          outputColumns: ["customer_id", "label_ts", "feature_ts", "orders_90d", "churned_next_30d"],
          outputRows: [
            ["C1", "2026-03-01", "2026-06-15", 0, 0],
            ["C1", "2026-06-01", "2026-06-15", 0, 1],
            ["C2", "2026-03-01", "2026-03-10", 8, 0],
            ["C3", "2026-03-01", "2026-03-20", 0, 1]
          ],
          status: "error",
          metricReadout: { label: "Rows using a snapshot after label_ts", value: "4 of 4" },
          highlightRows: [0, 1, 2, 3]
        },
        {
          id: "as-of",
          label: "Point-in-time (as-of) join",
          sqlSnippet: "SELECT l.customer_id, l.label_ts, f.feature_ts, f.orders_90d, l.churned_next_30d\nFROM label_events l\nJOIN customer_features f ON f.customer_id = l.customer_id\n AND f.feature_ts <= l.label_ts\nQUALIFY ROW_NUMBER() OVER (PARTITION BY l.customer_id, l.label_ts ORDER BY f.feature_ts DESC) = 1\nORDER BY l.customer_id, l.label_ts;",
          outputColumns: ["customer_id", "label_ts", "feature_ts", "orders_90d", "churned_next_30d"],
          outputRows: [
            ["C1", "2026-03-01", "2026-02-15", 4, 0],
            ["C1", "2026-06-01", "2026-05-20", 9, 1],
            ["C2", "2026-03-01", "2026-02-28", 7, 0],
            ["C3", "2026-03-01", "2026-01-20", 2, 1]
          ],
          status: "ok",
          metricReadout: { label: "Rows using a snapshot after label_ts", value: "0 of 4" }
        },
        {
          id: "as-of-ttl",
          label: "As-of join + 30-day TTL",
          sqlSnippet: "SELECT l.customer_id, l.label_ts, f.feature_ts, f.orders_90d, l.churned_next_30d\nFROM label_events l\nLEFT JOIN customer_features f ON f.customer_id = l.customer_id\n AND f.feature_ts <= l.label_ts\n AND f.feature_ts > DATEADD(day, -30, l.label_ts)\nQUALIFY ROW_NUMBER() OVER (PARTITION BY l.customer_id, l.label_ts ORDER BY f.feature_ts DESC) = 1\nORDER BY l.customer_id, l.label_ts;",
          outputColumns: ["customer_id", "label_ts", "feature_ts", "orders_90d", "churned_next_30d"],
          outputRows: [
            ["C1", "2026-03-01", "2026-02-15", 4, 0],
            ["C1", "2026-06-01", "2026-05-20", 9, 1],
            ["C2", "2026-03-01", "2026-02-28", 7, 0],
            ["C3", "2026-03-01", "NULL", "NULL", 1]
          ],
          status: "ok",
          metricReadout: { label: "Features past the 30-day TTL nulled", value: "1 of 4", delta: "matches online serving" },
          highlightRows: [3]
        }
      ]
    }
  },
  {
    slug: "training-serving-skew",
    term: "Training–Serving Skew",
    aka: ["train-serve skew", "online-offline feature mismatch", "serving skew", "feature parity bug"],
    domain: "machine-learning-deep-learning",
    short: "The model sees features in production computed differently than in training, so accuracy drops with no drift in the world.",
    definition: "Training-serving skew is a gap between the feature values a model was trained on and the values it receives at inference for the same entity and moment, caused by separate code paths, different data sources, stale online values, unit or time-zone differences, or default fills for missing keys. Unlike drift, nothing changed in the world; the pipeline computes a different number. It is caught by logging served features, recomputing them offline for the same requests and comparing distributions and row-level values.",
    voiceLineage: {
      primaryVoice: "Chip Huyen · ML Systems",
      voiceId: "huyen-husain-yan-liu",
      traditionNote: "Comes from production ML systems practice, where duplicated feature logic in batch training jobs and low-latency services was found to be a leading cause of silent model degradation."
    },
    typicalValues: [
      "Row-level parity check: recompute a sample of served feature vectors offline and require exact or tolerance-level equality (for example 99.9% of rows)",
      "Distribution check per feature with PSI between training and serving logs; above about 0.25 is a major shift",
      "Track the share of served requests that hit a default or missing value per feature"
    ],
    implementationNotes: [
      "Define each feature once (feature store transform, shared library or SQL) and use the same definition for training and serving.",
      "Log the exact feature vector served with the request id and model version.",
      "Run a daily job that recomputes logged requests offline and diffs them feature by feature.",
      "Alert on rising default-fill rates and on PSI between training data and the last day of served features."
    ],
    antiPatterns: [
      "Reimplementing a pandas training transform by hand in the Java or Go service.",
      "Filling missing online lookups with 0 when training never saw 0 for that feature.",
      "Computing days-since features in UTC offline and in local time online.",
      "Diagnosing every production accuracy drop as concept drift without checking parity."
    ],
    triggerPhrases: [
      "model worse in production than offline",
      "same customer gets different scores",
      "online features look different",
      "we rewrote the features for the api",
      "prediction distribution shifted after launch",
      "is this drift or a bug"
    ],
    companionTerms: ["distribution-anomaly-monitor", "data-contract"],
    relatedTerms: ["concept-drift", "data-leakage", "silent-data-corruption", "schema-registry-enforcement"],
    promptRule: "Compute features from one shared definition for training and serving, log served vectors, and diff them against offline recomputation.",
    promptAvoid: "duplicated feature logic and unmonitored default fills.",
    demoConfig: {
      archetype: "distribution-drift-lab",
      caption: "days_since_last_order in training (reference) vs what the service sends. The default online path reads a lagging export and shifts values up, breaching PSI 0.25. Set the lag to 0, or try the spread slider to mimic a unit bug.",
      metricLabel: "days_since_last_order (training = reference, serving = adjusted)",
      baselineBins: [120, 140, 180, 160, 150, 110, 70, 70],
      binLabels: ["0–1", "2–3", "4–7", "8–14", "15–30", "31–60", "61–90", "90+"],
      sliders: [
        { id: "meanShift", label: "Online lag (bins)", min: 0, max: 3, step: 0.25, defaultValue: 1 },
        { id: "spread", label: "Scale mismatch (1 = same units)", min: 0.5, max: 2, step: 0.1, defaultValue: 1 }
      ],
      toggles: [{ id: "showReference", label: "Show training distribution", defaultChecked: true }],
      statLabel: "PSI",
      alertThreshold: 0.25
    }
  },
  {
    slug: "gradient-boosted-trees-gbdt",
    term: "Gradient Boosted Decision Trees (GBDT) on Tabular Data",
    aka: ["gradient boosting", "XGBoost", "LightGBM", "CatBoost", "boosted trees"],
    domain: "machine-learning-deep-learning",
    short: "An additive ensemble of shallow trees, each fit to the previous ensemble's errors; the default strong model for tabular data.",
    definition: "Gradient boosting builds an ensemble one shallow tree at a time, fitting each new tree to the gradient of the loss with respect to the current predictions and adding it with a small learning rate. Predictions are a base score plus the sum of every tree's leaf value, computed in the model's raw margin space (log-odds for binary classification), and only then passed through the link function. On structured, tabular data with mixed feature types and missing values, tuned GBDTs remain the strong baseline that deep models must beat.",
    voiceLineage: {
      primaryVoice: "Andrew Ng · Practical ML",
      voiceId: "andrew-ng",
      traditionNote: "Descends from statistical boosting, which recast ensembles as stagewise gradient descent in function space, and became the practical default for tabular prediction through fast histogram-based libraries."
    },
    typicalValues: [
      "learning_rate 0.03–0.1 with early stopping on a validation set, often 200–2,000 trees",
      "max_depth 4–8 (XGBoost) or num_leaves 15–255 (LightGBM); min_child_weight or min_data_in_leaf to stop tiny leaves",
      "subsample and colsample around 0.7–0.9 for regularization"
    ],
    implementationNotes: [
      "Use `early_stopping_rounds` against a validation split that respects time or entity boundaries.",
      "Pass categorical features natively (LightGBM `categorical_feature`, CatBoost `cat_features`) instead of one-hot encoding high-cardinality columns.",
      "Read raw margins with `predict(output_margin=True)` (XGBoost) or `raw_score=True` (LightGBM) when decomposing a prediction.",
      "Tune learning rate and number of trees together: halve the rate and roughly double the trees."
    ],
    antiPatterns: [
      "Adding tree contributions to a base rate expressed as a probability instead of in log-odds.",
      "Tuning n_estimators on the test set instead of using early stopping on validation data.",
      "One-hot encoding a 50,000-level ID column into a boosted model.",
      "Assuming feature importance by split count shows which features drive predictions."
    ],
    triggerPhrases: [
      "best model for tabular data",
      "xgboost or neural network",
      "how many trees",
      "explain a boosted tree prediction",
      "lightgbm parameters",
      "our spreadsheet-style data model"
    ],
    companionTerms: ["data-leakage", "calibration-curve"],
    relatedTerms: ["precision-recall-threshold", "lag-and-rolling-features", "walk-forward-validation", "concept-drift"],
    promptRule: "Start tabular problems with a tuned GBDT using early stopping on a proper validation split, and decompose predictions in raw margin space.",
    promptAvoid: "mixing probability and log-odds spaces or tuning tree counts on test data.",
    demoConfig: {
      archetype: "tree-hierarchy-split",
      caption: "One churn prediction from a 500-tree model. In margin space the base score and tree groups sum to 0.85 log-odds, p = 0.70; adding raw margins to a 0.20 base probability gives 2.44, which is not a prediction.",
      modes: [
        {
          id: "margin",
          label: "Log-odds margin (correct)",
          root: {
            label: "Raw margin for customer 1042",
            value: "0.85 log-odds (p = 0.70)",
            children: [
              { label: "Base score", value: "-1.39 (log-odds of a 20% churn rate)", badge: "prior" },
              {
                label: "Trees 1–100",
                value: "+1.32",
                badge: "early trees",
                children: [
                  { label: "tenure_months below 6 leaves", value: "+0.81" },
                  { label: "month-to-month contract leaves", value: "+0.51" }
                ]
              },
              {
                label: "Trees 101–300",
                value: "+0.67",
                badge: "residual fit",
                children: [
                  { label: "support tickets leaves", value: "+0.49" },
                  { label: "payment failures leaves", value: "+0.18" }
                ]
              },
              { label: "Trees 301–500", value: "+0.25", badge: "fine corrections" }
            ]
          },
          reconciliationNote: "-1.39 + 1.32 + 0.67 + 0.25 = 0.85 log-odds, and the sigmoid of 0.85 is 0.70; every addition happens in margin space before the link function."
        },
        {
          id: "mixed-space",
          label: "Probability base + margins (wrong)",
          root: {
            label: "Reported P(churn) for customer 1042",
            value: "0.70",
            children: [
              { label: "Base rate as a probability", value: "0.20", badge: "wrong space" },
              { label: "Trees 1–100", value: "+1.32", badge: "log-odds" },
              { label: "Trees 101–300", value: "+0.67", badge: "log-odds" },
              { label: "Trees 301–500", value: "+0.25", badge: "log-odds" }
            ]
          },
          reconciliationNote: "0.20 + 1.32 + 0.67 + 0.25 = 2.44, which cannot be a probability: the base must be converted to log-odds (-1.39) and the total passed through the sigmoid."
        }
      ]
    }
  },
  {
    slug: "shap-feature-attribution",
    term: "SHAP & Feature Attribution (Global vs. Local)",
    aka: ["SHAP values", "Shapley attribution", "local explanation", "TreeSHAP", "mean absolute SHAP"],
    domain: "machine-learning-deep-learning",
    short: "Splits a prediction into per-feature contributions summing to prediction minus base value; averages give global importance.",
    definition: "SHAP attributes a single prediction to its features using Shapley values from cooperative game theory, so the contributions plus a base value (the average model output) add up exactly to that prediction in the model's output space. Averaging absolute SHAP values across many rows gives a global importance ranking, while one row's values explain one decision. Attributions describe the model, not causality, and correlated features split credit between them, so two near-duplicate columns can each look half as important as the signal they share.",
    voiceLineage: {
      primaryVoice: "Chip Huyen · ML Interpretability",
      voiceId: "huyen-husain-yan-liu",
      traditionNote: "Applies Shapley values from cooperative game theory to model explanation, adopted in production ML because the additive property lets one framework answer both why this prediction and what drives the model overall."
    },
    typicalValues: [
      "Local check: base value + Σ SHAP = model output for that row (log-odds for a logistic-output GBDT)",
      "Global ranking: mean |SHAP| per feature over a few thousand representative rows",
      "TreeSHAP is exact and fast for tree ensembles; KernelSHAP is model-agnostic but sampling-based and slow"
    ],
    implementationNotes: [
      "Use `shap.TreeExplainer(model)` for GBDTs and confirm `explainer.expected_value + shap_values.sum(axis=1)` reproduces the raw margin.",
      "Compute global importance on a sample that matches the scoring population, not the training set's rebalanced mix.",
      "Group or drop near-duplicate features before reading rankings, or report grouped SHAP for correlated sets.",
      "Translate log-odds attributions into probability language carefully: contributions are additive only in margin space."
    ],
    antiPatterns: [
      "Reading a SHAP value as the causal effect of changing that feature.",
      "Declaring a feature unimportant when its signal is split with a correlated twin.",
      "Adding SHAP values from a log-odds model to a probability.",
      "Explaining a customer's decision with global importances instead of their own row."
    ],
    triggerPhrases: [
      "why did the model predict this",
      "which features matter most",
      "explain the model to stakeholders",
      "feature importance",
      "why was this customer flagged",
      "model explainability"
    ],
    companionTerms: ["calibration-curve", "data-leakage"],
    relatedTerms: ["confounding-backdoor-criterion", "counterfactual-potential-outcomes", "precision-recall-threshold"],
    promptRule: "Explain individual decisions with that row's SHAP values in margin space and rank features globally by mean absolute SHAP on the scoring population.",
    promptAvoid: "causal readings of attributions and rankings distorted by correlated duplicates.",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "Local SHAP values in log-odds for four customers (base -1.20) plus global mean |SHAP|. Adding the correlated account_age_days splits tenure's 0.58 into 0.31 + 0.28 and tenure falls from first to third. Click a cell for its sum.",
      "rowLabels": ["cust 1042", "cust 2210", "cust 3307", "cust 4518", "Global mean |SHAP|"], "colLabels": ["tenure_months", "account_age_days", "contract_type", "tickets_90d"], "colorScale": "diverging", "modes": [{"id": "single", "label": "tenure only", "cells": [[{"value": 0.9, "display": "+0.90", "detail": "cust 1042: tenure 3 months moves churn log-odds +0.90. Row sum +1.90 plus base -1.20 = margin 0.70 (p = 0.67)."}, {"value": 0, "display": "—", "detail": "cust 1042: account_age_days is not a model input in this version, so it gets no attribution.", "state": "pruned"}, {"value": 0.6, "display": "+0.60", "detail": "cust 1042: month-to-month moves churn log-odds +0.60. Row sum +1.90 plus base -1.20 = margin 0.70 (p = 0.67)."}, {"value": 0.4, "display": "+0.40", "detail": "cust 1042: 4 tickets moves churn log-odds +0.40. Row sum +1.90 plus base -1.20 = margin 0.70 (p = 0.67)."}], [{"value": -0.7, "display": "-0.70", "detail": "cust 2210: tenure 41 months moves churn log-odds -0.70. Row sum -1.10 plus base -1.20 = margin -2.30 (p = 0.09)."}, {"value": 0, "display": "—", "detail": "cust 2210: account_age_days is not a model input in this version, so it gets no attribution.", "state": "pruned"}, {"value": -0.5, "display": "-0.50", "detail": "cust 2210: two-year contract moves churn log-odds -0.50. Row sum -1.10 plus base -1.20 = margin -2.30 (p = 0.09)."}, {"value": 0.1, "display": "+0.10", "detail": "cust 2210: 1 ticket moves churn log-odds +0.10. Row sum -1.10 plus base -1.20 = margin -2.30 (p = 0.09)."}], [{"value": 0.3, "display": "+0.30", "detail": "cust 3307: tenure 14 months moves churn log-odds +0.30. Row sum +0.70 plus base -1.20 = margin -0.50 (p = 0.38)."}, {"value": 0, "display": "—", "detail": "cust 3307: account_age_days is not a model input in this version, so it gets no attribution.", "state": "pruned"}, {"value": 0.6, "display": "+0.60", "detail": "cust 3307: month-to-month moves churn log-odds +0.60. Row sum +0.70 plus base -1.20 = margin -0.50 (p = 0.38)."}, {"value": -0.2, "display": "-0.20", "detail": "cust 3307: 0 tickets moves churn log-odds -0.20. Row sum +0.70 plus base -1.20 = margin -0.50 (p = 0.38)."}], [{"value": -0.4, "display": "-0.40", "detail": "cust 4518: tenure 30 months moves churn log-odds -0.40. Row sum +0.40 plus base -1.20 = margin -0.80 (p = 0.31)."}, {"value": 0, "display": "—", "detail": "cust 4518: account_age_days is not a model input in this version, so it gets no attribution.", "state": "pruned"}, {"value": -0.5, "display": "-0.50", "detail": "cust 4518: annual contract moves churn log-odds -0.50. Row sum +0.40 plus base -1.20 = margin -0.80 (p = 0.31)."}, {"value": 1.3, "display": "+1.30", "detail": "cust 4518: 7 tickets moves churn log-odds +1.30. Row sum +0.40 plus base -1.20 = margin -0.80 (p = 0.31)."}], [{"value": 0.58, "display": "0.58", "detail": "Mean |SHAP| of tenure_months over all 48,000 scored customers: 0.58."}, {"value": 0, "display": "—", "detail": "Not in this model version.", "state": "pruned"}, {"value": 0.52, "display": "0.52", "detail": "Mean |SHAP| of contract_type over all 48,000 scored customers: 0.52."}, {"value": 0.41, "display": "0.41", "detail": "Mean |SHAP| of tickets_90d over all 48,000 scored customers: 0.41."}]], "summaryReadout": {"label": "Top global driver", "value": "tenure_months (0.58)"}}, {"id": "duplicate", "label": "+ correlated account_age_days", "cells": [[{"value": 0.5, "display": "+0.50", "detail": "cust 1042: tenure 3 months moves churn log-odds +0.50. Row sum +1.92 plus base -1.20 = margin 0.72 (p = 0.67)."}, {"value": 0.42, "display": "+0.42", "detail": "cust 1042: account age 95 days moves churn log-odds +0.42. Row sum +1.92 plus base -1.20 = margin 0.72 (p = 0.67)."}, {"value": 0.6, "display": "+0.60", "detail": "cust 1042: month-to-month moves churn log-odds +0.60. Row sum +1.92 plus base -1.20 = margin 0.72 (p = 0.67)."}, {"value": 0.4, "display": "+0.40", "detail": "cust 1042: 4 tickets moves churn log-odds +0.40. Row sum +1.92 plus base -1.20 = margin 0.72 (p = 0.67)."}], [{"value": -0.38, "display": "-0.38", "detail": "cust 2210: tenure 41 months moves churn log-odds -0.38. Row sum -1.11 plus base -1.20 = margin -2.31 (p = 0.09)."}, {"value": -0.33, "display": "-0.33", "detail": "cust 2210: account age 1,250 days moves churn log-odds -0.33. Row sum -1.11 plus base -1.20 = margin -2.31 (p = 0.09)."}, {"value": -0.5, "display": "-0.50", "detail": "cust 2210: two-year contract moves churn log-odds -0.50. Row sum -1.11 plus base -1.20 = margin -2.31 (p = 0.09)."}, {"value": 0.1, "display": "+0.10", "detail": "cust 2210: 1 ticket moves churn log-odds +0.10. Row sum -1.11 plus base -1.20 = margin -2.31 (p = 0.09)."}], [{"value": 0.16, "display": "+0.16", "detail": "cust 3307: tenure 14 months moves churn log-odds +0.16. Row sum +0.71 plus base -1.20 = margin -0.49 (p = 0.38)."}, {"value": 0.15, "display": "+0.15", "detail": "cust 3307: account age 430 days moves churn log-odds +0.15. Row sum +0.71 plus base -1.20 = margin -0.49 (p = 0.38)."}, {"value": 0.6, "display": "+0.60", "detail": "cust 3307: month-to-month moves churn log-odds +0.60. Row sum +0.71 plus base -1.20 = margin -0.49 (p = 0.38)."}, {"value": -0.2, "display": "-0.20", "detail": "cust 3307: 0 tickets moves churn log-odds -0.20. Row sum +0.71 plus base -1.20 = margin -0.49 (p = 0.38)."}], [{"value": -0.22, "display": "-0.22", "detail": "cust 4518: tenure 30 months moves churn log-odds -0.22. Row sum +0.39 plus base -1.20 = margin -0.81 (p = 0.31)."}, {"value": -0.19, "display": "-0.19", "detail": "cust 4518: account age 910 days moves churn log-odds -0.19. Row sum +0.39 plus base -1.20 = margin -0.81 (p = 0.31)."}, {"value": -0.5, "display": "-0.50", "detail": "cust 4518: annual contract moves churn log-odds -0.50. Row sum +0.39 plus base -1.20 = margin -0.81 (p = 0.31)."}, {"value": 1.3, "display": "+1.30", "detail": "cust 4518: 7 tickets moves churn log-odds +1.30. Row sum +0.39 plus base -1.20 = margin -0.81 (p = 0.31)."}], [{"value": 0.31, "display": "0.31", "detail": "Mean |SHAP| of tenure_months over all 48,000 scored customers: 0.31. It shares credit with tenure_months because the two are almost the same signal."}, {"value": 0.28, "display": "0.28", "detail": "Mean |SHAP| of account_age_days over all 48,000 scored customers: 0.28. It shares credit with tenure_months because the two are almost the same signal."}, {"value": 0.52, "display": "0.52", "detail": "Mean |SHAP| of contract_type over all 48,000 scored customers: 0.52."}, {"value": 0.41, "display": "0.41", "detail": "Mean |SHAP| of tickets_90d over all 48,000 scored customers: 0.41."}]], "summaryReadout": {"label": "Top global driver", "value": "contract_type (0.52); tenure split 0.31 + 0.28"}}]
    }
  },
  {
    slug: "hyperparameter-tuning-overfit",
    term: "Hyperparameter Search & Validation Overfitting",
    aka: ["overfitting the validation set", "winner's curse in tuning", "nested cross-validation", "hyperparameter optimization"],
    domain: "machine-learning-deep-learning",
    short: "Pick the best of many configs on one validation set and its score is optimistic; the winner regresses on fresh data.",
    definition: "Hyperparameter search evaluates many configurations on the same validation data and keeps the best, so the winner's validation score includes favorable noise as well as genuine quality. The more configurations tried and the smaller or noisier the validation set, the larger that optimism, and the more the chosen model regresses toward the pack on a fresh test set. The defenses are a large enough validation set, nested cross-validation or an untouched test set for the final estimate, and preferring simpler search spaces when gains are within noise.",
    voiceLineage: {
      primaryVoice: "Andrew Ng · ML Fundamentals",
      voiceId: "andrew-ng",
      traditionNote: "Links model selection to the statistics of selecting extremes, where the top scorer among many noisy measurements is expected to look better than it is and to regress toward the mean on retest."
    },
    typicalValues: [
      "Random or Bayesian search usually beats grid search for the same budget when only a few hyperparameters matter",
      "Treat differences smaller than the validation metric's standard error (bootstrap the validation set) as ties",
      "Report the final number on a test set touched once, or use nested CV (outer folds for scoring, inner folds for tuning)"
    ],
    implementationNotes: [
      "Fix the search budget and space before starting and log every trial (Optuna, Ray Tune, W&B sweeps), not only the winner.",
      "Bootstrap the validation predictions of the top few configs to see whether their scores actually differ.",
      "Use `GridSearchCV` or `RandomizedSearchCV` inside an outer `cross_val_score` loop for nested CV on small datasets.",
      "Score the selected config once on the held-out test set and report that number, not the validation maximum."
    ],
    antiPatterns: [
      "Reporting the best validation score out of 500 trials as the expected production performance.",
      "Re-running the search after looking at test results and keeping the better test number.",
      "Tuning on a 300-row validation set and treating a 0.3-point AUC gain as real.",
      "Searching dozens of hyperparameters when two or three explain almost all the variance."
    ],
    triggerPhrases: [
      "tuned model did worse on the test set",
      "how many hyperparameter trials",
      "best validation score did not hold up",
      "grid search or random search",
      "do I need nested cross validation",
      "is this improvement real"
    ],
    companionTerms: ["regression-to-the-mean", "multiple-testing-fdr-bonferroni", "walk-forward-validation"],
    relatedTerms: ["peeking-problem-p-hacking", "data-leakage", "statistical-power-mde", "twymans-law"],
    promptRule: "Treat the best validation score from a search as optimistic and estimate final performance on an untouched test set or with nested cross-validation.",
    promptAvoid: "reporting the maximum validation score as expected performance.",
    demoConfig: {
      archetype: "curve-slider-sim",
      caption: "Config validation score (x) vs expected test score (y), in z units. Configs above z = 2 at 0.5 val-test correlation average 2.37 on validation but 1.19 on test. The large-val-set preset shrinks the loss to 0.24.",
      xLabel: "Validation score of a config (z)",
      yLabel: "Expected test score (z)",
      xRange: [-3, 3],
      yRange: [-3, 3],
      formulaId: "regression-to-mean",
      sliders: [
        { id: "reliability", label: "Val-test score correlation across configs", min: 0.1, max: 1, step: 0.05, defaultValue: 0.5 },
        { id: "selectZ", label: "Selection cutoff (top tail of trials)", min: 0, max: 3, step: 0.25, defaultValue: 2 }
      ],
      presets: [
        { label: "Small val set, many trials", values: { reliability: 0.3, selectZ: 2.5 } },
        { label: "Default", values: { reliability: 0.5, selectZ: 2 } },
        { label: "Large val set", values: { reliability: 0.9, selectZ: 2 } }
      ],
      readouts: [
        { id: "groupMeanAtSelection", label: "Selected configs: mean validation z" },
        { id: "groupMeanAtRetest", label: "Same configs: expected test z" },
        { id: "phantomChange", label: "Optimism lost on test (z)" }
      ]
    }
  },
  {
    slug: "embedding-representation-learning",
    term: "Learned Embeddings & Representation Spaces",
    aka: ["learned embeddings", "vector representations", "latent space", "representation learning", "dense vectors"],
    domain: "machine-learning-deep-learning",
    short: "Dense vectors learned so that similar items sit close together, letting models match meaning rather than exact tokens.",
    definition: "An embedding maps a discrete or high-dimensional input (a word, product, user or image) to a dense vector learned so that items used in similar ways end up near each other under cosine or dot-product similarity. That geometry lets downstream models and search match synonyms and related concepts that share no tokens, and it compresses sparse identifiers into features a model can generalize from. Embeddings inherit the objective and data they were trained on, so exact identifiers, rare terms and out-of-domain items can land in the wrong neighborhood.",
    voiceLineage: {
      primaryVoice: "Andrew Ng · Deep Learning",
      voiceId: "andrew-ng",
      traditionNote: "Comes from distributional semantics and neural representation learning, which replaced hand-built sparse features with vectors learned so that geometry reflects how items co-occur or behave."
    },
    typicalValues: [
      "Common embedding sizes: 64–256 for recommender IDs, 384–1,536 for text encoders",
      "Normalize vectors and use cosine similarity unless the model was trained for raw dot product",
      "Pair dense retrieval with lexical search for SKUs, codes and names that embeddings blur"
    ],
    implementationNotes: [
      "Choose an encoder trained on data close to yours and evaluate it on your own query-relevance pairs before adopting it.",
      "Store the model name and version with every vector and re-embed the whole corpus when the encoder changes.",
      "L2-normalize at write time and index with an approximate nearest-neighbor structure (HNSW, IVF) sized for recall.",
      "Blend with BM25 (hybrid search) and check exact-match queries such as SKUs separately."
    ],
    antiPatterns: [
      "Mixing vectors from two encoder versions in one index.",
      "Relying on dense similarity alone for part numbers and exact codes.",
      "Judging an embedding model by a public leaderboard without testing on your own queries.",
      "Feeding raw high-cardinality IDs to a model as integers instead of learning an embedding."
    ],
    triggerPhrases: [
      "search does not understand synonyms",
      "what are embeddings",
      "find similar products",
      "semantic search",
      "vector representation of customers",
      "match meaning not keywords"
    ],
    companionTerms: ["rag-chunking-hybrid-search", "concept-drift"],
    relatedTerms: ["entity-resolution-mdm", "data-leakage", "calibration-curve"],
    promptRule: "Evaluate embeddings on your own relevance pairs, version vectors by encoder, and combine dense retrieval with lexical matching for exact identifiers.",
    promptAvoid: "dense-only retrieval for codes and mixed-encoder indexes.",
    demoConfig: {
      archetype: "vector-retrieval-lab",
      caption: "Query 1 needs meaning: flat feet should match overpronation with no shared words, so slide α to dense-only. Query 2 needs an exact SKU: dense-only ranks look-alike filters first, and lexical weight fixes it.",
      queries: [
        {
          id: "flat-feet",
          queryText: "running shoes for flat feet",
          candidates: [
            { id: "stability", snippet: "Stability trainers with medial post for overpronation", bm25Score: 0.05, denseScore: 0.86, rerankScore: 0.91, relevant: true },
            { id: "chinos", snippet: "Flat-front chino pants, slim fit", bm25Score: 0.62, denseScore: 0.12, rerankScore: 0.05, relevant: false },
            { id: "trail", snippet: "Trail running shoes with neutral cushioning", bm25Score: 0.71, denseScore: 0.64, rerankScore: 0.38, relevant: false },
            { id: "insoles", snippet: "Arch-support insoles for low arches", bm25Score: 0.08, denseScore: 0.78, rerankScore: 0.72, relevant: true },
            { id: "socks", snippet: "Running socks, 3-pack", bm25Score: 0.55, denseScore: 0.35, rerankScore: 0.1, relevant: false }
          ]
        },
        {
          id: "sku",
          queryText: "RX-4410 replacement filter",
          candidates: [
            { id: "rx4410", snippet: "RX-4410 replacement water filter cartridge", bm25Score: 0.95, denseScore: 0.7, rerankScore: 0.96, relevant: true },
            { id: "rx4401", snippet: "RX-4401 replacement filter for the older model", bm25Score: 0.74, denseScore: 0.72, rerankScore: 0.3, relevant: false },
            { id: "universal", snippet: "Universal refrigerator water filter", bm25Score: 0.3, denseScore: 0.75, rerankScore: 0.35, relevant: false },
            { id: "rx4410-2pk", snippet: "RX-4410 filter, 2-pack", bm25Score: 0.88, denseScore: 0.66, rerankScore: 0.9, relevant: true }
          ]
        }
      ],
      defaultAlpha: 0.5,
      defaultTopK: 2
    }
  },
  {
    slug: "transfer-learning-fine-tuning",
    term: "Transfer Learning & Freezing Layers",
    aka: ["fine-tuning a pretrained model", "linear probe", "frozen backbone", "layer freezing"],
    domain: "machine-learning-deep-learning",
    short: "Reuse a pretrained network and retrain only what your data can support: a head, the top blocks, or everything.",
    definition: "Transfer learning starts from a network pretrained on a large dataset and adapts it to a new task, reusing general features learned in early layers. With few labels and a target domain close to pretraining, freezing the backbone and training only a new head (a linear probe) is cheap and resists overfitting; with more labels or a larger domain shift, unfreezing the top blocks or the whole network at a low learning rate recovers more accuracy. Training from scratch is justified only when no relevant pretrained model exists and labels are abundant.",
    voiceLineage: {
      primaryVoice: "Andrew Ng · Deep Learning",
      voiceId: "andrew-ng",
      traditionNote: "Grows out of deep learning practice in vision and language, where features learned on large generic datasets proved reusable and freezing depth became a dial matched to label count and domain distance."
    },
    typicalValues: [
      "Hundreds of labels in a familiar domain: freeze the backbone and train a linear or small MLP head",
      "Full fine-tuning learning rates are typically 10–100× lower than from-scratch training (for example 1e-5 to 1e-4 with AdamW)",
      "Use discriminative learning rates: smaller for early layers, larger for the head"
    ],
    implementationNotes: [
      "Start with a linear probe as the baseline (`for p in backbone.parameters(): p.requires_grad = False`).",
      "Unfreeze from the top down one block group at a time and stop when validation stops improving.",
      "Use the pretrained model's own preprocessing (resolution, normalization, tokenizer) exactly.",
      "Keep BatchNorm layers in eval mode or freeze their statistics when fine-tuning with small batches."
    ],
    antiPatterns: [
      "Fully fine-tuning a large model on 300 examples at the from-scratch learning rate and overfitting in two epochs.",
      "Training from scratch because the pretrained model's classes differ from yours.",
      "Feeding images normalized differently than the backbone expects.",
      "Unfreezing everything with small batches and letting BatchNorm statistics drift."
    ],
    triggerPhrases: [
      "we only have a few hundred labeled images",
      "should we fine-tune or train from scratch",
      "which layers to freeze",
      "reuse a pretrained model",
      "fine-tuning overfits quickly",
      "adapt imagenet model to our data"
    ],
    companionTerms: ["data-leakage", "concept-drift"],
    relatedTerms: ["calibration-curve", "walk-forward-validation", "precision-recall-threshold"],
    promptRule: "Start from a pretrained model with a frozen-backbone baseline, then unfreeze top blocks at a low learning rate only as labels and domain shift justify.",
    promptAvoid: "from-scratch training on small datasets and full fine-tuning at high learning rates.",
    demoConfig: {
      archetype: "architecture-tradeoff-dial",
      caption: "Choose a data situation: 800 photos close to ImageNet favor a linear probe, 5k defect images favor partial fine-tuning, and 40k chest X-rays favor full fine-tuning. Weight the axes to see where from-scratch would ever win.",
      axes: ["Works with a few hundred labels", "Accuracy under large domain shift", "Training compute cheapness", "Resistance to overfitting and forgetting", "Accuracy with a few thousand labels"],
      options: [
        { id: "linear-probe", label: "Frozen backbone + linear head", scores: [95, 35, 95, 92, 60], bestFor: "Small labeled sets in a domain close to pretraining; minutes of training.", avoidWhen: "The target domain looks very different from the pretraining data." },
        { id: "partial", label: "Unfreeze top blocks", scores: [75, 65, 70, 75, 85], bestFor: "Thousands of labels with moderate domain shift.", avoidWhen: "Only a few hundred labels, where the extra parameters overfit." },
        { id: "full", label: "Full fine-tune, low LR", scores: [45, 85, 40, 45, 75], bestFor: "Tens of thousands of labels or a large domain shift such as medical imaging.", avoidWhen: "Labels are scarce or compute is tight." },
        { id: "scratch", label: "Train from scratch", scores: [5, 60, 10, 30, 25], bestFor: "A modality with no relevant pretrained model and millions of labels.", avoidWhen: "Almost always when a related pretrained backbone exists." }
      ],
      presets: [
        { id: "few-labels", label: "800 product photos", recommendedOptionId: "linear-probe", rationale: "Pretrained features already separate product types; training only the head avoids overfitting 800 images." },
        { id: "mid-labels", label: "5k defect images", recommendedOptionId: "partial", rationale: "Enough labels to adapt high-level features to defect textures without retraining low-level filters." },
        { id: "domain-shift", label: "40k chest X-rays", recommendedOptionId: "full", rationale: "Grayscale medical images differ from natural photos, and 40k labels support adapting every layer." },
      ]
    }
  },
  {
    slug: "self-supervised-pretraining",
    term: "Self-Supervised Pretraining",
    aka: ["self-supervised learning", "pretext task", "masked modeling", "SSL pretraining"],
    domain: "machine-learning-deep-learning",
    short: "Learn representations from unlabeled data by predicting hidden parts of it, then fine-tune on a few labels.",
    definition: "Self-supervised pretraining creates its own training signal from unlabeled data, for example by masking tokens or image patches and predicting them, predicting the next token, or pulling two augmented views of the same item together. The resulting encoder captures structure that transfers to downstream tasks, so a small labeled set can fine-tune it to accuracy that would otherwise need far more labels. The pretext task and data curation decide what is learned: weak augmentations invite shortcuts, and benchmark data that leaks into the pretraining corpus inflates downstream scores.",
    voiceLineage: {
      primaryVoice: "Andrej Karpathy / Andrew Ng",
      secondaryVoice: "Andrew Ng · Deep Learning",
      voiceId: "andrej-karpathy",
      traditionNote: "Comes from the deep learning shift toward learning from raw unlabeled data at scale, where predicting masked or future content became the pretraining step behind modern language and vision models."
    },
    typicalValues: [
      "Masked language modeling commonly masks about 15% of tokens; masked image modeling often masks 60–75% of patches",
      "Evaluate representations with a linear probe and with fine-tuning on 1%, 10% and 100% of labels",
      "Deduplicate the pretraining corpus against every evaluation set (exact and near-duplicate hashing)"
    ],
    implementationNotes: [
      "Curate and deduplicate the unlabeled corpus (MinHash or embedding near-duplicate detection) before training.",
      "Remove any document or image that overlaps downstream eval sets and log the decontamination counts.",
      "Pick augmentations or masking ratios that make the pretext task hard enough to block low-level shortcuts.",
      "Track a cheap linear-probe score during pretraining to catch collapse or shortcut learning early."
    ],
    antiPatterns: [
      "Scraping a pretraining corpus that contains the benchmark's test set and reporting the benchmark.",
      "Using augmentations so weak that color histograms solve the contrastive task.",
      "Judging pretraining only by its pretext loss instead of downstream probes.",
      "Fine-tuning with all labels only, hiding whether pretraining helped in the low-label regime it is for."
    ],
    triggerPhrases: [
      "we have lots of unlabeled data",
      "pretrain on our own corpus",
      "labels are expensive",
      "how do foundation models learn",
      "masked autoencoder or contrastive",
      "benchmark looks too good after pretraining"
    ],
    companionTerms: ["data-leakage", "entity-resolution-mdm"],
    relatedTerms: ["golden-dataset-certification", "data-quality-dimensions", "concept-drift"],
    promptRule: "Deduplicate and decontaminate the unlabeled corpus against eval sets, choose a pretext task hard enough to avoid shortcuts, and measure value with low-label probes.",
    promptAvoid: "contaminated pretraining corpora and pretext loss as the only success metric.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "Unlabeled images pass through decontamination and a masked-patch pretext task before fine-tuning on 2,000 labels. Switch scenarios to see benchmark contamination inflate accuracy and a too-easy pretext task produce shortcut features.",
      nodes: [
        { id: "corpus", label: "12M unlabeled images", layer: "Source" },
        { id: "dedup", label: "dedup + eval decontamination", layer: "Curation" },
        { id: "pretext", label: "masked-patch pretext task", layer: "Pretraining" },
        { id: "encoder", label: "pretrained encoder", layer: "Pretraining" },
        { id: "labels", label: "2,000 labeled images", layer: "Source" },
        { id: "finetune", label: "fine-tune head + top blocks", layer: "Adaptation" },
        { id: "eval", label: "held-out benchmark", layer: "Evaluation" }
      ],
      edges: [
        { from: "corpus", to: "dedup" },
        { from: "dedup", to: "pretext" },
        { from: "pretext", to: "encoder" },
        { from: "encoder", to: "finetune" },
        { from: "labels", to: "finetune" },
        { from: "finetune", to: "eval" }
      ],
      scenarios: [
        {
          id: "healthy",
          label: "Curated corpus · 75% masking",
          nodeStates: { corpus: "healthy", dedup: "healthy", pretext: "healthy", encoder: "healthy", labels: "healthy", finetune: "healthy", eval: "healthy" },
          summaryMetric: { label: "Accuracy with 2,000 labels", value: "0.87 pretrained vs 0.71 from scratch" },
          explanation: "The encoder learned transferable structure from unlabeled images, so 2,000 labels go much further than they would from random initialization."
        },
        {
          id: "contaminated",
          label: "Decontamination skipped",
          nodeStates: { corpus: "healthy", dedup: "skipped", pretext: "healthy", encoder: "degraded", labels: "healthy", finetune: "healthy", eval: "failed" },
          summaryMetric: { label: "Benchmark accuracy", value: "0.94 reported vs 0.86 on a clean split" },
          explanation: "Benchmark test images were in the scraped corpus, so the encoder had already seen them and the reported score overstates real transfer."
        },
        {
          id: "shortcut",
          label: "Masking 10% (too easy)",
          nodeStates: { corpus: "healthy", dedup: "healthy", pretext: "degraded", encoder: "degraded", labels: "healthy", finetune: "degraded", eval: "degraded" },
          summaryMetric: { label: "Linear-probe accuracy", value: "0.52 (shortcut features)" },
          explanation: "With most patches visible, neighboring pixels give the answer away, so the encoder learns local interpolation instead of object-level features."
        }
      ]
    }
  },
  {
    slug: "contrastive-learning-triplets",
    term: "Contrastive Learning & Metric Spaces",
    aka: ["contrastive loss", "triplet loss", "InfoNCE", "hard negative mining", "metric learning"],
    domain: "machine-learning-deep-learning",
    short: "Train an encoder to pull matching pairs together and push non-matches apart, so distance means similarity.",
    definition: "Contrastive learning trains an encoder on pairs or triplets: an anchor, a positive that should match it and negatives that should not, with a loss such as InfoNCE or triplet margin loss that rewards a smaller distance to the positive than to every negative. In-batch negatives make training efficient, but most random negatives are easy, so hard negatives (items that look similar on the surface but are wrong) teach the boundary that matters. The result is a metric space where nearest-neighbor search, deduplication and retrieval work directly on distances.",
    voiceLineage: {
      primaryVoice: "Andrew Ng · Deep Learning",
      voiceId: "andrew-ng",
      traditionNote: "Descends from metric learning for face verification and siamese networks, generalized into contrastive objectives that learn embedding geometry from which items should and should not match."
    },
    typicalValues: [
      "InfoNCE temperature around 0.05–0.1 for text bi-encoders is a common starting range",
      "Larger batches give more in-batch negatives; mix in 1–7 mined hard negatives per anchor",
      "Triplet margin around 0.2–0.5 on L2-normalized embeddings"
    ],
    implementationNotes: [
      "Build positive pairs from real signals (duplicate tickets, clicked results, same-product photos) and keep a labeled eval set of pairs.",
      "Mine hard negatives with BM25 or the current model, then filter false negatives (true matches that were never labeled).",
      "Train with `sentence_transformers.losses.MultipleNegativesRankingLoss` or an InfoNCE implementation on normalized vectors.",
      "Evaluate recall@k and MRR on held-out queries, and compare against BM25 and the base encoder."
    ],
    antiPatterns: [
      "Training only on random negatives, so the model never learns to separate look-alike items.",
      "Mining hard negatives that are actually unlabeled positives and teaching the model to push true matches apart.",
      "Evaluating on pairs drawn from the same tickets used for training.",
      "Skipping normalization and then comparing vectors with cosine similarity anyway."
    ],
    triggerPhrases: [
      "find duplicate tickets",
      "train our own embedding model",
      "similar questions should match",
      "search confuses look-alike items",
      "what are hard negatives",
      "siamese network"
    ],
    companionTerms: ["rag-chunking-hybrid-search", "entity-resolution-mdm"],
    relatedTerms: ["data-leakage", "golden-dataset-certification", "calibration-curve"],
    promptRule: "Train contrastive encoders on real positive pairs with mined, false-negative-filtered hard negatives, and evaluate recall@k against BM25.",
    promptAvoid: "random-only negatives and evaluation pairs that overlap training.",
    demoConfig: {
      archetype: "vector-retrieval-lab",
      caption: "Dense scores come from a contrastively trained encoder. BM25-only ranks look-alike password tickets first; dense-only lifts true paraphrases, but an email-password hard negative stays in the top 2 until top-k 3 plus the reranker drops it.",
      queries: [
        {
          id: "router-password",
          queryText: "How do I reset my router password?",
          candidates: [
            { id: "gateway-admin", snippet: "Changing the admin password on your Wi-Fi gateway", bm25Score: 0.2, denseScore: 0.84, rerankScore: 0.9, relevant: true },
            { id: "account-pw", snippet: "How do I reset my account password?", bm25Score: 0.82, denseScore: 0.61, rerankScore: 0.15, relevant: false },
            { id: "factory-reset", snippet: "Factory reset the router to restore the default login", bm25Score: 0.55, denseScore: 0.79, rerankScore: 0.8, relevant: true },
            { id: "laptop-wifi", snippet: "Laptop will not reconnect after I changed the Wi-Fi password", bm25Score: 0.66, denseScore: 0.58, rerankScore: 0.35, relevant: false },
            { id: "email-pw", snippet: "How do I reset my email password?", bm25Score: 0.78, denseScore: 0.81, rerankScore: 0.1, relevant: false }
          ]
        },
        {
          id: "card-declined",
          queryText: "card declined at checkout",
          candidates: [
            { id: "payment-fails", snippet: "Payment fails on the final purchase step", bm25Score: 0.1, denseScore: 0.82, rerankScore: 0.88, relevant: true },
            { id: "add-card", snippet: "How to add a card at checkout for faster purchases", bm25Score: 0.6, denseScore: 0.55, rerankScore: 0.12, relevant: false },
            { id: "bank-rejected", snippet: "Bank rejected my card during order payment", bm25Score: 0.35, denseScore: 0.8, rerankScore: 0.86, relevant: true },
            { id: "layout", snippet: "Checkout page layout looks broken on mobile", bm25Score: 0.52, denseScore: 0.4, rerankScore: 0.08, relevant: false }
          ]
        }
      ],
      defaultAlpha: 0.5,
      defaultTopK: 2
    }
  },
  {
    slug: "shadow-deployment-canary-ml",
    term: "Shadow Mode & Canary ML Deployments",
    aka: ["shadow deployment", "dark launch for models", "canary model release", "champion-challenger rollout"],
    domain: "machine-learning-deep-learning",
    short: "Run a new model on mirrored traffic without affecting users, then expose a small canary slice with automatic rollback.",
    definition: "In shadow mode a challenger model receives a copy of live requests and its predictions are logged but never returned, which tests latency, errors and prediction agreement on real traffic at no user risk. A canary then routes a small share of real traffic to the challenger and watches guardrail metrics against the champion, promoting in steps only while they hold and rolling back automatically when one breaches. Shadow mode cannot measure outcomes that depend on users acting on the new predictions, which is why the canary or an experiment still has to follow.",
    voiceLineage: {
      primaryVoice: "Chip Huyen · ML Systems",
      voiceId: "huyen-husain-yan-liu",
      traditionNote: "Adapts progressive delivery from software release engineering to machine learning, where a model can pass offline tests and still fail on live traffic through latency, skew or behavior change."
    },
    typicalValues: [
      "Shadow for at least one full weekly traffic cycle before any canary",
      "Canary steps such as 1% → 5% → 25% → 100%, holding each step long enough to reach the guardrails' minimum sample",
      "Rollback triggers on p99 latency, error rate and a business guardrail, defined before the rollout starts"
    ],
    implementationNotes: [
      "Mirror requests asynchronously so the shadow model can never add latency or errors to the live response path.",
      "Log champion and challenger predictions with the same request id and compare agreement, score distributions and latency.",
      "Route canary traffic by a stable hash of user id so each user sees one model consistently.",
      "Automate rollback in the serving layer (feature flag or traffic split) instead of relying on a manual redeploy."
    ],
    antiPatterns: [
      "Calling the shadow test a success on agreement rate alone, when the model is meant to change outcomes.",
      "Running the shadow model synchronously in the request path and slowing every response.",
      "Assigning canary traffic per request, so one user flips between models.",
      "Promoting to 100% before the canary slice has enough traffic to detect a guardrail breach."
    ],
    triggerPhrases: [
      "how do we safely release the new model",
      "test the model on real traffic first",
      "roll back the model if it misbehaves",
      "champion challenger",
      "gradual model rollout",
      "new model passed offline tests, now what"
    ],
    companionTerms: ["guardrail-metrics-experiment", "blue-green-wap-deploy"],
    relatedTerms: ["circuit-breaker-data-pipeline", "sample-ratio-mismatch-srm", "concept-drift", "overall-evaluation-criterion"],
    promptRule: "Shadow a new model on asynchronously mirrored traffic, then canary it by stable user hash with predefined guardrails and automatic rollback.",
    promptAvoid: "synchronous shadows, per-request canary assignment and manual rollbacks.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "A router sends live traffic to the champion and mirrors it to a challenger. Switch scenarios: a clean shadow run, a shadow run that exposes a latency regression, and a 5% canary that breaches its guardrail and rolls back.",
      nodes: [
        { id: "router", label: "request router", layer: "Serving", defaultLatencyMs: 2 },
        { id: "champion", label: "champion model v12", layer: "Serving", defaultLatencyMs: 45 },
        { id: "mirror", label: "async traffic mirror", layer: "Shadow" },
        { id: "challenger", label: "challenger model v13", layer: "Shadow", defaultLatencyMs: 48 },
        { id: "compare", label: "prediction + latency diff log", layer: "Analysis" },
        { id: "guardrails", label: "canary guardrails", layer: "Analysis" },
        { id: "decision", label: "promote or roll back", layer: "Release" }
      ],
      edges: [
        { from: "router", to: "champion" },
        { from: "router", to: "mirror" },
        { from: "mirror", to: "challenger" },
        { from: "champion", to: "compare" },
        { from: "challenger", to: "compare" },
        { from: "compare", to: "guardrails" },
        { from: "guardrails", to: "decision" }
      ],
      scenarios: [
        {
          id: "shadow-clean",
          label: "Shadow run, clean",
          nodeStates: { router: "healthy", champion: "healthy", mirror: "healthy", challenger: "healthy", compare: "healthy", guardrails: "skipped", decision: "healthy" },
          summaryMetric: { label: "User traffic served by v13", value: "0% (logged only)" },
          explanation: "v13 sees every request but its answers are discarded; p99 latency and prediction agreement look healthy, so it can move to a canary."
        },
        {
          id: "shadow-latency",
          label: "Shadow exposes slow model",
          nodeStates: { router: "healthy", champion: "healthy", mirror: "healthy", challenger: "degraded", compare: "degraded", guardrails: "skipped", decision: "failed" },
          summaryMetric: { label: "Challenger p99 latency", value: "131 ms vs 48 ms budget" },
          explanation: "A new feature lookup makes v13 too slow; because it ran in shadow, no user waited and the release stops before any canary."
        },
        {
          id: "canary-rollback",
          label: "5% canary breaches guardrail",
          nodeStates: { router: "healthy", champion: "healthy", mirror: "skipped", challenger: "degraded", compare: "healthy", guardrails: "failed", decision: "replaying" },
          summaryMetric: { label: "Checkout conversion in canary", value: "-1.8% vs champion, auto-rollback" },
          explanation: "Shadow could not show how users react; the canary did, the guardrail tripped, and traffic shifted back to v12 automatically."
        }
      ]
    }
  },
  {
    slug: "online-vs-batch-inference",
    term: "Online Real-Time vs. Batch ML Inference",
    aka: ["batch scoring", "real-time inference", "online prediction", "precomputed predictions", "streaming inference"],
    domain: "machine-learning-deep-learning",
    short: "Precompute predictions on a schedule, or compute them at request time; freshness and request context cost latency and money.",
    definition: "Batch inference scores every entity on a schedule and writes predictions to a table or key-value store, which is cheap, simple and fast to read but stale and blind to anything that happens at request time. Online inference computes a prediction per request from current features and request context, which is fresh and handles new entities but needs low-latency feature serving, autoscaling and tighter monitoring. Many production systems blend the two, precomputing candidates or embeddings in batch and re-ranking online with request-time signals.",
    voiceLineage: {
      primaryVoice: "Chip Huyen · ML Systems",
      voiceId: "huyen-husain-yan-liu",
      traditionNote: "Comes from ML systems design, where the choice between precomputed and request-time predictions follows from how fast inputs change and what latency and serving cost the product can absorb."
    },
    typicalValues: [
      "Batch fits when inputs change slowly relative to the scoring interval (for example nightly churn scores for a weekly campaign)",
      "Online fits when the decision depends on request context, such as cart contents or a transaction amount",
      "Set an explicit p99 latency budget for online models, including feature lookups"
    ],
    implementationNotes: [
      "List each feature's freshness need and availability at request time before choosing a pattern.",
      "For batch, write predictions with a `scored_at` timestamp and model version, and alert when they go stale.",
      "For online, serve features from a low-latency store and load-test p99 latency at peak traffic.",
      "For hybrid, precompute heavy parts (candidates, embeddings) in batch and keep the online step small."
    ],
    antiPatterns: [
      "Building a real-time endpoint for predictions consumed once a week in a CRM export.",
      "Serving nightly scores for fraud decisions that depend on the current transaction.",
      "Writing batch predictions without timestamps, so stale scores look current.",
      "Calling three remote feature services synchronously inside a strict latency budget."
    ],
    triggerPhrases: [
      "do we need real-time predictions",
      "score customers nightly or on demand",
      "deploy the model as an api",
      "predictions are stale",
      "how fresh do predictions need to be",
      "batch or online inference"
    ],
    companionTerms: ["batch-vs-streaming", "freshness-sla"],
    relatedTerms: ["reverse-etl", "read-after-write-consistency", "concept-drift", "producer-consumer-sla"],
    promptRule: "Choose batch, online or hybrid inference from each feature's freshness need, request-time context and the latency and cost budget.",
    promptAvoid: "real-time endpoints for slow-moving decisions and stale batch scores for request-dependent ones.",
    demoConfig: {
      archetype: "architecture-tradeoff-dial",
      caption: "Pick a use case: nightly churn scores for CRM favor batch, a fraud check at checkout needs online, and a home feed for millions of users fits a hybrid. Drag the weights to see the recommendation shift.",
      axes: ["Prediction freshness", "Cost efficiency", "Operational simplicity", "Uses request-time context", "Read latency headroom"],
      options: [
        { id: "batch", label: "Batch (scheduled scoring)", scores: [20, 92, 90, 10, 95], bestFor: "Slow-moving decisions consumed in bulk, such as campaign targeting.", avoidWhen: "The decision depends on what is happening in the request." },
        { id: "online", label: "Online (request-time)", scores: [95, 40, 50, 95, 45], bestFor: "Decisions on fresh context, such as fraud checks or search ranking.", avoidWhen: "Inputs barely change between runs and the endpoint would sit idle." },
        { id: "hybrid", label: "Hybrid (batch candidates + online re-rank)", scores: [70, 75, 50, 80, 80], bestFor: "Large catalogs where heavy retrieval can be precomputed and light re-ranking uses session context.", avoidWhen: "A team cannot yet operate two serving paths." }
      ],
      presets: [
        { id: "home-feed", label: "Home feed, balanced priorities", recommendedOptionId: "hybrid", rationale: "Precomputed candidates keep cost and latency down while an online re-rank uses the current session." },
        { id: "crm-churn", label: "Nightly churn scores for CRM", recommendedOptionId: "batch", rationale: "Scores feed a weekly campaign; nightly batch is cheapest and simplest with no loss in usefulness." },
        { id: "checkout-fraud", label: "Fraud check at checkout", recommendedOptionId: "online", rationale: "The cart, amount and device are only known at request time, so the score must be computed then." },
      ]
    }
  },
  {
    slug: "feedback-loop-selection-bias",
    term: "Model Feedback Loops & Degenerate Retraining",
    aka: ["degenerate feedback loop", "selective labels problem", "model-induced selection bias", "self-fulfilling predictions"],
    domain: "machine-learning-deep-learning",
    short: "A model's own decisions decide which outcomes get observed, so naive retraining learns from a sample it biased itself.",
    definition: "When a model's decisions determine which examples get labeled (approved loans are the only ones that can default, shown items are the only ones that can be clicked), the next training set contains only outcomes the previous model allowed to happen. Retraining on that data reinforces the model's existing beliefs, starves the regions it declined of evidence, and can narrow recommendations or approvals over successive versions. Breaking the loop takes a small randomized exploration slice, logging the propensity of each decision, and weighting or evaluating with those propensities.",
    voiceLineage: {
      primaryVoice: "Chip Huyen · ML Systems",
      voiceId: "huyen-husain-yan-liu",
      traditionNote: "Comes from production ML systems in lending, ranking and recommendations, where models shape the data they are later retrained on and offline metrics silently stop measuring what the model would do elsewhere."
    },
    typicalValues: [
      "Reserve a small randomized exploration slice (for example 1–5% of decisions) when the cost of a bad decision is bounded",
      "Log the probability of the chosen action for every decision so inverse-propensity weighting is possible later",
      "Keep a long-running holdout that the model never influences to measure drift in the loop"
    ],
    implementationNotes: [
      "Record decision, propensity (probability of that decision) and model version on every scored event.",
      "Route a randomized exploration share, or an epsilon-greedy policy, and label those outcomes as the unbiased evaluation set.",
      "Weight training or evaluation examples by 1 / propensity (with clipping) to correct for the logging policy.",
      "Monitor coverage metrics such as approval rate by segment or catalog share exposed across model versions."
    ],
    antiPatterns: [
      "Retraining a credit model only on approved applicants and reading its rising accuracy as progress.",
      "Evaluating a recommender offline on clicks the previous recommender generated.",
      "Dropping the exploration slice because it costs a little in the short term.",
      "Logging decisions without propensities, which makes later correction impossible."
    ],
    triggerPhrases: [
      "we only see outcomes for approved customers",
      "recommendations keep showing the same items",
      "retraining makes the model more confident but not better",
      "model influences its own training data",
      "popular items get more popular",
      "how to evaluate a policy offline"
    ],
    companionTerms: ["selection-bias-truncation", "multi-armed-bandit", "survivorship-bias"],
    relatedTerms: ["propensity-score-matching", "counterfactual-potential-outcomes", "concept-drift", "collider-bias"],
    promptRule: "Log decision propensities, keep a randomized exploration slice, and correct retraining and evaluation for the logging policy.",
    promptAvoid: "retraining only on outcomes the previous model chose to observe.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "Credit model v1 decides who gets a loan, and only approved loans produce repayment labels. Compare naive retraining on approved-only data with a 2% randomized exploration slice plus inverse-propensity weights.",
      nodes: [
        { id: "model-v1", label: "credit model v1", layer: "Model" },
        { id: "decisions", label: "approve or decline", layer: "Decision" },
        { id: "approved", label: "repayment labels (approved only)", layer: "Outcomes" },
        { id: "explore", label: "2% randomized approvals", layer: "Outcomes" },
        { id: "ipw", label: "inverse-propensity weights", layer: "Correction" },
        { id: "trainset", label: "retraining set", layer: "Data" },
        { id: "model-v2", label: "credit model v2", layer: "Model" },
        { id: "eval", label: "eval on exploration slice", layer: "Evaluation" }
      ],
      edges: [
        { from: "model-v1", to: "decisions" },
        { from: "decisions", to: "approved" },
        { from: "decisions", to: "explore" },
        { from: "approved", to: "trainset" },
        { from: "explore", to: "ipw" },
        { from: "ipw", to: "trainset" },
        { from: "trainset", to: "model-v2" },
        { from: "model-v2", to: "eval" }
      ],
      scenarios: [
        {
          id: "naive",
          label: "Retrain on approved-only labels",
          nodeStates: { "model-v1": "healthy", decisions: "healthy", approved: "degraded", explore: "skipped", ipw: "skipped", trainset: "degraded", "model-v2": "degraded", eval: "skipped" },
          summaryMetric: { label: "Declined-region applicants with labels", value: "0" },
          explanation: "v2 never sees how declined applicants would have repaid, so it inherits v1's blind spots and offline accuracy looks better than it is."
        },
        {
          id: "explore-ipw",
          label: "Exploration slice + IPW",
          nodeStates: { "model-v1": "healthy", decisions: "healthy", approved: "healthy", explore: "healthy", ipw: "healthy", trainset: "healthy", "model-v2": "healthy", eval: "healthy" },
          summaryMetric: { label: "Unbiased evaluation sample", value: "2% of decisions, propensity logged" },
          explanation: "Random approvals reveal outcomes where v1 would have declined, and weighting by 1 / propensity lets training and evaluation estimate performance on the full applicant population."
        },
        {
          id: "explore-unweighted",
          label: "Exploration without weights",
          nodeStates: { "model-v1": "healthy", decisions: "healthy", approved: "healthy", explore: "healthy", ipw: "skipped", trainset: "degraded", "model-v2": "degraded", eval: "healthy" },
          summaryMetric: { label: "Exploration rows in training", value: "2% of rows, weighted like the rest" },
          explanation: "The randomized rows are present but swamped by approved-only rows, so v2 still mostly learns the old policy; the exploration-slice eval shows the gap."
        }
      ]
    }
  },
  {
    slug: "active-learning-uncertainty",
    term: "Active Learning & Uncertainty Sampling",
    aka: ["uncertainty sampling", "query by committee", "label budget optimization", "human-in-the-loop labeling"],
    domain: "machine-learning-deep-learning",
    short: "Let the model choose which unlabeled examples to label next, spending the budget where it is least certain.",
    definition: "Active learning trains a model on a small seed set, scores the unlabeled pool, and sends the examples it is least sure about (lowest top-class probability, smallest margin, highest entropy or most committee disagreement) to annotators before retraining. When it works, it reaches a target accuracy with fewer labels than random sampling, because labels go to the decision boundary instead of easy cases. It needs a reasonable seed model, batch selection that avoids near-duplicates, and a randomly sampled test set, since the actively chosen labels are not representative of the population.",
    voiceLineage: {
      primaryVoice: "Andrew Ng · Data-Centric AI",
      voiceId: "andrew-ng",
      traditionNote: "Comes from machine learning work on reducing labeling cost, folded into data-centric practice as a way to point scarce annotation effort at the examples that change the model most."
    },
    typicalValues: [
      "Seed with a few hundred randomly sampled labels before switching to uncertainty sampling",
      "Query in batches (for example 100–1,000 items per round) and diversify within each batch to avoid near-duplicates",
      "Keep the test set randomly sampled and never drawn from actively selected items"
    ],
    implementationNotes: [
      "Score the pool with margin uncertainty (top-1 minus top-2 probability) or entropy using calibrated probabilities.",
      "Within each round, cluster the top uncertain candidates by embedding and take a few per cluster.",
      "Mix a small random share into every round so the labeled set keeps some coverage of easy regions.",
      "Plot accuracy against labels spent for active and random sampling on the same budget before scaling up."
    ],
    antiPatterns: [
      "Starting uncertainty sampling from a model trained on 20 labels, so its uncertainty is noise.",
      "Measuring test accuracy on actively selected examples.",
      "Querying the 1,000 most uncertain items in one batch, all near-duplicates of the same edge case.",
      "Sending genuinely ambiguous items to labelers round after round without fixing the label definition."
    ],
    triggerPhrases: [
      "labeling is expensive",
      "which examples should we label next",
      "we have a big unlabeled pool",
      "get more accuracy per label",
      "smart sampling for annotation",
      "annotation budget is limited"
    ],
    companionTerms: ["golden-dataset-certification", "calibration-curve"],
    relatedTerms: ["selection-bias-truncation", "multi-armed-bandit", "data-quality-dimensions", "survivorship-bias"],
    promptRule: "Seed with random labels, then query uncertain and diverse batches from the pool, and measure on a randomly sampled test set.",
    promptAvoid: "uncertainty sampling from tiny seeds and tests built from actively chosen items.",
    demoConfig: {
      archetype: "curve-slider-sim",
      caption: "Share of attainable accuracy reached vs labels spent (illustrative). Random sampling reaches 90% at 6,197 labels; the uncertainty preset gets there at 4,697. The cold-start preset shows a weak seed model wasting early queries.",
      xLabel: "Labels acquired (hundreds)",
      yLabel: "Share of attainable accuracy gain (%)",
      xRange: [0, 100],
      yRange: [0, 100],
      formulaId: "sigmoid-response",
      sliders: [
        { id: "midpoint", label: "Labels to reach half the gain (hundreds)", min: 10, max: 70, step: 1, defaultValue: 40 },
        { id: "steepness", label: "How fast the curve rises", min: 0.04, max: 0.3, step: 0.01, defaultValue: 0.1 }
      ],
      presets: [
        { label: "Random sampling", values: { midpoint: 40, steepness: 0.1 } },
        { label: "Uncertainty sampling", values: { midpoint: 25, steepness: 0.1 } },
        { label: "Uncertainty from a weak seed (cold start)", values: { midpoint: 45, steepness: 0.06 } }
      ],
      readouts: [
        { id: "x90", label: "Labels to reach 90% of the gain (hundreds)" },
        { id: "slopeAtMid", label: "Peak gain per hundred labels", unit: "%" }
      ]
    }
  },
  {
    slug: "weak-supervision-programmatic",
    term: "Weak Supervision & Programmatic Labeling",
    aka: ["labeling functions", "programmatic labeling", "data programming", "noisy label aggregation"],
    domain: "machine-learning-deep-learning",
    short: "Write heuristic labeling functions, combine their noisy, conflicting votes with a label model, and train on the result.",
    definition: "Weak supervision replaces hand labels with labeling functions: short programs such as keyword rules, regexes, lookups or existing model outputs that each label part of the data noisily or abstain. A label model estimates each function's accuracy and correlations from their agreements and conflicts and outputs probabilistic labels, which then train a discriminative end model that generalizes beyond the rules. A small hand-labeled dev set guides writing the functions, and a separate hand-labeled test set measures the result.",
    voiceLineage: {
      primaryVoice: "Andrew Ng · Data-Centric AI",
      voiceId: "andrew-ng",
      traditionNote: "Grows out of data programming research that treated domain heuristics as noisy annotators whose accuracies can be learned from their agreements, a data-centric answer to scarce hand labels."
    },
    typicalValues: [
      "Each labeling function should cover a meaningful share of rows (often 5% or more) with accuracy clearly above chance",
      "Hand-label a dev set of a few hundred items to write and debug functions, and a separate test set for final scoring",
      "Prefer a learned label model over majority vote when functions are correlated or differ in accuracy"
    ],
    implementationNotes: [
      "Write functions that return a class or ABSTAIN, and report coverage, overlap and conflict per function (Snorkel `LFAnalysis`).",
      "Fit a label model (`snorkel.labeling.model.LabelModel`) on the label matrix and keep its probabilistic labels.",
      "Train the end model on probabilistic labels (or confidence-filtered hard labels) using features beyond the rules.",
      "Score the end model only on the hand-labeled test set that no labeling function was tuned against."
    ],
    antiPatterns: [
      "Tuning labeling functions while looking at the test set.",
      "Using majority vote over three functions that are copies of the same keyword rule.",
      "Training the end model only on rows where some function fired, then deploying it on all rows.",
      "Reporting label-model accuracy on rows the functions covered as if it were coverage-wide accuracy."
    ],
    triggerPhrases: [
      "no time to hand label",
      "label data with rules",
      "we have heuristics but no labels",
      "snorkel labeling functions",
      "combine noisy labels",
      "bootstrap a classifier without annotators"
    ],
    companionTerms: ["golden-dataset-certification", "data-quality-dimensions"],
    relatedTerms: ["entity-resolution-mdm", "data-leakage", "calibration-curve"],
    promptRule: "Combine abstaining labeling functions with a learned label model, train an end model on probabilistic labels, and evaluate on an untouched hand-labeled test set.",
    promptAvoid: "majority votes over correlated rules and functions tuned on the test set.",
    demoConfig: {
      archetype: "dag-pipeline-flow",
      caption: "Three labeling functions vote on 200k support tickets, a label model weighs them, and an end classifier trains on the result. Compare a learned label model with majority vote over correlated rules, and with rules tuned on the test set.",
      nodes: [
        { id: "tickets", label: "200k unlabeled tickets", layer: "Source" },
        { id: "lf-keyword", label: "LF: refund keywords", layer: "Labeling functions" },
        { id: "lf-regex", label: "LF: order-id regex", layer: "Labeling functions" },
        { id: "lf-lookup", label: "LF: open-return lookup", layer: "Labeling functions" },
        { id: "label-model", label: "label model", layer: "Aggregation" },
        { id: "end-model", label: "end classifier", layer: "Model" },
        { id: "test", label: "500 hand-labeled test tickets", layer: "Evaluation" }
      ],
      edges: [
        { from: "tickets", to: "lf-keyword" },
        { from: "tickets", to: "lf-regex" },
        { from: "tickets", to: "lf-lookup" },
        { from: "lf-keyword", to: "label-model" },
        { from: "lf-regex", to: "label-model" },
        { from: "lf-lookup", to: "label-model" },
        { from: "label-model", to: "end-model" },
        { from: "end-model", to: "test" }
      ],
      scenarios: [
        {
          id: "label-model",
          label: "Learned label model",
          nodeStates: { tickets: "healthy", "lf-keyword": "healthy", "lf-regex": "healthy", "lf-lookup": "healthy", "label-model": "healthy", "end-model": "healthy", test: "healthy" },
          summaryMetric: { label: "End-model F1 on hand-labeled test", value: "0.84" },
          explanation: "The label model learns that the lookup function is most accurate and down-weights the noisy keyword rule, and the end model generalizes to tickets no rule covered."
        },
        {
          id: "majority-vote",
          label: "Majority vote, correlated rules",
          nodeStates: { tickets: "healthy", "lf-keyword": "degraded", "lf-regex": "degraded", "lf-lookup": "healthy", "label-model": "degraded", "end-model": "degraded", test: "healthy" },
          summaryMetric: { label: "End-model F1 on hand-labeled test", value: "0.71" },
          explanation: "The keyword and regex rules fire on the same tickets and outvote the accurate lookup, so their shared mistakes become training labels."
        },
        {
          id: "test-tuned",
          label: "Rules tuned on the test set",
          nodeStates: { tickets: "healthy", "lf-keyword": "healthy", "lf-regex": "healthy", "lf-lookup": "healthy", "label-model": "healthy", "end-model": "healthy", test: "failed" },
          summaryMetric: { label: "Reported F1 vs fresh sample", value: "0.91 vs 0.79" },
          explanation: "Functions were edited until the test tickets came out right, so the test set no longer measures generalization."
        }
      ]
    }
  },
  {
    slug: "cross-validation-stratified-group",
    term: "Stratified & Group K-Fold Cross-Validation",
    aka: ["k-fold cross-validation", "GroupKFold", "StratifiedKFold", "grouped cross-validation"],
    domain: "machine-learning-deep-learning",
    short: "Split folds so class balance holds and no entity appears in both train and validation, or CV scores lie.",
    definition: "K-fold cross-validation rotates each of k folds through the validation role and averages the scores, but random row splits fail in two common ways. Stratification keeps each fold's class balance close to the overall rate, which stabilizes scores when positives are rare, and grouping keeps all rows of one entity (patient, user, store) in the same fold so the model is never validated on someone it trained on. When both matter, stratified group k-fold does both, and time-ordered data needs forward-chaining splits instead.",
    voiceLineage: {
      primaryVoice: "Andrew Ng · ML Diagnostics",
      voiceId: "andrew-ng",
      traditionNote: "Comes from resampling methods in statistics, refined by machine learning diagnostics to respect the units that will be predicted later so that validation imitates deployment."
    },
    typicalValues: [
      "k = 5 or 10 folds is the usual default; report mean and standard deviation across folds",
      "Group by the entity that the model will meet fresh in production (patient, user, device, store)",
      "Use stratification whenever the minority class is under roughly 20% of rows"
    ],
    implementationNotes: [
      "Use `StratifiedGroupKFold(n_splits=5, shuffle=True, random_state=42).split(X, y, groups=patient_id)` in scikit-learn.",
      "Assert that the intersection of train and validation group ids is empty for every fold.",
      "Fit all preprocessing inside the fold through a Pipeline so statistics never cross folds.",
      "Switch to `TimeSeriesSplit` or walk-forward splits when the model will score future periods."
    ],
    antiPatterns: [
      "Running plain KFold on 2,000 scans from 400 patients, so every patient appears on both sides.",
      "Reporting one lucky fold instead of the mean and spread.",
      "Using GroupKFold without stratification on rare positives and getting folds with very different prevalence.",
      "Shuffling time-series rows into folds and validating on the past with a model trained on the future."
    ],
    triggerPhrases: [
      "cross validation score is too good",
      "same customer in train and test",
      "how many folds",
      "multiple rows per patient",
      "cv results vary a lot between folds",
      "stratified or group k-fold"
    ],
    companionTerms: ["data-leakage", "walk-forward-validation"],
    relatedTerms: ["expanding-vs-sliding-window", "simpsons-paradox", "statistical-power-mde"],
    promptRule: "Cross-validate with folds grouped by the production entity and stratified by class, and report mean and spread across folds.",
    promptAvoid: "row-level random folds when entities repeat.",
    demoConfig: {
      archetype: "matrix-grid-explorer",
      caption: "2,000 scans from 400 patients, 12% positive. Row-level folds put every validation patient in training and report AUC 0.942; grouping by patient drops it to about 0.83, and stratifying evens out fold prevalence. Compare modes.",
      "rowLabels": ["Fold 1", "Fold 2", "Fold 3", "Fold 4", "Fold 5"], "colLabels": ["Positive rate (%)", "Val patients also in train (%)", "Validation ROC-AUC"], "colorScale": "status", "modes": [{"id": "kfold", "label": "KFold (rows)", "cells": [[{"value": 10.8, "display": "10.8", "detail": "Fold 1 validation positive rate 10.8% vs 12.0% overall.", "state": "active"}, {"value": 100, "display": "100", "detail": "Fold 1: every validation patient also has scans in the training folds, so the model is graded on people it has already seen.", "state": "warn"}, {"value": 0.94, "display": "0.94", "detail": "Fold 1 ROC-AUC 0.94.", "state": "warn"}], [{"value": 13.5, "display": "13.5", "detail": "Fold 2 validation positive rate 13.5% vs 12.0% overall.", "state": "active"}, {"value": 100, "display": "100", "detail": "Fold 2: every validation patient also has scans in the training folds, so the model is graded on people it has already seen.", "state": "warn"}, {"value": 0.95, "display": "0.95", "detail": "Fold 2 ROC-AUC 0.95.", "state": "warn"}], [{"value": 11.3, "display": "11.3", "detail": "Fold 3 validation positive rate 11.3% vs 12.0% overall.", "state": "active"}, {"value": 100, "display": "100", "detail": "Fold 3: every validation patient also has scans in the training folds, so the model is graded on people it has already seen.", "state": "warn"}, {"value": 0.93, "display": "0.93", "detail": "Fold 3 ROC-AUC 0.93.", "state": "warn"}], [{"value": 12.8, "display": "12.8", "detail": "Fold 4 validation positive rate 12.8% vs 12.0% overall.", "state": "active"}, {"value": 100, "display": "100", "detail": "Fold 4: every validation patient also has scans in the training folds, so the model is graded on people it has already seen.", "state": "warn"}, {"value": 0.95, "display": "0.95", "detail": "Fold 4 ROC-AUC 0.95.", "state": "warn"}], [{"value": 11.6, "display": "11.6", "detail": "Fold 5 validation positive rate 11.6% vs 12.0% overall.", "state": "active"}, {"value": 100, "display": "100", "detail": "Fold 5: every validation patient also has scans in the training folds, so the model is graded on people it has already seen.", "state": "warn"}, {"value": 0.94, "display": "0.94", "detail": "Fold 5 ROC-AUC 0.94.", "state": "warn"}]], "summaryReadout": {"label": "Mean AUC ± sd (5 folds)", "value": "0.942 ± 0.008"}}, {"id": "strat", "label": "StratifiedKFold (rows)", "cells": [[{"value": 12.0, "display": "12.0", "detail": "Fold 1 validation positive rate 12.0% vs 12.0% overall.", "state": "active"}, {"value": 100, "display": "100", "detail": "Fold 1: every validation patient also has scans in the training folds, so the model is graded on people it has already seen.", "state": "warn"}, {"value": 0.95, "display": "0.95", "detail": "Fold 1 ROC-AUC 0.95.", "state": "warn"}], [{"value": 12.0, "display": "12.0", "detail": "Fold 2 validation positive rate 12.0% vs 12.0% overall.", "state": "active"}, {"value": 100, "display": "100", "detail": "Fold 2: every validation patient also has scans in the training folds, so the model is graded on people it has already seen.", "state": "warn"}, {"value": 0.94, "display": "0.94", "detail": "Fold 2 ROC-AUC 0.94.", "state": "warn"}], [{"value": 12.0, "display": "12.0", "detail": "Fold 3 validation positive rate 12.0% vs 12.0% overall.", "state": "active"}, {"value": 100, "display": "100", "detail": "Fold 3: every validation patient also has scans in the training folds, so the model is graded on people it has already seen.", "state": "warn"}, {"value": 0.94, "display": "0.94", "detail": "Fold 3 ROC-AUC 0.94.", "state": "warn"}], [{"value": 12.0, "display": "12.0", "detail": "Fold 4 validation positive rate 12.0% vs 12.0% overall.", "state": "active"}, {"value": 100, "display": "100", "detail": "Fold 4: every validation patient also has scans in the training folds, so the model is graded on people it has already seen.", "state": "warn"}, {"value": 0.95, "display": "0.95", "detail": "Fold 4 ROC-AUC 0.95.", "state": "warn"}], [{"value": 12.0, "display": "12.0", "detail": "Fold 5 validation positive rate 12.0% vs 12.0% overall.", "state": "active"}, {"value": 100, "display": "100", "detail": "Fold 5: every validation patient also has scans in the training folds, so the model is graded on people it has already seen.", "state": "warn"}, {"value": 0.94, "display": "0.94", "detail": "Fold 5 ROC-AUC 0.94.", "state": "warn"}]], "summaryReadout": {"label": "Mean AUC ± sd (5 folds)", "value": "0.944 ± 0.005"}}, {"id": "group", "label": "GroupKFold (patients)", "cells": [[{"value": 8.5, "display": "8.5", "detail": "Fold 1 validation positive rate 8.5% vs 12.0% overall.", "state": "warn"}, {"value": 0, "display": "0", "detail": "Fold 1: no validation patient has any scan in training.", "state": "active"}, {"value": 0.79, "display": "0.79", "detail": "Fold 1 ROC-AUC 0.79.", "state": "active"}], [{"value": 15.0, "display": "15.0", "detail": "Fold 2 validation positive rate 15.0% vs 12.0% overall.", "state": "warn"}, {"value": 0, "display": "0", "detail": "Fold 2: no validation patient has any scan in training.", "state": "active"}, {"value": 0.86, "display": "0.86", "detail": "Fold 2 ROC-AUC 0.86.", "state": "active"}], [{"value": 11.5, "display": "11.5", "detail": "Fold 3 validation positive rate 11.5% vs 12.0% overall.", "state": "active"}, {"value": 0, "display": "0", "detail": "Fold 3: no validation patient has any scan in training.", "state": "active"}, {"value": 0.82, "display": "0.82", "detail": "Fold 3 ROC-AUC 0.82.", "state": "active"}], [{"value": 13.8, "display": "13.8", "detail": "Fold 4 validation positive rate 13.8% vs 12.0% overall.", "state": "active"}, {"value": 0, "display": "0", "detail": "Fold 4: no validation patient has any scan in training.", "state": "active"}, {"value": 0.85, "display": "0.85", "detail": "Fold 4 ROC-AUC 0.85.", "state": "active"}], [{"value": 11.2, "display": "11.2", "detail": "Fold 5 validation positive rate 11.2% vs 12.0% overall.", "state": "active"}, {"value": 0, "display": "0", "detail": "Fold 5: no validation patient has any scan in training.", "state": "active"}, {"value": 0.8, "display": "0.80", "detail": "Fold 5 ROC-AUC 0.80.", "state": "active"}]], "summaryReadout": {"label": "Mean AUC ± sd (5 folds)", "value": "0.824 ± 0.030"}}, {"id": "sgroup", "label": "StratifiedGroupKFold (patients)", "cells": [[{"value": 11.8, "display": "11.8", "detail": "Fold 1 validation positive rate 11.8% vs 12.0% overall.", "state": "active"}, {"value": 0, "display": "0", "detail": "Fold 1: no validation patient has any scan in training.", "state": "active"}, {"value": 0.83, "display": "0.83", "detail": "Fold 1 ROC-AUC 0.83.", "state": "active"}], [{"value": 12.3, "display": "12.3", "detail": "Fold 2 validation positive rate 12.3% vs 12.0% overall.", "state": "active"}, {"value": 0, "display": "0", "detail": "Fold 2: no validation patient has any scan in training.", "state": "active"}, {"value": 0.84, "display": "0.84", "detail": "Fold 2 ROC-AUC 0.84.", "state": "active"}], [{"value": 12.0, "display": "12.0", "detail": "Fold 3 validation positive rate 12.0% vs 12.0% overall.", "state": "active"}, {"value": 0, "display": "0", "detail": "Fold 3: no validation patient has any scan in training.", "state": "active"}, {"value": 0.82, "display": "0.82", "detail": "Fold 3 ROC-AUC 0.82.", "state": "active"}], [{"value": 11.9, "display": "11.9", "detail": "Fold 4 validation positive rate 11.9% vs 12.0% overall.", "state": "active"}, {"value": 0, "display": "0", "detail": "Fold 4: no validation patient has any scan in training.", "state": "active"}, {"value": 0.84, "display": "0.84", "detail": "Fold 4 ROC-AUC 0.84.", "state": "active"}], [{"value": 12.0, "display": "12.0", "detail": "Fold 5 validation positive rate 12.0% vs 12.0% overall.", "state": "active"}, {"value": 0, "display": "0", "detail": "Fold 5: no validation patient has any scan in training.", "state": "active"}, {"value": 0.83, "display": "0.83", "detail": "Fold 5 ROC-AUC 0.83.", "state": "active"}]], "summaryReadout": {"label": "Mean AUC ± sd (5 folds)", "value": "0.832 ± 0.008"}}]
    }
  },
  {
    slug: "double-descent-overparameterization",
    term: "Double Descent & Interpolation Regime",
    aka: ["double descent", "interpolation threshold", "benign overfitting", "overparameterized regime"],
    domain: "machine-learning-deep-learning",
    short: "Test error can rise near the point where a model just fits the training data, then fall again as it grows larger.",
    definition: "Classical theory predicts a U-shaped test error as model capacity grows, but many modern models show double descent: error falls, peaks near the interpolation threshold where the model has just enough capacity to fit every training point, then falls again as capacity keeps growing. At the threshold there is essentially one way to fit the data and it is fragile to noise; far past it, training among many interpolating solutions favors smooth ones. The peak is sharpest with label noise and little regularization, and it also appears as training length or dataset size changes.",
    voiceLineage: {
      primaryVoice: "Andrej Karpathy · Deep Learning",
      voiceId: "andrej-karpathy",
      traditionNote: "Comes from deep learning research reconciling the classical bias-variance picture with the observation that heavily overparameterized networks generalize, by locating an error peak at the interpolation threshold."
    },
    typicalValues: [
      "The peak sits near capacity ≈ number of training examples (for example parameters ≈ samples in linear or random-feature models)",
      "Label noise and weak regularization make the peak taller; tuned weight decay or early stopping can largely flatten it",
      "Epoch-wise double descent: validation loss can rise and fall again during long training, so do not stop at the first bump without checking"
    ],
    implementationNotes: [
      "When sweeping model size, include sizes well past the point where training error reaches zero before concluding bigger is worse.",
      "Track training error alongside validation error to locate where interpolation begins.",
      "Tune weight decay at each size instead of reusing one value across the sweep.",
      "Audit label noise when a validation curve shows a sharp peak at moderate size."
    ],
    antiPatterns: [
      "Stopping a model-size sweep at the first validation-error increase and picking the smaller model.",
      "Reading zero training error as proof that a large network will not generalize.",
      "Comparing model sizes with the same untuned regularization.",
      "Claiming double descent for a curve that only shows ordinary overfitting with no second decline."
    ],
    triggerPhrases: [
      "bigger model got worse then better",
      "validation loss went up then down",
      "why do huge networks not overfit",
      "model fits training data perfectly",
      "interpolation threshold",
      "should we keep scaling the model"
    ],
    companionTerms: ["data-leakage", "calibration-curve"],
    relatedTerms: ["walk-forward-validation", "concept-drift", "regression-to-the-mean"],
    promptRule: "Sweep capacity well past the interpolation threshold with tuned regularization at each size before concluding that larger models generalize worse.",
    promptAvoid: "stopping size sweeps at the first validation bump.",
    demoConfig: {
      archetype: "curve-slider-sim",
      caption: "Only the classical half is drawn: error falls, then variance climbs toward the interpolation threshold at the right edge. Double descent is the second fall past that edge, not drawn here. Fewer training examples steepen the climb.",
      xLabel: "Capacity (10 = interpolation threshold, params ≈ samples)",
      yLabel: "Test error",
      xRange: [0, 10],
      yRange: [0, 1.6],
      formulaId: "bias-variance-u",
      sliders: [
        { id: "samples", label: "Training examples", min: 200, max: 5000, step: 100, defaultValue: 1000 },
        { id: "noise", label: "Label-noise floor", min: 0, max: 0.3, step: 0.01, defaultValue: 0.05 }
      ],
      presets: [
        { label: "Clean labels, 1,000 examples", values: { samples: 1000, noise: 0.05 } },
        { label: "Noisy labels, 500 examples", values: { samples: 500, noise: 0.2 } }
      ],
      readouts: [
        { id: "optimalComplexity", label: "Classical sweet spot" },
        { id: "minError", label: "Error at sweet spot" },
        { id: "errorAtMax", label: "Error at the interpolation threshold" }
      ]
    }
  },
  {
    slug: "model-compression-distillation",
    term: "Knowledge Distillation & Model Pruning",
    aka: ["knowledge distillation", "teacher-student training", "model pruning", "model compression"],
    domain: "machine-learning-deep-learning",
    short: "Shrink a model for serving by training a small student on a large teacher's outputs, or by removing weights.",
    definition: "Knowledge distillation trains a smaller student model to match a larger teacher's output distribution (soft targets, often at a raised temperature) alongside the true labels, transferring much of the teacher's behavior into a model that is cheaper to serve. Pruning removes weights, heads or channels judged unimportant and fine-tunes to recover accuracy; structured pruning removes whole units and speeds up ordinary hardware, while unstructured sparsity needs sparse kernels to pay off. Both are usually combined with quantization, and every compressed model needs re-evaluation on the slices that matter, not only the aggregate metric.",
    voiceLineage: {
      primaryVoice: "Chip Huyen · ML Systems",
      voiceId: "huyen-husain-yan-liu",
      traditionNote: "Comes from ML systems work on deploying large models under latency, memory and cost limits, where compression methods trade a measured slice of accuracy for faster and cheaper inference."
    },
    typicalValues: [
      "Distillation temperature around 2–5 with a weighted mix of soft-target and hard-label loss is a common starting point",
      "Structured pruning of 20–50% of channels or heads usually needs fine-tuning to recover accuracy",
      "INT8 post-training quantization is usually the cheapest first step; check accuracy per slice after each step"
    ],
    implementationNotes: [
      "Set the serving budget first (p99 latency, memory, hardware) and measure the teacher against it.",
      "Distill with the teacher's logits on a large unlabeled or augmented transfer set, not only the labeled training set.",
      "Prune iteratively (prune, fine-tune, evaluate) instead of in one large step.",
      "Benchmark on the target hardware and runtime (ONNX Runtime, TensorRT, a mobile runtime); FLOP counts do not equal latency."
    ],
    antiPatterns: [
      "Reporting 90% sparsity as a speedup on hardware with no sparse kernels.",
      "Checking only aggregate accuracy after compression while a rare class collapses.",
      "Distilling on the small labeled set alone, so the student never sees the teacher's behavior on varied inputs.",
      "Compressing before measuring whether the teacher already meets the latency budget."
    ],
    triggerPhrases: [
      "model is too slow in production",
      "make the model smaller",
      "deploy on mobile",
      "distill a large model",
      "inference costs are too high",
      "prune the network"
    ],
    companionTerms: ["concept-drift", "calibration-curve"],
    relatedTerms: ["query-cost-attribution", "data-leakage", "precision-recall-threshold"],
    promptRule: "Fix the serving budget first, then compress by quantization, distillation or structured pruning, benchmarking on target hardware and re-evaluating per slice.",
    promptAvoid: "sparsity claims without sparse kernels and aggregate-only accuracy checks.",
    demoConfig: {
      archetype: "architecture-tradeoff-dial",
      caption: "Pick a deployment goal: ship fast with little accuracy loss favors INT8, a phone with tight memory favors distillation plus INT8, and many hardware targets favor a distilled student. Drag weights to compare.",
      axes: ["Accuracy retained", "Latency reduction", "Memory reduction", "Low engineering effort", "Hardware portability"],
      options: [
        { id: "distill", label: "Distilled student (FP16)", scores: [91, 80, 75, 30, 90], bestFor: "A smaller architecture that runs fast anywhere once trained.", avoidWhen: "There is no budget for a training run on a large transfer set." },
        { id: "int8", label: "INT8 quantized teacher", scores: [97, 50, 70, 85, 60], bestFor: "Quick wins on hardware with INT8 kernels and minimal accuracy loss.", avoidWhen: "The target runtime lacks fast INT8 support." },
        { id: "pruned", label: "Structured pruning (30% channels)", scores: [94, 35, 40, 55, 70], bestFor: "Trimming an existing architecture without changing its interface.", avoidWhen: "You need large speedups; savings are modest per pruning round." },
        { id: "distill-int8", label: "Distilled student + INT8", scores: [89, 92, 92, 25, 60], bestFor: "Edge and mobile deployments with strict memory and latency limits.", avoidWhen: "Accuracy on rare classes cannot drop at all." }
      ],
      presets: [
        { id: "portable", label: "Many hardware targets", recommendedOptionId: "distill", rationale: "A small FP16 student runs well across CPUs, GPUs and accelerators without special kernels." },
        { id: "ship-fast", label: "Ship this sprint, keep accuracy", recommendedOptionId: "int8", rationale: "Post-training INT8 needs no retraining and keeps the most accuracy." },
        { id: "mobile", label: "On-device, tight memory", recommendedOptionId: "distill-int8", rationale: "Only the combination fits both the memory and the latency budget on a phone." },
      ]
    }
  },
  {
    slug: "baseline-heuristic-first",
    term: "Simple Heuristic Baseline Before Complex ML",
    aka: ["heuristic baseline", "rules before ML", "simplest model first", "non-ML baseline"],
    domain: "machine-learning-deep-learning",
    short: "Ship a rule or simple model first to set the bar, validate the pipeline, and learn whether ML is worth it.",
    definition: "Before building a complex model, a simple baseline such as a business rule, a popularity ranking or a logistic regression on a handful of features sets the bar any model must clear and exercises the data, serving and monitoring pipeline end to end. Many problems turn out to be mostly solved by the baseline, and when they are not, the gap between baseline and model is the honest measure of what ML adds. The baseline stays useful later as a fallback during outages and as a sanity check when a complex model regresses.",
    voiceLineage: {
      primaryVoice: "Chip Huyen / Andrew Ng",
      secondaryVoice: "Andrew Ng · Practical ML",
      voiceId: "huyen-husain-yan-liu",
      traditionNote: "Comes from production ML and applied machine learning practice, which treats a simple baseline as the first deliverable because it validates the pipeline and makes the value of complexity measurable."
    },
    typicalValues: [
      "Always report the model against at least one non-ML baseline (rule, popularity, last value) and one simple model",
      "Ship the baseline end to end, with logging and monitoring, before training the complex model",
      "Keep the baseline as a fallback path when the model service times out"
    ],
    implementationNotes: [
      "Write the heuristic as SQL or a few lines of code with an owner and a test, and score it on the same evaluation set the model will use.",
      "Fit a logistic regression or small GBDT on obvious features as the second baseline.",
      "Estimate the business value of the gap between baseline and target before funding the complex model.",
      "Wire the baseline as the fallback when the model times out or its inputs are missing."
    ],
    antiPatterns: [
      "Starting with a deep model before anyone has checked what a three-line rule achieves.",
      "Comparing a new model only to the previous model, never to a trivial baseline.",
      "Deleting the heuristic after launch, leaving no fallback during model outages.",
      "Declaring ML a success because AUC is high when the rule it replaced was nearly as good."
    ],
    triggerPhrases: [
      "we want to use ai for this",
      "build a machine learning model to",
      "is ml worth it here",
      "where do we start with this model",
      "can a simple rule do this",
      "first version of the model"
    ],
    companionTerms: ["naive-seasonal-naive-baseline", "forecast-value-added-fva"],
    relatedTerms: ["overall-evaluation-criterion", "data-leakage", "precision-recall-threshold", "deterministic-guardrails"],
    promptRule: "Build and ship a heuristic and a simple-model baseline first, and justify any complex model by its measured gap over them.",
    promptAvoid: "complex models with no non-ML baseline for comparison.",
    demoConfig: {
      archetype: "architecture-tradeoff-dial",
      caption: "Pick a situation: week one with no labels favors rules, a small team running for years favors logistic regression, tabular churn favors GBDT, and ticket text favors a deep model. Weight the axes to see the trade.",
      axes: ["Time to first version", "Interpretability", "Accuracy on tabular data", "Low maintenance cost", "Handles raw text or images"],
      options: [
        { id: "rules", label: "Heuristic rules", scores: [95, 95, 40, 70, 15], bestFor: "Day-one baselines, cold starts and fallbacks.", avoidWhen: "Rules multiply into an unmaintainable tangle of exceptions." },
        { id: "logreg", label: "Logistic regression", scores: [80, 85, 72, 85, 25], bestFor: "Few strong features, explainable decisions and long-lived systems.", avoidWhen: "Interactions and nonlinearity dominate the signal." },
        { id: "gbdt", label: "Gradient boosted trees", scores: [65, 55, 88, 65, 30], bestFor: "Tabular data with many mixed-type features and enough labels.", avoidWhen: "Inputs are raw text, audio or images." },
        { id: "deep", label: "Deep neural network", scores: [25, 20, 80, 30, 95], bestFor: "Unstructured inputs where learned representations matter.", avoidWhen: "A simpler model already meets the target on tabular data." }
      ],
      presets: [
        { id: "small-team", label: "Small team, must run for years", recommendedOptionId: "logreg", rationale: "A few features with stable coefficients are cheap to monitor and easy to explain." },
        { id: "week-one", label: "Week one, no labels yet", recommendedOptionId: "rules", rationale: "A rule ships now, validates the pipeline and starts collecting labels." },
        { id: "tabular-churn", label: "Tabular churn, 200k labeled rows", recommendedOptionId: "gbdt", rationale: "Boosted trees are the strongest usual choice for mixed tabular features at this scale." },
        { id: "ticket-text", label: "Routing raw ticket text", recommendedOptionId: "deep", rationale: "Text needs learned representations that rules and linear models on counts capture poorly." },
      ]
    }
  },
];
